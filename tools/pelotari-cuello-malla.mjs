// EL CUELLO, MEDIDO EN LA MALLA Y NO EN SU HUESO (10 dic 2026). El autor: «que las camisetas estén perfectas… el cuello de la camiseta…
// para seguir generando más jugadores». La camiseta medía el cuello desde la junta del cuello (tools/pelotari-camiseta.mjs), y Meshy no la
// pone en el mismo sitio en cada modelo: a la primera chica, 9 cm más abajo que al de rizos, metida en el pecho —y le salía un escote
// cuadrado por detrás—; al segundo chico, adelantada —y un pico por delante—. Aquí el cuello se mide en la propia superficie: el eje,
// vertical por el centro de la parte más estrecha del cuello; y a cada ángulo alrededor de él, el perfil de la superficie —lo de más fuera
// a cada altura, cortando la malla por el plano vertical de ese ángulo— y la base del cuello: bajando desde lo más estrecho, donde la
// superficie se abre más de ABRE (1,5 cm) hacia los hombros, el pecho o la espalda.
// perfilCuello(tris, JP): tris, triángulos del cuerpo en el mundo ([[x,y,z]×3]); JP, el sitio de las juntas (Head, LeftArm, RightArm).
// Devuelve { c: [x, z] del eje, y0: altura de lo más estrecho, r0: su radio, rho(b, y): radio de la superficie al ángulo b (de NB) y a esa
// altura, base: [altura de la base del cuello a cada ángulo], NB }.
export const NB = 72;
export const anguloDe = (b) => (b + 0.5) / NB * 2 * Math.PI - Math.PI;
export function perfilCuello(tris, JP, { ABRE = 0.015 } = {}) {
  const H = JP.Head, sh = (JP.LeftArm[1] + JP.RightArm[1]) / 2;
  // (los triángulos de la zona: entre 6 cm bajo los hombros y la cabeza, a menos de 16 cm del eje vertical de la cabeza)
  const zona = tris.filter((P) => P.every((v) => v[1] > sh - 0.08 && v[1] < H[1] + 0.04 && Math.hypot(v[0] - H[0], v[2] - H[2]) < 0.16));
  // (el radio de la superficie al ángulo a y a la altura y, desde el centro c: el corte de cada triángulo con el semiplano de ese ángulo)
  const radio = (c, a, y) => { const sa = Math.sin(a), ca = Math.cos(a); let m = NaN;
    for (const P of zona) { const d = P.map((v) => (v[0] - c[0]) * ca - (v[2] - c[1]) * sa), hh = P.map((v) => v[1] - y);
      // (el triángulo, cortado por la recta vertical del plano a esa altura: solo si cruza el plano y la altura)
      if (Math.min(...d) > 0 || Math.max(...d) < 0 || Math.min(...hh) > 0 || Math.max(...hh) < 0) continue;
      const X = []; for (let e = 0; e < 3; e++) { const d0 = d[e], d1 = d[(e + 1) % 3]; if ((d0 > 0) === (d1 > 0)) continue; const f = d0 / (d0 - d1), A = P[e], B = P[(e + 1) % 3];
        X.push([A[1] + (B[1] - A[1]) * f, (A[0] - c[0] + (B[0] - A[0]) * f) * sa + (A[2] - c[1] + (B[2] - A[2]) * f) * ca]); }
      if (X.length !== 2 || (X[0][0] - y) * (X[1][0] - y) > 0 || X[0][0] === X[1][0]) continue;
      const r = X[0][1] + (X[1][1] - X[0][1]) * (y - X[0][0]) / (X[1][0] - X[0][0]); if (r > 0 && !(r <= m)) m = r; }
    return m; };
  // (el eje: a cada altura, el centro de los 24 puntos de la superficie alrededor; dos pasadas. Lo más estrecho, la altura de menos radio medio)
  const vuelta = (c, y, n = 24) => { const pts = []; for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * 2 * Math.PI - Math.PI, r = radio(c, a, y); if (r > 0) pts.push([c[0] + r * Math.sin(a), c[1] + r * Math.cos(a), r]); } return pts; };
  let c = [H[0], H[2]], y0 = null, r0 = Infinity;
  for (let pasada = 0; pasada < 2; pasada++) {
    let mejor = null;
    for (let y = sh - 0.02; y <= H[1] + 0.01; y += 0.004) { const pts = vuelta(c, y); if (pts.length < 20) continue; const rm = pts.reduce((s, p) => s + p[2], 0) / pts.length; if (!mejor || rm < mejor.rm) mejor = { y, rm, pts }; }
    if (!mejor) break; y0 = mejor.y; r0 = mejor.rm; c = [mejor.pts.reduce((s, p) => s + p[0], 0) / mejor.pts.length, mejor.pts.reduce((s, p) => s + p[1], 0) / mejor.pts.length];
  }
  const rho = (b, y) => radio(c, anguloDe(b), y);
  // (la base del cuello a cada ángulo: bajando desde lo más estrecho, donde el radio pasa de su valor allí más ABRE)
  const base = new Array(NB).fill(NaN);
  for (let b = 0; b < NB; b++) { const rr = rho(b, y0); if (!(rr > 0)) continue; for (let y = y0; y > y0 - 0.14; y -= 0.002) { const r = rho(b, y); if (r > rr + ABRE) { base[b] = y; break; } } }
  for (let b = 0; b < NB; b++) if (Number.isNaN(base[b])) { let k = 1; while (k < NB && Number.isNaN(base[(b + k) % NB]) && Number.isNaN(base[(b - k + NB) % NB])) k++; base[b] = Number.isNaN(base[(b + k) % NB]) ? base[(b - k + NB) % NB] : base[(b + k) % NB]; }
  return { c, y0, r0, rho, base, NB };
}
