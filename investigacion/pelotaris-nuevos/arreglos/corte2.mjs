// El corte de la camiseta, recto: en el cuello y en cada manga, el borde camiseta–piel de la textura (irregular, con una
// raya clara de la mezcla, «viene de la línea antigua») se cambia por un corte limpio: el plano que mejor pasa por el borde
// de siempre, en el modelo 3D. Cerca del plano (D), de un lado piel y del otro camiseta, cada una con su color de alrededor.
// Uso: node tools/tmp/corte2.mjs entrada.glb salida.glb azul|rojo
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
const [,, ENT, SAL, COLOR = 'azul'] = process.argv;
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(ENT), R = doc.getRoot();
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d > 1e-6) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; } return [h, mx ? d / mx : 0, mx]; };
const camiseta = COLOR === 'rojo' ? (h, s, v) => (h > 340 || h < 10) && s > 0.55 && v > 0.3 : (h, s, v) => h > 195 && h < 250 && s > 0.5 && v > 0.15;
const piel = (h, s, v) => h > 8 && h < 40 && s > 0.3 && s < 0.65 && v > 0.55;
// (las zonas, en las medidas del modelo —de -1 a 1 de alto, 1 = 86 cm—, y cómo se reparten en grupos: un plano por grupo)
const ZONA = { cuerpo: { en: (x, y) => Math.abs(x) > 0.12 && y > 0.2 && y < 0.5, grupo: (x) => x > 0 ? 'mangaI' : 'mangaD' },
  'Material_0.001': { en: (x, y) => Math.abs(x) < 0.2 && y > 0.54 && y < 0.68, grupo: () => 'cuello' } };
