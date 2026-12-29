// LA HINCHADA (29 dic 2026; el autor: «me falta un poco de voces chillando. Aupa Miquel o Aupa Iñaki», «tanto de hombres como de mujeres», «que varias personas
// coreen el nombre del pelotari a la vez» y «la charanga se oía un poco de fondo entre los gritos de la gente y el barullo»). Tres cosas, por encima del rumor de la
// grada (audio/pistas.js, Grada):
//   · gritos sueltos, con el nombre de quien juega («¡Aupa, Iñaki!») o sin él («¡Eutsi!», «¡Qué pelotazo!»): src/assets/gritos/<quién>.<palabra>.<voz>.mp3
//   · el coro: la grada entera corea un nombre («¡I-ña-ki! ¡I-ña-ki!»): src/assets/coros/<quién>.mp3
//   · la charanga, lejos y bajita, solo en algunos pueblos y en las finales: src/assets/charanga/. Son rancheras, que es lo que se lleva en Navarra. NUNCA pasodobles
//     ni otros tópicos españoles (el autor: «en la pelota todo lo que tenga que ver con la cultura española no suele cuadrar»), y nunca una canción que exista.
// Todo está hecho para el juego (LICENCIAS.md en cada carpeta).
//
// El partido solo cuenta lo que pasa (match.js: saque, golpe, tanto, descanso, entrada, fin) y da el paso del reloj (tick); aquí se decide qué se grita. Reglas:
//   · con el comentarista hablando no se le grita encima: el grito espera su hueco y, si no llega, sale de lejos —apagado, y con la grada entera bajada mientras él habla, audio.js—,
//     que es como se oye en la tele. Sin eso, como se comenta casi todo el partido, en tres tantos se oían cinco gritos (medido)
//   · en pausa, silencio; y al golpear el saque, lo que quedara por gritar se calla
//   · nunca dos veces seguidas lo mismo, y hombres y mujeres por turnos
//   · cada sonido se descomprime al ir a usarlo y se suelta al acabar: en la memoria del móvil no hay más de tres o cuatro a la vez
import { splitName } from './ficha.js';
import { fold } from '../util/text.js';

