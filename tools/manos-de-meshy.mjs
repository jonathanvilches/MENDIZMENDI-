// MANOS DE PERSONA PARA EL CUERPO DE LOS PELOTARIS (13 dic 2026, noche).
//   node tools/manos-de-meshy.mjs <cuerpo de pelotari vestido.glb> <modelo de Meshy con manos.glb> <salida.glb>
// El autor: «yo lo que quiero es que todos los personajes sean iguales. En movimiento, en morfología y en biomecánica» y «las manos
// estaban mal». Los jueces (y luego botilleros y público) llevan el cuerpo de los pelotaris —el mismo andar, la misma forma, los mismos
// huesos—, pero ese cuerpo trae las manos de los tacos, con la cinta modelada: pintadas de piel parecían guantes de goma.
// Aquí la mano vieja se quita desde un poco antes de la muñeca y se pone la de un personaje de Meshy del mismo estilo (el juez entero
// de Meshy: una mano de persona, con sus uñas, sus nudillos y su piel), llevada hueso a hueso a los del pelotari:
//  · cada punto de la mano se expresa en el marco de su hueso —la palma en el de la mano, cada falange en el de la suya— y se lleva al
//    mismo hueso del pelotari, estirado a su largo y a su ancho (los marcos salen de la propia mano: a lo largo del hueso, hacia la palma
//    y de lado, así no importa cómo oriente los huesos cada esqueleto), mezclando por sus pesos: los dedos quedan con la curva de reposo
//    del pelotari y se doblan con sus huesos (actors/dedos.js);
//  · en la muñeca, la sección de la mano nueva se ensancha poco a poco hasta la del antebrazo en el corte, y los pesos de esa zona son
//    los que tenía el cuerpo, para que al girar la muñeca no se abra;
//  · la piel, con su textura de Meshy, en una malla aparte (manos) con el mismo esqueleto, al tono del antebrazo de cada personaje, y
//    la piel de entre los dedos aclarada (Meshy la pinta casi negra).
// Se apunta en el archivo y no se aplica dos veces.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { compactPrimitive } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import sharp from 'sharp';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [FT, FS, SAL] = process.argv.slice(2);
if (!FT || !FS || !SAL) { console.log('uso: node tools/manos-de-meshy.mjs <cuerpo de pelotari vestido.glb> <modelo de Meshy con manos.glb> <salida.glb>'); process.exit(1); }

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), nrm = (a) => mul(a, 1 / (len(a) || 1e-12)), dist = (a, b) => len(sub(a, b));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], perp = (v, ax) => nrm(sub(v, mul(ax, dot(v, ax))));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const limpio = (n) => n.replace(/^mixamorig:?/, '');
const invPos = (a) => { const [a00, a01, a02, a10, a11, a12, a20, a21, a22] = [a[0], a[4], a[8], a[1], a[5], a[9], a[2], a[6], a[10]];
  const d = a00 * (a11 * a22 - a12 * a21) - a01 * (a10 * a22 - a12 * a20) + a02 * (a10 * a21 - a11 * a20), i = [(a11 * a22 - a12 * a21) / d, (a02 * a21 - a01 * a22) / d, (a01 * a12 - a02 * a11) / d,
    (a12 * a20 - a10 * a22) / d, (a00 * a22 - a02 * a20) / d, (a02 * a10 - a00 * a12) / d, (a10 * a21 - a11 * a20) / d, (a01 * a20 - a00 * a21) / d, (a00 * a11 - a01 * a10) / d];
  const t = [a[12], a[13], a[14]]; return [-(i[0] * t[0] + i[1] * t[1] + i[2] * t[2]), -(i[3] * t[0] + i[4] * t[1] + i[5] * t[2]), -(i[6] * t[0] + i[7] * t[1] + i[8] * t[2])]; };

// (un modelo: su malla con piel, sus huesos en reposo y los datos de cada punto)
async function modelo(f) {
  const doc = await io.read(f), root = doc.getRoot();
  const nodo = root.listNodes().find(n => n.getMesh() && n.getSkin() && n.getMesh().listPrimitives().some(p => p.getAttribute('WEIGHTS_0')) && !/Eyelid/.test(n.getName()));
  const skin = nodo.getSkin(), JS = skin.listJoints(), IB = skin.getInverseBindMatrices(), nom = JS.map(j => limpio(j.getName()));
  const MB = JS.map((_, k) => IB.getElement(k, new Array(16))), POS = MB.map(invPos);
  const J = (s) => nom.indexOf(s), P = (s) => { const i = J(s); if (i < 0) throw new Error(`${f}: falta el hueso ${s}`); return POS[i]; };
  const ejeY = (s) => { const m = MB[J(s)]; return nrm([m[1], m[5], m[9]]); };
  // (la primitiva con más puntos pesados a los huesos de las manos)
  let prim = null, mejor = -1; for (const p of nodo.getMesh().listPrimitives()) { const JJ = p.getAttribute('JOINTS_0'), WW = p.getAttribute('WEIGHTS_0'); if (!JJ || !WW) continue; let c = 0; const j4 = [0, 0, 0, 0], w4 = [0, 0, 0, 0];
    for (let i = 0; i < JJ.getCount(); i++) { JJ.getElement(i, j4); WW.getElement(i, w4); for (let k = 0; k < 4; k++) if (w4[k] > 0.5 && /Hand/.test(nom[j4[k]])) c++; } if (c > mejor) { mejor = c; prim = p; } }
  const A = (s) => prim.getAttribute(s), n = A('POSITION').getCount(), V = new Float32Array(n * 3), NN = new Float32Array(n * 3), UV = new Float32Array(n * 2), JW = [];
  { const v = [0, 0, 0], u = [0, 0], j4 = [0, 0, 0, 0], w4 = [0, 0, 0, 0]; for (let i = 0; i < n; i++) { A('POSITION').getElement(i, v); V.set(v, i * 3); A('NORMAL').getElement(i, v); NN.set(v, i * 3); A('TEXCOORD_0').getElement(i, u); UV.set(u, i * 2); A('JOINTS_0').getElement(i, j4); A('WEIGHTS_0').getElement(i, w4); JW.push([[...j4], [...w4]]); } }
  const M = { doc, root, nodo, skin, nom, J, P, ejeY, prim, n, V, NN, UV, JW, IDX: Array.from(prim.getIndices().getArray()), pv: (i) => [V[i * 3], V[i * 3 + 1], V[i * 3 + 2]], nuevos: [], extraV: [] };
  M.pvx = (i) => i < n ? M.pv(i) : M.extraV[i - n]; return M;
}
const T = await modelo(FT), S = await modelo(FS);
const ex = T.root.getAsset().extras || {};
if (ex.manosDeMeshy) { console.log('ya tiene las manos de Meshy'); process.exit(0); }
const DED = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];

