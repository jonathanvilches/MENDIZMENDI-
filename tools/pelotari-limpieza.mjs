// LA LIMPIEZA DEL CUERPO DEL PELOTARI NUEVO (9 dic 2026). El autor: «corrigiendo los fallos de la espalda, del culo, corrigiendo todos
// los errores». La usa tools/pelotari-trasplante.mjs, ya con el cuerpo en el esqueleto de siempre. Tres cosas, en reposo:
//  1. LA ESPALDA BAJA, LISA. La malla traía bultos a los lados de los riñones (el autor, 6 dic: «tiene más músculo en el riñón… que
//     en la musculatura de la espalda»): se alisa la zona —de la cadera a media espalda, por detrás— sin perder volumen (Taubin), con
//     los bordes fundidos, y los puntos repetidos de las costuras se mueven juntos (no se abre la costura de la columna).
//  2. LAS NORMALES DEL REVÉS. En la raja del culo (y en algún pliegue) había puntos con la normal hacia dentro del cuerpo: con la luz de
//     frente se iluminaban enteros y salía una raya blanca. Cada normal que mira hacia el hueso que la mueve, en vez de hacia fuera,
//     se da la vuelta; y las de la zona alisada se rehacen con su forma nueva.
//  3. LA TEXTURA DE LAS AXILAS Y LAS MANGAS. Cuadros pixelados, rayas blancas sueltas en los costados y azul de la manga sobre la piel
//     del brazo: cada píxel se mira en 3D (qué punto del cuerpo le cae). El final de la manga queda recto —medido a lo largo del brazo
//     desde el hombro, donde la manga pasa a piel—; más allá, piel (la de alrededor); más acá, camiseta; y en los costados del tronco,
//     lo que no es camiseta pasa a camiseta. La raya y el camuflaje de la espalda y el pecho no se tocan.
import * as THREE from 'three';
import sharp from 'sharp';

const nom = (n) => n.getName().replace(/^mixamorig:/, '');
const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

