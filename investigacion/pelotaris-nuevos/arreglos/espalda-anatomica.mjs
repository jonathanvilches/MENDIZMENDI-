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
const uvCremallera = [];
const OPC = { franja: 0.05, zMax: -0.02, radioAxila: 0.16, espalda: { z: 0.0, y0: 0.10, y1: 0.60, x: 0.21 }, frente: { ang: 25, x: 0.16, y0: 0.33, y1: 0.47, radio: 0.022 }, ...JSON.parse(process.env.OPC || '{}') };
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
// (los cuatro huesos de cada punto: los cuatro que más pesan. Con «jerarquia» —en la piel de alrededor de las axilas—, el peso de
// los que sobran va al que quede más cerca en el esqueleto —el Spine1 al Spine2—, no repartido entre todos: así, donde el cuarto y
// el quinto se cruzan, el cambio es pequeño; repartido, en el costado salía una raya al subir el brazo. En el hueco de la axila,
// cosido, no: ahí hacía dos pliegues pequeños en uve al levantar los brazos)
let SALTOS = null;
function cuatro(m, jerarquia = false) { const a = [...m].filter(e => e[1] > 1e-6).sort((p, q) => q[1] - p[1]); if (a.length <= 4 || !jerarquia) return a.slice(0, 4); const r = a.slice(0, 4).map(e => [e[0], e[1]]);
  for (const [b, w] of a.slice(4)) { let best = 0, bd = 1e9; r.forEach((k, q) => { const d = SALTOS ? SALTOS(b, k[0]) : 0; if (d < bd || (d === bd && k[1] > r[best][1])) { bd = d; best = q; } }); r[best][1] += w; }
  return r; }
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
    if (opc.sinCortes || ciclo.length < 8 || ciclo.length > 80) continue; const c = [0, 0, 0]; for (const k of ciclo) for (let a = 0; a < 3; a++) c[a] += X[3 * k + a] / ciclo.length;
    const h = cab.reduce((m, q) => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) < Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]) ? q : m, cab[0]); if (Math.hypot(h[0] - c[0], h[1] - c[1], h[2] - c[2]) > 0.2 || c[1] > h[1]) continue;
    let ia = 0, ib = 0, dm = 0; for (let a = 0; a < ciclo.length; a++) for (let b = a + 1; b < ciclo.length; b++) { const d = dist(ciclo[a], ciclo[b]); if (d > dm) { dm = d; ia = a; ib = b; } }
    const o1 = ciclo.slice(ia, ib + 1), o2 = ciclo.slice(ib).concat(ciclo.slice(0, ia + 1)).reverse();
    let ancho = 0; for (const k of o1) { let m = 1e9; for (const j of o2) m = Math.min(m, dist(k, j)); ancho = Math.max(ancho, m); } if (ancho > 0.02) continue;
    // (cremallera: se avanza por la orilla cuyo siguiente punto queda más cerca del actual de la otra)
    // (las copias de la otra orilla llevan la textura de dentro del trozo de la primera —el centro de un triángulo suyo—, no la
    // de su borde, que es más oscura o más clara)
    const uvDentro = (vi) => { for (let t = 0; t < idx.length; t += 3) if (idx[t] === vi || idx[t + 1] === vi || idx[t + 2] === vi) return [(uv[2 * idx[t]] + uv[2 * idx[t + 1]] + uv[2 * idx[t + 2]]) / 3, (uv[2 * idx[t] + 1] + uv[2 * idx[t + 1] + 1] + uv[2 * idx[t + 2] + 1]) / 3]; return [uv[2 * vi], uv[2 * vi + 1]]; };
    const vi1 = (k) => bordeV.get(k), d2 = new Map(), vi2 = (k, par) => { if (k === o1[0] || k === o1[o1.length - 1]) return vi1(k); if (!d2.has(k)) d2.set(k, dup(bordeV.get(k), uvDentro(vi1(par)))); return d2.get(k); };
    let i = 0, j = 0; const L1 = o1.length, L2 = o2.length;
    while (i < L1 - 1 || j < L2 - 1) { let t; const a1 = i < L1 - 1 ? dist(o1[i + 1], o2[j]) : 1e9, a2 = j < L2 - 1 ? dist(o1[i], o2[j + 1]) : 1e9;
      if (a1 <= a2) { t = [vi1(o1[i]), vi2(o2[j], o1[i]), vi1(o1[i + 1])]; i++; } else { t = [vi1(o1[i]), vi2(o2[j], o1[i]), vi2(o2[j + 1], o1[i])]; j++; }
      if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue; nuevosT.push(t); }
    // (las dos orillas, juntas en su línea media: la costura queda sin ancho y no se ve)
    { const P3 = (k) => [X[3 * k], X[3 * k + 1], X[3 * k + 2]], proy = (q, orilla) => { let best = 1e9, r = q; for (let s2 = 0; s2 < orilla.length - 1; s2++) { const A = P3(orilla[s2]), B = P3(orilla[s2 + 1]), AB = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l2 = AB[0] ** 2 + AB[1] ** 2 + AB[2] ** 2 || 1e-12, t = Math.max(0, Math.min(1, ((q[0] - A[0]) * AB[0] + (q[1] - A[1]) * AB[1] + (q[2] - A[2]) * AB[2]) / l2)), Pq = [A[0] + AB[0] * t, A[1] + AB[1] * t, A[2] + AB[2] * t], d = Math.hypot(Pq[0] - q[0], Pq[1] - q[1], Pq[2] - q[2]); if (d < best) { best = d; r = Pq; } } return r; };
      const nuevo = new Map(); for (const [esta, otra] of [[o1, o2], [o2, o1]]) for (const k of esta.slice(1, -1)) { const q = P3(k), r = proy(q, otra); nuevo.set(k, [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2, (q[2] + r[2]) / 2]); }
      for (const [k, q] of nuevo) for (let a = 0; a < 3; a++) X[3 * k + a] = q[a]; }
    for (const k of ciclo) cosidos.add(k); cortes.push({ largo: +dm.toFixed(3), ancho: +ancho.toFixed(4), puntos: ciclo.length });
  }
  // (los agujeritos de 4 a 6 puntos junto a los cortes —uno justo debajo de la punta del corte derecho—: sus puntos, juntos en el
  // centro antes de tender la tela, y cosidos como los cortes; si no, al reacomodarse se abrían y hacían un pliegue)
  for (const ciclo of lazos) { if (ciclo.length < 4 || ciclo.length > 6) continue; const c = [0, 0, 0]; for (const k of ciclo) for (let a = 0; a < 3; a++) c[a] += X[3 * k + a] / ciclo.length;
    if (!cab.some(h => Math.hypot(h[0] - c[0], h[1] - c[1], h[2] - c[2]) < 0.3)) continue;
    for (const k of ciclo) { for (let a = 0; a < 3; a++) X[3 * k + a] = c[a]; for (const j of ciclo) if (j !== k) vec[k].add(j); cosidos.add(k); } cortes.push({ agujero: ciclo.length }); }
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
  // (salvo alrededor de los cortes cosidos —2,5 cm por la superficie—, donde lo del brazo también se reacomoda: si no, junto a la
  // punta del corte, sobre el brazo, las orillas se movían y la piel de al lado no, y quedaba un pliegue pequeño)
  const dC = new Float64Array(N).fill(Infinity), hc = []; const pushC = (d, k) => { hc.push([d, k]); let i = hc.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (hc[p][0] <= hc[i][0]) break; [hc[p], hc[i]] = [hc[i], hc[p]]; i = p; } };
  const popC = () => { const top = hc[0], last = hc.pop(); if (hc.length) { hc[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < hc.length && hc[l][0] < hc[m][0]) m = l; if (r < hc.length && hc[r][0] < hc[m][0]) m = r; if (m === i) break; [hc[m], hc[i]] = [hc[i], hc[m]]; i = m; } } return top; };
  const RCO = opc.alrededorCorte ?? 0.025; for (const k of cosidos) { dC[k] = 0; pushC(0, k); } while (hc.length) { const [d, k] = popC(); if (d > dC[k] || d > RCO) continue; for (const j of vec[k]) { const nd = d + dist(k, j); if (nd < dC[j] && nd <= RCO) { dC[j] = nd; pushC(nd, j); } } }
  let frenteRes = null; const BRZ = opc.maxBrazo ?? 0.5; const libreK = new Uint8Array(N); let nb = 0; for (let k = 0; k < N; k++) if ((dd[k] <= RB && (cosidos.has(k) || deBrazo(k) <= BRZ)) || (dC[k] <= RCO && !borde.has(k)) || cosidos.has(k)) { libreK[k] = 1; nb++; }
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
  // 2e. EL PECHO. A la altura de los pezones la estatua dejó dos nudos de malla —triángulos diminutos, doblados unos sobre otros,
  // de MakeHuman apretado contra la estatua— que con luz de lado se ven como dos medias lunas en la camiseta (y, alisados como
  // la espalda, como dos hoyos: el nudo, denso, no se deja estirar). Aquí, en un círculo de 2,2 cm alrededor de cada uno: los
  // puntos se reparten en el plano (cada uno a la media de sus vecinos, lo de fuera fijo: el nudo se deshace) y su altura es
  // la de una superficie lisa (una placa delgada) ajustada al anillo de 1,2 cm de alrededor, que empalma sin escalón.
  if (opc.frente) { const F2 = opc.frente, cosF = Math.cos((F2.ang ?? 25) * Math.PI / 180), R1 = F2.radio ?? 0.022, R2 = R1 + (F2.anillo ?? 0.012);
    const enPecho = (q) => X[3 * q + 2] > 0 && Math.abs(X[3 * q]) < (F2.x ?? 0.16) && X[3 * q + 1] > (F2.y0 ?? 0.33) && X[3 * q + 1] < (F2.y1 ?? 0.47) && deBrazo(q) < 0.3;
    const cen = [[0, 0, 0, 0], [0, 0, 0, 0]];
    for (const [k, e] of E) { if (e.f.length !== 2) continue; const f0 = fnorm[e.f[0]], f1 = fnorm[e.f[1]], c = f0[0] * f1[0] + f0[1] * f1[1] + f0[2] * f1[2]; if (c > cosF) continue; const a = Math.floor(k / N), b = k % N; if (!enPecho(a) || !enPecho(b)) continue;
      const w = Math.acos(Math.max(-1, c)), s = X[3 * a] < 0 ? 0 : 1; for (let q = 0; q < 3; q++) cen[s][q] += w * (X[3 * a + q] + X[3 * b + q]) / 2; cen[s][3] += w; }
    frenteRes = [];
    for (const C of cen) { if (C[3] < 0.5) continue; const cx = C[0] / C[3], cy = C[1] / C[3], dxy = (k) => Math.hypot(X[3 * k] - cx, X[3 * k + 1] - cy);
      const dentro = [], anillo = []; for (let k = 0; k < N; k++) { if (Y[3 * k + 2] <= 0 || deBrazo(k) > 0.3 || borde.has(k)) continue; const d = dxy(k); if (d < R1) dentro.push(k); else if (d < R2) anillo.push(k); }
      const esD = new Uint8Array(N); for (const k of dentro) esD[k] = 1;
      // (en el plano: la media de los vecinos, 400 vueltas)
      for (let v = 0; v < 400; v++) { const nx = dentro.map(k => { let sx = 0, sy = 0; for (const j of vec[k]) { sx += Y[3 * j]; sy += Y[3 * j + 1]; } return [sx / vec[k].size, sy / vec[k].size]; }); dentro.forEach((k, q) => { Y[3 * k] = nx[q][0]; Y[3 * k + 1] = nx[q][1]; }); }
      // (la altura: placa delgada z(x, y) por el anillo, con un poco de suavizado)
      const pts = anillo.filter((_, q) => q % Math.max(1, Math.ceil(anillo.length / 500)) === 0).map(k => [Y[3 * k], Y[3 * k + 1], Y[3 * k + 2]]), M = pts.length, fi = (r) => r < 1e-9 ? 0 : r * r * Math.log(r);
      const Am = Array.from({ length: M + 3 }, () => new Float64Array(M + 4)), lam = F2.suave ?? 1e-7;
      for (let i = 0; i < M; i++) { for (let j = 0; j < M; j++) Am[i][j] = fi(Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1])) + (i === j ? lam : 0); Am[i][M] = 1; Am[i][M + 1] = pts[i][0]; Am[i][M + 2] = pts[i][1]; Am[M][i] = 1; Am[M + 1][i] = pts[i][0]; Am[M + 2][i] = pts[i][1]; Am[i][M + 3] = pts[i][2]; }
      for (let c = 0; c < M + 3; c++) { let pv = c; for (let r = c + 1; r < M + 3; r++) if (Math.abs(Am[r][c]) > Math.abs(Am[pv][c])) pv = r; [Am[c], Am[pv]] = [Am[pv], Am[c]]; const d = Am[c][c]; if (Math.abs(d) < 1e-18) continue; for (let r = c + 1; r < M + 3; r++) { const f = Am[r][c] / d; if (!f) continue; for (let j = c; j <= M + 3; j++) Am[r][j] -= f * Am[c][j]; } }
      const co = new Float64Array(M + 3); for (let r = M + 2; r >= 0; r--) { let s = Am[r][M + 3]; for (let j = r + 1; j < M + 3; j++) s -= Am[r][j] * co[j]; co[r] = Math.abs(Am[r][r]) < 1e-18 ? 0 : s / Am[r][r]; }
      const zf = (x, y) => { let z = co[M] + co[M + 1] * x + co[M + 2] * y; for (let i = 0; i < M; i++) z += co[i] * fi(Math.hypot(x - pts[i][0], y - pts[i][1])); return z; };
      let err = 0; for (const p of pts) err = Math.max(err, Math.abs(zf(p[0], p[1]) - p[2]));
      let mov = 0; for (const k of dentro) { const z = zf(Y[3 * k], Y[3 * k + 1]); mov = Math.max(mov, Math.abs(z - Y[3 * k + 2])); Y[3 * k + 2] = z; if (!libreK[k]) { libreK[k] = 1; U.push(k); } }
      frenteRes.push({ centro: [cx, cy].map(v => +v.toFixed(3)), puntos: dentro.length, anillo: M, errorAnillo: +err.toFixed(5), movido: +mov.toFixed(4) }); } }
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
  nuevosV.forEach((d, q) => { const j = n + q; for (let a = 0; a < 3; a++) { P2[3 * j + a] = pos[3 * d.de + a]; N2[3 * j + a] = nor[3 * d.de + a]; } UV2[2 * j] = d.uvDe[0]; UV2[2 * j + 1] = d.uvDe[1]; for (let c = 0; c < 4; c++) { SI2[4 * j + c] = si[4 * d.de + c]; SW2[4 * j + c] = sw[4 * d.de + c]; } });
  const nod2 = (vi) => nodoDe(vi), todas = Array.from({ length: n2 }, (_, vi) => vi);
  const transf = new Map();
  for (const vi of todas) { const k = nod2(vi); if (!libreK[k] && !transf.has(k)) continue; for (let a = 0; a < 3; a++) P2[3 * vi + a] = Y[3 * k + a]; if (libreK[k] !== 1 && libreK[k] !== 3) continue;
    const top = cuatro(Wk[k]), tot = top.reduce((s, e) => s + e[1], 0) || 1; for (let c = 0; c < 4; c++) { const e = top[c]; SI2[4 * vi + c] = e ? e[0] : 0; SW2[4 * vi + c] = e ? e[1] / tot : 0; } }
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
  return { pos: P2, nor: N2, uv: UV2, si: SI2, sw: SW2, idx: I2, resumen: { frente: frenteRes, cortes, semillas: semillas.size, franja: nb, vueltas: it, nuevosVertices: nuevosV.length, nuevosTriangulos: nuevosT.length } };
}