// los marcos de cada hueso de la mano: a lo largo del hueso, hacia la palma, de lado
function marcos(M, L) {
  const H = M.P(L + 'Hand'), I1 = M.P(L + 'HandIndex1'), M1 = M.P(L + 'HandMiddle1'), P1 = M.P(L + 'HandPinky1'), T3 = M.P(L + 'HandThumb3');
  const codo = M.J(L + 'ForeArm') >= 0 ? M.P(L + 'ForeArm') : null, A = nrm(sub(H, codo));
  let N = nrm(cross(sub(I1, P1), sub(M1, H))); if (dot(sub(T3, M1), N) < 0) N = mul(N, -1);
  const marco = (o, d) => { const n = perp(N, d), s = cross(d, n); return { o, d, n, s }; };
  const R = { ForeArm: { ...marco(H, A), largo: dist(H, codo) }, Hand: { ...marco(H, nrm(sub(M1, H))), largo: dist(M1, H), ancho: dist(I1, P1) } };
  for (const d of DED) { const j = [1, 2, 3].map(k => M.P(`${L}Hand${d}${k}`)); const j4 = M.J(`${L}Hand${d}4`) >= 0 ? M.P(`${L}Hand${d}4`) : null;
    const d3 = j4 ? nrm(sub(j4, j[2])) : M.ejeY(`${L}Hand${d}3`), l3 = j4 ? dist(j4, j[2]) : dist(j[2], j[1]) * 0.8;
    R[d + 1] = { ...marco(j[0], nrm(sub(j[1], j[0]))), largo: dist(j[1], j[0]) }; R[d + 2] = { ...marco(j[1], nrm(sub(j[2], j[1]))), largo: dist(j[2], j[1]) }; R[d + 3] = { ...marco(j[2], d3), largo: l3 }; }
  return { H, A, N, R };
}
// el hueso de la mano al que pertenece un nombre (el último de cada dedo, en los dos, es el 3)
const claveDe = (nomHueso, L) => { if (nomHueso === L + 'ForeArm' || nomHueso === L + 'ForeArmTwist') return 'ForeArm'; if (nomHueso === L + 'Hand') return 'Hand';
  const m = new RegExp(`^${L}Hand(${DED.join('|')})(\\d)$`).exec(nomHueso); return m ? m[1] + Math.min(3, +m[2]) : null; };

