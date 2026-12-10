// EL PELOTARI NUEVO CON EL ESQUELETO Y LOS MOVIMIENTOS DEL DE SIEMPRE (9 dic 2026). El autor: «me gustaría crear un nuevo pelotari,
// como ya habíamos creado, con todos los movimientos del pelotari anterior, que tenía bastante cosas buenas, pero corrigiendo los
// fallos de la espalda, del culo»; y antes, «hacer varios pelotaris con la misma composición que el personaje que tenemos ahora».
//
// El pelotari base de la noche del 8 (su cara, sus manos con tacos y los dedos separados, los párpados, la boca y la camiseta)
// tenía otras proporciones —el tronco un 9 % más largo, el brazo un 19 %, las piernas un 5 % más cortas y las caderas un 17 % más
// estrechas—: los mismos giros de hueso le ponían la mano, el pie y la cadera en otro sitio, y por eso se movía distinto. Aquí su
// cuerpo se ajusta al esqueleto del de siempre, hueso a hueso: cada tramo (cadera, espalda, brazo, antebrazo, muslo, pierna) se lleva
// del suyo al del otro —girado lo justo y estirado o encogido a lo largo—, y la cabeza, las manos y las zapatillas van enteras, sin
// estirarse, pegadas a su articulación. Los huesos del cuerpo quedan exactamente como los del de siempre, así que sus movimientos
// —los clips y todo lo que el juego hace encima— salen iguales. Los dedos y la mandíbula son los suyos, llevados con su mano y su
// cabeza. Las mallas y los materiales se llaman como en el de siempre (`cuerpo`…): con `cuerpo.001`, el juego no le aplicaba la
// espalda en V (glbChar.js, espaldaEnV).
//
// Uso: node tools/pelotari-trasplante.mjs <siempre.glb> <base.glb> <salida.glb>   [PX=2048] [RATIO=1]
//   siempre.glb: el pelotari de siempre del juego (src/assets/meshy/pelotari_nuevo.glb), con sus clips
//   base.glb: el pelotari base (el de azul o el de colorado), tal como salió para el juego
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize, resample, dedup, prune, reorder, meshopt, weld, simplify, textureCompress } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import * as THREE from 'three';
import { statSync } from 'fs';
import { limpia } from './pelotari-limpieza.mjs';
import { culoPesos } from './pelotari-culo.mjs';
import { camiseta } from './pelotari-camiseta.mjs';
import { rellenaBordes } from './pelotari-bordes.mjs';
import { deltoides } from './pelotari-deltoides.mjs';
import { cuelloPivotes } from './pelotari-cuello.mjs';
import { axilas } from './pelotari-axilas.mjs';
import { peloNuca } from './pelotari-pelo-nuca.mjs';

const [,, FA, FB, SAL] = process.argv;
if (!FA || !FB || !SAL) { console.log('Uso: node tools/pelotari-trasplante.mjs <siempre.glb> <base.glb> <salida.glb>'); process.exit(1); }
const PX = +(process.env.PX || 2048), RATIO = +(process.env.RATIO || 1), CUELLO = +(process.env.CUELLO || 0);
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const A = await io.read(FA), B = await io.read(FB);
await A.transform(dequantize()); await B.transform(dequantize());
const RA = A.getRoot(), RB = B.getRoot();

const nom = (n) => n.getName().replace(/^mixamorig:/, '');
const huesos = (R) => new Map(R.listSkins()[0].listJoints().map((j) => [nom(j), j]));
const HA = huesos(RA), HB = huesos(RB);
const M4 = (a) => new THREE.Matrix4().fromArray(a);
const wB = new Map([...HB].map(([k, n]) => [k, M4(n.getWorldMatrix())]));
const wA = new Map([...HA].map(([k, n]) => [k, M4(n.getWorldMatrix())]));
const P = (m) => new THREE.Vector3().setFromMatrixPosition(m);
const pA0 = (k) => P(wA.get(k)), pB = (k) => P(wB.get(k));
// (EL CUELLO, MÁS LARGO. El autor, 9 dic 2026: «la forma del cuello no es muy humana… es como si le faltara cuello». Con CUELLO=metros, la
// cabeza —y la mandíbula— suben eso a lo largo del cuello del de siempre y el hueso del cuello se alarga lo mismo: el cuello de la malla
// se estira entre el de la camiseta y la mandíbula, y la cabeza gira sobre un cuello de persona)
const dCuello = pA0('Head').sub(pA0('Neck')).normalize().multiplyScalar(CUELLO), ENCIMA = new Set(['Head', 'Jaw']);
const pA = (k) => ENCIMA.has(k) ? pA0(k).add(dCuello) : pA0(k);