// ---- la malla del cuerpo
const nodo = R.listNodes().find(n => n.getMesh()?.getName() === 'cuerpo'), prim = nodo.getMesh().listPrimitives().find(p => p.getMaterial()?.getName() === 'cuerpo');
const skin = nodo.getSkin() || R.listSkins()[0], J = skin.listJoints(), IB = skin.getInverseBindMatrices(), nomJ = J.map(j => j.getName().replace(/^mixamorig:?/, ''));
const inv = (m) => { const a = [[m[0], m[4], m[8]], [m[1], m[5], m[9]], [m[2], m[6], m[10]]], t = [m[12], m[13], m[14]], d = a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
  const b = [[(a[1][1] * a[2][2] - a[1][2] * a[2][1]) / d, (a[0][2] * a[2][1] - a[0][1] * a[2][2]) / d, (a[0][1] * a[1][2] - a[0][2] * a[1][1]) / d], [(a[1][2] * a[2][0] - a[1][0] * a[2][2]) / d, (a[0][0] * a[2][2] - a[0][2] * a[2][0]) / d, (a[0][2] * a[1][0] - a[0][0] * a[1][2]) / d], [(a[1][0] * a[2][1] - a[1][1] * a[2][0]) / d, (a[0][1] * a[2][0] - a[0][0] * a[2][1]) / d, (a[0][0] * a[1][1] - a[0][1] * a[1][0]) / d]];
  return [0, 1, 2].map(i => -(b[i][0] * t[0] + b[i][1] * t[1] + b[i][2] * t[2])); };
const cab = ['LeftArm', 'RightArm'].map(nm => inv(IB.getElement(nomJ.indexOf(nm), [])));
const brazo = (j) => /(Arm|ArmTwist|ForeArm|Hand|Deltoid)/.test(nomJ[j] || '');
{ const padre = J.map(() => -1); J.forEach((nd, i) => { for (const c of nd.listChildren()) { const k = J.indexOf(c); if (k >= 0) padre[k] = i; } });
  const anc = (i) => { const r = []; for (let q = i; q >= 0; q = padre[q]) r.push(q); return r; };
  SALTOS = (a, b) => { const A = anc(a), B = anc(b); for (let i = 0; i < A.length; i++) { const j = B.indexOf(A[i]); if (j >= 0) return i + j; } return 99; }; }
const A = (nm) => prim.getAttribute(nm), n = A('POSITION').getCount(), lee = (acc, k) => { const o = new Float32Array(n * k), e = []; for (let i = 0; i < n; i++) { acc.getElement(i, e); for (let c = 0; c < k; c++) o[i * k + c] = e[c]; } return o; };
const pos = lee(A('POSITION'), 3), nor = lee(A('NORMAL'), 3), uv = lee(A('TEXCOORD_0'), 2), si = lee(A('JOINTS_0'), 4), sw = lee(A('WEIGHTS_0'), 4);
const idx = Uint32Array.from(prim.getIndices().getArray());
const Rr = rehaceTronco({ pos, nor, uv, si, sw, idx, cab, brazo }, OPC);
console.log(ENT.split('/').pop(), JSON.stringify(Rr.resumen));
// ---- LA PIEL DE ALREDEDOR DE LAS AXILAS, SIN ESCALONES. Los pesos de los huesos se habían repartido sin saltos dentro de la
// franja rehecha, pero con lo de fuera fijo: en el borde de la franja la piel cambiaba de golpe de ritmo, y al subir el brazo
// salía una raya vertical en el costado (en el golpe) y un escalón en la silueta bajo la axila (al celebrar). Aquí, en 14 cm
// alrededor de cada axila (sin el hueco de la axila, de 3,5 cm, que se dobla), cada punto se acerca a la media de sus vecinos,
// del todo a media distancia y nada en los bordes (con curvas suaves): así la piel pasa del brazo al tronco poco a poco, sin raya.
{ const P = Rr.pos, n2 = P.length / 3, key = (i) => `${P[3 * i].toFixed(4)},${P[3 * i + 1].toFixed(4)},${P[3 * i + 2].toFixed(4)}`, mapa = new Map(), nd = new Int32Array(n2), rep = [];
  for (let i = 0; i < n2; i++) { const k = key(i); let id = mapa.get(k); if (id === undefined) { id = rep.length; mapa.set(k, id); rep.push(i); } nd[i] = id; }
  const NN = rep.length, vec = Array.from({ length: NN }, () => new Set()); for (let t = 0; t < Rr.idx.length; t += 3) { const a = nd[Rr.idx[t]], b = nd[Rr.idx[t + 1]], c = nd[Rr.idx[t + 2]]; if (a === b || b === c || a === c) continue; vec[a].add(b).add(c); vec[b].add(a).add(c); vec[c].add(a).add(b); }
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const R0 = OPC.pesosR0 ?? 0.07, R1 = OPC.pesosR1 ?? 0.16, al = new Float64Array(NN);
  for (let k = 0; k < NN; k++) { const i = rep[k], x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2]; let d = 9; for (const h of cab) { const ap = [h[0] - Math.sign(h[0]) * 0.03, h[1] - 0.1, h[2]]; d = Math.min(d, Math.hypot(x - ap[0], y - ap[1], z - ap[2])); } al[k] = (1 - sm(R0, R1, d)) * sm(OPC.pesosHueco0 ?? 0.035, OPC.pesosHueco1 ?? 0.065, d); }   // (el hueco de la axila, cosido y que se dobla, no se toca)
  const W0 = rep.map(i => { const m = new Map(); for (let c = 0; c < 4; c++) { const w = Rr.sw[4 * i + c]; if (w > 0) m.set(Rr.si[4 * i + c], (m.get(Rr.si[4 * i + c]) || 0) + w); } return m; });
  // (el giro del brazo —ArmTwist, en el mismo sitio que el brazo— pasa al brazo alrededor de la axila: así allí hay un hueso menos
  // y no hace falta dejar ninguno fuera de los cuatro)
  for (const lado of ['Left', 'Right']) { const tw = nomJ.indexOf(lado + 'ArmTwist'), ar = nomJ.indexOf(lado + 'Arm'); if (tw < 0 || ar < 0) continue;
    for (let k = 0; k < NN; k++) { const w = W0[k].get(tw); if (!w || al[k] <= 0) continue; const f = Math.min(1, al[k] * 1.5); W0[k].set(tw, w * (1 - f)); W0[k].set(ar, (W0[k].get(ar) || 0) + w * f); } }
  let W = W0.map(m => new Map(m)); const act = []; for (let k = 0; k < NN; k++) if (al[k] > 1e-3) act.push(k);
  for (let it = 0; it < (OPC.pesosVueltas ?? 150); it++) { const nw = act.map(k => { const m = new Map(), vs = vec[k], a = al[k]; for (const [b, x] of W0[k]) m.set(b, (1 - a) * x); for (const j of vs) for (const [b, x] of W[j]) m.set(b, (m.get(b) || 0) + a * x / vs.size); return m; }); act.forEach((k, q) => { W[k] = nw[q]; }); }
  let cambiados = 0;
  for (let i = 0; i < n2; i++) { const k = nd[i]; if (al[k] <= 1e-3) continue; const top = cuatro(W[k], true), tot = top.reduce((s, e) => s + e[1], 0) || 1; for (let c = 0; c < 4; c++) { const e = top[c]; Rr.si[4 * i + c] = e ? e[0] : 0; Rr.sw[4 * i + c] = e ? e[1] / tot : 0; } cambiados++; }
  console.log('  pesos alrededor de las axilas, sin escalones:', act.length, 'puntos'); }
