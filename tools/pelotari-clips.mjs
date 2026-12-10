// LOS MOVIMIENTOS DEL DE RIZOS EN UN PELOTARI NUEVO, CON SU PROPIO CUERPO (10 dic 2026). El autor: «los pelotaris que generes en Meshy…
// deberás añadirle todos los movimientos que tiene el pelotari actual» y «lo único que cambie sea si es mujer, hombre o la etnia».
// Antes, el cuerpo nuevo se llevaba al esqueleto del de rizos (tools/pelotari-trasplante.mjs): con otro cuerpo —la primera chica—,
// los arreglos hechos a la medida del de rizos (cuello, nuca, deltoides, camiseta pintada) la deformaban: hombros de culturista,
// la cabeza aplastada y una mancha azul en la frente. Aquí es al revés: el pelotari nuevo conserva su cuerpo, su esqueleto de Meshy
// (con los dedos, los párpados y la boca ya puestos: tools/blender/meshy-dedos-completos.py, parpados.py y boca.py) y su textura, y
// se le pasan los 22 clips del de rizos (los golpes, andar, correr, los gestos…) hueso a hueso.
// Cómo se pasa cada imagen del clip: se calcula el giro EN EL MUNDO de cada hueso del de rizos (con toda su cadena, también los huesos
// de giro del antebrazo y los deltoides, que el nuevo no tiene) y se le da al hueso del mismo nombre del nuevo, corregido por la
// diferencia entre los dos reposos (Qd = Qs · Qs0⁻¹ · Qd0); de ahí, a su espacio local con el padre ya girado. Así da igual que las
// cadenas no sean iguales. La cadera se mueve lo mismo, a la escala de su altura de cadera.
// Uso: [PX=1024] [FPS=30] node tools/pelotari-clips.mjs <nuevo.glb (dedos, párpados, boca)> <de-rizos.glb (con los clips)> <salida.glb>  (por defecto, PX=2048)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { resample, dedup, prune, reorder, meshopt, textureCompress } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import sharp from 'sharp'; import * as THREE from 'three';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [,, FD, FS, SAL] = process.argv, PX = +(process.env.PX || 2048), FPS = +(process.env.FPS || 30);
const D = await io.read(FD), RD = D.getRoot(), buf = RD.listBuffers()[0], S = await io.read(FS), RS = S.getRoot();
const limpio = (n) => (n || '').replace(/^mixamorig:?/, '');
const V = (a) => new THREE.Vector3().fromArray(a), Q = (a) => new THREE.Quaternion().fromArray(a);

// (los dos árboles de nodos, con su reposo; los huesos se emparejan por el nombre sin «mixamorig:»)
function arbol(R) {
  const nodos = R.listNodes(), padre = new Map(), por = new Map();
  for (const n of nodos) { for (const c of n.listChildren()) padre.set(c, n); por.set(limpio(n.getName()), n); }
  const rest = new Map(nodos.map((n) => [n, { t: V(n.getTranslation()), r: Q(n.getRotation()), s: V(n.getScale()) }]));
  // (en orden de padres a hijos, para la cinemática directa)
  const orden = [], visto = new Set(), mete = (n) => { if (visto.has(n)) return; const p = padre.get(n); if (p) mete(p); visto.add(n); orden.push(n); };
  nodos.forEach(mete);
  return { nodos, padre, por, rest, orden };
}
const AS = arbol(RS), AD = arbol(RD);
// (cinemática directa: matrices de mundo de todos los nodos con unas TRS locales dadas)
function fk(A, local) {
  const W = new Map(), m = new THREE.Matrix4();
  for (const n of A.orden) { const L = local.get(n) || A.rest.get(n); m.compose(L.t, L.r, L.s); const p = A.padre.get(n); W.set(n, p ? W.get(p).clone().multiply(m) : m.clone()); }
  return W;
}
const qDe = (M) => { const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); M.decompose(p, q, s); return q; };
const pDe = (M) => new THREE.Vector3().setFromMatrixPosition(M);
const WS0 = fk(AS, new Map()), WD0 = fk(AD, new Map());
// (las parejas: cada hueso del nuevo con el del mismo nombre del de rizos)
const joints = new Set(RD.listSkins()[0].listJoints());
const parejas = [];
for (const nd of AD.orden) { if (!joints.has(nd)) continue; const ns = AS.por.get(limpio(nd.getName())); if (ns) parejas.push([nd, ns]); }
const hipsS = AS.por.get('Hips'), hipsD = AD.por.get('Hips');
const k = pDe(WD0.get(hipsD)).y / pDe(WS0.get(hipsS)).y;
console.log(`${parejas.length} huesos emparejados; escala de la cadera ${k.toFixed(3)}`);
const corr = new Map(parejas.map(([nd, ns]) => [nd, qDe(WS0.get(ns)).invert().multiply(qDe(WD0.get(nd)))]));   // Qs0⁻¹ · Qd0

