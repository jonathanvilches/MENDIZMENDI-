// LA HINCHADA (29 dic 2026; el autor: «me falta un poco de voces chillando. Aupa Miquel o Aupa Iñaki», «tanto de hombres como de mujeres», «que varias personas
// coreen el nombre del pelotari a la vez» y «la charanga se oía un poco de fondo entre los gritos de la gente y el barullo»). Tres cosas, por encima del rumor de la
// grada (audio/pistas.js, Grada):
//   · gritos con el nombre de quien juega («¡Aupa, Iñaki!») o sin él («¡Eutsi!», «¡Qué pelotazo!»): src/assets/gritos/<quién>.<palabra>.<voz>.mp3. Nunca uno solo y nítido: tres
//     personas casi a la vez, cada una lo suyo, apagadas por la distancia y con el eco del frontón (el autor, 29 dic: «más difuminado entre las personas que están gritando y que no
//     sea tan claro el sonido»), y pocos («ahora hay demasiados ánimos, se anima demasiado»): uno por tanto como mucho, y siete segundos entre uno y otro
//   · el coro: la grada entera corea un nombre («¡I-ña-ki! ¡I-ña-ki!»): src/assets/coros/<quién>.mp3
//   · la charanga, de fondo durante todo el partido y en todos los frontones (src/assets/charanga/): tres pasadas de una ranchera, un respiro, y otra; con la pelota en juego, más bajo. Se tiene que oír
//     un poco y sin distinguirse bien (el autor, 30 dic 2026: «un pequeño grupo de música que está con un montón de gente que está viendo el partido. Se oye un poquito… Demasiado definida»): suena donde
//     la gente, con su mismo eco y tan alto como ella, y baja con ella cuando habla el comentarista. Son rancheras, que es lo que se lleva en Navarra. NUNCA pasodobles
//     ni otros tópicos españoles (el autor: «en la pelota todo lo que tenga que ver con la cultura española no suele cuadrar»), y nunca una canción que exista.
// Todo está hecho para el juego (LICENCIAS.md en cada carpeta).
//
// El partido solo cuenta lo que pasa (match.js: saque, golpe, tanto, descanso, entrada, fin) y da el paso del reloj (tick); aquí se decide qué se grita. Reglas:
//   · con el comentarista hablando no se le grita encima: el grito espera su hueco y, si no llega, sale de lejos —apagado, y con la grada entera bajada mientras él habla, audio.js—,
//     que es como se oye en la tele. Sin eso, como se comenta casi todo el partido, en tres tantos se oían cinco gritos (medido)
//   · en pausa, silencio; y al golpear el saque, lo que quedara por gritar se calla
//   · nunca dos veces seguidas lo mismo, y hombres y mujeres por turnos
//   · cada sonido se descomprime al ir a usarlo y se suelta al acabar: en la memoria del móvil no hay más de cinco a la vez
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
const quienEs = (nombre) => fold(splitName(nombre || '').name).split(/[\s,·-]+/).find(p => GRITOS[p] && SONIDOS.has('coros/' + p)) || '';