// ---- LA MUSCULATURA (el autor: «al ser deportistas, están medianamente musculados»; «las costillas por detrás hay una
// musculatura también»; «y que la musculatura sea perfecta»). Cada músculo es una forma con su sitio y su contorno de anatomía,
// levantada a lo largo de la normal, con la camiseta ajustada encima (el relieve, suavizado 1,1 cm, como lo deja la tela):
//  - delante: los pectorales mayores, placas en abanico del esternón y la clavícula a la axila, gruesas abajo (1 cm) y finas
//    hacia la clavícula, con su borde de abajo; el surco del esternón entre los dos; el vientre, debajo, un poco hacia dentro;
//  - arriba: los trapecios, del cuello al hombro (9 mm);
//  - detrás: el surco de la columna (hondo en los lumbares, suave entre los omóplatos) y la séptima vértebra; los erectores de
//    la columna; en cada omóplato, el infraespinoso (debajo de la espina) y el supraespinoso (encima); el redondo mayor, del
//    omóplato a la axila; y los dorsales, la uve de debajo de la axila hacia la cintura.
// Unidades de la malla (1 = 0,9 m); x hacia su izquierda, y arriba, z hacia delante. Sin brazo pasado el deltoides, sin el cuello
// de la camiseta, sin el bajo y sin el hueco de la axila.
{ const MU = { pec: 10, pecB0: 0.014, pecB1: 0.024, pecL0: 0.13, pecL1: 0.19, abd: 3, trap: 9, infra: 6.5, supra: 2.5, redondo: 5, dorsal: 7, surco: 5, erector: 4.5, tela: 1.1, ...(OPC.musculos || {}) };
  const CM = 1 / 90, MM = CM / 10, P = Rr.pos, n2 = P.length / 3;
  const mapa = new Map(), nd = new Int32Array(n2), rep = []; for (let i = 0; i < n2; i++) { const k = `${P[3 * i].toFixed(4)},${P[3 * i + 1].toFixed(4)},${P[3 * i + 2].toFixed(4)}`; let id = mapa.get(k); if (id === undefined) { id = rep.length; mapa.set(k, id); rep.push(i); } nd[i] = id; }
  const N = rep.length, X = new Float64Array(N * 3); rep.forEach((i, k) => { for (let q = 0; q < 3; q++) X[3 * k + q] = P[3 * i + q]; });
  const T = []; for (let t = 0; t < Rr.idx.length; t += 3) { const a = nd[Rr.idx[t]], b = nd[Rr.idx[t + 1]], c = nd[Rr.idx[t + 2]]; if (a !== b && b !== c && a !== c) T.push([a, b, c]); }
  const normales = (X) => { const nn = new Float64Array(N * 3); for (const [a, b, c] of T) { const u = [0, 1, 2].map(q => X[3 * b + q] - X[3 * a + q]), v = [0, 1, 2].map(q => X[3 * c + q] - X[3 * a + q]), f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const k of [a, b, c]) for (let q = 0; q < 3; q++) nn[3 * k + q] += f[q]; } for (let k = 0; k < N; k++) { const l = Math.hypot(nn[3 * k], nn[3 * k + 1], nn[3 * k + 2]) || 1; for (let q = 0; q < 3; q++) nn[3 * k + q] /= l; } return nn; };
  const NM = normales(X), deBr = (k) => { const i = rep[k]; let w = 0; for (let c = 0; c < 4; c++) if (brazo(Rr.si[4 * i + c])) w += Rr.sw[4 * i + c]; return w; };
  const E2 = new Map(); for (const [a, b, c] of T) for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = p < q ? p * N + q : q * N + p; E2.set(k, (E2.get(k) || 0) + 1); }
  const bordeArr = []; for (const [k, c] of E2) if (c === 1) { const a = Math.floor(k / N), b = k % N; for (const v of [a, b]) if (X[3 * v + 1] > 0.5) bordeArr.push(v); }
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, g = (d, s) => Math.exp(-(d * d) / (2 * s * s));
  const curvaP = (Q) => (x) => { if (x <= Q[0][0]) return Q[0][1]; for (let i = 1; i < Q.length; i++) if (x <= Q[i][0]) { const u = (x - Q[i - 1][0]) / (Q[i][0] - Q[i - 1][0]), s = u * u * (3 - 2 * u); return Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * s; } return Q[Q.length - 1][1]; };
  const dTri = (p, A, B, C) => { const seg = (U, V) => { const dx = V[0] - U[0], dy = V[1] - U[1], t = Math.max(0, Math.min(1, ((p[0] - U[0]) * dx + (p[1] - U[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - U[0] - t * dx, p[1] - U[1] - t * dy); };
    const d = Math.min(seg(A, B), seg(B, C), seg(C, A)), cr = (U, V) => (V[0] - U[0]) * (p[1] - U[1]) - (V[1] - U[1]) * (p[0] - U[0]); const s1 = cr(A, B), s2 = cr(B, C), s3 = cr(C, A); return ((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0)) ? -d : d; };
  const cod = ['LeftForeArm', 'RightForeArm'].map(nm => inv(IB.getElement(nomJ.indexOf(nm), []))), xc = (cab[0][0] + cab[1][0]) / 2;
  const yBotPec = curvaP([[0, 0.362], [0.05, 0.364], [0.09, 0.372], [0.13, 0.394], [0.16, 0.428], [0.185, 0.468]]), yTopPec = curvaP([[0, 0.556], [0.08, 0.552], [0.15, 0.544], [0.19, 0.53]]);
  const delante = (ax, y) => { const d = y - yBotPec(ax), pec = sm(-MU.pecB0, MU.pecB1, d) * (1 - 0.7 * sm(0.01, 0.16, d)) * (1 - sm(yTopPec(ax) - 0.035, yTopPec(ax) + 0.005, y)) * sm(0.002, 0.03, ax) * (1 - sm(MU.pecL0, MU.pecL1, ax));
    const abd = sm(0.13, 0.2, y) * (1 - sm(0.3, 0.355, y)) * (1 - sm(0.08, 0.16, ax)); return MU.pec * MM * pec - MU.abd * MM * abd; };
  const triInfra = [[0.088, 0.49], [0.10, 0.33], [0.19, 0.47]], triSupra = [[0.08, 0.52], [0.088, 0.49], [0.19, 0.505]];
  const detras = (ax, y) => { let h = 0; const D = MU.surco * (1 - 0.5 * sm(0.26, 0.34, y)) * (1 - sm(0.5, 0.54, y)) * sm(0.03, 0.07, y);
    h -= D * MM * g(ax, 0.012); h += 1.8 * MM * g(ax, 0.014) * g(y - 0.558, 0.012);
    h += MU.erector * MM * g(ax - 0.033, 0.016) * sm(0.04, 0.1, y) * (1 - sm(0.26, 0.36, y)); h += 0.5 * MU.erector * MM * g(ax - 0.045, 0.02) * sm(0.26, 0.32, y) * (1 - sm(0.44, 0.5, y));
    { const sd = dTri([ax, y], ...triInfra); h += MU.infra * MM * sm(-0.004, 0.02, -sd) * (0.7 + 0.3 * sm(0, 0.03, -sd)); }
    { const sd = dTri([ax, y], ...triSupra); h += MU.supra * MM * sm(-0.004, 0.015, -sd); }
    { const A = [0.11, 0.35], B = [0.19, 0.43], dx = B[0] - A[0], dy = B[1] - A[1], t = Math.max(0, Math.min(1, ((ax - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy))), d = Math.hypot(ax - A[0] - t * dx, y - A[1] - t * dy); h += MU.redondo * MM * g(d, 0.017); }
    { const lx = 0.17 - 0.06 * Math.max(0, Math.min(1, (0.42 - y) / 0.2)); h += MU.dorsal * MM * g(ax - lx, 0.03) * sm(0.18, 0.28, y) * (1 - sm(0.38, 0.44, y)); }
    return h; };
  const trapecio = (ax, y, nn) => { const ad = Math.max(0, nn[1] * 0.7 - nn[2] * 0.7); return MU.trap * MM * sm(0.035, 0.08, ax) * (1 - sm(0.12, 0.2, ax)) * sm(0.47, 0.53, y) * sm(0.15, 0.55, ad); };
  const mascara = (k) => { const x = X[3 * k], y = X[3 * k + 1], z = X[3 * k + 2]; let m = sm(0.1, 0.17, y) * (1 - sm(0.6, 0.85, deBr(k)));
    for (let s = 0; s < 2; s++) { const h = cab[s], c = cod[s], ax = [c[0] - h[0], c[1] - h[1], c[2] - h[2]], la = Math.hypot(...ax), t = ((x - h[0]) * ax[0] + (y - h[1]) * ax[1] + (z - h[2]) * ax[2]) / la, rad = Math.hypot(x - h[0] - t * ax[0] / la, y - h[1] - t * ax[1] / la, z - h[2] - t * ax[2] / la);
      m *= 1 - sm(0.06, 0.1, t) * (1 - sm(0.075, 0.1, rad)); const ap = [h[0] - Math.sign(h[0]) * 0.03, h[1] - 0.12, h[2]]; m *= sm(0.03, 0.06, Math.hypot(x - ap[0], y - ap[1], z - ap[2])); }
    return m; };
  const dCu = new Float64Array(N).fill(1); { const cel = 0.03, gr = new Map(); for (const v of bordeArr) { const kk = `${Math.floor(X[3 * v] / cel)},${Math.floor(X[3 * v + 1] / cel)},${Math.floor(X[3 * v + 2] / cel)}`; if (!gr.has(kk)) gr.set(kk, []); gr.get(kk).push(v); }
    for (let k = 0; k < N; k++) { if (X[3 * k + 1] < 0.45) continue; const cx = Math.floor(X[3 * k] / cel), cy = Math.floor(X[3 * k + 1] / cel), cz = Math.floor(X[3 * k + 2] / cel); let b = 1; for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) { const L = gr.get(`${cx + dx},${cy + dy},${cz + dz}`); if (!L) continue; for (const v of L) b = Math.min(b, Math.hypot(X[3 * v] - X[3 * k], X[3 * v + 1] - X[3 * k + 1], X[3 * v + 2] - X[3 * k + 2])); } dCu[k] = b; } }
  const dsp = new Float64Array(N);
  for (let k = 0; k < N; k++) { const m = mascara(k) * sm(0.012, 0.035, dCu[k]); if (m <= 0) continue; const y = X[3 * k + 1], z = X[3 * k + 2], ax = Math.abs(X[3 * k] - xc), nn = [NM[3 * k], NM[3 * k + 1], NM[3 * k + 2]];
    const wDel = sm(-0.03, 0.02, z) * sm(0.1, 0.35, nn[2]), wDet = sm(-0.01, 0.04, -z) * sm(0.1, 0.35, -nn[2]); dsp[k] = m * (wDel * delante(ax, y) + wDet * detras(ax, y) + trapecio(ax, y, nn)); }
  { const sg = MU.tela * CM, cel = sg * 1.5, gr = new Map(); for (let k = 0; k < N; k++) { const kk = `${Math.floor(X[3 * k] / cel)},${Math.floor(X[3 * k + 1] / cel)},${Math.floor(X[3 * k + 2] / cel)}`; if (!gr.has(kk)) gr.set(kk, []); gr.get(kk).push(k); }
    const out = new Float64Array(N); for (let k = 0; k < N; k++) { const cx = Math.floor(X[3 * k] / cel), cy = Math.floor(X[3 * k + 1] / cel), cz = Math.floor(X[3 * k + 2] / cel); let s = 0, w = 0;
      for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) { const L = gr.get(`${cx + dx},${cy + dy},${cz + dz}`); if (!L) continue; for (const j of L) { if (NM[3 * k] * NM[3 * j] + NM[3 * k + 1] * NM[3 * j + 1] + NM[3 * k + 2] * NM[3 * j + 2] < 0.3) continue; const dd = (X[3 * j] - X[3 * k]) ** 2 + (X[3 * j + 1] - X[3 * k + 1]) ** 2 + (X[3 * j + 2] - X[3 * k + 2]) ** 2, ww = Math.exp(-dd / (2 * sg * sg)); s += ww * dsp[j]; w += ww; } }
      out[k] = w ? s / w : 0; } dsp.set(out); }
  const Y = Float64Array.from(X); let mx = 0, mn = 0, nt = 0; for (let k = 0; k < N; k++) { if (Math.abs(dsp[k]) < 1e-7) { dsp[k] = 0; continue; } nt++; mx = Math.max(mx, dsp[k]); mn = Math.min(mn, dsp[k]); for (let q = 0; q < 3; q++) Y[3 * k + q] += dsp[k] * NM[3 * k + q]; }
  const NY = normales(Y), toca = new Uint8Array(N); for (let k = 0; k < N; k++) if (dsp[k]) { toca[k] = 1; } for (const [a, b, c] of T) if (toca[a] || toca[b] || toca[c]) { toca[a] = toca[a] || 2; toca[b] = toca[b] || 2; toca[c] = toca[c] || 2; }
  for (let i = 0; i < n2; i++) { const k = nd[i]; for (let q = 0; q < 3; q++) P[3 * i + q] = Y[3 * k + q]; if (toca[k]) for (let q = 0; q < 3; q++) Rr.nor[3 * i + q] = NY[3 * k + q]; }
  console.log('  musculatura:', nt, 'puntos, relieve de', (mn * 900).toFixed(1), 'a', (mx * 900).toFixed(1), 'mm'); }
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

// ---- la textura: los bordes de la camiseta, limpios. En la textura, la camiseta y la piel (o el pantalón) se cortaban a
// escalones según cayeran los triángulos, con texels grises y blancos de mezcla y de la cara de dentro del dobladillo: en
// el modelo, un ribete claro y dentado en el bajo de las mangas y de la camiseta. Aquí cada borde es una curva lisa en 3D
// (alrededor del brazo, el bajo de la manga; alrededor del tronco, el bajo de la camiseta), sacada de dónde estaba el borde
// pintado, y cada texel cerca de esa curva se repinta según de qué lado cae su punto del cuerpo: tela (con un dobladillo
// apenas más oscuro), piel o pantalón, con medio milímetro de transición. Y el fondo de la textura, alrededor de cada
// trozo, se rellena con el color de su borde: así, en las costuras de la textura no se cuela nada.
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d > 1e-6) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; } return [h, mx ? d / mx : 0, mx]; };
const camiseta = COLOR === 'rojo' ? (h, s, v) => (h > 345 || h < 6) && s > 0.6 && v > 0.3 : (h, s, v) => h > 195 && h < 250 && s > 0.5 && v > 0.15;
const piel = (h, s, v) => h > 8 && h < 40 && s > 0.25 && s < 0.65 && v > 0.5;
const pantalon = (h, s, v) => v > 0.8 && s < 0.14;
const gauss = (A, b) => { const M = A.length, X = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < M; c++) { let pv = c; for (let r = c + 1; r < M; r++) if (Math.abs(X[r][c]) > Math.abs(X[pv][c])) pv = r; [X[c], X[pv]] = [X[pv], X[c]]; for (let r = 0; r < M; r++) if (r !== c) { const f = X[r][c] / X[c][c]; for (let j = c; j <= M; j++) X[r][j] -= f * X[c][j]; } } return X.map((r, i) => r[M] / r[i]); };
// (curva lisa: t(θ) = Σ a_k cos kθ + b_k sen kθ, por mínimos cuadrados, quitando dos veces lo que se aparta mucho)
const curva = (pts, K) => { const fb = (th) => { const f = [1]; for (let k = 1; k <= K; k++) f.push(Math.cos(k * th), Math.sin(k * th)); return f; }; let P = pts, co = null;
  for (let it = 0; it < 3; it++) { const M = 2 * K + 1, A = Array.from({ length: M }, () => new Array(M).fill(0)), bb = new Array(M).fill(0); for (const [th, t] of P) { const f = fb(th); for (let i = 0; i < M; i++) { bb[i] += f[i] * t; for (let j = 0; j < M; j++) A[i][j] += f[i] * f[j]; } } for (let i = 0; i < M; i++) A[i][i] += 1e-6 * P.length;
    co = gauss(A, bb); const ev = (th) => fb(th).reduce((s, f, i) => s + f * co[i], 0), d = P.map(([th, t]) => Math.abs(t - ev(th))), md = [...d].sort((x, y) => x - y)[d.length >> 1]; P = P.filter((q, i) => d[i] <= Math.max(0.004, 2.5 * md)); }
  return (th) => fb(th).reduce((s, f, i) => s + f * co[i], 0); };
