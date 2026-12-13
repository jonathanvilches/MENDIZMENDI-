// MOVIMIENTOS DE MESHY, PASADOS AL CUERPO DE LOS PELOTARIS (13 dic 2026).
//   node tools/clips-de-meshy.mjs <destino con el esqueleto del de rizos.glb> <modelo de Meshy con sus clips.glb> <salida.glb> Clip[=Nuevo],Clip2[=Nuevo2]…
// El autor: «yo lo que quiero es que todos los personajes sean iguales. En movimiento, en morfología y en biomecánica». Los botilleros pasan
// a tener el cuerpo de los pelotaris (el del de rizos, con su cabeza; tools/pelotari-cabeza.mjs) y andan y se mueven como ellos, con los clips
// del de rizos (glbChar.js, comoElDeRizos). Lo que el de rizos no tiene —estar sentado en una silla, aplaudir sentado, llevarse las manos a la
// cabeza sentado, hablar con las manos— sale de los clips de la biblioteca de Meshy que ya traían sus modelos enteros, pasados aquí al
// esqueleto del de rizos y añadidos a los que ya tiene el destino, que no se tocan.
// Igual que tools/juez-de-meshy.mjs, pero al revés (de Meshy al de rizos):
//  · cada hueso del destino toma, en cada instante, la misma orientación en el mundo que el suyo en el modelo de Meshy —la misma postura—,
//    corregida por cómo está orientado cada hueso en cada esqueleto (en reposo se alinea la dirección de los dos huesos y lo que queda es
//    la diferencia de convenio, que se guarda);
//  · las caderas se desplazan lo que las del modelo de Meshy, a la escala de la altura de las caderas;
//  · los huesos que Meshy no tiene (los de giro del antebrazo y el deltoides) siguen a su padre: el juego los mueve con la mano
//    (glbChar.js, giros); los dedos, los suyos.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import * as THREE from 'three';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [FT, FS, SAL, LISTA] = process.argv.slice(2);
if (!FT || !FS || !SAL || !LISTA) { console.log('uso: node tools/clips-de-meshy.mjs <destino.glb> <modelo de Meshy.glb> <salida.glb> Clip[=Nuevo],…'); process.exit(1); }
const QUIERO = new Map(LISTA.split(',').map(s => { const [a, b] = s.split('='); return [a, b || a]; }));
const DT = await io.read(FT), DS = await io.read(FS), RT = DT.getRoot(), RS = DS.getRoot();
const limpio = (n) => n.replace(/^mixamorig:?/, '');

// (cada esqueleto: padre, reposo local y, de ahí, reposo en el mundo)
function esqueleto(R) {
  const info = new Map(); const padre = new Map();
  for (const n of R.listNodes()) for (const c of n.listChildren()) padre.set(c, n);
  for (const n of R.listNodes()) info.set(n, { n, nom: limpio(n.getName()), padre: padre.get(n) || null, t: new THREE.Vector3(...n.getTranslation()), q: new THREE.Quaternion(...n.getRotation()), s: new THREE.Vector3(...n.getScale()) });
  const orden = []; const visto = new Set(); const pon = (n) => { if (visto.has(n)) return; const p = padre.get(n); if (p) pon(p); visto.add(n); orden.push(n); };
  for (const n of R.listNodes()) pon(n);
  const porNom = new Map(); for (const [n, i] of info) if (!porNom.has(i.nom)) porNom.set(i.nom, n);
  return { info, orden, porNom };
}
const ET = esqueleto(RT), ES = esqueleto(RS);
function mundo(E, rotLoc = new Map(), trasLoc = new Map()) {
  const W = new Map();
  for (const n of E.orden) { const i = E.info.get(n), q = rotLoc.get(n) || i.q, t = trasLoc.get(n) || i.t, m = new THREE.Matrix4().compose(t, q, i.s);
    const pm = i.padre ? W.get(i.padre).m : new THREE.Matrix4(); const mw = pm.clone().multiply(m); const qw = new THREE.Quaternion(), tw = new THREE.Vector3(), sw = new THREE.Vector3(); mw.decompose(tw, qw, sw); W.set(n, { m: mw, q: qw, p: tw }); }
  return W;
}
const WT0 = mundo(ET), WS0 = mundo(ES);
const juntasT = new Set(RT.listSkins().flatMap(s => s.listJoints()));
const HIJO = { Hips: 'Spine', Spine: 'Spine1', Spine1: 'Spine2', Spine2: 'Neck', Neck: 'Head' };
for (const L of ['Left', 'Right']) {
  Object.assign(HIJO, { [L + 'Shoulder']: L + 'Arm', [L + 'Arm']: L + 'ForeArm', [L + 'ForeArm']: L + 'Hand', [L + 'Hand']: L + 'HandMiddle1', [L + 'UpLeg']: L + 'Leg', [L + 'Leg']: L + 'Foot', [L + 'Foot']: L + 'ToeBase' });
  for (const d of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) { HIJO[`${L}Hand${d}1`] = `${L}Hand${d}2`; HIJO[`${L}Hand${d}2`] = `${L}Hand${d}3`; }
}
const PREV = { Head: 'Neck' }; for (const L of ['Left', 'Right']) { PREV[L + 'ToeBase'] = L + 'Foot'; for (const d of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) PREV[`${L}Hand${d}3`] = `${L}Hand${d}2`; }
const pasa = [];
for (const n of ET.orden) { if (!juntasT.has(n)) continue; const nom = ET.info.get(n).nom, s = ES.porNom.get(nom); if (!s) continue;
  const dir = (E, W, a, b) => { const na = E.porNom.get(a), nb = E.porNom.get(b); return na && nb ? W.get(nb).p.clone().sub(W.get(na).p).normalize() : null; };
  let dS, dT;
  if (HIJO[nom]) { dS = dir(ES, WS0, nom, HIJO[nom]); dT = dir(ET, WT0, nom, HIJO[nom]); }
  else if (PREV[nom]) { dS = dir(ES, WS0, PREV[nom], nom); dT = dir(ET, WT0, PREV[nom], nom); }
  const Q = dS && dT ? new THREE.Quaternion().setFromUnitVectors(dS, dT) : new THREE.Quaternion();
  const Lq = WS0.get(s).q.clone().invert().multiply(Q.clone().invert()).multiply(WT0.get(n).q);
  pasa.push({ n, s, nom, L: Lq });
}
const porT = new Map(pasa.map(x => [x.n, x]));
const hipsT = ET.porNom.get('Hips'), hipsS = ES.porNom.get('Hips');
const pie = (E, W) => Math.min(...['LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot'].map(k => E.porNom.get(k)).filter(Boolean).map(n => W.get(n).p.y));
const k = (WT0.get(hipsT).p.y - pie(ET, WT0)) / (WS0.get(hipsS).p.y - pie(ES, WS0));
console.log(`huesos que se pasan: ${pasa.length}; escala de las caderas ${k.toFixed(3)}`);

