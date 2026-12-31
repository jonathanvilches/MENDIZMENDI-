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
//  · Se sube jugando TORNEOS DEL CIRCUITO: cortos, por eliminatorias, contra pelotaris de tu altura en el escalafón. Cada
//    RONDA se juega en un frontón de verdad distinto, A SORTEO entre los de tu escalón (no los eliges tú): la final, en el
//    del pueblo que da nombre al torneo, y las rondas de antes, en otros más humildes (sedesDe). Hasta el 30 nov 2026 el torneo
//    entero se jugaba en el mismo; el autor, ese día, después de jugar uno: «todo el rato juego en el frontón de Marañón.
//    Teniendo tantos frontones tenemos que cambiar y variar de frontones».
//  · TODO SUMA (29 dic 2026; el autor: «También podemos jugar los torneos de 4 y medio, trinquete… también empezando desde abajo… que entre el
//    manomanista, el parejas y el 4 y medio nos den puntos para subir a segunda división. Y luego ya poder jugar la Gran Txapela de Navarra, San Fermín, La
//    Blanca… Todo suma en puntos»). Hay tres CATEGORÍAS y se sube por puntos, vengan del campeonato que vengan: aficionados, segunda (1.000 puntos) y primera
//    (4.000, o ganando el Torneo de Ascenso). El Circuito, el Manomanista, el de Parejas, el Cuatro y Medio y el Trinquete se juegan desde el primer día
//    (ABRE dice cuáles esperan); su txapela y sus rivales van con tu categoría: 500 puntos de aficionado, 1.000 en segunda y 2.000 en primera.
//  · LOS ESCALONES del Circuito van del frontón más humilde al más grande, y cada uno da más puntos; se abren también por puntos:
//      1. Torneos de Plaza: los frontones más viejos, de pueblos muy pequeños. Su txapela, 250 puntos.
//      2. Frontones de Pueblo: los de pueblos más grandes. 500 puntos. Desde 300.
//      3. Abiertos de Comarca, ya de segunda: los cubiertos, con grada y techo; dieciséis pelotaris. 1000 puntos. Desde 1.000.
//      4. El Torneo de Ascenso. 1500 puntos. Desde 2.500. Quien lo gana pasa a primera sin esperar a los 4.000. (Hasta el 30 dic 2026 se llamaba «Manomanista de Segunda», y no se
//         sabía cuál era: el Manomanista de siempre, cuando se está en segunda, también es el de Segunda.)
//    Quien llega a la final se lleva el 60 % de los puntos; a semifinales, el 36 %; a cuartos, el 18 %; a octavos, el 9 %.
//  · Nunca se baja de categoría ni se pierden puntos: un campeonato que ya empezaste lo puedes acabar siempre, y vale lo que valía al sortearlo.
//  · A PRIMERA SE PASA FICHANDO (3 dic 2026, el autor: «en pelota hay campeonato de primera y campeonato de segunda… y si nos ficha alguna empresa para jugar
//    en primera»; el 5 dic, que las empresas lleven nombre inventado). Al llegar, las dos empresas del juego (EMPRESAS) te quieren: eliges una y ya eres de
//    primera. El atajo del Torneo de Ascenso es el de la pelota de verdad (desde 1957, el que gana el Manomanista de 2.ª tiene derecho a jugar el de 1.ª al año
//    siguiente: investigacion/herri-pilota/leyendas-y-ascenso.md). La Gran Txapela, además, para los ocho mejores del escalafón.
// Solo datos y cuentas, sin pantalla ni three.js: se lleva tal cual a otro motor (PORTAR.md). La pantalla, en torneo.js
// (circuitoPanel); cómo se monta cada torneo, torneo.js (torneo, kind 'circuito'); los puntos, rankingPelota.js (T.vale).
import { DESTACADOS } from '../data/frontones.js';
import { rankingPelota, BASE, filasDe } from './rankingPelota.js';
import { minstd } from '../util/math.js';
import { clave } from '../util/clave.js';

const KEY = clave('circuito-v1');
/** Los escalones del Circuito: desde, los puntos con que se abre; vale, los de su txapela; fmt, su cuadro; lv, lo fuertes
 *  que salen sus rivales (de 1, flojo, a 3, fuerte: [mínimo, máximo]); niveles, el del frontón de cada ronda (NIVELES); paso, su nombre corto en la tira de El Circuito */