if (!process.env.SIN_TEXTURA) { const tex = prim.getMaterial().getBaseColorTexture(); const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, NT = W * H, orig = Buffer.from(data), cls = new Uint8Array(NT);   // (1 tela, 2 piel, 3 pantalón)
  for (let i = 0; i < NT; i++) { const [h, s2, v] = hsv(orig[4 * i] / 255, orig[4 * i + 1] / 255, orig[4 * i + 2] / 255); cls[i] = camiseta(h, s2, v) ? 1 : piel(h, s2, v) ? 2 : pantalon(h, s2, v) ? 3 : 0; }
  // (cada texel que pinta algún triángulo: su punto en el cuerpo, ya rehecho)
  const P2 = Rr.pos, U2 = Rr.uv, I2 = Rr.idx, cub = new Uint8Array(NT), p3 = new Float32Array(NT * 3), n3 = new Float32Array(NT * 3);
  const fnT = (v) => { const u = [0, 1, 2].map(a => P2[3 * v[1] + a] - P2[3 * v[0] + a]), w = [0, 1, 2].map(a => P2[3 * v[2] + a] - P2[3 * v[0] + a]), f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...f) || 1; return f.map(x => x / l); };
  for (let t = 0; t < idx.length; t += 3) { const v = [I2[t], I2[t + 1], I2[t + 2]], fN = fnT(v), px = v.map(q => U2[2 * q] * W), py = v.map(q => U2[2 * q + 1] * H), d = (px[1] - px[0]) * (py[2] - py[0]) - (px[2] - px[0]) * (py[1] - py[0]);
    const x0 = Math.max(0, Math.floor(Math.min(...px)) - 1), x1 = Math.min(W - 1, Math.ceil(Math.max(...px)) + 1), y0 = Math.max(0, Math.floor(Math.min(...py)) - 1), y1 = Math.min(H - 1, Math.ceil(Math.max(...py)) + 1); if ((x1 - x0) * (y1 - y0) > 60000) continue;
    if (Math.abs(d) < 1e-9) { // (triángulo sin área en la textura: sus texels de la línea, con el punto del vértice más cercano)
      for (let q = 0; q < 3; q++) { const X = Math.min(W - 1, Math.max(0, Math.floor(px[q]))), Y = Math.min(H - 1, Math.max(0, Math.floor(py[q]))), i = Y * W + X; if (!cub[i]) { cub[i] = 1; for (let k = 0; k < 3; k++) p3[3 * i + k] = P2[3 * v[q] + k]; } } continue; }
    const m = -1.0 / Math.max(4, Math.sqrt(Math.abs(d)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, l1 = ((X - px[0]) * (py[2] - py[0]) - (px[2] - px[0]) * (Y - py[0])) / d, l2 = ((px[1] - px[0]) * (Y - py[0]) - (X - px[0]) * (py[1] - py[0])) / d, l0 = 1 - l1 - l2; if (l0 < m || l1 < m || l2 < m) continue;
      const i = y * W + x; if (cub[i] === 2) continue; const dentro = l0 >= 0 && l1 >= 0 && l2 >= 0; if (cub[i] === 1 && !dentro) continue; cub[i] = dentro ? 2 : 1; for (let k = 0; k < 3; k++) n3[3 * i + k] = fN[k]; for (let k = 0; k < 3; k++) p3[3 * i + k] = l0 * P2[3 * v[0] + k] + l1 * P2[3 * v[1] + k] + l2 * P2[3 * v[2] + k]; } }
  // (los bordes pintados: texels de tela con piel —o pantalón— a 2 texels, en la textura)
  const junto = (i, c) => { const x = i % W, y = (i / W) | 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && cls[Y * W + X] === c && cub[Y * W + X]) return true; } return false; };
  const mediana = (c) => { const r = [], g = [], b = []; for (let i = 0; i < NT; i += 5) if (cls[i] === c && cub[i] === 2) { r.push(orig[4 * i]); g.push(orig[4 * i + 1]); b.push(orig[4 * i + 2]); } const md = (a) => a.sort((x, y) => x - y)[a.length >> 1] ?? 0; return [md(r), md(g), md(b)]; };
  const TELA = mediana(1), PANT = mediana(3);
  const art = (nm) => inv(IB.getElement(nomJ.indexOf(nm), []));
  const bordes = [];
  for (const lado of ['Left', 'Right']) { const h0 = art(lado + 'Arm'), h1 = art(lado + 'ForeArm'), ax = [h1[0] - h0[0], h1[1] - h0[1], h1[2] - h0[2]], la = Math.hypot(...ax); ax.forEach((v, k) => ax[k] = v / la);
    let e1 = [0, 0, 1]; const dp = e1[0] * ax[0] + e1[1] * ax[1] + e1[2] * ax[2]; e1 = e1.map((v, k) => v - dp * ax[k]); const l1 = Math.hypot(...e1); e1 = e1.map(v => v / l1); const e2 = [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]];
    const coord = (i) => { const q = [p3[3 * i] - h0[0], p3[3 * i + 1] - h0[1], p3[3 * i + 2] - h0[2]], t = q[0] * ax[0] + q[1] * ax[1] + q[2] * ax[2], r = q.map((v, k) => v - t * ax[k]); return [Math.atan2(r[0] * e2[0] + r[1] * e2[1] + r[2] * e2[2], r[0] * e1[0] + r[1] * e1[1] + r[2] * e1[2]), t, Math.hypot(...r)]; };
    // (zona: a lo largo del brazo, de 2 cm a 22 cm de la cabeza del húmero, y cerca del brazo —no del tronco—)
    // (y que mire hacia fuera del brazo: el costado del tronco, junto al brazo, queda a menos de 12 cm del eje del brazo pero mira
    // hacia el otro lado; sin esto, una raya de él se pintaba del dobladillo, más oscura)
    const haciaFuera = (i) => { const q = [p3[3 * i] - h0[0], p3[3 * i + 1] - h0[1], p3[3 * i + 2] - h0[2]], t = q[0] * ax[0] + q[1] * ax[1] + q[2] * ax[2], r = q.map((v, k) => v - t * ax[k]), l = Math.hypot(...r) || 1; return (r[0] * n3[3 * i] + r[1] * n3[3 * i + 1] + r[2] * n3[3 * i + 2]) / l; };
    const enZona = (i) => { const [th, t, rr] = coord(i); return t > 0.02 && t < 0.25 && rr < 0.12 && haciaFuera(i) > 0.2; };
    const pts = []; for (let i = 0; i < NT; i++) if (cub[i] === 2 && cls[i] === 1 && enZona(i) && junto(i, 2)) { const [th, t] = coord(i); pts.push([th, t]); }
    if (pts.length < 50) { console.log('  manga', lado, 'sin borde'); continue; }
    const tc = curva(pts, 3); bordes.push({ nombre: 'manga ' + lado, otra: 2, s: (i) => { const [th, t] = coord(i); return t - tc(th); }, enZona, n: pts.length, brazo: (i) => { const [th, t, rr] = coord(i); return t > tc(th) && t < 0.75 && rr < 0.16; } }); }
  { // (el bajo de la camiseta, alrededor del tronco)
    const zc = 0, xc = 0, coord = (i) => [Math.atan2(p3[3 * i + 2] - zc, p3[3 * i] - xc), p3[3 * i + 1]];
    const enZona = (i) => Math.abs(p3[3 * i]) < 0.26 && p3[3 * i + 1] > -0.12 && p3[3 * i + 1] < 0.12;
    const pts = []; for (let i = 0; i < NT; i++) if (cub[i] === 2 && cls[i] === 1 && enZona(i) && junto(i, 3)) pts.push(coord(i));
    if (pts.length >= 50) { const yc = curva(pts, 4); bordes.push({ nombre: 'bajo', otra: 3, s: (i) => { const [th, y] = coord(i); return yc(th) - y; }, enZona, n: pts.length }); } else console.log('  bajo de la camiseta: sin borde'); }
  // (EL CUELLO DE LA CAMISETA. La piel del cuello y el borde de la camiseta no están en esta pieza sino en la de la cabeza
  // —que baja por dentro de la camiseta—: allí el borde estaba pintado a escalones, con texels claros y oscuros de mezcla y
  // manchas de la tela de la estatua. El borde es una curva alrededor del eje del cuello —altura y radio según el ángulo—,
  // sacada de dónde estaba pintado; a cada punto, su distancia con signo a esa curva, hacia arriba y hacia dentro = piel,
  // hacia abajo y hacia fuera = tela: así vale delante, donde el pecho baja, y en los lados, donde el hombro sale casi plano.
  // Debajo del borde, el canalé del cuello: 1,6 cm de la tela un poco más oscura, que se funde con la tela en 3 mm; y medio
  // milímetro de transición con la piel. En las dos piezas, con la misma curva)
  const B = 0.02, AA = 0.0012, DOB = 0.0045; let cambiados = 0;
  let cuello = null; const RIB = 0.016, CAN = TELA.map(v => v * 0.86);
  { const pc = nodo.getMesh().listPrimitives().find(q => q !== prim && q.getMaterial()?.getBaseColorTexture());
    if (pc) { const tx = pc.getMaterial().getBaseColorTexture(), { data: dC, info: iC } = await sharp(Buffer.from(tx.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const Wc = iC.width, Hc = iC.height, NC = Wc * Hc, oC = Buffer.from(dC), clsC = new Uint8Array(NC), cubC = new Uint8Array(NC), q3 = new Float32Array(NC * 3);
      const PA = pc.getAttribute('POSITION'), UA = pc.getAttribute('TEXCOORD_0'), nv = PA.getCount(), PP = new Float32Array(nv * 3), UU = new Float32Array(nv * 2), e = [];
      for (let i = 0; i < nv; i++) { PA.getElement(i, e); PP[3 * i] = e[0]; PP[3 * i + 1] = e[1]; PP[3 * i + 2] = e[2]; UA.getElement(i, e); UU[2 * i] = e[0]; UU[2 * i + 1] = e[1]; }
      const IC = pc.getIndices().getArray();
      for (let t = 0; t < IC.length; t += 3) { const v = [IC[t], IC[t + 1], IC[t + 2]];
        const px = v.map(q => UU[2 * q] * Wc), py = v.map(q => UU[2 * q + 1] * Hc), d = (px[1] - px[0]) * (py[2] - py[0]) - (px[2] - px[0]) * (py[1] - py[0]); if (Math.abs(d) < 1e-9) continue;
        const x0 = Math.max(0, Math.floor(Math.min(...px)) - 1), x1 = Math.min(Wc - 1, Math.ceil(Math.max(...px)) + 1), y0 = Math.max(0, Math.floor(Math.min(...py)) - 1), y1 = Math.min(Hc - 1, Math.ceil(Math.max(...py)) + 1); if ((x1 - x0) * (y1 - y0) > 60000) continue;
        const m = -1.0 / Math.max(4, Math.sqrt(Math.abs(d)));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, l1 = ((X - px[0]) * (py[2] - py[0]) - (px[2] - px[0]) * (Y - py[0])) / d, l2 = ((px[1] - px[0]) * (Y - py[0]) - (X - px[0]) * (py[1] - py[0])) / d, l0 = 1 - l1 - l2; if (l0 < m || l1 < m || l2 < m) continue;
          const i = y * Wc + x; if (cubC[i] === 2) continue; const dentro = l0 >= 0 && l1 >= 0 && l2 >= 0; if (cubC[i] === 1 && !dentro) continue; cubC[i] = dentro ? 2 : 1; for (let k = 0; k < 3; k++) q3[3 * i + k] = l0 * PP[3 * v[0] + k] + l1 * PP[3 * v[1] + k] + l2 * PP[3 * v[2] + k]; } }
      for (let i = 0; i < NC; i++) if (cubC[i]) { const [h, s2, v] = hsv(oC[4 * i] / 255, oC[4 * i + 1] / 255, oC[4 * i + 2] / 255); clsC[i] = camiseta(h, s2, v) ? 1 : piel(h, s2, v) ? 2 : 0; }
      // (el eje del cuello: el centro de los puntos de esta pieza entre 0,60 y 0,65 de alto)
      let xc = 0, zc = 0, nc = 0; for (let i = 0; i < nv; i++) if (PP[3 * i + 1] > 0.6 && PP[3 * i + 1] < 0.65 && Math.abs(PP[3 * i]) < 0.12) { xc += PP[3 * i]; zc += PP[3 * i + 2]; nc++; } xc /= nc || 1; zc /= nc || 1;
      const th = (x, z) => Math.atan2(z - zc, x - xc), rr = (x, z) => Math.hypot(x - xc, z - zc), enZ = (i) => q3[3 * i + 1] > 0.45 && q3[3 * i + 1] < 0.7 && rr(q3[3 * i], q3[3 * i + 2]) < 0.12;
      const juntoC = (i, c) => { const x = i % Wc, y = (i / Wc) | 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < Wc && Y < Hc && clsC[Y * Wc + X] === c && cubC[Y * Wc + X]) return true; } return false; };
      const pts0 = []; for (let i = 0; i < NC; i++) if (cubC[i] === 2 && clsC[i] === 1 && enZ(i) && juntoC(i, 2)) pts0.push(i);
      if (pts0.length >= 50) { const yE = curva(pts0.map(i => [th(q3[3 * i], q3[3 * i + 2]), q3[3 * i + 1]]), 4), rE = curva(pts0.map(i => [th(q3[3 * i], q3[3 * i + 2]), rr(q3[3 * i], q3[3 * i + 2])]), 4);
        const sp = (x, y, z) => { const t = th(x, z); return ((y - yE(t)) - (rr(x, z) - rE(t))) / Math.SQRT2; };
        cuello = { n: pts0.length, sp, enZona: (x, y, z) => y > 0.42 && rr(x, z) < 0.2 };
        const sC = (i) => sp(q3[3 * i], q3[3 * i + 1], q3[3 * i + 2]);
        const carneH = (x, y) => { let r = 0, g = 0, b = 0, k = 0; for (let rad = 8; rad <= 64 && k < 6; rad += 8) { r = g = b = k = 0; for (let dy = -rad; dy <= rad; dy += 4) for (let dx = -rad; dx <= rad; dx += 4) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= Wc || Y >= Hc) continue; const j = Y * Wc + X; if (clsC[j] !== 2 || !cubC[j] || sC(j) < 0.014 || sC(j) > 0.03) continue; r += oC[4 * j]; g += oC[4 * j + 1]; b += oC[4 * j + 2]; k++; } } return k ? [r / k, g / k, b / k] : null; };
        if (process.env.DEBUG_CUELLO) for (const t of process.env.DEBUG_CUELLO.split(';')) { const [x, y] = t.split(',').map(Number), i = y * Wc + x; console.log('  cuello texel', x, y, 'cub', cubC[i], 'cls', clsC[i], 'zona', enZ(i), 'p', [q3[3 * i], q3[3 * i + 1], q3[3 * i + 2]].map(v => v.toFixed(4)).join(' '), 's', cubC[i] ? sC(i).toFixed(4) : '-', 'color', oC[4 * i], oC[4 * i + 1], oC[4 * i + 2]); }
        const toc = new Uint8Array(NC); let n = 0;
        for (let i = 0; i < NC; i++) { if (!cubC[i] || !enZ(i)) continue; const sd = sC(i);
          // (la piel de verdad y el pelo se quedan, salvo en el centímetro de encima del borde, donde la estatua pintó una raya de
          // piel más clara: ahí, la piel de un poco más arriba)
          if (sd > 0.012 && clsC[i] === 2) continue; if (sd > 0.015 && clsC[i] !== 1) continue;
          let col; const u = Math.min(1, Math.max(0, (sd + AA) / (2 * AA)));
          if (u >= 1) { col = carneH(i % Wc, (i / Wc) | 0); if (!col) continue; }
          else { const w = Math.min(1, Math.max(0, (-sd - RIB) / 0.003)); col = CAN.map((v, k) => v * (1 - w) + TELA[k] * w);
            if (u > 0) { const o = carneH(i % Wc, (i / Wc) | 0); if (!o) continue; col = col.map((v, k) => v * (1 - u) + o[k] * u); } }
          dC[4 * i] = col[0]; dC[4 * i + 1] = col[1]; dC[4 * i + 2] = col[2]; toc[i] = 1; n++; }
        // (el fondo de alrededor del cuello —los texels que no pinta ningún triángulo, junto a los bordes de los trozos de textura—,
        // con el color de lo de al lado, 6 vueltas: el trozo de delante del cuello está partido en dos por los lados de la textura,
        // y en esa costura el filtro de la textura cogía lo de fuera —gris, morado—: una raya clara del mentón al cuello y dientes
        // oscuros en el borde de la camiseta)
        const lleno = new Uint8Array(NC); for (let i = 0; i < NC; i++) if (cubC[i] && enZ(i)) lleno[i] = 1; let fondoC = 0;
        for (let it = 0; it < 6; it++) { const nuevo = []; for (let i = 0; i < NC; i++) { if (cubC[i] || lleno[i]) continue; const x = i % Wc, y = (i / Wc) | 0; let r = 0, g = 0, b = 0, k = 0;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= Wc || Y >= Hc) continue; const j = Y * Wc + X; if (!lleno[j]) continue; r += dC[4 * j]; g += dC[4 * j + 1]; b += dC[4 * j + 2]; k++; } if (k) nuevo.push([i, r / k, g / k, b / k]); }
          for (const [i, r, g, b] of nuevo) { dC[4 * i] = r; dC[4 * i + 1] = g; dC[4 * i + 2] = b; lleno[i] = 2; fondoC++; } }
        tx.setImage(new Uint8Array(await sharp(dC, { raw: { width: Wc, height: Hc, channels: 4 } }).webp({ quality: 92 }).toBuffer())).setMimeType('image/webp');
        console.log('  textura: cuello de la camiseta (en la pieza de la cabeza)', pts0.length, 'puntos del borde ·', n, 'texels ·', fondoC, 'del fondo'); }
      else console.log('  cuello de la camiseta: sin borde'); } }
  for (const bd of bordes) { let n = 0;
    // (de qué color es la piel de cada sitio: la media de la piel de alrededor que queda lejos del borde)
    const carne = (x, y) => { let r = 0, g = 0, b = 0, k = 0; for (let rad = 4; rad <= 32 && k < 6; rad += 4) { r = g = b = k = 0; for (let dy = -rad; dy <= rad; dy += 2) for (let dx = -rad; dx <= rad; dx += 2) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (cls[j] !== 2 || !cub[j] || bd.s(j) < 0.006) continue; r += orig[4 * j]; g += orig[4 * j + 1]; b += orig[4 * j + 2]; k++; } } return k ? [r / k, g / k, b / k] : null; };
    for (let i = 0; i < NT; i++) { if (!cub[i] || !bd.enZona(i)) continue; const sd = bd.s(i); if (Math.abs(sd) > B) continue; const x = i % W, y = (i / W) | 0;
      // (del lado de la tela: tela, con el dobladillo apenas más oscuro; del otro: piel o pantalón —y la piel de verdad que ya
      // estaba, lejos del borde, se queda—; en medio, medio milímetro de transición)
      const tela = sd < -DOB ? TELA : TELA.map(v => v * 0.9);
      if (sd < -B * 0.6 && cls[i] === 1) continue;   // (lejos, del lado de la tela y ya de tela: igual)
      // (del todo del lado de la tela no hace falta saber el color de la piel: si no, donde no había piel cerca —a 8 mm— el texel
      // se quedaba como estaba, y quedaban motas claras a 4 mm del bajo de la manga)
      const u = Math.min(1, Math.max(0, (sd + AA) / (2 * AA))); let otro = null;
      if (u > 0) { if (bd.otra === 3) otro = PANT; else { if (cls[i] === 2 && sd > 0.004) continue; otro = carne(x, y); if (!otro) continue; } }
      const col = u > 0 ? tela.map((v, k) => v * (1 - u) + otro[k] * u) : tela;
      data[4 * i] = col[0]; data[4 * i + 1] = col[1]; data[4 * i + 2] = col[2]; n++; }
    cambiados += n; console.log('  textura:', bd.nombre, bd.n, 'puntos del borde ·', n, 'texels'); }
  // (y en esta pieza, el canalé con la misma curva: el borde de arriba de la camiseta, del color del canalé)
  if (cuello) { let n = 0;
    for (let i = 0; i < NT; i++) { if (!cub[i]) continue; const x = p3[3 * i], y = p3[3 * i + 1], z = p3[3 * i + 2]; if (!cuello.enZona(x, y, z)) continue; const sd = cuello.sp(x, y, z); if (sd < -(RIB + 0.004)) continue;
      const w = Math.min(1, Math.max(0, (-sd - RIB) / 0.003)), col = CAN.map((v, k) => v * (1 - w) + TELA[k] * w);
      data[4 * i] = col[0]; data[4 * i + 1] = col[1]; data[4 * i + 2] = col[2]; n++; }
    cambiados += n; console.log('  textura: canalé del cuello', n, 'texels'); }
  // (la camiseta es lisa: todo lo que en el cuerpo queda dentro de ella —por encima del bajo, sin ser brazo pasado el bajo de la
  // manga, y lejos de los bordes— es tela de su color; así no queda ninguna mota clara ni oscura de lo que había pintado)
  { const bajo = bordes.find(b => b.otra === 3), mangas = bordes.filter(b => b.otra === 2); let n = 0;
    if (bajo && mangas.length === 2) for (let i = 0; i < NT; i++) { if (!cub[i]) continue; const sb = bajo.s(i); if (sb > -DOB) continue; if (mangas.some(m => m.brazo(i) || Math.abs(m.s(i)) < DOB && m.enZona(i))) continue;
      if (cuello ? cuello.enZona(p3[3 * i], p3[3 * i + 1], p3[3 * i + 2]) && cuello.sp(p3[3 * i], p3[3 * i + 1], p3[3 * i + 2]) > -(RIB + 0.004) : p3[3 * i + 1] > 0.66) continue; const dr = data[4 * i] - TELA[0], dg = data[4 * i + 1] - TELA[1], db = data[4 * i + 2] - TELA[2]; if (dr * dr + dg * dg + db * db < 64) continue;
      data[4 * i] = TELA[0]; data[4 * i + 1] = TELA[1]; data[4 * i + 2] = TELA[2]; n++; }
    cambiados += n; console.log('  textura:', n, 'texels de la tela a su color'); }
  if (process.env.DEBUG_TEX) for (const s of process.env.DEBUG_TEX.split(';')) { const [x, y] = s.split(',').map(Number), i = y * W + x, mg = bordes.filter(b => b.otra === 2); console.log('  texel', x, y, 'cub', cub[i], 'cls', cls[i], 'p3', [p3[3 * i], p3[3 * i + 1], p3[3 * i + 2]].map(v => v.toFixed(4)).join(' '), 'orig', orig[4 * i], orig[4 * i + 1], orig[4 * i + 2], 'ahora', data[4 * i], data[4 * i + 1], data[4 * i + 2], 'mangas', mg.map(m => [m.s(i).toFixed(4), m.enZona(i), m.brazo(i)].join('/')).join(' '), 'bajo', bordes.find(b => b.otra === 3)?.s(i).toFixed(4)); }
  // (el fondo: los texels que no pinta ningún triángulo, con el color de los de al lado, 12 vueltas)
  let fondo = 0; { const lleno = new Uint8Array(NT); for (let i = 0; i < NT; i++) lleno[i] = cub[i] ? 1 : 0;
    for (let it = 0; it < 12; it++) { const nuevo = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (lleno[i]) continue; let r = 0, g = 0, b = 0, k = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!lleno[j]) continue; r += data[4 * j]; g += data[4 * j + 1]; b += data[4 * j + 2]; k++; } if (k) nuevo.push([i, r / k, g / k, b / k]); }
      for (const [i, r, g, b] of nuevo) { data[4 * i] = r; data[4 * i + 1] = g; data[4 * i + 2] = b; lleno[i] = 1; fondo++; } } }
  // (los triángulos que cosen los cortes de las axilas: cada uno, con la textura del sitio donde está —cada punto, el texel más
  // cercano a él, si los tres son del mismo trozo del dibujo y quedan juntos en él; si no, los tres el más cercano al centro del triángulo—; con la textura de una de sus orillas,
  // que a veces era de otro trozo del dibujo, salía un diente azul bajo el bajo de la manga y una raya clara por el brazo)
  { const lab = new Int32Array(NT).fill(-1); let nl = 0; for (let i0 = 0; i0 < NT; i0++) { if (cub[i0] !== 2 || lab[i0] >= 0) continue; const pila = [i0]; lab[i0] = nl;
      while (pila.length) { const i = pila.pop(), x = i % W, y = (i / W) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (cub[j] === 2 && lab[j] < 0) { lab[j] = nl; pila.push(j); } } } nl++; }
    const cel = 0.005, gr = new Map(); for (let i = 0; i < NT; i++) { if (cub[i] !== 2) continue; const k = `${Math.floor(p3[3 * i] / cel)},${Math.floor(p3[3 * i + 1] / cel)},${Math.floor(p3[3 * i + 2] / cel)}`; if (!gr.has(k)) gr.set(k, []); gr.get(k).push(i); }
    const cerca = (c, L, nn) => { const cx = Math.floor(c[0] / cel), cy = Math.floor(c[1] / cel), cz = Math.floor(c[2] / cel); let best = 1e9, bi = -1;
      for (let r = 1; r <= 4 && bi < 0; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) for (let dz = -r; dz <= r; dz++) { const Ls = gr.get(`${cx + dx},${cy + dy},${cz + dz}`); if (!Ls) continue; for (const i of Ls) { if (L >= 0 && lab[i] !== L) continue; if (nn && n3[3 * i] * nn[0] + n3[3 * i + 1] * nn[1] + n3[3 * i + 2] * nn[2] < 0.3) continue;   // (solo la cara de fuera, no la de dentro de la manga)
 const d = Math.hypot(p3[3 * i] - c[0], p3[3 * i + 1] - c[1], p3[3 * i + 2] - c[2]); if (d < best) { best = d; bi = i; } } } return bi; };
    const uvDe = (i) => [((i % W) + 0.5) / W, (((i / W) | 0) + 0.5) / H];
    for (let t = idx.length; t < I2.length; t += 3) { const vs = [I2[t], I2[t + 1], I2[t + 2]], c = [0, 1, 2].map(a => (P2[3 * vs[0] + a] + P2[3 * vs[1] + a] + P2[3 * vs[2] + a]) / 3), nT = fnT(vs), b0 = cerca(c, -1, nT); if (b0 < 0) continue;
      // (cada punto, la coordenada de textura de la orilla buena —la suya si es de esa orilla; si es una copia de la otra, la del
      // punto de la orilla buena más cercano del mismo triángulo—, si quedan juntas en el dibujo; si no —la orilla cruza de un
      // trozo de la textura a otro—, los tres el texel más cercano al centro del triángulo)
      const buenos = vs.filter(v => v < n), uvP = (v) => [U2[2 * v], U2[2 * v + 1]];
      const uvs = vs.map(v => { if (v < n) return uvP(v); let b = buenos[0], bd = 1e9; for (const o of buenos) { const d = Math.hypot(P2[3 * o] - P2[3 * v], P2[3 * o + 1] - P2[3 * v + 1], P2[3 * o + 2] - P2[3 * v + 2]); if (d < bd) { bd = d; b = o; } } return uvP(b); });
      const lejos = buenos.length === 0 || uvs.some(a => uvs.some(b => Math.hypot((a[0] - b[0]) * W, (a[1] - b[1]) * H) > 30));
      if (process.env.DEBUG_CREM) console.log('  crem', t, lejos ? 'centro' : 'orilla', uvs.map(u => `${Math.round(u[0] * W)},${Math.round(u[1] * H)}`).join(' '));
      uvCremallera.push([t, lejos ? [uvDe(b0), uvDe(b0), uvDe(b0)] : uvs]); } }
  tex.setImage(new Uint8Array(await sharp(data, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 92 }).toBuffer())).setMimeType('image/webp');
  console.log('  textura:', cambiados, 'texels de los bordes,', fondo, 'del fondo'); }
