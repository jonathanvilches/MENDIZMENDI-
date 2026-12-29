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
//    del pueblo que da nombre al torneo, y las rondas de antes, en otros (sedesTorneo). Hasta el 30 nov 2026 el torneo
//    entero se jugaba en el mismo; el autor, ese día, después de jugar uno: «todo el rato juego en el frontón de Marañón.
//    Teniendo tantos frontones tenemos que cambiar y variar de frontones».
//  · LOS ESCALONES van del frontón más humilde al más grande, y cada uno da más puntos:
//      1. Torneos de Plaza: la plaza libre de un pueblo, al aire, con un frontis y poco más. Su txapela, 250 puntos.
//      2. Frontones de Pueblo: al aire, con su pared izquierda. 500 puntos. Se abre al llegar al puesto 24.
//      3. Abiertos de Comarca: los cubiertos, con grada y techo; dieciséis pelotaris. 1000 puntos. Desde el puesto 18.
//      4. Los Grandes Campeonatos, en los frontones grandes: el Manomanista, el Cuatro y Medio, el de Trinquete
//         y las ferias (San Fermín, La Blanca, la Semana Grande, Aste Nagusia y San Mateo). 2000 puntos. Desde el puesto 12.
//         Y para los ocho mejores, la Gran Txapela.
//    Quien llega a la final se lleva el 60 % de los puntos; a semifinales, el 36 %; a cuartos, el 18 %; a octavos, el 9 %.
//  · Nunca se baja de escalón ni se pierden puntos: un campeonato que ya empezaste lo puedes acabar siempre.
//  · SEGUNDA Y PRIMERA (3 dic 2026, el autor: «en pelota hay campeonato de primera y campeonato de segunda… tenemos que
//    ganar campeonatos en segunda para pasar a primera… y si nos ficha alguna empresa para jugar en primera»; el 5 dic, que
//    las empresas lleven nombre inventado). Empiezas en segunda: todo el Circuito es de segunda. Como en la pelota de
//    verdad (desde 1957, el que gana el Manomanista de 2.ª tiene derecho a jugar el de 1.ª al año siguiente:
//    investigacion/herri-pilota/leyendas-y-ascenso.md), el último escalón del Circuito es el Manomanista de Segunda, desde
//    el puesto 12. Quien lo gana recibe la oferta de las dos empresas del juego (EMPRESAS), elige una y pasa a primera:
//    entonces se abren los grandes campeonatos (PRIMERA); la Gran Txapela, además, para los ocho mejores del escalafón.
// Solo datos y cuentas, sin pantalla ni three.js: se lleva tal cual a otro motor (PORTAR.md). La pantalla, en torneo.js
// (circuitoPanel); cómo se monta cada torneo, torneo.js (torneo, kind 'circuito'); los puntos, rankingPelota.js (T.vale).
import { DESTACADOS } from '../data/frontones.js';
import { rankingPelota, BASE, filasDe } from './rankingPelota.js';
import { minstd } from '../util/math.js';
import { clave } from '../util/clave.js';

const KEY = clave('circuito-v1');
/** Los escalones: puesto, desde cuál del escalafón se abre; vale, los puntos de su txapela; fmt, su cuadro; lv, lo fuertes
 *  que salen sus rivales (de 1, flojo, a 3, fuerte: [mínimo, máximo]); paso, su nombre corto en la tira de El Circuito */