const piezas = [];      // (de cada lado: puntos, normales, uv, pesos y triángulos de la mano nueva)
const muestrasPiel = [], franja = [];
for (const L of ['Right', 'Left']) {
  const mT = marcos(T, L), mS = marcos(S, L), H = mT.H, A = mT.A;
  // (las escalas: el largo de cada hueso, y de ancho la proporción de la mano)
  const kLargo = mT.R.Hand.largo / mS.R.Hand.largo, kAncho = mT.R.Hand.ancho / mS.R.Hand.ancho, kGrosor = (kLargo + kAncho) / 2;
  const escala = (k) => { const a = mT.R[k], b = mS.R[k]; if (k === 'Hand') return [kLargo, kGrosor, kAncho]; if (k === 'ForeArm') return [a.largo / b.largo, kGrosor, kAncho];
    const d = k.slice(0, -1), kd = [1, 2, 3].map(i => mT.R[d + i].largo / mS.R[d + i].largo).reduce((s, x) => s + x, 0) / 3; return [a.largo / b.largo, kd * kGrosor / kLargo, kd * kAncho / kLargo]; };
  const lleva = (k, p) => { const a = mS.R[k], b = mT.R[k], e = escala(k), q = sub(p, a.o), x = dot(q, a.d) * e[0], y = dot(q, a.n) * e[1], z = dot(q, a.s) * e[2]; return add(b.o, add(mul(b.d, x), add(mul(b.n, y), mul(b.s, z)))); };
  const llevaN = (k, v) => { const a = mS.R[k], b = mT.R[k], e = escala(k), x = dot(v, a.d) / e[0], y = dot(v, a.n) / e[1], z = dot(v, a.s) / e[2]; return add(mul(b.d, x), add(mul(b.n, y), mul(b.s, z))); };

  if (process.env.DEPURA) { const f3 = (v) => v.map(x => x.toFixed(3)).join(',');
    console.log(L, 'H T', f3(H), 'H S', f3(mS.H), 'A T', f3(A), 'A S', f3(mS.A), 'N T', f3(mT.N), 'N S', f3(mS.N));
    for (const d of ['Index', 'Thumb']) { const sj2 = S.P(`${L}Hand${d}2`), tj2 = T.P(`${L}Hand${d}2`); console.log(' ', d, '1→2 llevado', f3(lleva(d + '1', sj2)), 'real', f3(tj2), 'mano→', f3(lleva('Hand', sj2))); }
    console.log('  escala Hand', escala('Hand').map(x => x.toFixed(3)), 'Index2', escala('Index2').map(x => x.toFixed(3)), 'ForeArm', escala('ForeArm').map(x => x.toFixed(3))); }
  // ---- el corte en el pelotari, a cuatro centímetros y medio de la muñeca (donde el antebrazo ya es solo antebrazo); en el modelo de Meshy, a la misma proporción del antebrazo
  const tc = -0.045, tcS = tc * mS.R.ForeArm.largo / mT.R.ForeArm.largo, SOLAPE = 0.02;
  const tT = (p) => dot(sub(p, H), A), tS = (p) => dot(sub(p, mS.H), mS.A);
  const ladoT = new Set(T.nom.map((s, i) => claveDe(s, L) ? i : -1).filter(i => i >= 0)), ladoS = new Set(S.nom.map((s, i) => claveDe(s, L) ? i : -1).filter(i => i >= 0));
  const delLado = (M, set, i) => { const [j4, w4] = M.JW[i]; let w = 0; for (let k = 0; k < 4; k++) if (set.has(j4[k])) w += w4[k]; return w >= 0.5; };
  const brazoT = new Uint8Array(T.n); for (let i = 0; i < T.n; i++) brazoT[i] = delLado(T, ladoT, i) && tT(T.pv(i)) > -0.2 ? 1 : 0;
  const Sw = perp(mT.R.Hand.s, A), Nw = cross(A, Sw), polar = (p) => { const q = sub(p, H), t = dot(q, A), s = dot(q, Sw), n = dot(q, Nw); return [t, Math.atan2(n, s), Math.hypot(s, n)]; };
  // (la sección del antebrazo en el corte, de la malla original: el radio según el ángulo, en serie de Fourier)
  const fourier = (pts, nh) => { nh = Math.min(nh, Math.floor((pts.length - 1) / 2)); const m = 1 + 2 * nh, AtA = Array.from({ length: m }, () => new Array(m).fill(1e-12)), Atb = new Array(m).fill(0);
    for (const { th, rr } of pts) { const f = [1]; for (let h = 1; h <= nh; h++) f.push(Math.cos(h * th), Math.sin(h * th)); for (let a = 0; a < m; a++) { Atb[a] += f[a] * rr; for (let b = 0; b < m; b++) AtA[a][b] += f[a] * f[b]; } }
    for (let c = 0; c < m; c++) { let pm = c; for (let r = c + 1; r < m; r++) if (Math.abs(AtA[r][c]) > Math.abs(AtA[pm][c])) pm = r; [AtA[c], AtA[pm]] = [AtA[pm], AtA[c]]; [Atb[c], Atb[pm]] = [Atb[pm], Atb[c]];
      for (let r = c + 1; r < m; r++) { const f = AtA[r][c] / AtA[c][c]; for (let k = c; k < m; k++) AtA[r][k] -= f * AtA[c][k]; Atb[r] -= f * Atb[c]; } }
    const x = new Array(m).fill(0); for (let c = m - 1; c >= 0; c--) { let s = Atb[c]; for (let k = c + 1; k < m; k++) s -= AtA[c][k] * x[k]; x[c] = s / AtA[c][c]; }
    return (th) => { let s = x[0]; for (let h = 1; h <= nh; h++) s += x[2 * h - 1] * Math.cos(h * th) + x[2 * h] * Math.sin(h * th); return s; }; };
  const seccion = (V, IDX, esta, t0, tDe) => { const pts = []; for (let t = 0; t < IDX.length; t += 3) for (let e = 0; e < 3; e++) { const a = IDX[t + e], b = IDX[t + (e + 1) % 3]; if (!esta(a) || !esta(b)) continue;
      const pa = V(a), pb = V(b), ta = tDe(pa) - t0, tb = tDe(pb) - t0; if ((ta < 0) === (tb < 0)) continue; const [, th, rr] = polar(add(pa, mul(sub(pb, pa), ta / (ta - tb)))); pts.push({ th, rr }); }
    const rm = pts.map(p => p.rr).sort((a, b) => a - b)[pts.length >> 1]; return pts.filter(p => p.rr < 1.5 * rm && p.rr > 0.4 * rm); };
  // (la sección del antebrazo en un plano, exacta: los tramos donde lo cortan sus triángulos, y el radio en cada ángulo, el del rayo
  // desde el eje hasta el tramo más de fuera; sus caras son planas y una curva media asomaría por su centro)
  const poligono = (Vf, IDX, esta, t0) => { const seg = [], q2 = (p) => { const q = sub(p, H); return [dot(q, Sw), dot(q, Nw)]; };
    for (let k = 0; k < IDX.length; k += 3) { const tri = [IDX[k], IDX[k + 1], IDX[k + 2]]; if (!tri.some(esta)) continue; const P3 = tri.map(Vf), ts = P3.map(p => tT(p) - t0), pts = [];
      for (let e = 0; e < 3; e++) { const a2 = ts[e], b2 = ts[(e + 1) % 3]; if ((a2 < 0) === (b2 < 0)) continue; pts.push(q2(add(P3[e], mul(sub(P3[(e + 1) % 3], P3[e]), a2 / (a2 - b2))))); }
      if (pts.length === 2) seg.push(pts); }
    const NT = 720, tabla = new Float32Array(NT);
    for (let k = 0; k < NT; k++) { const th = -Math.PI + 2 * Math.PI * k / NT, d = [Math.cos(th), Math.sin(th)]; let best = 0;
      for (const [a2, b2] of seg) { const e = [b2[0] - a2[0], b2[1] - a2[1]], den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-12) continue; const tr = (a2[0] * e[1] - a2[1] * e[0]) / den, u = (a2[0] * d[1] - a2[1] * d[0]) / den;
        if (u >= -1e-6 && u <= 1 + 1e-6 && tr > best && tr < 0.2) best = tr; }
      tabla[k] = best; }
    for (let k = 0; k < NT; k++) if (!(tabla[k] > 0)) { let a2 = k, b2 = k; while (!(tabla[(a2 + NT) % NT] > 0) && k - a2 < NT) a2--; while (!(tabla[b2 % NT] > 0) && b2 - k < NT) b2++; tabla[k] = (tabla[(a2 + NT) % NT] + tabla[b2 % NT]) / 2; }
    return (th) => { const x = ((th + Math.PI) / (2 * Math.PI)) * NT, k0 = Math.floor(x), u = x - k0; return tabla[((k0 % NT) + NT) % NT] * (1 - u) + tabla[(((k0 + 1) % NT) + NT) % NT] * u; }; };
  const planos = [tc - SOLAPE, tc - SOLAPE / 2, tc], RtP = planos.map(t0 => poligono(T.pv, T.IDX, (i) => brazoT[i], t0)), Rt = RtP[2];
  const interp = (F, th, t) => { if (t <= planos[0]) return F[0](th); if (t >= planos[2]) return F[2](th); const k = t < planos[1] ? 0 : 1, u = (t - planos[k]) / (planos[k + 1] - planos[k]); return F[k](th) * (1 - u) + F[k + 1](th) * u; };
  // (los pesos que tenía el cuerpo alrededor de la muñeca, para los puntos nuevos de esa zona)
  const campo = []; for (let i = 0; i < T.n; i++) if (brazoT[i]) { const [t, th] = polar(T.pv(i)); if (t > tc - SOLAPE - 0.01 && t < 0.02) campo.push({ t, th, jw: T.JW[i] }); }
  const pesoCampo = (t, th) => { const r = 0.045, mejores = campo.map(c => { let dth = Math.abs(c.th - th); if (dth > Math.PI) dth = 2 * Math.PI - dth; return [Math.hypot(c.t - t, r * dth), c]; }).sort((a, b) => a[0] - b[0]).slice(0, 4), m = new Map();
    let sw = 0; for (const [d, c] of mejores) { const w = 1 / (d + 1e-4); sw += w; for (let q = 0; q < 4; q++) if (c.jw[1][q] > 0) m.set(c.jw[0][q], (m.get(c.jw[0][q]) || 0) + c.jw[1][q] * w); }
    for (const [k, v] of m) m.set(k, v / sw); return m; };
  // ---- fuera la mano vieja: el antebrazo, recortado con el plano del corte (los triángulos que lo cruzan se parten justo en él), así su
  // borde es una línea limpia sobre su propia piel
  { const quedan = [], corta = new Map();
    const punto = (a, b) => { const k = a < b ? a + ',' + b : b + ',' + a; if (corta.has(k)) return corta.get(k); const ta = tT(T.pv(a)) - tc, tb = tT(T.pv(b)) - tc, u = ta / (ta - tb);
      const i = T.n + T.nuevos.length; T.nuevos.push({ a, b, u }); const p2 = add(T.pv(a), mul(sub(T.pv(b), T.pv(a)), u)); T.extraV.push(p2); corta.set(k, i); return i; };
    for (let t = 0; t < T.IDX.length; t += 3) { const tri = [T.IDX[t], T.IDX[t + 1], T.IDX[t + 2]];
      if (!tri.some(i => i < T.n && brazoT[i])) { quedan.push(...tri); continue; }
      const dentro = tri.map(i => tT(T.pvx(i)) <= tc), n = dentro.filter(Boolean).length; if (n === 3) { quedan.push(...tri); continue; } if (n === 0) continue;
      for (let r = 0; r < 3; r++) { const [a2, b2, c2] = [tri[r], tri[(r + 1) % 3], tri[(r + 2) % 3]], da = dentro[r];
        if (n === 1 && da) { quedan.push(a2, punto(a2, b2), punto(a2, c2)); break; }
        if (n === 2 && !da) { const pb = punto(a2, b2), pc = punto(a2, c2); quedan.push(pb, b2, c2, pb, c2, pc); break; } } }
    T.IDX = quedan; }
  for (const i of new Set(T.IDX)) if (i < T.n && brazoT[i]) { const t = tT(T.pv(i)); if (t > tc - 0.095 && t < tc - 0.055) { const u = [T.UV[i * 2], T.UV[i * 2 + 1]]; muestrasPiel.push(['T', u]); } }
  // (los triángulos del antebrazo junto al corte, para igualar su piel: la herramienta de antes pintó la muñeca de otro tono)
  for (let k = 0; k < T.IDX.length; k += 3) { const tri = [T.IDX[k], T.IDX[k + 1], T.IDX[k + 2]]; if (!tri.some(i => i < T.n && brazoT[i])) continue; const ts = tri.map(i => tT(T.pvx(i))); if (Math.max(...ts) < tc - 0.05) continue;
    franja.push({ uv: tri.map(i => i < T.n ? [T.UV[i * 2], T.UV[i * 2 + 1]] : (() => { const nv = T.nuevos[i - T.n]; return [0, 1].map(c => T.UV[nv.a * 2 + c] + (T.UV[nv.b * 2 + c] - T.UV[nv.a * 2 + c]) * nv.u); })()), t: ts, tc }); }

  // ---- la mano de Meshy, llevada a los huesos del pelotari. El esqueleto de Meshy trae los huesos de cada dedo amontonados en su primera
  // mitad (las cuatro articulaciones a 1,8 cm unas de otras, sin llegar a la punta), así que los dedos no se llevan hueso a hueso sino
  // enteros: cada dedo de Meshy, recto, de su nudillo a su punta, se tiende a lo largo de los tres huesos del dedo del pelotari, de su
  // nudillo a su punta, con las articulaciones en la misma proporción (la de una mano de verdad: el pelotari las tiene ahí). La palma va
  // con el marco de la mano, y cerca de cada nudillo se corre lo justo para que el dedo salga de su sitio.
  const PUNTA = { Index: 0.90, Middle: 0.88, Ring: 0.88, Pinky: 0.98, Thumb: 0.84 };
  const dedoS = {}, dedoT = {};
  for (const d of DED) {
    const b = S.P(`${L}Hand${d}1`), e = S.J(`${L}Hand${d}4`) >= 0 ? S.P(`${L}Hand${d}4`) : S.P(`${L}Hand${d}3`), dir = nrm(sub(e, b)), n = perp(mS.N, dir), sd = cross(dir, n);
    // (la punta de verdad del dedo de Meshy: lo más lejano de sus puntos a lo largo del dedo)
    let largo = 0; const set = new Set([1, 2, 3, 4].map(k => S.J(`${L}Hand${d}${k}`)).filter(k => k >= 0));
    for (let i = 0; i < S.n; i++) { const [j4, w4] = S.JW[i]; let w = 0; for (let k = 0; k < 4; k++) if (set.has(j4[k])) w += w4[k]; if (w < 0.5) continue; largo = Math.max(largo, dot(sub(S.pv(i), b), dir)); }
    dedoS[d] = { b, dir, n, s: sd, largo, set };
    const j = [1, 2, 3].map(k => T.P(`${L}Hand${d}${k}`)), d3 = T.ejeY(`${L}Hand${d}3`), punta = add(j[2], mul(d3, PUNTA[d] * dist(j[2], j[1])));
    const pts = [j[0], j[1], j[2], punta], arcos = [0]; for (let k = 1; k < 4; k++) arcos.push(arcos[k - 1] + dist(pts[k], pts[k - 1]));
    const segs = [0, 1, 2].map(k => { const dd = nrm(sub(pts[k + 1], pts[k])), nn = perp(mT.N, dd); return { d: dd, n: nn, s: cross(dd, nn) }; });
    dedoT[d] = { pts, arcos, segs, total: arcos[3] };
  }
  const kAnchoDedo = kAncho;
  // (el marco del dedo del pelotari a lo largo de su arco: en cada falange el suyo, y en las articulaciones, mezclado con el de la
  // siguiente en un tramo corto, para que doble redondo)
  const enDedo = (d, sArc) => { const D = dedoT[d], ven = 0.006; let k = sArc < D.arcos[1] ? 0 : sArc < D.arcos[2] ? 1 : 2;
    const P0 = add(D.pts[k], mul(D.segs[k].d, sArc - D.arcos[k])); let f = D.segs[k];
    const mezcla = (A2, B2, t) => { const dd = nrm(add(mul(A2.d, 1 - t), mul(B2.d, t))), nn = perp(add(mul(A2.n, 1 - t), mul(B2.n, t)), dd); return { d: dd, n: nn, s: cross(dd, nn) }; };
    for (const jx of [1, 2]) { const dj = sArc - D.arcos[jx]; if (Math.abs(dj) < ven) { const t = 0.5 + dj / (2 * ven); f = mezcla(D.segs[jx - 1], D.segs[jx], sst(0, 1, t)); } }
    return { o: P0, ...f }; };
  const llevaDedo = (d, p) => { const A2 = dedoS[d], q = sub(p, A2.b), x = dot(q, A2.dir), y = dot(q, A2.n), z = dot(q, A2.s), sArc = x / A2.largo * dedoT[d].total, F2 = enDedo(d, sArc);
    return { p: add(F2.o, add(mul(F2.n, y * kAnchoDedo), mul(F2.s, z * kAnchoDedo))), F: F2, A: A2, sArc }; };
  // (la palma, con el marco de la mano y corrida hacia cada nudillo del pelotari)
  const corr = DED.map(d => { const de = lleva('Hand', dedoS[d].b); return { c: de, v: sub(dedoT[d].pts[0], de) }; });
  const llevaPalma = (p) => { let q = lleva('Hand', p); let dv = [0, 0, 0]; for (const c of corr) { const g = Math.exp(-(dist(q, c.c) ** 2) / (2 * 0.022 ** 2)); dv = add(dv, mul(c.v, g)); } return add(q, dv); };
  // (y del antebrazo de Meshy, lo que pesa a ese brazo —antebrazo o brazo—, para recortarlo luego con un plano)
  const brazoS = new Set([L + 'ForeArm', L + 'ForeArmTwist', L + 'Arm'].map(x => S.J(x)).filter(k => k >= 0));
  const elegido = new Int32Array(S.n).fill(-1), V = [], N = [], UV = [], W = [];
  for (let i = 0; i < S.n; i++) { if (tS(S.pv(i)) < tcS - 0.05 || !(delLado(S, ladoS, i) || delLado(S, brazoS, i))) continue;
    const [j4, w4] = S.JW[i], p0 = S.pv(i), n0 = [S.NN[i * 3], S.NN[i * 3 + 1], S.NN[i * 3 + 2]];
    // (qué parte es: el dedo con más peso, la mano o el antebrazo)
    let mejorD = null, wD = 0, wMano = 0, wBrazo = 0; for (const d of DED) { let w = 0; for (let k = 0; k < 4; k++) if (dedoS[d].set.has(j4[k])) w += w4[k]; if (w > wD) { wD = w; mejorD = d; } }
    for (let k = 0; k < 4; k++) { const c = claveDe(S.nom[j4[k]], L); if (c === 'Hand') wMano += w4[k]; else if (c === 'ForeArm') wBrazo += w4[k]; }
    if (wD + wMano + wBrazo < 1e-6) wBrazo = 1;   // (más arriba del antebrazo, con el marco del antebrazo: luego se recorta)
    const sw = wD + wMano + wBrazo;
    let p = [0, 0, 0], n = [0, 0, 0], pesos = new Map();
    if (wBrazo > 0) { p = add(p, mul(lleva('ForeArm', p0), wBrazo)); n = add(n, mul(llevaN('ForeArm', n0), wBrazo)); }
    if (wMano > 0) { p = add(p, mul(llevaPalma(p0), wMano)); n = add(n, mul(llevaN('Hand', n0), wMano)); pesos.set(T.J(L + 'Hand'), wMano); }
    if (wD > 0) { const r = llevaDedo(mejorD, p0); p = add(p, mul(r.p, wD)); const nl = [dot(n0, r.A.dir), dot(n0, r.A.n), dot(n0, r.A.s)];
      n = add(n, mul(add(mul(r.F.d, nl[0]), add(mul(r.F.n, nl[1]), mul(r.F.s, nl[2]))), wD));
      // (los pesos del dedo del pelotari según dónde cae en su arco: cada articulación reparte entre el hueso de antes y el de después)
      const D = dedoT[mejorD], ancho = [0.010, 0.0065, 0.0055], kj = [0, 1, 2].map(j => sst(D.arcos[j] - ancho[j], D.arcos[j] + ancho[j], r.sArc)), wb = [1 - kj[0], kj[0] * (1 - kj[1]), kj[1] * (1 - kj[2]), kj[2]];
      const hs = [T.J(L + 'Hand'), T.J(`${L}Hand${mejorD}1`), T.J(`${L}Hand${mejorD}2`), T.J(`${L}Hand${mejorD}3`)]; hs.forEach((h, q) => pesos.set(h, (pesos.get(h) || 0) + wb[q] * wD)); }
    p = mul(p, 1 / sw); elegido[i] = V.length; V.push(p); N.push(nrm(n)); UV.push([S.UV[i * 2], S.UV[i * 2 + 1]]); W.push(pesos); muestrasPiel.push(['S', [S.UV[i * 2], S.UV[i * 2 + 1]]]); }
  let TR = []; for (let t = 0; t < S.IDX.length; t += 3) { const a = elegido[S.IDX[t]], b = elegido[S.IDX[t + 1]], c = elegido[S.IDX[t + 2]]; if (a < 0 || b < 0 || c < 0) continue; TR.push(a, b, c); }
  // ---- la muñeca: la malla se parte justo en el plano del corte (así tiene una fila de puntos ahí) y se recorta dos centímetros dentro del
  // antebrazo; esa fila, sobre la sección exacta del antebrazo; lo de dentro, más estrecho, escondido; y desde el corte, poco a poco
  // en 4,5 cm hasta la sección de la mano de Meshy
  const cortaPlano = (t0, tirarAbajo) => { const t2 = [], corta = new Map();
    const punto = (a2, b2) => { const k = a2 < b2 ? a2 + ',' + b2 : b2 + ',' + a2; if (corta.has(k)) return corta.get(k); const ta = tT(V[a2]) - t0, tb = tT(V[b2]) - t0, u = ta / (ta - tb), m = new Map();
      for (const [x, w] of [[a2, 1 - u], [b2, u]]) for (const [h, v] of W[x]) m.set(h, (m.get(h) || 0) + v * w);
      const i = V.length; const pp = add(V[a2], mul(sub(V[b2], V[a2]), u)); V.push(add(pp, mul(A, t0 - tT(pp)))); N.push(nrm(add(mul(N[a2], 1 - u), mul(N[b2], u)))); UV.push([UV[a2][0] + (UV[b2][0] - UV[a2][0]) * u, UV[a2][1] + (UV[b2][1] - UV[a2][1]) * u]); W.push(m); corta.set(k, i); return i; };
    for (let k = 0; k < TR.length; k += 3) { const tri = [TR[k], TR[k + 1], TR[k + 2]], arriba = tri.map(i => tT(V[i]) >= t0), n = arriba.filter(Boolean).length;
      if (n === 3) { t2.push(...tri); continue; } if (n === 0) { if (!tirarAbajo) t2.push(...tri); continue; }
      for (let r = 0; r < 3; r++) { const [a2, b2, c2] = [tri[r], tri[(r + 1) % 3], tri[(r + 2) % 3]], da = arriba[r];
        if (n === 1 && da) { const pb = punto(a2, b2), pc = punto(a2, c2); t2.push(a2, pb, pc); if (!tirarAbajo) t2.push(pb, b2, c2, pb, c2, pc); break; }
        if (n === 2 && !da) { const pb = punto(a2, b2), pc = punto(a2, c2); t2.push(pb, b2, c2, pb, c2, pc); if (!tirarAbajo) t2.push(a2, pb, pc); break; } } }
    TR = t2; };
  cortaPlano(tc, false); cortaPlano(tc - SOLAPE, true);
  const Rx = fourier(seccion((i) => V[i], TR, () => true, tc + 0.002, tT), 6), DELTA = 0.045;
  for (let i = 0; i < V.length; i++) { const [t, th, rr] = polar(V[i]); if (t >= tc + DELTA || rr < 1e-6) continue; let r2;
    if (Math.abs(t - tc) < 1e-6) r2 = 1.002 * Rt(th);
    else if (t < tc) r2 = 0.94 * interp(RtP, th, t);
    else r2 = rr * ((Rt(th) / Math.max(1e-4, Rx(th)) - 1) * (1 - sst(tc, tc + DELTA, t)) + 1);
    const q = sub(V[i], H), ax = mul(A, dot(q, A)), rad = sub(q, ax); V[i] = add(H, add(ax, mul(rad, r2 / rr))); }
  if (process.env.DEPURA) { const r = []; for (let i = 0; i < V.length; i++) { const [t, th, rr] = polar(V[i]); if (t > tc - 0.02 && t < tc - 0.001) r.push(rr / interp(RtP, th, t)); } r.sort((a, b) => a - b);
    console.log(L, 'solape: radio mano / antebrazo', r.length, 'min', r[0]?.toFixed(3), 'p50', r[r.length >> 1]?.toFixed(3), 'p95', r[Math.floor(r.length * 0.95)]?.toFixed(3), 'max', r[r.length - 1]?.toFixed(3)); }
  // ---- los pesos: la mano, los de sus huesos; junto a la muñeca y en el antebrazo, los que tenía el cuerpo ahí
  const JWn = V.map((p, i) => { const [t, th] = polar(p), mano = W[i], f = sst(-0.015, 0.012, t), cmp = f < 1 ? pesoCampo(t, th) : new Map(), tot = new Map(); let sMano = 0; for (const v of mano.values()) sMano += v;
    for (const [k, v] of cmp) tot.set(k, (tot.get(k) || 0) + v * (1 - f)); for (const [k, v] of mano) tot.set(k, (tot.get(k) || 0) + (v / (sMano || 1)) * f);
    if (sMano < 1e-6 && f > 0) { const cm = pesoCampo(t, th); for (const [k, v] of cm) tot.set(k, (tot.get(k) || 0) + v * f); }
    const top = [...tot].sort((a, b) => b[1] - a[1]).slice(0, 4), s4 = top.reduce((s, x) => s + x[1], 0) || 1; return top.map(([k, v]) => [k, v / s4]); });
  piezas.push({ L, V, N, UV, JW: JWn, TR, T: V.map(p => tT(p)), tc });
  console.log(`${L}: ${V.length} puntos y ${TR.length / 3} triángulos de la mano nueva; escala largo ${kLargo.toFixed(3)}, ancho ${kAncho.toFixed(3)}`);
}

