// EL PECHO DE LAS PELOTARIS, UN POCO MENOS ADELANTADO (10 dic 2026). El autor, viendo a la primera chica con los golpes del de rizos:
// «los brazos atraviesan el cuerpo… reducimos un poco los pechos para que no choquen con los brazos». Medido en reposo: el pecho de la
// chica salía unos 2 cm más por delante que el del de rizos (13 cm por delante de la columna, frente a 11), y los brazos de sus golpes,
// pensados para él, lo atravesaban. Aquí, solo en la franja del pecho (de PECHO_BAJO a PECHO_ALTO alrededor del hueso Spine2 y a menos de
// PECHO_ANCHO del centro), lo que sale por delante de la línea de la tripa (PECHO_BASE) se acerca a ella hasta dejar PECHO_K de lo que
// salía; los bordes de la franja, en suave, sin escalón. Las normales de los puntos movidos se recalculan con sus caras (soldando los
// puntos repetidos de las costuras de la textura, para que no salga una raya).
// Uso: node tools/pelotari-pecho.mjs <entrada.glb> <salida.glb>   [PECHO_K=0.45] [PECHO_BASE=0.105] (metros, por delante de la cadera)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import * as THREE from 'three';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const [,, ENT, SAL] = process.argv, K_ = +(process.env.PECHO_K ?? 0.45), BASE = +(process.env.PECHO_BASE ?? 0.105);
const BAJO = +(process.env.PECHO_BAJO ?? 0.14), ALTO = +(process.env.PECHO_ALTO ?? 0.05), ANCHO = +(process.env.PECHO_ANCHO ?? 0.16);
const d = await io.read(ENT), R = d.getRoot();
const node = R.listNodes().find((n) => n.getSkin() && n.getMesh()?.getName() === 'cuerpo'); if (!node) throw new Error('sin malla «cuerpo»');
const S = node.getSkin(), J = S.listJoints(), NJ = J.map((j) => j.getName().replace(/^mixamorig:/, '')), ibm = S.getInverseBindMatrices().getArray();
const K = new THREE.Matrix4().fromArray(J[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ibm.slice(0, 16)))), Ki = K.clone().invert();
const JP = {}; J.forEach((j, i) => { JP[NJ[i]] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(j.getWorldMatrix())); });
const frente = Math.sign(JP.LeftToeBase.z - JP.LeftFoot.z) || 1, y0 = JP.Spine2.y, xc = JP.Spine2.x, zc = JP.Hips.z;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let movidos = 0, maxAntes = 0, maxDespues = 0;
for (const p of node.getMesh().listPrimitives()) {
  const P = p.getAttribute('POSITION'), a = P.getArray(), n = a.length / 3, jo = p.getAttribute('JOINTS_0').getArray(), we = p.getAttribute('WEIGHTS_0').getArray(), v = new THREE.Vector3(), cambia = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    let t = 0; for (let c = 0; c < 4; c++) if (/^(Spine|Spine1|Spine2|Neck|Hips)$/.test(NJ[jo[i * 4 + c]])) t += we[i * 4 + c]; if (t < 0.5) continue;   // (solo el tronco: ni brazos ni cabeza)
    v.set(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]).applyMatrix4(K);
    const z = (v.z - zc) * frente, dy = v.y - y0, dx = Math.abs(v.x - xc); if (z <= BASE || dy < -BAJO - 0.04 || dy > ALTO + 0.04 || dx > ANCHO + 0.03) continue;
    // (cuánto se aplica: entero dentro de la franja, en suave en sus bordes y según lo que pesa el tronco)
    const w = sm(-BAJO - 0.04, -BAJO, dy) * (1 - sm(ALTO, ALTO + 0.04, dy)) * (1 - sm(ANCHO, ANCHO + 0.03, dx)) * sm(0.5, 0.8, t); if (w <= 0) continue;
    maxAntes = Math.max(maxAntes, z); const z2 = BASE + (z - BASE) * (1 - w * (1 - K_)); maxDespues = Math.max(maxDespues, z2);
    v.z = zc + z2 * frente; v.applyMatrix4(Ki); a[i * 3] = v.x; a[i * 3 + 1] = v.y; a[i * 3 + 2] = v.z; cambia[i] = 1; movidos++;
  }
  P.setArray(a);
  // (las normales de lo movido, de sus caras, soldando los puntos que comparten sitio —las costuras de la textura—)
  const N = p.getAttribute('NORMAL'); if (!N) continue; const na = N.getArray(), I = p.getIndices().getArray(), clave = (i) => `${a[i * 3].toFixed(5)},${a[i * 3 + 1].toFixed(5)},${a[i * 3 + 2].toFixed(5)}`;
  const acc = new Map(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), fn = new THREE.Vector3();
  const cerca = new Set(); for (let i = 0; i < n; i++) if (cambia[i]) cerca.add(clave(i));
  for (let t = 0; t < I.length; t += 3) { const ids = [I[t], I[t + 1], I[t + 2]]; const ks = ids.map(clave); if (!ks.some((k) => cerca.has(k))) continue;
    A.fromArray(a, ids[0] * 3); B.fromArray(a, ids[1] * 3); C.fromArray(a, ids[2] * 3); fn.subVectors(C, B).cross(A.clone().sub(B));
    for (const k of ks) { if (!cerca.has(k)) continue; const s = acc.get(k) || new THREE.Vector3(); s.add(fn); acc.set(k, s); } }
  for (let i = 0; i < n; i++) { const s = acc.get(clave(i)); if (!s || s.lengthSq() < 1e-20) continue; s.normalize(); na[i * 3] = s.x; na[i * 3 + 1] = s.y; na[i * 3 + 2] = s.z; }
  N.setArray(na);
}
await io.write(SAL, d);
console.log(`pecho: ${movidos} puntos; lo más adelantado, de ${(maxAntes * 100).toFixed(1)} a ${(maxDespues * 100).toFixed(1)} cm por delante de la cadera (línea de la tripa a ${(BASE * 100).toFixed(1)})`);
