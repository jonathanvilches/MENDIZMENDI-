// LA REPETICIÓN, SIN TIRONES (30 dic 2026; el autor: «la animación de repetición… se entrecorta, no está bien diseñado», «Las repeticiones siguen yendo a tirones»).
// Frenaba y arrancaba en cada golpe —hasta pararse del todo cinco imágenes— y entraba y salía de la cámara lenta de una imagen a otra; la cámara iba detrás de la
// pelota a saltos, cambiaba de pelotari de golpe y el zoom saltaba con ella. Medido en un tanto de cuatro golpes: cuatro paradas en diez segundos y siete vaivenes
// de velocidad. Aquí van las dos cosas de las que depende que se vea seguida, sin nada del juego dentro, y las usa match.js (stepReplay y camaraRep):
//   ritmo         la velocidad: una sola para todo el tanto y una sola cámara lenta, en el golpe que lo decide, a la que se llega y de la que se sale poco a poco.
//   caminoCamara  la cámara: como el tanto ya está grabado, su camino entero se traza antes de empezar, sabiendo lo que va a pasar; ni persigue ni llega tarde.
//   caminoBajo    el del plano de abajo, el que se acerca al golpe que decide: lo que se pueda sin dejar al otro fuera (tools/pelota-repeticion.mjs).
// Lo mira tools/prueba-repe.mjs, imagen a imagen.

// (paso: a la mitad larga de lo que fue, como en la tele; lento: la del golpe que decide; toque: con la pelota en la mano, casi quieta. antes y luego: lo que
// queda, a cada lado del golpe, de la cámara lenta, y llega y deja, lo que tarda en coger y soltar esa velocidad. En segundos de lo grabado)
export const RITMO = { paso: 0.6, lento: 0.34, toque: 0.045, antes: 0.25, luego: 0.25, llega: 0.6, deja: 0.6, mano: 0.07 };
/** De 0 a 1 sin que se note ni el principio ni el final: la velocidad y la aceleración, a cero en los dos */
const suavisimo = (u) => u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10);
/** Lo metido que se está en la cámara lenta, de 0 a 1. t: el instante de lo grabado; td: el del golpe que decide (null: no hay) */
export const enLento = (t, td) => { if (td == null) return 0; const R = RITMO, d = t - td; return d < 0 ? suavisimo((d + R.antes + R.llega) / R.llega) : 1 - suavisimo((d - R.luego) / R.deja); };
/** A qué velocidad va la repetición en ese instante */
export function ritmo(t, td) {
  const R = RITMO; if (td == null) return R.paso;
  const d = Math.abs(t - td), v = R.paso + (R.lento - R.paso) * enLento(t, td);
  return d < R.mano ? v + (R.toque - v) * (0.5 + 0.5 * Math.cos(Math.PI * d / R.mano)) : v;
}
/** Cuánto dura en la pantalla lo grabado de t0 a t1 */
export function dura(t0, t1, td) { let s = 0; for (let t = t0; t < t1; t += 0.005) s += 0.005 / ritmo(t, td); return s; }

const G = 180 / Math.PI;
// (hacia el medio de la cancha, desde p. Los lados se cuentan desde ahí: contados desde el fondo, la cámara de detrás del rebote, que mira al frontis, tenía a los pelotaris a un
// lado y al otro de la vuelta entera —a 179° y a −179°—, y la media entre los dos era mirar hacia atrás)
const medio = (p) => Math.atan2(-p[0], 16 - p[2]);
const angulos = (p, x, y, z) => { const dx = x - p[0], dz = z - p[2], d = Math.max(1, Math.hypot(dx, dz)), a = Math.atan2(dx, dz) - medio(p); return [Math.atan2(Math.sin(a), Math.cos(a)), Math.atan((y - p[1]) / d), d]; };
/** Hacia dónde mira y cuánto se abre la cámara, desde p, para que quepan los pelotaris —Q: [[x, z]…]— de los pies a la cabeza y, si el zoom da, también la pelota —bolas:
 *  por dónde va a ir en ese rato, [[x, y, z]…]—: si no da para todo, los pelotaris se quedan dentro y la cámara se va hacia ella lo que puede. asp: ancho entre alto; min y max, el zoom */
export function encuadra(p, Q, bolas, asp, min, max) {
  const P = [Infinity, -Infinity, Infinity, -Infinity], mete = (I, a, e, ma, me0, me1) => { I[0] = Math.min(I[0], a - ma); I[1] = Math.max(I[1], a + ma); I[2] = Math.min(I[2], e - me0); I[3] = Math.max(I[3], e + me1); };
  for (const [x, z] of Q) { const [a, e0, d] = angulos(p, x, -0.35, z), e1 = angulos(p, x, 2.45, z)[1]; mete(P, a, e0, Math.atan(0.75 / d), 0, e1 - e0); }
  const U = P.slice(); for (const [x, y, z] of bolas) { const [a, e, d] = angulos(p, x, y, z), m = Math.atan(0.6 / d); mete(U, a, e, m, m, m); }
  // (y si la pelota se va lejos, los pelotaris no se quedan en el borde de la imagen: dentro de los dos tercios de en medio)
  const entre = (a, z, c) => a > z ? (a + z) / 2 : Math.max(a, Math.min(z, c)), hv = max / 2 / G, hh = Math.atan(Math.tan(hv) * asp), eje = (i, h) => { const c = (U[i] + U[i + 1]) / 2; return U[i + 1] - U[i] <= 2 * h ? [c, (U[i + 1] - U[i]) / 2] : [entre(P[i + 1] - h * 0.65, P[i] + h * 0.65, c), h]; };
  const [az, sa] = eje(0, hh), [el, se] = eje(2, hv);
  return { az: medio(p) + az, el, fov: Math.max(min, Math.min(max, 2 * Math.atan(Math.max(Math.tan(se), Math.tan(sa) / asp)) * G)) };
}
/** De ángulos a lo que pide caminoCamara: dónde está, a dónde mira y el zoom */
export const mirando = (p, { az, el, fov }) => { const c = Math.cos(el) * 12; return [p[0], p[1], p[2], p[0] + Math.sin(az) * c, p[1] + Math.sin(el) * 12, p[2] + Math.cos(az) * c, fov]; };
/** El camino de la cámara, trazado entero. T: el instante de cada imagen grabada; objetivo(k): dónde estaría en esa imagen, [x, y, z, a dónde mira x, y, z, zoom];
 *  sigma: cuánto se allana, en segundos de lo grabado. Devuelve cómo está en cualquier instante: mira(k, al), entre la imagen k y la siguiente */
