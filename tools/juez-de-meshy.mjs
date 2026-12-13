// LOS JUECES ENTEROS DE MESHY, CON LOS MOVIMIENTOS DE LOS PELOTARIS (13 dic 2026).
//   [ARRIMA=grados] node tools/juez-de-meshy.mjs <juez de Meshy.glb> <pelotari con los clips.glb> <salida.glb>
// El autor, al ver el juez con el cuerpo de los pelotaris: «Las manos que sean diseñadas de cero… ya habías generado jueces nuevos, no
// entiendo por qué estás rehaciendo las manos», y eligió volver al juez y la jueza diseñados enteros en Meshy (juez_nuevo y jueza_nueva,
// con sus manos, su polo y su proporción), pero andando y moviéndose como los pelotaris: el 13 dic los había quitado porque «andan como a
// trompicones» con los andares de la biblioteca de Meshy.
// Aquí el modelo de Meshy se queda tal cual (malla, textura, párpados, dedos) y se le quitan sus animaciones; cada clip del pelotari
// (los mismos nombres y duraciones: el juego los usa igual, glbChar.js MESHY_BY.pelotari y CORTES_BASE) se pasa hueso a hueso:
//  · cada hueso del juez toma, en cada instante, la misma orientación en el mundo que el del pelotari —la misma postura, no el mismo
//    giro—, corregida por cómo está orientado cada hueso en su esqueleto (en reposo se alinea el hueso del pelotari con el del juez y
//    lo que queda es la diferencia de convenio, que se guarda);
//  · las caderas se desplazan lo que las del pelotari, a la escala de su altura;
//  · los huesos que el juez no tiene (los de giro del antebrazo, el deltoides) no hacen falta: la mano y el brazo ya llevan su
//    orientación; los que solo tiene el juez (la punta de los dedos) siguen a su padre.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import * as THREE from 'three'; import sharp from 'sharp';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [FT, FS, SAL] = process.argv.slice(2);
if (!FT || !FS || !SAL) { console.log('uso: node tools/juez-de-meshy.mjs <juez de Meshy.glb> <pelotari con los clips.glb> <salida.glb>'); process.exit(1); }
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
// (la postura en el mundo: rotación y posición de cada nodo, con unas rotaciones/traslaciones locales dadas o las de reposo)
function mundo(E, rotLoc = new Map(), trasLoc = new Map()) {
  const W = new Map();
  for (const n of E.orden) { const i = E.info.get(n), q = rotLoc.get(n) || i.q, t = trasLoc.get(n) || i.t, m = new THREE.Matrix4().compose(t, q, i.s);
    const pm = i.padre ? W.get(i.padre).m : new THREE.Matrix4(); const mw = pm.clone().multiply(m); const qw = new THREE.Quaternion(), tw = new THREE.Vector3(), sw = new THREE.Vector3(); mw.decompose(tw, qw, sw); W.set(n, { m: mw, q: qw, p: tw }); }
  return W;
}
const WT0 = mundo(ET), WS0 = mundo(ES);
const juntasT = new Set(RT.listSkins().flatMap(s => s.listJoints()));
// los huesos que se pasan: los del juez que también tiene el pelotari
const HIJO = { Hips: 'Spine', Spine: 'Spine1', Spine1: 'Spine2', Spine2: 'Neck', Neck: 'Head' };
for (const L of ['Left', 'Right']) {
  Object.assign(HIJO, { [L + 'Shoulder']: L + 'Arm', [L + 'Arm']: L + 'ForeArm', [L + 'ForeArm']: L + 'Hand', [L + 'Hand']: L + 'HandMiddle1', [L + 'UpLeg']: L + 'Leg', [L + 'Leg']: L + 'Foot', [L + 'Foot']: L + 'ToeBase' });
  for (const d of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) { HIJO[`${L}Hand${d}1`] = `${L}Hand${d}2`; HIJO[`${L}Hand${d}2`] = `${L}Hand${d}3`; }
}
const PREV = { Head: 'Neck' }; for (const L of ['Left', 'Right']) { PREV[L + 'ToeBase'] = L + 'Foot'; for (const d of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) PREV[`${L}Hand${d}3`] = `${L}Hand${d}2`; }
const pasa = [];
for (const n of ET.orden) { if (!juntasT.has(n)) continue; const nom = ET.info.get(n).nom, s = ES.porNom.get(nom); if (!s) continue;
  // (la dirección del hueso en cada esqueleto: hacia su hijo, o la del tramo anterior si es el último)
  const dir = (E, W, a, b) => { const na = E.porNom.get(a), nb = E.porNom.get(b); return na && nb ? W.get(nb).p.clone().sub(W.get(na).p).normalize() : null; };
  let dS, dT;
  if (HIJO[nom]) { dS = dir(ES, WS0, nom, HIJO[nom]); dT = dir(ET, WT0, nom, HIJO[nom]); }
  else if (PREV[nom]) { dS = dir(ES, WS0, PREV[nom], nom); dT = dir(ET, WT0, PREV[nom], nom); }
  const Q = dS && dT ? new THREE.Quaternion().setFromUnitVectors(dS, dT) : new THREE.Quaternion();
  // L: lo que queda entre los dos huesos una vez alineados (el convenio de ejes de cada esqueleto)
  const Lq = WS0.get(s).q.clone().invert().multiply(Q.clone().invert()).multiply(WT0.get(n).q);
  pasa.push({ n, s, nom, L: Lq });
}
const porT = new Map(pasa.map(x => [x.n, x]));
// (ARRIMA=grados: los brazos del pelotari van algo separados del tronco, que es ancho; en el juez, más delgado, quedaban al aire)
const ARRIMA = (+(process.env.ARRIMA || 0)) * Math.PI / 180, pecho = ET.porNom.get('Spine2'), ejeArrima = {};
for (const x of pasa) { const m = /^(Left|Right)(Arm|ForeArm|Hand.*)$/.exec(x.nom); if (m) x.lado = m[1]; }
for (const L of ['Left', 'Right']) { const a = ET.porNom.get(L + 'Arm'), b = ET.porNom.get(L + 'ForeArm'); if (!a || !b) continue;
  const dir = WT0.get(b).p.clone().sub(WT0.get(a).p).normalize(); ejeArrima[L] = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, -1, 0)).normalize(); }
