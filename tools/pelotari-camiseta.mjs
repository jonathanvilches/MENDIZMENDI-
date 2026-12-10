// LA CAMISETA NUEVA EN EL PELOTARI DE RIZOS (9 dic 2026). El autor: «el personaje que tenemos actualmente con todos los movimientos,
// pero arreglando la parte del culo que está mal, con la camiseta nueva». La camiseta de juego del pelotari base (celeste con
// camuflaje y la raya blanca en el pecho; la colorada, igual en rojo) se pasa a la textura del de rizos sin tocar su malla: los dos
// están en el mismo esqueleto y en la misma postura de reposo (el base, puesto con tools/pelotari-trasplante.mjs), así que cada píxel
// de camiseta del de rizos se lleva al punto de su cuerpo en 3D y se pinta con el color que tiene el base en el punto más cercano de su
// superficie. Solo donde el de rizos ya es camiseta: sus mangas, su cuello y su bajo se quedan donde estaban. Si el base allí no es
// camiseta (su manga acaba antes, su bajo queda más arriba), el color medio de su camiseta; la raya blanca, solo en el pecho.
// La usa tools/pelotari-trasplante.mjs con CAMISETA=<glb del base ya trasplantado>.
import * as THREE from 'three';
import sharp from 'sharp';

const nom = (n) => n.getName().replace(/^mixamorig:/, '');
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d > 1e-6) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx]; };
const hueD = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

function cuerpo(doc) {
  const R = doc.getRoot(), node = R.listNodes().find((n) => n.getSkin() && n.getMesh()?.getName().replace(/\.\d+$/, '') === 'cuerpo');
  const S = node.getSkin(), J = S.listJoints(), NJ = J.map(nom), ibm = S.getInverseBindMatrices().getArray();
  const K = new THREE.Matrix4().fromArray(J[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ibm.slice(0, 16))));
  const JP = {}; J.forEach((j, i) => { JP[NJ[i]] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(j.getWorldMatrix())); });
  return { node, K, JP };
}
async function imagen(tex) { const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { D: data, W: info.width, H: info.height, C: info.channels }; }
const mundo = (prim, K) => { const a = prim.getAttribute('POSITION').getArray(), n = a.length / 3, W = new Float64Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.set(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]).applyMatrix4(K); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; } return W; };

// (el punto más cercano de un triángulo, en coordenadas baricéntricas: Ericson, Real-Time Collision Detection 5.1.5)
function cercano(p, a, b, c) {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return [1, 0, 0];
  const bp = [p[0] - b[0], p[1] - b[1], p[2] - b[2]], d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return [0, 1, 0];
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [1 - v, v, 0]; }
  const cp = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return [0, 0, 1];
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [1 - w, 0, w]; }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return [0, 1 - w, w]; }
  const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; return [1 - v - w, v, w];
}