// ---- los agujeros pequeños (de 3 a 6 puntos: un triángulo que falta, o dos), tapados en las dos piezas del cuerpo: por ellos
// se veía la cara de dentro, una mota clara (en la parte de atrás del bajo de la manga derecha, en el antebrazo y en la cabeza)
// ---- las costuras de la textura, soldadas: los puntos repetidos en el mismo sitio (uno por cada trozo de textura) llevaban a
// veces pesos distintos y, al moverse, cada copia se iba por su lado: una grieta fina y clara (detrás del brazo derecho, en
// la cabeza). Todas las copias de cada punto, con la media de sus pesos (sus cuatro huesos más fuertes)
for (const pr of process.env.SIN_COSTURAS ? [] : nodo.getMesh().listPrimitives()) {
  const PA = pr.getAttribute('POSITION'), JA = pr.getAttribute('JOINTS_0'), WA = pr.getAttribute('WEIGHTS_0'); if (!JA || !WA) continue;
  const nv = PA.getCount(), e = [], g = new Map(); for (let i = 0; i < nv; i++) { PA.getElement(i, e); const k = e.map(v => v.toFixed(4)).join(','); if (!g.has(k)) g.set(k, []); g.get(k).push(i); }
  let soldados = 0; const j4 = [], w4 = [];
  for (const idx of g.values()) { if (idx.length < 2) continue; const m = new Map(); for (const i of idx) { JA.getElement(i, j4); WA.getElement(i, w4); for (let c = 0; c < 4; c++) if (w4[c] > 0) m.set(j4[c], (m.get(j4[c]) || 0) + w4[c] / idx.length); }
    const top = cuatro(m), tot = top.reduce((t, x) => t + x[1], 0) || 1; let distinto = false;
    for (const i of idx) { JA.getElement(i, j4); WA.getElement(i, w4); for (let c = 0; c < 4; c++) { const x = top[c]; if ((x ? x[0] : 0) !== j4[c] || Math.abs((x ? x[1] / tot : 0) - w4[c]) > 0.01) distinto = true; } }
    if (!distinto) continue; soldados++; const jj = [0, 1, 2, 3].map(c => top[c] ? top[c][0] : 0), ww = [0, 1, 2, 3].map(c => top[c] ? top[c][1] / tot : 0);
    // (los pesos en bytes, que sumen 255 exactos)
    if (WA.getNormalized() && WA.getArray() instanceof Uint8Array) { const f = ww.map(x => x * 255), r = f.map(Math.floor); let falta = 255 - r.reduce((a, b) => a + b, 0); [0, 1, 2, 3].sort((a, b) => (f[b] - r[b]) - (f[a] - r[a])).forEach(c => { if (falta > 0) { r[c]++; falta--; } }); for (let c = 0; c < 4; c++) ww[c] = r[c] / 255; }
    for (const i of idx) { JA.setElement(i, jj); WA.setElement(i, ww); } }
  // (y la luz: las copias de cada punto con normales distintas hacían una raya de luz en la costura —detrás del brazo derecho—;
  // todas con la media)
  const NA = pr.getAttribute('NORMAL'); let luz = 0; const nn = [];
  if (NA) for (const idx of g.values()) { if (idx.length < 2) continue; const m = [0, 0, 0]; let dif = 0; const n0 = NA.getElement(idx[0], []);
    for (const i of idx) { NA.getElement(i, nn); m[0] += nn[0]; m[1] += nn[1]; m[2] += nn[2]; dif = Math.max(dif, 1 - (nn[0] * n0[0] + nn[1] * n0[1] + nn[2] * n0[2])); }
    if (dif < 1e-4) continue; const l = Math.hypot(...m) || 1; for (const i of idx) NA.setElement(i, m.map(v => v / l)); luz++; }
  console.log('  costuras soldadas en', pr.getMaterial().getName() + ':', soldados, 'de piel,', luz, 'de luz'); }