// (cada piel guarda su malla en su propio espacio —la compresión deja una escala y un desplazamiento en sus matrices de reposo—: K lleva
// de ese espacio al mundo y es el mismo para todos los huesos de la piel, la del cuerpo y la de los párpados)
const Kde = (S) => { const ibm = S.getInverseBindMatrices().getArray(), Ks = S.listJoints().map((j, i) => M4(j.getWorldMatrix()).multiply(M4(Array.from(ibm.slice(i * 16, i * 16 + 16)))));
  let dif = 0; for (const K of Ks) K.elements.forEach((v, c) => { dif = Math.max(dif, Math.abs(v - Ks[0].elements[c])); }); if (dif > 1e-3) throw new Error('la piel no está en reposo: ' + dif); return Ks[0]; };
const KB = new Map(RB.listSkins().map((S) => [S, Kde(S)]));
// (lo más bajo de la suela de un pie, en reposo: los puntos que mueve sobre todo el pie o la puntera de ese lado; con M, llevados antes)
function suela(R, L, M) { let min = Infinity; const v = new THREE.Vector3();
  for (const S of R.listSkins()) { const K = Kde(S), J = S.listJoints().map(nom);
    for (const n of R.listNodes()) { if (n.getSkin() !== S || !n.getMesh()) continue;
      for (const p of n.getMesh().listPrimitives()) { const po = p.getAttribute('POSITION').getArray(), jo = p.getAttribute('JOINTS_0').getArray(), we = p.getAttribute('WEIGHTS_0').getArray();
        for (let i = 0; i < po.length / 3; i++) { let b = 0, bw = -1; for (let c = 0; c < 4; c++) if (we[i * 4 + c] > bw) { bw = we[i * 4 + c]; b = jo[i * 4 + c]; }
          if (J[b] !== L + 'Foot' && J[b] !== L + 'ToeBase') continue; v.set(po[i * 3], po[i * 3 + 1], po[i * 3 + 2]).applyMatrix4(K); if (M) v.applyMatrix4(M); if (v.y < min) min = v.y; } } } }
  return min; }

// ---- de cada tramo del base al del de siempre
const T = (v) => new THREE.Matrix4().makeTranslation(v.x, v.y, v.z);
const Rq = (q) => new THREE.Matrix4().makeRotationFromQuaternion(q);
const minRot = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
const LADO = ['Left', 'Right'];
const mapa = new Map(), giro = new Map(), escalas = {};
// (un tramo: del hueso a su hijo; girado lo justo para que apunte igual y estirado o encogido a lo largo, no a lo ancho)
function tramo(k, hijo, estira = true) {
  const hB = pB(k), hA = pA(k), dB = pB(hijo).sub(hB), dA = pA(hijo).sub(hA), q = minRot(dB, dA), s = estira ? dA.length() / dB.length() : 1, u = dB.clone().normalize();
  const S = new THREE.Matrix4().set(1 + (s - 1) * u.x * u.x, (s - 1) * u.x * u.y, (s - 1) * u.x * u.z, 0, (s - 1) * u.y * u.x, 1 + (s - 1) * u.y * u.y, (s - 1) * u.y * u.z, 0, (s - 1) * u.z * u.x, (s - 1) * u.z * u.y, 1 + (s - 1) * u.z * u.z, 0, 0, 0, 0, 1);
  mapa.set(k, T(hA).multiply(Rq(q)).multiply(S).multiply(T(hB.clone().negate()))); giro.set(k, q); escalas[k] = +s.toFixed(3);
  return q;
}
// (entero, sin estirarse: llevado a la articulación del de siempre con el giro que se le diga)
function entero(k, q, ancla = k) { const hB = pB(ancla), hA = pA(ancla); mapa.set(k, T(hA).multiply(Rq(q)).multiply(T(hB.clone().negate()))); giro.set(k, q); }

