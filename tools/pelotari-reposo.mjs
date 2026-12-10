// EL REPOSO DEL PELOTARI NUEVO, COMO EL DEL DE RIZOS (10 dic 2026). El autor, con la primera chica: «no veo que las piernas sean
// iguales. Hay movimientos que los veo más raros. Comprueba que son exactamente igual… Es que si no, no podemos continuar».
// Los movimientos se pasan del de rizos al nuevo como giros desde el reposo (tools/pelotari-clips.mjs: Qd = Qs · Qs0⁻¹ · Qd0). Si el
// nuevo está de pie de otra manera —Meshy dejó a la primera chica con los muslos 7° más abiertos, las espinillas 5° más cerradas y los
// brazos 7° más pegados—, esa diferencia sale igual en cada fotograma de cada movimiento (medido: tools/pelotari-compara.mjs).
// Aquí, antes de pasarle los movimientos, se le pone de pie exactamente como el de rizos: cada tramo de brazos y piernas —brazo,
// antebrazo, muslo y espinilla— se gira lo justo para que apunte adonde apunta el del de rizos en su reposo (de padres a hijos); los
// pies vuelven a mirar adonde miraban (planos en el suelo); las manos y los dedos siguen a su antebrazo. La malla se lleva a esa postura con sus mismos pesos —como si el juego la
// moviera— y queda atada ahí: el reposo nuevo es el del de rizos, con los largos de hueso y el cuerpo de cada uno.
// Uso: node tools/pelotari-reposo.mjs <nuevo.glb (sin movimientos: tacos.glb)> <de-rizos.glb> <salida.glb>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import * as THREE from 'three';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [,, ENT, RIZOS, SAL] = process.argv;
const D = await io.read(ENT), RD = D.getRoot(), S = await io.read(RIZOS), RS = S.getRoot();
const limpio = (n) => (n || '').replace(/^mixamorig:?/, '');
const porN = new Map(RD.listNodes().map((n) => [limpio(n.getName()), n])), porS = new Map(RS.listNodes().map((n) => [limpio(n.getName()), n]));
const M = (n) => new THREE.Matrix4().fromArray(n.getWorldMatrix());
const pos = (n) => new THREE.Vector3().setFromMatrixPosition(M(n));
const qMundo = (n) => { const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); M(n).decompose(p, q, s); return q; };
const padre = new Map(); for (const n of RD.listNodes()) for (const c of n.listChildren()) padre.set(c, n);
// (gira un nodo en el mundo: su giro local nuevo, con el padre ya girado)
const ponMundo = (n, qW) => { const p = padre.get(n), qp = p ? qMundo(p) : new THREE.Quaternion(); n.setRotation(qp.invert().multiply(qW).normalize().toArray()); };

// (la piel antes de tocar nada: el reposo de cada junta en el mundo)
const pieles = RD.listSkins(), juntas = [...new Set(pieles.flatMap((s) => s.listJoints()))], M0 = new Map(juntas.map((j) => [j, M(j)]));
const giro0 = new Map([...porN].map(([k, n]) => [k, qMundo(n)]));
// (solo los tramos de brazos y piernas, que van de articulación a articulación: en la espalda, el cuello y las clavículas, Meshy pone
// las juntas en otro sitio —más delante o más atrás— y alinearlas doblaba el tronco en zigzag; allí basta con el mismo giro desde el
// reposo, que ya los deja igual: la espalda, a 1,3° del de rizos)
const REGLAS = ['Left', 'Right'].flatMap((s) => [[s + 'Arm', s + 'ForeArm'], [s + 'ForeArm', s + 'Hand'], [s + 'UpLeg', s + 'Leg'], [s + 'Leg', s + 'Foot']]);
const RESTAURA = { LeftLeg: ['LeftFoot'], RightLeg: ['RightFoot'] };
const informe = [];
for (const [a, b] of REGLAS) {
  const na = porN.get(a), nb = porN.get(b), sa = porS.get(a), sb = porS.get(b);
  if (!na || !nb || !sa || !sb) { informe.push(`${a}: falta`); continue; }
  const d = pos(nb).sub(pos(na)).normalize(), u = pos(sb).sub(pos(sa)).normalize(), R = new THREE.Quaternion().setFromUnitVectors(d, u);
  informe.push(`${a} ${(d.angleTo(u) * 180 / Math.PI).toFixed(1)}°`);
  ponMundo(na, R.multiply(qMundo(na)));
  for (const k of RESTAURA[a] || []) ponMundo(porN.get(k), giro0.get(k).clone());
}
// (el deltoides va colocado como el brazo, los dos hijos de la clavícula: tools/pelotari-huesos.mjs)
for (const s of ['Left', 'Right']) { const de = porN.get(s + 'Deltoid'), ar = porN.get(s + 'Arm'); if (de && ar) de.setTranslation(ar.getTranslation()).setRotation(ar.getRotation()).setScale(ar.getScale()); }

// (la malla, a la postura nueva con sus pesos: v' = Σ w · M'·M0⁻¹ · v; y atada ahí)
const delta = new Map(juntas.map((j) => [j, M(j).multiply(M0.get(j).clone().invert())]));
const hechos = new Set(); let puntos = 0;
for (const node of RD.listNodes().filter((n) => n.getSkin() && n.getMesh())) {
  const J = node.getSkin().listJoints();
  for (const prim of node.getMesh().listPrimitives()) {
    const P = prim.getAttribute('POSITION'), N = prim.getAttribute('NORMAL'), JS = prim.getAttribute('JOINTS_0'), WS = prim.getAttribute('WEIGHTS_0');
    if (!P || !JS || !WS || hechos.has(P)) continue; hechos.add(P); if (N) hechos.add(N);
    const v = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Matrix4(), e = new THREE.Matrix4(), j4 = [], w4 = [], nm = new THREE.Matrix3();
    for (let i = 0; i < P.getCount(); i++) {
      JS.getElement(i, j4); WS.getElement(i, w4); m.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0); let tw = 0;
      for (let k = 0; k < 4; k++) { if (!w4[k]) continue; e.copy(delta.get(J[j4[k]])); for (let c = 0; c < 16; c++) m.elements[c] += e.elements[c] * w4[k]; tw += w4[k]; }
      if (tw < 1e-6) continue; if (Math.abs(tw - 1) > 1e-4) for (let c = 0; c < 16; c++) m.elements[c] /= tw;
      P.setElement(i, v.fromArray(P.getElement(i, [])).applyMatrix4(m).toArray());
      if (N) { nm.setFromMatrix4(m); N.setElement(i, n.fromArray(N.getElement(i, [])).applyMatrix3(nm).normalize().toArray()); }
      puntos++;
    }
  }
}
for (const sk of pieles) { const ibm = sk.getInverseBindMatrices(), a = new Float32Array(sk.listJoints().length * 16); sk.listJoints().forEach((j, i) => a.set(M(j).invert().toArray(), i * 16)); ibm.setArray(a); }
// (comprobación: cada tramo, adonde apunta ahora respecto al de rizos)
const queda = REGLAS.map(([a, b]) => porN.get(a) && porS.get(b) ? (pos(porN.get(b)).sub(pos(porN.get(a))).normalize().angleTo(pos(porS.get(b)).sub(pos(porS.get(a))).normalize()) * 180 / Math.PI) : 0);
await io.write(SAL, D);
console.log('reposo como el de rizos:', informe.join(', '));
console.log(`hecho: ${puntos} puntos llevados; lo que queda de diferencia, como mucho ${Math.max(...queda).toFixed(2)}° → ${SAL}`);