export const ESCALONES = [
  { id: 'plaza', n: 1, desde: 0, vale: 250, fmt: 'ko8', niveles: [0, 0, 1], lv: [1, 1], paso: { es: 'Plaza', eu: 'Plaza' }, es: 'Torneos de Plaza', eu: 'Plazako txapelketak' },
  { id: 'pueblo', n: 2, desde: 300, vale: 500, fmt: 'ko8', niveles: [0, 1, 1], lv: [1, 2], paso: { es: 'Pueblo', eu: 'Herria' }, es: 'Frontones de Pueblo', eu: 'Herriko frontoiak' },
  { id: 'cubierto', n: 3, desde: 1000, vale: 1000, fmt: 'ko16', niveles: [2, 2, 2, 3], lv: [2, 3], paso: { es: 'Segunda', eu: 'Bigarren maila' }, es: 'Abiertos de Comarca', eu: 'Eskualdeko irekiak' },
  { id: 'segunda', n: 4, desde: 2500, vale: 1500, fmt: 'ko16', niveles: [2, 2, 3, 4], lv: [2, 3], paso: { es: 'Ascenso', eu: 'Igoera' }, es: 'Torneo de Ascenso', eu: 'Igoera Txapelketa' },
  { id: 'grande', n: 5, desde: 4000, primera: true, vale: 2000, paso: { es: 'Primera', eu: 'Lehen maila' }, es: 'Primera', eu: 'Lehen maila' },
];
/** Las tres categorías: desde, los puntos con que se llega; vale, los de la txapela de cada campeonato mientras estás en ella; lv, cuánto más flojos salen los rivales; de, cómo se dice delante
 *  del nombre de un campeonato en euskera («Bigarren mailako Buruz Burukoa»; en castellano va detrás, «Manomanista de Segunda»: torneo.js, nombreCamp) */
export const CATEGORIAS = [
  { id: 'aficionados', desde: 0, vale: 500, lv: -0.7, es: 'Aficionados', eu: 'Afizionatuak', de: 'Afizionatuen' },
  { id: 'segunda', desde: 1000, vale: 1000, lv: -0.3, es: 'Segunda', eu: 'Bigarren maila', de: 'Bigarren mailako' },
  { id: 'primera', desde: 4000, vale: 2000, lv: 0, es: 'Primera', eu: 'Lehen maila', de: 'Lehen mailako' },
];
export const categoriaDe = (id) => CATEGORIAS.find(c => c.id === id) || CATEGORIAS[0];
/** La categoría con que se sorteó un campeonato, por lo que vale su txapela */
export const categoriaPorVale = (vale) => CATEGORIAS.find(c => c.vale === vale) || CATEGORIAS[CATEGORIAS.length - 1];
/** Los campeonatos que esperan a una categoría. Los demás —el Circuito, el Manomanista, el de Parejas, el Cuatro y Medio y el Trinquete—, desde el primer día */
export const ABRE = { segunda: ['comarcas', 'promesas', 'sanfermin', 'blanca', 'semanagrande', 'astenagusia', 'sanmateo'], primera: ['gran'] };
/** Desde qué puesto del escalafón se juega, además, un campeonato */
const PUERTAS = { gran: 8 };
/** Lo que da y lo que cuesta un campeonato ahora mismo: { vale (los puntos de su txapela), lv (el ajuste de sus rivales) }. propio: el de su ficha (torneo.js KINDS.lv): entero en
 *  primera y a medias antes. El de Promesas vale siempre lo mismo */
export function medida(kind, propio = 0) {
  const c = categoriaDe(categoria()); return kind === 'promesas' ? { vale: 500, lv: propio } : { vale: c.vale, lv: c.id === 'primera' ? propio : propio / 2 + c.lv };
}
/** Las dos empresas que fichan pelotaris para primera, inventadas para el juego (como las dos de la pelota de verdad, que
 *  organizan los campeonatos y tienen a los pelotaris en nómina). letra, la de su escudo; color, el de su raya */
export const EMPRESAS = [
  { id: 'ezkerra', nombre: 'Ezkerra Pilota', de: 'Iruña', letra: 'E', color: '#e8473f' },
  { id: 'botea', nombre: 'Botea', de: 'Eibar', letra: 'B', color: '#3f8ef0' },
];
export const empresaDe = (id) => EMPRESAS.find(e => e.id === id) || null;

