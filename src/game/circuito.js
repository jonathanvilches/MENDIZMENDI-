// EL CIRCUITO: el camino de un pelotari hasta los grandes campeonatos (el autor, 30 nov 2026: «primero, como pelotari, tienes
// que pasar diferentes campeonatos en diferentes frontones exteriores o frontones de pueblos para llegar a competir en los
// grandes campeonatos. Como si tuvieras que estar en cierto ranking… como si fuera un campeonato de tenis, un Roland Garros
// o un Wimbledon… y todos estos partidos clasificatorios se jueguen en todo tipo de frontones. Te puede tocar cualquier
// frontón»; y «que los campeonatos vayan subiendo de nivel a la vez que suben de nivel también los frontones, de frontones
// peores a frontones mejores»).
//
// Cómo funciona:
//  · EL ESCALAFÓN es el ranking de todos los pelotaris del juego (rankingPelota.js): los veintiuno de la plantilla y las ocho
//    estrellas tienen ya sus puntos de carrera; tú empiezas el último, con cero.
//  · Se sube jugando TORNEOS DEL CIRCUITO: cortos, por eliminatorias, contra pelotaris de tu altura en el escalafón. Cada uno
//    se juega entero en un frontón de verdad que sale A SORTEO entre los de tu escalón: no lo eliges tú.
//  · LOS ESCALONES van del frontón más humilde al más grande, y cada uno da más puntos:
//      1. Torneos de Plaza: la plaza libre de un pueblo, al aire, con un frontis y poco más. Su txapela, 250 puntos.
//      2. Frontones de Pueblo: al aire, con su pared izquierda. 500 puntos. Se abre al llegar al puesto 24.
//      3. Abiertos de Comarca: los cubiertos, con grada y techo; dieciséis pelotaris. 1000 puntos. Desde el puesto 18.
//      4. Los Grandes Campeonatos, en los frontones grandes: el Manomanista, el Cuatro y Medio, el de Parejas, el de Trinquete
//         y las ferias (San Fermín, La Blanca, la Semana Grande, Aste Nagusia y San Mateo). 2000 puntos. Desde el puesto 12.
//         Y para los ocho mejores, la Gran Txapela.
//    Quien llega a la final se lleva el 60 % de los puntos; a semifinales, el 36 %; a cuartos, el 18 %; a octavos, el 9 %.
//  · Nunca se baja de escalón ni se pierden puntos: un campeonato que ya empezaste lo puedes acabar siempre.
// Solo datos y cuentas, sin pantalla ni three.js: se lleva tal cual a otro motor (PORTAR.md). La pantalla, en torneo.js
// (circuitoPanel); cómo se monta cada torneo, torneo.js (torneo, kind 'circuito'); los puntos, rankingPelota.js (T.vale).
import { DESTACADOS } from '../data/frontones.js';
import { rankingPelota, BASE, filasDe } from './rankingPelota.js';
import { minstd } from '../util/math.js';

const KEY = 'herrizherri-circuito-v1';
/** Los escalones: puesto, desde cuál del escalafón se abre; vale, los puntos de su txapela; fmt, su cuadro; lv, lo fuertes
 *  que salen sus rivales (de 1, flojo, a 3, fuerte: [mínimo, máximo]) */