// (una copia de un punto al final de todos sus atributos, con otra coordenada de textura)
const copia = (pr, v, uv) => { const j = pr.getAttribute('POSITION').getCount();
  for (const nm of pr.listSemantics()) { const acc = pr.getAttribute(nm), T = acc.getArray().constructor, k = acc.getElementSize(), a = acc.getArray(), o = new T(a.length + k); o.set(a); const e = acc.getElement(v, []);
    if (nm === 'TEXCOORD_0') { acc.setArray(o); acc.setElement(j, uv); continue; } for (let c = 0; c < k; c++) o[a.length + c] = a[v * k + c]; acc.setArray(o); }
  return j; };
// (y aquí, cada triángulo de las costuras de las axilas con sus tres puntos copiados, todos con la coordenada de ese texel)
if (uvCremallera.length) { const ia = Array.from(prim.getIndices().getArray()); for (const [t, uvs] of uvCremallera) for (let q = 0; q < 3; q++) ia[t + q] = copia(prim, ia[t + q], uvs[q]);
  const Tt = prim.getIndices().getArray().constructor, nvv = prim.getAttribute('POSITION').getCount(); prim.getIndices().setArray(nvv > 65535 && Tt !== Uint32Array ? Uint32Array.from(ia) : Tt.from(ia)); console.log('  costuras de las axilas, del color de su sitio:', uvCremallera.length, 'triángulos'); }