// ---- la textura de las manos: la del modelo de Meshy, al tono del antebrazo del pelotari, con la piel de entre los dedos aclarada
const texS = S.prim.getMaterial().getBaseColorTexture(), texT = T.prim.getMaterial().getBaseColorTexture();
const leer = async (tex) => { const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data, W: info.width, H: info.height }; };
const IS = await leer(texS), IT = await leer(texT);
const texel = (I, u, v) => { const x = clamp(Math.floor(u * I.W), 0, I.W - 1), y = clamp(Math.floor(v * I.H), 0, I.H - 1), o = (y * I.W + x) * 4; return [I.data[o], I.data[o + 1], I.data[o + 2]]; };
const mediana = (lista) => [0, 1, 2].map(c => { const v = lista.map(x => x[c]).sort((a, b) => a - b); return v[v.length >> 1] || 1; });
const pielT = mediana(muestrasPiel.filter(m => m[0] === 'T').map(m => texel(IT, ...m[1]))), pielS = mediana(muestrasPiel.filter(m => m[0] === 'S').map(m => texel(IS, ...m[1])));
const gan = pielT.map((x, c) => x / pielS[c]);
// (lo que pisan las manos, con margen; el resto, piel lisa, que pesa poco)
const mask = new Uint8Array(IS.W * IS.H);
for (const pz of piezas) for (let k = 0; k < pz.TR.length; k += 3) { const P2 = [0, 1, 2].map(j => [pz.UV[pz.TR[k + j]][0] * IS.W, pz.UV[pz.TR[k + j]][1] * IS.H]), [a, b, c] = P2;
  const ar = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(ar) < 1e-9) continue;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])) - 4), x1 = Math.min(IS.W - 1, Math.ceil(Math.max(a[0], b[0], c[0])) + 4), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])) - 4), y1 = Math.min(IS.H - 1, Math.ceil(Math.max(a[1], b[1], c[1])) + 4);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, l1 = ((b[0] - px) * (c[1] - py) - (c[0] - px) * (b[1] - py)) / ar, l2 = ((c[0] - px) * (a[1] - py) - (a[0] - px) * (c[1] - py)) / ar, l3 = 1 - l1 - l2;
    if (l1 > -0.15 && l2 > -0.15 && l3 > -0.15) mask[y * IS.W + x] = 1; } }
