// EL REY DE LA PISTA (20 dic 2026; el autor: «quiero meter este juego también»). El juego de rotación de las escuelas de pelota y de
// los frontones de los pueblos: dos juegan un tanto y los demás esperan en la fila; el que gana se queda en la cancha —es el rey— y
// suma una corona; el que pierde sale, se pone el último de la fila y entra el siguiente. Gana el primero que junta las coronas
// acordadas. El saque, libre: sin falta ni pasa (game.js, saqueLibre).
//
// Aquí va solo la cuenta: quién está en la cancha, la fila, las coronas y los duelos de los demás mientras tú esperas tu turno, que
// no se juegan a la vista: se resuelven al momento por la media de cada pelotari. El partido (match.js) es uno solo, de principio
// a fin: su marcador lleva las coronas de los dos que están en la cancha y, entre tanto y tanto, cambia el rival (fronton.js,
// 'reyCambia'). Sin nada del navegador: se prueba con tools/pelota-rey.mjs.
import { pelotariRating } from './rules.js';

/** A cuántas coronas se juega, con la duración elegida (rules.js, DURACIONES). */
export const CORONAS = { rapido: 3, normal: 5, largo: 7, pro: 10 };
export const coronasDe = (d) => CORONAS[d] || CORONAS.normal;

export class ReyPista {
  /** tu: { nombre, stats }; rivales: [{ nombre, stats, girl }], el primero ya en la cancha contigo; meta: las coronas del que gana. */
  constructor({ tu, rivales, meta = CORONAS.normal, rnd = Math.random }) {
    this.meta = Math.max(1, meta | 0); this.rnd = rnd;
    this.jugadores = [{ ...tu, yo: true }, ...rivales.map(r => ({ ...r, yo: false }))].map((j, i) => ({ ...j, i, media: pelotariRating(j.stats || {}, j.yo ? '' : j.nombre, 0).ovr }));
    this.coronas = this.jugadores.map(() => 0);
    this.rival = 1;                                            // (quién juega contra ti, o quién es el rey cuando vuelvas)
    this.fila = this.jugadores.slice(2).map(j => j.i);         // (los que esperan, por orden)
    this.duelos = 0; this.campeon = null;
    this.tuRey = false;                                        // (si vienes de ganar: sigues de rey; si no, al ganar lo eres)
  }
  /** Con qué probabilidad gana el rey (el que se queda y saca) al que entra: por sus medias, y algo a favor del que saca. */
  pRey(rey, entra) { const d = this.jugadores[entra].media - this.jugadores[rey].media; return Math.min(0.9, Math.max(0.1, 1 / (1 + Math.pow(10, d / 14)) + 0.04)); }
  /**
   * Acabado un duelo tuyo (gana: 'you' | 'rival'), la rotación. Devuelve:
   *   ganaste; sale y entra (índices, si ganaste y sigue el juego); duelos: [{ g, p }], los de los demás mientras esperabas;
   *   espera: cuántos duelos has estado en la fila; cambia: si el que tienes delante es otro; campeon: el índice del que ha ganado
   *   el juego, o null (siempre en un duelo tuyo: simulado queda en false).
   */
  trasDuelo(gana) {
    const C = this.coronas, r = this.rival, res = { ganaste: gana === 'you', sale: null, entra: null, duelos: [], espera: 0, cambia: false, campeon: null, simulado: false };
    if (this.campeon != null) return { ...res, campeon: this.campeon };
    this.duelos++; res.eraRey = this.tuRey; this.tuRey = res.ganaste;
    if (res.ganaste) {
      C[0]++;
      if (C[0] >= this.meta) { this.campeon = res.campeon = 0; return res; }
      this.fila.push(r); res.sale = r; res.entra = this.rival = this.fila.shift(); res.cambia = res.entra !== r;
      return res;
    }
    C[r]++;
    if (C[r] >= this.meta) { this.campeon = res.campeon = r; return res; }
    // (a la fila, el último; los de delante retan al rey uno a uno hasta que vuelve a tocarte)
    this.fila.push(0);
    let rey = r;
    // (LA CORONA QUE DECIDE SE JUEGA CONTIGO: mientras esperas, nadie llega a la meta. Al que le falta una, si gana su duelo se queda
    // de rey pero sin sumar: el juego nunca se acaba sin ti en la cancha. En la primera prueba, a tres coronas, perdí el primer
    // tanto y la que me ganó se coronó contra los otros tres sin que yo volviera a jugar)
    for (let n = 0; n < 40; n++) {
      const c = this.fila.shift(); if (c === 0) break;
      const gRey = this.rnd() < this.pRey(rey, c), g = gRey ? rey : c, p = gRey ? c : rey, corona = C[g] + 1 < this.meta;
      if (corona) C[g]++;
      this.duelos++; res.duelos.push({ g, p, corona }); this.fila.push(p); rey = g;
    }
    res.espera = res.duelos.length; res.cambia = rey !== r; this.rival = rey;
    return res;
  }
  /** La tarjeta de la rotación, con lo que devolvió trasDuelo */
  tarjeta(res, lang) { return tarjetaRey(this, res, lang); }
  /** Todos, del que más coronas lleva al que menos (a igualdad, tú delante): [{ i, nombre, coronas, yo }] */
  clasificacion() { return this.jugadores.map(j => ({ i: j.i, nombre: j.nombre, coronas: this.coronas[j.i], yo: j.yo })).sort((a, b) => b.coronas - a.coronas || (b.yo ? 1 : 0) - (a.yo ? 1 : 0) || a.i - b.i); }
}

