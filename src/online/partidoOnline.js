// EL PARTIDO CONTRA UN AMIGO, CADA UNO EN SU CASA (28 dic 2026; el autor: «me gustaría que también se pudiera jugar online», «prueba lo del partido online contra un amigo»).
// Junta las tres piezas: la línea entre los dos (conexion.js), la foto del partido (espejo.js) y el partido de cada pantalla (pelota/match.js, que solo pregunta aquí qué toca).
//  · El que invita (sede) lleva el partido: juega con sus mandos y, como segundo jugador —el uno contra uno de siempre—, con lo que pulsa el amigo, que le llega por la línea.
//  · El invitado pulsa y ve: lo que hace viaja, y su partido repite lo que le cuentan, con los lados cambiados. De azul el que invita y de colorado el invitado, en las dos.
//  · Los dos a la vez, siempre: no empieza hasta que los dos están en la cancha; si uno abre el menú, se le corta la línea o cambia de aplicación, el partido se para para los
//    dos y se dice por qué; al volver, sigue donde estaba.
// Lo que no hay a distancia (de momento): descansos y repeticiones a mitad de partido —los dos tendrían que esperar a la vez—, ni súper golpe, como en el uno contra uno.
import { foto, Emisor, Receptor, pon } from './espejo.js';
import { isEU } from '../i18n.js';
export const PROTO = 1;   // (lo que se dicen los dos juegos: si cambia, sube, y a quien tenga otra versión se le dice que actualice)
const T = (es, eu) => (isEU() ? eu : es), r3 = (v) => Math.round((+v || 0) * 1000) / 1000, lim = (v, a, z) => Math.max(a, Math.min(z, +v || 0));
const TIPO = ['hit', 'drop', 'cut'], CORTE = 1.6;   // (s sin oír al otro: se para)

const CSS = `
.on-esp{position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px max(20px,env(safe-area-inset-left));text-align:center;color:#fff;background:linear-gradient(180deg,rgba(20,8,48,.5),rgba(20,8,48,.86) 40%,rgba(20,8,48,.86) 60%,rgba(20,8,48,.5));animation:on-esp .25s ease both}
.on-esp b{font:400 clamp(26px,7.6vh,52px)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;text-wrap:balance}
.on-esp p{margin:0;max-width:560px;font:400 clamp(15px,2.6vh,19px)/1.35 var(--f-body,system-ui),sans-serif;color:#f1e9ff}
.on-esp button{min-height:52px;min-width:200px;margin-top:6px;padding:0 28px;border:0;border-radius:12px;cursor:pointer;background:#241044;color:#fff;font:800 18px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;text-transform:uppercase}
.on-esp button.va{background:linear-gradient(100deg,#c4168f,#9a1fd6 55%,#6a2ff0)}
.on-esp button:focus-visible{outline:3px solid #ff8fdc;outline-offset:3px}
@keyframes on-esp{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.on-esp{animation:none}}`;
let puesto = false;
const css = () => { if (puesto) return; puesto = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); };

// (el golpe que el otro está cargando: su figura lo arma aquí a la vez que él lo mantiene pulsado; pelota/match.js, entraDe)
const arma = (I, c, t) => { if (!I) return; if (!c) { I.charge = null; return; } if (I.charge?.kind !== c[0]) I.charge = { kind: c[0], t0: t || 0 }; I.lastAim = { x: c[1], y: c[2] }; };