const out = Buffer.alloc(IS.W * IS.H * 3), Lm = 0.299 * pielT[0] + 0.587 * pielT[1] + 0.114 * pielT[2];
// (la muñeca de la mano nueva, desde el corte hasta 3 cm, al mismo tono que el antebrazo junto al corte)
const pesoMun = new Float32Array(IS.W * IS.H);
for (const pz of piezas) for (let k = 0; k < pz.TR.length; k += 3) { const ids = [pz.TR[k], pz.TR[k + 1], pz.TR[k + 2]], ts = ids.map(i => pz.T[i]); if (Math.min(...ts) > pz.tc + 0.035) continue;
  const P2 = ids.map(i => [pz.UV[i][0] * IS.W, pz.UV[i][1] * IS.H]), [a, b, c] = P2, ar = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(ar) < 1e-9) continue;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])) - 1), x1 = Math.min(IS.W - 1, Math.ceil(Math.max(a[0], b[0], c[0])) + 1), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])) - 1), y1 = Math.min(IS.H - 1, Math.ceil(Math.max(a[1], b[1], c[1])) + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5; let l1 = ((b[0] - px) * (c[1] - py) - (c[0] - px) * (b[1] - py)) / ar, l2 = ((c[0] - px) * (a[1] - py) - (a[0] - px) * (c[1] - py)) / ar, l3 = 1 - l1 - l2;
    if (l1 < -0.1 || l2 < -0.1 || l3 < -0.1) continue; l1 = Math.max(0, l1); l2 = Math.max(0, l2); l3 = Math.max(0, l3); const t = (l1 * ts[0] + l2 * ts[1] + l3 * ts[2]) / (l1 + l2 + l3), w = 1 - sst(pz.tc, pz.tc + 0.03, t);
    pesoMun[y * IS.W + x] = Math.max(pesoMun[y * IS.W + x], w); } }
