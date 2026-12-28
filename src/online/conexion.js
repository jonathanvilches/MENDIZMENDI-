// LA LÍNEA ENTRE DOS AMIGOS (28 dic 2026; el autor: «me gustaría que también se pudiera jugar online», «prueba lo del partido online contra un amigo»). La misma que une el
// ordenador con el móvil de mando —mando/senal.js: se saludan por un servidor público, cifrado, y después hablan directamente, de un dispositivo al otro—, ahora entre dos
// juegos, cada uno en su casa. Sin cuenta, sin servidor nuestro y sin coste. Si no consiguen hablar directamente (alguna red de empresa, algunos operadores), lo que se dicen
// va por el mismo saludo, más despacio: se juega, con más retraso.
//  · Dos caminos dentro de la línea: el seguro (todo llega y en orden: quién es cada uno, empezar, parar) y el rápido (la foto del partido, lo que se pulsa: si se pierde uno,
//    lo suyo va en el siguiente —espejo.js—, sin esperar a que se repita).
//  · Si se corta —se va el wifi, se bloquea el móvil—, el invitado vuelve a llamar solo, con el mismo código, y el partido sigue donde estaba (partidoOnline.js).
import { senal, ICE, SIN_P2P, nuevoSecreto } from '../mando/senal.js';
import { LETRAS, CODIGO, enlaceDe, delEnlace } from './enlace.js';
export { LETRAS, CODIGO, enlaceDe, delEnlace };
const azar = (n, L) => [...crypto.getRandomValues(new Uint32Array(n))].map(x => L[x % L.length]).join('');
const RELEVO_MS = 80;   // (por el saludo, como mucho una foto cada tanto: los servidores públicos no son para más)
const rutas = (pc, ms) => new Promise((ok) => {
  const ya = () => pc.iceGatheringState === 'complete' || / typ (srflx|relay) /.test(pc.localDescription?.sdp || ''); if (ya()) return ok();
  const fin = () => { clearTimeout(t); pc.removeEventListener('icecandidate', mira); pc.removeEventListener('icegatheringstatechange', mira); ok(); }, mira = () => { if (ya()) fin(); }, t = setTimeout(fin, ms);
  pc.addEventListener('icecandidate', mira); pc.addEventListener('icegatheringstatechange', mira);
});
/**
 * La línea. sede: el que invita (true) o el invitado. alHablar(m): lo que llega; alCambiar(estado): 'saludo' (llegando al servidor), 'espera' (en la sala, falta el otro),
 * 'ok' (los dos dentro), 'caido' (se ha cortado; se vuelve solo), 'mal' (sin red, sigue intentándolo), 'nohay' (nadie con ese código).
 */