// ------------------------------------------------------------------------------------------------ lo que se lee
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const corto = (n) => String(n || '').split(/\s*\(/)[0].trim();   // (sin el pueblo entre paréntesis)
export const CORONA = '<svg class="rey-co" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 18.5 1.6 7.6l5.5 4.1L12 4.4l4.9 7.3 5.5-4.1L21 18.5z"/><rect fill="currentColor" x="3" y="19.7" width="18" height="2" rx=".8"/></svg>';
export const REY_TXT = {
  es: {
    nombre: 'El rey de la pista', a: (n) => `a ${n} coronas`, coronas: (n) => `${n} ${n === 1 ? 'corona' : 'coronas'}`,
    como: 'Un tanto por duelo. El que gana se queda de rey y suma una corona; el que pierde, a la fila. Saque libre: sin falta ni pasa.',
    corto: 'Un tanto por duelo: el que gana sigue de rey.',
    sigues: '¡Sigues de rey!', eres: '¡Eres el rey!', entra: (n) => `Entra ${n}`, fila: 'A la fila', teToca: '¡Te toca!',
    reyEs: (n, c) => `El rey es ${n} · ${c}`, gana: (g, p) => `<b>${g}</b> gana a ${p}`, sinDuelos: 'Nadie ha podido con el rey',
    orden: 'Fila', campeon: (n) => `¡${n}, rey de la pista!`, campeonTu: '¡Rey de la pista!', con: (c) => `Con ${c}`,
    finTu: '¡Eres el rey de la pista!', finOtro: (n) => `El rey de la pista es ${n}`, clasif: 'Coronas', rivales: 'Rivales',
    aUna: (n) => `${n}, a una corona de ganar.`,
  },
  eu: {
    nombre: 'Pistako erregea', a: (n) => `${n} koroara`, coronas: (n) => `${n} koroa`,
    como: 'Tanto bat norgehiagoka bakoitzeko. Irabazlea errege geratzen da eta koroa bat lortzen du; galtzailea, ilarara. Sake librea: ez falta, ez pasa.',
    corto: 'Tanto bana: irabazlea errege geratzen da.',
    sigues: 'Errege jarraitzen duzu!', eres: 'Errege zara!', entra: (n) => `Sartu da: ${n}`, fila: 'Ilarara', teToca: 'Zure txanda!',
    reyEs: (n, c) => `Erregea: ${n} · ${c}`, gana: (g, p) => `<b>${g}</b> garaile; ${p}, ilarara`, sinDuelos: 'Inork ezin izan du erregearekin',
    orden: 'Ilara', campeon: (n) => `${n}, pistako erregea!`, campeonTu: 'Pistako erregea!', con: (c) => `${c}rekin`,
    finTu: 'Pistako erregea zara!', finOtro: (n) => `Pistako erregea: ${n}`, clasif: 'Koroak', rivales: 'Aurkariak',
    aUna: (n) => `${n}: koroa bat irabazteko.`,
  },
};
export const reyTxt = (lang) => REY_TXT[lang === 'eu' ? 'eu' : 'es'];

/** La tarjeta de la rotación, entre tanto y tanto: qué ha pasado, quién es el rey y cómo va cada uno. */
export function tarjetaRey(R, res, lang = 'es') {
  const T = reyTxt(lang), J = R.jugadores, nom = (i) => esc(corto(J[i].nombre)), rey = J[R.rival];
  let titulo, sub, lista = '';
  if (res.campeon != null) { titulo = res.campeon === 0 ? T.campeonTu : T.campeon(nom(res.campeon)); sub = T.con(T.coronas(R.coronas[res.campeon])); }
  else if (res.ganaste) { titulo = res.eraRey ? T.sigues : T.eres; sub = T.entra(nom(res.entra)); }
  else { titulo = T.teToca; sub = T.reyEs(esc(corto(rey.nombre)), T.coronas(R.coronas[rey.i])); }
  if (!res.ganaste && res.duelos.length) lista = `<ol class="rey-du">${res.duelos.slice(-4).map(d => `<li>${T.gana(nom(d.g), nom(d.p))}</li>`).join('')}</ol>`;
  // (todos, por coronas; el rey lleva la suya y tú, tu color; la fila, debajo, en el orden en que entran)
  const enPista = new Set(res.campeon != null ? [] : [0, R.rival]);
  const tabla = R.clasificacion().map(c => `<span class="rey-j${c.yo ? ' yo' : ''}${enPista.has(c.i) ? ' en' : ''}"><i>${esc(corto(c.nombre))}</i><b>${CORONA}${c.coronas}</b></span>`).join('');
  const fila = res.campeon == null && R.fila.length ? `<p class="rey-fila"><small>${T.orden}</small> ${R.fila.map(nom).join(' › ')}</p>` : '';
  return `<small class="rey-k">${T.nombre}</small><b class="rey-t">${titulo}</b><span class="rey-s">${sub}</span>${lista}<div class="rey-tabla">${tabla}</div>${fila}`;
}