for (let i = 0; i < IS.W * IS.H; i++) { const o = i * 4; let c = mask[i] ? [0, 1, 2].map(k => IS.data[o + k] * gan[k]) : pielT.slice();
  if (mask[i]) { let l = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
    // (la piel de entre los dedos —oscura, grisácea o con motas rojizas en la textura de Meshy— y las manchas de luz horneada: al tono
    // de la piel, con la mitad del contraste de luz y sin colores ajenos; lo que se aparta mucho del tono, entero a piel)
    const pl = pielT.map(x => x * l / Lm), dcol = Math.hypot(...c.map((x, k) => x - pl[k])) / (Lm || 1), g = sst(0.035, 0.11, dcol);
    l = Math.max(l, 0.86 * Lm); const lc = Lm * (1 + 0.38 * (l / Lm - 1)), base2 = pielT.map(x => x * lc / Lm);
    c = c.map((x, k) => (x * (lc / Math.max(1, 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]))) * (1 - g) + base2[k] * g); }
  // (y lo que quede muy rojizo o anaranjado —motas de los huecos entre dedos—, a piel)
  if (mask[i] && (c[0] - c[1] > 0.55 * (pielT[0] - pielT[1]) + 40 || c[0] - c[2] > 0.55 * (pielT[0] - pielT[2]) + 70)) { const l = Math.max(0.86 * Lm, 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]); c = pielT.map(x => x * (1 + 0.38 * (l / Lm - 1))); }
  if (pesoMun[i] > 0) { const l = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; c = c.map((x, k) => x * (1 - pesoMun[i]) + pielT[k] * (l / Lm) * pesoMun[i]); }
  for (let k = 0; k < 3; k++) out[i * 3 + k] = clamp(Math.round(c[k]), 0, 255); }
{ let n2 = 0; for (const f of franja) { const P2 = f.uv.map(u => [u[0] * IT.W, u[1] * IT.H]), [a, b, c] = P2, ar = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(ar) < 1e-9) continue;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])) - 1), x1 = Math.min(IT.W - 1, Math.ceil(Math.max(a[0], b[0], c[0])) + 1), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])) - 1), y1 = Math.min(IT.H - 1, Math.ceil(Math.max(a[1], b[1], c[1])) + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5; let l1 = ((b[0] - px) * (c[1] - py) - (c[0] - px) * (b[1] - py)) / ar, l2 = ((c[0] - px) * (a[1] - py) - (a[0] - px) * (c[1] - py)) / ar, l3 = 1 - l1 - l2;
      if (l1 < -0.1 || l2 < -0.1 || l3 < -0.1) continue; l1 = Math.max(0, l1); l2 = Math.max(0, l2); l3 = Math.max(0, l3); const sl = l1 + l2 + l3, t = (l1 * f.t[0] + l2 * f.t[1] + l3 * f.t[2]) / sl, w = sst(f.tc - 0.05, f.tc - 0.012, t); if (w <= 0) continue;
      const o = (y * IT.W + x) * 4, l = 0.299 * IT.data[o] + 0.587 * IT.data[o + 1] + 0.114 * IT.data[o + 2], lc = Lm * (1 + 0.38 * (l / Lm - 1));
      for (let k = 0; k < 3; k++) IT.data[o + k] = clamp(Math.round(IT.data[o + k] * (1 - w) + pielT[k] * (lc / Lm) * w), 0, 255); n2++; } }
  texT.setImage(new Uint8Array(await sharp(IT.data, { raw: { width: IT.W, height: IT.H, channels: 4 } }).removeAlpha().webp({ quality: 92, effort: 6 }).toBuffer()));
  console.log(`  antebrazo junto al corte: ${n2} píxeles al tono de su piel`); }
