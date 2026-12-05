// LA ESPALDA Y LAS AXILAS DEL PELOTARI NUEVO, REHECHAS (5 dic 2026). El autor: «tanto la espalda como los hombros tienen que
// quedar perfectos… compara un cuerpo de un ser humano actual, normal, con la musculatura, la camiseta y todo»; «las costillas
// por detrás hay una musculatura también»; «al ser deportistas, están medianamente musculados»; y de lo de antes: «todo
// petachos y apaños… la camiseta se puede arrugar con los movimientos, pero algo lógico».
// Lo que tenía el modelo (medido): el cuerpo de MakeHuman se pegó a la superficie de la estatua de Meshy, que llevaba la
// camiseta del Baiko con su franja por encima de la espalda; esa franja quedó grabada como un escalón que da la vuelta al
// tronco a la altura de las axilas, con la tela doblada debajo, y un pliegue en uve del cuello a las axilas; de los omóplatos
// para arriba la espalda era una tabla (el mismo fondo en 17 cm de ancho); detrás de cada axila, un corte abierto de unos
// 10 cm que se abría al subir el brazo; y la unión del brazo con la espalda, arrugada.
// Aquí, en la malla en reposo del cuerpo (material «cuerpo»), sin tocar brazos, pecho, cuello ni cabeza:
//  1. cada corte se cierra con triángulos entre sus dos orillas;
//  2. la espalda (de encima de la cadera al cuello y entre las dos axilas) y una franja de 5 cm alrededor de la costura se
//     vuelven a tender como una superficie lisa que empalma sin escalón con lo de alrededor (energía de doblado mínima);
//  3. encima, la anatomía de un deportista musculado con medida, ya con la camiseta ajustada (relieves de 2 a 5 mm): el surco
//     de la columna, los lumbares, los músculos de al lado de la columna, los omóplatos, la curva de las costillas hacia los
//     costados, los dorsales en uve y el redondo mayor detrás de la axila; la séptima vértebra en la base del cuello;
//  4. la piel (los pesos de los huesos) de esa franja y de alrededor de los cortes, repartida sin saltos, y sus normales;
//  5. en la textura, el ribete claro y dentado del bajo de las mangas (texels grises entre la tela y la piel), del color del
//     lado que toca.
// Uso: node investigacion/pelotaris-nuevos/arreglos/espalda-anatomica.mjs entrada.glb salida.glb [azul|rojo]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
const [,, ENT, SAL, COLOR = 'azul'] = process.argv;
if (!ENT || !SAL) { console.log('Uso: node espalda-anatomica.mjs entrada.glb salida.glb [azul|rojo]'); process.exit(1); }
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(ENT), R = doc.getRoot();
const OPC = { franja: 0.05, anatomia: 1.4, zMax: -0.02, radioAxila: 0.16, espalda: { z: 0.0, y0: 0.10, y1: 0.60, x: 0.21 } };
// EL TRONCO DEL PELOTARI NUEVO, REHECHO A LA ALTURA DE LAS AXILAS (5 dic 2026). La camiseta rehecha y el tronco de antes se
// juntaban en un anillo a la altura de las axilas: por detrás, con un escalón y la tela doblada debajo; detrás de cada axila,
// un corte abierto de unos 10 cm; y la unión del brazo con el pecho y la espalda, arrugada. Aquí, sin tocar nada más:
//  1. cada corte se cierra con triángulos entre sus dos orillas (con la textura de una de ellas, para que no se vea otra cosa);
//  2. la franja de alrededor de la costura y de las uniones (hasta RB por la superficie) se quita y se vuelve a tender como una
//     tela: la superficie más lisa posible que empalma sin escalón ni quiebro con lo que la rodea (energía de doblado mínima,
//     con el borde y su primer anillo fijos);
//  3. la piel de esa franja, repartida igual: la que va de un lado a otro sin saltos;
//  4. sus normales, otra vez desde las caras.
// Datos y resultado en arrays sueltos (sirve en el navegador y en node): pos, nor (n×3), uv (n×2), si, sw (n×4), idx;
// cab: cabezas de los húmeros [[x,y,z],…]; brazo(j): si el hueso j es del brazo.
function rehaceTronco(D, opc = {}) {
  const RB = opc.franja ?? 0.03, ANG = Math.cos((opc.angulo ?? 20) * Math.PI / 180), ITB = opc.vueltas ?? 1500;
  const { pos, nor, uv, si, sw, idx, cab, brazo } = D, n = pos.length / 3;
  const key = (i) => `${pos[3 * i].toFixed(4)},${pos[3 * i + 1].toFixed(4)},${pos[3 * i + 2].toFixed(4)}`, nodo = new Int32Array(n), mapa = new Map(), rep = [], copias = [];
  for (let i = 0; i < n; i++) { const k = key(i); let id = mapa.get(k); if (id === undefined) { id = rep.length; mapa.set(k, id); rep.push(i); copias.push([]); } nodo[i] = id; copias[id].push(i); }
  const N = rep.length, X = new Float64Array(N * 3); for (let k = 0; k < N; k++) for (let a = 0; a < 3; a++) X[3 * k + a] = pos[3 * rep[k] + a];
  const dist = (a, b) => Math.hypot(X[3 * a] - X[3 * b], X[3 * a + 1] - X[3 * b + 1], X[3 * a + 2] - X[3 * b + 2]);
  const W = (k) => { const m = new Map(), i = rep[k]; for (let c = 0; c < 4; c++) { const w = sw[4 * i + c]; if (w > 0) m.set(si[4 * i + c], (m.get(si[4 * i + c]) || 0) + w); } return m; };
  const deBrazo = (k) => { let w = 0; for (const [j, x] of W(k)) if (brazo(j)) w += x; return w; };
  const yc = cab.reduce((s, c) => s + c[1], 0) / cab.length;
  // (aristas, con sus caras y el vértice de verdad de cada borde)
  const E = new Map(), fnorm = [], tris = [];
  const fn = (a, b, c) => { const ux = X[3 * b] - X[3 * a], uy = X[3 * b + 1] - X[3 * a + 1], uz = X[3 * b + 2] - X[3 * a + 2], vx = X[3 * c] - X[3 * a], vy = X[3 * c + 1] - X[3 * a + 1], vz = X[3 * c + 2] - X[3 * a + 2]; const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l]; };
  for (let t = 0; t < idx.length; t += 3) { const v = [idx[t], idx[t + 1], idx[t + 2]], a = nodo[v[0]], b = nodo[v[1]], c = nodo[v[2]]; if (a === b || b === c || a === c) continue; const f = fnorm.length; fnorm.push(fn(a, b, c)); tris.push([a, b, c]);
    for (const [p, q] of [[0, 1], [1, 2], [2, 0]]) { const A = nodo[v[p]], C = nodo[v[q]], k = A < C ? A * N + C : C * N + A; let e = E.get(k); if (!e) E.set(k, e = { f: [], v: [] }); e.f.push(f); e.v.push(v[p], v[q]); } }
  const vec = Array.from({ length: N }, () => new Set()); for (const k of E.keys()) { const A = Math.floor(k / N), C = k % N; vec[A].add(C); vec[C].add(A); }
  const bordeV = new Map(), borde = new Map();
  for (const [k, e] of E) { if (e.f.length !== 1) continue; const A = Math.floor(k / N), C = k % N; for (const [u, w] of [[A, C], [C, A]]) { if (!borde.has(u)) borde.set(u, []); borde.get(u).push(w); } for (const vi of e.v) bordeV.set(nodo[vi], vi); }
  // 1. los cortes junto a las axilas
  const libre = new Map(); for (const [A, vs] of borde) libre.set(A, new Set(vs)); const lazos = [];
  for (const s of borde.keys()) while (libre.get(s).size) { const ciclo = [s]; let cur = s, prev = -1;
    for (let paso = 0; paso < 100000; paso++) { const op = [...libre.get(cur)]; if (!op.length) break; let nx = op[0];
      if (op.length > 1 && prev >= 0) { let best = -9; for (const c of op) { const d0 = [X[3 * cur] - X[3 * prev], X[3 * cur + 1] - X[3 * prev + 1], X[3 * cur + 2] - X[3 * prev + 2]], d1 = [X[3 * c] - X[3 * cur], X[3 * c + 1] - X[3 * cur + 1], X[3 * c + 2] - X[3 * cur + 2]]; const d = (d0[0] * d1[0] + d0[1] * d1[1] + d0[2] * d1[2]) / ((Math.hypot(...d0) * Math.hypot(...d1)) || 1); if (d > best) { best = d; nx = c; } } }
      libre.get(cur).delete(nx); libre.get(nx).delete(cur); if (nx === s) break; ciclo.push(nx); prev = cur; cur = nx; }
    lazos.push(ciclo); }
  const nuevosV = [], nuevosT = [], cortes = [], cosidos = new Set();
  const dup = (vi, uvDe) => { const j = n + nuevosV.length; nuevosV.push({ de: vi, uvDe }); return j; };
  for (const ciclo of lazos) {
    if (ciclo.length < 8 || ciclo.length > 80) continue; const c = [0, 0, 0]; for (const k of ciclo) for (let a = 0; a < 3; a++) c[a] += X[3 * k + a] / ciclo.length;
    const h = cab.reduce((m, q) => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) < Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]) ? q : m, cab[0]); if (Math.hypot(h[0] - c[0], h[1] - c[1], h[2] - c[2]) > 0.2 || c[1] > h[1]) continue;
    let ia = 0, ib = 0, dm = 0; for (let a = 0; a < ciclo.length; a++) for (let b = a + 1; b < ciclo.length; b++) { const d = dist(ciclo[a], ciclo[b]); if (d > dm) { dm = d; ia = a; ib = b; } }
    const o1 = ciclo.slice(ia, ib + 1), o2 = ciclo.slice(ib).concat(ciclo.slice(0, ia + 1)).reverse();
    let ancho = 0; for (const k of o1) { let m = 1e9; for (const j of o2) m = Math.min(m, dist(k, j)); ancho = Math.max(ancho, m); } if (ancho > 0.02) continue;
    // (cremallera: se avanza por la orilla cuyo siguiente punto queda más cerca del actual de la otra)
    const vi1 = (k) => bordeV.get(k), d2 = new Map(), vi2 = (k, par) => { if (k === o1[0] || k === o1[o1.length - 1]) return vi1(k); if (!d2.has(k)) d2.set(k, dup(bordeV.get(k), vi1(par))); return d2.get(k); };
    let i = 0, j = 0; const L1 = o1.length, L2 = o2.length;
    while (i < L1 - 1 || j < L2 - 1) { let t; const a1 = i < L1 - 1 ? dist(o1[i + 1], o2[j]) : 1e9, a2 = j < L2 - 1 ? dist(o1[i], o2[j + 1]) : 1e9;
      if (a1 <= a2) { t = [vi1(o1[i]), vi2(o2[j], o1[i]), vi1(o1[i + 1])]; i++; } else { t = [vi1(o1[i]), vi2(o2[j], o1[i]), vi2(o2[j + 1], o1[i])]; j++; }
      if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue; nuevosT.push(t); }
    for (const k of ciclo) cosidos.add(k); cortes.push({ largo: +dm.toFixed(3), ancho: +ancho.toFixed(4), puntos: ciclo.length });
  }
  // (los triángulos nuevos cuentan como unidos)
  const nodoDe = (vi) => vi < n ? nodo[vi] : nodo[nuevosV[vi - n].de];
  for (const t of nuevosT) { const a = nodoDe(t[0]), b = nodoDe(t[1]), c = nodoDe(t[2]); vec[a].add(b).add(c); vec[b].add(a).add(c); vec[c].add(a).add(b); }
  // 2. semillas: puntos de la costura (aristas con quiebro) y de los cortes, en el tronco a la altura de las axilas
  const semillas = new Set(cosidos);
  for (const [k, e] of E) { if (e.f.length !== 2) continue; const f0 = fnorm[e.f[0]], f1 = fnorm[e.f[1]]; if (f0[0] * f1[0] + f0[1] * f1[1] + f0[2] * f1[2] > ANG) continue;
    for (const q of [Math.floor(k / N), k % N]) { const y = X[3 * q + 1]; if (y < yc - 0.22 || y > yc + 0.03 || deBrazo(q) > 0.6) continue;
      const cerca = cab.some(c => Math.hypot(c[0] - X[3 * q], c[1] - y, c[2] - X[3 * q + 2]) < (opc.radioAxila ?? 0.13) && y < c[1]); if (X[3 * q + 2] > (opc.zMax ?? -0.02) && !cerca) continue; semillas.add(q); } }
  // (la franja: hasta RB por la superficie desde una semilla —Dijkstra—; así no salta del tronco al brazo por el aire)
  const dd = new Float64Array(N).fill(Infinity), heap = []; const push = (d, k) => { heap.push([d, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  for (const k of semillas) { dd[k] = 0; push(0, k); }
  while (heap.length) { const [d, k] = pop(); if (d > dd[k] || d > RB) continue; for (const j of vec[k]) { const nd = d + dist(k, j); if (nd < dd[j] && nd <= RB) { dd[j] = nd; push(nd, j); } } }
  // (lo que va sobre todo con el brazo no entra en la franja: así la tela nueva no tiende una membrana entre el brazo y el tronco)
  const BRZ = opc.maxBrazo ?? 0.5; const libreK = new Uint8Array(N); let nb = 0; for (let k = 0; k < N; k++) if (dd[k] <= RB && (cosidos.has(k) || deBrazo(k) <= BRZ)) { libreK[k] = 1; nb++; }
  // (la espalda entera, de encima de los lumbares al cuello y entre las dos axilas, también se vuelve a tender: así se va el
  // pliegue en uve de la franja de la camiseta, que es suave pero se ve con luz rasante)
  if (opc.espalda) { const E2 = opc.espalda; for (let k = 0; k < N; k++) { const x = X[3 * k], y = X[3 * k + 1], z = X[3 * k + 2]; if (libreK[k] || deBrazo(k) > BRZ || borde.has(k)) continue;
      if (z < (E2.z ?? -0.06) && y > (E2.y0 ?? 0.26) && y < (E2.y1 ?? 0.52) && Math.abs(x) < (E2.x ?? 0.15)) { libreK[k] = 1; nb++; } } }
  // (energía de doblado: suma de |Laplaciano|² en la franja y su primer anillo; gradiente conjugado sobre mínimos cuadrados)
  const filas = new Set(); for (let k = 0; k < N; k++) if (libreK[k]) { filas.add(k); for (const j of vec[k]) filas.add(j); }
  const F = [...filas], Vf = F.map(k => [...vec[k]]), U = []; for (let k = 0; k < N; k++) if (libreK[k]) U.push(k);
  const Lap = (Y, out) => { F.forEach((k, r) => { const vs = Vf[r], m = vs.length; for (let a = 0; a < 3; a++) { let s = 0; for (const j of vs) s += Y[3 * j + a]; out[3 * r + a] = Y[3 * k + a] - s / m; } }); };
  const LapT = (R, out) => { out.fill(0); F.forEach((k, r) => { const vs = Vf[r], m = vs.length; for (let a = 0; a < 3; a++) { const x = R[3 * r + a]; out[3 * k + a] += x; for (const j of vs) out[3 * j + a] -= x / m; } }); for (let k = 0; k < N; k++) if (!libreK[k]) { out[3 * k] = out[3 * k + 1] = out[3 * k + 2] = 0; } };
  const Y = Float64Array.from(X), R = new Float64Array(F.length * 3), G = new Float64Array(N * 3), Pd = new Float64Array(N * 3), AP = new Float64Array(F.length * 3);
  Lap(Y, R); for (let i = 0; i < R.length; i++) R[i] = -R[i]; LapT(R, G); Pd.set(G); let gg = 0; for (const k of U) for (let a = 0; a < 3; a++) gg += G[3 * k + a] ** 2; const gg0 = gg;
  let it = 0; for (; it < ITB && gg > 1e-14 * gg0; it++) { Lap(Pd, AP); let ap = 0; for (let i = 0; i < AP.length; i++) ap += AP[i] ** 2; if (ap < 1e-30) break; const al = gg / ap;
    for (const k of U) for (let a = 0; a < 3; a++) Y[3 * k + a] += al * Pd[3 * k + a]; for (let i = 0; i < R.length; i++) R[i] -= al * AP[i]; LapT(R, G); let g2 = 0; for (const k of U) for (let a = 0; a < 3; a++) g2 += G[3 * k + a] ** 2; const be = g2 / gg; gg = g2;
    for (const k of U) for (let a = 0; a < 3; a++) Pd[3 * k + a] = G[3 * k + a] + be * Pd[3 * k + a]; }
  let resAna = 0;
  // 2d. LA ANATOMÍA DE LA ESPALDA (deportista musculado con medida, con camiseta ajustada encima: relieves de pocos mm). Por
  // encima de los lumbares la espalda era una tabla. Se añade, a lo largo de la normal (hacia fuera = hacia atrás):
  //  - el surco de la columna (3,5 mm, 1,6 cm de ancho), que baja hasta unirse con el de los lumbares, que ya estaba;
  //  - los músculos a los lados de la columna (2 mm, a 5,5 cm del centro);
  //  - los omóplatos: una placa de 2,5 mm a cada lado, con su ángulo inferior hacia dentro y abajo;
  //  - la curva de las costillas hacia los costados (de los 8 cm del centro hacia fuera, hasta 6 mm hacia delante);
  //  - los dorsales: el volumen en uve bajo la axila (3 mm), y el redondo mayor, el rollo detrás de la axila (3 mm).
  const ANA = opc.anatomia ?? 0;
  if (ANA > 0) { const CM = 0.01111, MM = CM / 10, g = (d, sg) => Math.exp(-(d * d) / (2 * sg * sg)), sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
    const xc = opc.xColumna ?? 0.003, Ycu = opc.yCuello ?? 0.55;
    // (normales de la superficie tal como va, por las caras)
    const nn = new Float64Array(N * 3); for (const [a, b, c] of tris) { const ux = Y[3 * b] - Y[3 * a], uy = Y[3 * b + 1] - Y[3 * a + 1], uz = Y[3 * b + 2] - Y[3 * a + 2], vx = Y[3 * c] - Y[3 * a], vy = Y[3 * c + 1] - Y[3 * a + 1], vz = Y[3 * c + 2] - Y[3 * a + 2]; const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx; for (const k of [a, b, c]) { nn[3 * k] += fx; nn[3 * k + 1] += fy; nn[3 * k + 2] += fz; } }
    let tocados = 0;
    for (let k = 0; k < N; k++) { const x = Y[3 * k] - xc, y = Y[3 * k + 1], z = Y[3 * k + 2], ax = Math.abs(x), br = deBrazo(k); if (z > 0.0 || br > 0.6) continue;
      let nx = nn[3 * k], ny = nn[3 * k + 1], nz = nn[3 * k + 2]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const i0 = rep[k]; if (nx * nor[3 * i0] + ny * nor[3 * i0 + 1] + nz * nor[3 * i0 + 2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
      if (nz > -0.2) continue;   // (solo lo que mira hacia atrás)
      const arriba = sm(0.27, 0.33, y) * (1 - sm(Ycu - 0.05, Ycu, y));   // (de encima de los lumbares al cuello)
      let d = 0;
      // (surco de la columna: hondo en los lumbares, suave arriba, y nada en la base del cuello —ahí sobresale la séptima vértebra—)
      const surco = 3.0 + 2.5 * (1 - sm(0.22, 0.32, y));
      d -= surco * MM * g(ax, 1.5 * CM) * sm(0.06, 0.12, y) * (1 - sm(0.47, 0.52, y));
      d += 1.5 * MM * g(ax, 1.4 * CM) * g(y - 0.545, 0.012);
      // (los lumbares: dos columnas a los lados del surco, de la cadera a media espalda)
      d += 3.5 * MM * g(ax - 3.4 * CM, 1.7 * CM) * sm(0.06, 0.12, y) * (1 - sm(0.26, 0.36, y));
      d += 2.0 * MM * g(ax - 5.5 * CM, 2.5 * CM) * arriba;
      { const cx0 = 10.5 * CM, cy0 = 0.445, ang = 0.35, dx = ax - cx0, dy = y - cy0, u = (dx * Math.cos(ang) - dy * Math.sin(ang)) / (4.6 * CM), v = (dx * Math.sin(ang) + dy * Math.cos(ang)) / (7.2 * CM), r = Math.hypot(u, v); d += 2.5 * MM * (1 - sm(0.7, 1.3, r)); }
      d -= 6.0 * MM * sm(8 * CM, 17 * CM, ax) * sm(0.30, 0.38, y) * (1 - sm(Ycu - 0.06, Ycu, y));
      { const t = Math.min(1, Math.max(0, (0.40 - y) / 0.16)), lx = (15.5 - 4.5 * t) * CM; d += 3.0 * MM * g(ax - lx, 2.8 * CM) * sm(0.18, 0.28, y) * (1 - sm(0.37, 0.43, y)); }
      d += 2.0 * MM * g(ax - 16 * CM, 2.4 * CM) * g(y - 0.395, 0.03);
      d *= ANA * (1 - sm(0.3, 0.6, br)); if (Math.abs(d) < 1e-6) continue;
      Y[3 * k] += nx * d; Y[3 * k + 1] += ny * d; Y[3 * k + 2] += nz * d; tocados++; if (!libreK[k]) { libreK[k] = 2; U.push(k); } }
    resAna = tocados; }
  // 3. la piel de la franja: la media de sus vecinos, hasta que no cambia (lo de fuera, fijo)
  let Wk = Array.from({ length: N }, (_, k) => W(k));
  // (y alrededor de los cortes cosidos, también lo del brazo hasta RW: así las dos orillas y lo de junto se mueven igual y no
  // queda un pliegue donde estaba el corte)
  const RW = opc.pielCorte ?? 0.035, dw = new Float64Array(N).fill(Infinity), hw = [];
  const pushW = (d, k) => { hw.push([d, k]); let i = hw.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (hw[p][0] <= hw[i][0]) break; [hw[p], hw[i]] = [hw[i], hw[p]]; i = p; } };
  const popW = () => { const top = hw[0], last = hw.pop(); if (hw.length) { hw[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < hw.length && hw[l][0] < hw[m][0]) m = l; if (r < hw.length && hw[r][0] < hw[m][0]) m = r; if (m === i) break; [hw[m], hw[i]] = [hw[i], hw[m]]; i = m; } } return top; };
  for (const k of cosidos) { dw[k] = 0; pushW(0, k); } while (hw.length) { const [d, k] = popW(); if (d > dw[k] || d > RW) continue; for (const j of vec[k]) { const nd = d + dist(k, j); if (nd < dw[j] && nd <= RW) { dw[j] = nd; pushW(nd, j); } } }
  for (let k = 0; k < N; k++) if (dw[k] <= RW && !libreK[k]) { libreK[k] = 3; U.push(k); }
  const Uw = U.filter(k => libreK[k] === 1 || libreK[k] === 3);
  for (let v = 0; v < 300; v++) { const nw = Uw.map(k => { const m = new Map(), vs = vec[k]; for (const j of vs) for (const [b, x] of Wk[j]) m.set(b, (m.get(b) || 0) + x / vs.size); return m; }); Uw.forEach((k, q) => { Wk[k] = nw[q]; }); }
  // (salida)
  const n2 = n + nuevosV.length, P2 = new Float32Array(n2 * 3), N2 = new Float32Array(n2 * 3), UV2 = new Float32Array(n2 * 2), SI2 = new Uint16Array(n2 * 4), SW2 = new Float32Array(n2 * 4);
  P2.set(pos); N2.set(nor); UV2.set(uv); SI2.set(si); SW2.set(sw);
  nuevosV.forEach((d, q) => { const j = n + q; for (let a = 0; a < 3; a++) { P2[3 * j + a] = pos[3 * d.de + a]; N2[3 * j + a] = nor[3 * d.de + a]; } UV2[2 * j] = uv[2 * d.uvDe]; UV2[2 * j + 1] = uv[2 * d.uvDe + 1]; for (let c = 0; c < 4; c++) { SI2[4 * j + c] = si[4 * d.de + c]; SW2[4 * j + c] = sw[4 * d.de + c]; } });
  const nod2 = (vi) => nodoDe(vi), todas = Array.from({ length: n2 }, (_, vi) => vi);
  const transf = new Map();
  for (const vi of todas) { const k = nod2(vi); if (!libreK[k] && !transf.has(k)) continue; for (let a = 0; a < 3; a++) P2[3 * vi + a] = Y[3 * k + a]; if (libreK[k] !== 1 && libreK[k] !== 3) continue;
    const top = [...Wk[k]].filter(e => e[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4), tot = top.reduce((s, e) => s + e[1], 0) || 1; for (let c = 0; c < 4; c++) { const e = top[c]; SI2[4 * vi + c] = e ? e[0] : 0; SW2[4 * vi + c] = e ? e[1] / tot : 0; } }
  // (los triángulos nuevos, mirando hacia fuera como sus vecinos)
  for (const t of nuevosT) { const [a, b, c] = t.map(v => [P2[3 * v], P2[3 * v + 1], P2[3 * v + 2]]); const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], fnn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    let s = 0; for (const v of t) s += fnn[0] * N2[3 * v] + fnn[1] * N2[3 * v + 1] + fnn[2] * N2[3 * v + 2]; if (s < 0) { const x = t[1]; t[1] = t[2]; t[2] = x; } }
  const I2 = new Uint32Array(idx.length + nuevosT.length * 3); I2.set(idx); nuevosT.forEach((t, q) => I2.set(t, idx.length + 3 * q));
  // 4. normales de la franja y su anillo, por las caras (iguales en todas las copias de cada punto)
  const toca = new Uint8Array(N); for (const k of [...U, ...transf.keys()]) { toca[k] = 1; for (const j of vec[k]) toca[j] = 1; }
  const acc = new Float64Array(N * 3); for (let t = 0; t < I2.length; t += 3) { const v = [I2[t], I2[t + 1], I2[t + 2]], ks = v.map(nod2); if (!ks.some(k => toca[k])) continue;
    const a = v[0], b = v[1], c = v[2], u = [P2[3 * b] - P2[3 * a], P2[3 * b + 1] - P2[3 * a + 1], P2[3 * b + 2] - P2[3 * a + 2]], w = [P2[3 * c] - P2[3 * a], P2[3 * c + 1] - P2[3 * a + 1], P2[3 * c + 2] - P2[3 * a + 2]], fnn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    for (const k of ks) for (let q = 0; q < 3; q++) acc[3 * k + q] += fnn[q]; }
  for (const vi of todas) { const k = nod2(vi); if (!toca[k]) continue; const l = Math.hypot(acc[3 * k], acc[3 * k + 1], acc[3 * k + 2]); if (!l) continue; for (let q = 0; q < 3; q++) N2[3 * vi + q] = acc[3 * k + q] / l; }
  return { pos: P2, nor: N2, uv: UV2, si: SI2, sw: SW2, idx: I2, resumen: { anatomia: resAna, cortes, semillas: semillas.size, franja: nb, vueltas: it, nuevosVertices: nuevosV.length, nuevosTriangulos: nuevosT.length } };
}

// ---- la malla del cuerpo
const nodo = R.listNodes().find(n => n.getMesh()?.getName() === 'cuerpo'), prim = nodo.getMesh().listPrimitives().find(p => p.getMaterial()?.getName() === 'cuerpo');
const skin = nodo.getSkin() || R.listSkins()[0], J = skin.listJoints(), IB = skin.getInverseBindMatrices(), nomJ = J.map(j => j.getName().replace(/^mixamorig:?/, ''));
const inv = (m) => { const a = [[m[0], m[4], m[8]], [m[1], m[5], m[9]], [m[2], m[6], m[10]]], t = [m[12], m[13], m[14]], d = a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
  const b = [[(a[1][1] * a[2][2] - a[1][2] * a[2][1]) / d, (a[0][2] * a[2][1] - a[0][1] * a[2][2]) / d, (a[0][1] * a[1][2] - a[0][2] * a[1][1]) / d], [(a[1][2] * a[2][0] - a[1][0] * a[2][2]) / d, (a[0][0] * a[2][2] - a[0][2] * a[2][0]) / d, (a[0][2] * a[1][0] - a[0][0] * a[1][2]) / d], [(a[1][0] * a[2][1] - a[1][1] * a[2][0]) / d, (a[0][1] * a[2][0] - a[0][0] * a[2][1]) / d, (a[0][0] * a[1][1] - a[0][1] * a[1][0]) / d]];
  return [0, 1, 2].map(i => -(b[i][0] * t[0] + b[i][1] * t[1] + b[i][2] * t[2])); };
const cab = ['LeftArm', 'RightArm'].map(nm => inv(IB.getElement(nomJ.indexOf(nm), [])));
const brazo = (j) => /(Arm|ArmTwist|ForeArm|Hand|Deltoid)/.test(nomJ[j] || '');
const A = (nm) => prim.getAttribute(nm), n = A('POSITION').getCount(), lee = (acc, k) => { const o = new Float32Array(n * k), e = []; for (let i = 0; i < n; i++) { acc.getElement(i, e); for (let c = 0; c < k; c++) o[i * k + c] = e[c]; } return o; };
const pos = lee(A('POSITION'), 3), nor = lee(A('NORMAL'), 3), uv = lee(A('TEXCOORD_0'), 2), si = lee(A('JOINTS_0'), 4), sw = lee(A('WEIGHTS_0'), 4);
const idx = Uint32Array.from(prim.getIndices().getArray());
const Rr = rehaceTronco({ pos, nor, uv, si, sw, idx, cab, brazo }, OPC);
console.log(ENT.split('/').pop(), JSON.stringify(Rr.resumen));
// (de vuelta al GLB: los atributos con los puntos nuevos al final; los pesos, en bytes que suman 255 si eran bytes)
const n2 = Rr.pos.length / 3, tipoJ = A('JOINTS_0').getArray().constructor, tipoW = A('WEIGHTS_0').getArray().constructor;
// (con el mismo tipo que traían: el modelo va cuantizado —posiciones y normales en enteros de 16 bits, coordenadas de textura en
// enteros sin signo—, así pesa lo mismo)
const pon = (acc, v) => { const T = acc.getArray().constructor; if (T === Float32Array || !acc.getNormalized()) { acc.setArray(T === Float32Array ? v : T.from(v, Math.round)); return; }
  const M = { Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }[T.name], lo = T.name.startsWith('Int') ? -M : 0, o = new T(v.length); for (let i = 0; i < v.length; i++) o[i] = Math.max(lo, Math.min(M, Math.round(v[i] * M))); acc.setArray(o); };
pon(A('POSITION'), Rr.pos); pon(A('NORMAL'), Rr.nor); pon(A('TEXCOORD_0'), Rr.uv); A('JOINTS_0').setArray(tipoJ.from(Rr.si));
if (tipoW === Float32Array) A('WEIGHTS_0').setArray(Rr.sw);
else { const M = tipoW === Uint8Array ? 255 : 65535, w = new tipoW(n2 * 4); for (let i = 0; i < n2; i++) { const f = [0, 1, 2, 3].map(c => Rr.sw[4 * i + c] * M), r = f.map(Math.floor); let falta = M - r.reduce((a, b) => a + b, 0); const orden = [0, 1, 2, 3].sort((a, b) => (f[b] - r[b]) - (f[a] - r[a])); for (const c of orden) { if (falta <= 0) break; r[c]++; falta--; } for (let c = 0; c < 4; c++) w[4 * i + c] = r[c]; } A('WEIGHTS_0').setArray(w); }
for (const nm of prim.listSemantics()) if (!['POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0'].includes(nm)) console.log('  ojo: atributo sin tratar', nm);
prim.getIndices().setArray(n2 > 65535 ? Rr.idx : Uint16Array.from(Rr.idx));

// ---- la textura: el ribete claro del bajo de las mangas
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d > 1e-6) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; } return [h, mx ? d / mx : 0, mx]; };
const camiseta = COLOR === 'rojo' ? (h, s, v) => (h > 340 || h < 10) && s > 0.55 && v > 0.3 : (h, s, v) => h > 195 && h < 250 && s > 0.5 && v > 0.15;
const piel = (h, s, v) => h > 8 && h < 40 && s > 0.3 && s < 0.65 && v > 0.55;
{ const tex = prim.getMaterial().getBaseColorTexture(); const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, cls = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) { const [h, s, v] = hsv(data[4 * i] / 255, data[4 * i + 1] / 255, data[4 * i + 2] / 255); cls[i] = camiseta(h, s, v) ? 1 : piel(h, s, v) ? 2 : 0; }
  const r0 = Math.max(2, Math.round(3 * W / 2048)), r1 = r0 + 2, orig = Buffer.from(data); let cambiados = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (cls[i]) continue; let tela = 0, carne = 0;
    for (let dy = -r0; dy <= r0; dy++) for (let dx = -r0; dx <= r0; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const c = cls[Y * W + X]; if (c === 1) tela++; else if (c === 2) carne++; }
    if (!tela || !carne) continue;   // (solo entre la tela y la piel: el blanco del pantalón junto a la camiseta no se toca)
    const c = tela >= carne ? 1 : 2; let rr = 0, gg = 0, bb = 0, k = 0;
    for (let dy = -r1; dy <= r1; dy++) for (let dx = -r1; dx <= r1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (cls[j] !== c) continue; rr += orig[4 * j]; gg += orig[4 * j + 1]; bb += orig[4 * j + 2]; k++; }
    if (!k) continue; data[4 * i] = rr / k; data[4 * i + 1] = gg / k; data[4 * i + 2] = bb / k; cambiados++; }
  // (y lo blanco del bajo de la manga —la cara de dentro del dobladillo, que asoma como un fleco—: los texels claros y sin color
  // de los triángulos de la manga junto al bajo, del color de lo que tienen alrededor —tela o piel—, o de tela algo más oscura)
  { const P2 = Rr.pos, U2 = Rr.uv, I2 = Rr.idx, clara = (i) => { const [h, s2, v] = hsv(data[4 * i] / 255, data[4 * i + 1] / 255, data[4 * i + 2] / 255); return v > 0.6 && s2 < (COLOR === 'rojo' ? 0.4 : 0.25); };
    const marca = new Uint8Array(W * H);
    for (let t = 0; t < I2.length; t += 3) { const a = I2[t], b = I2[t + 1], c = I2[t + 2], cx = (P2[3 * a] + P2[3 * b] + P2[3 * c]) / 3, cy = (P2[3 * a + 1] + P2[3 * b + 1] + P2[3 * c + 1]) / 3; if (Math.abs(cx) < 0.18 || cy < 0.28 || cy > 0.48) continue;
      const px = [U2[2 * a] * W, U2[2 * b] * W, U2[2 * c] * W], py = [U2[2 * a + 1] * H, U2[2 * b + 1] * H, U2[2 * c + 1] * H], d = (px[1] - px[0]) * (py[2] - py[0]) - (px[2] - px[0]) * (py[1] - py[0]); if (Math.abs(d) < 1e-9) continue;
      const x0 = Math.max(0, Math.floor(Math.min(...px)) - 1), x1 = Math.min(W - 1, Math.ceil(Math.max(...px)) + 1), y0 = Math.max(0, Math.floor(Math.min(...py)) - 1), y1 = Math.min(H - 1, Math.ceil(Math.max(...py)) + 1); if ((x1 - x0) * (y1 - y0) > 40000) continue;
      const m = -1.5 / Math.max(4, Math.sqrt(Math.abs(d)));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, l1 = ((X - px[0]) * (py[2] - py[0]) - (px[2] - px[0]) * (Y - py[0])) / d, l2 = ((px[1] - px[0]) * (Y - py[0]) - (X - px[0]) * (py[1] - py[0])) / d; if (1 - l1 - l2 < m || l1 < m || l2 < m) continue; marca[y * W + x] = 1; } }
    let blancos = 0; const base = (() => { let r = 0, g = 0, b = 0, k = 0; for (let i = 0; i < W * H; i += 7) if (cls[i] === 1) { r += orig[4 * i]; g += orig[4 * i + 1]; b += orig[4 * i + 2]; k++; } return k ? [r / k, g / k, b / k] : [20, 60, 130]; })();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!marca[i] || cls[i] || !clara(i)) continue; let tela = 0, carne = 0, rr = [0, 0, 0], kk = [0, 0, 0];
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X, c = cls[j]; if (!c) continue; if (c === 1) tela++; else carne++; }
      const c = tela >= carne ? 1 : 2; let r = 0, g = 0, b = 0, k = 0; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (cls[j] !== c) continue; r += orig[4 * j]; g += orig[4 * j + 1]; b += orig[4 * j + 2]; k++; }
      const col = k ? [r / k, g / k, b / k] : base.map(v => v * 0.85); data[4 * i] = col[0]; data[4 * i + 1] = col[1]; data[4 * i + 2] = col[2]; blancos++; }
    cambiados += blancos; console.log('  textura:', blancos, 'texels blancos del bajo de las mangas'); }
  if (cambiados) tex.setImage(new Uint8Array(await sharp(data, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 92 }).toBuffer())).setMimeType('image/webp');
  console.log('  textura:', cambiados, 'texels del ribete'); }
await io.write(SAL, doc); console.log(SAL);
