// Tu pelotari crece partido a partido: cada partido acabado da experiencia (más si ganas) y entrena sus cuatro cualidades
// según lo que has hecho en la cancha. La fuerza, con los golpes cargados; la velocidad, con las pelotas a las que
// llegas; la agilidad, con las voleas, los ganchos y los tantos largos; la precisión, con los golpes en su momento y los
// tantos que haces. Todas empiezan en 3, la media de siempre, y suben poco a poco hasta 5: cada vez cuesta más subir.
// Se guarda en el perfil (profile.pelotari); el partido lo pide con youStats y la ficha y las cartas lo enseñan.
// Cada partido da también txanponak (profile.coins, los de siempre), para los sobres y las leyendas (game/leyendas.js):
// 30 si ganas —y más si ganas seguido o ya no eres aficionado, y a veces los vecinos ponen algo: miFronton.js, dineroPartido y colecta—, 12 si pierdes y 4 por
// pelotear o un reto.
import { profile, saveProfile } from './profile.js';
import { dineroPartido, colecta } from './miFronton.js';

export const CUALIDADES = ['fuerza', 'velocidad', 'agilidad', 'precision'];
const BASE = 3, TOPE = 5, K = 600;   // (cada partido, casi una décima; con unos 20 partidos, cerca de 4,1; con 60, cerca de 4,9)
const sube = (pts) => (TOPE - BASE) * (1 - Math.exp(-Math.max(0, pts) / K));

/** Lo que cuesta pasar del nivel n al siguiente (el 1 al 2, 100; cada uno, 30 más). */
const cuesta = (n) => 100 + (n - 1) * 30;
/** El nivel de una experiencia: { n, en (lo que llevas de este nivel), falta (lo que cuesta entero) }. */
export function nivelDe(xp = 0) {
  let n = 1, x = Math.max(0, Math.round(xp));
  while (x >= cuesta(n) && n < 99) { x -= cuesta(n); n++; }
  return { n, en: x, falta: cuesta(n) };
}

function datos() {
  const P = profile(), d = P.pelotari ||= {};
  d.xp ||= 0; d.partidos ||= 0; d.ganados ||= 0; d.pts ||= {};
  for (const k of CUALIDADES) d.pts[k] ||= 0;
  return d;
}

/** Las cualidades (de 3 a 5, con decimales), como las del rival, { fuerza, velocidad, agilidad, precision }, que dan esos puntos de entreno. */
export const cualidadesDe = (pts = {}) => Object.fromEntries(CUALIDADES.map(k => [k, Math.round((BASE + sube(pts[k] || 0)) * 100) / 100]));
/** Las tuyas de ahora. */
export const tusCualidades = () => cualidadesDe(datos().pts);

/** Tu pelotari: nivel, experiencia, partidos y ganados (para la ficha y las cartas). */
export function tuPelotari() { const d = datos(); return { ...nivelDe(d.xp), xp: d.xp, partidos: d.partidos, ganados: d.ganados, rachaMax: Math.max(d.rachaMax || 0, d.ganados ? 1 : 0) }; }
/** Tus últimos partidos, del último al primero: { r (el rival), y, v (tus tantos y los suyos), g (1 si ganaste), f (el frontón), k ('rey', el rey de la
 *  pista), d (cuándo) }. Para el perfil (game/perfil.js; 22 dic 2026) */
export const historial = () => datos().hist || [];
const HIST = 30;

/** Suma un partido acabado. r: { win, score: { you, rival } }; st: lo que se ha hecho en la cancha (game.stats);
 *  modo: 'match' o 'rally' (pelotear, que cuenta menos); con: contra quién y dónde, { r, f, k }, para el perfil; cat: tu categoría (circuito.js, que no se pide desde aquí: se pediría a sí mismo) y campeonato: si era de uno. Devuelve lo
 *  ganado: { xp, antes, ahora, subidas, txanponak, dinero (de qué sale: miFronton.js, dineroPartido), racha, vecinos (su colecta, o null) }. */
