// EL TRONCO DE UN PELOTARI NUEVO SE MUEVE COMO EL DEL DE RIZOS (10 dic 2026). El autor: «Veo que los brazos atraviesan el cuerpo… Necesito
// vídeos de movimiento que ajustes para que los brazos no traspasen los pechos de la chica». Meshy, al ponerle huesos a la chica, colgó el
// pecho y la espalda de las clavículas y la cadera: de los puntos que van sobre todo con un hueso, el pecho (Spine2) tenía 9 y el de rizos
// 3241. Con eso (1) al mover el hombro el pecho se iba con él, y (2) el juego no podía medir su tronco —src/actors/pelotaMoves.js,
// volumenCuerpo, quiere al menos 40 puntos por trozo y tres trozos— y no apartaba los brazos del cuerpo: los golpes atravesaban el pecho.
// Aquí, en cada punto del tronco de la chica (lo que va con la cadera, la columna y las clavículas), ese peso se reparte entre esos huesos
// como en el sitio equivalente del cuerpo del de rizos: alturas por sus articulaciones (cadera, columna, pecho, cuello), anchura por la de
// sus caderas y sus hombros, fondo desde su columna. Lo que va con los brazos, las piernas, el cuello y la cabeza no se toca.
// Uso: node tools/pelotari-pesos-tronco.mjs <nuevo.glb> <de-rizos.glb> <salida.glb>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { dequantize } from '@gltf-transform/functions';
import { MeshoptDecoder } from 'meshoptimizer'; import * as THREE from 'three';
await MeshoptDecoder.ready;
const [,, ENT, RIZOS, SAL] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const nom = (j) => j.getName().replace(/^mixamorig:?/, '');
const TB = ['Hips', 'Spine', 'Spine1', 'Spine2', 'LeftShoulder', 'RightShoulder'];
const matK = (k) => { const J = k.listJoints(), ib = k.getInverseBindMatrices().getArray(); return new THREE.Matrix4().fromArray(J[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ib.slice(0, 16)))); };
function cuerpo(doc) {
  // (la malla del cuerpo por su nombre: en el chico de Meshy la primera con huesos era la de los párpados, y el tronco se quedaba sin repartir)
  const L = doc.getRoot().listNodes().filter((n) => n.getSkin() && n.getMesh()), node = L.find((n) => n.getMesh().getName() === 'cuerpo' || n.getName() === 'cuerpo') || L[0], S = node.getSkin(), J = S.listJoints(), NJ = J.map(nom), ibm = S.getInverseBindMatrices().getArray();
  const K = new THREE.Matrix4().fromArray(J[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ibm.slice(0, 16))));
  const JP = {}; J.forEach((j, i) => { JP[NJ[i]] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(j.getWorldMatrix())); });
  return { node, NJ, K, JP };
}
// (de la chica al de rizos: la altura, a trozos entre articulaciones —la cadera, las tres de la columna, el hombro y la cabeza: el cuello
// no, que Meshy lo pone en la base del cuello y el de rizos a media altura—; la anchura, por la de las caderas abajo y la de los hombros
// arriba; el fondo, desde la columna)
const ALT = (C) => [C.JP.Hips.y, C.JP.Spine.y, C.JP.Spine1.y, C.JP.Spine2.y, (C.JP.LeftArm.y + C.JP.RightArm.y) / 2, C.JP.Head.y];
function mapa(A, B) {
  const ya = ALT(A), yb = ALT(B), U = ya.length - 1;
  const xa = (A.JP.LeftArm.x + A.JP.RightArm.x) / 2, xb = (B.JP.LeftArm.x + B.JP.RightArm.x) / 2;
  const hc = (C) => Math.abs(C.JP.LeftUpLeg.x - C.JP.RightUpLeg.x) / 2, hh = (C) => Math.abs(C.JP.LeftArm.x - C.JP.RightArm.x) / 2;
  const rC = hc(B) / hc(A), rH = hh(B) / hh(A), za = A.JP.Spine1.z, zb = B.JP.Spine1.z;
  return (p) => { let y; if (p.y <= ya[0]) y = yb[0] + (p.y - ya[0]) * (yb[1] - yb[0]) / (ya[1] - ya[0]);
    else if (p.y >= ya[U]) y = yb[U] + (p.y - ya[U]) * (yb[U] - yb[U - 1]) / (ya[U] - ya[U - 1]);
    else { let k = 0; while (p.y > ya[k + 1]) k++; y = yb[k] + (p.y - ya[k]) * (yb[k + 1] - yb[k]) / (ya[k + 1] - ya[k]); }
    const f = Math.min(1, Math.max(0, (p.y - ya[0]) / (ya[4] - ya[0]))), r = rC * (1 - f) + rH * f;
    return new THREE.Vector3(xb + (p.x - xa) * r, y, zb + (p.z - za)); };
}
// LA COLUMNA EN SU SITIO. Meshy pone las tres articulaciones de la columna de la chica más arriba que las del de rizos, medidas entre la
// cadera y el hombro: el pecho (Spine2) al 95 % —el de rizos, al 85—, la mitad de la espalda (Spine1) al 63 —el de rizos, al 49—. Con
// ellas así, el pecho de la chica quedaba entre dos articulaciones y doblaba por donde no dobla el de rizos. Se bajan a la misma
// proporción que en el de rizos, por la línea de su propia columna; los hijos se quedan donde estaban (TRONCO_JUNTAS=0: no se mueven)
function columna(doc, C, B) {
  const S = C.node.getSkin(), J = S.listJoints(), ibm = S.getInverseBindMatrices(), IB = ibm.getArray().slice();
  // (las otras pieles que usen estas articulaciones —los párpados, si llevan la suya—, con su enlace de antes, para rehacer también sus inversas)
  const otras = doc.getRoot().listSkins().filter((k) => k !== S).map((k) => ({ k, K: matK(k) }));
  const W = J.map((j) => new THREE.Matrix4().fromArray(j.getWorldMatrix())), K = C.K;
  const hA = (X) => (X.JP.LeftArm.y + X.JP.RightArm.y) / 2, linea = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck'].map((k) => C.JP[k]);
  const enLinea = (y) => { for (let k = 0; k < linea.length - 1; k++) { const a = linea[k], b = linea[k + 1]; if (y >= a.y && y <= b.y) return a.clone().lerp(b, (y - a.y) / (b.y - a.y)); } return null; };
  const movidos = [];
  for (const k of ['Spine', 'Spine1', 'Spine2']) { const f = (B.JP[k].y - B.JP.Hips.y) / (hA(B) - B.JP.Hips.y), y = C.JP.Hips.y + f * (hA(C) - C.JP.Hips.y), P = enLinea(y);
    if (!P) continue; const i = C.NJ.indexOf(k); W[i].setPosition(P); movidos.push(`${k} ${((C.JP[k].y - C.JP.Hips.y) / (hA(C) - C.JP.Hips.y) * 100).toFixed(0)} → ${(f * 100).toFixed(0)} %`); }
  // (cada articulación, en su padre; la inversa de enlace, de nuevo para todas: la malla no se mueve)
  const pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  J.forEach((j, i) => { const par = j.getParentNode(), Wp = par ? (J.includes(par) ? W[J.indexOf(par)] : new THREE.Matrix4().fromArray(par.getWorldMatrix())) : new THREE.Matrix4();
    const L = Wp.clone().invert().multiply(W[i]); L.decompose(pos, q, sc); j.setTranslation(pos.toArray()); j.setRotation(q.toArray()); j.setScale(sc.toArray());
    const ib = W[i].clone().invert().multiply(K); IB.set(ib.elements, i * 16); });
  ibm.setArray(IB);
  for (const { k, K: Kk } of otras) { const Jk = k.listJoints(), A = k.getInverseBindMatrices().getArray().slice(); Jk.forEach((j, i) => { const ii = J.indexOf(j); const Wj = ii >= 0 ? W[ii] : new THREE.Matrix4().fromArray(j.getWorldMatrix()); A.set(Wj.clone().invert().multiply(Kk).elements, i * 16); }); k.getInverseBindMatrices().setArray(A); }
  console.log('columna en su sitio (de la cadera al hombro): ' + movidos.join(', '));
}
const A = await io.read(ENT), Bd = await io.read(RIZOS); await Bd.transform(dequantize());
let CA = cuerpo(A); const CB = cuerpo(Bd);
if (process.env.TRONCO_JUNTAS !== '0') { columna(A, CA, CB); CA = cuerpo(A); }
const M = mapa(CA, CB);
// ---- el de rizos: dónde está cada punto y cómo reparte su tronco
const PB = [], WB = [];
for (const prim of CB.node.getMesh().listPrimitives()) { const P = prim.getAttribute('POSITION'), JO = prim.getAttribute('JOINTS_0'), WE = prim.getAttribute('WEIGHTS_0'); if (!JO) continue; const p = [], j = [], w = [];
  for (let i = 0; i < P.getCount(); i++) { JO.getElement(i, j); WE.getElement(i, w); const t = new Float32Array(TB.length); let s = 0; for (let c = 0; c < 4; c++) { const k = TB.indexOf(CB.NJ[j[c]]); if (k >= 0) { t[k] += w[c]; s += w[c]; } }
    if (s < 0.3) continue; for (let k = 0; k < t.length; k++) t[k] /= s; P.getElement(i, p); PB.push(new THREE.Vector3(...p).applyMatrix4(CB.K)); WB.push(t); } }