// la cadera, entera (que no se aplaste el culo); la espalda, en sus tres tramos; el cuello y la cabeza, enteros con el pecho
const qCad = tramo('Hips', 'Spine', false);
tramo('Spine', 'Spine1'); tramo('Spine1', 'Spine2'); const qPecho = tramo('Spine2', 'Neck');
{ const hB = pB('Neck'), hA = pA('Neck'), u = pB('Head').sub(hB), sN = pA('Head').sub(hA).length() / u.length(); u.normalize();
  const S = new THREE.Matrix4().set(1 + (sN - 1) * u.x * u.x, (sN - 1) * u.x * u.y, (sN - 1) * u.x * u.z, 0, (sN - 1) * u.y * u.x, 1 + (sN - 1) * u.y * u.y, (sN - 1) * u.y * u.z, 0, (sN - 1) * u.z * u.x, (sN - 1) * u.z * u.y, 1 + (sN - 1) * u.z * u.z, 0, 0, 0, 0, 1);
  mapa.set('Neck', T(hA).multiply(Rq(qPecho)).multiply(S).multiply(T(hB.clone().negate()))); giro.set('Neck', qPecho); escalas.Neck = +sN.toFixed(3); }
entero('Head', qPecho); if (HB.has('Jaw')) entero('Jaw', qPecho, 'Head');
for (const L of LADO) {
  tramo(L + 'Shoulder', L + 'Arm'); tramo(L + 'Arm', L + 'ForeArm'); const qAnte = tramo(L + 'ForeArm', L + 'Hand');
  for (const t of ['ArmTwist', 'ForeArmTwist']) if (HB.has(L + t)) { const de = t === 'ArmTwist' ? L + 'Arm' : L + 'ForeArm'; mapa.set(L + t, mapa.get(de)); giro.set(L + t, giro.get(de)); }
  // (la mano y los dedos, enteros con el antebrazo: la mano con tacos tal cual)
  entero(L + 'Hand', qAnte); for (const k of HB.keys()) if (k.startsWith(L + 'Hand') && k !== L + 'Hand') entero(k, qAnte, L + 'Hand');
  tramo(L + 'UpLeg', L + 'Leg'); tramo(L + 'Leg', L + 'Foot');
  // (la zapatilla, entera y plana: girada solo en horizontal hacia donde apunta el pie del de siempre, y a la altura justa para que su suela
  // quede donde la del de siempre —el juego ajusta los clips y pisa el suelo mirando la suela: con la suela más alta o más baja, la pierna
  // de correr daba tirones—. La puntera, con el hueso del de siempre, que es el que doblan sus movimientos)
  const hz = (v) => v.setY(0), qPie = minRot(hz(pB(L + 'ToeBase').sub(pB(L + 'Foot'))), hz(pA(L + 'ToeBase').sub(pA(L + 'Foot'))));
  entero(L + 'Foot', qPie); const dy = suela(RA, L, null) - suela(RB, L, mapa.get(L + 'Foot'));
  mapa.set(L + 'Foot', new THREE.Matrix4().makeTranslation(0, dy, 0).multiply(mapa.get(L + 'Foot'))); mapa.set(L + 'ToeBase', mapa.get(L + 'Foot')); giro.set(L + 'ToeBase', qPie);
  console.log(`  zapatilla ${L}: suela ${dy >= 0 ? 'subida' : 'bajada'} ${(Math.abs(dy) * 100).toFixed(1)} cm`);
}
for (const k of HB.keys()) if (!mapa.has(k)) { const p = HB.get(k).getParentNode(); const kp = p && nom(p); if (kp && mapa.has(kp)) { mapa.set(k, mapa.get(kp)); giro.set(k, giro.get(kp)); console.log('  sin regla, con su padre:', k); } else console.log('  ¡sin regla!:', k); }
console.log('estirado de cada tramo (del base al de siempre):', JSON.stringify(escalas));

