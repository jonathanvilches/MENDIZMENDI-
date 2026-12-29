// EL RANKING DE PELOTARIS de tus campeonatos, por puntos como el de la ATP (el autor, noviembre de 2026: «un ranking de
// pelotaris por competición… y de Mi pelotari, tipo ATP»; y el 28 nov: «recuerda el ranking de pelotaris»). Cada
// campeonato da puntos por la ronda a la que llega cada uno (la txapela, 2000; la final, 1200; las semifinales, 720; los
// cuartos, 360; los octavos, 180; quedarse en la liguilla, 90) y se suman; además, los ganados, los perdidos y los tantos.
// Uno con todos y otro por cada competición (Manomanista, 4½…), para elegir en Tu progreso (hub/progreso.js).
// Antes solo contaba la edición de cada campeonato que estaba guardada: al empezar una nueva (torneo.js torneo, «Nuevo
// torneo»), lo de los rivales en la anterior se perdía. Ahora cada edición, al acabar, se apunta aquí con lo que sacó
// cada uno ('herrizherri-ranking-v1') y el ranking suma todas: las acabadas y la que está en juego.
// Solo datos y cuentas, sin pantalla ni three.js: se lleva tal cual a otro motor (PORTAR.md).
import { PLANTEL, fichaDe } from '../data/pelotaris.js';
import { ESTRELLAS } from '../data/estrellas.js';
import { clave } from '../util/clave.js';
const TORNEOS = clave('torneo-v1'), KEY = clave('ranking-v1');
export const PTS = { 'Octavos de final': 180, 'Cuartos de final': 360, 'Semifinales': 720, 'Final': 1200 };
export const TXAPELA = 2000, LIGUILLA = 90;
export const COMP = { circuito: 'Circuito', mano: 'Manomanista', parejas: 'Parejas', cuatro: 'Cuatro y Medio', trinquete: 'Trinquete', fiestas: 'Fiestas', valles: 'Valles', invierno: 'Invierno', promesas: 'Promesas', comarcas: 'Comarcas' };
const ORDEN = Object.keys(PTS);
const lee = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } };
const claveDe = (T) => (T.kind === 'mano' || !T.kind ? T.comarca : `${T.comarca}:${T.kind}`);
const idDe = (T) => `${claveDe(T)}#${T.edition || 1}`;
const compDe = (T, clave = '') => (COMP[T.kind] ? T.kind : clave.split(':')[1] in COMP ? clave.split(':')[1] : 'mano');
const quien = (pl) => (pl.you ? '·tú' : `${pl.name}|${pl.town}`);

/** Lo que sacó cada uno en una edición: [{ id, name, town, you, g, p, tf, tc, pts }]. El que gana una ronda ya tiene los
 *  puntos de la siguiente, aunque aún no se haya jugado. */
export function filasDe(T) {
  const F = new Map();
  for (const P of T?.past || []) for (const m of P.matches || []) {
    if (!m?.s) continue;
    for (const [i, j, o] of [[m.a, 0, 1], [m.b, 1, 0]]) {
      const pl = T.players?.[i]; if (!pl) continue;
      const id = quien(pl); let r = F.get(id);
      if (!r) F.set(id, r = { id, name: pl.you ? null : pl.name, town: pl.town, you: !!pl.you, g: 0, p: 0, tf: 0, tc: 0, pts: 0 });
      const gana = m.s[j] > m.s[o]; r.tf += m.s[j]; r.tc += m.s[o]; gana ? r.g++ : r.p++;
      const ix = ORDEN.indexOf(P.name), pts = P.liga || ix < 0 ? LIGUILLA : !gana ? PTS[P.name] : P.name === 'Final' ? TXAPELA : PTS[ORDEN[ix + 1]];
      // (los torneos del Circuito valen lo que su escalón: T.vale, los puntos de su txapela; game/circuito.js)
      r.pts = Math.max(r.pts, T.vale ? Math.round(pts * T.vale / TXAPELA) : pts);
    }
  }
  return [...F.values()];
}

/** Apunta una edición acabada (una vez: si ya está, no hace nada). Lo llaman torneo.js al acabar un campeonato y al
 *  empezar uno nuevo encima de uno acabado, y el ranking con los acabados de antes de que existiera esto. */
export function archivaEdicion(T) {
  if (!T?.done || !T.players?.length || !T.past?.length) return;
  try {
    const A = lee(KEY), id = idDe(T); if (A[id]) return;
    A[id] = { comp: compDe(T, claveDe(T)), clave: claveDe(T), edicion: T.edition || 1, tuya: !!T.players[T.champion]?.you, filas: filasDe(T) };
    localStorage.setItem(KEY, JSON.stringify(A));
  } catch (e) { /* sin guardado: cuenta solo la edición en juego */ }
}

/** Los puntos de carrera de cada pelotari del juego: [{ id, name, town, pts, estrella }]. Los de la plantilla, en un orden
 *  fijo (el mismo siempre), de 3 a unos 4000 puntos en curva: abajo se sube deprisa y arriba cuesta; las estrellas, de 5200
 *  a 7000, por su media. */
