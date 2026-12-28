// LA MANO, DE LA PELOTA A SU GOLPE, POR UN ARCO (28 dic 2026, publicación 233). Cuando el golpe entra en el mismo instante de tocar la pelota —un toque sin armar, u
// otro golpe del que venía armando—, la mano va a la pelota y desde ahí tiene que volver al camino de su golpe. Volvía en línea recta y en cinco centésimas: con la
// pelota abajo y el golpe arriba —o al revés—, esa recta pasa junto al hombro, y la mano, que no puede meterse en él, daba la vuelta por fuera de un latigazo —37-39
// m/s respecto a la cadera; la de un pelotari, pegando, no pasa de 25—. Falló así la puerta de la 233 (prueba-ritmo, R5: «Cortada:sigue: rival RightHand a 37 m/s»).
// Ahora gira alrededor del hombro, siempre a la distancia del brazo, y tarda lo que mide ese giro. Lo usa actors/glbChar.js (sigueArco).
// Aparte y sin nada del navegador, para que lo vigile una prueba sin partido: tools/arco-fijo.mjs (en errores-fijos.mjs).
export const ARCO = { v: 14, min: 0.05, max: 0.22 };   // (v: lo más deprisa que va la mano en la vuelta, en m/s —a eso se le suma lo que se mueve el propio golpe—; min y max: lo que dura, en s)
const largo = (a) => Math.hypot(a.x, a.y, a.z);
/** Lo que dura la vuelta, en s: de b a f, los dos vistos desde el hombro (en metros). La mezcla va lisa: a mitad de camino, vez y media de su media.
 *  entra: lo que tarda en entrar el golpe, en s; la vuelta no acaba antes */
export function duraVuelta(b, f, entra = 0) {
  const lb = largo(b), lf = largo(f); if (!(lb > 1e-3) || !(lf > 1e-3)) return Math.max(ARCO.min, entra);
  const ang = Math.acos(Math.max(-1, Math.min(1, (b.x * f.x + b.y * f.y + b.z * f.z) / (lb * lf)))), camino = Math.hypot(ang * Math.max(lb, lf), lf - lb);
  return Math.max(ARCO.min, entra, Math.min(ARCO.max, 1.5 * camino / ARCO.v));
}
/** Cuánto de la vuelta lleva hecho a los t segundos: de 0 a 1, con arranque y frenada suaves */
export const parteVuelta = (t, dura) => { const x = Math.min(1, Math.max(0, t / dura)); return x * x * (3 - 2 * x); };
/** Dónde está la mano, vista desde el hombro, con la parte p de la vuelta hecha: de b a f girando alrededor del hombro. Lo deja en o y lo devuelve */
export function vueltaMano(o, b, f, p) {
  const lb = largo(b), lf = largo(f); if (!(lb > 1e-3) || !(lf > 1e-3)) { o.x = f.x; o.y = f.y; o.z = f.z; return o; }
  const ux = b.x / lb, uy = b.y / lb, uz = b.z / lb, vx = f.x / lf, vy = f.y / lf, vz = f.z / lf, c = Math.max(-1, Math.min(1, ux * vx + uy * vy + uz * vz)), ang = Math.acos(c), r = lb + (lf - lb) * p;
  // (lo que hay de f perpendicular a b: hacia ahí gira. Si están justo a un lado y otro del hombro, no hay un lado mejor: por delante del que menos pese)
  let wx = vx - ux * c, wy = vy - uy * c, wz = vz - uz * c, lw = Math.hypot(wx, wy, wz);
  if (lw < 1e-4) { if (c > 0) { o.x = ux * r; o.y = uy * r; o.z = uz * r; return o; } const e = Math.abs(ux) < 0.7 ? [1, 0, 0] : [0, 0, 1], d = e[0] * ux + e[2] * uz; wx = e[0] - ux * d; wy = -uy * d; wz = e[2] - uz * d; lw = Math.hypot(wx, wy, wz); }
  const s = Math.sin(ang * p) / lw, k = Math.cos(ang * p);
  o.x = (ux * k + wx * s) * r; o.y = (uy * k + wy * s) * r; o.z = (uz * k + wz * s) * r; return o;
}