// ---- el esqueleto nuevo: los huesos del cuerpo, los del de siempre; los dedos, la puntera y la mandíbula, los del base llevados
const PROPIOS = (k) => /Hand(Index|Middle|Ring|Pinky|Thumb)\d$/.test(k) || k === 'Jaw' || !HA.has(k);
const orden = []; { const baja = (n) => { if (HB.has(nom(n))) orden.push(n); for (const c of n.listChildren()) baja(c); }; for (const sc of RB.listScenes()) for (const n of sc.listChildren()) baja(n); }
for (const n of orden) {
  const k = nom(n);
  if (!PROPIOS(k)) { const a = HA.get(k); let t = a.getTranslation(); if (k === 'Head' && CUELLO) { const l = Math.hypot(...t); t = t.map((x) => x * (l + CUELLO) / l); }
    n.setTranslation(t).setRotation(a.getRotation()).setScale(a.getScale()); continue; }
  const w0 = wB.get(k), pos = new THREE.Vector3(), q0 = new THREE.Quaternion(), sc = new THREE.Vector3(); w0.decompose(pos, q0, sc);
  const posN = pos.clone().applyMatrix4(mapa.get(k)), qN = giro.get(k).clone().multiply(q0);
  const W = new THREE.Matrix4().compose(posN, qN, sc), Pw = M4(n.getParentNode().getWorldMatrix()), L = Pw.invert().multiply(W);
  const lp = new THREE.Vector3(), lq = new THREE.Quaternion(), ls = new THREE.Vector3(); L.decompose(lp, lq, ls);
  n.setTranslation(lp.toArray()).setRotation(lq.toArray()).setScale([1, 1, 1]);
}
// (y su malla: cada punto, con lo que le toca de cada hueso; en cada piel, en su espacio)
let puntos = 0, mallas = 0;
// (cada lista de puntos, una sola vez: los párpados medio cerrados y los cerrados comparten la malla —cambia solo la textura— y se movían dos
// veces: con el cuello más largo, la cabeza subía 1,2 cm y los párpados 2,4, y al parpadear el párpado no tapaba el ojo; 9 dic 2026, el autor:
// «No sé si al final funcionan el movimiento de las pestañas, apertura y cerrar ojos»)
const yaMovidos = new Set();
for (const S of RB.listSkins()) {
  const J = S.listJoints().map(nom), K = KB.get(S), Ki = K.clone().invert();
  const ME = J.map((k) => Ki.clone().multiply(mapa.get(k)).multiply(K).elements), MR = J.map((k) => new THREE.Matrix3().setFromMatrix4(mapa.get(k)).elements);
  const pieles = new Set(); for (const n of RB.listNodes()) if (n.getMesh() && n.getSkin() === S) pieles.add(n.getMesh());
  for (const m of pieles) { mallas++; for (const p of m.listPrimitives()) {
    const PO = p.getAttribute('POSITION'), NO = p.getAttribute('NORMAL'), JO = p.getAttribute('JOINTS_0'), WE = p.getAttribute('WEIGHTS_0');
    if (yaMovidos.has(PO)) continue; yaMovidos.add(PO);
    const po = PO.getArray(), no = NO?.getArray(), jo = JO.getArray(), we = WE.getArray(), n = PO.getCount(), np = new Float32Array(n * 3), nn = no ? new Float32Array(n * 3) : null;
    for (let i = 0; i < n; i++) {
      const x = po[i * 3], y = po[i * 3 + 1], z = po[i * 3 + 2]; let X = 0, Y = 0, Z = 0, nx = 0, ny = 0, nz = 0, ws = 0;
      for (let c = 0; c < 4; c++) { const w = we[i * 4 + c]; if (!w) continue; const e = ME[jo[i * 4 + c]]; ws += w;
        X += w * (e[0] * x + e[4] * y + e[8] * z + e[12]); Y += w * (e[1] * x + e[5] * y + e[9] * z + e[13]); Z += w * (e[2] * x + e[6] * y + e[10] * z + e[14]);
        if (no) { const r = MR[jo[i * 4 + c]], a = no[i * 3], b = no[i * 3 + 1], d = no[i * 3 + 2]; nx += w * (r[0] * a + r[3] * b + r[6] * d); ny += w * (r[1] * a + r[4] * b + r[7] * d); nz += w * (r[2] * a + r[5] * b + r[8] * d); } }
      if (ws > 0) { np[i * 3] = X / ws; np[i * 3 + 1] = Y / ws; np[i * 3 + 2] = Z / ws; } else { np[i * 3] = x; np[i * 3 + 1] = y; np[i * 3 + 2] = z; }
      if (nn) { const l = Math.hypot(nx, ny, nz) || 1; nn[i * 3] = nx / l; nn[i * 3 + 1] = ny / l; nn[i * 3 + 2] = nz / l; }
    }
    PO.setArray(np); if (nn) NO.setArray(nn); puntos += n;
  } }
  // (las matrices de reposo, del esqueleto nuevo, con el mismo espacio de la malla)
  const ibm = new Float32Array(J.length * 16); S.listJoints().forEach((j, i) => ibm.set(M4(j.getWorldMatrix()).invert().multiply(K).elements, i * 16)); S.getInverseBindMatrices().setArray(ibm);
}
console.log('malla llevada al esqueleto de siempre:', puntos, 'puntos en', mallas, 'mallas');