export class Linea {
  constructor({ sede, code = '', secreto = '', alHablar, alCambiar }) {
    this.sede = !!sede; this.code = code; this.secreto = secreto; this.alHablar = alHablar || (() => { }); this.alCambiar = alCambiar || (() => { });
    this.estado = ''; this.sig = null; this.pc = null; this.dc = null; this.dr = null; this.otro = ''; this.relevo = false; this.viva = true; this.lat = 0.03; this.oido = 0; this.sec = 0; this.antes = new Map(); this.ultRel = 0; this.paciencia = 8000; this.ultLate = performance.now();
    this.yo = sede ? '' : 'm' + azar(6, '0123456789abcdefghijklmnopqrstuvwxyz'); this.latido = setInterval(() => this.late(), 1000);
  }
  pon(e) { if (this.estado === e) return; this.estado = e; try { this.alCambiar(e); } catch (er) { console.warn('[amigo]', er); } }
  get id() { return this.sede ? `hzh-${this.code}` : `hzh-${this.code}-${this.yo}`; }
  async abre() {
    if (!this.viva || this.sig || this.abriendo) return; this.abriendo = true; this.pon(this.tuvo ? 'caido' : 'saludo');
    for (let n = 0; n < 4 && !this.sig && this.viva; n++) {
      if (this.sede && (!this.code || (n && !this.tuvo))) { this.code = azar(5, LETRAS); this.secreto = nuevoSecreto(); }
      try { const s = await senal(this.id, (m) => this.recibe(m).catch(er => console.warn('[amigo]', er)), null, this.secreto); if (!this.viva) { s.close(); return; } this.sig = s; }
      catch (e) { if (e.message !== 'ID-TAKEN') break; }
    }
    this.abriendo = false; if (!this.viva) return;
    if (!this.sig) { this.pon('mal'); clearTimeout(this.otra); this.otra = setTimeout(() => this.abre(), 4000); return; }
    if (this.sede) this.pon(this.tuvo ? 'caido' : 'espera'); else this.llama();
  }
  // ---------- el invitado llama
  async llama() {
    if (!this.viva || this.sede || !this.sig) return; const yo = this.vez = (this.vez || 0) + 1; this.corta(); this.respondido = false; clearTimeout(this.rep); clearTimeout(this.tarda);
    const pc = this.nueva(`hzh-${this.code}`); this.canal(pc.createDataChannel('juego', { ordered: true })); this.canalRapido(pc.createDataChannel('rapido', { ordered: false, maxRetransmits: 0 }));
    try { await pc.setLocalDescription(await pc.createOffer()); } catch (e) { return; } await rutas(pc, 1000); if (yo !== this.vez || !this.viva || pc !== this.pc) return;
    const of = { sdp: pc.localDescription.toJSON(), of: 'of' + azar(8, LETRAS) }; this.dicho = true; const T0 = performance.now();
    // (se repite hasta que contesta: si el que invita se está apuntando todavía a un servidor, la siguiente le llega)
    const dice = (n) => { if (!this.viva || yo !== this.vez || this.respondido || this.estado === 'ok') return; this.sig?.send(`hzh-${this.code}`, 'OFFER', of); if (performance.now() - T0 > 9000 && !this.tuvo) this.pon('nohay'); if (performance.now() - T0 > 14000) { this.llama(); return; } this.rep = setTimeout(() => dice(n + 1), [500, 1000][n] || 2000); };
    if (!this.tuvo && this.estado !== 'nohay') this.pon('espera'); dice(0);
  }
  nueva(dst) {
    const pc = this.pc = new RTCPeerConnection({ iceServers: ICE, ...(SIN_P2P ? { iceTransportPolicy: 'relay' } : {}) }); this.dicho = false;
    pc.onicecandidate = (e) => { if (e.candidate && this.dicho && pc === this.pc) this.sig?.send(dst, 'CANDIDATE', { candidate: e.candidate.toJSON() }, this.sede ? this.fuerte : undefined); };
    pc.onconnectionstatechange = () => { if (pc === this.pc && !this.relevo && ['failed', 'closed'].includes(pc.connectionState)) this.cae(); };
    return pc;
  }
  canal(dc) {
    this.dc = dc; dc.onopen = () => { if (dc !== this.dc) return; this.relevo = false; this.dentro(); }; dc.onclose = () => { if (dc === this.dc && !this.relevo) this.cae(); };
    dc.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } this.llega(m); };
  }
  canalRapido(dc) { this.dr = dc; dc.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } this.llega(m); }; }
  // ---------- lo que llega por el saludo
  async recibe(m) {
    if (!this.viva) return;
    if (m.type === 'DATA') { if (m.src !== this.otro || !m.payload) return; if (this.dc?.readyState !== 'open' && !this.relevo) { this.relevo = true; this.dentro(); } this.llega(m.payload); return; }
    if (this.sede) {
      if (m.type === 'OFFER' && m.payload?.sdp) {
        const of = m.payload.of; if (of && of === this.of && m.src === this.otro) { if (this.resp) this.sig?.send(m.src, 'ANSWER', this.resp, m.fuerte); return; }
        // (la sala es de dos: con uno dentro, otro que llame no entra. El mismo, que vuelve, sí)
        if (this.otro && m.src !== this.otro && this.estado === 'ok') { this.sig?.send(m.src, 'DATA', { t: 'llena' }, m.fuerte); return; }
        if (this.otro && m.src !== this.otro && this.tuvo && this.partido) { this.sig?.send(m.src, 'DATA', { t: 'llena' }, m.fuerte); return; }
        this.corta(); this.of = of; this.otro = m.src; this.fuerte = m.fuerte; this.resp = null; const pc = this.nueva(m.src);
        pc.ondatachannel = (e) => { if (pc !== this.pc) return; if (e.channel.label === 'rapido') this.canalRapido(e.channel); else { this.canal(e.channel); if (e.channel.readyState === 'open') e.channel.onopen(); } };
        await pc.setRemoteDescription(m.payload.sdp); for (const c of this.antes.get(m.src) || []) { try { await pc.addIceCandidate(c); } catch (e) { /* esa ruta no vale */ } } this.antes.delete(m.src);
        await pc.setLocalDescription(await pc.createAnswer()); await rutas(pc, 800); if (pc !== this.pc) return;
        this.resp = { sdp: pc.localDescription.toJSON() }; this.sig?.send(m.src, 'ANSWER', this.resp, m.fuerte); this.dicho = true;
      } else if (m.type === 'CANDIDATE' && m.payload?.candidate) { if (m.src === this.otro && this.pc?.remoteDescription) { try { await this.pc.addIceCandidate(m.payload.candidate); } catch (e) { /* esa ruta no vale */ } } else this.guarda(m); }
      return;
    }
    if (m.src !== `hzh-${this.code}` || (this.secreto && !m.fuerte)) return; this.otro = m.src;
    if (m.type === 'ANSWER' && m.payload?.sdp && !this.respondido && this.pc) {
      this.respondido = true; clearTimeout(this.rep); const pc = this.pc; try { await pc.setRemoteDescription(m.payload.sdp); } catch (e) { /* repetida */ } for (const c of this.antes.get(m.src) || []) { try { await pc.addIceCandidate(c); } catch (e) { /* esa ruta no vale */ } } this.antes.delete(m.src);
      // (si en 4 s no han conseguido hablar directamente, por el saludo; y si luego se abre la directa, se pasa a ella)
      clearTimeout(this.tarda); this.tarda = setTimeout(() => { if (pc === this.pc && this.viva && this.dc?.readyState !== 'open') { this.relevo = true; this.manda({ t: 'aqui' }); this.dentro(); } }, 4000);
    } else if (m.type === 'CANDIDATE' && m.payload?.candidate) { if (this.respondido && this.pc?.remoteDescription) { try { await this.pc.addIceCandidate(m.payload.candidate); } catch (e) { /* esa ruta no vale */ } } else this.guarda(m); }
  }
  guarda(m) { let a = this.antes.get(m.src); if (!a) { a = []; this.antes.set(m.src, a); if (this.antes.size > 6) this.antes.delete(this.antes.keys().next().value); } if (a.length < 40) a.push(m.payload.candidate); }
  dentro() { this.oido = performance.now(); this.tuvo = true; clearTimeout(this.tarda); clearTimeout(this.rep); this.pon('ok'); }
  cae() { if (!this.viva) return; const estaba = this.estado === 'ok'; this.corta(); if (estaba || this.tuvo) this.pon('caido'); if (!this.sede) { clearTimeout(this.otra); this.otra = setTimeout(() => (this.sig ? this.llama() : this.abre()), estaba ? 300 : 1500); } }
  corta() { const { pc, dc, dr } = this; this.pc = this.dc = this.dr = null; this.relevo = false; for (const x of [dc, dr, pc]) { try { x?.close(); } catch (e) { /* ya cerrado */ } } }
  // ---------- hablar
  llega(m) {
    this.oido = performance.now(); if (!m || typeof m !== 'object') return;
    if (m.t === 'pi') { this.rapido({ t: 'po', n: m.n }); return; }
    if (m.t === 'po') { const l = (performance.now() - m.n) / 2000; if (l >= 0 && l < 2) this.lat += (l - this.lat) * 0.3; return; }
    if (m.t === 'aqui') return; if (m.t === 'adios') { this.pon('adios'); return; } if (m.t === 'llena') { this.viva = false; this.pon('llena'); this.cierra(false); return; }
    this.alHablar(m);
  }
  /** Por el camino seguro */
  manda(m) { if (this.dc?.readyState === 'open') { try { this.dc.send(JSON.stringify(m)); return true; } catch (e) { return false; } } if (this.relevo && this.otro) { this.sig?.send(this.otro, 'DATA', m, this.sede ? this.fuerte : undefined); return true; } return false; }
  /** Por el rápido. Por el saludo, con cuentagotas (lo último, cuando toque) */
  rapido(m) {
    if (this.dr?.readyState === 'open') { if (this.dr.bufferedAmount > 60000) return false; try { this.dr.send(JSON.stringify(m)); return true; } catch (e) { return false; } }
    if (this.dc?.readyState === 'open') return this.manda(m);
    if (this.relevo) { const t = performance.now(); if (m.t !== 'po' && m.t !== 'pi') { if (t - this.ultRel < RELEVO_MS) return false; this.ultRel = t; } return this.manda(m); }
    return false;
  }
  // (cada segundo se saludan: mide el retraso y, si el otro calla ocho segundos —treinta mientras se carga el frontón, que deja el dispositivo parado un rato: paciencia—, la
  // línea está cortada aunque el navegador no lo diga. Si el que ha estado parado es este, primero se lee lo que ha llegado)
  late() {
    if (!this.viva) return; const t = performance.now(), parado = t - this.ultLate > 2500; this.ultLate = t; if (this.estado !== 'ok') return;
    if (parado) this.oido = Math.max(this.oido, t - this.paciencia + 4000); this.rapido({ t: 'pi', n: t }); if (t - this.oido > this.paciencia && document.visibilityState !== 'hidden') this.cae();
  }
  cierra(avisa = true) { if (avisa && this.estado === 'ok') this.manda({ t: 'adios' }); this.viva = false; this.vez = (this.vez || 0) + 1; clearInterval(this.latido); for (const k of ['otra', 'rep', 'tarda']) clearTimeout(this[k]); const s = this.sig; this.sig = null; setTimeout(() => { this.corta(); try { s?.close(); } catch (e) { /* ya cerrada */ } }, avisa ? 250 : 0); }
}