const texM = T.doc.createTexture('manos').setMimeType('image/webp').setImage(new Uint8Array(await sharp(out, { raw: { width: IS.W, height: IS.H, channels: 3 } }).webp({ quality: 88, effort: 6 }).toBuffer()));
const matT = T.prim.getMaterial(), mat = T.doc.createMaterial('manos').setBaseColorTexture(texM).setRoughnessFactor(matT.getRoughnessFactor()).setMetallicFactor(matT.getMetallicFactor()).setDoubleSided(false);

// ---- la malla de las manos, aparte, con el mismo esqueleto; y la del cuerpo, sin la mano vieja
const buf = T.root.listBuffers()[0], tot = piezas.reduce((s, p) => s + p.V.length, 0);
const fP = new Float32Array(tot * 3), fN = new Float32Array(tot * 3), fU = new Float32Array(tot * 2), fJ = new Uint16Array(tot * 4), fW = new Float32Array(tot * 4), fI = [];
let base = 0; for (const pz of piezas) { pz.V.forEach((p, i) => { const k = base + i; fP.set(p, k * 3); fN.set(pz.N[i], k * 3); fU.set(pz.UV[i], k * 2); pz.JW[i].forEach(([j, w], q) => { fJ[k * 4 + q] = j; fW[k * 4 + q] = w; }); });
  for (const i of pz.TR) fI.push(base + i); base += pz.V.length; }
