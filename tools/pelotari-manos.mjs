// EN OBRAS (12 dic 2026, tarde): NO USAR TODAVÍA PARA EL JUEGO. El autor, viendo a los jueces: «las manos de los jueces son enormes, los dedos son
// enormes… a nivel morfológico tienen que tener unas medidas y unas escalas normales y reales»; «tiene que haber línea continua tanto de la muñeca
// hasta el codo». Medido: la mano del Meshy del juez mide 22,5 cm (12,5 % de su altura; lo real, 10,8 %, unos 19,5 cm) y sus huesos de dedos van
// repartidos a partes iguales, no en las articulaciones: llevada hueso a hueso a los del de rizos, se estiraba hasta 24 cm. Falta: la mano entera a
// escala real con sus articulaciones en su sitio, y el antebrazo con perfil continuo del codo a la muñeca. Lo que sí queda resuelto aquí: la
// costura sin raya ni cambio de color (pasos 5 y 6) y la textura de la mano recogida en una pequeña.
// LAS MANOS SIN TACOS PARA QUIEN NO ES PELOTARI (12 dic 2026). El autor: «Pero has generado los jueces y en las manos llevan tacos y no pueden
// llevar tacos. Solo llevan tacos los pelotaris»; «Ni los jueces, ni los botilleros, ni los vecinos espectadores». El cuerpo del de rizos trae
// los tacos en la propia malla de la mano (las almohadillas de la palma y el esparadrapo de los dedos): pintarlos de piel no basta, queda su
// bulto. Así que, como con la cabeza (tools/pelotari-cabeza.mjs), se cambian las manos:
//   · el antebrazo del de rizos se corta a 9 cm de la muñeca (DESDE_MUNECA), de través, por encima de donde llevaba la muñequera;
//   · la mano del modelo de Meshy del personaje (la de su lámina, sin tacos) se pone en los huesos del de rizos: cada punto, con los marcos de
//     sus huesos —el antebrazo, la mano y cada falange, medidos con sus articulaciones, no con el giro de cada hueso— llevados del suyo al del
//     de rizos. Sin escalar nada: los dos cuerpos son el mismo de la lámina;
//   · entre los dos bordes, una tira cosida punto por punto (sin rendijas), con la piel de su mano;
//   · su piel, del tono del antebrazo del de rizos en el corte (que la herramienta de la cabeza ya puso del de su cara);
//   · los pesos: los suyos en sus huesos, y junto al corte, fundidos con los del de rizos.
// Uso: node tools/pelotari-manos.mjs <personaje.glb (de pelotari-cabeza)> <meshy-con-dedos.glb> <salida.glb> [PX]
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize, dedup, prune, reorder, meshopt, textureCompress } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import sharp from 'sharp'; import * as THREE from 'three';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const [,, BASE, DON, SAL, PXa] = process.argv; const PX = +(PXa || 2048);
if (!BASE || !DON || !SAL) { console.error('uso: node tools/pelotari-manos.mjs <personaje.glb> <meshy-con-dedos.glb> <salida.glb> [PX]'); process.exit(1); }
// (9 cm: por encima de donde llevaba la muñequera el de rizos, que queda entera del lado de la mano nueva —a 4,5 cm quedaba su resto, una franja
// clara—; y su mano empieza 4 mm más allá del corte, S0: la tira entre los dos tiene anchura de verdad y no queda rendija)
const DESDE_MUNECA = +(process.env.MANOS_CORTE || 0.09), FUNDE = 0.02, S0 = 0.004;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const nom = (n) => n.getName().replace(/^mixamorig:?/, '');
const matK = (skin) => { const J = skin.listJoints(), ib = skin.getInverseBindMatrices().getArray(); return new THREE.Matrix4().fromArray(J[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ib.slice(0, 16)))); };
const DEDOS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
function modelo(doc) {
  const node = doc.getRoot().listNodes().find((n) => n.getMesh() && n.getSkin() && n.getName() === 'cuerpo'), skin = node.getSkin(), J = skin.listJoints(), NJ = J.map(nom);
  const JP = {}; J.forEach((j, i) => { JP[NJ[i]] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(j.getWorldMatrix())); });
  return { node, skin, NJ, K: matK(skin), JP };
}
// (los marcos de los huesos del brazo de un lado: el origen en su articulación, x hacia la siguiente, z de través a la palma)
function marcos(JP, S) {
  const side = JP[S + 'HandIndex1'].clone().sub(JP[S + 'HandPinky1']).normalize(), F = {};
  const mk = (o, x) => { const X = x.clone().normalize(), Z = new THREE.Vector3().crossVectors(X, side).normalize(), Y = new THREE.Vector3().crossVectors(Z, X); return new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(o); };
  const hand = JP[S + 'Hand'], fore = mk(hand, hand.clone().sub(JP[S + 'ForeArm']));
  F[S + 'ForeArm'] = fore; F[S + 'ForeArmTwist'] = fore; F[S + 'Hand'] = mk(hand, JP[S + 'HandMiddle1'].clone().sub(hand));
  for (const d of DEDOS) { let prev = null; for (let k = 1; k <= 4; k++) { const n = `${S}Hand${d}${k}`; if (!JP[n]) break; const sig = JP[`${S}Hand${d}${k + 1}`];
    const dir = sig ? sig.clone().sub(JP[n]) : prev; if (!dir) break; F[n] = mk(JP[n], dir); prev = dir; } }
  return { F, fore, eje: new THREE.Vector3().setFromMatrixColumn(fore, 0), Y: new THREE.Vector3().setFromMatrixColumn(fore, 1) };
}
const B = await io.read(BASE), D = await io.read(DON); await B.transform(dequantize()); await D.transform(dequantize());
const MB = modelo(B), MD = modelo(D), KBi = MB.K.clone().invert(), buf = B.getRoot().listBuffers()[0];
const delLado = (S) => (n) => n === S + 'ForeArm' || n === S + 'ForeArmTwist' || n.startsWith(S + 'Hand');
const mediana = (a) => { const s = Float64Array.from(a).sort(); return s[s.length >> 1]; };

