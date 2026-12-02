// La espalda del pelotari, con músculo: dorsales en V, omóplatos y lumbares a los lados de la columna (el autor, 2 dic 2026:
// «que la parte de atrás sea dorsal, sea músculo, añade músculo si necesitas»). Solo la camiseta (material «cuerpo»), solo por
// detrás y solo hacia fuera (así no asoma nada de lo de debajo); luego sus normales, que dan la luz.
// Medidas del modelo: de -1 a 1 de alto, 1 = 86 cm (1 cm ≈ 0,0116). Uso: node tools/tmp/espalda-musculo.mjs entrada.glb salida.glb [fuerza=1]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
const [,, ENT, SAL, F = '1'] = process.argv, K = +F;
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(ENT), R = doc.getRoot();
const prim = R.listMeshes()[0].listPrimitives().find(p => p.getMaterial()?.getName() === 'cuerpo');
const pos = prim.getAttribute('POSITION'), nor = prim.getAttribute('NORMAL'), ia = prim.getIndices().getArray();
const key = (q) => q.map(v => Math.round(v * 4000)).join(','), id = new Map(), V = [], g = new Int32Array(pos.getCount());
for (let i = 0; i < g.length; i++) { const q = pos.getElement(i, []), k = key(q); let x = id.get(k); if (x == null) { x = V.length; id.set(k, x); V.push({ p: q.slice(), refs: [] }); } V[x].refs.push(i); g[i] = x; }
const tris = []; for (let t = 0; t < ia.length; t += 3) { const a = g[ia[t]], b = g[ia[t + 1]], c = g[ia[t + 2]]; if (a !== b && b !== c && a !== c) tris.push([a, b, c]); }
const normales = () => { const N = V.map(() => [0, 0, 0]); for (const [a, b, c] of tris) { const A = V[a].p, B = V[b].p, C = V[c].p, u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const v of [a, b, c]) for (let k = 0; k < 3; k++) N[v][k] += n[k]; } return N.map(n => { const l = Math.hypot(...n) || 1; return n.map(x => x / l); }); };
// (el sentido de las caras: que la normal calculada mire como la que traía el modelo)
let N0 = normales(); { let s = 0; for (let i = 0; i < V.length; i += 7) { const r = V[i].refs[0], m = nor.getElement(r, []); s += m[0] * N0[i][0] + m[1] * N0[i][1] + m[2] * N0[i][2]; } if (s < 0) N0 = N0.map(n => n.map(x => -x)); }
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const segm = (x, y, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, t = Math.min(1, Math.max(0, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - x0 - t * dx, y - y0 - t * dy); };
const gau = (d, s) => Math.exp(-d * d / (2 * s * s));
const tocadosR = new Set();
// (los músculos: [desde, hasta, anchura, altura]; en x, cada lado: el de su izquierda, +x, y en espejo)
const MUSC = [
  ['dorsal', [0.165, 0.43], [0.075, 0.17], 0.038, 0.0070],     // (de la axila a la cintura, por fuera: la V)
  ['omoplato', [0.085, 0.47], [0.095, 0.44], 0.030, 0.0040],   // (el relieve del omóplato)
  ['lumbar', [0.032, 0.11], [0.034, 0.36], 0.014, 0.0035],     // (a los lados de la columna: el surco del centro sale solo)
  ['redondo', [0.15, 0.47], [0.175, 0.45], 0.022, 0.0035],     // (detrás de la axila, donde el dorsal se junta con el brazo)
];
const despl = (p) => { const x = Math.abs(p[0]), y = p[1]; let d = 0; for (const [, a, b, s, h] of MUSC) d += h * gau(segm(x, y, a[0], a[1], b[0], b[1]), s); return d; };
const N = N0; let mov = 0, maxd = 0; const tocados = new Set();
for (let i = 0; i < V.length; i++) { const p = V[i].p, n = N[i]; if (p[2] > 0.02) continue;
  const w = ss(0.1, -0.4, n[2]) * ss(0.08, 0.14, p[1]) * (1 - ss(0.52, 0.58, p[1])) * (1 - ss(0.16, 0.205, Math.abs(p[0]))); if (w <= 0) continue;
  const d = despl(p) * w * K; if (d < 1e-5) continue; for (let k = 0; k < 3; k++) p[k] += n[k] * d; mov++; maxd = Math.max(maxd, d); tocados.add(i); }
// (las normales nuevas, en lo movido y un anillo más)
const vec = V.map(() => new Set()); for (const [a, b, c] of tris) { vec[a].add(b).add(c); vec[b].add(a).add(c); vec[c].add(a).add(b); }
for (const i of tocadosR) tocados.add(i);
const zona = new Set(tocados); for (const i of tocados) for (const j of vec[i]) zona.add(j);
let N1 = normales(); { let s = 0; for (let i = 0; i < V.length; i += 7) s += N1[i][0] * N0[i][0] + N1[i][1] * N0[i][1] + N1[i][2] * N0[i][2]; if (s < 0) N1 = N1.map(n => n.map(x => -x)); }
// (la línea antigua: a la altura de las axilas, la camiseta nueva y el tronco de antes se solapan —hasta 1 cm por los lados— y
// la luz marcaba el escalón. Sin mover nada: en esa franja, la orientación de la superficie de fuera —la que da la luz— se
// alisa con la de sus vecinas de fuera, gaussiana de 1,6 cm; la de dentro no se ve y no se toca)
{ const banda = (p) => p[2] < -0.03 && Math.abs(p[0]) < 0.21 && p[1] > 0.29 && p[1] < 0.5, cel = 0.006, mn = new Map(), ck = (x, y) => `${Math.floor(x / cel)},${Math.floor(y / cel)}`;
  for (let i = 0; i < V.length; i++) { const p = V[i].p; if (!banda(p)) continue; const k = ck(p[0], p[1]); if (!mn.has(k) || p[2] < mn.get(k)) mn.set(k, p[2]); }
  const fuera = []; for (let i = 0; i < V.length; i++) { const p = V[i].p; if (!banda(p) || N1[i][2] > -0.15) continue; let m = Infinity; const cx = Math.floor(p[0] / cel), cy = Math.floor(p[1] / cel); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const v = mn.get(`${cx + dx},${cy + dy}`); if (v != null && v < m) m = v; } if (p[2] <= m + 0.003) fuera.push(i); }
  const C2 = 0.02, rj = new Map(), k2 = (x, y) => `${Math.floor(x / C2)},${Math.floor(y / C2)}`; for (const i of fuera) { const k = k2(V[i].p[0], V[i].p[1]); let l = rj.get(k); if (!l) rj.set(k, l = []); l.push(i); }
  const sg = 0.014, nuevas = new Map(), ss2 = ss;
  // (se alisan todas las de la franja que miran atrás —también el fondo del pliegue, que no es de la capa de fuera—, con la
  // media de las de fuera de alrededor)
  const todas = []; for (let i = 0; i < V.length; i++) if (banda(V[i].p) && N1[i][2] < -0.15) todas.push(i);
  for (const i of todas) { const p = V[i].p, cx = Math.floor(p[0] / C2), cy = Math.floor(p[1] / C2), a = [0, 0, 0]; let sw = 0;
    for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) for (const j of rj.get(`${cx + dx},${cy + dy}`) || []) { const q = V[j].p, d2 = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; if (d2 > 9 * sg * sg) continue; const w = Math.exp(-d2 / (2 * sg * sg)); sw += w; for (let k = 0; k < 3; k++) a[k] += w * N1[j][k]; }
    const t = Math.min(ss2(0.29, 0.33, p[1]), 1 - ss2(0.46, 0.5, p[1]), 1 - ss2(0.17, 0.21, Math.abs(p[0])));
    const n = N1[i].map((x, k) => x * (1 - t) + a[k] / sw * t), l = Math.hypot(...n) || 1; nuevas.set(i, n.map(x => x / l)); }
  for (const [i, n] of nuevas) { N1[i] = n; zona.add(i); }
  console.log(`línea: ${fuera.length} vértices de fuera en la franja, ${nuevas.size} con la luz alisada`); }
for (const i of zona) for (const r of V[i].refs) { if (tocados.has(i)) pos.setElement(r, V[i].p); const m = nor.getElement(r, []), n = N1[i];
  // (la normal de cada copia del vértice: si traía una propia —una arista viva—, se gira lo mismo que la media)
  const d0 = N0[i]; const q = [m[0] + (n[0] - d0[0]), m[1] + (n[1] - d0[1]), m[2] + (n[2] - d0[2])], l = Math.hypot(...q) || 1; nor.setElement(r, q.map(x => x / l)); }
await io.write(SAL, doc);
console.log(SAL, `${mov} vértices movidos, hasta ${(maxd / 0.0116 * 10).toFixed(1)} mm`);