const D = 0.006, CERCA = 0.14;   // (la banda del corte, ~1 cm a cada lado; y hasta dónde del borde, ~12 cm)
// (el plano de un montón de puntos: el centro y, de normal, la dirección en la que menos se reparten —Jacobi de 3×3—)
function plano(P) {
  const c = [0, 0, 0]; for (const p of P) for (let k = 0; k < 3; k++) c[k] += p[k] / P.length;
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const p of P) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) A[i][j] += (p[i] - c[i]) * (p[j] - c[j]);
  const V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let it = 0; it < 50; it++) { let p = 0, q = 1, m = Math.abs(A[0][1]); if (Math.abs(A[0][2]) > m) { p = 0; q = 2; m = Math.abs(A[0][2]); } if (Math.abs(A[1][2]) > m) { p = 1; q = 2; m = Math.abs(A[1][2]); } if (m < 1e-12) break;
    const th = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), cs = Math.cos(th), sn = Math.sin(th);
    for (let k = 0; k < 3; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = cs * a - sn * b; A[k][q] = sn * a + cs * b; }
    for (let k = 0; k < 3; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = cs * a - sn * b; A[q][k] = sn * a + cs * b; }
    for (let k = 0; k < 3; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = cs * a - sn * b; V[k][q] = sn * a + cs * b; } }
  let mi = 0; for (let k = 1; k < 3; k++) if (A[k][k] < A[mi][mi]) mi = k; return { c, n: [V[0][mi], V[1][mi], V[2][mi]] };
}
for (const p of R.listMeshes()[0].listPrimitives()) {
  const mat = p.getMaterial(), Z = ZONA[mat?.getName()], tex = mat?.getBaseColorTexture(); if (!Z || !tex) continue;
  const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H, orig = Buffer.from(data), cls = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const [h, s, v] = hsv(orig[i * 4] / 255, orig[i * 4 + 1] / 255, orig[i * 4 + 2] / 255); cls[i] = camiseta(h, s, v) ? 1 : piel(h, s, v) ? 2 : 0; }
  // (cada texel de la zona, con su punto en el modelo y su grupo)
  const pos3 = new Float32Array(N * 3), grp = new Uint8Array(N), GN = [], gi = (g) => { let k = GN.indexOf(g); if (k < 0) { GN.push(g); k = GN.length - 1; } return k + 1; };
  const nrm3 = new Float32Array(N * 3), Nn = p.getAttribute('NORMAL'), na = [], nb = [], nc = [];
  const Pp = p.getAttribute('POSITION'), Uu = p.getAttribute('TEXCOORD_0'), Ii = p.getIndices(), A = [], B = [], C = [], ua = [], ub = [], uc = [];
  for (let t = 0; t < Ii.getCount() / 3; t++) { const i0 = Ii.getScalar(t * 3), i1 = Ii.getScalar(t * 3 + 1), i2 = Ii.getScalar(t * 3 + 2);
    Pp.getElement(i0, A); Pp.getElement(i1, B); Pp.getElement(i2, C); const cx = (A[0] + B[0] + C[0]) / 3, cy = (A[1] + B[1] + C[1]) / 3; if (!Z.en(cx, cy)) continue; const g = gi(Z.grupo(cx));
    Uu.getElement(i0, ua); Uu.getElement(i1, ub); Uu.getElement(i2, uc);
    const px = [ua[0] * W, ub[0] * W, uc[0] * W], py = [ua[1] * H, ub[1] * H, uc[1] * H], d = (px[1] - px[0]) * (py[2] - py[0]) - (px[2] - px[0]) * (py[1] - py[0]); if (Math.abs(d) < 1e-9) continue;
    const bx0 = Math.max(0, Math.floor(Math.min(...px)) - 1), bx1 = Math.min(W - 1, Math.ceil(Math.max(...px)) + 1), by0 = Math.max(0, Math.floor(Math.min(...py)) - 1), by1 = Math.min(H - 1, Math.ceil(Math.max(...py)) + 1);
    if ((bx1 - bx0) * (by1 - by0) > 40000) continue;
    const m = -1.2 / Math.max(4, Math.sqrt(Math.abs(d)));   // (un píxel de margen: que no queden rendijas entre triángulos)
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) { const X = x + 0.5, Y = y + 0.5;
      const l1 = ((X - px[0]) * (py[2] - py[0]) - (px[2] - px[0]) * (Y - py[0])) / d, l2 = ((px[1] - px[0]) * (Y - py[0]) - (X - px[0]) * (py[1] - py[0])) / d, l0 = 1 - l1 - l2;
      if (l0 < m || l1 < m || l2 < m) continue; const i = y * W + x; if (grp[i]) continue; grp[i] = g;
      for (let k = 0; k < 3; k++) pos3[i * 3 + k] = l0 * A[k] + l1 * B[k] + l2 * C[k];
      if (Nn) { Nn.getElement(i0, na); Nn.getElement(i1, nb); Nn.getElement(i2, nc); for (let k = 0; k < 3; k++) nrm3[i * 3 + k] = l0 * na[k] + l1 * nb[k] + l2 * nc[k]; } } }
  // (el borde de siempre: texel de camiseta con piel al lado, o al revés, en el mismo grupo)
  const bordes = GN.map(() => []);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, g = grp[i]; if (!g || !cls[i]) continue;
    let otro = false; for (let dy = -3; dy <= 3 && !otro; dy++) for (let dx = -3; dx <= 3; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (grp[j] === g && cls[j] && cls[j] !== cls[i]) { otro = true; break; } }
    if (otro) bordes[g - 1].push([pos3[i * 3], pos3[i * 3 + 1], pos3[i * 3 + 2]]); }
  const suma = (c) => { const I = new Int32Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let f = 0; for (let x = 0; x < W; x++) { f += cls[y * W + x] === c ? 1 : 0; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + f; } } return I; };
  const IS = suma(1), IK = suma(2), rr0 = Math.max(3, Math.round(7 * W / 2048)), caja = (I, x, y) => { const x0 = Math.max(0, x - rr0), y0 = Math.max(0, y - rr0), x1 = Math.min(W, x + rr0 + 1), y1 = Math.min(H, y + rr0 + 1); return I[y1 * (W + 1) + x1] - I[y0 * (W + 1) + x1] - I[y1 * (W + 1) + x0] + I[y0 * (W + 1) + x0]; };
  const junto = (x, y) => caja(IS, x, y) > 0 && caja(IK, x, y) > 0;
  let total = 0;
  for (let k = 0; k < GN.length; k++) {
    let P = bordes[k]; if (P.length < 20) { console.log(GN[k], 'sin borde'); continue; }
    let pl = plano(P); for (let it = 0; it < 2; it++) { const dd = P.map(q => Math.abs((q[0] - pl.c[0]) * pl.n[0] + (q[1] - pl.c[1]) * pl.n[1] + (q[2] - pl.c[2]) * pl.n[2])), md = [...dd].sort((a, b) => a - b)[dd.length >> 1]; P = P.filter((q, j) => dd[j] <= Math.max(md * 2.5, 0.004)); pl = plano(P); }
    let dist = (i) => (pos3[i * 3] - pl.c[0]) * pl.n[0] + (pos3[i * 3 + 1] - pl.c[1]) * pl.n[1] + (pos3[i * 3 + 2] - pl.c[2]) * pl.n[2];
    if (GN[k] === 'cuello') {   // (la altura del borde, según el ángulo alrededor del cuello: mínimos cuadrados con 1, cos kθ, sen kθ, k ≤ 3)
      const cx = pl.c[0], cz = pl.c[2], fb = (th) => [1, Math.cos(th), Math.sin(th), Math.cos(2 * th), Math.sin(2 * th), Math.cos(3 * th), Math.sin(3 * th)], M = 7;
      const AtA = Array.from({ length: M }, () => new Float64Array(M)), Atb = new Float64Array(M);
      for (const q of bordes[k]) { const f = fb(Math.atan2(q[2] - cz, q[0] - cx)); for (let i = 0; i < M; i++) { Atb[i] += f[i] * q[1]; for (let j = 0; j < M; j++) AtA[i][j] += f[i] * f[j]; } }
      for (let i = 0; i < M; i++) AtA[i][i] += 1e-6;
      const w = Array.from(Atb); const Mx = AtA.map(r => Array.from(r));   // (Gauss)
      for (let c = 0; c < M; c++) { let pv = c; for (let r = c + 1; r < M; r++) if (Math.abs(Mx[r][c]) > Math.abs(Mx[pv][c])) pv = r; [Mx[c], Mx[pv]] = [Mx[pv], Mx[c]]; [w[c], w[pv]] = [w[pv], w[c]];
        for (let r = 0; r < M; r++) if (r !== c) { const fct = Mx[r][c] / Mx[c][c]; for (let j = c; j < M; j++) Mx[r][j] -= fct * Mx[c][j]; w[r] -= fct * w[c]; } }
      const coef = w.map((v, i) => v / Mx[i][i]), yb = (th) => fb(th).reduce((a, f, i) => a + f * coef[i], 0);
      dist = (i) => pos3[i * 3 + 1] - yb(Math.atan2(pos3[i * 3 + 2] - cz, pos3[i * 3] - cx));
      console.log('cuello: altura del borde de', Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map(j => yb(j * Math.PI / 4))).toFixed(3), 'a', Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map(j => yb(j * Math.PI / 4))).toFixed(3));
    }
    const lejos = (i) => Math.hypot(pos3[i * 3] - pl.c[0], pos3[i * 3 + 1] - pl.c[1], pos3[i * 3 + 2] - pl.c[2]) > CERCA;
    // (de qué lado queda la piel: el de la mayoría de la piel cerca del plano)
    let sp = 0; for (let i = 0; i < N; i++) if (grp[i] === k + 1 && cls[i] === 2 && !lejos(i)) { const s = dist(i); if (Math.abs(s) < 0.05) sp += Math.sign(s); }
    const ladoPiel = sp >= 0 ? 1 : -1;
    const med = { 1: [0, 0, 0, 0], 2: [0, 0, 0, 0] }; for (let i = 0; i < N; i++) if (grp[i] === k + 1 && cls[i] && !lejos(i)) { const M = med[cls[i]]; M[0] += orig[i * 4]; M[1] += orig[i * 4 + 1]; M[2] += orig[i * 4 + 2]; M[3]++; }
    const media = (x, y, c) => { let rr = 0, gg = 0, bb = 0, n = 0; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (grp[j] !== k + 1 || cls[j] !== c) continue;
      const s = dist(j); if (Math.sign(s) !== (c === 2 ? ladoPiel : -ladoPiel) || Math.abs(s) < D) continue; rr += orig[j * 4]; gg += orig[j * 4 + 1]; bb += orig[j * 4 + 2]; n++; }
      if (n >= 3) return [rr / n, gg / n, bb / n]; const M = med[c]; return M[3] ? [M[0] / M[3], M[1] / M[3], M[2] / M[3]] : null; };
    let n = 0;
    if (GN[k] !== 'cuello') for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (grp[i] !== k + 1 || lejos(i) || !junto(x, y)) continue; const s = dist(i); if (Math.abs(s) >= D) continue;
      // (solo a 2 píxeles de lo que ya era de ese lado: endereza los dientes del borde sin crear islas —por detrás, junto a la
      // axila, el borde no es plano y el plano pintaba una astilla de piel dentro de la tela—)
      let c = Math.sign(s) === ladoPiel ? 2 : 1; const cerca2 = (cc) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && cls[Y * W + X] === cc) return true; } return false; };
      const axila = Math.abs(pos3[i * 3]) < Math.abs(pl.c[0]);   // (la mitad del brazo que da al tronco: ahí el borde no es plano)
      if (axila && cls[i] !== c && !cerca2(c)) { if (cls[i]) continue; c = 3 - c; if (!cerca2(c)) continue; }
      const col = media(x, y, c); if (!col) continue; data[i * 4] = col[0]; data[i * 4 + 1] = col[1]; data[i * 4 + 2] = col[2]; n++; }
    // (en el cuello, además, la cara de dentro, blanca en la textura de Meshy, asomaba por encima del borde: del color de la
    // camiseta, algo más oscuro, como el revés de la tela)
    // (en las mangas, la cara de dentro, blanca en la textura, asomaba por detrás del borde como motas blancas: del color de
    // la tela, algo más oscuro; solo junto al corte y del lado de la tela)
    if (GN[k] !== 'cuello') { const M1 = med[1], base = M1[3] ? [M1[0] / M1[3], M1[1] / M1[3], M1[2] / M1[3]] : null;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (grp[i] !== k + 1 || lejos(i)) continue; const sd = dist(i);
        if (Math.sign(sd) === ladoPiel && Math.abs(sd) > 0.004) continue; if (Math.abs(sd) > 0.03) continue;
        const [h, s2, v] = hsv(orig[i * 4] / 255, orig[i * 4 + 1] / 255, orig[i * 4 + 2] / 255); if (!(v > 0.62 && s2 < 0.22)) continue;
        const col = media(x, y, 1) || base; if (!col) continue; data[i * 4] = col[0] * 0.85; data[i * 4 + 1] = col[1] * 0.85; data[i * 4 + 2] = col[2] * 0.85; n++; } }
    // (en el cuello, el canto de arriba de la camiseta —la superficie que mira hacia arriba entre el cuello y la tela, pintada
    // con la mezcla de piel y tela—, con la luz de arriba, era la raya clara: del color de la tela de al lado. Y la cara de
    // dentro, blanca en la textura de Meshy, igual, algo más oscura. El corte queda donde el cuello se junta con la camiseta)
    if (GN[k] === 'cuello') { const M1 = med[1], base = M1[3] ? [M1[0] / M1[3], M1[1] / M1[3], M1[2] / M1[3]] : null;
      const tela = (x, y) => { let rr = 0, gg = 0, bb = 0, c = 0; for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (grp[j] !== k + 1 || cls[j] !== 1) continue; rr += orig[j * 4]; gg += orig[j * 4 + 1]; bb += orig[j * 4 + 2]; c++; } return c >= 3 ? [rr / c, gg / c, bb / c] : base; };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (grp[i] !== k + 1 || lejos(i) || cls[i] === 1) continue;
        const sd = dist(i); if (sd > 0.012 || sd < -0.03) continue;
        const [h, s2, v] = hsv(orig[i * 4] / 255, orig[i * 4 + 1] / 255, orig[i * 4 + 2] / 255);
        // (el corte, por la curva lisa del borde: por debajo, tela —el canto y lo que asome—; por encima, piel, y lo claro de
        // la mezcla, del color de la piel de al lado)
        if (sd < 0.002) { const col = tela(x, y); if (!col) continue; const o = v > 0.66 && s2 < 0.2 && nrm3[i * 3 + 1] < 0.25 ? 0.85 : 1; data[i * 4] = col[0] * o; data[i * 4 + 1] = col[1] * o; data[i * 4 + 2] = col[2] * o; n++; }
        else if (cls[i] !== 2 && sd < 0.01) { const col = media(x, y, 2); if (!col) continue; data[i * 4] = col[0]; data[i * 4 + 1] = col[1]; data[i * 4 + 2] = col[2]; n++; } } }
    total += n; console.log(tex.getName(), GN[k], 'borde', P.length, 'puntos; plano normal', pl.n.map(v => v.toFixed(2)).join(','), 'centro', pl.c.map(v => v.toFixed(3)).join(','), '·', n, 'texels');
  }
  if (total) tex.setImage(new Uint8Array(await sharp(data, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 92 }).toBuffer())).setMimeType('image/webp');
}
if (SAL !== '-') { await io.write(SAL, doc); console.log(SAL); }