// (el valor de un canal en un instante: lineal —slerp en los giros— o escalón)
function muestra(c, t) {
  const s = c.getSampler(), tin = s.getInput().getArray(), o = s.getOutput().getArray(), rot = c.getTargetPath() === 'rotation', w = rot ? 4 : 3, cub = s.getInterpolation() === 'CUBICSPLINE';
  const val = (i) => { const b = cub ? (i * 3 + 1) * w : i * w; return rot ? new THREE.Quaternion(o[b], o[b + 1], o[b + 2], o[b + 3]) : new THREE.Vector3(o[b], o[b + 1], o[b + 2]); };
  if (t <= tin[0]) return val(0); const n = tin.length; if (t >= tin[n - 1]) return val(n - 1);
  let i = 0; while (i < n - 2 && tin[i + 1] < t) i++;
  if (s.getInterpolation() === 'STEP') return val(i);
  const u = (t - tin[i]) / (tin[i + 1] - tin[i]), a = val(i), b = val(i + 1);
  return rot ? a.slerp(b, u) : a.lerp(b, u);
}

// ---- QUE LOS BRAZOS NO ATRAVIESEN EL CUERPO (el autor, 10 dic 2026: «veo que los brazos atraviesan el cuerpo. Hay muchos errores así»).
// Los golpes se hicieron para el cuerpo del de rizos; el nuevo es otro (la chica: los hombros 4 cm más estrechos y el pecho más adelantado),
// y los brazos que a él le pasaban rozando a ella la atravesaban. El tronco del nuevo, en reposo, en rodajas de 3 cm a lo largo de cada
// hueso de la espalda: en cada una, una elipse (su centro, su ancho, lo que sale por delante y por detrás). En cada imagen de cada clip,
// puntos a lo largo del brazo, el antebrazo y la mano, con su grosor: si alguno entra en una rodaja, el brazo entero se abre desde el
// hombro —girando hacia fuera de donde choca— lo justo para salir, con HOLGURA de aire. Ese giro se reparte en el tiempo (sin tirones) y
// se pone en el hueso del brazo.
// (desde la noche del 10 dic, APAGADO: el autor, «comprueba que son exactamente igual, tanto en las piernas como en todos los gestos y
// movimientos». Abrir el brazo cambiaba el golpe respecto al del de rizos; con el reposo como el suyo —tools/pelotari-reposo.mjs— los
// brazos van exactamente igual, y lo de no atravesar el cuerpo lo hace el juego, igual para todos —pelotaMoves.js, volumenCuerpo—.
// CHOQUES=1 lo vuelve a encender)
const HOLGURA = +(process.env.HOLGURA ?? 0.006), CHOQUES = process.env.CHOQUES === '1';
const rodajas = (() => {
  const node = RD.listNodes().find((n) => n.getSkin() && n.getMesh()?.getName() === 'cuerpo') || RD.listNodes().find((n) => n.getSkin() && n.getMesh());
  const Sk = node.getSkin(), Jk = Sk.listJoints(), ibm = Sk.getInverseBindMatrices().getArray();
  const K = new THREE.Matrix4().fromArray(Jk[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ibm.slice(0, 16))));
  const huesos = ['Hips', 'Spine', 'Spine1', 'Spine2', 'LeftShoulder', 'RightShoulder'].map((k) => AD.por.get(k)).filter(Boolean), idx = new Map(huesos.map((h) => [Jk.indexOf(h), h]));
  const pts = new Map(huesos.map((h) => [h, []])), v = new THREE.Vector3();
  for (const p of node.getMesh().listPrimitives()) { const a = p.getAttribute('POSITION').getArray(), jo = p.getAttribute('JOINTS_0').getArray(), we = p.getAttribute('WEIGHTS_0').getArray();
    // (los puntos del tronco: los que van sobre todo con la espalda —la suma de sus pesos—, con el hueso de la espalda que más pesa)
    for (let i = 0; i < a.length / 3; i++) { let best = -1, bw = 0, suma = 0; for (let c = 0; c < 4; c++) { const h0 = idx.get(jo[i * 4 + c]); if (!h0) continue; suma += we[i * 4 + c]; if (we[i * 4 + c] > bw) { bw = we[i * 4 + c]; best = jo[i * 4 + c]; } }
      const h = idx.get(best); if (!h || suma < 0.6) continue; v.set(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]).applyMatrix4(K); pts.get(h).push(v.clone()); } }
  // (por alturas, en reposo, que está derecho; cada rodaja va con el hueso de la espalda que más pesa en ella)
  const todos = []; for (const h of huesos) for (const p of pts.get(h)) todos.push([p, h]);
  const R = [], ymin = Math.min(...todos.map(([p]) => p.y)), ymax = Math.max(...todos.map(([p]) => p.y));
  const pc = (arr, f) => { arr.sort((x, y) => x - y); return arr[Math.min(arr.length - 1, Math.floor(arr.length * f))]; };
  for (let y = ymin; y < ymax; y += 0.025) { const Q = todos.filter(([p]) => p.y >= y && p.y < y + 0.025); if (Q.length < 12) continue;
    const cuenta = new Map(); for (const [, h] of Q) cuenta.set(h, (cuenta.get(h) || 0) + 1); const h = [...cuenta].sort((x, y) => y[1] - x[1])[0][0];
    const xs = Q.map(([p]) => p.x), zs = Q.map(([p]) => p.z), cx = (pc(xs.slice(), 0.97) + pc(xs.slice(), 0.03)) / 2, cz = (pc(zs.slice(), 0.97) + pc(zs.slice(), 0.03)) / 2;
    R.push({ h, y0: y, y1: y + 0.025, cx, cz, rx: pc(Q.map(([p]) => Math.abs(p.x - cx)), 0.96), zf: pc(Q.map(([p]) => p.z - cz), 0.97), zb: -pc(Q.map(([p]) => p.z - cz), 0.03) }); }
  console.log(`tronco: ${R.length} rodajas de 2,5 cm, de ${(ymin).toFixed(2)} a ${(ymax).toFixed(2)} m`);
  return R;
})();
// (los puntos del brazo de un lado, con su grosor: del hombro al codo, del codo a la muñeca y la mano hasta los nudillos)
const BRAZOS = ['Left', 'Right'].map((L) => ({ L, arm: AD.por.get(L + 'Arm'), fore: AD.por.get(L + 'ForeArm'), hand: AD.por.get(L + 'Hand'), dedo: AD.por.get(L + 'HandMiddle1') })).filter((b) => b.arm && b.fore && b.hand);
function puntosBrazo(W, b) {
  const P = (n) => pDe(W.get(n)), A = P(b.arm), E = P(b.fore), H = P(b.hand), F = b.dedo ? P(b.dedo) : H.clone().add(H.clone().sub(E).setLength(0.08)), out = [];
  for (const [p, q, r0, r1, n] of [[A, E, 0.045, 0.038, 5], [E, H, 0.036, 0.028, 5], [H, F, 0.03, 0.022, 3]]) for (let k = 1; k <= n; k++) { const t = k / n; out.push([p.clone().lerp(q, t), r0 + (r1 - r0) * t]); }
  return out.slice(2);   // (los primeros, pegados al hombro, van siempre «dentro»: el hombro es parte del tronco)
}
// (cuánto entra un punto en el tronco: >0, metros dentro; y hacia dónde salir, en el mundo)
function dentro(W, p, r) {
  let peor = -1, sale = null;
  const C = W.cache || (W.cache = new Map());
  // (el punto, llevado al reposo con el hueso de cada rodaja: así se mide en el tronco derecho)
  for (const R of rodajas) { let c = C.get(R.h); if (!c) { const M = W.get(R.h); c = { inv: WD0.get(R.h).clone().multiply(M.clone().invert()), q: qDe(M).multiply(qDe(WD0.get(R.h)).invert()) }; C.set(R.h, c); } const l = p.clone().applyMatrix4(c.inv); if (l.y < R.y0 || l.y >= R.y1) continue;
    const dx = l.x - R.cx, dz = l.z - R.cz, rz = dz >= 0 ? R.zf : R.zb, e = Math.hypot(dx / (R.rx + r + HOLGURA), dz / (rz + r + HOLGURA)); if (e >= 1) continue;
    const prof = (1 - e) * Math.min(R.rx, rz); if (prof > peor) { peor = prof; sale = new THREE.Vector3(dx, 0, dz).normalize().applyQuaternion(c.q); } }
  return peor > 0 ? { prof: peor, sale } : null;
}
function fkLocales(locales, hipT) {
  const W = new Map(), m = new THREE.Matrix4();
  for (const n of AD.orden) { const r = AD.rest.get(n), q = locales.get(n) || r.r, t = n === hipsD && hipT ? hipT : r.t; m.compose(t, q, r.s); const p = AD.padre.get(n); W.set(n, p ? W.get(p).clone().multiply(m) : m.clone()); }
  return W;
}
function corrigeChoques(nombre, N, rotO, hipO) {
  if (!CHOQUES || !rodajas.length) return;
  const giro = BRAZOS.map(() => new Array(N).fill(null)); let antes = 0, despues = 0;
  for (let i = 0; i < N; i++) {
    const locales = new Map(); for (const [nd] of parejas) locales.set(nd, new THREE.Quaternion().fromArray(rotO.get(nd), i * 4));
    const W = fkLocales(locales, new THREE.Vector3().fromArray(hipO, i * 3));
    BRAZOS.forEach((b, bi) => {
      const piv = pDe(W.get(b.arm)), P = puntosBrazo(W, b), choca = (Q) => { let s = null; for (const [p, r] of P) { const c = dentro(W, Q ? p.clone().sub(piv).applyQuaternion(Q).add(piv) : p, r); if (c && (!s || c.prof > s.prof)) s = { ...c, p }; } return s; };
      const c0 = choca(null); if (!c0) return; antes++;
      // (se abre el brazo desde el hombro, hacia fuera de donde choca: el eje, perpendicular al brazo y a la salida)
      const dir = c0.p.clone().sub(piv).normalize(), eje = new THREE.Vector3().crossVectors(dir, c0.sale); if (eje.lengthSq() < 1e-8) return; eje.normalize();
      let Q = null; for (let g = 2; g <= 60; g += 2) { const q = new THREE.Quaternion().setFromAxisAngle(eje, g * Math.PI / 180); if (!choca(q)) { Q = q; break; } }
      if (!Q) { Q = new THREE.Quaternion().setFromAxisAngle(eje, 60 * Math.PI / 180); despues++; }
      giro[bi][i] = Q;
    });
  }
  // (repartido en el tiempo: en cada imagen, el mayor giro de las de alrededor, y luego alisado; así entra y sale sin tirones)
  BRAZOS.forEach((b, bi) => {
    const rv = giro[bi].map((q) => { if (!q) return new THREE.Vector3(); const a = 2 * Math.acos(Math.min(1, Math.abs(q.w))), s = Math.sqrt(Math.max(0, 1 - q.w * q.w)); return s < 1e-6 ? new THREE.Vector3() : new THREE.Vector3(q.x / s, q.y / s, q.z / s).multiplyScalar(a * Math.sign(q.w || 1)); });
    if (!rv.some((v) => v.lengthSq() > 0)) return;
    const VEN = 4, mx = rv.map((_, i) => { let best = rv[i]; for (let j = Math.max(0, i - VEN); j <= Math.min(N - 1, i + VEN); j++) if (rv[j].length() > best.length()) best = rv[j]; return best; });
    const SIG = 2.5, lis = mx.map((_, i) => { const s = new THREE.Vector3(); let sw = 0; for (let j = Math.max(0, i - 8); j <= Math.min(N - 1, i + 8); j++) { const w = Math.exp(-((j - i) ** 2) / (2 * SIG * SIG)); s.addScaledVector(mx[j], w); sw += w; } return s.divideScalar(sw); });
    for (let i = 0; i < N; i++) { const v = lis[i], a = v.length(); if (a < 1e-5) continue;
      const D = new THREE.Quaternion().setFromAxisAngle(v.clone().divideScalar(a), a);
      const locales = new Map(); for (const [nd] of parejas) locales.set(nd, new THREE.Quaternion().fromArray(rotO.get(nd), i * 4));
      const W = fkLocales(locales, new THREE.Vector3().fromArray(hipO, i * 3)), qp = qDe(W.get(AD.padre.get(b.arm))), qa = qDe(W.get(b.arm));
      const ql = qp.invert().multiply(D.multiply(qa)).normalize(); rotO.get(b.arm).set([ql.x, ql.y, ql.z, ql.w], i * 4); }
  });
  // (y otra pasada para contar lo que queda)
  let quedan = 0; for (let i = 0; i < N; i++) { const locales = new Map(); for (const [nd] of parejas) locales.set(nd, new THREE.Quaternion().fromArray(rotO.get(nd), i * 4)); const W = fkLocales(locales, new THREE.Vector3().fromArray(hipO, i * 3));
    for (const b of BRAZOS) if (puntosBrazo(W, b).some(([p, r]) => dentro(W, p, r - HOLGURA * 0.5))) quedan++; }
  if (antes) console.log(`  ${nombre}: el brazo entraba en el cuerpo en ${antes} imágenes (de ${N} × 2 brazos); quedan ${quedan}${despues ? ` (${despues} sin salida del todo)` : ''}`);
}