export function caminoCamara(T, objetivo, sigma = 0.32) {
  const n = T.length, C = new Float64Array(n * 7), S = new Float64Array(n * 7);
  for (let k = 0; k < n; k++) C.set(objetivo(k), k * 7);
  // (cada imagen, la media de las de alrededor, y las que duran más pesan más: así da igual a cuántas por segundo se grabó)
  const dt = (k) => ((T[Math.min(n - 1, k + 1)] - T[Math.max(0, k - 1)]) || 1 / 60) / 2, tope = sigma * 3;
  for (let k = 0, a = 0; k < n; k++) { while (T[k] - T[a] > tope) a++; let w = 0; for (let j = a; j < n && T[j] - T[k] <= tope; j++) { const u = (T[j] - T[k]) / sigma, p = Math.exp(-0.5 * u * u) * dt(j); w += p; for (let c = 0; c < 7; c++) S[k * 7 + c] += C[j * 7 + c] * p; } for (let c = 0; c < 7; c++) S[k * 7 + c] /= w; }
  const out = new Float64Array(7);
  return { mira(k, al = 0) { const a = k * 7, b = Math.min(n - 1, k + 1) * 7; for (let c = 0; c < 7; c++) out[c] = S[a + c] + (S[b + c] - S[a + c]) * al; return out; } };
}
/** El plano de abajo, desde el frontis: los pelotaris, enteros y juntos en la imagen, y en el golpe que decide se acerca al que pega y vuelve a abrir para ver a dónde va.
 *  p: dónde está la cámara; Q: los pelotaris en esa imagen; quien: el que da el golpe que decide (null: sin acercarse); t y td, el instante y el de ese golpe; asp, el ancho entre el alto */
function planoBajo(p, Q, quien, t, td, asp) {
  const max = asp < 1 ? 72 : 46, A = encuadra(p, Q, [], asp, 15, max);
  if (quien && td != null) { const d = t - td, w = 0.8 * (d < 0 ? suavisimo((d + 1.5) / 1.1) : 1 - suavisimo((d - 0.35) / 1.0)); if (w > 0) { const B = encuadra(p, [quien], [], asp, 13, max); for (const k in A) A[k] += (B[k] - A[k]) * w; } }
  return mirando(p, A);
}
/** Cuánto rato de la repetición se ve al que menos se ve, de 0 a 1 */
function aLaVista(C, T, P, td, asp) {
  const ve = {}, todo = {};
  for (let k = 0; k + 1 < T.length; k++) {
    const c = C.mira(k), dt = (T[k + 1] - T[k]) / ritmo(T[k], td), az = Math.atan2(c[3] - c[0], c[5] - c[2]), h = Math.atan(Math.tan(c[6] / 2 / G) * asp);
    for (const w in P[k]) { const a = Math.atan2(P[k][w][0] - c[0], P[k][w][1] - c[2]) - az; todo[w] = (todo[w] || 0) + dt; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < h) ve[w] = (ve[w] || 0) + dt; }
  }
  return Math.min(1, ...Object.keys(todo).map(w => (ve[w] || 0) / todo[w]));
}
/** El camino del plano de abajo, sin perder a nadie: se acerca al que da el golpe que decide lo que se pueda mientras a los demás se les vea al menos VISTO del rato —si están lejos unos
 *  de otros, acercarse a uno es dejar al otro fuera (31 dic 2026: en uno de cada cien tantos con el móvil tumbado, y en uno de cada seis de pie, más de medio rato)—. P: dónde está cada
 *  pelotari en cada imagen, [{ quién: [x, z] }…]; quien: el que da ese golpe */
const VISTO = 0.6;
export function caminoBajo(p, T, P, quien, td, asp) {
  const traza = (q) => caminoCamara(T, (k) => { const Q = Object.values(P[k]); return Q.length ? planoBajo(p, Q, (q && P[k][q]) || null, T[k], td, asp) : [...p, 0, 1.05, 12, 46]; });
  const lejos = traza(null); if (!quien || td == null) return lejos;
  const cerca = traza(quien), out = new Float64Array(7);
  const entre = (w) => ({ mira(k, al = 0) { const a = lejos.mira(k, al), b = cerca.mira(k, al); for (let c = 0; c < 7; c++) out[c] = a[c] + (b[c] - a[c]) * w; return out; } });
  for (const w of [1, 0.75, 0.5, 0.25]) { const C = entre(w); if (aLaVista(C, T, P, td, asp) >= VISTO) return C; }
  return lejos;
}
