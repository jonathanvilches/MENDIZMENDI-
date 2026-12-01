// LOS HUESOS DE GIRO, MOVIDOS EN CADA FOTOGRAMA (para el cuerpo nuevo; luego, al juego). Los movimientos no los traen: en
// cada fotograma, después de colocar el esqueleto,
//  - el del brazo (ArmTwist, cerca del hombro) gira al revés la mitad de lo que el brazo gira sobre su propio eje: así el
//    hombro gira la mitad y el codo todo;
//  - el del antebrazo (ForeArmTwist, de la mitad a la muñeca) gira la mitad de lo que gira la mano sobre el antebrazo.
// El giro sobre el eje se saca del giro de cada hueso respecto a su reposo (la parte que gira sobre el eje del hueso).
import * as THREE from 'three';
const giroSobre = (q, eje) => { const d = q.x * eje.x + q.y * eje.y + q.z * eje.z; const t = new THREE.Quaternion(eje.x * d, eje.y * d, eje.z * d, q.w); return t.length() < 1e-8 ? new THREE.Quaternion() : t.normalize(); };
const angulo = (t, eje) => { const s = t.x * eje.x + t.y * eje.y + t.z * eje.z; return 2 * Math.atan2(s, t.w); };
export function preparaGiros(root) {
  const B = {}; root.traverse(o => { if (o.isBone) B[o.name.replace(/^mixamorig:?/, '')] = o; });
  const L = [];
  // LAS CLAVÍCULAS. Los movimientos del juego traen giros de clavícula sin sentido (hasta 130° sobre su propio eje, y al
  // andar y correr las dos bajan 3,5 cm): en el pelotari de siempre no se veían, porque su clavícula no mueve piel. Aquí
  // sí: retorcían y bajaban el hombro. En cada fotograma, el brazo se queda con la orientación que trae el movimiento,
  // la clavícula vuelve a su reposo y solo sube con el brazo, como el omóplato: un cuarto de lo que el brazo se aparta de
  // su reposo pasados 15°, respecto al pecho
  root.updateMatrixWorld(true);
  const CL = [];
  for (const s of ['Left', 'Right']) {
    const sh = B[s + 'Shoulder'], arm = B[s + 'Arm'], fa = B[s + 'ForeArm'], ch = sh && sh.parent;
    if (!sh || !arm || !fa || !ch) continue;
    const dir = () => { const a = new THREE.Vector3(), b = new THREE.Vector3(); arm.getWorldPosition(a); fa.getWorldPosition(b); return b.sub(a).normalize().applyQuaternion(ch.getWorldQuaternion(new THREE.Quaternion()).invert()); };
    CL.push({ sh, arm, ch, q0: sh.quaternion.clone(), d0: dir(), dir });
  }
  L.clav = CL;
  // EL DELTOIDES: gira la mitad que el brazo (respecto a su reposo, los dos hijos de la clavícula y orientados igual)
  // LA RÓTULA DEL HOMBRO (tools/blender/rotula-hombro.py): tres huesos en la cabeza del húmero, hijos de la clavícula,
  // que giran ¼, ½ y ¾ de lo que gira el brazo respecto a su reposo (los dos con el mismo padre y el mismo reposo)
  L.rot = [];
  for (const s of ['Left', 'Right']) { const arm = B[s + 'Arm']; if (!arm) continue;
    // (solo la dirección del brazo, sin su giro sobre el eje: el columpio respecto al reposo, en el marco de la clavícula)
    const fa = B[s + 'ForeArm'], e = fa.position.clone().normalize(), a0 = e.clone().applyQuaternion(arm.quaternion);
    [1, 2, 3].forEach(k => { const r = B[s + 'Rotula' + k]; if (r) L.rot.push({ r, arm, e, a0, f: k / 4, q0: r.quaternion.clone() }); }); }
  L.delt = [];
  for (const s of ['Left', 'Right']) { const d = B[s + 'Deltoid'], arm = B[s + 'Arm']; if (d && arm) L.delt.push({ d, arm, qd0: d.quaternion.clone(), iqa0: arm.quaternion.clone().invert() }); }
  for (const s of ['Left', 'Right']) {
    const arm = B[s + 'Arm'], at = B[s + 'ArmTwist'], fa = B[s + 'ForeArm'], ft = B[s + 'ForeArmTwist'], h = B[s + 'Hand'];
    // (el giro del brazo sobre su eje, repartido a lo largo del brazo: junto al hombro, nada —ArmTwist lo deshace entero—; los
    // huesos de giro del brazo dejan ¼, ½ y ¾; en el codo, entero. Sin ellos, como antes: el de giro deshace la mitad)
    const conGiros = !!B[s + 'BrazoGiro1'];
    if (arm && at && fa) L.push({ hueso: arm, giro: at, q0: arm.quaternion.clone(), qg0: at.quaternion.clone(), eje: fa.position.clone().normalize(), k: conGiros ? -1 : -0.5 });
    if (arm && fa) [1, 2, 3].forEach(k => { const g_ = B[s + 'BrazoGiro' + k]; if (g_) L.push({ hueso: arm, giro: g_, q0: arm.quaternion.clone(), qg0: g_.quaternion.clone(), eje: fa.position.clone().normalize(), k: -(1 - k / 4) }); });
    if (h && ft && fa) {
      // (el eje del antebrazo visto desde la mano y desde el hueso de giro)
      const qh0 = h.quaternion.clone(), ejeM = h.position.clone().normalize().applyQuaternion(qh0.clone().invert());
      L.push({ hueso: h, giro: ft, q0: qh0, qg0: ft.quaternion.clone(), eje: ejeM, ejeG: h.position.clone().normalize().applyQuaternion(ft.quaternion.clone().invert()), k: 0.5 });
    }
  }
  for (const c of L) { c.iq0 = c.q0.clone().invert(); c.ejeG = c.ejeG || c.eje.clone().applyQuaternion(c.qg0.clone().invert()); }
  return L;
}
const _d = new THREE.Quaternion(), _r = new THREE.Quaternion();
const _qa = new THREE.Quaternion(), _qs = new THREE.Quaternion(), _e = new THREE.Vector3();
export function mueveGiros(L) {
  for (const c of L.clav || []) {
    c.arm.parent.updateWorldMatrix(true, false); c.arm.updateWorldMatrix(false, false);
    c.arm.getWorldQuaternion(_qa);                                   // (la orientación del brazo que trae el movimiento)
    const d1 = c.dir(); const ang = Math.max(0, c.d0.angleTo(d1) * 180 / Math.PI - 15) / 4;
    c.sh.quaternion.copy(c.q0);
    if (ang > 0) { _e.crossVectors(c.d0, d1); if (_e.lengthSq() > 1e-10) c.sh.quaternion.premultiply(_r.setFromAxisAngle(_e.normalize(), ang * Math.PI / 180)); }
    c.sh.updateWorldMatrix(false, false); c.sh.getWorldQuaternion(_qs);
    c.arm.quaternion.copy(_qs.invert().multiply(_qa));               // (el brazo, igual de orientado que antes)
  }
  // (el deltoides: la mitad del giro del brazo respecto a su reposo, medido en el marco de la clavícula —no depende de cómo
  // estén orientados los dos huesos—, aplicada sobre el reposo del deltoides)
  for (const c of L.rot || []) { _e.copy(c.e).applyQuaternion(c.arm.quaternion); _r.setFromUnitVectors(c.a0, _e); _d.identity().slerp(_r, c.f); c.r.quaternion.copy(c.q0).premultiply(_d); }
  for (const c of L.delt || []) { _d.copy(c.arm.quaternion).multiply(c.iqa0); _r.identity().slerp(_d, 0.5); c.d.quaternion.copy(_r).multiply(c.qd0); }
  for (const c of L) {
    _d.copy(c.iq0).multiply(c.hueso.quaternion); if (_d.w < 0) _d.set(-_d.x, -_d.y, -_d.z, -_d.w);   // (su giro respecto al reposo, en su propio marco; el mismo giro contado por el lado corto: si no, -20° salían como 340°)
    const a = angulo(giroSobre(_d, c.eje), c.eje) * c.k;
    c.giro.quaternion.copy(c.qg0).multiply(_r.setFromAxisAngle(c.ejeG, a));
  }
}

// LA FUERZA DE LA PIEL MEZCLADA EN CADA HOMBRO (dqs.js): entera mientras el brazo se aparta de su reposo hasta A1 grados;
// de ahí a A2, baja hasta MIN —con el brazo arriba del todo el deltoides se recoge, y la piel que gira como una bola lo
// dejaba como una pelota—
export function fuerzaMezcla(L, U, MIN = 0.5, A1 = 110, A2 = 170) {
  if (!U || !U.value) return;
  for (const c of L.clav || []) {
    const ang = c.d0.angleTo(c.dir()) * 180 / Math.PI, u = Math.min(1, Math.max(0, (ang - A1) / (A2 - A1))), f = 1 - (1 - MIN) * u * u * (3 - 2 * u);
    if (/Left/.test(c.sh.name)) U.value.x = f; else U.value.y = f;
  }
}
