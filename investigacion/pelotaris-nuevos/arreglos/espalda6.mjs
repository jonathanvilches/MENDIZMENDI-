// La línea antigua de la espalda del pelotari nuevo, fuera (el autor, 2 dic 2026: «la espalda… debe ser lisa y musculada»; «viene
// de la línea antigua»). La camiseta rehecha acaba por detrás, a la altura de las axilas, en un borde suelto que queda un par de
// centímetros por fuera del tronco de antes, que sigue por debajo: eso era el escalón. Aquí ese borde se baja hasta quedar pegado
// al tronco (a milímetro y medio, para que no parpadee) y lo que sube desde él se va bajando cada vez menos, ocho anillos; luego
// las normales de esa zona, que dan la luz.
// Uso: node tools/tmp/espalda3.mjs <entrada.glb> <salida.glb>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
const [,, ENT, SAL] = process.argv;
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(ENT), R = doc.getRoot();
const prims = R.listNodes().find(n => n.getMesh()?.getName() === 'cuerpo').getMesh().listPrimitives();
const key = (q) => q.map(v => Math.round(v * 4000)).join(','), id = new Map(), V = [];
const G = prims.map((p, pi) => { const pos = p.getAttribute('POSITION'), g = new Int32Array(pos.getCount());
  for (let i = 0; i < g.length; i++) { const q = pos.getElement(i, []), k = key(q); let x = id.get(k); if (x == null) { x = V.length; id.set(k, x); V.push({ p: q.slice(), refs: [] }); } V[x].refs.push([pi, i]); g[i] = x; } return g; });
const ng = V.length, vec = Array.from({ length: ng }, () => new Set()), tris = [], E = new Map();
prims.forEach((p, pi) => { const ia = p.getIndices().getArray(), g = G[pi]; for (let t = 0; t < ia.length; t += 3) { const a = g[ia[t]], b = g[ia[t + 1]], c = g[ia[t + 2]]; if (a === b || b === c || a === c) continue; tris.push([a, b, c]);
  for (const [u, w] of [[a, b], [b, c], [c, a]]) { vec[u].add(w); vec[w].add(u); const k = u < w ? u * 1e7 + w : w * 1e7 + u; E.set(k, (E.get(k) || 0) + 1); } } });
const abierto = new Set(); for (const [k, c] of E) if (c === 1) { abierto.add(Math.floor(k / 1e7)); abierto.add(k % 1e7); }
// (el borde suelto: por detrás, entre la axila y media espalda)
const filo = [...abierto].filter(i => { const q = V[i].p; return q[2] < -0.03 && q[1] > 0.3 && q[1] < 0.47 && Math.abs(q[0]) < 0.3; });
// (lo que sube desde el borde, por anillos)
const anillo = new Int32Array(ng).fill(-1), K = 8; let frente = filo.slice(); filo.forEach(i => anillo[i] = 0);
const enPanel = (p) => Math.abs(p[0]) < 0.24 && p[2] < -0.03;   // (solo el panel de la espalda: nada de brazos ni axilas)
for (let r = 1; frente.length && r <= K; r++) { const nf = []; for (const i of frente) for (const j of vec[i]) if (anillo[j] < 0 && V[j].p[1] >= V[i].p[1] - 0.01 && enPanel(V[j].p)) { anillo[j] = r; nf.push(j); } frente = nf; }
// (el tronco de debajo: los vértices que no son de esa zona; en una rejilla)
const cel = 0.03, rej = new Map(), ck = (x, y, z) => `${Math.floor(x / cel)},${Math.floor(y / cel)},${Math.floor(z / cel)}`;
for (let i = 0; i < ng; i++) if (anillo[i] < 0) { const k = ck(...V[i].p); let l = rej.get(k); if (!l) rej.set(k, l = []); l.push(i); }
const cercaTronco = (p, haciaDentro) => { let m = Infinity, mj = -1; const cx = Math.floor(p[0] / cel), cy = Math.floor(p[1] / cel), cz = Math.floor(p[2] / cel);
  for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) for (const j of rej.get(`${cx + dx},${cy + dy},${cz + dz}`) || []) { const q = V[j].p; if (haciaDentro && q[2] < p[2] - 0.002) continue; const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 * 4 + (p[2] - q[2]) ** 2; if (d < m) { m = d; mj = j; } }
  return mj; };
