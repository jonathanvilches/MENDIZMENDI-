// LA TEMPORADA DE TU PELOTARI (29 dic 2026; el autor: «el jugador debe descansar… no puede jugar siempre… va por temporadas como el fútbol»).
// Como en la pelota de verdad (fuentes: investigacion/herri-pilota/mal-de-manos.md): en otoño, el Cuatro y Medio; en invierno, el de Parejas; en primavera, el Manomanista; y en verano,
// las ferias. Cada partido acabado es una jornada, y también cada jornada que te tomas de descanso. Entre jornada y jornada las manos se curan un poco; descansando, mucho más. La forma
// sube jugando y baja si se encadenan muchos partidos sin parar o si se para demasiado. Nada de esto impide jugar: los campeonatos te esperan y todo sigue abierto.
// Solo datos y cuentas, sin pantalla. Se guarda en el perfil (profile().pelotari.temp), con lo demás de cada uno.
import { profile, saveProfile } from './profile.js';
import { DUELE } from '../pelota/manos.js';

/** Los cuatro tramos del año, con sus jornadas */
export const TRAMOS = [
  { id: 'cuatro', n: 8, es: 'Otoño · Cuatro y Medio', eu: 'Udazkena · Lau eta Erdia' },
  { id: 'parejas', n: 14, es: 'Invierno · Parejas', eu: 'Negua · Binakakoa' },
  { id: 'mano', n: 10, es: 'Primavera · Manomanista', eu: 'Udaberria · Buruz Burukoa' },
  { id: 'ferias', n: 12, es: 'Verano · Ferias', eu: 'Uda · Feriak' },
];
export const JORNADAS = TRAMOS.reduce((n, t) => n + t.n, 0);
const CURA = { jugar: 0.15, parar: 0.42 }, FORMA = { de: 0.7, jugar: 0.035, parar: 0.02, cargado: 0.06, seguidos: 5 };
const lim = (x) => Math.max(0, Math.min(1, x)), r3 = (x) => Math.round(x * 1000) / 1000;

function datos() { const P = profile(), p = P.pelotari ||= {}, d = p.temp ||= {}; d.j ||= 0; d.d ||= 0; d.i ||= 0; d.taco ??= 1; d.forma ??= FORMA.de; d.seg ||= 0; return d; }
/** Cómo estás: { temporada (1, 2…), jornada (desde 1), de, tramo, dcha, izq, taco, forma, seguidos, duele } */
export function temporada() {
  const d = datos(), n = d.j % JORNADAS; let k = n, tramo = TRAMOS[0]; for (const t of TRAMOS) { if (k < t.n) { tramo = t; break; } k -= t.n; }
  return { temporada: Math.floor(d.j / JORNADAS) + 1, jornada: n + 1, de: JORNADAS, tramo, dcha: d.d, izq: d.i, taco: d.taco, forma: d.forma, seguidos: d.seg, duele: Math.max(d.d, d.i) >= DUELE };
}
/** Un partido acabado: cómo acabaron las manos ({ d, i }) y con qué tacos. Pasa una jornada */
export function juegaJornada(dolor, taco) {
  const d = datos(); d.d = r3(lim((dolor?.d ?? d.d) - CURA.jugar)); d.i = r3(lim((dolor?.i ?? d.i) - CURA.jugar)); if (taco != null) d.taco = taco; d.seg++; d.j++;
  d.forma = r3(lim(d.forma + (d.seg > FORMA.seguidos ? -FORMA.cargado : FORMA.jugar))); saveProfile(); return temporada();
}
/** Una jornada de descanso: sin jugar */
export function descansaJornada() { const d = datos(); d.d = r3(lim(d.d - CURA.parar)); d.i = r3(lim(d.i - CURA.parar)); d.forma = r3(lim(d.seg ? d.forma + 0.04 : d.forma - FORMA.parar)); d.seg = 0; d.j++; saveProfile(); return temporada(); }
