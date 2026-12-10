// LOS TACOS DE PELOTA DIBUJADOS EN LA MANO DE UN PELOTARI NUEVO (10 dic 2026). El autor: «ajustar los tacos a la figura de Meshy» y, antes,
// con la foto de unos tacos de verdad: «solo lleva taco la palma de la mano… la parte de los dedos de atrás sí que lleva esparadrapo… que
// no se te salga el acolchado… y la última parte de la falange de los dedos también está con esparadrapo»; y «no quiero que la pegues»
// (las manos de otro modelo). Meshy deja los tacos como un color tostado liso. Aquí, en SU textura y sin tocar la malla, se dibuja lo que
// tiene un taco de verdad, todo medido en la mano en 3D (cada píxel de la textura con su sitio en la mano en reposo):
//  · en la palma, los paneles del acolchado: dos costuras a lo largo y una de través, con su surco oscuro y el borde claro al lado;
//  · en los dedos, las vueltas del esparadrapo (rayas en diagonal, suaves) y el corte en cada falange;
//  · el canto del esparadrapo donde empieza la piel, un poco más oscuro;
//  · y la trama de la tela.
// Qué es taco y qué es piel lo dice el color: el de la palma (taco) frente al del dorso de la mano (piel), medidos en la propia textura.
// Uso: node tools/pelotari-tacos.mjs <entrada.glb> <salida.glb> [ver.png: la textura, para mirarla]
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import * as THREE from 'three'; import sharp from 'sharp';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const [,, ENT, SAL, VER] = process.argv;
const d = await io.read(ENT), R = d.getRoot();
const node = R.listNodes().find((n) => n.getSkin() && n.getMesh()?.getName() === 'cuerpo'), prim = node.getMesh().listPrimitives()[0], tex = prim.getMaterial().getBaseColorTexture();
const { data: IMG, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); const TW = info.width, TH = info.height;
const Sk = node.getSkin(), J = Sk.listJoints(), NJ = J.map((j) => j.getName().replace(/^mixamorig:/, '')), ibm = Sk.getInverseBindMatrices().getArray();
const K = new THREE.Matrix4().fromArray(J[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ibm.slice(0, 16)))), Kn = new THREE.Matrix3().getNormalMatrix(K);
const JP = {}; J.forEach((j, i) => { JP[NJ[i]] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(j.getWorldMatrix())); });
const POS = prim.getAttribute('POSITION').getArray(), NOR = prim.getAttribute('NORMAL').getArray(), UV = prim.getAttribute('TEXCOORD_0').getArray(), JO = prim.getAttribute('JOINTS_0').getArray(), WE = prim.getAttribute('WEIGHTS_0').getArray(), IDX = prim.getIndices().getArray();
const DEDOS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
// (el hueso que más pesa en cada punto, y si es de una mano: el lado)
const nv = POS.length / 3, lado = new Int8Array(nv).fill(-1), hueso = new Int16Array(nv);
for (let i = 0; i < nv; i++) { let b = -1, bw = 0; for (let c = 0; c < 4; c++) if (WE[i * 4 + c] > bw) { bw = WE[i * 4 + c]; b = JO[i * 4 + c]; } hueso[i] = b; const m = /^(Left|Right)Hand/.exec(NJ[b] || ''); if (m) lado[i] = m[1] === 'Left' ? 0 : 1; }
// (cada mano: la muñeca, hacia los dedos —f—, de través —l— y la normal de la palma —n—, con su sentido por el color)
const manos = ['Left', 'Right'].map((L) => { const W = JP[L + 'Hand'], M = JP[L + 'HandMiddle1'], I = JP[L + 'HandIndex1'], P = JP[L + 'HandPinky1'];
  const f = M.clone().sub(W).normalize(), l = I.clone().sub(P), ancho = l.length(); l.addScaledVector(f, -l.dot(f)).normalize(); const n = new THREE.Vector3().crossVectors(f, l).normalize();
  const dedos = DEDOS.map((k) => [1, 2, 3, 4].map((i) => JP[L + 'Hand' + k + i]).filter(Boolean));
  return { L, W, f, l, n, ancho, largo: M.distanceTo(W), dedos }; });