export const ESCALONES = [
  { id: 'plaza', n: 1, puesto: 99, vale: 250, fmt: 'ko8', lv: [1, 1], es: 'Torneos de Plaza', eu: 'Plazako txapelketak', que: { es: 'Plaza libre, al aire', eu: 'Plaza librea, aire zabalean' }, corto: { es: 'Plaza libre', eu: 'Plaza librea' } },
  { id: 'pueblo', n: 2, puesto: 24, vale: 500, fmt: 'ko8', lv: [1, 2], es: 'Frontones de Pueblo', eu: 'Herriko frontoiak', que: { es: 'Pared izquierda, al aire', eu: 'Ezker pareta, aire zabalean' }, corto: { es: 'Pared izquierda', eu: 'Ezker pareta' } },
  { id: 'cubierto', n: 3, puesto: 18, vale: 1000, fmt: 'ko16', lv: [2, 3], es: 'Abiertos de Comarca', eu: 'Eskualdeko irekiak', que: { es: 'Frontón cubierto, con grada', eu: 'Frontoi estalia, harmailekin' }, corto: { es: 'Cubierto', eu: 'Estalia' } },
  { id: 'grande', n: 4, puesto: 12, vale: 2000, es: 'Grandes Campeonatos', eu: 'Txapelketa handiak', que: { es: 'Los frontones grandes', eu: 'Frontoi handiak' }, corto: { es: 'Los grandes', eu: 'Handiak' } },
];
/** Desde qué puesto se juega cada campeonato grande (los demás, siempre: el de Promesas es la escuela) */
export const PUERTAS = { mano: 12, parejas: 12, cuatro: 12, trinquete: 12, sanfermin: 12, blanca: 12, semanagrande: 12, astenagusia: 12, sanmateo: 12, comarcas: 18, gran: 8 };
const escalon = (id) => ESCALONES.find(e => e.id === id) || ESCALONES[0];

/** Los frontones de cada escalón, de los de verdad del juego (data/frontones.js): la plaza libre al aire; el de pared
 *  izquierda al aire; y el cubierto (sin los grandes, que son de los grandes campeonatos, ni los trinquetes, que tienen su
 *  campeonato). Solo los que tienen su foto: son los calcados. */
export function frontonesDe(cat) {
  return DESTACADOS.filter(f => f.foto && !f.sala && f.tipo !== 'trinquete' && f.id !== 'labrit' && f.id !== 'navarra-arena'
    && (cat === 'cubierto' ? !!f.cubierto : !f.cubierto && (cat === 'plaza' ? f.tipo === 'plaza' : f.tipo !== 'plaza')));
}
const lee = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } };
const guarda = (C) => { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) { /* sin guardado */ } };
const libre = () => { try { return typeof window !== 'undefined' && (window.__circuitoLibre || localStorage.getItem('herrizherri-circuito-libre') === '1'); } catch (e) { return false; } };

/** Dónde estás: { pos, pts, de (cuántos hay), lista (el escalafón), escalon (el más alto que tienes abierto de los del
 *  Circuito), sig (el siguiente que se abre, o null), faltan (puntos para abrirlo), libre (pruebas: todo abierto) } */
export function estadoCircuito(tuNombre = 'Tú') {
  const R = rankingPelota(tuNombre), lista = R.lista, pos = R.pos || lista.length, pts = lista[pos - 1]?.pts || 0;
  const abiertos = ESCALONES.filter(e => pos <= e.puesto), tope = abiertos[abiertos.length - 1] || ESCALONES[0];
  const sig = ESCALONES.find(e => pos > e.puesto && e.n > tope.n) || null;
  // (para abrir el siguiente hay que pasar al que ocupa ese puesto: un punto más que él)
  const rival = sig ? lista.filter(r => !r.you)[sig.puesto - 1] : null;
  return { pos, pts, de: lista.length, lista, escalon: tope.id === 'grande' ? ESCALONES[2] : tope, tope, sig, faltan: rival ? Math.max(1, rival.pts + 1 - pts) : 0, libre: !!libre() };
}
/** ¿Puedes jugar ese campeonato? { abierto, puesto (el que pide), pos (el tuyo) }. Uno que ya tienes empezado, siempre. */
export function puerta(kind, empezado = false, tuNombre = 'Tú') {
  const puesto = PUERTAS[kind]; if (!puesto || empezado || libre()) return { abierto: true, puesto: puesto || 0, pos: 0 };
  const { pos } = estadoCircuito(tuNombre); return { abierto: pos <= puesto, puesto, pos };
}