export const ESCALONES = [
  { id: 'plaza', n: 1, puesto: 99, vale: 250, fmt: 'ko8', lv: [1, 1], paso: { es: 'Plaza', eu: 'Plaza' }, es: 'Torneos de Plaza', eu: 'Plazako txapelketak', que: { es: 'Plaza libre, al aire', eu: 'Plaza librea, aire zabalean' }, corto: { es: 'Plaza libre', eu: 'Plaza librea' } },
  { id: 'pueblo', n: 2, puesto: 24, vale: 500, fmt: 'ko8', lv: [1, 2], paso: { es: 'Pueblo', eu: 'Herria' }, es: 'Frontones de Pueblo', eu: 'Herriko frontoiak', que: { es: 'Pared izquierda, al aire', eu: 'Ezker pareta, aire zabalean' }, corto: { es: 'Pared izquierda', eu: 'Ezker pareta' } },
  { id: 'cubierto', n: 3, puesto: 18, vale: 1000, fmt: 'ko16', lv: [2, 3], paso: { es: 'Comarca', eu: 'Eskualdea' }, es: 'Abiertos de Comarca', eu: 'Eskualdeko irekiak', que: { es: 'Frontón cubierto, con grada', eu: 'Frontoi estalia, harmailekin' }, corto: { es: 'Cubierto', eu: 'Estalia' } },
  { id: 'segunda', n: 4, puesto: 12, vale: 1500, fmt: 'ko16', lv: [2, 3], paso: { es: 'Manomanista 2.ª', eu: 'Buruz burukoa 2.' }, es: 'Manomanista de Segunda', eu: 'Bigarren mailako Buruz Burukoa', que: { es: 'Quien lo gana sube a primera', eu: 'Irabazleak lehen mailara egiten du salto' }, corto: { es: 'Manomanista 2.ª', eu: 'Buruz burukoa 2.' } },
  { id: 'grande', n: 5, puesto: 12, primera: true, vale: 2000, paso: { es: 'Primera', eu: 'Lehen maila' }, es: 'Primera', eu: 'Lehen maila', que: { es: 'Los grandes campeonatos', eu: 'Txapelketa handiak' }, corto: { es: 'Primera', eu: 'Lehen maila' } },
];
/** Desde qué puesto del escalafón se juega cada campeonato (0 o sin poner, desde cualquiera: el de Promesas es la escuela) */
export const PUERTAS = { comarcas: 18, gran: 8 };
/** Los que piden ser de primera, de los que tienen empresa: los grandes campeonatos */
// (EL DE PAREJAS, SIEMPRE ABIERTO —29 dic 2026; el autor: «también es muy importante el parejas… el campeonato de parejas debe estar accesible y se tiene que
// poder jugar en todo momento»—. Estaba aquí, con los grandes: con su candado hasta ganar el Manomanista de Segunda, así que quien empezaba no podía jugarlo nunca.
// Ahora es el otro camino, al lado del Circuito. Mientras eres de segunda vale lo que un Abierto de Comarca —PAREJAS_SEGUNDA, y rivales de tu altura, torneo.js—,
// para que ganarlo te suba en el escalafón sin saltarte medio Circuito; ya en primera, los 2000 de siempre. Lo vigila tools/prueba-parejas.mjs)
export const PAREJAS_SEGUNDA = 1000;
export const PRIMERA = ['mano', 'cuatro', 'trinquete', 'sanfermin', 'blanca', 'semanagrande', 'astenagusia', 'sanmateo', 'gran'];
/** Las dos empresas que fichan pelotaris para primera, inventadas para el juego (como las dos de la pelota de verdad, que
 *  organizan los campeonatos y tienen a los pelotaris en nómina). letra, la de su escudo; color, el de su raya */
export const EMPRESAS = [
  { id: 'ezkerra', nombre: 'Ezkerra Pilota', de: 'Iruña', letra: 'E', color: '#e8473f' },
  { id: 'botea', nombre: 'Botea', de: 'Eibar', letra: 'B', color: '#3f8ef0' },
];
export const empresaDe = (id) => EMPRESAS.find(e => e.id === id) || null;
const escalon = (id) => ESCALONES.find(e => e.id === id) || ESCALONES[0];

/** Los frontones de cada escalón, de los de verdad del juego (data/frontones.js): la plaza libre al aire; el de pared
 *  izquierda al aire; y el cubierto (sin los grandes, que son de los grandes campeonatos, ni los trinquetes, que tienen su
 *  campeonato). Solo los que tienen su foto: son los calcados. */
// (30 nov 2026, el autor: «para los torneos y para los partidos, que tuviera pared izquierda. Prioriza los que tengan pared
// izquierda. Si no da… mete también algunos sin pared izquierda». Al aire, los de pared izquierda en los dos primeros
// escalones, y los de plaza libre solo detrás, de relleno: conPared dice cuál es cuál y elige(), en qué orden se cogen)
export function frontonesDe(cat) {
  const base = DESTACADOS.filter(f => f.foto && !f.sala && f.tipo !== 'trinquete' && f.id !== 'labrit' && f.id !== 'navarra-arena');
  if (cat === 'cubierto' || cat === 'segunda') return base.filter(f => f.cubierto);   // (el Manomanista de Segunda, en los cubiertos)
  return [...base.filter(f => !f.cubierto && conPared(f)), ...base.filter(f => !f.cubierto && !conPared(f))];
}
/** ¿Tiene pared izquierda? (la plaza libre no; el trinquete tiene su red) */
export const conPared = (f) => !!f && f.tipo !== 'plaza';
/** Ordena unos frontones para elegir: primero los de pared izquierda que no has pisado hace poco; luego los de plaza libre
 *  que tampoco; y al final, los ya pisados (de pared izquierda antes). Dentro de cada grupo, a suertes (baraja) */