/** LOS FRONTONES, DEL MÁS HUMILDE AL MÁS GRANDE (29 dic 2026; el autor: «sobre todo en los partidos de aficionados y de segunda… que se empiece en frontones pues que
 *  sean más viejos, más antiguos, pueblos más pequeños, y conforme vayamos jugando cuartos de final, semifinales y final, mejore el frontón»; y el 30 nov: «de
 *  frontones peores a frontones mejores»). Seis niveles y, dentro de cada uno, también de menos a más: por lo que es el frontón —al aire o cubierto, con grada o sin
 *  ella— y por lo grande que es su pueblo. Son los de data/frontones.js que tienen su foto, que son los calcados; los trinquetes y las ferias van aparte.
 *  Y TODOS CON SU PARED IZQUIERDA (31 dic 2026; el autor: «los frontones sin pared izquierda solo para jugar exhibiciones, no para circuito o campeonatos»): las plazas libres —tipo «plaza» en
 *  su ficha— se juegan desde Frontones, en partidos sueltos. */
export const NIVELES = [
  ['izco', 'petilla', 'igal', 'luquin', 'areso'],   // los más viejos, de pueblos muy pequeños
  ['arraioz', 'roncal', 'lakuntza', 'sartaguda', 'lopez', 'cabanillas'],   // de pueblos más grandes, con su gente alrededor
  ['urroz', 'manueta', 'iraneta', 'bidaurreta', 'almandoz', 'igantzi', 'allo', 'olazagutia'],   // cubiertos, pequeños
  ['berrioplano', 'ziordia', 'isaba', 'peralta'],   // los cubiertos buenos
  ['labrit'], ['navarra-arena'],   // y los dos grandes, donde juegan los profesionales
];
/** El nivel del frontón de cada ronda de un campeonato (plan: sus rondas, torneo.js planOf) de esa categoría: se empieza en el de la categoría y las eliminatorias van
 *  subiendo de uno en uno hasta la final. De aficionado, del frontón más viejo a un buen cubierto; en segunda, hasta el Labrit; en primera, hasta el Navarra Arena. En la
 *  liguilla, la primera mitad de las jornadas en el nivel de abajo y, si son muchas —las siete de Parejas—, las demás en el siguiente */
export function nivelesDe(cat, plan) {
  const base = Math.max(0, CATEGORIAS.findIndex(c => c.id === cat)), ligas = plan.filter(R => R.liga != null).length;
  return plan.map((R, i) => base + (R.liga != null ? (ligas > 4 && R.liga >= ligas / 2 ? 1 : 0) : 3 - (plan.length - 1 - i)));
}
/** La eliminatoria más importante de los campeonatos de esa categoría que se juega en un frontón de ese nivel: 0, la primera ronda; 1, los cuartos; 2, las semifinales; 3, la final; -1, ninguna */
export const rondaDe = (nivel, cat = categoria()) => Math.max(-1, Math.min(3, nivel - Math.max(0, CATEGORIAS.findIndex(c => c.id === cat))));
// (30 nov 2026, el autor: «teniendo tantos frontones tenemos que cambiar y variar». De cada nivel, primero los que no has pisado nunca; y cuando ya has pasado por todos, los que hace más
// tiempo que no tocan. A suertes, y sin que ninguno se quede sin salir)
const elige = (L, usados, baraja) => { const ya = usados.filter(id => L.includes(id)), k = Math.ceil(ya.length * 0.4);
  return [...baraja(L.filter(id => !usados.includes(id))), ...baraja(ya.slice(0, k)), ...ya.slice(k)]; };
/** Los frontones (sus id) de un campeonato, uno por ronda, ninguno repetido y cada uno mejor que el anterior. niveles: el de cada ronda, de menos a más (nivelesDe, o los
 *  del escalón del Circuito); semilla: el sorteo; ultimo: el de la final, si ya se sabe. Se llama una vez por campeonato —apunta los que salen, para no repetirlos en los
 *  siguientes— y lo que devuelve se guarda en él (T.sedes). */