const hipsT = ET.porNom.get('Hips'), hipsS = ES.porNom.get('Hips');
const pie = (E, W) => Math.min(...['LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot'].map(k => E.porNom.get(k)).filter(Boolean).map(n => W.get(n).p.y));
const k = (WT0.get(hipsT).p.y - pie(ET, WT0)) / (WS0.get(hipsS).p.y - pie(ES, WS0));
console.log(`huesos que se pasan: ${pasa.length}; escala de las caderas ${k.toFixed(3)}`);

// (muestrear un canal en el tiempo t, lineal o esférico)
function muestra(ch, t) {
  const s = ch.getSampler(), I = s.getInput().getArray(), O = s.getOutput(), n = I.length, es = O.getElementSize(), v = (i) => O.getElement(i, new Array(es));
  if (t <= I[0]) return v(0); if (t >= I[n - 1]) return v(n - 1);
  let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (I[m] <= t) a = m; else b = m; }
  const f = (t - I[a]) / (I[b] - I[a] || 1), A = v(a), B = v(b);
  if (es === 4) { const q = new THREE.Quaternion(...A).slerp(new THREE.Quaternion(...B), f); return [q.x, q.y, q.z, q.w]; }
  return A.map((x, i) => x + (B[i] - x) * f);
}

// fuera las animaciones de Meshy del juez
for (const a of RT.listAnimations()) { for (const s of a.listSamplers()) { s.getInput()?.dispose?.(); s.getOutput()?.dispose?.(); } a.dispose(); }
const buf = RT.listBuffers()[0];
for (const aS of RS.listAnimations()) {
  const chs = aS.listChannels(); const tiempos = [...new Set(chs.flatMap(c => Array.from(c.getSampler().getInput().getArray())))].sort((a, b) => a - b);
  const rotS = chs.filter(c => c.getTargetPath() === 'rotation'), traS = chs.filter(c => c.getTargetPath() === 'translation');
  const salida = new Map(pasa.map(x => [x.n, []])), caderas = [];
  for (const t of tiempos) {
    const rl = new Map(), tl = new Map();
    for (const c of rotS) rl.set(c.getTargetNode(), new THREE.Quaternion(...muestra(c, t)));
    for (const c of traS) tl.set(c.getTargetNode(), new THREE.Vector3(...muestra(c, t)));
    const WS = mundo(ES, rl, tl);
    // (el juez, de padres a hijos: cada hueso pasado toma la orientación del del pelotari, con su convenio)
    const WTq = new Map();
    for (const n of ET.orden) { const i = ET.info.get(n), pq = i.padre ? WTq.get(i.padre) : new THREE.Quaternion(), x = porT.get(n);
      if (x) { const qw = WS.get(x.s).q.clone().multiply(x.L);
        // (el brazo entero, girado en el hombro hacia el cuerpo: el giro de reposo, llevado con el pecho de ahora)
        if (ARRIMA && x.lado && pecho && WTq.get(pecho)) { const d = WTq.get(pecho).clone().multiply(WT0.get(pecho).q.clone().invert()), eje = ejeArrima[x.lado].clone().applyQuaternion(d);
          qw.premultiply(new THREE.Quaternion().setFromAxisAngle(eje, ARRIMA)); }
        WTq.set(n, qw); const ql = pq.clone().invert().multiply(qw).normalize(); salida.get(n).push(ql.x, ql.y, ql.z, ql.w); }
      else WTq.set(n, pq.clone().multiply(i.q)); }
    // (las caderas: lo que se mueven las del pelotari en el mundo, a la escala del juez, en el espacio de su padre)
    const d = WS.get(hipsS).p.clone().sub(WS0.get(hipsS).p).multiplyScalar(k), pw = WT0.get(hipsT).p.clone().add(d);
    const padre = ET.info.get(hipsT).padre, pl = padre ? pw.applyMatrix4(WT0.get(padre).m.clone().invert()) : pw; caderas.push(pl.x, pl.y, pl.z);
  }
  const aT = DT.createAnimation(aS.getName()), inp = DT.createAccessor().setType('SCALAR').setArray(new Float32Array(tiempos)).setBuffer(buf);
  for (const x of pasa) { const out = DT.createAccessor().setType('VEC4').setArray(new Float32Array(salida.get(x.n))).setBuffer(buf), sm = DT.createAnimationSampler().setInput(inp).setOutput(out).setInterpolation('LINEAR');
    aT.addSampler(sm).addChannel(DT.createAnimationChannel().setTargetNode(x.n).setTargetPath('rotation').setSampler(sm)); }
  { const out = DT.createAccessor().setType('VEC3').setArray(new Float32Array(caderas)).setBuffer(buf), sm = DT.createAnimationSampler().setInput(inp).setOutput(out).setInterpolation('LINEAR');
    aT.addSampler(sm).addChannel(DT.createAnimationChannel().setTargetNode(hipsT).setTargetPath('translation').setSampler(sm)); }
}
// (la piel de entre los dedos: Meshy la pinta casi negra, como la sombra de unos dedos juntos; con los dedos sueltos asomaba en
// rayas oscuras. En la textura, lo que pisan los dedos y la palma se aclara hasta el tono de su propia piel, sin tocar el resto)
const juntasMano = new Set();
for (const sk of RT.listSkins()) sk.listJoints().forEach((j, i) => { if (/Hand/.test(limpio(j.getName()))) juntasMano.add(j); });
for (const nodo of RT.listNodes()) { const m = nodo.getMesh(), sk = nodo.getSkin(); if (!m || !sk) continue; const J = sk.listJoints();
  for (const p of m.listPrimitives()) { const tex = p.getMaterial()?.getBaseColorTexture(), UV = p.getAttribute('TEXCOORD_0'), JJ = p.getAttribute('JOINTS_0'), WW = p.getAttribute('WEIGHTS_0');
    if (!tex || !UV || !JJ || !WW || /Eyelid/.test(nodo.getName())) continue;
    const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); const W = info.width, H = info.height;
    const mano = new Uint8Array(UV.getCount()), j4 = [0, 0, 0, 0], w4 = [0, 0, 0, 0];
    for (let i = 0; i < UV.getCount(); i++) { JJ.getElement(i, j4); WW.getElement(i, w4); let w = 0; for (let q = 0; q < 4; q++) if (juntasMano.has(J[j4[q]])) w += w4[q]; mano[i] = w > 0.5 ? 1 : 0; }
    const mask = new Uint8Array(W * H), I = p.getIndices().getArray(), uv = [0, 0], P2 = (i) => { UV.getElement(i, uv); return [uv[0] * W, uv[1] * H]; };
    for (let t = 0; t < I.length; t += 3) { if (mano[I[t]] + mano[I[t + 1]] + mano[I[t + 2]] < 2) continue; const [a, b, c] = [P2(I[t]), P2(I[t + 1]), P2(I[t + 2])];
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])) - 2), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0])) + 2), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])) - 2), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])) + 2);
      const ar = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(ar) < 1e-9) continue;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, l1 = ((b[0] - px) * (c[1] - py) - (c[0] - px) * (b[1] - py)) / ar, l2 = ((c[0] - px) * (a[1] - py) - (a[0] - px) * (c[1] - py)) / ar, l3 = 1 - l1 - l2;
        if (l1 > -0.08 && l2 > -0.08 && l3 > -0.08) mask[y * W + x] = 1; } }
    const L = (o) => 0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2], lums = []; for (let i = 0; i < W * H; i++) if (mask[i]) lums.push(L(i * 4));
    if (lums.length < 50) continue; lums.sort((a, b) => a - b); const Lm = lums[Math.floor(lums.length * 0.6)];
    const ref = [0, 0, 0]; let nr = 0; for (let i = 0; i < W * H; i++) if (mask[i]) { const l = L(i * 4); if (Math.abs(l - Lm) < 12) { for (let c = 0; c < 3; c++) ref[c] += data[i * 4 + c]; nr++; } }
    for (let c = 0; c < 3; c++) ref[c] /= nr || 1; let cambiados = 0;
    for (let i = 0; i < W * H; i++) { if (!mask[i]) continue; const o = i * 4, l = L(o); if (l >= 0.95 * Lm) continue;
      const f = Math.max(l / Lm, 0.93), g = 1 - Math.min(1, (l / Lm) / 0.95); for (let c = 0; c < 3; c++) data[o + c] = Math.round(data[o + c] * (1 - g) + ref[c] * f * g); cambiados++; }
    tex.setImage(new Uint8Array(await sharp(data, { raw: { width: W, height: H, channels: 4 } }).removeAlpha().webp({ quality: 90, effort: 6 }).toBuffer()));
    console.log(`  piel de los dedos: ${cambiados} píxeles aclarados (tono ${ref.map(Math.round)})`); } }
RT.getAsset().extras = { ...(RT.getAsset().extras || {}), movimientosDe: FS.split('/').pop(), juezDeMeshy: true };
await io.write(SAL, DT);
console.log(`hecho ${SAL}: ${RS.listAnimations().length} clips (${RS.listAnimations().map(a => a.getName()).join(', ')})`);
