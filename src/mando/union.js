// LA UNIÓN ENTRE DOS DISPOSITIVOS (29 dic 2026): el ordenador con cada móvil que hace de mando, y los dos que juegan contra un amigo. Hasta la 246 esto estaba escrito cuatro
// veces, una en cada sitio y cada una a su manera; ahora es una sola pieza, con las mismas comprobaciones para todos.
//  · Hablan DIRECTAMENTE (WebRTC), sin servidor en medio, por dos caminos: el seguro (todo llega y en orden) y el rápido (la palanca, la foto del partido: si se pierde uno, vale el
//    siguiente, sin esperar a que se repita). Si no lo consiguen, o mientras lo consiguen, por el RELEVO: el mismo saludo (senal.js), cerrado con las llaves de esta conexión.
//  · Cada conexión estrena llaves (cifra.js), que van dentro del saludo.
//  · NACE cuando el otro demuestra que está ahí —se abre la directa, o llega algo cerrado con las llaves nuevas—, no cuando llama. Quien la usa no suelta la que tenía hasta ese
//    momento: así, un saludo grabado y vuelto a mandar no puede cortar a nadie.
import { senal, ICE, SIN_P2P } from './senal.js';
import { a64, azar, canal, letras, parNuevo } from './cifra.js';
const MAX = 65536, POR_SEGUNDO = 600, PUB = /^[A-Za-z0-9_-]{87}$/, OF = /^[A-Za-z0-9_-]{8,24}$/;
const saludoBueno = (p) => typeof p.of === 'string' && OF.test(p.of) && PUB.test(p.pub || '') && typeof p.sdp?.sdp === 'string' && p.sdp.sdp.length < 20000;
/** Espera a tener las rutas de red: todas, o alguna de fuera de casa, o como mucho ms. Las que salgan después van sueltas */
const rutas = (pc, ms) => new Promise((ok) => {
  const ya = () => pc.iceGatheringState === 'complete' || / typ (srflx|relay) /.test(pc.localDescription?.sdp || ''); if (ya()) { ok(); return; }
  const fin = () => { clearTimeout(t); pc.removeEventListener('icecandidate', mira); pc.removeEventListener('icegatheringstatechange', mira); ok(); }, mira = () => { if (ya()) fin(); }, t = setTimeout(fin, ms);
  pc.addEventListener('icecandidate', mira); pc.addEventListener('icegatheringstatechange', mira);
});

/**
 * Una unión. Lo que cuenta: alNacer() la primera vez que hablan; alPasar() cuando va del relevo a la directa; alOir(m, porElRelevo) lo que llega; alMorir() si se corta.
 * espera: lo que se espera a nacer (ms); directa: lo que el que llama espera a la directa antes de ir por el relevo; calla: sin oír nada por el relevo, se da por cortada;
 * aguanta: no se corta por un tropiezo de la red («disconnected»), que puede volver solo. alFin(): se acabó, sea porque se corta (alMorir, antes) o porque se cierra aquí.
 */