export function sedesDe(niveles, semilla, ultimo = null) {
  const r = minstd(semilla), C = lee(), usados = C.sedes || [], out = [], pide = ultimo ? niveles.slice(0, -1) : niveles;
  const baraja = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  for (const n of [...new Set(pide)]) {
    const L = NIVELES[n]; out.push(...elige(L.filter(id => id !== ultimo), usados, baraja).slice(0, pide.filter(x => x === n).length).sort((a, b) => L.indexOf(a) - L.indexOf(b)));
  }
  if (ultimo) out.push(ultimo);
  C.sedes = [...usados.filter(id => !out.includes(id)), ...out]; guarda(C);
  return out;
}
/** Un campeonato empezado antes, con los frontones de ahora: la ronda por jugar que tenía uno que ya no está en ningún nivel —una plaza libre, desde el 31 dic 2026— recibe otro del suyo, que no salga ya
 *  en él. Lo jugado se queda como fue. sedes: el de cada ronda; desde: la primera por jugar. Devuelve las nuevas, o null si no cambia nada */
export function sedesAlDia(sedes, niveles, desde, semilla) {
  const todos = NIVELES.flat(), r = minstd(semilla), out = sedes.slice(), mal = out.map((id, i) => i).filter(i => i >= desde && out[i] !== 'mio' && !todos.includes(out[i])); if (!mal.length) return null;
  for (const i of mal) { const L = NIVELES[niveles[i]].filter(id => !out.includes(id)); out[i] = L[Math.floor(r() * L.length)]; }
  // (y las del mismo nivel, otra vez de menos a más)
  for (const n of new Set(mal.map(i => niveles[i]))) { const I = out.map((id, i) => i).filter(i => i >= desde && niveles[i] === n && out[i] !== 'mio'), O = I.map(i => out[i]).sort((a, b) => todos.indexOf(a) - todos.indexOf(b)); I.forEach((i, k) => { out[i] = O[k]; }); }
  return out;
}
const lee = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } };
const guarda = (C) => { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) { /* sin guardado */ } };
const libre = () => { try { return typeof window !== 'undefined' && (window.__circuitoLibre || localStorage.getItem(clave('circuito-libre')) === '1'); } catch (e) { return false; } };

/** Tu categoría (su id): por tus puntos; la de primera, con la firma de tu empresa */
export const categoria = (pts = misPuntos()) => (lee().empresa ? 'primera' : pts >= CATEGORIAS[1].desde ? 'segunda' : 'aficionados');
const misPuntos = () => rankingPelota().lista.find(r => r.you)?.pts || 0;
/** Dónde estás: { pos, pts, de (cuántos hay), lista (el escalafón), cat (tu categoría), primera (si ya tienes empresa), empresa (cuál),
 *  abierto(e) (si tienes abierto ese escalón), escalon (en el que juegas los torneos del Circuito), tope (el más alto que
 *  tienes abierto), sig (el siguiente que se abre, o null), faltan (puntos para abrirlo), subir ({ cat, faltan }: la categoría que viene, o null), oferta
 *  (las empresas te esperan: tienes los puntos, o has ganado el Torneo de Ascenso, y aún no has firmado), libre (pruebas: todo abierto) } */
export function estadoCircuito(tuNombre = 'Tú') {
  const R = rankingPelota(tuNombre), lista = R.lista, pos = R.pos || lista.length, pts = lista[pos - 1]?.pts || 0, C = lee();
  const primera = !!C.empresa, cat = categoria(pts), abierto = (e) => primera || (!e.primera && pts >= e.desde);
  const abiertos = ESCALONES.filter(abierto), tope = abiertos[abiertos.length - 1] || ESCALONES[0], sig = ESCALONES.find(e => !abierto(e)) || null, falta = (n) => Math.max(0, n - pts);
  // (ya en primera, los torneos del Circuito siguen en los cubiertos: sirven para subir en el escalafón)
  const escalon = tope.primera ? ESCALONES[2] : tope, otra = CATEGORIAS[CATEGORIAS.findIndex(c => c.id === cat) + 1] || null;
  return { pos, pts, de: lista.length, lista, cat, primera, empresa: C.empresa || null, abierto, escalon, tope, sig, faltan: sig ? falta(sig.desde) : 0, subir: otra ? { cat: otra, faltan: falta(otra.desde) } : null,
    oferta: !primera && (!!C.oferta || pts >= CATEGORIAS[2].desde), libre: !!libre() };
}
/** ¿Puedes jugar ese campeonato? { abierto, cat (la categoría que te falta, o null), faltan (los puntos hasta ella), puesto (el que pide en el escalafón, o 0), pos (el tuyo) }. Uno
 *  que ya tienes empezado, siempre. */