export class PartidoOnline {
  /** linea: ya abierta y con los dos dentro. otro: la carta del amigo ({ nombre, … }, salaAmigo.js). semilla: la misma en los dos (el sorteo del saque) */
  constructor({ linea, otro, semilla = 1 }) {
    css(); this.L = linea; this.sede = linea.sede; this.otro = otro; this.semilla = semilla >>> 0; this.epoca = 1; this.M = null;
    this.E = new Emisor(); this.R = new Receptor(); this.nf = 0; this.tf = 0; this.ti = 0; this.oido = performance.now(); this.tAnt = 0;
    this.toques = []; this.nt = 0; this.hechos = 0; this.cola = []; this.pul = null; this.q = 0; this.lag = 0.12;   // (toques: los golpes del invitado, numerados, hasta que el otro dice que los tiene)
    this.suPausa = false; this.miPausa = false; this.suListo = 0; this.empezado = 0; this.seFue = false; this.quiereOtra = this.suOtra = false;
    linea.partido = true; linea.paciencia = 30000; this.dt = 0; linea.alHablar = (m) => this.llega(m); const antes = linea.alCambiar; linea.alCambiar = (e) => { antes?.(e); this.cambia(e); };
  }
  get nombre() { return this.otro?.nombre || T('Tu amigo', 'Zure laguna'); }
  /** De quién es la chapa: el mismo color en las dos pantallas */
  chapa() { let x = Math.imul((this.semilla ^ (this.epoca * 0x9e3779b9)) >>> 0, 0x45d9f3b); x ^= x >>> 16; return x & 1 ? 'azul' : 'rojo'; }
  // ---------------------------------------------------------------- lo que llega
  cambia(e) {
    if (e === 'ok') { this.oido = performance.now(); this.L.manda({ t: 'pausa', on: this.miPausa }); if (this.miListo) this.L.manda({ t: 'listo', e: this.miListo }); if (this.quiereOtra) this.L.manda({ t: 'otra' }); }
    if (e === 'adios' || e === 'llena') this.seFue = true;
  }
  llega(m) {
    if (!m) return; this.oido = performance.now();
    if (m.t === 'f' && !this.sede) { if (m.e !== this.epoca) return; this.R.llega(m, performance.now() / 1000); const ka = this.R.f['m.ka'] || 0; while (this.toques.length && this.toques[0][0] <= ka) this.toques.shift(); if (!this.empezado) this.arranca?.(); }
    else if (m.t === 'i' && this.sede) this.mandos(m);
    else if (m.t === 'pausa') this.suPausa = !!m.on;
    else if (m.t === 'listo') { this.suListo = Math.max(this.suListo, +m.e || 0); this.mira(); }
    else if (m.t === 'bola' && this.sede) this.M?.cambiaBola(null, 'rival');
    else if (m.t === 'otra') { this.suOtra = true; this.mira(); }
    else if (m.t === 'otraya' && !this.sede && +m.e === this.epoca + 1) this.deNuevo();
    else if (m.t === 'juega') this.L.manda({ t: 'voy' });   // (no le había llegado: online/salaAmigo.js)
  }
  mandos(m) {
    if (m.e !== this.epoca) return; this.E.tiene(+m.n || 0, +m.s || 0);
    for (const k of m.k || []) if (k[0] > this.nt) { this.nt = k[0]; this.cola.push(k); }
    if (m.q <= this.q) return; this.q = m.q; this.pul = m.x; const g = this.M?.game;
    // (cuánto tarda en llegar lo que pulsa: del momento que él veía al de aquí. Se descuenta al mirar si pegó pronto o tarde, como con el móvil de mando: game.js, MANDO)
    if (g && m.r != null) this.lag += (lim(g.clock - m.r, 0.02, 0.4) - this.lag) * 0.1;
  }
  // ---------------------------------------------------------------- cada paso del partido (match.js, update)
  /** El partido, un paso: lo que ha pasado (los sucesos). dt: lo que avanza el juego aquí —ya con la cámara lenta de los golpes—; inp: lo que pulsa este jugador */
  paso(M, dt, inp) {
    this.M = M; this.dt = dt; const g = M.game, n = performance.now(), real = Math.min(0.25, this.tAnt ? (n - this.tAnt) / 1000 : dt); this.tAnt = n;
    const pausa = !!M.paused; if (pausa !== this.miPausa) { this.miPausa = pausa; this.L.manda({ t: 'pausa', on: pausa }); }
    const por = this.empezado ? this.porQue(n) : ''; this.aviso(M, por);
    if (this.sede) {
      const para = pausa || !!por || !this.empezado, ev = para ? [] : g.update(dt, inp, this.delOtro());
      for (const e of ev) this.E.suceso(e, g.clock);
      if (this.empezado && n - this.tf >= (para ? 120 : 31)) { this.tf = n; const p = this.E.paquete(foto(g, this.extras(M))); p.e = this.epoca; p.h = Math.round(n); this.L.rapido(p); }
      return ev;
    }
    if (!this.empezado) return [];
    this.enviaMandos(pausa || por ? {} : inp, n);
    // (el paso de aquí dura lo que ha avanzado el reloj del partido: en la cámara lenta de un golpe, las figuras van igual de despacio que la pelota)
    const c0 = g.clock, r = this.R.paso(real); if (!r) return []; pon(g, r.f); if (this.R.h0 !== this.epoca) { this.R.h0 = this.epoca; this.dt = 0; } else if (!por && !pausa) this.dt = lim(g.clock - c0, 0, 0.05);
    if (g.server !== this.sv) { this.sv = g.server; M.hud.saque?.(g.server); }   // (la marca del que saca: la dice el que lleva el partido)
    this.extrasDe(M, this.R.f, r.f); for (const e of r.sucesos) if (e.type === 'end') { e.win = !e.win; if (e.stats) g.stats = e.stats; }   // (ganar, para el otro, es perder)
    return r.sucesos;
  }
  /** Lo que pulsa el amigo, para el partido de aquí (como readInput2 del uno contra uno) */
  delOtro() {
    const x = this.pul || [], k = this.cola.shift(); if (k) this.hechos = k[0];
    arma(this.M?.input2, x[8] >= 0 ? [TIPO[x[9]] || 'hit', lim(x[4], -1, 1), lim(x[5], -1, 1)] : null, this.M?.t);
    const out = { mx: lim(x[0], -1, 1), mz: lim(x[1], -1, 1), aiming: !!x[2], hit: false, drop: false, cut: false, power: lim(x[3], 0, 1), aimX: lim(x[4], -1, 1), aimY: lim(x[5], -1, 1), sprint: !!x[6], ladoGolpe: x[7] ? Math.sign(x[7]) : null,
      cargaPow: x[8] >= 0 ? lim(x[8], 0, 1) : null, cargaKind: TIPO[x[9]] || null, mando: lim(this.lag, 0.02, 0.35) };
    if (k && TIPO[k[1]]) { out[TIPO[k[1]]] = true; out.power = lim(k[2], 0, 1); out.aimX = lim(k[3], -1, 1); out.aimY = lim(k[4], -1, 1); if (k[5]) out.ladoGolpe = Math.sign(k[5]); out.aiming = false; if (this.M?.game) out.mando = lim(this.M.game.clock - k[6], 0.02, 0.35); }
    return out;
  }
  enviaMandos(inp, n) {
    TIPO.forEach((k, i) => { if (inp[k]) this.toques.push([++this.nt, i, r3(inp.power), r3(inp.aimX), r3(inp.aimY), inp.ladoGolpe || 0, r3(this.R.t)]); }); if (this.toques.length > 12) this.toques.shift();
    const x = [r3(inp.mx), r3(inp.mz), inp.aiming ? 1 : 0, r3(inp.power ?? 0.5), r3(inp.aimX), r3(inp.aimY), inp.sprint ? 1 : 0, inp.ladoGolpe || 0, inp.cargaPow == null ? -1 : r3(inp.cargaPow), TIPO.indexOf(inp.cargaKind)];
    // (si cambia algo, ya; si no, 30 veces por segundo: que se sepa que sigue aquí y qué fotos tiene)
    const j = x.join(), nuevo = j !== this.xAnt || TIPO.some(k => inp[k]); if (!nuevo && n - this.ti < 32) return; if (nuevo && n - this.ti < 12) return; this.xAnt = j; this.ti = n;
    this.L.rapido({ t: 'i', e: this.epoca, q: ++this.q, n: this.R.n, s: this.R.ns, r: r3(this.R.t), x, k: this.toques });
  }
  extras(M) { const c = M.input?.charge; return { cg: c ? [c.kind, r3(M.input.lastAim?.x), r3(M.input.lastAim?.y)] : null, ka: this.hechos, cesta: M.cesta, bolas: { you: M.bolaTuya?.n, rival: M.bolaDos?.n }, bola: M.bola?.n }; }
  /** El invitado: las pelotas del cestaño y la que está en juego, las mismas que allí */
  extrasDe(M, f, v = f) {
    arma(M.input2, v['m.cg'], M.t);
    if (f['m.cesta'] === this.cv && f['m.bolas'] === this.bv && f['m.bola'] === this.bn) return; this.cv = f['m.cesta']; this.bv = f['m.bolas']; this.bn = f['m.bola']; if (!this.cv?.you) return;
    M.cesta = this.cv; const de = (sd, n) => this.cv[sd].find(b => b.n === n) || this.cv[sd][0]; M.bolaTuya = de('you', this.bv?.you); M.bolaDos = de('rival', this.bv?.rival); M.bola = [...this.cv.you, ...this.cv.rival].find(b => b.n === this.bn) || M.bolaTuya; M.applyFeel(); M.pintaBolas();
  }
  pide(que) { this.L.manda({ t: que }); }
  // ---------------------------------------------------------------- los dos a la vez
  /** Los dos en la cancha: cumple cuando el otro también ha llegado. Mientras, lo dice */
  juntos(M) {
    this.M = M; this.miListo = this.epoca; this.L.manda({ t: 'listo', e: this.epoca }); this.tAnt = 0;
    return new Promise((res) => { this.arranca = () => { this.arranca = null; if (!M.active) return; this.empezado = this.epoca; this.oido = performance.now(); this.aviso(M, ''); this.L.paciencia = 8000; res(); }; this.mira();
      if (this.arranca) { this.aviso(M, 'llega'); const v = setInterval(() => { if (!this.arranca || !M.active) { clearInterval(v); return; } this.mira(); this.aviso(M, this.seFue ? 'fuera' : this.L.estado === 'ok' ? 'llega' : 'corte'); }, 300); } });
  }
  mira() { if (this.arranca && this.suListo >= this.epoca && this.miListo >= this.epoca) this.arranca(); if (this.sede && this.quiereOtra && this.suOtra) { this.L.manda({ t: 'otraya', e: this.epoca + 1 }); this.deNuevo(); } }
  /** Por qué está parado: '' si no lo está */
  porQue(n) { if (this.M?.game?.phase === 'end') return ''; return this.seFue ? 'fuera' : this.L.estado !== 'ok' ? 'corte' : n - this.oido > CORTE * 1000 ? 'calla' : this.suPausa ? 'pausa' : ''; }
  aviso(M, por) {
    if (por === this.visto && (!por || this.el?.isConnected)) return; this.visto = por; this.el?.remove(); this.el = null; if (!por || !M.hud?.root) return;
    const N = this.nombre, [tit, txt, sal] = { llega: [T(`Esperando a ${N}`, `${N} noiz iritsiko`), T('Está llegando a la cancha. Empezáis los dos a la vez.', 'Kantxara iristen ari da. Biek batera hasiko duzue.'), true],
      corte: [T('Se ha cortado', 'Eten egin da'), T(`Volviendo a conectar con ${N}. El partido sigue donde estaba.`, `${N}(r)ekin berriro lotzen. Partida zegoen tokian jarraituko du.`), true],
      calla: [T(`Esperando a ${N}`, `${N} noiz itzuliko`), T('Ha salido un momento del juego. En cuanto vuelva, seguís.', 'Jokotik atera da une batez. Itzuli bezain laster jarraituko duzue.'), true],
      pausa: [T(`${N} ha parado el partido`, `${N}(e)k partida gelditu du`), T('Seguís en cuanto cierre el menú.', 'Menua ixten duenean jarraituko duzue.'), true],
      fuera: [T(`${N} ha salido del partido`, `${N} partidatik atera da`), T('El partido acaba aquí.', 'Partida hemen amaitu da.'), true] }[por];
    const el = this.el = document.createElement('div'); el.className = 'on-esp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', tit); el.innerHTML = '<b></b><p></p><button type="button"></button>'; el.querySelector('b').textContent = tit; el.querySelector('p').textContent = txt; const b = el.querySelector('button'); b.textContent = por === 'fuera' ? T('Volver al menú', 'Itzuli menura') : T('Salir', 'Irten'); b.hidden = !sal; b.classList.toggle('va', por === 'fuera');
    b.addEventListener('click', () => M.exit(true)); M.hud.root.appendChild(el); if (por === 'fuera') b.focus?.();
  }
  // ---------------------------------------------------------------- otra partida
  /** «Revancha», en el final: empieza cuando la quieren los dos */
  otra(b) { if (this.seFue) { b.textContent = T(`${this.nombre} ha salido`, `${this.nombre} atera da`); b.disabled = true; return; } this.quiereOtra = true; b.textContent = T(`Esperando a ${this.nombre}…`, `${this.nombre} zain…`); b.disabled = true; this.L.manda({ t: 'otra' }); this.mira(); }
  deNuevo() {
    this.quiereOtra = this.suOtra = false; this.epoca++; this.empezado = 0; this.toques = []; this.cola = []; this.pul = null; this.R.vacia(); this.E.vacia(); this.M?.otroPartido?.();
  }
  /** Se acabó: el otro se entera y la línea se cierra */
  fin() { this.arranca = null; this.el?.remove(); this.L.cierra(); }
}