export class Union {
  constructor({ sig, otro = '', paso, alNacer, alPasar, alOir, alMorir, alFin, espera = 30000, directa = 700, calla = 8000, aguanta = false }) {
    Object.assign(this, { sig, otro, paso, alNacer, alPasar, alOir, alMorir, alFin, directa, calla }); this.viva = false; this.fin = false; this.relevo = false; this.oido = performance.now(); this.canal = null; this.dc = this.dr = null; this.of = ''; this.resp = null;
    this.sueltas = []; this.dicho = false; this.seg = 0; this.van = 0; this.relojes = [setTimeout(() => { if (!this.viva) this.muere(); }, espera)];
    this.mira = setInterval(() => { if (this.relevo && this.viva && performance.now() - this.oido > this.calla) this.muere(); }, 2000);
    const pc = this.pc = new RTCPeerConnection({ iceServers: ICE, ...(SIN_P2P ? { iceTransportPolicy: 'relay' } : {}) });
    pc.onicecandidate = (e) => { if (e.candidate && this.dicho && !this.fin) this.sig.saluda(this.otro, 'CANDIDATE', { of: this.of, ruta: e.candidate.toJSON() }, this.paso); };
    pc.onconnectionstatechange = () => { if (this.fin || this.relevo || !['failed', 'closed', ...(aguanta ? [] : ['disconnected'])].includes(pc.connectionState)) return; if (this.viva) this.muere(); else if (this.llamo && this.canal) this.porElRelevo(); };
    pc.ondatachannel = (e) => { if (e.channel.label === 'rapido') this.rapida(e.channel); else this.segura(e.channel); };
  }
  // ---------- el que llama
  async llama(datos) {
    const { pc } = this; this.llamo = true; this.of = a64(azar(12)); this.segura(pc.createDataChannel('seguro', { ordered: true })); this.rapida(pc.createDataChannel('rapido', { ordered: false, maxRetransmits: 0 }));
    [this.par] = await Promise.all([parNuevo(), pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => rutas(pc, 1000)), this.sig.listo]); if (this.fin) return;
    // (se repite hasta que contesta: si el otro aún se está apuntando a un camino, la siguiente le llega. Con la misma marca, para que cuente una vez)
    const oferta = { ...datos, of: this.of, sdp: pc.localDescription.toJSON(), pub: this.par.pub };
    const dice = (n) => { if (this.fin || this.canal) return; this.sig.saluda(this.otro, 'OFFER', oferta, this.paso); this.relojes[1] = setTimeout(() => dice(n + 1), [500, 1000][n] || 2000); }; dice(0); this.dicho = true;
  }
  async contestan(p) {
    if (this.fin || this.canal || this.contestado || p.of !== this.of || !saludoBueno(p)) return; this.contestado = true;
    try { await this.estrena(this.par, p.pub, true); await this.remoto(p.sdp); } catch (e) { this.contestado = !!this.canal; return; }
    if (!this.viva && !this.fin) this.relojes[2] = setTimeout(() => { if (!this.viva) this.porElRelevo(); }, this.directa);
  }
  porElRelevo() { if (this.fin || this.viva) return; this.relevo = true; this.nace(); }
  // ---------- el que contesta
  async contesta(p) {
    const { pc } = this; this.of = p.of; const par = await parNuevo(); await this.estrena(par, p.pub, false); await this.remoto(p.sdp); await pc.setLocalDescription(await pc.createAnswer()); await rutas(pc, 800); if (this.fin) return;
    this.resp = { of: this.of, sdp: pc.localDescription.toJSON(), pub: par.pub }; this.repite(); this.dicho = true;
  }
  /** (la misma oferta otra vez: la respuesta no le ha llegado) */
  repite() { if (this.resp && !this.fin) this.sig.saluda(this.otro, 'ANSWER', this.resp, this.paso); }
  // ---------- lo de los dos
  async estrena(par, suya, llama) { const c = await canal(par, suya, this.paso.semilla, llama); if (this.fin) return; this.canal = c; this.sig.escucha(c.id, (b) => this.paquete(b)); }
  async remoto(sdp) { await this.pc.setRemoteDescription({ type: this.llamo ? 'answer' : 'offer', sdp: sdp.sdp }); for (const c of this.sueltas.splice(0)) this.ruta(c); }
  ruta(c) { if (this.fin || !c || typeof c.candidate !== 'string') return; if (this.pc.remoteDescription) this.pc.addIceCandidate(c).catch(() => { /* esa ruta no vale */ }); else if (this.sueltas.length < 40) this.sueltas.push(c); }
  segura(dc) {
    this.dc = dc; dc.onmessage = (e) => this.llega(e.data); dc.onclose = () => { if (dc === this.dc && !this.relevo) this.muere(); };
    const abierta = () => { if (this.fin) return; const venia = this.relevo; this.relevo = false; this.oido = performance.now(); if (!this.viva) this.nace(); else if (venia) this.alPasar?.(); };
    if (dc.readyState === 'open') abierta(); else dc.onopen = abierta;
  }
  rapida(dc) { this.dr = dc; dc.onmessage = (e) => this.llega(e.data); }
  nace() { if (this.fin || this.viva) return; this.viva = true; this.oido = performance.now(); this.relojes.forEach(clearTimeout); this.alNacer?.(); }
  llega(txt) { if (typeof txt !== 'string' || txt.length > MAX) return; let m; try { m = JSON.parse(txt); } catch (e) { return; } this.oye(m, false); }
  async paquete(bytes) {
    const m = this.canal && await this.canal.abre(bytes); if (!m || this.fin) return !!m;
    if (this.dc?.readyState !== 'open') this.relevo = true; if (!this.viva) this.nace(); this.oye(m, true); return true;
  }
  oye(m, porElRelevo) {
    if (this.fin || !m || typeof m !== 'object' || Array.isArray(m)) return; const t = this.oido = performance.now(); if (t - this.seg > 1000) { this.seg = t; this.van = 0; } if (++this.van > POR_SEGUNDO) return;
    this.alOir?.(m, porElRelevo);
  }
  /** ¿Hablan ya sin servidor en medio? */
  get esDirecta() { return this.dc?.readyState === 'open'; }
  /** Dice algo por el camino seguro (o por el relevo). false si no hay manera */
  di(m) {
    if (this.fin) return false; if (this.esDirecta) { try { this.dc.send(JSON.stringify(m)); return true; } catch (e) { return false; } }
    if (!this.relevo || !this.canal) return false; this.canal.cierra(m).then(b => { if (!this.fin) this.sig.manda(this.otro, this.canal.id, b); }); return true;
  }
  /** Por el rápido: puede perderse. Si no lo hay, por el seguro */
  diRapido(m) { if (this.fin || this.dr?.readyState !== 'open') return this.di(m); if (this.dr.bufferedAmount > 60000) return false; try { this.dr.send(JSON.stringify(m)); return true; } catch (e) { return false; } }
  muere() { if (this.fin) return; const { alMorir } = this; this.cierra(); alMorir?.(); }
  cierra() { if (this.fin) return; this.fin = true; clearInterval(this.mira); this.relojes.forEach(clearTimeout); if (this.canal) this.sig.escucha(this.canal.id, null); for (const x of [this.dc, this.dr, this.pc]) try { x?.close(); } catch (e) { /* ya cerrado */ } this.alFin?.(); }
}

