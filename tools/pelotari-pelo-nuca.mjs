// LOS RIZOS DE LA NUCA, DEL COLOR DEL PELO (10 dic 2026). El autor: «en la parte de la nuca, le falta el pelo colorearlo» y «No debe haber
// ningún error de definición, tampoco en ninguna parte de la cara». En el de rizos, bajo el pelo de la nuca, Meshy modeló una fila de rizos
// (un reborde de 1 a 2 cm que sobresale del cuello) pero los pintó del color de la piel: de espaldas se veía un collar claro entre el pelo
// y el cuello. Aquí, en la textura de la cabeza:
//  1. a cada píxel de la nuca (detrás de la oreja a la otra oreja) se le busca su punto en el cuerpo en la postura de reposo;
//  2. por cada ángulo alrededor del cuello: dónde nace el pelo (el píxel oscuro más bajo), el radio del cuello justo debajo de los
//     rizos y el color del pelo de esa franja;
//  3. lo claro que SOBRESALE del cuello entre el nacimiento del pelo y RIZO_ALTO más abajo es rizo: se pinta con el color del pelo de
//     encima, con la luz y la sombra que ya tenía (su brillo respecto al de la piel), y se funde con la piel según lo que sobresale
//     (de RIZO_MIN a RIZO_MAX), para que el paso al cuello no deje línea.
// La malla no se toca. La usa tools/pelotari-trasplante.mjs con PELO_NUCA=1.
import * as THREE from 'three';
import sharp from 'sharp';