export async function limpia(doc, { log = console.log } = {}) {
  const R = doc.getRoot();
  const node = R.listNodes().find((n) => n.getSkin() && n.getMesh()?.getName().replace(/\.\d+$/, '') === 'cuerpo');
  const S = node.getSkin(), J = S.listJoints(), NJ = J.map(nom), ibm = S.getInverseBindMatrices().getArray();
  const K = new THREE.Matrix4().fromArray(J[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ibm.slice(0, 16)))), Ki = K.clone().invert();
  const JP = {}; J.forEach((j, i) => { JP[NJ[i]] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(j.getWorldMatrix())); });
  // (el tramo de cada hueso: de su articulación a la de su hijo principal; las puntas, un punto)
  const HIJO = { Hips: 'Spine', Spine: 'Spine1', Spine1: 'Spine2', Spine2: 'Neck', Neck: 'Head' };
  for (const L of ['Left', 'Right']) Object.assign(HIJO, { [L + 'Shoulder']: L + 'Arm', [L + 'Arm']: L + 'ForeArm', [L + 'ArmTwist']: L + 'ForeArm', [L + 'ForeArm']: L + 'Hand', [L + 'ForeArmTwist']: L + 'Hand', [L + 'Hand']: L + 'HandMiddle1', [L + 'UpLeg']: L + 'Leg', [L + 'Leg']: L + 'Foot', [L + 'Foot']: L + 'ToeBase' });
  const tramo = NJ.map((k) => { const a = JP[k], h = HIJO[k] && JP[HIJO[k]]; return h ? [a, h] : [a, a]; });

  const p = node.getMesh().listPrimitives()[0];
  const PO = p.getAttribute('POSITION'), NO = p.getAttribute('NORMAL'), JO = p.getAttribute('JOINTS_0'), WE = p.getAttribute('WEIGHTS_0'), UV = p.getAttribute('TEXCOORD_0');
  const po = PO.getArray(), no = NO.getArray(), jo = JO.getArray(), we = WE.getArray(), uv = UV.getArray(), I = p.getIndices().getArray(), n = PO.getCount();
  const W = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.set(po[i * 3], po[i * 3 + 1], po[i * 3 + 2]).applyMatrix4(K); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; }
  const dom = new Int16Array(n); for (let i = 0; i < n; i++) { let b = 0, bw = -1; for (let c = 0; c < 4; c++) if (we[i * 4 + c] > bw) { bw = we[i * 4 + c]; b = jo[i * 4 + c]; } dom[i] = b; }
  // (los puntos repetidos de las costuras, juntos)
  const grupo = new Int32Array(n), clave = new Map(); let ng = 0;
  for (let i = 0; i < n; i++) { const k = Math.round(W[i * 3] * 1e4) + ',' + Math.round(W[i * 3 + 1] * 1e4) + ',' + Math.round(W[i * 3 + 2] * 1e4); let g = clave.get(k); if (g == null) { g = ng++; clave.set(k, g); } grupo[i] = g; }
  const GP = new Float64Array(ng * 3), GC = new Int32Array(ng);
  for (let i = 0; i < n; i++) { const g = grupo[i]; GP[g * 3] += W[i * 3]; GP[g * 3 + 1] += W[i * 3 + 1]; GP[g * 3 + 2] += W[i * 3 + 2]; GC[g]++; }
  for (let g = 0; g < ng; g++) { GP[g * 3] /= GC[g]; GP[g * 3 + 1] /= GC[g]; GP[g * 3 + 2] /= GC[g]; }
  const vec = Array.from({ length: ng }, () => new Set());
  for (let t = 0; t < I.length; t += 3) { const a = grupo[I[t]], b = grupo[I[t + 1]], c = grupo[I[t + 2]]; vec[a].add(b).add(c); vec[b].add(a).add(c); vec[c].add(a).add(b); }
  const gdom = new Int16Array(ng); for (let i = 0; i < n; i++) gdom[grupo[i]] = dom[i];
  const TRONCO = new Set(['Hips', 'Spine', 'Spine1', 'Spine2']);
  // (el eje del cuerpo, en z, a cada altura)
  const zc = new Float64Array(220), zn = new Float64Array(220);
  for (let g = 0; g < ng; g++) if (TRONCO.has(NJ[gdom[g]]) && Math.abs(GP[g * 3]) < 0.2) { const k = Math.min(219, Math.max(0, Math.floor(GP[g * 3 + 1] * 100))); zc[k] += GP[g * 3 + 2]; zn[k]++; }
  for (let k = 0; k < 220; k++) zc[k] = zn[k] ? zc[k] / zn[k] : 0;
  const zEje = (y) => zc[Math.min(219, Math.max(0, Math.floor(y * 100)))];

  // ---- 1. la espalda baja, lisa
  // (la raja del culo: un pliegue suave, de un centímetro como mucho, no una ranja honda que se dobla sobre sí misma —se veía su cara
  // de dentro, como una raya blanca—. A cada altura, lo más atrás de las nalgas junto a la raja; los puntos de la raja, no más hondos)
  const yCad = JP.Hips.y; let raja = 0; const marca = new Set();
  { const hondo = new Float64Array(60).fill(Infinity);
    for (let g = 0; g < ng; g++) { const x = Math.abs(GP[g * 3]), y = GP[g * 3 + 1], z = GP[g * 3 + 2]; if (x < 0.028 || x > 0.06 || z > zEje(y)) continue; const b = Math.floor((y - (yCad - 0.3)) * 100); if (b >= 0 && b < 60) hondo[b] = Math.min(hondo[b], z); }
    for (let g = 0; g < ng; g++) { const x = Math.abs(GP[g * 3]), y = GP[g * 3 + 1], z = GP[g * 3 + 2]; if (x >= 0.03 || z > zEje(y) + 0.02 || y < yCad - 0.26 || y > yCad + 0.02) continue;
      const b = Math.floor((y - (yCad - 0.3)) * 100); if (b < 0 || b >= 60 || !isFinite(hondo[b])) continue;
      const tope = hondo[b] + 0.011 * (1 - x / 0.03) ** 2, w = sm((y - (yCad - 0.26)) / 0.03) * sm((yCad + 0.02 - y) / 0.03);
      if (z > tope) { GP[g * 3 + 2] = z + (tope - z) * w; raja++; marca.add(g); } } }
  log(`raja del culo: ${raja} puntos llevados a un pliegue suave`);
  const y0 = yCad - 0.15, y1 = JP.Spine2.y - 0.02, peso = new Float32Array(ng);
  let zona = 0;
  for (let g = 0; g < ng; g++) {
    if (!TRONCO.has(NJ[gdom[g]]) && !/UpLeg$/.test(NJ[gdom[g]])) continue; const x = GP[g * 3], y = GP[g * 3 + 1], z = GP[g * 3 + 2], atras = zEje(y) - z;
    const w = sm((y - y0) / 0.04) * sm((y1 - y) / 0.05) * sm((0.25 - Math.abs(x)) / 0.05) * sm((atras + 0.03) / 0.04);
    if (w > 0.001) { peso[g] = w; zona++; }
  }
  const paso = (f) => { const d = new Float64Array(ng * 3);
    for (let g = 0; g < ng; g++) { if (!peso[g] || !vec[g].size) continue; let sx = 0, sy = 0, sz = 0; for (const h of vec[g]) { sx += GP[h * 3]; sy += GP[h * 3 + 1]; sz += GP[h * 3 + 2]; } const k = vec[g].size;
      d[g * 3] = (sx / k - GP[g * 3]) * f * peso[g]; d[g * 3 + 1] = (sy / k - GP[g * 3 + 1]) * f * peso[g]; d[g * 3 + 2] = (sz / k - GP[g * 3 + 2]) * f * peso[g]; }
    for (let i = 0; i < ng * 3; i++) GP[i] += d[i]; };
  const antes = Float64Array.from(GP);
  const VUELTAS = +(process.env.ALISA || 160); for (let it = 0; it < VUELTAS; it++) { paso(0.6); paso(-0.63); }
  let mueve = 0; for (let g = 0; g < ng; g++) mueve = Math.max(mueve, Math.hypot(GP[g * 3] - antes[g * 3], GP[g * 3 + 1] - antes[g * 3 + 1], GP[g * 3 + 2] - antes[g * 3 + 2]));
  for (let i = 0; i < n; i++) { const g = grupo[i]; W[i * 3] = GP[g * 3]; W[i * 3 + 1] = GP[g * 3 + 1]; W[i * 3 + 2] = GP[g * 3 + 2]; }
  log(`espalda baja alisada: ${zona} puntos, ${VUELTAS} vueltas, lo que más se mueve ${(mueve * 100).toFixed(1)} cm`);

  // ---- 2. las normales: las de la zona alisada, rehechas; las que miran hacia dentro, del derecho
  const GN = new Float64Array(ng * 3), A = new THREE.Vector3(), Bv = new THREE.Vector3(), C = new THREE.Vector3();
  for (let t = 0; t < I.length; t += 3) { const a = grupo[I[t]], b = grupo[I[t + 1]], c = grupo[I[t + 2]];
    A.set(GP[a * 3], GP[a * 3 + 1], GP[a * 3 + 2]); Bv.set(GP[b * 3], GP[b * 3 + 1], GP[b * 3 + 2]).sub(A); C.set(GP[c * 3], GP[c * 3 + 1], GP[c * 3 + 2]).sub(A); const f = Bv.cross(C);
    for (const g of [a, b, c]) { GN[g * 3] += f.x; GN[g * 3 + 1] += f.y; GN[g * 3 + 2] += f.z; } }
  let rehechas = 0, vueltas = 0; const o = new THREE.Vector3(), q = new THREE.Vector3(), nv = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const g = grupo[i];
    if (peso[g] > 0.001 || marca.has(g)) { const pg = marca.has(g) ? 1 : peso[g]; nv.set(GN[g * 3], GN[g * 3 + 1], GN[g * 3 + 2]).normalize(); const nv0 = new THREE.Vector3(no[i * 3], no[i * 3 + 1], no[i * 3 + 2]).normalize(); nv.lerp(nv0, 1 - pg).normalize(); no[i * 3] = nv.x; no[i * 3 + 1] = nv.y; no[i * 3 + 2] = nv.z; rehechas++; }
    const [a, b] = tramo[dom[i]]; q.set(W[i * 3], W[i * 3 + 1], W[i * 3 + 2]); const ab = Bv.copy(b).sub(a), L2 = ab.lengthSq();
    const u = L2 > 1e-10 ? Math.min(1, Math.max(0, o.copy(q).sub(a).dot(ab) / L2)) : 0; o.copy(a).addScaledVector(ab, u); o.subVectors(q, o); const lo = o.length(); if (lo < 1e-4) continue; o.divideScalar(lo);
    nv.set(no[i * 3], no[i * 3 + 1], no[i * 3 + 2]); const d = nv.dot(o);
    if (d < -0.25) { nv.addScaledVector(o, -2 * d).normalize(); no[i * 3] = nv.x; no[i * 3 + 1] = nv.y; no[i * 3 + 2] = nv.z; vueltas++; }
  }
  for (let i = 0; i < n; i++) { v.set(W[i * 3], W[i * 3 + 1], W[i * 3 + 2]).applyMatrix4(Ki); po[i * 3] = v.x; po[i * 3 + 1] = v.y; po[i * 3 + 2] = v.z; }
  PO.setArray(po); NO.setArray(no);
  log(`normales: ${rehechas} rehechas en la espalda, ${vueltas} del revés puestas del derecho`);

  // ---- 3. la textura: el punto del cuerpo de cada píxel (TEXTURA=0, sin tocarla: el pelotari de rizos la trae limpia)
  const tex = p.getMaterial().getBaseColorTexture(); if (!tex || process.env.TEXTURA === '0') return;
  const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const TW = info.width, TH = info.height, px = new Float32Array(TW * TH * 3), hb = new Int16Array(TW * TH).fill(-1);
  for (let t = 0; t < I.length; t += 3) {
    const ids = [I[t], I[t + 1], I[t + 2]], X = ids.map((i) => uv[i * 2] * TW - 0.5), Y = ids.map((i) => uv[i * 2 + 1] * TH - 0.5);
    const den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]); if (Math.abs(den) < 1e-12) continue;
    const xa = Math.max(0, Math.floor(Math.min(...X)) - 1), xb = Math.min(TW - 1, Math.ceil(Math.max(...X)) + 1), ya = Math.max(0, Math.floor(Math.min(...Y)) - 1), yb = Math.min(TH - 1, Math.ceil(Math.max(...Y)) + 1);
    for (let yy = ya; yy <= yb; yy++) for (let xx = xa; xx <= xb; xx++) {
      const l0 = ((Y[1] - Y[2]) * (xx - X[2]) + (X[2] - X[1]) * (yy - Y[2])) / den, l1 = ((Y[2] - Y[0]) * (xx - X[2]) + (X[0] - X[2]) * (yy - Y[2])) / den, l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue; const k = yy * TW + xx, L = [l0, l1, l2];
      let bi = 0; for (let c = 1; c < 3; c++) if (L[c] > L[bi]) bi = c; hb[k] = dom[ids[bi]];
      for (let e = 0; e < 3; e++) px[k * 3 + e] = l0 * W[ids[0] * 3 + e] + l1 * W[ids[1] * 3 + e] + l2 * W[ids[2] * 3 + e];
    }
  }
  const D = data, CH = info.channels, rgb = (k) => [D[k * CH] / 255, D[k * CH + 1] / 255, D[k * CH + 2] / 255];
  const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d > 1e-6) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx]; };
  const hueD = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  // (el color de la camiseta: el del tronco, por delante, entre la cintura y el pecho)
  const muestra = []; for (let k = 0; k < TW * TH; k++) { if (hb[k] < 0) continue; const nm = NJ[hb[k]], x = px[k * 3], y = px[k * 3 + 1], z = px[k * 3 + 2]; if ((nm === 'Spine1' || nm === 'Spine') && Math.abs(x) < 0.08 && z > zEje(y) && y > yCad + 0.08 && y < yCad + 0.2) muestra.push(hsv(...rgb(k))); }
  muestra.sort((a, b) => a[0] - b[0]); const hCam = muestra.length ? muestra[muestra.length >> 1][0] : 205;
  // (la colorada está cerca de la piel en el tono: se separa por lo viva que es —la piel no pasa de 0,6—)
  const rojo = hueD(hCam, 0) < 30, esCam = (k) => { const [h, s, vv] = hsv(...rgb(k)); return rojo ? hueD(h, hCam) < 20 && s > 0.62 && vv > 0.15 : hueD(h, hCam) < 32 && s > 0.3 && vv > 0.12; };
  const esPiel = (k) => { const [r, g, b] = rgb(k), [h, s, vv] = hsv(r, g, b); return r > g && g >= b * 0.9 && h > 8 && h < 48 && s > 0.15 && s < 0.75 && vv > 0.3; };
  // (el color de alrededor, solo de lo que es camiseta o solo de lo que es piel: emborronado normalizado)
  const alrededor = (es, R0) => { const m = new Float32Array(TW * TH), c = new Float32Array(TW * TH * 3);
    for (let k = 0; k < TW * TH; k++) if (hb[k] >= 0 && es(k)) { m[k] = 1; const [r, g, b] = rgb(k); c[k * 3] = r; c[k * 3 + 1] = g; c[k * 3 + 2] = b; }
    const caja = (a, ch, r) => { const tmp = new Float32Array(a.length);
      for (let y = 0; y < TH; y++) for (let e = 0; e < ch; e++) { let s = 0; for (let x = -r; x <= r; x++) s += a[(y * TW + Math.min(TW - 1, Math.max(0, x))) * ch + e];
        for (let x = 0; x < TW; x++) { tmp[(y * TW + x) * ch + e] = s; s += a[(y * TW + Math.min(TW - 1, x + r + 1)) * ch + e] - a[(y * TW + Math.max(0, x - r)) * ch + e]; } }
      for (let x = 0; x < TW; x++) for (let e = 0; e < ch; e++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[(Math.min(TH - 1, Math.max(0, y)) * TW + x) * ch + e];
        for (let y = 0; y < TH; y++) { a[(y * TW + x) * ch + e] = s; s += tmp[(Math.min(TH - 1, y + r + 1) * TW + x) * ch + e] - tmp[(Math.max(0, y - r) * TW + x) * ch + e]; } } };
    for (let pas = 0; pas < 3; pas++) { caja(m, 1, R0); caja(c, 3, R0); }
    return (k) => m[k] > 1e-6 ? [c[k * 3] / m[k], c[k * 3 + 1] / m[k], c[k * 3 + 2] / m[k]] : null; };
  const camAlr = alrededor(esCam, 10), pielAlr = alrededor(esPiel, 10);
  const pon = (k, col, f = 1) => { if (!col) return false; for (let e = 0; e < 3; e++) D[k * CH + e] = Math.round((D[k * CH + e] / 255 * (1 - f) + col[e] * f) * 255); return true; };
  let mangas = 0, costados = 0;
  for (const L of ['Left', 'Right']) {
    const a = JP[L + 'Arm'], e = JP[L + 'ForeArm'], dir = e.clone().sub(a), len = dir.length(); dir.divideScalar(len);
    const BRAZO = new Set([L + 'Arm', L + 'ArmTwist']), tt = (k) => ((px[k * 3] - a.x) * dir.x + (px[k * 3 + 1] - a.y) * dir.y + (px[k * 3 + 2] - a.z) * dir.z) / len;
    // (dónde acaba la manga: por tramos de brazo desde el hombro, el primero en que menos de la mitad es camiseta)
    const cuenta = new Float64Array(80), cam = new Float64Array(80);
    for (let k = 0; k < TW * TH; k++) { if (hb[k] < 0 || !BRAZO.has(NJ[hb[k]])) continue; const t = tt(k), b = Math.floor((t + 0.2) / 0.015); if (b < 0 || b >= 80) continue; cuenta[b]++; if (esCam(k)) cam[b]++; }
    let tS = null; for (let b = Math.floor(0.2 / 0.015); b < 77; b++) if (cuenta[b] > 50 && cam[b] / cuenta[b] < 0.5 && cam[b + 1] / Math.max(1, cuenta[b + 1]) < 0.5 && cam[b + 2] / Math.max(1, cuenta[b + 2]) < 0.5) { tS = b * 0.015 - 0.2; break; }
    if (tS == null) { log(`  manga ${L}: no encuentro dónde acaba`); continue; }
    log(`  manga ${L}: acaba a ${(tS * len * 100).toFixed(1)} cm del hombro (${(tS * 100).toFixed(0)} % del brazo)`);
    for (let k = 0; k < TW * TH; k++) {
      if (hb[k] < 0) continue; const nm = NJ[hb[k]]; if (!BRAZO.has(nm) && nm !== L + 'Shoulder' && nm !== L + 'ForeArm') continue; const t = tt(k);
      if (nm === L + 'ForeArm' && t > 0.9) continue;   // (la muñequera y la mano, no)
      const borde = sm(0.5 + (t - tS) / 0.012);   // (0 = manga, 1 = piel; el paso, de poco más de un centímetro)
      if (borde > 0.5 && (esCam(k) || (t < 0.85 && Math.min(...rgb(k)) > 0.72))) { if (pon(k, pielAlr(k), Math.min(1, (borde - 0.5) * 4 + 0.5))) mangas++; }
      else if (borde < 0.5 && !esCam(k) && (nm !== L + 'ForeArm')) { if (pon(k, camAlr(k), Math.min(1, (0.5 - borde) * 4 + 0.5))) mangas++; }
    }
  }
  // (los costados y las axilas: lo que no es camiseta, camiseta; sin tocar el cuello, la raya ni el bajo)
  for (let k = 0; k < TW * TH; k++) {
    if (hb[k] < 0) continue; const nm = NJ[hb[k]]; if (!(nm === 'Spine1' || nm === 'Spine2' || /Shoulder$/.test(nm))) continue;
    const x = px[k * 3], y = px[k * 3 + 1]; if (Math.abs(x) < 0.15 || y > JP.Neck.y - 0.03 || y < yCad + 0.06) continue;
    if (!esCam(k)) { if (pon(k, camAlr(k))) costados++; }
  }
  // (el bajo de la camiseta, una línea limpia: alrededor del cuerpo, por ángulos, la altura donde la camiseta pasa al pantalón —la que
  // menos píxeles deja del otro lado—, suavizada; y a cada lado de ella, camiseta o pantalón, sin flecos)
  const ang = (k) => Math.atan2(px[k * 3], px[k * 3 + 2] - zEje(px[k * 3 + 1])), NB = 72, BAJO = new Set(['Hips', 'Spine', 'LeftUpLeg', 'RightUpLeg']);
  const esBlanco = (k) => { const [r, g, b] = rgb(k); return Math.min(r, g, b) > 0.72 && Math.max(r, g, b) - Math.min(r, g, b) < 0.12; };
  const filas = Array.from({ length: NB }, () => []);
  for (let k = 0; k < TW * TH; k++) { if (hb[k] < 0 || !BAJO.has(NJ[hb[k]])) continue; const y = px[k * 3 + 1]; if (y < yCad - 0.15 || y > yCad + 0.12) continue; const c = esCam(k) ? 1 : esBlanco(k) ? 0 : -1; if (c < 0) continue; filas[Math.min(NB - 1, Math.floor((ang(k) + Math.PI) / (2 * Math.PI) * NB))].push([y, c]); }
  const yH = new Float64Array(NB).fill(NaN);
  for (let b = 0; b < NB; b++) { const f = filas[b]; if (f.length < 40) continue; f.sort((a, c) => a[0] - c[0]); let err = f.filter((x) => x[1] === 0).length, mejor = err, yb = f[0][0];
    for (let i = 0; i < f.length; i++) { err += f[i][1] === 0 ? -1 : 1; if (err < mejor) { mejor = err; yb = f[i][0]; } } yH[b] = yb; }
  const yHs = new Float64Array(NB); for (let b = 0; b < NB; b++) { let s = 0, c = 0; for (let d = -3; d <= 3; d++) { const v2 = yH[(b + d + NB) % NB]; if (!isNaN(v2)) { s += v2; c++; } } yHs[b] = c ? s / c : NaN; }
  const blancoAlr = alrededor(esBlanco, 10); let bajo = 0; if (process.env.BAJO === '1')
  for (let k = 0; k < TW * TH; k++) { if (hb[k] < 0 || !BAJO.has(NJ[hb[k]])) continue; const y = px[k * 3 + 1], fb = (ang(k) + Math.PI) / (2 * Math.PI) * NB - 0.5, b0 = Math.floor(fb), u = fb - b0;
    const h0 = yHs[(b0 + NB) % NB], h1 = yHs[(b0 + 1) % NB]; if (isNaN(h0) || isNaN(h1)) continue; const h = h0 + (h1 - h0) * u, d = y - h; if (Math.abs(d) > 0.03) continue;
    const f = sm(0.5 + d / 0.003);   // (1 = camiseta, 0 = pantalón; el paso, de unos milímetros)
    if (f > 0.5 && !esCam(k)) { if (pon(k, camAlr(k), Math.min(1, (f - 0.5) * 2 + 0.3))) bajo++; } else if (f < 0.5 && !esBlanco(k)) { if (pon(k, blancoAlr(k), Math.min(1, (0.5 - f) * 2 + 0.3))) bajo++; } }
  log(`textura: ${mangas} píxeles de manga y brazo, ${costados} de costados y axilas, ${bajo} del bajo de la camiseta`);
  // (y los bordes de cada trozo de la textura, rellenos con el color de dentro: al verla de lejos, la tarjeta mezcla los píxeles de
  // fuera y salían rayas sueltas en las costuras —la columna, la raja, los costados—)
  { let borde = Int32Array.from({ length: TW * TH }, (_, k) => hb[k] >= 0 ? k : -1), relleno = 0;
    for (let it = 0; it < 6; it++) { const nb = borde.slice();
      for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const k = y * TW + x; if (borde[k] >= 0) continue;
        const vs = []; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= TW || yy >= TH) continue; const s2 = borde[yy * TW + xx]; if (s2 >= 0) vs.push(s2); } if (vs.length) nb[k] = vs[(x + y) % vs.length]; }
      borde = nb; }
    for (let k = 0; k < TW * TH; k++) if (hb[k] < 0 && borde[k] >= 0) { const s2 = borde[k]; for (let e = 0; e < 3; e++) D[k * CH + e] = D[s2 * CH + e]; relleno++; }
    log(`bordes de la textura rellenos: ${relleno} píxeles`); }
  const png = await sharp(Buffer.from(D.buffer, D.byteOffset, D.length), { raw: { width: TW, height: TH, channels: CH } }).png().toBuffer();
  tex.setImage(new Uint8Array(png)).setMimeType('image/png');
}