for (const S of ['Left', 'Right']) {
  const FB = marcos(MB.JP, S), FD = marcos(MD.JP, S), es = delLado(S);
  // (el corte: un plano de través al antebrazo, a DESDE_MUNECA de la muñeca; s > 0, hacia la mano)
  const P0 = MB.JP[S + 'Hand'].clone().addScaledVector(FB.eje, -DESDE_MUNECA), n = FB.eje, sDe = (w) => w.clone().sub(P0).dot(n);
  // (cada hueso del suyo al del de rizos: M = marco de rizos · marco suyo⁻¹; la última falange que el de rizos no tiene, a continuación de la anterior)
  const mapa = {}; for (const [k, fd] of Object.entries(FD.F)) { let fb = FB.F[k];
    if (!fb) { const k3 = k.replace(/4$/, '3'); const f3 = FB.F[k3]; if (!f3) continue; const largo = MD.JP[k].distanceTo(MD.JP[k3]); fb = f3.clone(); const X = new THREE.Vector3().setFromMatrixColumn(f3, 0); fb.setPosition(new THREE.Vector3().setFromMatrixPosition(f3).addScaledVector(X, largo)); }
    mapa[k] = fb.clone().multiply(fd.clone().invert()); }
  const idxB = (nm) => { let i = MB.NJ.indexOf(nm); if (i < 0) i = MB.NJ.indexOf(nm.replace(/4$/, '3')); return i; };

  // ---- 1. EL DE RIZOS: lo de este brazo pasado el corte, fuera, y los triángulos que lo cruzan, partidos justo por el plano (con todos sus datos
  // repartidos: posición, normal, textura, pesos y los de la camiseta): el borde queda en el corte, sin dientes de sierra ni puntos movidos
  let baseLazo = null;
  for (const p of MB.node.getMesh().listPrimitives()) {
    if (/^mano_|^cabeza|boca/i.test(p.getMaterial()?.getName() || '')) continue;
    const P = p.getAttribute('POSITION'), I = p.getIndices().getArray(), nv = P.getCount(), JOa = p.getAttribute('JOINTS_0'), WEa = p.getAttribute('WEIGHTS_0');
    const W = [], sv = [], brazo = [], v = [], j = [], w = [];
    for (let i = 0; i < nv; i++) { P.getElement(i, v); const q = new THREE.Vector3(...v).applyMatrix4(MB.K); W.push(q); sv.push(sDe(q));
      JOa.getElement(i, j); WEa.getElement(i, w); let s = 0; for (let k = 0; k < 4; k++) if (es(MB.NJ[j[k]] || '')) s += w[k]; brazo.push(s > 0.5 ? 1 : 0); }
    let toca = false; for (let t = 0; t < I.length && !toca; t += 3) for (let c = 0; c < 3; c++) if (brazo[I[t + c]] && sv[I[t + c]] > 0) toca = true;
    if (!toca) continue;
    const sems = p.listSemantics(), A = {}; for (const sm of sems) { const at = p.getAttribute(sm); A[sm] = { at, n: at.getElementSize(), arr: Array.from(at.getArray()) }; }
    const nuevos = new Map();
    const corte = (a, b) => { const key = a < b ? a + ',' + b : b + ',' + a; if (nuevos.has(key)) return nuevos.get(key); const t = sv[a] / (sv[a] - sv[b]), idx = W.length;
      for (const sm of sems) { const X = A[sm], n = X.n; if (sm === 'JOINTS_0') continue;
        if (sm === 'WEIGHTS_0') { const J = A.JOINTS_0, m = new Map(); for (const [i, f] of [[a, 1 - t], [b, t]]) for (let c = 0; c < 4; c++) { const wt = X.arr[i * 4 + c]; if (wt > 0) m.set(J.arr[i * 4 + c], (m.get(J.arr[i * 4 + c]) || 0) + wt * f); }
          const L = [...m.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4), sw = L.reduce((x, y) => x + y[1], 0) || 1; for (let c = 0; c < 4; c++) { J.arr.push(L[c] ? L[c][0] : 0); X.arr.push(L[c] ? L[c][1] / sw : 0); } continue; }
        const base = X.arr.length; for (let e = 0; e < n; e++) X.arr.push(X.arr[a * n + e] * (1 - t) + X.arr[b * n + e] * t);
        if (sm === 'NORMAL') { const l = Math.hypot(X.arr[base], X.arr[base + 1], X.arr[base + 2]) || 1; for (let e = 0; e < 3; e++) X.arr[base + e] /= l; } }
      W.push(W[a].clone().lerp(W[b], t)); sv.push(0); brazo.push(1); nuevos.set(key, idx); return idx; };
    const quedan = []; let nf = 0;
    for (let t = 0; t < I.length; t += 3) { const T = [I[t], I[t + 1], I[t + 2]];
      if (!T.some((i) => brazo[i])) { quedan.push(...T); continue; }
      const dentro = T.map((i) => sv[i] <= 0); if (dentro.every(Boolean)) { quedan.push(...T); continue; } nf++; if (!dentro.some(Boolean)) continue;
      const poli = []; for (let c = 0; c < 3; c++) { const x = T[c], y = T[(c + 1) % 3]; if (sv[x] <= 0) poli.push(x); if ((sv[x] <= 0) !== (sv[y] <= 0)) poli.push(corte(x, y)); }
      for (let c = 1; c + 1 < poli.length; c++) quedan.push(poli[0], poli[c], poli[c + 1]); }
    for (const sm of sems) { const X = A[sm], C = X.at.getArray().constructor; X.at.setArray(new C(X.arr)); }
    p.setIndices(B.createAccessor().setArray(new Uint32Array(quedan)).setType('SCALAR').setBuffer(buf));
    const lazo = lazoBorde(quedan, (i) => brazo[i] && Math.abs(sv[i]) < 1e-6, (i) => W[i]);
    if (lazo && (!baseLazo || lazo.length > baseLazo.ids.length)) baseLazo = { p, ids: lazo, W, sv, brazo, I: quedan, UV: p.getAttribute('TEXCOORD_0'), JO: p.getAttribute('JOINTS_0'), WE: p.getAttribute('WEIGHTS_0'), P: p.getAttribute('POSITION') };
    { const MU = p.getAttribute('_MUNECA'); if (MU) { let quedaMu = 0; const m = []; const usadosB = new Set(quedan); for (const i of usadosB) { if (i >= nv) continue; MU.getElement(i, m); if (m[0] > -0.9 && brazo[i]) quedaMu++; } console.log(`${S}: puntos de la muñequera del de rizos que quedan: ${quedaMu}`); } }
    console.log(`${S}: del de rizos se van ${nf} triángulos de la mano (los del borde, partidos por el corte)`);
  }
  if (!baseLazo) throw new Error(`${S}: no encuentro el borde del corte en el de rizos`);

  // ---- 2. SU MANO, en los huesos del de rizos; y sus triángulos del borde, partidos también por el corte
  const dp = MD.node.getMesh().listPrimitives().find((p) => !/Eyelid/.test(p.getMaterial()?.getName() || '')) || MD.node.getMesh().listPrimitives()[0];
  const P = dp.getAttribute('POSITION'), NO = dp.getAttribute('NORMAL'), JO = dp.getAttribute('JOINTS_0'), WE = dp.getAttribute('WEIGHTS_0'), UV = dp.getAttribute('TEXCOORD_0'), I = dp.getIndices().getArray(), nv = P.getCount();
  const R3 = new THREE.Matrix3().setFromMatrix4(MD.K), Q = new Array(nv), N = new Array(nv), sv = new Array(nv).fill(-1), brazo = new Array(nv).fill(0), pesos = new Array(nv), UVd = new Array(nv);
  const v = [], j = [], w = [], nn = [], uv = [];
  for (let i = 0; i < nv; i++) {
    UV.getElement(i, uv); UVd[i] = [uv[0], uv[1]];
    JO.getElement(i, j); WE.getElement(i, w); let s = 0; for (let k = 0; k < 4; k++) if (es(MD.NJ[j[k]] || '')) s += w[k]; if (s < 0.5) continue; brazo[i] = 1;
    P.getElement(i, v); NO.getElement(i, nn); const q = new THREE.Vector3(...v).applyMatrix4(MD.K), m = new THREE.Vector3(...nn).applyMatrix3(R3).normalize();
    const acc = new THREE.Vector3(), accN = new THREE.Vector3(); let sw = 0; const pw = new Map();
    for (let k = 0; k < 4; k++) { if (w[k] <= 0) continue; const nm = MD.NJ[j[k]], M = mapa[nm]; if (!M) continue; acc.addScaledVector(q.clone().applyMatrix4(M), w[k]); accN.addScaledVector(m.clone().applyMatrix3(new THREE.Matrix3().setFromMatrix4(M)), w[k]); sw += w[k];
      const ib = idxB(nm); if (ib >= 0) pw.set(ib, (pw.get(ib) || 0) + w[k]); }
    if (sw < 0.5) { brazo[i] = 0; continue; }
    Q[i] = acc.divideScalar(sw); N[i] = accN.normalize(); sv[i] = sDe(Q[i]); pesos[i] = pw;
  }
  const cortes = new Map(), corteD = (a, b) => { const key = a < b ? a + ',' + b : b + ',' + a; if (cortes.has(key)) return cortes.get(key); const t = (sv[a] - S0) / (sv[a] - sv[b]), idx = Q.length;
    Q.push(Q[a].clone().lerp(Q[b], t)); N.push(N[a].clone().lerp(N[b], t).normalize()); UVd.push([UVd[a][0] * (1 - t) + UVd[b][0] * t, UVd[a][1] * (1 - t) + UVd[b][1] * t]);
    const m = new Map(); for (const [i, f] of [[a, 1 - t], [b, t]]) for (const [jj, ww] of pesos[i]) m.set(jj, (m.get(jj) || 0) + ww * f); pesos.push(m); sv.push(S0); brazo.push(1); cortes.set(key, idx); return idx; };
  const tris = [];
  for (let t = 0; t < I.length; t += 3) { const T = [I[t], I[t + 1], I[t + 2]]; if (!T.every((i) => brazo[i])) continue;
    const dentro = T.map((i) => sv[i] >= S0); if (dentro.every(Boolean)) { tris.push(...T); continue; } if (!dentro.some(Boolean)) continue;
    const poli = []; for (let c = 0; c < 3; c++) { const x = T[c], y = T[(c + 1) % 3]; if (sv[x] >= S0) poli.push(x); if ((sv[x] >= S0) !== (sv[y] >= S0)) poli.push(corteD(x, y)); }
    for (let c = 1; c + 1 < poli.length; c++) tris.push(poli[0], poli[c], poli[c + 1]); }
  const donLazo = lazoBorde(tris, (i) => Math.abs(sv[i] - S0) < 1e-6, (i) => Q[i]);
  if (!donLazo) throw new Error(`${S}: no encuentro el borde de su mano`);

  // ---- 3. LOS DOS BORDES, IGUALES. Cortando triángulos enteros el borde del de rizos queda en dientes de sierra y el antebrazo de su modelo
  // no tiene la misma sección que el del de rizos: de cerca salían escalones y picos. Ahora los dos bordes van al plano del corte, y en sus
  // últimos 3 cm (IGUALA) el antebrazo de su mano toma el centro y, ángulo a ángulo, el grosor del de rizos, con sus normales: los dos bordes
  // coinciden punto por punto y la piel sigue sin escalón
  const IGUALA = 0.03, suave = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
  const e1 = FB.Y.clone(), e2 = new THREE.Vector3().crossVectors(n, e1);
  const NBa = baseLazo.p.getAttribute('NORMAL'), RB3 = new THREE.Matrix3().setFromMatrix4(MB.K);
  if (process.env.DIAG) { const sb = baseLazo.ids.map((i) => sDe(baseLazo.W[i]) * 100), sd = donLazo.map((i) => sDe(Q[i]) * 100); console.log(`${S} DIAG borde de rizos ${baseLazo.ids.length} puntos, s ${Math.min(...sb).toFixed(2)}..${Math.max(...sb).toFixed(2)} cm; suyo ${donLazo.length}, s ${Math.min(...sd).toFixed(2)}..${Math.max(...sd).toFixed(2)} cm`); }
  const centro = (pts) => pts.reduce((a, q) => a.add(q), new THREE.Vector3()).divideScalar(pts.length);
  const Cb = centro(baseLazo.ids.map((i) => baseLazo.W[i]));
  // (solo de través: a lo largo del brazo su borde se queda a S0 del corte, para que la tira tenga anchura)
  const Cd = centro(donLazo.map((i) => Q[i])), mueve = Cb.clone().sub(Cd); mueve.addScaledVector(n, -mueve.dot(n));
  for (const i of new Set(tris)) { if (sv[i] - S0 >= IGUALA) continue; Q[i].addScaledVector(mueve, 1 - suave((sv[i] - S0) / IGUALA)); }
  const polar = (q) => { const d = q.clone().sub(Cb); d.addScaledVector(n, -d.dot(n)); return { a: Math.atan2(d.dot(e2), d.dot(e1)), r: d.length(), d }; };
  // (el grosor de cada uno en el corte, en función del ángulo; y la normal del de rizos)
  const tabla = (pts) => pts.map(({ q, m }) => ({ ...polar(q), m })).sort((x, y) => x.a - y.a);
  const enAng = (T, a, campo) => { let k = T.findIndex((x) => x.a > a); if (k < 0) k = T.length; const A0 = T[(k - 1 + T.length) % T.length], A1 = T[k % T.length];
    let da = A1.a - A0.a; if (da <= 0) da += 2 * Math.PI; let ta = a - A0.a; if (ta < 0) ta += 2 * Math.PI; const t = Math.max(0, Math.min(1, ta / da));
    return campo === 'm' ? A0.m.clone().lerp(A1.m, t).normalize() : A0.r + (A1.r - A0.r) * t; };
  const TB = tabla(baseLazo.ids.map((i) => { NBa.getElement(i, nn); return { q: baseLazo.W[i], m: new THREE.Vector3(...nn).applyMatrix3(RB3).normalize() }; }));
  const TD = tabla(donLazo.map((i) => ({ q: Q[i], m: N[i] })));
  for (const i of new Set(tris)) { if (sv[i] - S0 >= IGUALA) continue; const t = 1 - suave((sv[i] - S0) / IGUALA), P = polar(Q[i]), k = 1 + (enAng(TB, P.a) / Math.max(1e-4, enAng(TD, P.a)) - 1) * t;
    Q[i].addScaledVector(P.d, k - 1); N[i] = N[i].clone().multiplyScalar(1 - t).addScaledVector(enAng(TB, P.a, 'm'), t).normalize(); }
  // ---- LA TIRA ENTRE LOS DOS BORDES (cremallera por el ángulo alrededor del antebrazo)
  const angDe = (q) => polar(q).a;
  const ordena = (ids, pos) => { let a = ids.map((i) => angDe(pos(i)));
    // (sentido creciente y empezando por el de menor ángulo)
    let sube = 0; for (let k = 0; k < a.length; k++) { let d = a[(k + 1) % a.length] - a[k]; d = Math.atan2(Math.sin(d), Math.cos(d)); sube += d; }
    if (sube < 0) { ids = ids.slice().reverse(); a = a.slice().reverse(); }
    const k0 = a.indexOf(Math.min(...a)); ids = ids.slice(k0).concat(ids.slice(0, k0)); a = a.slice(k0).concat(a.slice(0, k0));
    for (let k = 1; k < a.length; k++) while (a[k] < a[k - 1]) a[k] += 2 * Math.PI; return { ids, a }; };
  const A = ordena(baseLazo.ids, (i) => baseLazo.W[i]), Bz = ordena(donLazo, (i) => Q[i]);
  if (process.env.DIAG) { const vuelta = (o) => (o.a[o.a.length - 1] - o.a[0]) / (2 * Math.PI); const saltos = (o) => o.a.filter((x, k) => k && x - o.a[k - 1] > 0.6).length; console.log(`${S} DIAG vueltas: rizos ${vuelta(A).toFixed(2)} (saltos ${saltos(A)}), suyo ${vuelta(Bz).toFixed(2)} (saltos ${saltos(Bz)})`); }

  // ---- 4. EL TROZO NUEVO: su mano + los puntos del borde del de rizos (duplicados, con sus pesos) + la tira
  const usados = [...new Set(tris)], loc = new Map(); usados.forEach((i, k) => loc.set(i, k));
  const nD = usados.length, nA = A.ids.length, POS = [], NOR = [], UVS = [], JOS = [], WES = [];
  // (los pesos del de rizos en su borde, para fundir los de su mano junto al corte)
  const pesoBase = (i) => { const jj = [], ww = []; baseLazo.JO.getElement(i, jj); baseLazo.WE.getElement(i, ww); const m = new Map(); for (let k = 0; k < 4; k++) if (ww[k] > 0) m.set(jj[k], (m.get(jj[k]) || 0) + ww[k]); return m; };
  const masCerca = (q) => { let best = 0, bd = 1e9; A.ids.forEach((i, k) => { const d = baseLazo.W[i].distanceToSquared(q); if (d < bd) { bd = d; best = k; } }); return A.ids[best]; };
  const pon4 = (m) => { const L = [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4), s = L.reduce((x, y) => x + y[1], 0) || 1; const jj = [0, 0, 0, 0], ww = [0, 0, 0, 0]; L.forEach(([a, b], k) => { jj[k] = a; ww[k] = b / s; }); JOS.push(...jj); WES.push(...ww); };
  for (const i of usados) {
    const q = Q[i].clone().applyMatrix4(KBi); POS.push(q.x, q.y, q.z); const m = N[i].clone().applyMatrix3(new THREE.Matrix3().setFromMatrix4(KBi)).normalize(); NOR.push(m.x, m.y, m.z);
    UVS.push(UVd[i][0], UVd[i][1]);
    let pw = pesos[i]; if (sv[i] - S0 < FUNDE) { const t = Math.max(0, sv[i] - S0) / FUNDE, pb = pesoBase(masCerca(Q[i])), mix = new Map(); for (const [a, b] of pb) mix.set(a, (mix.get(a) || 0) + b * (1 - t)); for (const [a, b] of pw) mix.set(a, (mix.get(a) || 0) + b * t); pw = mix; }
    pon4(pw);
  }
  // (la tira, con puntos propios: los del borde del de rizos —su sitio, su normal y sus pesos— y los del borde de su mano repetidos; el último
  // de cada borde, el primero otra vez, una vuelta más allá. Lleva su propia textura, una franja del color del de rizos en el corte ángulo a
  // ángulo (paso 5): con la textura de su mano la tira cruzaba las costuras de esa textura y salía una raya fina de otro color)
  const NB = baseLazo.p.getAttribute('NORMAL'), nBz = Bz.ids.length, angTira = [];
  for (let k = 0; k <= nA; k++) { const i = A.ids[k % nA], q = baseLazo.W[i].clone().applyMatrix4(KBi); POS.push(q.x, q.y, q.z); NB.getElement(i, nn); NOR.push(...nn); UVS.push(0, 0); pon4(pesoBase(i)); angTira.push(A.a[k % nA] + (k === nA ? 2 * Math.PI : 0)); }
  for (let k = 0; k <= nBz; k++) { const L = loc.get(Bz.ids[k % nBz]); POS.push(...POS.slice(L * 3, L * 3 + 3)); NOR.push(...NOR.slice(L * 3, L * 3 + 3)); UVS.push(0, 0); JOS.push(...JOS.slice(L * 4, L * 4 + 4)); WES.push(...WES.slice(L * 4, L * 4 + 4)); angTira.push(Bz.a[k % nBz] + (k === nBz ? 2 * Math.PI : 0)); }
  const IDX = tris.map((i) => loc.get(i)), ia = (k) => nD + k, ib = (k) => nD + nA + 1 + k;
  const cara = (a, b, c) => { const pa = new THREE.Vector3(POS[a * 3], POS[a * 3 + 1], POS[a * 3 + 2]).applyMatrix4(MB.K), pb = new THREE.Vector3(POS[b * 3], POS[b * 3 + 1], POS[b * 3 + 2]).applyMatrix4(MB.K), pc = new THREE.Vector3(POS[c * 3], POS[c * 3 + 1], POS[c * 3 + 2]).applyMatrix4(MB.K);
    const nrm = new THREE.Vector3().crossVectors(pb.clone().sub(pa), pc.clone().sub(pa)), cen = pa.clone().add(pb).add(pc).divideScalar(3), rad = cen.clone().sub(P0); rad.addScaledVector(n, -rad.dot(n));
    if (nrm.dot(rad) < 0) IDX.push(a, c, b); else IDX.push(a, b, c); };
  { let i = 0, k = 0; const angA = (x) => x < nA ? A.a[x] : A.a[x - nA] + 2 * Math.PI, angB = (x) => x < nBz ? Bz.a[x] : Bz.a[x - nBz] + 2 * Math.PI;
    while (i < nA || k < nBz) { if (i < nA && (k >= nBz || angA(i + 1) <= angB(k + 1))) { cara(ia(i), ia(i + 1), ib(k)); i++; } else { cara(ia(i), ib(k + 1), ib(k)); k++; } } }

  // ---- 5. SU TEXTURA: solo los trozos de la textura de Meshy que usa su mano (sus islas), juntos en una textura pequeña —la mano ocupa trozos
  // sueltos por toda la de Meshy y recortada salía casi entera: dos texturas grandes de más por personaje—; con un margen de 16 píxeles alrededor
  // de cada isla (al alejarse no asoma lo de al lado) y un sitio para la franja de la tira (paso 6). Al final, a la densidad del cuerpo
  const img = Buffer.from(dp.getMaterial().getBaseColorTexture().getImage()), src = await sharp(img).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const SW = src.info.width, SH = src.info.height, MG = 16, padre = Int32Array.from({ length: nD }, (_, k) => k), raiz = (k) => { while (padre[k] !== k) k = padre[k] = padre[padre[k]]; return k; };
  for (let t = 0; t < tris.length; t += 3) { const a0 = raiz(IDX[t]); for (const c of [IDX[t + 1], IDX[t + 2]]) { const r = raiz(c); if (r !== a0) padre[r] = a0; } }
  const islas = new Map(); for (let k = 0; k < nD; k++) { const r = raiz(k), X = UVS[k * 2] * SW, Y = UVS[k * 2 + 1] * SH; let b = islas.get(r); if (!b) islas.set(r, b = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }); b.x0 = Math.min(b.x0, X); b.y0 = Math.min(b.y0, Y); b.x1 = Math.max(b.x1, X); b.y1 = Math.max(b.y1, Y); }
  const rects = [...islas.entries()].map(([r, b]) => { const x0 = Math.max(0, Math.floor(b.x0) - MG), y0 = Math.max(0, Math.floor(b.y0) - MG); return { r, x0, y0, w: Math.min(SW, Math.ceil(b.x1) + MG) - x0, h: Math.min(SH, Math.ceil(b.y1) + MG) - y0 }; });
  const FRw = 1024, FRh = 32 + 2 * MG, franja = { r: -1, w: FRw, h: FRh }; rects.push(franja);
  // (por estantes: de la más alta a la más baja, de izquierda a derecha)
  const areaT = rects.reduce((a, q) => a + q.w * q.h, 0), AW = Math.max(FRw, ...rects.map((q) => q.w), Math.ceil(Math.sqrt(areaT * 1.15) / 4) * 4); let cx = 0, cy = 0, alto = 0;
  for (const q of rects.slice().sort((x, y) => y.h - x.h)) { if (cx + q.w > AW) { cx = 0; cy += alto; alto = 0; } q.nx = cx; q.ny = cy; cx += q.w; alto = Math.max(alto, q.h); }
  const AH = Math.ceil((cy + alto) / 4) * 4, data = Buffer.alloc(AW * AH * 4), info = { width: AW, height: AH };
  for (let o = 0; o < AW * AH; o++) data[o * 4 + 3] = 255;
  for (const q of rects) { if (q.r < 0) continue; for (let yy = 0; yy < q.h; yy++) src.data.copy(data, ((q.ny + yy) * AW + q.nx) * 4, ((q.y0 + yy) * SW + q.x0) * 4, ((q.y0 + yy) * SW + q.x0 + q.w) * 4); }
  const deIsla = new Map(rects.filter((q) => q.r >= 0).map((q) => [q.r, q]));
  for (let k = 0; k < nD; k++) { const q = deIsla.get(raiz(k)); UVS[k * 2] = (UVS[k * 2] * SW - q.x0 + q.nx) / AW; UVS[k * 2 + 1] = (UVS[k * 2 + 1] * SH - q.y0 + q.ny) / AH; }
  if (process.env.DIAG) console.log(`${S} DIAG textura de su mano: ${islas.size} islas en ${AW}×${AH} (de ${SW}×${SH})`);
  // (el tono: la mediana de la piel del de rizos en los puntos de su borde contra la de su mano en el suyo)
  const texB = baseLazo.p.getMaterial().getBaseColorTexture(), rb = await sharp(Buffer.from(texB.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const mues = (D2, I2, u, vv) => { const px = Math.min(I2.width - 1, Math.max(0, Math.floor(u * I2.width))), py = Math.min(I2.height - 1, Math.max(0, Math.floor(vv * I2.height))), o = (py * I2.width + px) * 4; return [D2[o], D2[o + 1], D2[o + 2]]; };
  const cB = A.ids.map((i) => { baseLazo.UV.getElement(i, uv); return mues(rb.data, rb.info, uv[0], uv[1]); }), cD = Bz.ids.map((i) => { const k = loc.get(i); return mues(data, info, UVS[k * 2], UVS[k * 2 + 1]); });
  const fac = [0, 1, 2].map((e) => Math.max(0.7, Math.min(1.4, mediana(cB.map((c) => c[e])) / Math.max(1, mediana(cD.map((c) => c[e]))))));
  for (let k = 0; k < info.width * info.height; k++) for (let e = 0; e < 3; e++) data[k * 4 + e] = Math.min(255, Math.round(data[k * 4 + e] * fac[e]));

  // ---- 6. LA COSTURA SIN RASTRO. El color de la piel del de rizos junto al corte, ángulo a ángulo alrededor del antebrazo (de los píxeles de
  // su textura que caen en el último centímetro y medio antes del corte, pesando más los más cercanos); su mano, en sus últimos 4 cm (MEZCLA),
  // pasa poco a poco a ese color, y en su borde es ese color; y la tira, toda de ese color
  const MEZCLA = 0.04, NANG = 120, sumC = new Float64Array(NANG * 3), sumW = new Float64Array(NANG), binDe = (a) => ((Math.floor((a + Math.PI) / (2 * Math.PI) * NANG) % NANG) + NANG) % NANG;
  // (con la textura de 1024 los triángulos junto al corte tienen pocos píxeles: si no sale ninguno del todo dentro, también los de su borde)
  for (const minD of [0, -1]) { if (sumW.some((x) => x > 0)) break; const Wt = rb.info.width, Ht = rb.info.height, bi = baseLazo.I, uvA = [];
    for (let t = 0; t < bi.length; t += 3) { const T = [bi[t], bi[t + 1], bi[t + 2]]; if (!T.every((i) => baseLazo.brazo[i] && baseLazo.sv[i] <= 1e-6) || !T.some((i) => baseLazo.sv[i] > -0.015)) continue;
      if (T.some((i) => polar(baseLazo.W[i]).r > 0.1)) continue;
      const px = T.map((i) => { baseLazo.UV.getElement(i, uvA); return [uvA[0] * Wt, uvA[1] * Ht]; });
      rasteriza(Wt, Ht, px[0], px[1], px[2], 1, (X, Y, l0, l1, l2, d) => { if (d < minD) return;
        const q = baseLazo.W[T[0]].clone().multiplyScalar(l0).addScaledVector(baseLazo.W[T[1]], l1).addScaledVector(baseLazo.W[T[2]], l2), s = sDe(q); if (s < -0.015) return;
        const wt = 1 + s / 0.015, b = binDe(polar(q).a), o = (Y * Wt + X) * 4; for (let e = 0; e < 3; e++) sumC[b * 3 + e] += rb.data[o + e] * wt; sumW[b] += wt; }); } }
  // (los ángulos sin píxeles, del más cercano a cada lado; y suavizado alrededor)
  let colA = []; for (let b = 0; b < NANG; b++) colA.push(sumW[b] > 0 ? [0, 1, 2].map((e) => sumC[b * 3 + e] / sumW[b]) : null);
  if (colA.every((c) => !c)) throw new Error(`${S}: no encuentro la piel del de rizos junto al corte`);
  colA = colA.map((c, b) => { if (c) return c; let i = 1; while (!colA[(b - i + NANG) % NANG]) i++; let j = 1; while (!colA[(b + j) % NANG]) j++; const A0 = colA[(b - i + NANG) % NANG], A1 = colA[(b + j) % NANG], f = i / (i + j); return [0, 1, 2].map((e) => A0[e] * (1 - f) + A1[e] * f); });
  for (let pasada = 0; pasada < 2; pasada++) colA = colA.map((c, b) => [0, 1, 2].map((e) => [-2, -1, 0, 1, 2].reduce((a, dd, k) => a + colA[(b + dd + NANG) % NANG][e] * [1, 2, 3, 2, 1][k], 0) / 9));
  const colB = (a) => { const f = (((a + Math.PI) / (2 * Math.PI) * NANG - 0.5) % NANG + NANG) % NANG, b0 = Math.floor(f), t = f - b0, c0 = colA[b0], c1 = colA[(b0 + 1) % NANG]; return [0, 1, 2].map((e) => c0[e] * (1 - t) + c1[e] * t); };
  // (su mano junto al corte: cada píxel de su textura con el sitio del antebrazo donde cae; y su margen de 16 píxeles alrededor de cada trozo de
  // textura —todos sus triángulos, para que cada píxel del margen sea del más cercano—, para que al alejarse no asome el color de antes)
  { const Wt = info.width, Ht = info.height, mejor = new Float32Array(Wt * Ht).fill(-1e9), sP = new Float32Array(Wt * Ht), aP = new Float32Array(Wt * Ht);
    for (let t = 0; t < tris.length; t += 3) { const T = [tris[t], tris[t + 1], tris[t + 2]];
      const px = T.map((i) => { const k = loc.get(i); return [UVS[k * 2] * Wt, UVS[k * 2 + 1] * Ht]; });
      rasteriza(Wt, Ht, px[0], px[1], px[2], MG, (X, Y, l0, l1, l2, d) => { const o = Y * Wt + X; if (d <= mejor[o]) return; mejor[o] = d;
        const c = [l0, l1, l2].map((l) => Math.max(0, l)), sc = c[0] + c[1] + c[2] || 1, q = Q[T[0]].clone().multiplyScalar(c[0] / sc).addScaledVector(Q[T[1]], c[1] / sc).addScaledVector(Q[T[2]], c[2] / sc);
        sP[o] = sDe(q); aP[o] = polar(q).a; }); }
    let n6 = 0; for (let o = 0; o < Wt * Ht; o++) { if (mejor[o] <= -1e9) continue; const t = 1 - suave((sP[o] - S0) / MEZCLA); if (t <= 0) continue; const c = colB(aP[o]); n6++;
      for (let e = 0; e < 3; e++) data[o * 4 + e] = Math.round(data[o * 4 + e] * (1 - t) + c[e] * t); }
    if (process.env.DIAG) console.log(`${S} DIAG costura: ${n6} píxeles de su mano fundidos con la piel del de rizos`);
    // (las costuras de la propia textura de Meshy: donde dos trozos de textura se tocan en la mano, cada lado traía un tono algo distinto y se
    // veía una línea fina —ya en su modelo—. A lo largo de cada una, los dos lados toman la media de los dos, fundiéndose en 6 píxeles)
    { const R = 6, kq = (i) => { const q = Q[i]; return `${Math.round(q.x * 2e4)},${Math.round(q.y * 2e4)},${Math.round(q.z * 2e4)}`; }, aristas = new Map();
      for (let t = 0; t < tris.length; t += 3) for (let c = 0; c < 3; c++) { const a = tris[t + c], b = tris[t + (c + 1) % 3], ka = kq(a), kb = kq(b); if (ka === kb) continue;
        const key = ka < kb ? ka + '|' + kb : kb + '|' + ka, e = ka < kb ? [a, b, tris[t + (c + 2) % 3]] : [b, a, tris[t + (c + 2) % 3]]; (aristas.get(key) || aristas.set(key, []).get(key)).push(e); }
      const sC = new Float32Array(Wt * Ht * 3), sW = new Float32Array(Wt * Ht), mW = new Float32Array(Wt * Ht), uvP = (i) => { const k = loc.get(i); return [UVS[k * 2] * Wt, UVS[k * 2 + 1] * Ht]; };
      const bil = (x, y) => { x -= 0.5; y -= 0.5; const x0 = Math.max(0, Math.min(Wt - 2, Math.floor(x))), y0 = Math.max(0, Math.min(Ht - 2, Math.floor(y))), fx = Math.max(0, Math.min(1, x - x0)), fy = Math.max(0, Math.min(1, y - y0)), r = [0, 0, 0];
        for (const [dx, dy, f] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) { const o = ((y0 + dy) * Wt + x0 + dx) * 4; for (let e = 0; e < 3; e++) r[e] += data[o + e] * f; } return r; };
      const pinta = (P, c) => { for (let y = Math.max(0, Math.floor(P[1] - R)); y <= Math.min(Ht - 1, Math.ceil(P[1] + R)); y++) for (let x = Math.max(0, Math.floor(P[0] - R)); x <= Math.min(Wt - 1, Math.ceil(P[0] + R)); x++) {
        const w = 1 - Math.hypot(x + 0.5 - P[0], y + 0.5 - P[1]) / R; if (w <= 0) continue; const o = y * Wt + x; for (let e = 0; e < 3; e++) sC[o * 3 + e] += c[e] * w; sW[o] += w; if (w > mW[o]) mW[o] = w; } };
      let nCos = 0; const encola = [];
      // (el color, 2,5 píxeles hacia dentro de cada trozo: justo en su borde la textura de Meshy trae una fila de píxeles claros)
      const dentro = (A, B, C) => { let nx = -(B[1] - A[1]), ny = B[0] - A[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if ((C[0] - A[0]) * nx + (C[1] - A[1]) * ny < 0) { nx = -nx; ny = -ny; } return [nx * 2.5, ny * 2.5]; };
      for (const L of aristas.values()) { if (L.length !== 2) continue; const [A1, B1, C1] = L[0].map(uvP), [A2, B2, C2] = L[1].map(uvP), d1 = dentro(A1, B1, C1), d2 = dentro(A2, B2, C2); if (Math.hypot(A1[0] - A2[0], A1[1] - A2[1]) + Math.hypot(B1[0] - B2[0], B1[1] - B2[1]) < 1) continue;
        nCos++; const pasos = Math.max(2, Math.ceil(Math.max(Math.hypot(B1[0] - A1[0], B1[1] - A1[1]), Math.hypot(B2[0] - A2[0], B2[1] - A2[1])))) ;
        for (let k = 0; k <= pasos; k++) { const t = k / pasos, P1 = [A1[0] + (B1[0] - A1[0]) * t, A1[1] + (B1[1] - A1[1]) * t], P2 = [A2[0] + (B2[0] - A2[0]) * t, A2[1] + (B2[1] - A2[1]) * t];
          const c1 = bil(P1[0] + d1[0], P1[1] + d1[1]), c2 = bil(P2[0] + d2[0], P2[1] + d2[1]), c = [0, 1, 2].map((e) => (c1[e] + c2[e]) / 2); encola.push([P1, c], [P2, c]); } }
      for (const [P, c] of encola) pinta(P, c);
      for (let o = 0; o < Wt * Ht; o++) { if (!sW[o]) continue; const w = mW[o]; for (let e = 0; e < 3; e++) data[o * 4 + e] = Math.round(data[o * 4 + e] * (1 - w) + (sC[o * 3 + e] / sW[o]) * w); }
      if (process.env.DIAG) console.log(`${S} DIAG costuras de su textura fundidas: ${nCos} aristas`); }
    // (y lo que no es de su mano —el fondo negro y los trozos de al lado que venían con cada isla, como su polo—, del color del píxel de su mano
    // más cercano: al alejarse, la textura se mezcla con lo de alrededor y en los bordes de cada isla asomaba)
    const de = new Int32Array(Wt * Ht).fill(-1), cola = new Int32Array(Wt * Ht); let ini = 0, fin = 0;
    for (let o = 0; o < Wt * Ht; o++) if (mejor[o] >= 0.5) { de[o] = o; cola[fin++] = o; }
    while (ini < fin) { const o = cola[ini++], X = o % Wt, Y = (o / Wt) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x2 = X + dx, y2 = Y + dy; if (x2 < 0 || y2 < 0 || x2 >= Wt || y2 >= Ht) continue; const o2 = y2 * Wt + x2; if (de[o2] >= 0) continue; de[o2] = de[o]; cola[fin++] = o2; } }
    for (let o = 0; o < Wt * Ht; o++) if (de[o] !== o && de[o] >= 0) for (let e = 0; e < 3; e++) data[o * 4 + e] = data[de[o] * 4 + e]; }
  // (la franja de la tira, en su sitio de la textura: el ángulo a lo ancho, el mismo color de arriba abajo, también en su margen)
  const aMin = Math.min(...angTira), aMax = Math.max(...angTira), uDe = (a) => (franja.nx + MG + (a - aMin) / (aMax - aMin) * (FRw - 2 * MG)) / AW;
  for (let X = 0; X < FRw; X++) { const c = colB(aMin + (Math.min(FRw - 2 * MG, Math.max(0, X + 0.5 - MG)) / (FRw - 2 * MG)) * (aMax - aMin));
    for (let Y = 0; Y < FRh; Y++) { const o = ((franja.ny + Y) * AW + franja.nx + X) * 4; data[o] = Math.round(c[0]); data[o + 1] = Math.round(c[1]); data[o + 2] = Math.round(c[2]); data[o + 3] = 255; } }
  angTira.forEach((a, k) => { UVS[(nD + k) * 2] = uDe(a); UVS[(nD + k) * 2 + 1] = (franja.ny + FRh / 2) / AH; });
  // (a la densidad del cuerpo: la de Meshy es de SW píxeles y la del cuerpo será de PX)
  const esc = Math.min(1, PX / SW), TW = Math.max(16, Math.round(AW * esc)), TH = Math.max(16, Math.round(AH * esc));
  const png = await sharp(data, { raw: { width: AW, height: AH, channels: 4 } }).resize(TW, TH, { kernel: 'lanczos3' }).png().toBuffer();
  if (process.env.DIAG) { await sharp(png).toFile(process.env.DIAG + '-' + S + '.png'); console.log(S, 'DIAG colA', colA.filter((c, k) => k % 15 === 0).map((c) => c.map(Math.round).join('/')).join('  ')); }
  // (de una sola cara: la mano es cerrada, y con las dos, en sus pliegues asomaba la cara de dentro como una línea clara de puntos)
  const mb = baseLazo.p.getMaterial(), tex = B.createTexture('mano_' + S).setImage(png).setMimeType('image/png');
  const mat = B.createMaterial('mano_' + S).setBaseColorTexture(tex).setRoughnessFactor(mb.getRoughnessFactor()).setMetallicFactor(mb.getMetallicFactor()).setDoubleSided(false);
  const acc = (arr, type) => B.createAccessor().setArray(arr).setType(type).setBuffer(buf);
  const prim = B.createPrimitive().setMaterial(mat).setIndices(acc(new Uint32Array(IDX), 'SCALAR'))
    .setAttribute('POSITION', acc(new Float32Array(POS), 'VEC3')).setAttribute('NORMAL', acc(new Float32Array(NOR), 'VEC3')).setAttribute('TEXCOORD_0', acc(new Float32Array(UVS), 'VEC2'))
    .setAttribute('JOINTS_0', acc(new Uint16Array(JOS), 'VEC4')).setAttribute('WEIGHTS_0', acc(new Float32Array(WES), 'VEC4'));
  MB.node.getMesh().addPrimitive(prim);
  console.log(`${S}: su mano, ${nD} puntos y ${tris.length / 3} triángulos; la tira, ${nA} + ${Bz.ids.length} puntos de borde; piel ×${fac.map((f) => f.toFixed(2)).join(',')}`);
}

// (recorre los píxeles de un triángulo de la textura —sus esquinas en píxeles—: cb(x, y, l0, l1, l2, d), con d la distancia en píxeles al borde
// más cercano, negativa fuera; hasta «margen» píxeles fuera)
function rasteriza(Wt, Ht, a, b, c, margen, cb) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(area) < 1e-9) return;
  const le = [Math.hypot(c[0] - b[0], c[1] - b[1]), Math.hypot(a[0] - c[0], a[1] - c[1]), Math.hypot(b[0] - a[0], b[1] - a[1])], A2 = Math.abs(area);
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]) - margen)), x1 = Math.min(Wt - 1, Math.ceil(Math.max(a[0], b[0], c[0]) + margen));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]) - margen)), y1 = Math.min(Ht - 1, Math.ceil(Math.max(a[1], b[1], c[1]) + margen));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5;
    const l1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / area, l2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / area, l0 = 1 - l1 - l2;
    const d = Math.min(l0 * A2 / le[0], l1 * A2 / le[1], l2 * A2 / le[2]); if (d < -margen) continue; cb(x, y, l0, l1, l2, d); }
}
// (el borde de unos triángulos: las aristas que solo tiene uno, de puntos que pasan el filtro; el lazo cerrado más largo, en orden. Con los puntos
// SOLDADOS por su sitio: glTF parte los puntos en las costuras de la textura y sus aristas parecían borde —salía un «borde» de varias vueltas—.
// Devuelve un punto por sitio; todos los del mismo sitio, en grupo(i))
function lazoBorde(idx, ok, pos) {
  const clave = new Map(), rep = new Map(), grupos = new Map(), kk = (i) => { if (clave.has(i)) return clave.get(i); const q = pos(i), c = `${Math.round(q.x * 2e4)},${Math.round(q.y * 2e4)},${Math.round(q.z * 2e4)}`; clave.set(i, c); if (!rep.has(c)) rep.set(c, i); (grupos.get(c) || grupos.set(c, []).get(c)).push(i); return c; };
  const cuenta = new Map(), k = (a, b) => a < b ? a + '|' + b : b + '|' + a;
  for (let t = 0; t < idx.length; t += 3) { const c = [kk(idx[t]), kk(idx[t + 1]), kk(idx[t + 2])]; if (c[0] === c[1] || c[1] === c[2] || c[0] === c[2]) continue;
    for (const [a, b] of [[c[0], c[1]], [c[1], c[2]], [c[2], c[0]]]) cuenta.set(k(a, b), (cuenta.get(k(a, b)) || 0) + 1); }
  const ady = new Map(); for (const [e, n] of cuenta) { if (n !== 1) continue; const [a, b] = e.split('|'); if (!ok(rep.get(a)) || !ok(rep.get(b))) continue;
    (ady.get(a) || ady.set(a, []).get(a)).push(b); (ady.get(b) || ady.set(b, []).get(b)).push(a); }
  const visto = new Set(), tramos = [];
  for (const st of ady.keys()) { if (visto.has(st)) continue; const lazo = [st]; visto.add(st); let prev = null, cur = st;
    for (;;) { const sig = (ady.get(cur) || []).find((x) => x !== prev && !visto.has(x)); if (sig === undefined) break; lazo.push(sig); visto.add(sig); prev = cur; cur = sig; }
    // (y hacia el otro lado desde el principio, por si no se empezó por un extremo)
    prev = lazo.length > 1 ? lazo[1] : null; cur = st; for (;;) { const sig = (ady.get(cur) || []).find((x) => x !== prev && !visto.has(x)); if (sig === undefined) break; lazo.unshift(sig); visto.add(sig); prev = cur; cur = sig; }
    if (lazo.length > 1) tramos.push(lazo); }
  // (los tramos sueltos cuyos extremos casi se tocan —dos puntos del mismo sitio que el redondeo separó—, unidos en uno)
  const pq = (c) => pos(rep.get(c)), TOL = 0.0015; tramos.sort((x, y) => y.length - x.length);
  let mejor = tramos.shift() || null;
  for (let unido = true; mejor && unido && tramos.length;) { unido = false;
    for (let k = 0; k < tramos.length; k++) { const t = tramos[k], fin = pq(mejor[mejor.length - 1]), ini = pq(mejor[0]);
      if (pq(t[0]).distanceTo(fin) < TOL) mejor = mejor.concat(t); else if (pq(t[t.length - 1]).distanceTo(fin) < TOL) mejor = mejor.concat(t.slice().reverse());
      else if (pq(t[t.length - 1]).distanceTo(ini) < TOL) mejor = t.concat(mejor); else if (pq(t[0]).distanceTo(ini) < TOL) mejor = t.slice().reverse().concat(mejor); else continue;
      tramos.splice(k, 1); unido = true; break; } }
  if (process.env.DIAG && mejor) console.log('  DIAG lazo de', mejor.length, 'puntos; se cierra a', (pq(mejor[0]).distanceTo(pq(mejor[mejor.length - 1])) * 1000).toFixed(1), 'mm; tramos sueltos', tramos.length);
  if (!mejor || mejor.length <= 8) return null;
  const ids = mejor.map((c) => rep.get(c)); ids.grupo = (i) => grupos.get(clave.get(i)) || [i]; return ids;
}
await B.transform(dedup(), prune({ keepLeaves: true }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [PX, PX], quality: 90 }), reorder({ encoder: MeshoptEncoder }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(SAL, B); console.log(`hecho ${SAL}`);