const nom = (n) => n.getName().replace(/^mixamorig:/, '');
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export async function peloNuca(doc, { log = console.log, alto = +(process.env.RIZO_ALTO || 0.035), rmin = +(process.env.RIZO_MIN || 0.003),
  rmax = +(process.env.RIZO_MAX || 0.008), debug = process.env.RIZO_DEBUG } = {}) {
  const R = doc.getRoot(), node = R.listNodes().find((n) => n.getSkin() && n.getMesh()?.getName().replace(/\.\d+$/, '') === 'cuerpo');
  const S = node.getSkin(), J = S.listJoints(), ibm = S.getInverseBindMatrices().getArray();
  const K = new THREE.Matrix4().fromArray(J[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ibm.slice(0, 16))));
  const JP = {}; J.forEach((j) => { JP[nom(j)] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(j.getWorldMatrix())); });
  const N = JP.Neck, Hd = JP.Head; if (!N || !Hd) { log('nuca: sin huesos Neck/Head'); return; }
  const yLo = N.y + 0.02, yHi = Hd.y + 0.09, BIN = 5;
  for (const prim of node.getMesh().listPrimitives()) {
    const tex = prim.getMaterial()?.getBaseColorTexture(), UVa = prim.getAttribute('TEXCOORD_0'); if (!tex || !UVa) continue;
    const A = prim.getAttribute('POSITION').getArray(), UV = UVa.getArray(), I = prim.getIndices().getArray(), n = A.length / 3;
    const P = new Float64Array(n * 3), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) { v.set(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]).applyMatrix4(K); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
    const ang = (x, z) => (Math.atan2(x - N.x, z - N.z) * 180 / Math.PI + 360) % 360;   // 0 = delante, 180 = detrás
    const enZona = (i) => { const y = P[i * 3 + 1]; if (y < yLo || y > yHi) return false; const a = ang(P[i * 3], P[i * 3 + 2]); return a > 95 && a < 265 && Math.hypot(P[i * 3] - N.x, P[i * 3 + 2] - N.z) < 0.14; };
    let hay = 0; for (let t = 0; t < I.length; t += 3) if (enZona(I[t]) || enZona(I[t + 1]) || enZona(I[t + 2])) { hay = 1; break; }
    if (!hay) continue;
    const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const W = info.width, H = info.height, C = info.channels;
    // 1. cada píxel de la nuca con su punto (altura, ángulo, radio desde el eje del cuello)
    const px = new Map();
    for (let t = 0; t < I.length; t += 3) {
      const ia = I[t], ib = I[t + 1], ic = I[t + 2]; if (!enZona(ia) && !enZona(ib) && !enZona(ic)) continue;
      const X = [ia, ib, ic].map((q) => UV[q * 2] * W - 0.5), Y = [ia, ib, ic].map((q) => UV[q * 2 + 1] * H - 0.5);
      const den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]); if (Math.abs(den) < 1e-12) continue;
      const xa = Math.max(0, Math.floor(Math.min(...X))), xb = Math.min(W - 1, Math.ceil(Math.max(...X))), ya = Math.max(0, Math.floor(Math.min(...Y))), yb = Math.min(H - 1, Math.ceil(Math.max(...Y)));
      for (let yy = ya; yy <= yb; yy++) for (let xx = xa; xx <= xb; xx++) {
        const l0 = ((Y[1] - Y[2]) * (xx - X[2]) + (X[2] - X[1]) * (yy - Y[2])) / den, l1 = ((Y[2] - Y[0]) * (xx - X[2]) + (X[0] - X[2]) * (yy - Y[2])) / den, l2 = 1 - l0 - l1;
        if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
        const k = yy * W + xx; if (px.has(k)) continue;
        const p = [0, 1, 2].map((c) => l0 * P[ia * 3 + c] + l1 * P[ib * 3 + c] + l2 * P[ic * 3 + c]);
        const L = (data[k * C] + data[k * C + 1] + data[k * C + 2]) / 3;
        px.set(k, { h: p[1], a: ang(p[0], p[2]), r: Math.hypot(p[0] - N.x, p[2] - N.z), L });
      } }
    // 2. por ángulo: el umbral claro/oscuro, el nacimiento del pelo, el cuello de debajo y el color del pelo
    const Ls = [...px.values()].map((q) => q.L).sort((a, b) => a - b), corte = (Ls[Math.floor(Ls.length * 0.15)] + Ls[Math.floor(Ls.length * 0.85)]) / 2;
    const bins = new Map(); for (const [k, q] of px) { const b = Math.round(q.a / BIN); if (!bins.has(b)) bins.set(b, []); bins.get(b).push([k, q]); }
    const media = (L) => { if (!L.length) return null; const s = [0, 0, 0]; for (const k of L) for (let c = 0; c < 3; c++) s[c] += data[k * C + c]; return s.map((x) => x / L.length); };
    const info2 = new Map();
    for (const [b, L] of bins) {
      // (el nacimiento: la altura más baja con al menos un 70 % de pelo en una franja de 4 mm, buscando de abajo arriba)
      const oscuros = L.filter(([, q]) => q.L < corte); if (oscuros.length < 20) continue;
      let hN = null; const hs = oscuros.map(([, q]) => q.h).sort((a, b) => a - b);
      for (const h of hs) { const fr = L.filter(([, q]) => q.h >= h && q.h < h + 0.004); if (fr.length >= 6 && fr.filter(([, q]) => q.L < corte).length / fr.length > 0.7) { hN = h; break; } }
      if (hN == null) continue;
      const cuello = L.filter(([, q]) => q.L >= corte && q.h > hN - alto - 0.012 && q.h < hN - alto).map(([, q]) => q.r).sort((a, b) => a - b);
      const piel = L.filter(([, q]) => q.L >= corte && q.h < hN - alto).map(([k]) => k);
      const pelo = L.filter(([, q]) => q.L < corte && q.h >= hN && q.h < hN + 0.02).map(([k]) => k);
      if (cuello.length < 5 || pelo.length < 10 || piel.length < 10) continue;
      const rN = cuello[Math.floor(cuello.length / 2)], cPelo = media(pelo), cPiel = media(piel);
      info2.set(b, { hN, rN, cPelo, LPiel: (cPiel[0] + cPiel[1] + cPiel[2]) / 3 });
    }
    // (los ángulos sin datos toman los de al lado, para que no quede un corte)
    const de = (b) => { for (let d = 0; d < 6; d++) for (const s of [b - d, b + d]) if (info2.has(s)) return info2.get(s); return null; };
    // 3. lo claro que sobresale bajo el pelo es rizo: color del pelo con su luz, fundido por lo que sobresale
    let pintados = 0; const dbg = debug ? Buffer.alloc(W * H * 3, 40) : null;
    for (const [k, q] of px) {
      if (q.L < corte) continue; const b = Math.round(q.a / BIN), z = de(b); if (!z) continue;
      if (q.h > z.hN + 0.01 || q.h < z.hN - alto) continue;
      const fuera = q.r - z.rN - Math.max(0, q.h - (z.hN - alto)) * 0.08;    // (el cráneo se abre un poco al subir: eso no es rizo)
      const w = ss(rmin, rmax, fuera) * ss(z.hN - alto, z.hN - alto + 0.006, q.h); if (w <= 0) continue;
      const luz = Math.min(1.3, Math.max(0.55, q.L / z.LPiel));
      for (let c = 0; c < 3; c++) data[k * C + c] = Math.round(data[k * C + c] * (1 - w) + Math.min(255, z.cPelo[c] * luz) * w);
      pintados++; if (dbg) { dbg[k * 3] = Math.round(255 * w); dbg[k * 3 + 1] = 80; dbg[k * 3 + 2] = 80; }
    }
    const png = await sharp(Buffer.from(data.buffer, data.byteOffset, data.length), { raw: { width: W, height: H, channels: C } }).png().toBuffer();
    tex.setImage(new Uint8Array(png)).setMimeType('image/png');
    if (dbg) await sharp(dbg, { raw: { width: W, height: H, channels: 3 } }).png().toFile(debug);
    const hNs = [...info2.values()].map((z) => (z.hN - N.y) * 100), rNs = [...info2.values()].map((z) => z.rN * 100);
    log(`nuca: ${pintados} píxeles de rizo pintados del color del pelo (${info2.size} ángulos; el pelo nace de ${Math.min(...hNs).toFixed(1)} a ${Math.max(...hNs).toFixed(1)} cm sobre el cuello, radio ${Math.min(...rNs).toFixed(1)}–${Math.max(...rNs).toFixed(1)} cm; textura ${W}×${H})`);
  }
}