// ---- la limpieza del cuerpo: la espalda baja lisa, las normales del revés y la textura de las axilas y las mangas (LIMPIA=0, sin ella)
if (process.env.LIMPIA !== '0') await limpia(B);
// (y el culo del de rizos: los pesos de la piel simétricos y suaves detrás de la pelvis —tools/pelotari-culo.mjs—; CULO=1)
if (process.env.CULO === '1') culoPesos(B);
// (y el deltoides: un hueso nuevo en cada hombro que gira la mitad que el brazo y lleva la piel de la articulación —tools/pelotari-deltoides.mjs—;
// DELTOIDES=1)
if (process.env.DELTOIDES === '1') deltoides(B);
// (y las axilas: el paso del tronco al brazo repartido por toda la bóveda de la axila, con más deltoides cerca del fondo —tools/pelotari-axilas.mjs—;
// AXILAS=1, después del deltoides)
if (process.env.AXILAS === '1') axilas(B);
// (y la camiseta nueva, la del pelotari base ya trasplantado, pintada en la textura del de rizos —tools/pelotari-camiseta.mjs—; CAMISETA=<glb>)
if (process.env.CAMISETA) { const F = await io.read(process.env.CAMISETA); await F.transform(dequantize()); await camiseta(B, F); }
// (y el cuello con sus articulaciones en su sitio —sobre la columna y no delante de la garganta— y su piel repartida de abajo arriba:
// tools/pelotari-cuello.mjs; NUCA=1)
if (process.env.NUCA === '1') cuelloPivotes(B);
// (y los rizos de la nuca del color del pelo —Meshy los pintó del color de la piel—: tools/pelotari-pelo-nuca.mjs; PELO_NUCA=1)
if (process.env.PELO_NUCA === '1') await peloNuca(B);
// (y las costuras de la textura sin rayas claras —el nacimiento del pelo, las patillas, el cuello de la camiseta—: tools/pelotari-bordes.mjs; BORDES=1)
if (process.env.BORDES === '1') await rellenaBordes(B);

// ---- los movimientos: los del de siempre, tal cual (sin los dedos —los mueve dedos.js— ni los sitios y tamaños de hueso, que no cambian)
for (const an of RB.listAnimations()) an.dispose();
const buf = RB.listBuffers()[0], cache = new Map();
const copia = (acc) => { if (cache.has(acc)) return cache.get(acc); const c = B.createAccessor().setArray(acc.getArray().slice()).setType(acc.getType()).setBuffer(buf); cache.set(acc, c); return c; };
const nodoB = new Map(RB.listNodes().map((n) => [n.getName(), n]));
let canales = 0;
for (const an of RA.listAnimations()) {
  const nueva = B.createAnimation(an.getName());
  for (const ch of an.listChannels()) {
    const t = ch.getTargetNode(), k = t && nom(t), ruta = ch.getTargetPath(); if (!t) continue;
    if (ruta === 'scale' || (ruta === 'translation' && k !== 'Hips') || /Hand(Index|Middle|Ring|Pinky|Thumb)\d$/.test(k)) continue;
    const d = nodoB.get(t.getName()); if (!d) continue;
    const s = ch.getSampler(), s2 = B.createAnimationSampler().setInput(copia(s.getInput())).setOutput(copia(s.getOutput())).setInterpolation(s.getInterpolation());
    nueva.addSampler(s2).addChannel(B.createAnimationChannel().setTargetNode(d).setTargetPath(ruta).setSampler(s2)); canales++;
  }
}
console.log('clips del de siempre:', RA.listAnimations().length, '·', canales, 'canales');

// ---- los nombres de siempre
for (const m of RB.listMeshes()) m.setName(m.getName().replace(/\.\d+$/, ''));
for (const m of RB.listMaterials()) m.setName(m.getName().replace(/\.\d+$/, ''));

const tris = () => RB.listMeshes().reduce((a, m) => a + m.listPrimitives().reduce((b, p) => b + (p.getIndices()?.getCount() || 0) / 3, 0), 0);
const t0 = tris();
await B.transform(
  ...(RATIO < 1 ? [weld(), simplify({ simplifier: MeshoptSimplifier, ratio: RATIO, error: 0.004, lockBorder: false })] : []),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [PX, PX], quality: 90 }),
  // (los datos de la camiseta —_CAMISETA, _CAMISETA2, _ESTAMPA— con 16 bits y no con los 12 de siempre: el estampado va en metros y con 12
  // bits cada punto del cuerpo se movía hasta 0,15 mm, y las filas de puntos del camuflaje, de 2,8 mm, salían onduladas)
  resample({ tolerance: 1e-4 }), dedup(), prune({ keepLeaves: true }), reorder({ encoder: MeshoptEncoder }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizeGeneric: 16 }),
);
await io.write(SAL, B);
console.log(SAL, `${t0 | 0} → ${tris() | 0} triángulos, ${(statSync(SAL).size / 1024) | 0} KB`);