for (const pr of process.env.SIN_AGUJEROS ? [] : nodo.getMesh().listPrimitives()) {
  const PA = pr.getAttribute('POSITION'), NA = pr.getAttribute('NORMAL'), nv = PA.getCount(), ia = Array.from(pr.getIndices().getArray()), e = [], key = (q) => q.map(v => v.toFixed(4)).join(','), id = new Map(), nd = new Int32Array(nv), rp = [];
  for (let i = 0; i < nv; i++) { PA.getElement(i, e); const k = key(e); let x = id.get(k); if (x == null) { x = rp.length; id.set(k, x); rp.push(i); } nd[i] = x; }
  const E = new Map(); for (let t = 0; t < ia.length; t += 3) for (const [a, b] of [[ia[t], ia[t + 1]], [ia[t + 1], ia[t + 2]], [ia[t + 2], ia[t]]]) { const A = nd[a], B = nd[b]; if (A === B) continue; const k = A < B ? A + '_' + B : B + '_' + A; let r = E.get(k); if (!r) E.set(k, r = { c: 0, v: [a, b] }); r.c++; }
  const ad = new Map(), vb = new Map(); for (const [k, r] of E) if (r.c === 1) { const [A, B] = k.split('_').map(Number); for (const [u, w] of [[A, B], [B, A]]) { if (!ad.has(u)) ad.set(u, []); ad.get(u).push(w); } vb.set(nd[r.v[0]], r.v[0]); vb.set(nd[r.v[1]], r.v[1]); }
  const visto = new Set(); let tapados = 0; const pos3 = (i) => PA.getElement(i, []), nor3 = (i) => NA.getElement(i, []);
  for (const s0 of ad.keys()) { if (visto.has(s0) || ad.get(s0).length !== 2) continue; const ciclo = [s0]; visto.add(s0); let prev = -1, cur = s0, ok = true;
    for (let paso = 0; paso < 8; paso++) { const nx = ad.get(cur).find(w => w !== prev && !visto.has(w)); if (nx === undefined) break; if (ad.get(nx).length !== 2) { ok = false; break; } ciclo.push(nx); visto.add(nx); prev = cur; cur = nx; }
    if (!ok || ciclo.length < 3 || ciclo.length > 6 || !ad.get(cur).includes(s0)) continue;
    // (los de 4 a 6 puntos —dos rendijas retorcidas en el brazo derecho— no se remiendan, que tapados hacían una raya clara al
    // moverse: se cierran juntando sus puntos en el centro, con los mismos pesos; así no queda hueco)
    // (y los de 3 también: el remiendo con un triángulo nuevo cogía la textura de otro trozo —un diente azul bajo el bajo de la
    // manga, una raya clara por el brazo—)
    if (ciclo.length >= 3) { const c = [0, 0, 0]; for (const k of ciclo) { const q = pos3(rp[k]); for (let a = 0; a < 3; a++) c[a] += q[a] / ciclo.length; }
      const JA = pr.getAttribute('JOINTS_0'), WA = pr.getAttribute('WEIGHTS_0'), todos = []; for (let i = 0; i < nv; i++) if (ciclo.includes(nd[i])) todos.push(i);
      if (JA && WA) { const m = new Map(), j4 = [], w4 = []; for (const i of todos) { JA.getElement(i, j4); WA.getElement(i, w4); for (let q = 0; q < 4; q++) if (w4[q] > 0) m.set(j4[q], (m.get(j4[q]) || 0) + w4[q] / todos.length); }
        const top = cuatro(m), tot = top.reduce((t, x) => t + x[1], 0) || 1, jj = [0, 1, 2, 3].map(q => top[q] ? top[q][0] : 0), ww = [0, 1, 2, 3].map(q => top[q] ? top[q][1] / tot : 0);
        if (WA.getNormalized() && WA.getArray() instanceof Uint8Array) { const f = ww.map(x => x * 255), r = f.map(Math.floor); let falta = 255 - r.reduce((a, b) => a + b, 0); [0, 1, 2, 3].sort((a, b) => (f[b] - r[b]) - (f[a] - r[a])).forEach(q => { if (falta > 0) { r[q]++; falta--; } }); for (let q = 0; q < 4; q++) ww[q] = r[q] / 255; }
        for (const i of todos) { JA.setElement(i, jj); WA.setElement(i, ww); } }
      for (const i of todos) PA.setElement(i, c); tapados++; continue; }
    // (si sus puntos caen en trozos distintos de la textura, el remiendo va con copias de esos puntos que llevan la textura del
    // primero: si no, cogía una raya de otra parte del dibujo)
    // (la textura del remiendo: la del centro de un triángulo vecino —dentro de su trozo de textura, no en el borde, que es claro—)
    const UA = pr.getAttribute('TEXCOORD_0'), v0 = vb.get(ciclo[0]); let uv0 = UA.getElement(v0, []);
    for (let t = 0; t < ia.length; t += 3) if (ia[t] === v0 || ia[t + 1] === v0 || ia[t + 2] === v0) { const a = UA.getElement(ia[t], []), b = UA.getElement(ia[t + 1], []), c = UA.getElement(ia[t + 2], []); uv0 = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; break; }
    // (y los puntos del borde del agujero, con los mismos pesos —la media—: así no se abre al moverse y el remiendo no se estira)
    { const JA = pr.getAttribute('JOINTS_0'), WA = pr.getAttribute('WEIGHTS_0'); if (JA && WA) { const m = new Map(), j4 = [], w4 = [], todos = [];
        for (let i = 0; i < nv; i++) if (ciclo.includes(nd[i])) todos.push(i);
        for (const i of todos) { JA.getElement(i, j4); WA.getElement(i, w4); for (let c = 0; c < 4; c++) if (w4[c] > 0) m.set(j4[c], (m.get(j4[c]) || 0) + w4[c] / todos.length); }
        const top = cuatro(m), tot = top.reduce((t, x) => t + x[1], 0) || 1, jj = [0, 1, 2, 3].map(c => top[c] ? top[c][0] : 0), ww = [0, 1, 2, 3].map(c => top[c] ? top[c][1] / tot : 0);
        if (WA.getNormalized() && WA.getArray() instanceof Uint8Array) { const f = ww.map(x => x * 255), r = f.map(Math.floor); let falta = 255 - r.reduce((a, b) => a + b, 0); [0, 1, 2, 3].sort((a, b) => (f[b] - r[b]) - (f[a] - r[a])).forEach(c => { if (falta > 0) { r[c]++; falta--; } }); for (let c = 0; c < 4; c++) ww[c] = r[c] / 255; }
        for (const i of todos) { JA.setElement(i, jj); WA.setElement(i, ww); } } }
    let vi = ciclo.map(k => copia(pr, vb.get(k), uv0));
    for (let q = 1; q < vi.length - 1; q++) { const t = [vi[0], vi[q], vi[q + 1]], [a, b, c] = t.map(pos3), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      let sg = 0; for (const v of t) { const nn = nor3(v); sg += f[0] * nn[0] + f[1] * nn[1] + f[2] * nn[2]; } if (sg < 0) { const x = t[1]; t[1] = t[2]; t[2] = x; } ia.push(...t); } tapados++; }
  // (y las grietas en «T»: un punto en medio de la arista de al lado —tres puntos casi en línea, abiertos—, con su triángulo)
  // (con su triángulo, de tres copias de sus puntos que llevan todas la coordenada de textura del de en medio: un solo color, el de
  // ahí; con las de cada punto juntaba trozos distintos de la textura y pintaba una raya; y sin triángulo —el punto sobre la arista—
  // la grieta se volvía a abrir al subir el brazo)
  const enT = new Set(); for (const [u, ws] of ad) { if (ws.length !== 2 || enT.has(u)) continue; const [a, b] = ws; if (ad.get(a).length !== 1 || ad.get(b).length !== 1) continue; enT.add(u);
    const UA = pr.getAttribute('TEXCOORD_0'), uvU = UA.getElement(vb.get(u), []), t = [copia(pr, vb.get(a), uvU), copia(pr, vb.get(u), uvU), copia(pr, vb.get(b), uvU)]; ia.push(...t); tapados++; }
  if (tapados) { const T = pr.getIndices().getArray().constructor; pr.getIndices().setArray(T.from(ia)); console.log('  agujeros tapados en', pr.getMaterial().getName() + ':', tapados); } }