for (const a of RD.listAnimations()) a.dispose();
for (const aS of RS.listAnimations()) {
  // (los mismos instantes que el de rizos, desde su primer fotograma: sus clips empiezan en 1/30 s, no en 0. Con un fotograma de más al
  // principio, el juego —que quita el último de andar y correr para que den vueltas sin tirón (glbChar.js, seamless)— los dejaba un
  // fotograma desfasados: en la carrera, la décima parte de la zancada; tools/pelotari-compara.mjs)
  const canales = aS.listChannels(); let fin = 0, ini = Infinity; for (const c of canales) { const t = c.getSampler().getInput().getArray(); fin = Math.max(fin, t[t.length - 1]); ini = Math.min(ini, t[0]); }
  const N = Math.max(2, Math.round((fin - ini) * FPS) + 1), tiempos = Float32Array.from({ length: N }, (_, i) => Math.min(fin, ini + i / FPS)); tiempos[N - 1] = fin;
  const rotO = new Map(parejas.map(([nd]) => [nd, new Float32Array(N * 4)])), hipO = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const t = tiempos[i], local = new Map();
    for (const c of canales) { const n = c.getTargetNode(), ruta = c.getTargetPath(); if (!n || ruta === 'weights') continue;
      const L = local.get(n) || (() => { const r = AS.rest.get(n); const x = { t: r.t.clone(), r: r.r.clone(), s: r.s.clone() }; local.set(n, x); return x; })();
      const v = muestra(c, t); if (ruta === 'rotation') L.r.copy(v).normalize(); else if (ruta === 'translation') L.t.copy(v); else if (ruta === 'scale') L.s.copy(v); }
    const WS = fk(AS, local);
    // (el nuevo, de padres a hijos: cada hueso emparejado, al giro de mundo del de rizos con la corrección de reposos)
    const WDq = new Map(), localD = new Map();
    for (const nd of AD.orden) {
      const p = AD.padre.get(nd), qp = p ? WDq.get(p) || qDe(WD0.get(p)) : new THREE.Quaternion();
      const ns = corr.has(nd) ? AS.por.get(limpio(nd.getName())) : null;
      let qw;
      if (ns) { qw = qDe(WS.get(ns)).multiply(corr.get(nd)); const ql = qp.clone().invert().multiply(qw).normalize(); localD.set(nd, ql); rotO.get(nd).set([ql.x, ql.y, ql.z, ql.w], i * 4); }
      else qw = qp.clone().multiply(AD.rest.get(nd).r);
      WDq.set(nd, qw);
    }
    // (la cadera: lo que se mueve en el mundo respecto al reposo, a la escala del nuevo y en el espacio de su padre)
    const pS = pDe(WS.get(hipsS)).sub(pDe(WS0.get(hipsS))).multiplyScalar(k), pHd = pDe(WD0.get(hipsD)).add(pS);
    const pp = AD.padre.get(hipsD), MpI = pp ? WD0.get(pp).clone().invert() : new THREE.Matrix4(); pHd.applyMatrix4(MpI);
    hipO.set([pHd.x, pHd.y, pHd.z], i * 3);
  }
  corrigeChoques(aS.getName(), N, rotO, hipO);
  const A = D.createAnimation(aS.getName()), entrada = D.createAccessor().setType('SCALAR').setArray(tiempos).setBuffer(buf);
  for (const [nd] of parejas) {
    const S2 = D.createAnimationSampler().setInterpolation('LINEAR').setInput(entrada).setOutput(D.createAccessor().setType('VEC4').setArray(rotO.get(nd)).setBuffer(buf));
    A.addSampler(S2); A.addChannel(D.createAnimationChannel().setTargetNode(nd).setTargetPath('rotation').setSampler(S2));
  }
  const SH = D.createAnimationSampler().setInterpolation('LINEAR').setInput(entrada).setOutput(D.createAccessor().setType('VEC3').setArray(hipO).setBuffer(buf));
  A.addSampler(SH); A.addChannel(D.createAnimationChannel().setTargetNode(hipsD).setTargetPath('translation').setSampler(SH));
}
console.log('clips:', RD.listAnimations().map((a) => a.getName()).join(' '));
await D.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [PX, PX], quality: 90 }), resample({ tolerance: 1e-4 }), dedup(), prune({ keepLeaves: true }), reorder({ encoder: MeshoptEncoder }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(SAL, D); console.log('hecho', SAL);
