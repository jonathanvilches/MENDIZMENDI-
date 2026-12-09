// EL DELTOIDES DEL PELOTARI DE RIZOS (9 dic 2026). El autor: «Cuando levanta los brazos en la celebración… es como si se quedara sin
// hombros»; «no se tiene que doblar, se tiene que mantener el hombro tal cual… soluciónalo». El modelo no traía hueso de deltoides: la piel
// del hombro iba repartida entre el pecho (la espalda alta y la clavícula) y el brazo, y con el brazo arriba —150° o más de giro— toda esa
// vuelta la tenía que hacer de golpe una franja de piel: se plegaba en «V» por delante y por detrás del hombro y el hombro desaparecía.
// Aquí, en cada lado:
//  1. UN HUESO NUEVO, el deltoides (mixamorig:LeftDeltoid / RightDeltoid): hijo de la clavícula, en la articulación del hombro y orientado
//     como el brazo. El juego ya sabe moverlo (actors/girosCuerpo.js, «el deltoides»): gira la mitad que el brazo.
//  2. LA PIEL DE ALREDEDOR DE LA ARTICULACIÓN, EN PARTE A ÉL: los puntos cerca de la cabeza del húmero —el hombro redondo, la axila y el
//     arranque de la manga— pasan una parte de sus pesos al deltoides, más cuanto más cerca de la articulación (una campana a lo largo del
//     brazo) y solo los que ya iban algo con el brazo o la clavícula (el pecho y la espalda, no). Así la vuelta se reparte en dos mitades
//     —del pecho al deltoides y del deltoides al brazo— y el hombro conserva su forma redonda en cualquier postura.
// La forma de la malla no se toca. La usa tools/pelotari-trasplante.mjs con DELTOIDES=1.
import * as THREE from 'three';

const nom = (n) => n.getName().replace(/^mixamorig:?/, '');
const M4 = (a) => new THREE.Matrix4().fromArray(a);

export function deltoides(doc, { log = console.log, pico = +(process.env.DELT_PICO || 0.55), ancho = +(process.env.DELT_ANCHO || 0.065), radio = +(process.env.DELT_RADIO || 0.13) } = {}) {
  const R = doc.getRoot();
  const node = R.listNodes().find((n) => n.getSkin() && n.getMesh()?.getName().replace(/\.\d+$/, '') === 'cuerpo');
  const S = node.getSkin(), J = S.listJoints(), NJ = J.map(nom);
  if (NJ.includes('LeftDeltoid')) { log('deltoides: ya los tiene'); return; }
  const ibm0 = S.getInverseBindMatrices().getArray(), K = M4(J[0].getWorldMatrix()).multiply(M4(Array.from(ibm0.slice(0, 16)))), Ki = K.clone().invert();
  const nuevos = [];
  for (const L of ['Left', 'Right']) {
    const sh = J[NJ.indexOf(L + 'Shoulder')], arm = J[NJ.indexOf(L + 'Arm')], fa = J[NJ.indexOf(L + 'ForeArm')]; if (!sh || !arm || !fa) continue;
    const pre = arm.getName().match(/^mixamorig:?/)?.[0] || '';
    const d = doc.createNode(pre + L + 'Deltoid').setTranslation(arm.getTranslation()).setRotation(arm.getRotation()).setScale(arm.getScale());
    sh.addChild(d);
    const A = new THREE.Vector3().setFromMatrixPosition(M4(arm.getWorldMatrix())), F = new THREE.Vector3().setFromMatrixPosition(M4(fa.getWorldMatrix()));
    nuevos.push({ L, d, A, eje: F.clone().sub(A).normalize(), iArm: NJ.indexOf(L + 'Arm'), iTw: NJ.indexOf(L + 'ArmTwist'), iSh: NJ.indexOf(L + 'Shoulder') });
  }
  // (los huesos nuevos, al final de la piel, con su matriz de reposo en el mismo espacio de la malla: inversa(mundo)·K)
  const ibm = new Float32Array((J.length + nuevos.length) * 16); ibm.set(ibm0);
  nuevos.forEach((n, k) => { S.addJoint(n.d); n.idx = J.length + k; ibm.set(M4(n.d.getWorldMatrix()).invert().multiply(K).elements, n.idx * 16); });
  S.getInverseBindMatrices().setArray(ibm);
  // (la piel: en cada trozo del cuerpo, cada punto cerca de un hombro)
  const v = new THREE.Vector3(); let tocados = 0, maxD = 0;
  for (const p of node.getMesh().listPrimitives()) {
    const PO = p.getAttribute('POSITION'), JO = p.getAttribute('JOINTS_0'), WE = p.getAttribute('WEIGHTS_0'); if (!JO || !WE) continue;
    const po = PO.getArray(), jo = JO.getArray(), we = WE.getArray(), n = PO.getCount();
    for (let i = 0; i < n; i++) {
      v.set(po[i * 3], po[i * 3 + 1], po[i * 3 + 2]).applyMatrix4(K);
      for (const h of nuevos) {
        const r = v.clone().sub(h.A), along = r.dot(h.eje), rad = r.clone().addScaledVector(h.eje, -along).length();
        if (along < -0.12 || along > 0.16 || rad > radio + 0.04) continue;
        // (cuánto va ya con el brazo o la clavícula: el pecho y la espalda, que no se muevan con el deltoides)
        let wb = 0; for (let c = 0; c < 4; c++) { const j = jo[i * 4 + c]; if (j === h.iArm || j === h.iTw || j === h.iSh) wb += we[i * 4 + c]; }
        const campana = Math.exp(-(((along - 0.01) / ancho) ** 2)), cerca = Math.min(1, Math.max(0, (radio + 0.04 - rad) / 0.04));
        const dw = pico * campana * cerca * Math.min(1, wb * 1.6); if (dw < 0.02) continue;
        // (los pesos de ahora, por (1 - dw); el deltoides, dw; si no cabe en cuatro, fuera el más pequeño)
        const m = new Map(); for (let c = 0; c < 4; c++) { const w = we[i * 4 + c]; if (w > 0) m.set(jo[i * 4 + c], (m.get(jo[i * 4 + c]) || 0) + w * (1 - dw)); }
        m.set(h.idx, (m.get(h.idx) || 0) + dw);
        const top = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4), s = top.reduce((a, [, w]) => a + w, 0) || 1;
        for (let c = 0; c < 4; c++) { jo[i * 4 + c] = top[c] ? top[c][0] : 0; we[i * 4 + c] = top[c] ? top[c][1] / s : 0; }
        tocados++; maxD = Math.max(maxD, dw); break;
      }
    }
    JO.setArray(jo); WE.setArray(we);
  }
  log(`deltoides: ${nuevos.length} huesos nuevos; ${tocados} puntos del hombro con parte de su peso en ellos (como mucho ${(maxD * 100).toFixed(0)} %)`);
}