// ---- los píxeles de las manos: su sitio y su normal en la mano en reposo
const px = [];   // [x, y, lado, p, n]
const vp = (i) => new THREE.Vector3(POS[i * 3], POS[i * 3 + 1], POS[i * 3 + 2]).applyMatrix4(K), vn = (i) => new THREE.Vector3(NOR[i * 3], NOR[i * 3 + 1], NOR[i * 3 + 2]).applyMatrix3(Kn).normalize();
const visto = new Uint8Array(TW * TH);
for (let t = 0; t < IDX.length; t += 3) {
  const a = IDX[t], b = IDX[t + 1], c = IDX[t + 2]; if (lado[a] < 0 || lado[a] !== lado[b] || lado[a] !== lado[c]) continue;
  const U = [a, b, c].map((i) => [UV[i * 2] * TW - 0.5, UV[i * 2 + 1] * TH - 0.5]), P = [a, b, c].map(vp), N = [a, b, c].map(vn);
  const x0 = Math.max(0, Math.floor(Math.min(U[0][0], U[1][0], U[2][0]))), x1 = Math.min(TW - 1, Math.ceil(Math.max(U[0][0], U[1][0], U[2][0])));
  const y0 = Math.max(0, Math.floor(Math.min(U[0][1], U[1][1], U[2][1]))), y1 = Math.min(TH - 1, Math.ceil(Math.max(U[0][1], U[1][1], U[2][1])));
  const den = (U[1][1] - U[2][1]) * (U[0][0] - U[2][0]) + (U[2][0] - U[1][0]) * (U[0][1] - U[2][1]); if (Math.abs(den) < 1e-12) continue;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const w0 = ((U[1][1] - U[2][1]) * (x - U[2][0]) + (U[2][0] - U[1][0]) * (y - U[2][1])) / den, w1 = ((U[2][1] - U[0][1]) * (x - U[2][0]) + (U[0][0] - U[2][0]) * (y - U[2][1])) / den, w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue; const k = y * TW + x; if (visto[k]) continue; visto[k] = 1;
    const p = P[0].clone().multiplyScalar(w0).addScaledVector(P[1], w1).addScaledVector(P[2], w2), n = N[0].clone().multiplyScalar(w0).addScaledVector(N[1], w1).addScaledVector(N[2], w2).normalize();
    px.push([x, y, lado[a], p, n]); }
}
const col = (x, y) => { const k = (y * TW + x) * 4; return [IMG[k], IMG[k + 1], IMG[k + 2]]; };
const hsv = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), dd = mx - mn; let h = 0; if (dd > 0) h = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; return [(h * 60 + 360) % 360, mx ? dd / mx : 0, mx / 255]; };
const med = (L) => { if (!L.length) return null; return [0, 1, 2].map((e) => { const s = L.map((c) => c[e]).sort((x, y) => x - y); return s[s.length >> 1]; }); };
// (el sentido de la palma: de las dos caras de la mano, la del taco es la más amarilla —tono mayor— y clara)
for (const M of manos) { const A = [], B = [];
  for (const [x, y, s, p, n] of px) { if (s !== (M.L === 'Left' ? 0 : 1)) continue; const q = p.clone().sub(M.W), al = q.dot(M.f) / M.largo; if (al < 0.15 || al > 0.85) continue; const dn = n.dot(M.n); if (dn > 0.6) A.push(col(x, y)); else if (dn < -0.6) B.push(col(x, y)); }
  const a = med(A), b = med(B); if (!a || !b) throw new Error('tacos: no encuentro las dos caras de la mano ' + M.L);
  const tacoA = hsv(a)[0] + hsv(a)[2] * 20 > hsv(b)[0] + hsv(b)[2] * 20; if (!tacoA) M.n.negate();
  M.taco = tacoA ? a : b; M.piel = tacoA ? b : a;
  console.log(`${M.L}: taco ${M.taco.join(',')} · piel ${M.piel.join(',')}`); }
// ---- qué píxel es taco (más cerca del color del taco que del de la piel)
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const esTaco = new Uint8Array(TW * TH), deMano = new Int8Array(TW * TH).fill(-1);
for (const [x, y, s] of px) { const M = manos[s], c = col(x, y); deMano[y * TW + x] = s; if (dist(c, M.taco) < dist(c, M.piel)) esTaco[y * TW + x] = 1; }
// (el canto del esparadrapo: taco con piel a menos de 3 píxeles —dentro de la misma mano—)
const canto = new Uint8Array(TW * TH);
for (const [x, y, s] of px) { const k = y * TW + x; if (!esTaco[k]) continue; let piel = false;
  for (let dy = -3; dy <= 3 && !piel; dy++) for (let dx = -3; dx <= 3; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= TW || yy >= TH) continue; const kk = yy * TW + xx; if (deMano[kk] === s && !esTaco[kk]) { piel = true; break; } }
  if (piel) canto[k] = 1; }