// ---- la luz del cuerpo, igual en todo él: las normales, otra vez desde las caras en toda la pieza. Lo rehecho llevaba normales de
// sus caras y lo de alrededor las del modelo, que en algunos sitios se apartaban de sus caras hasta 20°: en el borde de lo rehecho
// salía una mancha más clara con contorno (en la axila, en el golpe)
{ const PA = prim.getAttribute('POSITION'), NA = prim.getAttribute('NORMAL'), nv = PA.getCount(), ia = prim.getIndices().getArray(), e = [], id = new Map(), nd = new Int32Array(nv); let c = 0;
  for (let i = 0; i < nv; i++) { const k = PA.getElement(i, e).map(v => v.toFixed(4)).join(','); if (!id.has(k)) id.set(k, c++); nd[i] = id.get(k); }
  const acc = new Float64Array(c * 3), A3 = [], B3 = [], C3 = []; for (let t = 0; t < ia.length; t += 3) { PA.getElement(ia[t], A3); PA.getElement(ia[t + 1], B3); PA.getElement(ia[t + 2], C3); const u = [0, 1, 2].map(q => B3[q] - A3[q]), w = [0, 1, 2].map(q => C3[q] - A3[q]), f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const i of [ia[t], ia[t + 1], ia[t + 2]]) for (let q = 0; q < 3; q++) acc[3 * nd[i] + q] += f[q]; }
  const out = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) { const k = nd[i], l = Math.hypot(acc[3 * k], acc[3 * k + 1], acc[3 * k + 2]); if (!l) { NA.getElement(i, e); out.set(e, 3 * i); continue; } for (let q = 0; q < 3; q++) out[3 * i + q] = acc[3 * k + q] / l; }
  pon(NA, out); console.log('  normales de todo el cuerpo, desde sus caras:', c, 'puntos'); }
await io.write(SAL, doc); console.log(SAL);