function muestra(ch, t) {
  const s = ch.getSampler(), I = s.getInput().getArray(), O = s.getOutput(), n = I.length, es = O.getElementSize(), v = (i) => O.getElement(i, new Array(es));
  if (t <= I[0]) return v(0); if (t >= I[n - 1]) return v(n - 1);
  let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (I[m] <= t) a = m; else b = m; }
  const f = (t - I[a]) / (I[b] - I[a] || 1), A = v(a), B = v(b);
  if (es === 4) { const q = new THREE.Quaternion(...A).slerp(new THREE.Quaternion(...B), f); return [q.x, q.y, q.z, q.w]; }
  return A.map((x, i) => x + (B[i] - x) * f);
}

const ya = new Set(RT.listAnimations().map(a => a.getName()));
const buf = RT.listBuffers()[0]; const hechos = [];
for (const aS of RS.listAnimations()) {
  const nuevo = QUIERO.get(aS.getName()); if (!nuevo) continue;
  if (ya.has(nuevo)) { for (const a of RT.listAnimations()) if (a.getName() === nuevo) { for (const s of a.listSamplers()) { s.getInput()?.dispose?.(); s.getOutput()?.dispose?.(); } a.dispose(); } }
  const chs = aS.listChannels(); const tiempos = [...new Set(chs.flatMap(c => Array.from(c.getSampler().getInput().getArray())))].sort((a, b) => a - b);
  const rotS = chs.filter(c => c.getTargetPath() === 'rotation'), traS = chs.filter(c => c.getTargetPath() === 'translation');
  const salida = new Map(pasa.map(x => [x.n, []])), caderas = [];
  for (const t of tiempos) {
    const rl = new Map(), tl = new Map();
    for (const c of rotS) rl.set(c.getTargetNode(), new THREE.Quaternion(...muestra(c, t)));
    for (const c of traS) tl.set(c.getTargetNode(), new THREE.Vector3(...muestra(c, t)));
    const WS = mundo(ES, rl, tl), WTq = new Map();
    for (const n of ET.orden) { const i = ET.info.get(n), pq = i.padre ? WTq.get(i.padre) : new THREE.Quaternion(), x = porT.get(n);
      if (x) { const qw = WS.get(x.s).q.clone().multiply(x.L); WTq.set(n, qw); const ql = pq.clone().invert().multiply(qw).normalize(); salida.get(n).push(ql.x, ql.y, ql.z, ql.w); }
      else WTq.set(n, pq.clone().multiply(i.q)); }
    const d = WS.get(hipsS).p.clone().sub(WS0.get(hipsS).p).multiplyScalar(k), pw = WT0.get(hipsT).p.clone().add(d);
    const padre = ET.info.get(hipsT).padre, pl = padre ? pw.applyMatrix4(WT0.get(padre).m.clone().invert()) : pw; caderas.push(pl.x, pl.y, pl.z);
  }
  const aT = DT.createAnimation(nuevo), inp = DT.createAccessor().setType('SCALAR').setArray(new Float32Array(tiempos)).setBuffer(buf);
  for (const x of pasa) { const out = DT.createAccessor().setType('VEC4').setArray(new Float32Array(salida.get(x.n))).setBuffer(buf), sm = DT.createAnimationSampler().setInput(inp).setOutput(out).setInterpolation('LINEAR');
    aT.addSampler(sm).addChannel(DT.createAnimationChannel().setTargetNode(x.n).setTargetPath('rotation').setSampler(sm)); }
  { const out = DT.createAccessor().setType('VEC3').setArray(new Float32Array(caderas)).setBuffer(buf), sm = DT.createAnimationSampler().setInput(inp).setOutput(out).setInterpolation('LINEAR');
    aT.addSampler(sm).addChannel(DT.createAnimationChannel().setTargetNode(hipsT).setTargetPath('translation').setSampler(sm)); }
  hechos.push(`${aS.getName()}→${nuevo} (${tiempos[tiempos.length - 1].toFixed(2)} s)`);
}
const falta = [...QUIERO.keys()].filter(c => !RS.listAnimations().some(a => a.getName() === c));
if (falta.length) console.log('no están en el modelo de Meshy:', falta.join(', '));
RT.getAsset().extras = { ...(RT.getAsset().extras || {}), clipsDeMeshy: { de: FS.split('/').pop(), clips: [...QUIERO.values()] } };
await io.write(SAL, DT);
console.log(`hecho ${SAL}: ${hechos.join(', ')}`);