export const elige = (pool, ult, baraja) => [true, false].flatMap(nuevo => [true, false].flatMap(pared => baraja(pool.filter(f => ult.includes(f.id) !== nuevo && conPared(f) === pared))));
const lee = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } };
const guarda = (C) => { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) { /* sin guardado */ } };
const libre = () => { try { return typeof window !== 'undefined' && (window.__circuitoLibre || localStorage.getItem(clave('circuito-libre')) === '1'); } catch (e) { return false; } };

/** Tu empresa (su id) si ya eres de primera; null, en segunda */
export const tuEmpresa = () => lee().empresa || null;
/** Dónde estás: { pos, pts, de (cuántos hay), lista (el escalafón), primera (si ya tienes empresa), empresa (cuál),
 *  abierto(e) (si tienes abierto ese escalón), escalon (en el que juegas los torneos del Circuito), tope (el más alto que
 *  tienes abierto), sig (el siguiente que se abre, o null), faltan (puntos para abrirlo; 0 si lo abre una txapela), oferta
 *  (las empresas te esperan: has ganado el Manomanista de Segunda y aún no has firmado), libre (pruebas: todo abierto) } */
export function estadoCircuito(tuNombre = 'Tú') {
  const R = rankingPelota(tuNombre), lista = R.lista, pos = R.pos || lista.length, pts = lista[pos - 1]?.pts || 0, C = lee();
  const primera = !!C.empresa, abierto = (e) => e.primera ? primera : pos <= e.puesto || (primera && e.id === 'segunda');
  const abiertos = ESCALONES.filter(abierto), tope = abiertos[abiertos.length - 1] || ESCALONES[0];
  const sig = ESCALONES.find(e => !abierto(e) && e.n > tope.n) || null;
  // (para abrir el siguiente hay que pasar al que ocupa ese puesto: un punto más que él; primera no va por puntos, va por
  // la txapela del Manomanista de Segunda)
  const rival = sig && !sig.primera ? lista.filter(r => !r.you)[sig.puesto - 1] : null;
  // (ya en primera, los torneos del Circuito siguen en los cubiertos: sirven para subir en el escalafón)
  const escalon = tope.primera ? ESCALONES[2] : tope;
  return { pos, pts, de: lista.length, lista, primera, empresa: C.empresa || null, abierto, escalon, tope, sig, faltan: rival ? Math.max(1, rival.pts + 1 - pts) : 0, oferta: !C.empresa && !!C.oferta, libre: !!libre() };
}
/** ¿Puedes jugar ese campeonato? { abierto, puesto (el que pide en el escalafón, o 0), pos (el tuyo), primera (si te falta
 *  ser de primera) }. Uno que ya tienes empezado, siempre. */
export function puerta(kind, empezado = false, tuNombre = 'Tú') {
  const puesto = PUERTAS[kind] || 0, pide = PRIMERA.includes(kind);
  if ((!puesto && !pide) || empezado || libre()) return { abierto: true, puesto, pos: 0, primera: false };
  const E = estadoCircuito(tuNombre), falta = pide && !E.primera;
  return { abierto: !falta && (!puesto || E.pos <= puesto), puesto, pos: E.pos, primera: falta };
}
/** Firmas con una empresa (después de ganar el Manomanista de Segunda): desde ahora, de primera */
export function ficha(id) {
  if (!empresaDe(id)) return; const C = lee(); C.empresa = id; C.oferta = null; guarda(C);
}

/** Dónde se juega cada ronda de un torneo del Circuito: los id de sus frontones, uno por ronda (tres en un cuadro de ocho,
 *  cuatro en uno de dieciséis). La final, en el del pueblo que da nombre al torneo (anfitrion); las de antes, en otros del
 *  mismo escalón, a suertes, primero los que no has pisado en los últimos torneos. Se llama una vez por torneo (apunta los
 *  que salen, para no repetirlos en el siguiente) y lo que devuelve se guarda en el torneo (T.sedes). */