const acc = (tipo, arr) => T.doc.createAccessor().setType(tipo).setArray(arr).setBuffer(buf);
const primM = T.doc.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', tot < 65535 ? new Uint16Array(fI) : new Uint32Array(fI)))
  .setAttribute('POSITION', acc('VEC3', fP)).setAttribute('NORMAL', acc('VEC3', fN)).setAttribute('TEXCOORD_0', acc('VEC2', fU)).setAttribute('JOINTS_0', acc('VEC4', fJ)).setAttribute('WEIGHTS_0', acc('VEC4', fW));
const nodoM = T.doc.createNode('manos').setMesh(T.doc.createMesh('manos').addPrimitive(primM)).setSkin(T.skin);
const padre = T.root.listNodes().find(n => n.listChildren().includes(T.nodo)); (padre || T.root.listScenes()[0]).addChild(nodoM);
// (el cuerpo: los puntos del antebrazo llevados al corte, y sin los triángulos de la mano vieja)
if (T.nuevos.length) for (const sem of T.prim.listSemantics()) { const a = T.prim.getAttribute(sem), es = a.getElementSize(), old = a.getArray(), arr = new old.constructor((T.n + T.nuevos.length) * es); arr.set(old); a.setArray(arr);
  const ea = new Array(es), eb = new Array(es);
  T.nuevos.forEach(({ a: ia, b: ib, u }, k) => { a.getElement(ia, ea); a.getElement(ib, eb); let v;
    if (sem === 'JOINTS_0' || sem === 'WEIGHTS_0') { const m = new Map(); for (const [jw, w] of [[T.JW[ia], 1 - u], [T.JW[ib], u]]) for (let q = 0; q < 4; q++) if (jw[1][q] > 0) m.set(jw[0][q], (m.get(jw[0][q]) || 0) + jw[1][q] * w);
      const top = [...m].sort((x, y) => y[1] - x[1]).slice(0, 4), s4 = top.reduce((s2, x) => s2 + x[1], 0) || 1; while (top.length < 4) top.push([0, 0]);
      if (sem === 'JOINTS_0') v = top.map(x => x[0]); else { const q8 = top.map(x => Math.round(x[1] / s4 * 255)); q8[0] += 255 - q8.reduce((s2, x) => s2 + x, 0); v = a.getNormalized() ? q8.map(x => x / 255) : top.map(x => x[1] / s4); } }
    else v = ea.map((x, q) => x + (eb[q] - x) * u);
    if (sem === 'NORMAL') v = nrm(v); a.setElement(T.n + k, v); }); }
T.prim.getIndices().setArray(T.n < 65535 ? new Uint16Array(T.IDX) : new Uint32Array(T.IDX)); compactPrimitive(T.prim);
T.root.getAsset().extras = { ...ex, manosDeMeshy: FS.split('/').pop(), pielManos: pielT.map(Math.round) };
await io.write(SAL, T.doc);
console.log(`hecho ${SAL}: manos con ${tot} puntos, piel ${pielT.map(Math.round)} (Meshy ${pielS.map(Math.round)})`);
