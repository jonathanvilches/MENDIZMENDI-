// LA MANO, DE LA PELOTA A SU GOLPE, POR UN ARCO (28 dic 2026, publicación 233). Cuando el golpe entra en el mismo instante de tocar la pelota —un toque sin armar, u
// otro golpe del que venía armando—, la mano va a la pelota y desde ahí tiene que volver al camino de su golpe. Volvía en línea recta y en cinco centésimas: con la
// pelota abajo y el golpe arriba —o al revés—, esa recta pasa junto al hombro, y la mano, que no puede meterse en él, daba la vuelta por fuera de un latigazo —37-39
// m/s respecto a la cadera; la de un pelotari, pegando, no pasa de 25—. Falló así la puerta de la 233 (prueba-ritmo, R5: «Cortada:sigue: rival RightHand a 37 m/s»).
// Ahora gira alrededor del hombro, siempre a la distancia del brazo, y tarda lo que mide ese giro. Lo usa actors/glbChar.js (sigueArco).
// Aparte y sin nada del navegador, para que lo vigile una prueba sin partido: tools/arco-fijo.mjs (en errores-fijos.mjs).
export const ARCO = { v: 10, min: 0.05, max: 0.3, tope: 20 };   // (tope: lo más deprisa que va la mano mientras vuelve, contado todo, en m/s: topeMano; v: lo más deprisa que va la mano en la vuelta, en m/s —a eso se le suma lo que se mueve el propio golpe—; min y max: lo que dura, en s)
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
// (gira v alrededor del hombro la parte q de lo que hay de a a c; el largo, igual)
function giraDe(v, a, c, q) {
  const x = a.y * c.z - a.z * c.y, y = a.z * c.x - a.x * c.z, z = a.x * c.y - a.y * c.x, s = Math.hypot(x, y, z), th = Math.atan2(s, a.x * c.x + a.y * c.y + a.z * c.z) * q; if (s < 1e-9 || !th) return v;
  const ux = x / s, uy = y / s, uz = z / s, C = Math.cos(th), S = Math.sin(th), d = (ux * v.x + uy * v.y + uz * v.z) * (1 - C), vx = v.x, vy = v.y, vz = v.z;
  v.x = vx * C + (uy * vz - uz * vy) * S + ux * d; v.y = vy * C + (uz * vx - ux * vz) * S + uy * d; v.z = vz * C + (ux * vy - uy * vx) * S + uz * d; return v;
}
/** Dónde está la mano, vista desde el hombro, con la parte p de la vuelta hecha: de b a f girando alrededor del hombro. Lo deja en o y lo devuelve.
 *  c: dónde lleva la mano su golpe ahora mismo —mientras la mano vuelve, el golpe sigue moviéndose: primero entra y luego acompaña—. El arco es el de b a f, fijo
 *  desde que se toca la pelota, y lo que c se ha apartado de f se le suma en giro, de nada a entero. (Yendo derecho hacia c, si pasaba por el otro lado del hombro
 *  el arco cambiaba de lado a mitad de camino: una vez de cada sesenta, la mano a 33 m/s o más) */
export function vueltaMano(o, b, f, p, c = null) {
  arcoFijo(o, b, f, p); if (!c) return o;
  const lf = largo(f), lc = largo(c); if (!(lf > 1e-3) || !(lc > 1e-3)) return o;
  giraDe(o, f, c, p); const k = 1 + (lc / lf - 1) * p; o.x *= k; o.y *= k; o.z *= k; return o;
}
/** El tope: la mano, de donde estaba en la imagen anterior (de) a donde le toca (o), sin pasar de «paso» metros, por el arco. Deja en o hasta dónde llega y dice
 *  lo que le falta. (28 dic 2026: la vuelta más lo que se mueve el propio golpe sumaban hasta 30-32 m/s con el golpe entrando en cualquier sitio alrededor del
 *  hombro. Una mano no va más deprisa de lo que da el brazo: si se queda atrás, alcanza a su golpe cuando este afloja) */
export function topeMano(o, de, paso) {
  const la = largo(de), lb = largo(o); if (!(la > 1e-3) || !(lb > 1e-3)) return 0;
  const ang = Math.acos(Math.max(-1, Math.min(1, (de.x * o.x + de.y * o.y + de.z * o.z) / (la * lb)))), va = Math.hypot(ang * Math.max(la, lb), lb - la);
  if (va <= paso) return 0; const x = o.x, y = o.y, z = o.z; arcoFijo(o, de, { x, y, z }, Math.max(0, paso) / va); return va - paso;
}
function arcoFijo(o, b, f, p) {
  const lb = largo(b), lf = largo(f); if (!(lb > 1e-3) || !(lf > 1e-3)) { o.x = f.x; o.y = f.y; o.z = f.z; return o; }
  const ux = b.x / lb, uy = b.y / lb, uz = b.z / lb, vx = f.x / lf, vy = f.y / lf, vz = f.z / lf, c = Math.max(-1, Math.min(1, ux * vx + uy * vy + uz * vz)), ang = Math.acos(c), r = lb + (lf - lb) * p;
  // (lo que hay de f perpendicular a b: hacia ahí gira. Si están justo a un lado y otro del hombro, no hay un lado mejor: por delante del que menos pese)
  let wx = vx - ux * c, wy = vy - uy * c, wz = vz - uz * c, lw = Math.hypot(wx, wy, wz);
  if (lw < 1e-4) { if (c > 0) { o.x = ux * r; o.y = uy * r; o.z = uz * r; return o; } const e = Math.abs(ux) < 0.7 ? [1, 0, 0] : [0, 0, 1], d = e[0] * ux + e[2] * uz; wx = e[0] - ux * d; wy = -uy * d; wz = e[2] - uz * d; lw = Math.hypot(wx, wy, wz); }
  const s = Math.sin(ang * p) / lw, k = Math.cos(ang * p);
  o.x = (ux * k + wx * s) * r; o.y = (uy * k + wy * s) * r; o.z = (uz * k + wz * s) * r; return o;
}
