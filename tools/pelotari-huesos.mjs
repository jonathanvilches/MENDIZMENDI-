// LOS HUESOS DE GIRO Y EL DELTOIDES, COMO EL DE RIZOS (10 dic 2026). El autor: «todos los prototipos tienen que ser iguales». El esqueleto
// de Meshy de un pelotari nuevo no trae los huesos que el de rizos tiene en los brazos, y sin ellos el juego no lo trata igual: el cuerpo
// que no se atraviesa al hornear los golpes (pelotaMoves.js, volumenCuerpo: solo con hueso de giro en el antebrazo —«veo que los brazos
// atraviesan el cuerpo»—), el antebrazo que gira sin estrujarse (girosCuerpo.js) y el hombro que no se hunde. Aquí se le ponen, igual
// que los suyos (medidos en src/assets/meshy/pelotari_nuevo.glb):
//  · ArmTwist: hijo del brazo, en el hombro y sin giro propio;
//  · Deltoid: hijo de la clavícula, con la misma colocación que el brazo en reposo;
//  · ForeArmTwist: hijo del antebrazo, al 54 % de su largo y sin giro propio;
// y el peso de cada punto del brazo y del antebrazo se reparte entre el hueso de siempre y los nuevos según por dónde va a lo largo del
// brazo, con el mismo reparto medio que el de rizos (las tablas de abajo, sacadas de su malla). Cada punto, con sus 4 huesos de más peso.
// Uso: node tools/pelotari-huesos.mjs <entrada.glb> <salida.glb>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import * as THREE from 'three';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const [,, ENT, SAL] = process.argv;
const d = await io.read(ENT), R = d.getRoot(), buf = R.listBuffers()[0];
const nom = (n) => n.getName().replace(/^mixamorig:/, ''), por = new Map(R.listNodes().map((n) => [nom(n), n]));
const pref = R.listNodes().find((n) => /^mixamorig:/.test(n.getName())) ? 'mixamorig:' : '';
if (por.has('LeftForeArmTwist')) { console.log('ya tiene los huesos de giro'); await io.write(SAL, d); process.exit(0); }
// (el reparto del de rizos: a lo largo del brazo —0 en el hombro, 1 en el codo— y del antebrazo —0 en el codo, 1 en la muñeca—)
const T_BRAZO = [[-0.4, 0.13, 0.67, 0.21], [-0.3, 0.28, 0.36, 0.36], [-0.2, 0.22, 0.25, 0.53], [-0.1, 0.13, 0.21, 0.65], [0, 0.13, 0.15, 0.72], [0.1, 0.25, 0.10, 0.65],
  [0.2, 0.44, 0.05, 0.51], [0.3, 0.61, 0.04, 0.36], [0.4, 0.79, 0.05, 0.17], [0.5, 0.92, 0.02, 0.06], [0.6, 0.98, 0.01, 0.01], [1.0, 0.98, 0.02, 0.0]];