/** El sorteo del torneo n.º ed del Circuito: { cat, vale, fmt, sede (el frontón, de data/frontones.js), nombre, lugar,
 *  rivales: [{ name, town, lv }] }. El frontón, a suertes entre los de tu escalón, sin repetir los tres últimos; los
 *  rivales, los que tienes más cerca en el escalafón (los de la plantilla), del más fuerte al más flojo. */
export function sorteo(ed, tuNombre = 'Tú', n = 7) {
  const E = estadoCircuito(tuNombre), esc = E.escalon, r = minstd(ed * 104729 + 17), C = lee();
  const usados = (C.sedes || []).slice(-3), pool = frontonesDe(esc.id), libres = pool.filter(f => !usados.includes(f.id));
  const sede = (libres.length ? libres : pool)[Math.floor(r() * (libres.length || pool.length))] || pool[0];
  const N = esc.fmt === 'ko16' ? 15 : n, base = new Set(BASE().filter(b => !b.estrella).map(b => b.id));
  // (solo los de la plantilla, que tienen su figura; por cercanía de puntos a los tuyos, y de esos, a suertes)
  const cerca = E.lista.filter(x => !x.you && x.name !== tuNombre && base.has(`${x.name}|${x.town}`)).map(x => ({ x, d: Math.abs(x.pts - E.pts) + r() * 260 })).sort((a, b) => a.d - b.d).slice(0, N).map(q => q.x);
  const [l0, l1] = esc.lv, max = Math.max(1, ...cerca.map(x => x.pts)), min = Math.min(...cerca.map(x => x.pts));
  const rivales = cerca.sort((a, b) => b.pts - a.pts).map(x => ({ name: x.name, town: x.town, lv: Math.max(l0, Math.min(l1, Math.round(l0 + (l1 - l0) * (max > min ? (x.pts - min) / (max - min) : 0.5)))) }));
  const pueblo = String(sede.lugar || sede.nombre).split(/[,/]/)[0].trim();
  C.sedes = [...(C.sedes || []), sede.id].slice(-6); guarda(C);
  return { cat: esc.id, vale: esc.vale, fmt: esc.fmt, sede, nombre: { es: `Torneo de ${pueblo}`, eu: `${pueblo}ko txapelketa` }, lugar: pueblo, rivales };
}

/** Lo que te ha dado el torneo que acabas de terminar (para contarlo): { ronda, pts, antes, ahora } con tu puesto de antes y
 *  el de ahora; se apunta una vez por torneo. ronda: 'campeon' | el nombre de la ronda en la que caíste. */
export function cierre(T, tuNombre = 'Tú') {
  if (!T?.vale) return null;
  const C = lee(), id = `${T.edition || 1}`, ya = C.cierres?.[id];
  if (ya) return ya;
  // (tu último partido: si lo perdiste, caíste en esa ronda; si era la final y la ganaste, campeón; si no, sigues dentro)
  const yo = T.players.findIndex(p => p.you); let ronda = null, vivo = true;
  for (const P of T.past || []) for (const m of P.matches || []) if (m.s && (m.a === yo || m.b === yo)) { const j = m.a === yo ? 0 : 1, gana = m.s[j] > m.s[1 - j]; vivo = gana; ronda = gana ? (P.name === 'Final' ? 'campeon' : null) : P.name; }
  if (vivo && ronda !== 'campeon') return null;
  const E = estadoCircuito(tuNombre), antes = C.pos || E.de, ganado = filasDe(T).find(f => f.you)?.pts || 0;
  const out = { ronda, pos: E.pos, antes, ganado, pts: E.pts, sede: T.sedeId || '', lugar: T.lugar || '' };
  C.cierres = { ...(C.cierres || {}), [id]: out }; C.pos = E.pos; guarda(C);
  return out;
}
/** Tu puesto la última vez que se apuntó (para decir si subes) */
export const puestoAnterior = () => lee().pos || 0;
