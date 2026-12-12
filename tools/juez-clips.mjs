// LOS MOVIMIENTOS DE UN JUEZ NUEVO, CON SU PROPIO CUERPO (10 dic 2026). El autor: «la jueza simplemente camina, lanza la chapa, levanta la
// mano y poco más… tú ya tienes que saber cada personaje cuáles son sus movimientos». El juez no lleva los clips del pelotari: con su
// esqueleto de Meshy (los dedos, los párpados y la boca ya puestos con tools/blender/meshy-dedos-completos.py, parpados.py y boca.py)
// se le ponen solo los suyos, con los nombres que el juego busca para los jueces (MESHY_BY.pelotari en src/actors/glbChar.js):
//  · Walk y Run: los de andar y correr que trae su esqueleto de Meshy, pasados hueso a hueso (Meshy y Blender orientan distinto los
//    huesos: cada giro se lleva con la diferencia de los dos reposos, la del hueso y la de su padre);
//  · Fist: de pie, con los brazos caídos a los lados (de 0 a 0,15 s, lo que el juego usa para estar quieto) y el saludo a la grada
//    con la derecha (de 0,15 a 1,4 s, el «Wave» del juego en la salida y al final del partido).
// Levantar el brazo en la falta, pasar la pelota y echar la chapa los hace el juego encima de esto (game/fronton.js, brazoJuez,
// lanzaJuez y sostieneJuez), girando los huesos del brazo derecho.
// (12 dic 2026: Y SUS MOVIMIENTOS DE MESHY. Los jueces y botilleros diseñados enteros en Meshy traen, además, las animaciones de la
// biblioteca de Meshy que pide tools/meshy-animaciones.py, todas en un archivo (una por animación, en el orden pedido). Con
// CLIPS=<archivo>:<nombre>,<nombre>,... cada una entra con el nombre que se le dé, pasada hueso a hueso como andar y correr:
//   CLIPS=3d/juez-anims.glb:Idle3,Wave1*1.36,Chat   → src/actors/glbChar.js, MESHY_BY.juez, las usa para estar de pie, saludar y charlar)
// Uso: [CLIPS=…] node tools/juez-clips.mjs <juez.glb (con dedos, párpados y boca)> <anda.glb> <corre.glb> <salida.glb> [PX=1024]
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { resample, dedup, prune, reorder, meshopt, textureCompress } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import sharp from 'sharp'; import * as THREE from 'three';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [,, FJ, FANDA, FCORRE, SAL] = process.argv, PX = +(process.env.PX || 1024);
const D = await io.read(FJ), RD = D.getRoot(), buf = RD.listBuffers()[0];
const limpio = (n) => n.replace(/^mixamorig:/, '');
// (los nombres del esqueleto de la API de Meshy, en los de Mixamo: la espalda va de abajo arriba Spine02 > Spine01 > Spine)
const HUESO = { Hips: 'Hips', Spine02: 'Spine', Spine01: 'Spine1', Spine: 'Spine2', neck: 'Neck', Head: 'Head' };
for (const l of ['Left', 'Right']) for (const p of ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase']) HUESO[l + p] = l + p;
// (y los dedos, que las animaciones de la biblioteca de Meshy también mueven: sin ellos, al charlar o saludar las manos se quedaban
// tiesas, con los dedos estirados como en la lámina)
for (const l of ['Left', 'Right']) for (const d of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) for (const k of [1, 2, 3, 4]) HUESO[l + 'Hand' + d + k] = l + 'Hand' + d + k;
const nodosD = new Map(RD.listNodes().map((n) => [limpio(n.getName()), n]));
const M4 = (a) => new THREE.Matrix4().fromArray(a), Q = (a) => new THREE.Quaternion().fromArray(a);
const qMundo = (n) => { const q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(); M4(n.getWorldMatrix()).decompose(p, q, s); return q; };
const pMundo = (n) => new THREE.Vector3().setFromMatrixPosition(M4(n.getWorldMatrix()));
// (el reposo de cada hueso del juez, para volver a él)
const reposoD = new Map([...nodosD].map(([k, n]) => [k, Q(n.getRotation())]));

function pasa(F, nombre, idx = 0) {
  return io.read(F).then((S) => {
    const RS = S.getRoot(), a = RS.listAnimations()[idx]; if (!a) throw new Error('sin animación ' + idx + ': ' + F);
    const A = D.createAnimation(nombre); let n = 0;
    const hipsS = RS.listNodes().find((x) => x.getName() === 'Hips'), hipsD = nodosD.get('Hips');
    const k = pMundo(hipsD).y / pMundo(hipsS).y;   // (la escala entre los dos, por la altura de la cadera)
    for (const c of a.listChannels()) {
      const ns = c.getTargetNode(), kd = HUESO[ns?.getName()]; if (!kd) continue; const nd = nodosD.get(kd); if (!nd) continue;
      const ruta = c.getTargetPath(); if (ruta === 'scale' || (ruta === 'translation' && kd !== 'Hips')) continue;
      const s0 = c.getSampler(), tIn = s0.getInput().getArray(), o = s0.getOutput().getArray(), out = new Float32Array(ruta === 'rotation' ? tIn.length * 4 : tIn.length * 3);
      if (ruta === 'rotation') {
        // Qd = Cp⁻¹ · Qs · Cb, con C = (giro del hueso en el mundo, en Meshy)⁻¹ · (el mismo en el juez)
        const Cb = qMundo(ns).invert().multiply(qMundo(nd)), Cp = qMundo(ns.getParentNode()).invert().multiply(qMundo(nd.getParentNode())), Cpi = Cp.clone().invert();
        for (let i = 0; i < tIn.length; i++) { const q = Cpi.clone().multiply(new THREE.Quaternion(o[i * 4], o[i * 4 + 1], o[i * 4 + 2], o[i * 4 + 3])).multiply(Cb).normalize(); out.set([q.x, q.y, q.z, q.w], i * 4); }
      } else {
        // (la cadera: lo que se mueve en el mundo respecto al reposo, a la escala del juez y en el espacio de su padre)
        const MsP = M4(ns.getParentNode().getWorldMatrix()), MdPi = M4(nd.getParentNode().getWorldMatrix()).invert(), P0s = pMundo(ns), P0d = pMundo(nd);
        for (let i = 0; i < tIn.length; i++) { const ps = new THREE.Vector3(o[i * 3], o[i * 3 + 1], o[i * 3 + 2]).applyMatrix4(MsP); const pd = P0d.clone().add(ps.sub(P0s).multiplyScalar(k)).applyMatrix4(MdPi); out.set([pd.x, pd.y, pd.z], i * 3); }
      }
      const S2 = D.createAnimationSampler().setInterpolation(s0.getInterpolation()).setInput(D.createAccessor().setType('SCALAR').setArray(tIn.slice()).setBuffer(buf)).setOutput(D.createAccessor().setType(ruta === 'rotation' ? 'VEC4' : 'VEC3').setArray(out).setBuffer(buf));
      A.addSampler(S2); A.addChannel(D.createAnimationChannel().setTargetNode(nd).setTargetPath(ruta).setSampler(S2)); n++;
    }
    console.log(`${nombre}: ${n} canales de ${F.split('/').pop()}${idx ? ' [' + idx + ']' : ''} «${a.getName()}» (escala ${k.toFixed(3)})`);
  });
}
for (const a of RD.listAnimations()) a.dispose();
await pasa(FANDA, 'Walk'); await pasa(FCORRE, 'Run');
if (process.env.CLIPS) { const [f, ns] = [process.env.CLIPS.slice(0, process.env.CLIPS.lastIndexOf(':')), process.env.CLIPS.slice(process.env.CLIPS.lastIndexOf(':') + 1)];
  // (con «*k» detrás del nombre, el clip va k veces más deprisa: el saludo de Meshy dura 3,2 s de mano arriba y el juego da 2,4 s a cada
  // saludo —actors/npcGlb.js, playOnce('Wave')—; con Wave1*1.36 cabe entero, subir, saludar y bajar)
  const nombres = ns.split(','); for (let i = 0; i < nombres.length; i++) { const [nm, k] = nombres[i].split('*'); await pasa(f, nm, i);
    if (k) { const A = RD.listAnimations().find((a) => a.getName() === nm), hechos = new Set();
      for (const sm of A.listSamplers()) { const acc = sm.getInput(); if (hechos.has(acc)) continue; hechos.add(acc); acc.setArray(acc.getArray().map((t) => t / +k)); }
      console.log(`  ${nm}, ${k} veces más deprisa`); } } }

// ---- de pie y el saludo (Fist): giros de mundo llevados al espacio local de cada hueso
const giroA = (k, dir, padreQ) => {   // el hueso k apuntando a «dir» en el mundo (su hijo marca hacia dónde apunta), con el padre girado padreQ
  const n = nodosD.get(k), hijo = n.listChildren().find((c) => nodosD.has(limpio(c.getName()))) || n.listChildren()[0];
  const qp0 = qMundo(n.getParentNode()), qb0 = qMundo(n), d0 = pMundo(hijo).sub(pMundo(n)).normalize();
  // (con el padre ya girado, la dirección de reposo del hueso gira con él)
  const qpN = padreQ || qp0, qbN = qpN.clone().multiply(qp0.clone().invert()).multiply(qb0), dN = d0.clone().applyQuaternion(qpN.clone().multiply(qp0.clone().invert()));
  const delta = new THREE.Quaternion().setFromUnitVectors(dN, dir.clone().normalize()), qMundoN = delta.multiply(qbN);
  return { local: qpN.clone().invert().multiply(qMundoN).normalize(), mundo: qMundoN };
};
const izq = pMundo(nodosD.get('LeftArm')).x > pMundo(nodosD.get('RightArm')).x ? 1 : -1;   // (lado del brazo izquierdo en x)
const frente = (() => { const p = pMundo(nodosD.get('LeftToeBase')).sub(pMundo(nodosD.get('LeftFoot'))); return Math.sign(p.z) || 1; })();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// (y el antebrazo girado sobre sí mismo hasta que el pulgar mire hacia «pulgarA»: con el brazo caído, el pulgar delante y la palma
// hacia el muslo; si no, el brazo bajado desde la A deja la palma al frente y la mano abierta hacia fuera)
const gira = (L, brazo, ante, pulgarA) => {
  const nA = nodosD.get(L + 'Arm'), nF = nodosD.get(L + 'ForeArm'), nH = nodosD.get(L + 'Hand'), nT = nodosD.get(L + 'HandThumb1') || nodosD.get(L + 'HandIndex1');
  const A0 = pMundo(nA), E0 = pMundo(nF), W0 = pMundo(nH), T0 = pMundo(nT);
  const dA = brazo.mundo.clone().multiply(qMundo(nA).invert()), En = A0.clone().add(E0.clone().sub(A0).applyQuaternion(dA));
  const dF = ante.mundo.clone().multiply(qMundo(nF).invert()), Wn = En.clone().add(W0.clone().sub(E0).applyQuaternion(dF)), Tn = En.clone().add(T0.clone().sub(E0).applyQuaternion(dF));
  const d = Wn.clone().sub(En).normalize(), vp = perp(Tn.clone().sub(Wn), d).normalize(), fp = perp(pulgarA.clone(), d).normalize();
  const ang = Math.atan2(vp.clone().cross(fp).dot(d), vp.dot(fp)), mundo = new THREE.Quaternion().setFromAxisAngle(d, ang).multiply(ante.mundo);
  return { local: brazo.mundo.clone().invert().multiply(mundo).normalize(), mundo };
};
function perp(v, e) { return v.sub(e.clone().multiplyScalar(v.dot(e))); }
const BRAZO_X = +(process.env.BRAZO_X ?? 0.03), ANTE_X = +(process.env.ANTE_X ?? -0.04);
const pose = {};
for (const [L, s] of [['Left', izq], ['Right', -izq]]) {
  // (en reposo, los brazos sueltos y pegados al cuerpo: el de arriba casi vertical, rozando el costado, y el antebrazo algo hacia
  // dentro, con la mano junto al muslo; el autor, 10 dic: «no hace falta que los brazos estén tan separados del cuerpo»)
  const brazo = giroA(L + 'Arm', V(BRAZO_X * s, -1, 0.02 * frente));
  const ante = gira(L, brazo, giroA(L + 'ForeArm', V(ANTE_X * s, -1, 0.08 * frente), brazo.mundo), V(0, 0, frente));
  pose[L] = { brazo, ante };
}
// (el saludo con la derecha: el brazo arriba y abierto, el antebrazo hacia arriba y la mano que va y viene)
const sR = -izq, arriba = giroA('RightArm', V(0.72 * sR, 0.55, 0.25 * frente)), anteArriba0 = giroA('RightForeArm', V(0.15 * sR, 1, 0.15 * frente), arriba.mundo);
const anteIda0 = giroA('RightForeArm', V(0.42 * sR, 0.9, 0.15 * frente), arriba.mundo), anteVuelta0 = giroA('RightForeArm', V(-0.1 * sR, 1, 0.15 * frente), arriba.mundo);
// (saludando, la palma a la grada: el pulgar hacia la cabeza)
const pulgarDentro = V(-sR, 0, 0), anteArriba = gira('Right', arriba, anteArriba0, pulgarDentro), anteIda = gira('Right', arriba, anteIda0, pulgarDentro), anteVuelta = gira('Right', arriba, anteVuelta0, pulgarDentro);
const T = [0, 0.15, 0.45, 0.62, 0.8, 0.98, 1.16, 1.4, 1.58];
const A = D.createAnimation('Fist');
const pista = (k, qs) => { const n = nodosD.get(k), out = new Float32Array(qs.length * 4); qs.forEach((q, i) => out.set([q.x, q.y, q.z, q.w], i * 4));
  const S2 = D.createAnimationSampler().setInterpolation('LINEAR').setInput(D.createAccessor().setType('SCALAR').setArray(new Float32Array(T)).setBuffer(buf)).setOutput(D.createAccessor().setType('VEC4').setArray(out).setBuffer(buf));
  A.addSampler(S2); A.addChannel(D.createAnimationChannel().setTargetNode(n).setTargetPath('rotation').setSampler(S2)); };
const quieto = (k) => T.map(() => reposoD.get(k));
const L0 = pose.Left, R0 = pose.Right;
pista('LeftArm', T.map(() => L0.brazo.local)); pista('LeftForeArm', T.map(() => L0.ante.local));
pista('RightArm', [R0.brazo.local, R0.brazo.local, arriba.local, arriba.local, arriba.local, arriba.local, arriba.local, R0.brazo.local, R0.brazo.local]);
pista('RightForeArm', [R0.ante.local, R0.ante.local, anteArriba.local, anteIda.local, anteVuelta.local, anteIda.local, anteArriba.local, R0.ante.local, R0.ante.local]);
for (const k of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head']) if (nodosD.has(k)) pista(k, quieto(k));
console.log('Fist: de pie con los brazos caídos (0–0,15 s) y el saludo con la derecha (0,15–1,4 s)');

await D.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [PX, PX], quality: 90 }), resample({ tolerance: 1e-4 }), dedup(), prune({ keepLeaves: true }), reorder({ encoder: MeshoptEncoder }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(SAL, D); console.log('hecho', SAL, RD.listAnimations().map((a) => a.getName()).join(', '));