export function sedesTorneo(cat, anfitrion, ed, fmt) {
  const r = minstd(ed * 15485863 + 101), C = lee(), R = fmt === 'ko16' ? 4 : 3, ult = (C.sedes || []).slice(-6), pool = frontonesDe(escalon(cat).id).filter(f => f.id !== anfitrion);
  const baraja = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const antes = elige(pool, ult, baraja).slice(0, R - 1).map(f => f.id);
  const out = [...antes, anfitrion]; while (out.length < R) out.unshift(anfitrion);
  C.sedes = [...(C.sedes || []).filter(id => !out.includes(id)), ...out].slice(-9); guarda(C);
  return out;
}
/** El frontón (su id) de una ronda de un torneo del Circuito: el de esa ronda o, en los de antes, el único que tenían */
export const sedeCircuito = (T, ri = T?.round || 0) => T?.sedes?.length ? T.sedes[Math.max(0, Math.min(ri, T.sedes.length - 1))] : T?.sedeId || null;

/** El sorteo del torneo n.º ed del Circuito: { cat, vale, fmt, sede (el frontón de la final, que le da nombre, de
 *  data/frontones.js), sedes (el id del de cada ronda), nombre, lugar, rivales: [{ name, town, lv }] }. Los frontones, a
 *  suertes entre los de tu escalón, sin repetir los de los últimos torneos; los rivales, los que tienes más cerca en el
 *  escalafón (los de la plantilla), del más fuerte al más flojo. */
export function sorteo(ed, tuNombre = 'Tú', n = 7) {
  const E = estadoCircuito(tuNombre), esc = E.escalon, r = minstd(ed * 104729 + 17), C = lee();
  const usados = (C.sedes || []).slice(-6), pool = frontonesDe(esc.id), libres = pool.filter(f => !usados.includes(f.id));
  // (el de la final, que da nombre al torneo: de pared izquierda si queda alguno sin pisar; si no, el que haya)
  const conP = libres.filter(conPared), de = conP.length ? conP : libres.length ? libres : pool, sede = de[Math.floor(r() * de.length)] || pool[0];
  const N = esc.fmt === 'ko16' ? 15 : n, base = new Set(BASE().filter(b => !b.estrella).map(b => b.id));
  // (solo los de la plantilla, que tienen su figura; por cercanía de puntos a los tuyos, y de esos, a suertes)
  const cerca = E.lista.filter(x => !x.you && x.name !== tuNombre && base.has(`${x.name}|${x.town}`)).map(x => ({ x, d: Math.abs(x.pts - E.pts) + r() * 260 })).sort((a, b) => a.d - b.d).slice(0, N).map(q => q.x);
  const [l0, l1] = esc.lv, max = Math.max(1, ...cerca.map(x => x.pts)), min = Math.min(...cerca.map(x => x.pts));
  const rivales = cerca.sort((a, b) => b.pts - a.pts).map(x => ({ name: x.name, town: x.town, lv: Math.max(l0, Math.min(l1, Math.round(l0 + (l1 - l0) * (max > min ? (x.pts - min) / (max - min) : 0.5)))) }));
  const pueblo = String(sede.lugar || sede.nombre).split(/[,/]/)[0].trim();
  const sedes = sedesTorneo(esc.id, sede.id, ed, esc.fmt);
  // (el Manomanista de Segunda, con su nombre: la final, en el cubierto que le toque)
  const nombre = esc.id === 'segunda' ? { es: esc.es, eu: esc.eu } : { es: `Torneo de ${pueblo}`, eu: `${pueblo}ko txapelketa` };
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
  // (campeón del Manomanista de Segunda: las dos empresas te quieren para primera)
  if (ronda === 'campeon' && T.cat === 'segunda' && !C.empresa) { out.ascenso = true; C.oferta = id; }
  C.cierres = { ...(C.cierres || {}), [id]: out }; C.pos = E.pos; guarda(C);
  return out;
}
/** Tu puesto la última vez que se apuntó (para decir si subes) */
export const puestoAnterior = () => lee().pos || 0;