// (para cada vértice del borde, el punto del tronco más cercano hacia dentro —la espalda mira a −z—)
const baja = new Map(), debajo = new Map(); let hueco = 0, n = 0;
for (const i of filo) { const p = V[i].p, mj = cercaTronco(p, true); if (mj < 0) continue;
  const q = V[mj].p, d = [q[0] - p[0], (q[1] - p[1]) * 0.3, q[2] - p[2]], l = Math.hypot(...d); if (l > 0.06) continue;
  const f = Math.max(0, l - 0.0016) / (l || 1); baja.set(i, d.map(x => x * f)); debajo.set(i, mj); hueco += l; n++; }
for (let r = 1; r <= K; r++) for (let i = 0; i < ng; i++) if (anillo[i] === r) { const s = [0, 0, 0]; let c = 0; for (const j of vec[i]) if (anillo[j] === r - 1 && baja.has(j)) { const b = baja.get(j); s[0] += b[0]; s[1] += b[1]; s[2] += b[2]; c++; } if (c) baja.set(i, s.map(x => x / c)); }
// (cada vez menos hacia las axilas: del todo hasta 13 cm a cada lado de la columna y nada a 19)
const lado = (p) => { const u = Math.min(1, Math.max(0, (0.21 - Math.abs(p[0])) / 0.065)); return u * u * (3 - 2 * u); };
const mov = new Set(); for (const [i, b] of baja) { const w = (anillo[i] === 0 ? 1 : Math.pow(1 - anillo[i] / (K + 1), 2)) * lado(V[i].p); if (w <= 0) continue; for (let a = 0; a < 3; a++) V[i].p[a] += b[a] * w; mov.add(i); }
// (las últimas filas de la camiseta junto al borde, alisadas entre ellas —sin el borde—: sin labio)
for (let it = 0; it < 12; it++) { const d = new Map(); for (const i of mov) { if (anillo[i] < 1 || anillo[i] > 4) continue; const s = [0, 0, 0]; let c = 0; for (const j of vec[i]) if (anillo[j] >= 0) { s[0] += V[j].p[0]; s[1] += V[j].p[1]; s[2] += V[j].p[2]; c++; } if (c) d.set(i, s.map((x, a) => (x / c - V[i].p[a]) * 0.5)); } for (const [i, x] of d) for (let a = 0; a < 3; a++) V[i].p[a] += x[a]; }
// (las normales de la zona y un anillo más, por las caras de alrededor)
const N = V.map(() => [0, 0, 0]); for (const [a, b, c] of tris) { const A = V[a].p, B = V[b].p, C = V[c].p, u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], nn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const i of [a, b, c]) { N[i][0] += nn[0]; N[i][1] += nn[1]; N[i][2] += nn[2]; } }
// (y cerca del borde, la luz del tronco de debajo: la normal, mezclada con la suya, del todo en el borde y nada al cuarto anillo)
const Nn = N.map(n => { const l = Math.hypot(...n) || 1; return n.map(x => x / l); });
for (const i of mov) { if (anillo[i] > 3) continue; const j = debajo.get(i) ?? cercaTronco(V[i].p, true); if (j == null || j < 0) continue; const t = 1 - (1 - anillo[i] / 4) * lado(V[i].p), m = Nn[i].map((x, a) => x * t + Nn[j][a] * (1 - t)), l = Math.hypot(...m) || 1; N[i] = m.map(x => x / l); }
const toca = new Set(mov); for (const i of mov) for (const j of vec[i]) toca.add(j);
for (const i of toca) { const l = Math.hypot(...N[i]) || 1, nn = N[i].map(x => x / l); for (const [pi, k] of V[i].refs) { if (mov.has(i)) prims[pi].getAttribute('POSITION').setElement(k, V[i].p); prims[pi].getAttribute('NORMAL').setElement(k, nn); } }
await io.write(SAL, doc);
console.log(SAL, `borde suelto ${filo.length} vértices (${n} pegados, separados de media ${(hueco / Math.max(1, n) * 90).toFixed(1)} cm), ${mov.size} movidos`);