export async function camiseta(doc, fuente, { log = console.log } = {}) {
  // ---- la camiseta del base: sus triángulos en una rejilla, su textura y su color medio
  const F = cuerpo(fuente), pf = F.node.getMesh().listPrimitives()[0], WF = mundo(pf, F.K), IF = pf.getIndices().getArray(), UF = pf.getAttribute('TEXCOORD_0').getArray();
  const TF = await imagen(pf.getMaterial().getBaseColorTexture());
  const muestra = (u, v) => { const x = Math.min(TF.W - 1, Math.max(0, u * TF.W - 0.5)), y = Math.min(TF.H - 1, Math.max(0, v * TF.H - 0.5)), x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(TF.W - 1, x0 + 1), y1 = Math.min(TF.H - 1, y0 + 1), fx = x - x0, fy = y - y0;
    const g = (xx, yy, e) => TF.D[(yy * TF.W + xx) * TF.C + e] / 255; return [0, 1, 2].map((e) => (g(x0, y0, e) * (1 - fx) + g(x1, y0, e) * fx) * (1 - fy) + (g(x0, y1, e) * (1 - fx) + g(x1, y1, e) * fx) * fy); };
  const celda = 0.02, rej = new Map(), ck = (x, y, z) => `${Math.floor(x / celda)},${Math.floor(y / celda)},${Math.floor(z / celda)}`;
  for (let t = 0; t < IF.length; t += 3) { let mx = 0, my = 0, mz = 0; for (let c = 0; c < 3; c++) { const i = IF[t + c]; mx += WF[i * 3] / 3; my += WF[i * 3 + 1] / 3; mz += WF[i * 3 + 2] / 3; } const k = ck(mx, my, mz); (rej.get(k) || rej.set(k, []).get(k)).push(t); }
  const yCad = F.JP.Hips.y, cuello = F.JP.Neck.y;
  const P = (i) => [WF[i * 3], WF[i * 3 + 1], WF[i * 3 + 2]];
  const busca = (p, R0 = 0.04) => { let best = null, bd = R0 * R0; const cx = Math.floor(p[0] / celda), cy = Math.floor(p[1] / celda), cz = Math.floor(p[2] / celda);
    for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) { const L = rej.get(`${cx + dx},${cy + dy},${cz + dz}`); if (!L) continue;
      for (const t of L) { const a = P(IF[t]), b = P(IF[t + 1]), c = P(IF[t + 2]), l = cercano(p, a, b, c), q = [0, 1, 2].map((e) => l[0] * a[e] + l[1] * b[e] + l[2] * c[e]), d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2;
        if (d < bd) { bd = d; best = [t, l]; } } }
    if (!best) return null; const [t, l] = best, u = l[0] * UF[IF[t] * 2] + l[1] * UF[IF[t + 1] * 2] + l[2] * UF[IF[t + 2] * 2], v = l[0] * UF[IF[t] * 2 + 1] + l[1] * UF[IF[t + 1] * 2 + 1] + l[2] * UF[IF[t + 2] * 2 + 1]; return muestra(u, v); };
  // (los colores del tronco del base, en el centro de cada triángulo entre la cintura y el cuello)
  const cols = [];
  for (let t = 0; t < IF.length; t += 3) { const c = [0, 1, 2].map((e) => (WF[IF[t] * 3 + e] + WF[IF[t + 1] * 3 + e] + WF[IF[t + 2] * 3 + e]) / 3); if (c[1] < yCad + 0.1 || c[1] > cuello - 0.06 || Math.abs(c[0]) > 0.15) continue;
    const u = (UF[IF[t] * 2] + UF[IF[t + 1] * 2] + UF[IF[t + 2] * 2]) / 3, v = (UF[IF[t] * 2 + 1] + UF[IF[t + 1] * 2 + 1] + UF[IF[t + 2] * 2 + 1]) / 3; cols.push(muestra(u, v)); }
  const hs = cols.map((c) => hsv(...c)).filter(([, s2]) => s2 > 0.25).sort((a, b) => a[0] - b[0]); const hCam = hs.length ? hs[hs.length >> 1][0] : 205, rojo = hueD(hCam, 0) < 30;
  // (solo los colores vivos de su camiseta: los pálidos son brillos pintados en su textura —en las axilas, junto a la raya— y, copiados,
  // salían en el de rizos como trozos blancos al levantar el brazo y como un borde deshilachado en la raya; 10 dic 2026, el autor:
  // «la arruga de la axila, cómo se estira la camiseta». Medido: su azul y sus manchas de camuflaje pasan de 0,8 de saturación; los
  // brillos se quedan por debajo de 0,5)
  // (y relativo a lo viva que es la propia camiseta: un brillo es algo menos saturado que el fondo —en la colorada, los brillos rosados
  // pasan de 0,6—. Se mide el fondo con la regla suelta y luego se exige poco menos que él: CAMISETA_SAT, lo que se le quita)
  const suelta = (c) => { const [h, s2, v] = hsv(...c); return hueD(h, hCam) < (rojo ? 25 : 30) && s2 > (rojo ? 0.45 : 0.25) && v > 0.12; };
  const satF = (() => { const L = cols.filter(suelta).map((c) => hsv(...c)[1]).sort((x, y) => x - y); return L.length ? L[L.length >> 1] : 0.8; })();
  const SAT = Math.max(rojo ? 0.45 : 0.25, satF - +(process.env.CAMISETA_SAT || 0.2));
  const esCamF = (c) => suelta(c) && hsv(...c)[1] > SAT;
  const esBlanco = (c) => Math.min(...c) > 0.75 && Math.max(...c) - Math.min(...c) < 0.12;
  const esPielF = (c) => { const [h, s2, v] = hsv(...c); return c[0] > c[1] && c[1] >= c[2] * 0.9 && h > 8 && h < 48 && s2 > 0.15 && s2 < 0.75 && v > 0.3; };
  let media = [0, 0, 0], nm = 0; for (const c of cols) if (esCamF(c)) { for (let e = 0; e < 3; e++) media[e] += c[e]; nm++; }
  media = media.map((x) => x / Math.max(1, nm));
  // (y donde no hay un color suyo que valga, el fondo de su camiseta —el color más repetido, sin las manchas del camuflaje—, no la media)
  const vivos = cols.filter(esCamF), fondo = vivos.length ? [0, 1, 2].map((e) => { const L = vivos.map((c) => c[e]).sort((x, y) => x - y); return L[L.length >> 1]; }) : media;
  if (!nm) throw new Error('camiseta: no encuentro la camiseta del base');
  log(`camiseta del base: tono ${hCam.toFixed(0)}°${rojo ? ' (colorada)' : ''}, saturación ${satF.toFixed(2)} (vale desde ${SAT.toFixed(2)}), color medio ${media.map((x) => Math.round(x * 255)).join(',')} (${nm} muestras)`);

  // (la raya blanca del base: a qué altura va por delante y por detrás. Se dibuja limpia, recta y de borde suave alrededor del tronco
  // —en el base salía dentada al pasarla píxel a píxel—, a esa altura, de RAYA_ANCHO de ancho)
  const yb = { f: [], d: [] };
  for (let t = 0; t < IF.length; t += 3) { const c = [0, 1, 2].map((e) => (WF[IF[t] * 3 + e] + WF[IF[t + 1] * 3 + e] + WF[IF[t + 2] * 3 + e]) / 3); if (c[1] < yCad + 0.2 || c[1] > cuello - 0.04 || Math.abs(c[0]) > 0.06) continue;
    const u = (UF[IF[t] * 2] + UF[IF[t + 1] * 2] + UF[IF[t + 2] * 2]) / 3, v = (UF[IF[t] * 2 + 1] + UF[IF[t + 1] * 2 + 1] + UF[IF[t + 2] * 2 + 1]) / 3; if (esBlanco(muestra(u, v))) yb[c[2] > F.JP.Spine1.z ? 'f' : 'd'].push(c[1]); }
  const med = (a) => { a.sort((x, y) => x - y); return a.length ? a[a.length >> 1] : null; };
  const yF = med(yb.f), yD = med(yb.d) ?? yF, ANCHO = +(process.env.RAYA_ANCHO || 0.011);
  if (yF == null) log('camiseta: el base no lleva raya'); else log(`raya blanca: por delante a ${((yF - yCad) * 100).toFixed(1)} cm sobre la cadera, por detrás a ${((yD - yCad) * 100).toFixed(1)}; ${(ANCHO * 100).toFixed(1)} cm de ancho`);
  const RAYA_LADO = (process.env.RAYA_LADO || '0.9,0.98').split(',').map(Number), RAYA_BRAZO = (process.env.RAYA_BRAZO || '0.04,0.2').split(',').map(Number);
  const BRAZO = new Set(['LeftArm', 'RightArm', 'LeftArmTwist', 'RightArmTwist', 'LeftDeltoid', 'RightDeltoid']);
  const BLANCO = [0.96, 0.96, 0.96], sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // ---- el de rizos: cada píxel de camiseta de cada trozo de su cuerpo, y los de su borde (mezcla de camiseta y piel o pantalón)
  const T = cuerpo(doc), NJ = T.node.getSkin().listJoints().map(nom), TRONCO = new Set(['Hips', 'Spine', 'Spine1', 'Spine2']), zEje = T.JP.Spine1.z;
  // (solo donde puede haber camiseta: el tronco, el cuello de la camiseta, los hombros y los brazos; nunca la cabeza —va en la misma malla,
  // y en la colorada el rojo se parece a la piel—, los antebrazos, las manos ni las piernas)
  const CAMI = new Set(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm', 'LeftArmTwist', 'RightArmTwist', 'LeftDeltoid', 'RightDeltoid']);   // (y el deltoides, tools/pelotari-deltoides.mjs)
  // (CAMI_DEP="x,y;x,y": para depurar, qué le pasa a esos píxeles de la textura —hueso, color de antes, del base y el final—)
  let pintados = 0, bordes = 0, rayaP = 0; const DEP = process.env.CAMI_DEP ? process.env.CAMI_DEP.split(';').map((q) => q.split(',').map(Number)) : null;
  for (const prim of T.node.getMesh().listPrimitives()) {
    const tex = prim.getMaterial()?.getBaseColorTexture(); if (!tex || !prim.getAttribute('TEXCOORD_0') || !prim.getAttribute('JOINTS_0')) continue;
    const img = await imagen(tex), WT = mundo(prim, T.K), IT = prim.getIndices().getArray(), UT = prim.getAttribute('TEXCOORD_0').getArray(), JO = prim.getAttribute('JOINTS_0').getArray(), WE = prim.getAttribute('WEIGHTS_0').getArray();
    const dom = new Int16Array(WT.length / 3); for (let i = 0; i < dom.length; i++) { let b = 0, bw = -1; for (let c = 0; c < 4; c++) if (WE[i * 4 + c] > bw) { bw = WE[i * 4 + c]; b = JO[i * 4 + c]; } dom[i] = b; }
    // (cuánto va cada punto con el brazo —el brazo, su giro y el deltoides; la clavícula no, que sube poco—: donde la piel ya sigue al brazo, la raya se acaba)
    const conBrazo = new Float32Array(dom.length); for (let i = 0; i < dom.length; i++) for (let c = 0; c < 4; c++) if (BRAZO.has(NJ[JO[i * 4 + c]])) conBrazo[i] += WE[i * 4 + c];
    const N = img.W * img.H, rgb = (k) => [img.D[k * img.C] / 255, img.D[k * img.C + 1] / 255, img.D[k * img.C + 2] / 255];
    // (la camiseta del de rizos: azul vivo, o roja viva —la piel no pasa de 0,6 de saturación—)
    const esCamT = (c) => { const [h, s2, v] = hsv(...c); return rojo ? (hueD(h, 0) < 18 && s2 > 0.62 && v > 0.15) : (hueD(h, 220) < 28 && s2 > 0.35 && v > 0.12); };
    const esPielT = (c) => { const [h, s2, v] = hsv(...c); return c[0] > c[1] && c[1] >= c[2] * 0.9 && h > 8 && h < 48 && s2 > 0.15 && s2 < 0.6 && v > 0.3; };
    // 1. el punto del cuerpo y el hueso de cada píxel
    const PX = new Float32Array(N * 3), HB = new Int16Array(N).fill(-1), PB = new Float32Array(N);
    for (let t = 0; t < IT.length; t += 3) {
      const ids = [IT[t], IT[t + 1], IT[t + 2]], X = ids.map((i) => UT[i * 2] * img.W - 0.5), Y = ids.map((i) => UT[i * 2 + 1] * img.H - 0.5);
      const den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]); if (Math.abs(den) < 1e-12) continue;
      const xa = Math.max(0, Math.floor(Math.min(...X)) - 1), xb = Math.min(img.W - 1, Math.ceil(Math.max(...X)) + 1), ya = Math.max(0, Math.floor(Math.min(...Y)) - 1), ybb = Math.min(img.H - 1, Math.ceil(Math.max(...Y)) + 1);
      for (let yy = ya; yy <= ybb; yy++) for (let xx = xa; xx <= xb; xx++) {
        const k = yy * img.W + xx; if (HB[k] >= 0) continue;
        const l0 = ((Y[1] - Y[2]) * (xx - X[2]) + (X[2] - X[1]) * (yy - Y[2])) / den, l1 = ((Y[2] - Y[0]) * (xx - X[2]) + (X[0] - X[2]) * (yy - Y[2])) / den, l2 = 1 - l0 - l1;
        if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue; const L = [l0, l1, l2]; let bi = 0; for (let c = 1; c < 3; c++) if (L[c] > L[bi]) bi = c;
        HB[k] = dom[ids[bi]]; PB[k] = l0 * conBrazo[ids[0]] + l1 * conBrazo[ids[1]] + l2 * conBrazo[ids[2]]; for (let e = 0; e < 3; e++) PX[k * 3 + e] = l0 * WT[ids[0] * 3 + e] + l1 * WT[ids[1] * 3 + e] + l2 * WT[ids[2] * 3 + e];
      }
    }
    // 2. el azul (o rojo) de su camiseta y el tono de su piel, los más repetidos
    const cam = [], piel = []; for (let k = 0; k < N; k += 7) { if (HB[k] < 0) continue; const c = rgb(k); if (esCamT(c)) cam.push(c); else if (esPielT(c)) piel.push(c); }
    if (!cam.length) continue;
    const medC = (L) => [0, 1, 2].map((e) => med(L.map((c) => c[e])));
    const B0 = medC(cam), S0 = piel.length ? medC(piel) : [0.85, 0.65, 0.5], W0 = [0.95, 0.95, 0.95];
    const mezcla = (c, X) => { const d = [0, 1, 2].map((e) => B0[e] - X[e]), L2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, t = ((c[0] - X[0]) * d[0] + (c[1] - X[1]) * d[1] + (c[2] - X[2]) * d[2]) / L2;
      const r = Math.hypot(...[0, 1, 2].map((e) => c[e] - (X[e] + t * d[e])));
      return [t, r]; };
    // 3. cada píxel: el color nuevo (del base en ese punto, sin su blanco), la raya y el borde
    for (let k = 0; k < N; k++) {
      if (HB[k] < 0 || !CAMI.has(NJ[HB[k]])) continue; const c = rgb(k); let a = 1, X = null;
      // (la mezcla con blanco, solo en el bajo, contra el pantalón; en las mangas y el cuello, el borde es con la piel: tomado por blanco, salía
      // un filo blanco deshilachado al final de la manga)
      const bajo = PX[k * 3 + 1] < T.JP.Hips.y + 0.12;
      if (!esCamT(c)) { const [tw, rw] = mezcla(c, W0), [ts, rs] = mezcla(c, S0);
        if (bajo && rw < rs && rw < 0.07 && tw > 0.06 && tw < 0.97) { a = tw; X = c.map((x, e) => (x - tw * B0[e]) / (1 - tw)); }
        else if (rs < 0.07 && ts > 0.06 && ts < 0.97) { a = ts; X = c.map((x, e) => (x - ts * B0[e]) / (1 - ts)); }
        else continue; X = X.map((x) => Math.min(1, Math.max(0, x))); bordes++; }
      const p = [PX[k * 3], PX[k * 3 + 1], PX[k * 3 + 2]];
      let col = busca(p); if (!col || !esCamF(col)) col = fondo;
      // (la raya, por delante y por detrás, y no por los costados: bajo la axila la piel sube con el brazo y la raya se torcía hacia arriba,
      // estirada; ahora se acaba antes, como en las camisetas de dos piezas, con la costura del costado)
      if (yF != null && TRONCO.has(NJ[HB[k]])) { const th = Math.atan2(p[0], p[2] - zEje), w = (1 - Math.cos(th)) / 2, yS = yF * (1 - w) + yD * w, dd = Math.abs(p[1] - yS);
        const costado = Math.max(sm(RAYA_LADO[0], RAYA_LADO[1], Math.abs(Math.sin(th))), sm(RAYA_BRAZO[0], RAYA_BRAZO[1], PB[k]));
        const r = (1 - sm(ANCHO / 2 - 0.002, ANCHO / 2 + 0.002, dd)) * (1 - costado); if (r > 0) { col = col.map((x, e) => x + (BLANCO[e] - x) * r); rayaP++; } }
      if (DEP && DEP.some(([dx, dy]) => Math.abs(k % img.W - dx) < 1 && Math.abs(((k / img.W) | 0) - dy) < 1)) log(`DEP ${k % img.W},${(k / img.W) | 0} hueso ${NJ[HB[k]]} brazo ${PB[k].toFixed(2)} orig ${c.map((x) => Math.round(x * 255))} esCamT ${esCamT(c)} a ${a.toFixed(2)} X ${X && X.map((x) => Math.round(x * 255))} base ${busca(p)?.map((x) => Math.round(x * 255))} col ${col.map((x) => Math.round(x * 255))} p ${p.map((x) => x.toFixed(3))}`);
      const fin = X ? X.map((x, e) => x + (col[e] - x) * a) : col;
      for (let e = 0; e < 3; e++) img.D[k * img.C + e] = Math.round(fin[e] * 255); pintados++;
    }
    const png = await sharp(Buffer.from(img.D.buffer, img.D.byteOffset, img.D.length), { raw: { width: img.W, height: img.H, channels: img.C } }).png().toBuffer();
    tex.setImage(new Uint8Array(png)).setMimeType('image/png');
  }
  log(`camiseta nueva: ${pintados} píxeles pintados (${bordes} del borde con la piel o el pantalón, ${rayaP} de la raya)`);
}