const T_ANTE = [[0.1, 0], [0.2, 0.02], [0.3, 0.08], [0.4, 0.17], [0.5, 0.33], [0.6, 0.49], [0.7, 0.67], [0.8, 0.84], [0.9, 0.94], [1.0, 1.0]];
const tabla = (T, t) => { if (t <= T[0][0]) return T[0].slice(1); for (let i = 1; i < T.length; i++) if (t <= T[i][0]) { const f = (t - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[i].slice(1).map((x, k) => T[i - 1][k + 1] + (x - T[i - 1][k + 1]) * f); } return T[T.length - 1].slice(1); };
const W = (n) => new THREE.Matrix4().fromArray(n.getWorldMatrix()), P = (n) => new THREE.Vector3().setFromMatrixPosition(W(n));
// (los huesos nuevos)
const nuevos = {};
for (const L of ['Left', 'Right']) {
  const sh = por.get(L + 'Shoulder'), arm = por.get(L + 'Arm'), fa = por.get(L + 'ForeArm'), hand = por.get(L + 'Hand');
  const tw = d.createNode(pref + L + 'ArmTwist').setTranslation([0, 0, 0]).setRotation([0, 0, 0, 1]); arm.addChild(tw);
  const de = d.createNode(pref + L + 'Deltoid').setTranslation(arm.getTranslation()).setRotation(arm.getRotation()).setScale(arm.getScale()); sh.addChild(de);
  const ht = hand.getTranslation(), ft = d.createNode(pref + L + 'ForeArmTwist').setTranslation([ht[0] * 0.54, ht[1] * 0.54, ht[2] * 0.54]).setRotation([0, 0, 0, 1]); fa.addChild(ft);
  nuevos[L] = { arm, fa, hand, tw, de, ft };
}
// (en la piel: los huesos nuevos al final de la lista, con su matriz de reposo)
const node = R.listNodes().find((n) => n.getSkin() && n.getMesh()?.getName() === 'cuerpo'); const skin = node.getSkin();
const ibmA = skin.getInverseBindMatrices(), ibm0 = Array.from(ibmA.getArray());
for (const L of ['Left', 'Right']) for (const k of ['tw', 'de', 'ft']) { skin.addJoint(nuevos[L][k]); ibm0.push(...W(nuevos[L][k]).invert().toArray()); }
ibmA.setArray(new Float32Array(ibm0));
const J = skin.listJoints(), idx = new Map(J.map((j, i) => [j, i]));
const K = W(J[0]).multiply(new THREE.Matrix4().fromArray(ibm0.slice(0, 16)));
let tocados = 0;
for (const prim of node.getMesh().listPrimitives()) {
  const a = prim.getAttribute('POSITION').getArray(), JA = prim.getAttribute('JOINTS_0'), WA = prim.getAttribute('WEIGHTS_0');
  let jo = JA.getArray(); const we = WA.getArray(); if (jo instanceof Uint8Array && J.length > 255) jo = new Uint16Array(jo);
  const v = new THREE.Vector3();
  for (let i = 0; i < a.length / 3; i++) {
    const m = new Map(); for (let c = 0; c < 4; c++) if (we[i * 4 + c] > 0) m.set(jo[i * 4 + c], (m.get(jo[i * 4 + c]) || 0) + we[i * 4 + c]);
    let cambia = false; v.set(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]).applyMatrix4(K);
    for (const L of ['Left', 'Right']) { const N = nuevos[L], ia = idx.get(N.arm), ifa = idx.get(N.fa);
      if (m.has(ia)) { const A = P(N.arm), E = P(N.fa), t = v.clone().sub(A).dot(E.clone().sub(A).normalize()) / A.distanceTo(E), [ka, kt, kd] = tabla(T_BRAZO, t), w = m.get(ia), s = ka + kt + kd;
        m.set(ia, w * ka / s); m.set(idx.get(N.tw), (m.get(idx.get(N.tw)) || 0) + w * kt / s); m.set(idx.get(N.de), (m.get(idx.get(N.de)) || 0) + w * kd / s); cambia = true; }
      if (m.has(ifa)) { const E = P(N.fa), H = P(N.hand), t = v.clone().sub(E).dot(H.clone().sub(E).normalize()) / E.distanceTo(H), [kt] = tabla(T_ANTE, t), w = m.get(ifa);
        m.set(ifa, w * (1 - kt)); m.set(idx.get(N.ft), (m.get(idx.get(N.ft)) || 0) + w * kt); cambia = true; } }
    if (!cambia) continue; tocados++;
    const top = [...m].filter(([, w]) => w > 1e-4).sort((x, y) => y[1] - x[1]).slice(0, 4), s = top.reduce((x, [, w]) => x + w, 0);
    for (let c = 0; c < 4; c++) { jo[i * 4 + c] = top[c] ? top[c][0] : 0; we[i * 4 + c] = top[c] ? top[c][1] / s : 0; }
  }
  JA.setArray(jo); WA.setArray(we);
}
await io.write(SAL, d);
console.log(`huesos de giro y deltoides puestos (${J.length} huesos); ${tocados} puntos de los brazos con su peso repartido`);