let _base = null;
export function BASE() {
  if (_base) return _base;
  const h = (t) => { let x = 2166136261; for (const c of t) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
  const pl = PLANTEL.slice().sort((a, b) => h(a + ' escalafón') - h(b + ' escalafón')), n = pl.length;
  const est = ESTRELLAS.slice().sort((a, b) => (a.bonus + a.stats.fuerza + a.stats.agilidad + a.stats.velocidad) - (b.bonus + b.stats.fuerza + b.stats.agilidad + b.stats.velocidad));
  return (_base = [
    ...pl.map((name, i) => { const town = fichaDe(name)?.town || ''; return { id: `${name}|${town}`, name, town, pts: Math.round(4200 * Math.pow((i + 0.5) / n, 1.9) / 5) * 5, estrella: false }; }),
    ...est.map((E, i) => ({ id: `${E.name}|${E.town}`, name: E.name, town: E.town, pts: 5200 + Math.round(i * 1800 / Math.max(1, est.length - 1) / 10) * 10, estrella: true })),
  ]);
}

/** El ranking: { lista, pos, comps: [{ k, name, lista, pos }], txapelas, campeonatos }. lista, ordenada por puntos, con
 *  tu fila (you) con tu nombre; pos, tu puesto (0 si no estás). */
export function rankingPelota(tuNombre = 'Tú') {
  const todos = new Map(), por = new Map(); let txapelas = 0, campeonatos = 0;
  const suma = (comp, filas) => {
    if (!por.has(comp)) por.set(comp, new Map());
    const mete = (M, id, f, name, town) => {
      let r = M.get(id); if (!r) M.set(id, r = { name, town, you: f.you, g: 0, p: 0, tf: 0, tc: 0, pts: 0 });
      r.g += f.g; r.p += f.p; r.tf += f.tf; r.tc += f.tc; r.pts += f.pts;
    };
    for (const f of filas) {
      const name = f.you ? tuNombre : f.name; mete(por.get(comp), f.id, f, name, f.town);
      // (UNA PAREJA NO ES UN PELOTARI —29 dic 2026, al abrir el de Parejas desde el primer día—: «Ane · Unai» entraba en el escalafón, que es de uno en uno, como si
      // fuera una persona más, y te quitaba el puesto. Lo que sacan los dos se apunta a cada uno, con su pueblo de siempre)
      if (comp === 'parejas' && !f.you) for (const n of String(f.name).split(' · ')) { const t = fichaDe(n)?.town || f.town; mete(todos, `${n}|${t}`, f, n, t); }
      else mete(todos, f.id, f, name, f.town);
    }
  };
  // (EL ESCALAFÓN, 30 nov 2026: el ranking ya no empieza vacío. Están todos desde el primer día, cada uno con los puntos de
  // su carrera (BASE): arriba, las ocho estrellas; debajo, los veintiuno de la plantilla, del que empieza al que ya manda en
  // su valle. Lo que saquen en tus campeonatos se les suma. Tu puesto en él es el que abre los escalones del Circuito y los
  // grandes campeonatos: game/circuito.js)
  for (const b of BASE()) todos.set(b.id, { name: b.name, town: b.town, you: false, estrella: b.estrella, g: 0, p: 0, tf: 0, tc: 0, pts: b.pts });
  const vivos = lee(TORNEOS);
  for (const T of Object.values(vivos)) if (T?.done) archivaEdicion(T);   // (los acabados de antes de que hubiera archivo)
  const A = lee(KEY), tuyasArch = {};
  for (const E of Object.values(A)) { if (!E?.filas) continue; campeonatos++; suma(COMP[E.comp] ? E.comp : 'mano', E.filas); if (E.tuya) tuyasArch[E.clave] = (tuyasArch[E.clave] || 0) + 1; }
  for (const [clave, T] of Object.entries(vivos)) {
    if (!T?.players?.length) continue;
    txapelas += T.txapelas || 0;
    const comp = compDe(T, clave);
    if (!T.done && T.past?.length) { campeonatos++; suma(comp, filasDe(T)); }
    // (tus txapelas de ediciones que no están en el archivo, de antes de que lo hubiera: 2000 cada una)
    const antes = Math.max(0, (T.txapelas || 0) - (tuyasArch[clave] || 0)), yo = T.players.find((q) => q.you);
    if (antes && yo) suma(comp, [{ id: '·tú', name: null, town: yo.town, you: true, g: 0, p: 0, tf: 0, tc: 0, pts: antes * TXAPELA }]);
  }
  // (tú, siempre en la lista, aunque aún no hayas jugado nada: el último, con cero puntos)
  if (!todos.has('·tú')) todos.set('·tú', { name: tuNombre, town: '', you: true, g: 0, p: 0, tf: 0, tc: 0, pts: 0 });
  const orden = (M) => { const lista = [...M.values()].sort((a, b) => b.pts - a.pts || b.g - a.g || (b.tf - b.tc) - (a.tf - a.tc) || a.p - b.p); return { lista, pos: lista.findIndex((r) => r.you) + 1 }; };
  return { ...orden(todos), comps: [...por].map(([k, M]) => ({ k, name: COMP[k], ...orden(M) })), txapelas, campeonatos };
}