// ---- el dibujo
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const ruido = (x, y) => { let h = (x * 374761393 + y * 668265263) >>> 0; h = ((h ^ (h >>> 13)) * 1274126177) >>> 0; return ((h ^ (h >>> 16)) & 0xffff) / 0xffff; };
// (distancia de un punto a un segmento, y por dónde va a lo largo, de 0 a 1)
const seg = (p, A, B) => { const ab = B.clone().sub(A), t = Math.max(0, Math.min(1, p.clone().sub(A).dot(ab) / ab.lengthSq())); return [p.distanceTo(A.clone().addScaledVector(ab, t)), t, ab.length()]; };
let pintados = 0;
for (const [x, y, s, p, n] of px) {
  const k = y * TW + x; if (!esTaco[k]) continue; const M = manos[s], q = p.clone().sub(M.W), al = q.dot(M.f) / M.largo, tr = q.dot(M.l) / M.ancho, palma = n.dot(M.n) > 0.25;
  let f = 1 + (ruido(x, y) - 0.5) * 0.07 + (ruido(x >> 2, y >> 2) - 0.5) * 0.05;   // (la trama)
  // (¿en qué dedo, si va en un dedo? el segmento de falange más cercano)
  let dedo = null; for (const D of M.dedos) for (let i = 0; i + 1 < D.length; i++) { const [dd, t, lg] = seg(p, D[i], D[i + 1]); if (!dedo || dd < dedo.d) dedo = { d: dd, t, lg, i, D }; }
  const enDedo = dedo && dedo.d < 0.016 && (al > 0.9 || dedo.D === M.dedos[0]);
  if (!enDedo && palma && al > -0.05 && al < 1.0) {
    // (los paneles de la palma: costuras a lo largo, a un tercio y a dos tercios del ancho, y una de través a media palma)
    const dS = Math.min(Math.abs(tr - 0.18) * M.ancho, Math.abs(tr + 0.2) * M.ancho, Math.abs(al - 0.5) * M.largo);
    f *= 1 - 0.16 * (1 - sm(0.0005, 0.0017, dS)); f *= 1 + 0.05 * sm(0.0017, 0.0026, dS) * (1 - sm(0.0026, 0.004, dS));
    // (el acolchado se nota en el centro de cada panel: un poco más claro)
    f *= 1 + 0.04 * sm(0.004, 0.012, dS);
  } else if (enDedo) {
    // (las vueltas del esparadrapo: rayas suaves en diagonal; y el corte en cada falange)
    const A = dedo.D[dedo.i], B = dedo.D[dedo.i + 1], ax = B.clone().sub(A).normalize(), r = p.clone().sub(A), lg = r.dot(ax), rad = r.clone().addScaledVector(ax, -lg);
    const ang = Math.atan2(rad.dot(M.l), rad.dot(M.n)), sv = (lg + ang * 0.004) / 0.0065, fr = sv - Math.floor(sv);
    f *= 1 - 0.06 * (1 - sm(0.0, 0.12, Math.min(fr, 1 - fr)));
    const aJ = Math.min(dedo.t * dedo.lg, (1 - dedo.t) * dedo.lg); if (dedo.i > 0 || dedo.t > 0.5) f *= 1 - 0.22 * (1 - sm(0.0006, 0.0018, aJ));
  }
  if (canto[k]) f *= 0.88;
  const kk = k * 4; for (let e = 0; e < 3; e++) IMG[kk + e] = Math.max(0, Math.min(255, Math.round(IMG[kk + e] * f))); pintados++;
}
const png = await sharp(IMG, { raw: { width: TW, height: TH, channels: 4 } }).png().toBuffer(); tex.setImage(new Uint8Array(png)).setMimeType('image/png');
if (VER) await sharp(png).toFile(VER);
await io.write(SAL, d);
console.log(`tacos: ${px.length} píxeles de las manos, ${pintados} de taco dibujados (${[...canto].filter(Boolean).length} de canto)`);