export function sumaPartido(r, st = {}, modo = 'match', con = null, { cat = 'aficionados', campeonato = false } = {}) {
  const d = datos(), antes = nivelDe(d.xp), q0 = tusCualidades();
  const yo = r?.score?.you || 0, golpes = st.hits?.you || 0, rally = modo === 'rally';
  const xp = rally ? Math.round(10 + Math.min(30, golpes)) : Math.round(30 + yo * 4 + (r?.win ? 40 : 0) + Math.min(20, (st.perfect || 0) * 2));
  const k = (r?.win ? 1.3 : 1) * (rally ? 0.4 : 1);
  const gana = {
    fuerza: 6 + (st.fuertes || 0) * 2,
    velocidad: 6 + golpes * 0.8,
    agilidad: 6 + ((st.voleas || 0) + (st.ganchos || 0)) * 3 + (st.longest || 0) * 0.5,
    precision: 6 + (st.perfect || 0) * 3 + yo * 1.5,
  };
  for (const c of CUALIDADES) d.pts[c] += gana[c] * k;
  d.xp += xp; if (!rally) { d.partidos++; if (r?.win) d.ganados++; d.racha = r?.win ? (d.racha || 0) + 1 : 0; d.rachaMax = Math.max(d.rachaMax || 0, d.racha);
    if (con) d.hist = [{ ...con, y: yo, v: r?.score?.rival || 0, g: r?.win ? 1 : 0, d: Date.now() }, ...(d.hist || [])].slice(0, HIST); }
  const P = profile(), de = rally ? null : { gana: !!r?.win, racha: d.racha, cat, campeonato }, dinero = de && dineroPartido(de), tx = dinero?.tx ?? 4; P.coins = (P.coins ?? 12) + tx;
  const pone = de && colecta(de);
  saveProfile();
  const q1 = tusCualidades(), subidas = {};
  for (const c of CUALIDADES) subidas[c] = Math.round((q1[c] - q0[c]) * 100) / 100;
  return { xp, antes, ahora: nivelDe(d.xp), subidas, cualidades: q1, txanponak: tx, dinero, racha: d.racha || 0, vecinos: pone };
}

// EL ENTRENAMIENTO (6 dic 2026, noche; el autor: «También hay que entrenar para mejorar habilidades. Desarrolla esta función
// del juego»). Además de jugando, cada cualidad se entrena a propósito (game/entrenamiento.js): tres entrenamientos al día,
// que vuelven al día siguiente. La velocidad, la precisión y la agilidad, con un ejercicio en el frontón (los retos: el peloteo,
// la diana y las dejadas), que sube más cuanto mejor sale (de 0 a 3 estrellas); la fuerza, en el gimnasio, siempre lo mismo.
// Un entrenamiento de tres estrellas sube al principio unos 3 puntos la carta en esa cualidad (cada vez menos, como al jugar).
export const ENTRENOS_DIA = 3;
export const ENTRENOS = { velocidad: { reto: 'peloteo' }, precision: { reto: 'diana' }, agilidad: { reto: 'dejada' }, fuerza: { reto: null } };
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const entreno = () => { const d = datos(), e = d.entreno ||= {}; if (e.dia !== hoy()) { e.dia = hoy(); e.hechos = 0; } return e; };
/** Los entrenamientos que te quedan hoy (de 0 a ENTRENOS_DIA). */
export const entrenosHoy = () => Math.max(0, ENTRENOS_DIA - (entreno().hechos || 0));
/** Lo que da un entrenamiento de esa cualidad con esas estrellas (puntos de la cualidad, como los de los partidos). */
export const ganaEntreno = (q, estrellas = 0) => (q === 'fuerza' ? 45 : 15 + 25 * Math.max(0, Math.min(3, estrellas | 0)));
/** Apunta un entrenamiento hecho; devuelve { q, antes, ahora, estrellas, quedan } o null si hoy ya no quedan. */
export function entrena(q, estrellas = 0) {
  if (!CUALIDADES.includes(q) || entrenosHoy() <= 0) return null;
  const d = datos(), e = entreno(), antes = tusCualidades()[q];
  d.pts[q] += ganaEntreno(q, estrellas); d.xp += 10; e.hechos = (e.hechos || 0) + 1;
  saveProfile();
  return { q, antes, ahora: tusCualidades()[q], estrellas, quedan: entrenosHoy() };
}