// (rejilla de 2 cm para buscar los cercanos)
const CEL = 0.02, rej = new Map(), clave = (x, y, z) => `${Math.floor(x / CEL)},${Math.floor(y / CEL)},${Math.floor(z / CEL)}`;
PB.forEach((p, i) => { const k = clave(p.x, p.y, p.z); if (!rej.has(k)) rej.set(k, []); rej.get(k).push(i); });
const cercanos = (q, n) => { for (let r = 1; r < 8; r++) { const L = [], cx = Math.floor(q.x / CEL), cy = Math.floor(q.y / CEL), cz = Math.floor(q.z / CEL);
  for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) { const e = rej.get(`${cx + a},${cy + b},${cz + c}`); if (e) for (const i of e) L.push([PB[i].distanceToSquared(q), i]); }
  if (L.length >= n) return L.sort((x, y) => x[0] - y[0]).slice(0, n); } return []; };
// ---- la chica: el peso de su tronco, repartido como en el de rizos
let nCam = 0, nPts = 0; const antes = {}, despues = {}; const cuenta = (o, NJ, j, w) => { let mj = -1, mw = 0; for (let c = 0; c < 4; c++) if (w[c] > mw) { mw = w[c]; mj = j[c]; } if (mw >= 0.5) o[NJ[mj]] = (o[NJ[mj]] || 0) + 1; };
const idx = Object.fromEntries(TB.map((k) => [k, CA.NJ.indexOf(k)]));
if (Object.values(idx).some((i) => i < 0)) throw new Error('faltan huesos del tronco en ' + ENT);
for (const prim of CA.node.getMesh().listPrimitives()) { const P = prim.getAttribute('POSITION'), JO = prim.getAttribute('JOINTS_0'), WE = prim.getAttribute('WEIGHTS_0'); if (!JO) continue;
  const n = P.getCount(), JA = new Uint16Array(n * 4), WA = new Float32Array(n * 4), p = [], j = [], w = [];
  for (let i = 0; i < n; i++) { JO.getElement(i, j); WE.getElement(i, w); cuenta(antes, CA.NJ, j, w);
    const resto = new Map(); let T = 0; for (let c = 0; c < 4; c++) { if (w[c] <= 0) continue; const nm = CA.NJ[j[c]]; if (TB.includes(nm)) T += w[c]; else resto.set(j[c], (resto.get(j[c]) || 0) + w[c]); }
    let nuevo = null; if (T > 0.02) { P.getElement(i, p); const q = M(new THREE.Vector3(...p).applyMatrix4(CA.K)), L = cercanos(q, 8);
      if (L.length) { const t = new Float32Array(TB.length); let sw = 0; for (const [d2, k] of L) { const ww = 1 / (Math.sqrt(d2) + 0.004); sw += ww; for (let e = 0; e < TB.length; e++) t[e] += ww * WB[k][e]; }
        nuevo = new Map(resto); TB.forEach((nm, e) => { const v = T * t[e] / sw; if (v > 1e-4) nuevo.set(idx[nm], (nuevo.get(idx[nm]) || 0) + v); }); nCam++; } }
    if (!nuevo) { for (let c = 0; c < 4; c++) { JA[i * 4 + c] = j[c]; WA[i * 4 + c] = w[c]; } }
    else { const L = [...nuevo.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4), s = L.reduce((x, y) => x + y[1], 0); L.forEach(([jj, ww], c) => { JA[i * 4 + c] = jj; WA[i * 4 + c] = ww / s; }); }
    cuenta(despues, CA.NJ, JA.subarray(i * 4, i * 4 + 4), WA.subarray(i * 4, i * 4 + 4)); nPts++; }
  prim.setAttribute('JOINTS_0', A.createAccessor().setArray(JA).setType('VEC4').setBuffer(A.getRoot().listBuffers()[0]));
  prim.setAttribute('WEIGHTS_0', A.createAccessor().setArray(WA).setType('VEC4').setBuffer(A.getRoot().listBuffers()[0])); }
await io.write(SAL, A);
const fila = (o) => TB.map((k) => `${k} ${o[k] || 0}`).join(', ');
console.log(`tronco como el de rizos: ${nCam} de ${nPts} puntos repartidos\n  antes (puntos que van sobre todo con cada hueso): ${fila(antes)}\n  ahora: ${fila(despues)}\n→ ${SAL}`);