/**
 * LA PUERTA: el que espera en una sala y atiende a los que llaman. entra({ quien, datos }): lo decide quien la abre; devuelve cómo es esa unión (las opciones de Union, más
 * alUnir(u)), en letras por qué no entra, o nada para no contestar. A la vez, como mucho cuatro llamando.
 */
export class Puerta {
  constructor({ sala, entra, alEstado }) { this.sala = sala; this.entra = entra; this.uniones = new Set(); this.antes = new Map(); this.abierta = true; this.sig = senal({ sala, alEstado }); this.sig.oye = (m) => this.recibe(m); this.listo = this.sig.listo; }
  recibe({ type, src, payload: p, paso }) {
    if (!src) return; const u = [...this.uniones].find(x => x.otro === src && x.of === p.of && x.paso === paso);
    if (type === 'CANDIDATE') { if (u) u.ruta(p.ruta); else { const a = this.antes.get(src) || []; if (a.length < 40) a.push(p); this.antes.set(src, a); if (this.antes.size > 8) this.antes.delete(this.antes.keys().next().value); } return; }   // (las que llegan antes que su oferta, por un camino más rápido)
    if (type !== 'OFFER' || !saludoBueno(p)) return; if (u) { u.repite(); return; }
    const no = (por) => { this.sig.saluda(src, 'NO', { of: p.of, por }, paso); }; if (!this.abierta) { no('usado'); return; }
    for (const x of this.uniones) if (x.otro === src && !x.viva) x.muere();   // (el mismo, que vuelve a empezar)
    if ([...this.uniones].filter(x => !x.viva).length >= 4) return; const o = this.entra({ quien: paso.quien, datos: p }); if (!o || typeof o === 'string') { if (o) no(o); return; }
    const x = new Union({ ...o, sig: this.sig, otro: src, paso, alFin: () => { this.uniones.delete(x); this.sobra(); }, alMorir: () => o.alMorir?.(x), alNacer: () => o.alNacer?.(x), alPasar: () => { o.alPasar?.(x); this.sobra(); }, alOir: (m, r) => o.alOir?.(m, r, x) });
    this.uniones.add(x); x.contesta(p).catch((e) => { console.warn("[contesta]", e); x.muere(); }); for (const c of (this.antes.get(src) || [])) if (c.of === p.of) x.ruta(c.ruta); this.antes.delete(src);
  }
  /** ¿Hay alguien llamando, que aún no ha entrado? */
  get llaman() { return [...this.uniones].some(u => !u.viva); }
  /** Ya no entra nadie más. Los que hablan por el relevo siguen; cuando no quede ninguno, se deja la sala */
  cierra() { this.abierta = false; for (const u of [...this.uniones]) if (!u.viva) u.cierra(); this.sobra(); }
  sobra() { if (!this.abierta && ![...this.uniones].some(u => !u.esDirecta)) this.sig.cierra(); }
  /** Y todos fuera */
  apaga() { this.abierta = false; for (const u of [...this.uniones]) u.cierra(); this.sig.cierra(); }
}

/** LLAMAR a la puerta de una sala. Devuelve la unión; alNo(por): no le dejan entrar. datos: lo que se dice al llamar. soltar: al hablar directamente, se dejan los servidores */
export function llama({ sala, datos = {}, alEstado, alNo, alSaludo, soltar = true, ...o }) {
  const sig = senal({ sala, yo: letras(10), alEstado }), deja = () => { if (soltar && u.esDirecta) sig.cierra(); };
  const u = new Union({ ...o, sig, paso: sala.pasos[0], alNacer: () => { deja(); o.alNacer?.(u); }, alPasar: () => { deja(); o.alPasar?.(u); }, alMorir: () => o.alMorir?.(u), alOir: (m, r) => o.alOir?.(m, r, u), alFin: () => sig.cierra() });
  sig.oye = ({ type, src, payload: p }) => { if (src || p.of !== u.of) return; if (type === 'ANSWER') { alSaludo?.(); u.contestan(p); } else if (type === 'CANDIDATE') u.ruta(p.ruta); else if (type === 'NO' && !u.viva) { u.cierra(); alNo?.(String(p.por)); } };
  u.listo = sig.listo; u.llama(datos).catch(() => u.muere()); return u;
}