const URLS = import.meta.env.DEV ? import.meta.glob('../assets/{gritos,coros,charanga}/*.mp3', { query: '?url', import: 'default' }) : import.meta.glob('../assets/{gritos,coros,charanga}/*.mp3', { eager: true, query: '?url', import: 'default' });
// (las direcciones, a mano por carpeta y nombre: 'gritos/inaki.aupa.h1')
const SONIDOS = new Map(Object.entries(URLS).map(([p, u]) => [p.replace(/^.*assets\//, '').replace('.mp3', ''), u]));
// (los gritos de cada quien: { inaki: [{ k: 'gritos/inaki.aupa.h1', pal: 'aupa', mujer: false }, …], _: […] })
const GRITOS = {};
for (const k of SONIDOS.keys()) if (k.startsWith('gritos/')) { const [q, pal, voz] = k.slice(7).split('.'); (GRITOS[q] ||= []).push({ k, pal, mujer: voz[0] === 'm' }); }
const RANCHERAS = [...new Set([...SONIDOS.keys()].filter(k => k.startsWith('charanga/')).map(k => k.slice(0, -1)))].sort();
/** Con qué nombre lo anima la grada: el de pila o, si no está grabado, el apellido; '' si no hay ninguno */
export const quienEs = (nombre) => fold(splitName(nombre || '').name).split(/[\s,·-]+/).find(p => GRITOS[p] && SONIDOS.has('coros/' + p)) || '';

const ANIMO = ['vamos', 'venga', 'aupa', 'dale', 'animo', 'eutsi', 'hala-ahi'], BIEN = ['eso-es', 'muy-bien', 'buena', 'mucho', 'bravo', 'ederki', 'hori-da', 'oso-ondo', 'gora', 'otra'];
// (con el juego en euskera, lo que se grita en euskera)
const EUSKERA = new Set(['aupa', 'eutsi', 'gora', 'ederki', 'hori-da', 'oso-ondo', 'bravo', 'animo']);
// (cuánto se oye cada cosa. La charanga va de fondo pero se tiene que oír por encima del murmullo —el autor, 29 dic, con una muestra en la que iba muy baja: «con la gente de fondo no se
// oye mucho la ranchera»—, y por debajo de los gritos y del coro. Medido en tools/prueba-gritos.mjs, G5)
const VOL = { grito: 0.52, coro: 0.62, charanga: 0.28 };
// (el azar, propio: el del juego lo usan las pruebas que repiten el mismo partido)
const dado = (sem) => { let s = (sem >>> 0) % 2147483646 + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const suma = (t) => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/** ¿Hay charanga en este frontón? En las finales, siempre; si no, la mitad de las plazas al aire libre y uno de cada cuatro cubiertos, y siempre los mismos */
export const conCharanga = (lugar, aireLibre, final) => !!final || suma(lugar) % 100 < (aireLibre ? 50 : 25);

export class Hinchada {
  /** audio: PelotaAudio · quienes: () => ({ you: [nombres], rival: [nombres] }) · eu: en euskera · charanga: hay charanga · habla: () => el comentarista está hablando ·
   *  musica: () => la música está puesta en Ajustes · aparta: (s) => calla la música del juego esos segundos · corea: (lado, s) => la grada acompaña el coro */
  constructor(o) {
    this.o = o; this.t = 0; this.cola = []; this.suenan = new Set(); this.dichas = []; this.az = dado(o.semilla ?? Date.now());
    this.mujer = this.az() < 0.5; this.tCoro = -99; this.tFin = 0; this.pasada = Math.floor(this.az() * 9); this.tantos = 0; this.pieza = null; this.tCharanga = -99;
  }

  // ---- lo que pasa en el partido ----
  /** Los pelotaris salen a la cancha: la charanga y unos cuantos ánimos */
  entrada() { this.toca(0.6); this.anima(2, 1.2, 1.5); }
  /** Se va a sacar: de uno a tres ánimos, repartidos entre los dos; en el tanto que puede ser el último, la grada corea a quien está a uno (lider) */
  saque({ saca = 'you', lider = null } = {}) {
    if (lider && this.t - this.tCoro > 12 && this.corea(lider, 0.9)) return;
    const u = this.az(); this.anima(u < 0.3 ? 1 : u < 0.75 ? 2 : 3, 0.25, 1.15, saca);
  }
  /** Un golpe: con el saque se callan; en un peloteo largo, alguno que no se aguanta */
  golpe(n) {
    if (n === 1) { this.cola = this.cola.filter(x => x.sigue); this.baja('charanga', 1.2); return; }
    if (n >= 9 && n % 5 === 4 && this.az() < 0.45) this.pon(this.az() < 0.5 ? this.conNombre(this.lado()) : this.suelto(ANIMO), 0.15, { max: 0.8, v: 0.8 });
  }
  /** Un tanto: gana (you/rival), bueno (de 0 a 1, lo bueno que ha sido), limpio (ganado y no por un fallo), racha (los que lleva seguidos), final, golpazo */
  tanto({ gana, bueno = 0, limpio = true, racha = 0, final = false, golpazo = false }) {
    this.cola = []; this.tantos++;
    if (final) { this.corea(gana, 1.6, true); this.anima(2, 6.5, 1.4, gana); this.toca(3.2); return; }
    const coro = (bueno > 0.75 || racha === 3 || racha === 5 || racha === 8) && this.t - this.tCoro > 60 && this.corea(gana, limpio ? 1.3 : 2);
    if (!coro && limpio) { const n = 1 + (this.az() < 0.35 + bueno * 0.5) + (bueno > 0.6); for (let i = 0; i < n; i++) this.pon(golpazo && !i ? this.suelto(['que-pelotazo']) : this.az() < 0.3 ? this.conNombre(gana) : this.suelto(BIEN), 0.7 + i * 0.9 + this.az() * 0.4, { max: 3 }); }
    // (la charanga, entre tanto y tanto, cada tres o cuatro)
    if (this.tantos % 3 === 0) this.toca(1.4);
  }
  /** El descanso: es cuando más se oye a la charanga */
  descanso() { this.cola = []; this.toca(1.2); this.anima(2, 4, 2.4); }

  // ---- qué se grita ----
  lado(pref) { return pref && this.az() < 0.6 ? pref : this.az() < 0.5 ? 'you' : 'rival'; }
  // (con nombre o sin él, a partes iguales; los de quien no tiene el nombre grabado, siempre sin nombre, para que la grada no parezca de un solo lado)
  anima(n, desde, cada, pref) { for (let i = 0; i < n; i++) this.pon(this.az() < 0.6 ? this.conNombre(this.lado(pref)) : this.suelto(ANIMO), desde + i * cada + this.az() * 0.5, { max: 2.4 }); }
  conNombre(lado) {
    const L = (this.o.quienes()?.[lado] || []).map(quienEs).filter(Boolean); if (!L.length) return this.suelto(ANIMO);
    const q = L[Math.floor(this.az() * L.length)]; return this.elige(this.o.eu ? GRITOS[q].filter(g => g.pal === 'aupa') : GRITOS[q]);
  }
  suelto(pal) { return this.elige((GRITOS._ || []).filter(g => pal.includes(g.pal) && (!this.o.eu || EUSKERA.has(g.pal)))) || this.elige((GRITOS._ || []).filter(g => g.pal === 'aupa')); }
  // (por turnos, hombre y mujer; y ni el mismo grito ni la misma palabra que los últimos)
  elige(L) {
    if (!L.length) return null; const ult = this.dichas, nuevas = L.filter(g => !ult.includes(g.k)), dif = nuevas.filter(g => !ult.slice(-2).some(k => k.split('.')[1] === g.pal && k.startsWith('gritos/_'))), voz = (dif.length ? dif : nuevas.length ? nuevas : L), T = voz.filter(g => g.mujer === this.mujer), R = T.length ? T : voz;
    const g = R[Math.floor(this.az() * R.length)]; this.mujer = !g.mujer; ult.push(g.k); if (ult.length > 9) ult.shift(); return g;
  }
  pon(g, en, { max = 2, v = 1 } = {}) { if (g) this.cola.push({ k: g.k, tipo: 'grito', en: this.t + en, max, v, buf: this.trae(g.k) }); }
  /** La grada corea el nombre de los de ese lado (de uno de ellos, por parejas). false si no está grabado */
  corea(lado, en, dos = false) {
    const L = (this.o.quienes()?.[lado] || []).map(quienEs).filter(Boolean); if (!L.length) return false;
    const k = 'coros/' + L[Math.floor(this.az() * L.length)], buf = this.trae(k); this.tCoro = this.t;
    this.cola.push({ k, tipo: 'coro', en: this.t + en, max: 5, v: 1, buf, lado, sigue: false }); if (dos) this.cola.push({ k, tipo: 'coro', en: this.t + en + 4.4, max: 5, v: 0.85, buf, lado });
    return true;
  }
  /** La charanga toca una pasada (unos 15 segundos) de su ranchera; en cada partido, la suya */
  toca(en) {
    if (!this.o.charanga || !RANCHERAS.length || !this.o.musica() || this.t - this.tCharanga < 24) return;
    this.pieza ??= RANCHERAS[Math.floor(this.az() * RANCHERAS.length)]; this.tCharanga = this.t;
    const k = this.pieza + 'abc'[this.pasada++ % 3]; this.cola.push({ k, tipo: 'charanga', en: this.t + en, max: 6, v: 1, buf: this.trae(k), sigue: true });
  }

  // ---- el sonido ----
  trae(k) {
    const c = this.o.audio.ctx, u = SONIDOS.get(k); if (!c || !u) return Promise.resolve(null);
    const p = Promise.resolve(typeof u === 'function' ? u() : u).then(d => fetch(d)).then(r => r.arrayBuffer()).then(a => new Promise((ok, mal) => { const q = c.decodeAudioData(a, ok, mal); if (q?.then) q.then(ok, mal); })).catch(() => null);
    p.then(b => { p.b = b; p.ya = true; }); return p;
  }
  // (la plaza: el sonido directo, un poco apagado por la distancia, y dos rebotes de las paredes; la gente, a la derecha, que es donde está la grada)
  sala() {
    const A = this.o.audio, c = A.ctx; if (this.S && this.S.bus === A.bus) return this.S; if (!c || !A.bus) return null;
    const S = this.S = { bus: A.bus, en: c.createGain() }; S.en.connect(A.bus);
    for (const [s, v] of [[0.045, 0.22], [0.095, 0.12]]) { const d = c.createDelay(0.2), g = c.createGain(); d.delayTime.value = s; g.gain.value = v; S.en.connect(d); d.connect(g); g.connect(A.bus); }
    return S;
  }
  suena(x) {
    const S = this.sala(), c = this.o.audio.ctx, b = x.buf.b; if (!S || !b) return;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime, charanga = x.tipo === 'charanga', lejos = this.az();
    s.buffer = b; f.type = 'lowpass'; f.frequency.value = charanga ? 3800 : x.lejos ? 2400 : x.tipo === 'coro' ? 5200 : 3600 + lejos * 3200; g.gain.value = VOL[x.tipo] * x.v * (x.tipo === 'grito' ? 0.78 + lejos * 0.5 : 1) * (x.lejos ? 0.8 : 1);
    s.connect(f); f.connect(g); let fin = g;
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = charanga ? 0.25 : x.tipo === 'coro' ? 0.3 : 0.02 + this.az() * 0.7; g.connect(p); fin = p; }
    fin.connect(S.en); s.start(t);
    const n = { tipo: x.tipo, k: x.k, s, g, t0: this.t, fin: this.t + b.duration }; this.suenan.add(n); s.onended = () => { this.suenan.delete(n); try { fin.disconnect(); } catch (e) { /* ya suelto */ } };
    if (x.tipo !== 'charanga') this.tFin = Math.max(this.tFin, this.t + b.duration * (x.tipo === 'coro' ? 0.9 : 0.7) + (x.lejos ? 1.2 : 0)); else this.o.aparta?.(b.duration);
    if (x.tipo === 'coro') this.o.corea?.(x.lado, b.duration);
    this.o.oye?.(x);   // (para las pruebas: tools/prueba-gritos.mjs)
  }
  /** Apaga lo que esté sonando de ese tipo (o todo) en s segundos */
  baja(tipo, s = 0.3) { const c = this.o.audio.ctx; for (const n of this.suenan) if (!tipo || n.tipo === tipo) { if (n.baja) continue; n.baja = true; try { const t = c.currentTime; n.g.gain.setTargetAtTime(0, t, s / 3); n.s.stop(t + s + 0.1); } catch (e) { /* ya había acabado */ } if (n.tipo === 'charanga') this.o.aparta?.(s); } }
  /** El paso del reloj del partido. parado: en pausa o con una ventana delante, todo calla y nada empieza */
  tick(dt, parado) {
    if (parado) { if (!this.parado) { this.parado = true; this.cola = []; this.baja(null, 0.35); } return; }
    this.parado = false; this.t += dt; if (!this.cola.length) return;
    const habla = this.o.habla();
    this.cola = this.cola.filter((x) => {
      if (this.t < x.en) return true;
      if (x.buf.ya && !x.buf.b) return false;
      // (la charanga es música de fondo: no espera a nadie. Los gritos, a que acabe el anterior y a que calle el comentarista; si no calla, de lejos)
      if (x.buf.ya && (x.tipo === 'charanga' || (this.t >= this.tFin && (!habla || this.t - x.en > (x.tipo === 'coro' ? 2.5 : 1.2))))) { x.lejos = habla && x.tipo !== 'charanga'; this.suena(x); return false; }
      return this.t - x.en < x.max;
    });
  }
  /** Se acabó el partido (o se sale de él) */
  fin() { this.cola = []; this.baja(null, 0.6); this.S = null; }
}