export function puerta(kind, empezado = false, tuNombre = 'Tú') {
  const pide = Object.keys(ABRE).find(c => ABRE[c].includes(kind)), puesto = PUERTAS[kind] || 0;
  if (!pide || empezado || libre()) return { abierto: true, cat: null, faltan: 0, puesto, pos: 0 };
  const E = estadoCircuito(tuNombre), n = (id) => CATEGORIAS.findIndex(c => c.id === id), falta = n(E.cat) < n(pide);
  return { abierto: !falta && (!puesto || E.pos <= puesto), cat: falta ? categoriaDe(pide) : null, faltan: falta ? Math.max(0, categoriaDe(pide).desde - E.pts) : 0, puesto, pos: E.pos };
}
/** La subida que aún no se te ha contado: 'segunda', 'primera' (las empresas te quieren: a elegir) o null. vista(cat): ya se ha contado */
export function subida(tuNombre = 'Tú') {
  const C = lee(), E = estadoCircuito(tuNombre); return E.primera ? null : E.oferta ? (C.vista === 'primera' ? null : 'primera') : E.cat === 'segunda' && !C.vista ? 'segunda' : null;
}
export const vista = (cat) => { const C = lee(); C.vista = cat; guarda(C); };
/** Firmas con una empresa: desde ahora, de primera */
export function ficha(id) {
  if (!empresaDe(id)) return; const C = lee(); C.empresa = id; C.oferta = null; C.vista = 'primera'; guarda(C);
}

/** El nombre de un torneo del Circuito: el del pueblo donde se juega la final; el Torneo de Ascenso, el suyo */
export const nombreTorneo = (cat, pueblo) => { const e = cat === 'segunda' && ESCALONES.find(x => x.id === cat); return e ? { es: e.es, eu: e.eu } : { es: `Torneo de ${pueblo}`, eu: `${pueblo}ko txapelketa` }; };
/** El pueblo de un frontón, sin el valle ni la segunda lengua */
export const puebloDe = (F) => String(F?.lugar || F?.nombre || '').split(/[,/]/)[0].trim();
/** El sorteo del torneo n.º ed del Circuito: { cat, vale, fmt, sede (el frontón de la final, que le da nombre, de
 *  data/frontones.js), sedes (el id del de cada ronda), nombre, lugar, rivales: [{ name, town, lv }] }. Los frontones, a
 *  suertes entre los de los niveles de tu escalón (sedesDe); los rivales, los que tienes más cerca en el
 *  escalafón (los de la plantilla), del más fuerte al más flojo. */
export function sorteo(ed, tuNombre = 'Tú', n = 7) {
  const E = estadoCircuito(tuNombre), esc = E.escalon, r = minstd(ed * 104729 + 17), sedes = sedesDe(esc.niveles, ed * 15485863 + 101), sede = DESTACADOS.find(f => f.id === sedes[sedes.length - 1]);
  const N = esc.fmt === 'ko16' ? 15 : n, base = new Set(BASE().filter(b => !b.estrella).map(b => b.id));
  // (solo los de la plantilla, que tienen su figura; por cercanía de puntos a los tuyos, y de esos, a suertes)
  const cerca = E.lista.filter(x => !x.you && x.name !== tuNombre && base.has(`${x.name}|${x.town}`)).map(x => ({ x, d: Math.abs(x.pts - E.pts) + r() * 260 })).sort((a, b) => a.d - b.d).slice(0, N).map(q => q.x);
  const [l0, l1] = esc.lv, max = Math.max(1, ...cerca.map(x => x.pts)), min = Math.min(...cerca.map(x => x.pts));
  const rivales = cerca.sort((a, b) => b.pts - a.pts).map(x => ({ name: x.name, town: x.town, lv: Math.max(l0, Math.min(l1, Math.round(l0 + (l1 - l0) * (max > min ? (x.pts - min) / (max - min) : 0.5)))) }));
  const pueblo = puebloDe(sede), nombre = nombreTorneo(esc.id, pueblo);
  return { cat: esc.id, vale: esc.vale, fmt: esc.fmt, sede, sedes, nombre, lugar: pueblo, rivales };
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
  // (campeón del Torneo de Ascenso: las dos empresas te quieren para primera)
  if (ronda === 'campeon' && T.cat === 'segunda' && !C.empresa) C.oferta = id;
  C.cierres = { ...(C.cierres || {}), [id]: out }; C.pos = E.pos; guarda(C);
  return out;
}