const ANIMO = ['vamos', 'venga', 'aupa', 'dale', 'animo', 'eutsi', 'hala-ahi'], BIEN = ['eso-es', 'muy-bien', 'buena', 'mucho', 'bravo', 'ederki', 'hori-da', 'oso-ondo', 'gora', 'otra'];
// (con el juego en euskera, lo que se grita en euskera)
const EUSKERA = new Set(['aupa', 'eutsi', 'gora', 'ederki', 'hori-da', 'oso-ondo', 'bravo', 'animo']);
// (cuánto se oye cada cosa: la charanga, como el murmullo de la gente; y por encima, los gritos y el coro. Medido en tools/prueba-gritos.mjs, G5)
const VOL = { grito: 0.84, coro: 0.6, charanga: 0.36 };
// (y cuánto llega derecho y cuánto de eco: de la charanga, lo que más se oye es el eco del frontón)
const DERECHO = { grito: 0.4, coro: 0.6, charanga: 0.2 }, ECO = 1.5;
// (cuántos gritan a la vez; los segundos, por lo menos, entre un grito y otro, y entre un coro y otro —menos cuando se saca para ganar—; y lo que baja la charanga con la pelota en juego)
const JUNTOS = 3, ESPERA = 7, ESPERA_CORO = 150, ESPERA_LIDER = 60, EN_JUEGO = 0.7;
// (el azar, propio: el del juego lo usan las pruebas que repiten el mismo partido)
const dado = (sem) => { let s = (sem >>> 0) % 2147483646 + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

export class Hinchada {
  /** audio: PelotaAudio · quienes: () => ({ you: [nombres], rival: [nombres] }) · eu: en euskera · habla: () => el comentarista está hablando ·
   *  musica: () => la música está puesta en Ajustes · aparta: (s) => calla la música del juego esos segundos · corea: (lado, s) => la grada acompaña el coro */
  constructor(o) {
    this.o = o; this.t = 0; this.cola = []; this.suenan = new Set(); this.dichas = []; this.az = dado(o.semilla ?? Date.now());
    this.mujer = this.az() < 0.5; this.tCoro = this.tGrito = -99; this.tFin = 0;
    this.pieza = Math.floor(this.az() * RANCHERAS.length); this.pasada = 0; this.tToca = Infinity; this.jugando = false;   // (la charanga: qué ranchera, por qué pasada va, cuándo empieza la siguiente —hasta que salen los pelotaris, nunca— y si la pelota está en juego)
  }

  // ---- lo que pasa en el partido ----
  /** Los pelotaris salen a la cancha: la charanga y un ánimo */
  entrada() { this.toca(0.6); this.anima(1.6); }
  /** Se va a sacar: algún ánimo, no en cada saque; en el tanto que puede ser el último, la grada corea a quien está a uno (lider) */
  saque({ saca = 'you', lider = null } = {}) {
    this.toca(0.3); if (lider && this.t - this.tCoro > ESPERA_LIDER && this.corea(lider, 0.9)) return;
    if (this.az() < 0.4) this.anima(0.35, saca);
  }
  /** Un golpe: con el saque se callan, y la charanga baja; en un peloteo muy largo, alguno que no se aguanta */
  golpe(n) {
    if (n === 1) { this.cola = this.cola.filter(x => x.tipo === 'charanga'); this.ritmo(true); return; }
    if (n >= 12 && n % 6 === 0 && this.az() < 0.4) this.anima(0.15);
  }
  /** Un tanto: gana (you/rival), bueno (de 0 a 1, lo bueno que ha sido), limpio (ganado y no por un fallo), racha (los que lleva seguidos), final, golpazo */
  tanto({ gana, bueno = 0, limpio = true, racha = 0, final = false, golpazo = false }) {
    this.cola = this.cola.filter(x => x.tipo === 'charanga'); this.ritmo(false);
    if (final) { this.corea(gana, 1.6, true); this.tGrito = -99; this.anima(7, gana); return; }
    if ((bueno > 0.75 || racha === 3 || racha === 5 || racha === 8) && this.t - this.tCoro > ESPERA_CORO && this.corea(gana, limpio ? 1.3 : 2)) return;
    if (limpio && this.az() < 0.3 + bueno * 0.7) this.pon(golpazo ? this.suelto(['que-pelotazo']) : this.az() < 0.3 ? this.conNombre(gana) : this.suelto(BIEN), 0.7 + this.az() * 0.4, { max: 3, con: BIEN });
  }
  /** El descanso: es cuando más se oye a la charanga */
  descanso() { this.cola = this.cola.filter(x => x.tipo === 'charanga'); this.ritmo(false); this.toca(0.8, true); this.anima(4); }

  // ---- qué se grita ----
  lado(pref) { return pref && this.az() < 0.6 ? pref : this.az() < 0.5 ? 'you' : 'rival'; }
  // (con nombre o sin él, a partes iguales; los de quien no tiene el nombre grabado, siempre sin nombre, para que la grada no parezca de un solo lado)
  anima(en, pref) { this.pon(this.az() < 0.6 ? this.conNombre(this.lado(pref)) : this.suelto(ANIMO), en + this.az() * 0.5, { max: 2.4 }); }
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
  // (g, el que manda, y con él otros dos de la grada, casi a la vez y cada uno lo suyo —de las palabras de con—: así no sobresale ninguno)
  pon(g, en, { max = 2, con = ANIMO } = {}) {
    if (!g || this.t + en - this.tGrito < ESPERA) return; this.tGrito = this.t + en;
    const voces = [{ k: g.k, d: this.az() * 0.2, v: 1 }]; for (let i = 1; i < JUNTOS; i++) { const o = i === 1 && !g.k.startsWith('gritos/_') ? this.elige(GRITOS[g.k.slice(7).split('.')[0]].filter(x => x.k !== g.k && (!this.o.eu || x.pal === 'aupa'))) : this.suelto(con); if (o) voces.push({ k: o.k, d: 0.08 + this.az() * 0.5, v: 0.75 + this.az() * 0.2 }); }
    for (const x of voces) x.buf = this.trae(x.k); this.cola.push({ k: g.k, tipo: 'grito', en: this.t + en, max, v: 1, voces });
  }
  /** La grada corea el nombre de los de ese lado (de uno de ellos, por parejas). false si no está grabado */
  corea(lado, en, dos = false) {
    const L = (this.o.quienes()?.[lado] || []).map(quienEs).filter(Boolean); if (!L.length) return false;
    const k = 'coros/' + L[Math.floor(this.az() * L.length)], voces = [{ k, d: 0, v: 1, buf: this.trae(k) }]; this.tCoro = this.t;
    this.cola.push({ k, tipo: 'coro', en: this.t + en, max: 5, v: 1, voces, lado }); if (dos) this.cola.push({ k, tipo: 'coro', en: this.t + en + 4.4, max: 5, v: 0.85, voces, lado });
    return true;
  }
  /** Que empiece la charanga dentro de tantos segundos, si no ha empezado. ya: y si está en un respiro, que lo acorte */
  toca(en, ya = false) { if (this.tocando() || (this.tToca < Infinity && !ya)) return; this.tToca = Math.min(this.tToca, this.t + en); }
  tocando() { return this.cola.some(x => x.tipo === 'charanga') || [...this.suenan].some(n => n.tipo === 'charanga' && !n.baja); }
  // (la charanga sigue sola: tres pasadas —unos cuarenta y cinco segundos— de una ranchera, un respiro y la siguiente. Cada pasada se pide un poco antes de que acabe la anterior)
  charanga() {
    if (!this.o.musica()) { if (this.tocando()) { this.cola = this.cola.filter(x => x.tipo !== 'charanga'); this.baja('charanga', 0.6); this.tToca = this.t; } return; }
    if (!RANCHERAS.length || this.t < this.tToca - 2.5) return;
    const k = RANCHERAS[this.pieza % RANCHERAS.length] + 'abc'[this.pasada], en = Math.max(this.t, this.tToca); this.cola.push({ k, tipo: 'charanga', en, max: 8, v: 1, voces: [{ k, d: 0, v: 1, buf: this.trae(k) }] });
    this.tToca = Infinity; this.pasada = (this.pasada + 1) % 3; if (!this.pasada) this.pieza++;
  }
  // (con la pelota en juego, más bajo: que manden la pelota y el golpe)
  ritmo(jugando) { this.jugando = jugando; const c = this.o.audio.ctx; for (const n of this.suenan) if (n.tipo === 'charanga' && !n.baja) n.g.gain.setTargetAtTime(VOL.charanga * (jugando ? EN_JUEGO : 1), c.currentTime, 0.5); }

  // ---- el sonido ----
  trae(k) {
    const c = this.o.audio.ctx, u = SONIDOS.get(k); if (!c || !u) return Promise.resolve(null);
    const p = Promise.resolve(typeof u === 'function' ? u() : u).then(d => fetch(d)).then(r => r.arrayBuffer()).then(a => new Promise((ok, mal) => { const q = c.decodeAudioData(a, ok, mal); if (q?.then) q.then(ok, mal); })).catch(() => null);
    p.then(b => { p.b = b; p.ya = true; }); return p;
  }
  // (el frontón: lo que llega derecho, poco, y el eco de la sala, que es lo que más se oye de la gente que grita lejos. El eco, un segundo escaso de ruido que se apaga, distinto en cada
  // oído)
  sala() {
    const A = this.o.audio, c = A.ctx; if (this.S && this.S.bus === A.bus) return this.S; if (!c || !A.bus) return null;
    const S = this.S = { bus: A.bus, seco: c.createGain(), eco: c.createGain() }, n = Math.round(c.sampleRate * 0.95), ir = c.createBuffer(2, n, c.sampleRate), az = dado(7), V = c.createConvolver();
    for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); let y = 0; for (let i = Math.round(c.sampleRate * 0.012); i < n; i++) { y += ((az() * 2 - 1) - y) * 0.35; d[i] = y * Math.exp(-5.2 * i / n); } }
    V.buffer = ir; S.seco.connect(A.bus); S.eco.connect(V); V.connect(A.bus); return S;
  }
  suena(x) {
    const S = this.sala(), A = this.o.audio, c = A.ctx, charanga = x.tipo === 'charanga', V = x.voces.filter(v => v.buf.b); if (!S || !V.length) return;
    const t = c.currentTime, dura = Math.max(...V.map(v => v.d + v.buf.b.duration));
    for (const v of V) {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), b = v.buf.b; s.buffer = b; f.type = 'lowpass';
      f.frequency.value = charanga ? 1300 : x.lejos ? 1000 : x.tipo === 'coro' ? 1700 : 1100 + this.az() * 500; if (x.tipo === 'grito') s.playbackRate.value = 0.95 + this.az() * 0.1;
      g.gain.value = VOL[x.tipo] * x.v * v.v * (x.lejos ? 0.8 : 1) * (charanga && this.jugando ? EN_JUEGO : 1); s.connect(f); f.connect(g); let fin = g;
      // (y de la charanga, sin el bombo y los bajos, que se oían más que la gente: un grupo pequeño y lejos no los trae)
      if (charanga) { const h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 340; g.connect(h); fin = h; }
      if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = charanga ? 0.45 : x.tipo === 'coro' ? 0.2 : -0.35 + this.az() * 1.2; fin.connect(p); fin = p; }
      const seco = c.createGain(), eco = c.createGain(); seco.gain.value = DERECHO[x.tipo]; eco.gain.value = ECO; fin.connect(seco); seco.connect(S.seco); fin.connect(eco); eco.connect(S.eco);
      s.start(t + v.d); const n = { tipo: x.tipo, k: v.k, s, g }; this.suenan.add(n);
      s.onended = () => { this.suenan.delete(n); try { fin.disconnect(); } catch (e) { /* ya suelto */ } };
    }
    if (charanga) { this.tToca = this.t + dura + (this.pasada ? 0.4 : 12 + this.az() * 8); this.o.aparta?.(dura + 22); } else this.tFin = Math.max(this.tFin, this.t + dura * (x.tipo === 'coro' ? 0.9 : 0.7) + (x.lejos ? 1.2 : 0));
    if (x.tipo === 'coro') this.o.corea?.(x.lado, dura);
    this.o.oye?.(x);   // (para las pruebas: tools/prueba-gritos.mjs)
  }
  /** Apaga lo que esté sonando de ese tipo (o todo) en s segundos */
  baja(tipo, s = 0.3) { const c = this.o.audio.ctx; for (const n of this.suenan) if (!tipo || n.tipo === tipo) { if (n.baja) continue; n.baja = true; try { const t = c.currentTime; n.g.gain.setTargetAtTime(0, t, s / 3); n.s.stop(t + s + 0.1); } catch (e) { /* ya había acabado */ } } }
  /** El paso del reloj del partido. parado: en pausa o con una ventana delante, todo calla y nada empieza */
  tick(dt, parado) {
    if (parado) { if (!this.parado) { this.parado = true; this.sigue = this.tToca < Infinity || this.tocando(); this.cola = []; this.baja(null, 0.35); this.tToca = Infinity; } return; }
    if (this.parado) { this.parado = false; if (this.sigue) this.tToca = this.t + 0.8; } this.t += dt; this.charanga(); if (!this.cola.length) return;
    const habla = this.o.habla();
    this.cola = this.cola.filter((x) => {
      if (this.t < x.en) return true;
      const ya = x.voces.every(v => v.buf.ya); if (ya && !x.voces[0].buf.b) { if (x.tipo === 'charanga') this.tToca = this.t + 20; return false; }
      // (la charanga es música de fondo: no espera a nadie. Los gritos, a que acabe el anterior y a que calle el comentarista; si no calla, de lejos)
      if (ya && (x.tipo === 'charanga' || (this.t >= this.tFin && (!habla || this.t - x.en > (x.tipo === 'coro' ? 2.5 : 1.2))))) { x.lejos = habla && x.tipo !== 'charanga'; this.suena(x); return false; }
      if (this.t - x.en < x.max) return true; if (x.tipo === 'charanga') this.tToca = this.t + 5; return false;
    });
  }
  /** Se acabó el partido (o se sale de él) */
  fin() { this.cola = []; this.baja(null, 0.6); this.tToca = Infinity; this.S = null; this.o.aparta?.(0.6); }
}
