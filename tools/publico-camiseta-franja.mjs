// LA CAMISETA DE LOS JÓVENES DE LAS CUADRILLAS, CON EL DISEÑO PROPIO (21 dic 2026; el autor: «Sí, cambia el camuflaje por un diseño
// propio» y «Quiero una franja en el pecho horizontal»). Los seis jóvenes de Meshy (publico_joven_*) traen pintada en su textura la
// camiseta de los pelotaris de antes: lisa, con la raya dorada a la altura de las axilas. Aquí, en su textura:
//  1. la raya dorada, fuera: esos píxeles toman el color de la tela de al lado;
//  2. la franja del pecho, como la de los pelotaris (src/actors/camisetaReal.js): del mismo color más oscuro, con un filo blanco arriba
//     y abajo, a la altura del pecho y solo en el tronco (no en las mangas). Cada píxel de la textura sabe a qué altura del cuerpo está:
//     se recorre cada triángulo de la malla en la textura y se reparte la altura de sus tres puntos; tronco o manga, por los huesos.
// La luz y las arrugas que trae la textura se quedan (la franja es la tela oscurecida, el filo, blanco con la misma luz).
// Uso: node tools/publico-camiseta-franja.mjs src/assets/meshy/lod/publico_joven_*.glb   (cambia los archivos; PRUEBA=carpeta, para mirar antes)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp'; import { writeFileSync } from 'fs';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
// (alturas, de los pies —0— a la coronilla —1—: la axila a 0,725; la franja de 8 cm en una persona de 1,7 m, su centro 5 cm por debajo;
// los filos, de 6 mm, algo más que los 3 mm de los pelotaris, que la textura del público es pequeña y se ven de lejos)
const AXILA = +(process.env.AXILA || 0.725), CEN = AXILA - 0.05 / 1.7, MED = 0.04 / 1.7, FILO = 0.006 / 1.7;
const hsv = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let h = 0;
  if (d) { if (M === r) h = ((g - b) / d) % 6; else if (M === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, M ? d / M : 0, M]; };
for (const f of process.argv.slice(2)) {
  const doc = await io.read(f), R = doc.getRoot(), rojo = /roj/.test(f);
  const malla = R.listMeshes()[0]; if (malla.getExtras()?.franja) { console.log(f.split('/').pop(), 'ya tiene la franja: no se toca'); continue; }
  const prim = malla.listPrimitives()[0], skin = R.listSkins()[0], NJ = skin.listJoints().map((j) => j.getName());
  const tex = prim.getMaterial().getBaseColorTexture();
  const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); const W = info.width, H = info.height, C = 4;
  const P = prim.getAttribute('POSITION'), UV = prim.getAttribute('TEXCOORD_0'), JO = prim.getAttribute('JOINTS_0'), WE = prim.getAttribute('WEIGHTS_0'), I = prim.getIndices().getArray();
  const n = P.getCount(), Y = new Float32Array(n), BR = new Float32Array(n), U = new Float32Array(n * 2), e = [0, 0, 0, 0], w = [0, 0, 0, 0];
  let y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { P.getElement(i, e); Y[i] = e[1]; y0 = Math.min(y0, e[1]); y1 = Math.max(y1, e[1]); }
  const brazo = /(Arm|ForeArm|Hand|Shoulder)/;
  for (let i = 0; i < n; i++) { JO.getElement(i, e); WE.getElement(i, w); let b = 0; for (let c = 0; c < 4; c++) if (brazo.test(NJ[e[c]] || '') && !/Shoulder/.test(NJ[e[c]])) b += w[c]; BR[i] = b; UV.getElement(i, e); U[i * 2] = e[0]; U[i * 2 + 1] = e[1]; }
  // (la altura y lo «brazo» de cada píxel de la textura)
  const hy = new Float32Array(W * H).fill(-1), hb = new Float32Array(W * H);
  for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2];
    const X = [U[a * 2] * W - 0.5, U[b * 2] * W - 0.5, U[c * 2] * W - 0.5], Yp = [U[a * 2 + 1] * H - 0.5, U[b * 2 + 1] * H - 0.5, U[c * 2 + 1] * H - 0.5];
    const den = (Yp[1] - Yp[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Yp[0] - Yp[2]); if (Math.abs(den) < 1e-12) continue;
    const xa = Math.max(0, Math.floor(Math.min(...X))), xb = Math.min(W - 1, Math.ceil(Math.max(...X))), ya = Math.max(0, Math.floor(Math.min(...Yp))), yb = Math.min(H - 1, Math.ceil(Math.max(...Yp)));
    for (let yy = ya; yy <= yb; yy++) for (let xx = xa; xx <= xb; xx++) {
      const l0 = ((Yp[1] - Yp[2]) * (xx - X[2]) + (X[2] - X[1]) * (yy - Yp[2])) / den, l1 = ((Yp[2] - Yp[0]) * (xx - X[2]) + (X[0] - X[2]) * (yy - Yp[2])) / den, l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue; const k = yy * W + xx;
      hy[k] = ((l0 * Y[a] + l1 * Y[b] + l2 * Y[c]) - y0) / (y1 - y0); hb[k] = l0 * BR[a] + l1 * BR[b] + l2 * BR[c]; } }
  // (los bordes de cada trozo de la textura: los píxeles de fuera, pegados a un trozo, toman su altura; si no, al mirar la camiseta de lado
  // o de lejos, la tarjeta gráfica mezcla esos píxeles sin franja y sale una raya clara en cada costura)
  for (let paso = 0; paso < 3; paso++) { const nuevo = [];
    for (let k = 0; k < W * H; k++) { if (hy[k] >= 0) continue; const x = k % W, y = (k / W) | 0; let s = 0, sb = 0, c = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Yy = y + dy; if (X < 0 || Yy < 0 || X >= W || Yy >= H) continue; const j = Yy * W + X; if (hy[j] >= 0) { s += hy[j]; sb += hb[j]; c++; } }
      if (c) nuevo.push([k, s / c, sb / c]); }
    for (const [k, v, vb] of nuevo) { hy[k] = v; hb[k] = vb; } }
  // (cuánto sube la altura de un píxel al de al lado, para que los bordes de la franja salgan suaves y no a escalones)
  const paso = (k) => { const x = k % W, y = (k / W) | 0; let m = 0.01;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Yy = y + dy; if (X < 0 || Yy < 0 || X >= W || Yy >= H) continue; const j = Yy * W + X; if (hy[j] >= 0) { const g = Math.abs(hy[j] - hy[k]); if (g > 1e-5) m = Math.min(m, g); } }
    return Math.max(m, 2e-4); };
  // (qué es camiseta y qué es raya dorada)
  const esTela = (h, s, v) => (rojo ? (h > 340 || h < 14) : (h > 192 && h < 236)) && s > 0.4 && v > 0.18;
  const tela = new Uint8Array(W * H), oro = new Uint8Array(W * H);
  for (let k = 0; k < W * H; k++) { const [h, s, v] = hsv(data[k * C], data[k * C + 1], data[k * C + 2]); if (esTela(h, s, v)) tela[k] = 1; else if (h > 22 && h < 62 && s > 0.3 && v > 0.3) oro[k] = 1; }
  // 1. la raya fuera. Solo la raya: un hilo dorado con tela a los dos lados (a menos de 5 píxeles, en alguna de las cuatro direcciones),
  //    y sus bordes de mezcla; el pelo rubio y la piel, que también son dorados, no tienen tela a los dos lados. A eso se le suman los dos
  //    píxeles de tela de cada lado, que llevan la raya mezclada; todo toma la media de la tela de alrededor, de fuera hacia dentro.
  const ent = (k) => { const x = k % W, y = (k / W) | 0;
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { let a = false, b = false;
      for (let r = 1; r <= 5 && !(a && b); r++) { const X1 = x + dx * r, Y1 = y + dy * r, X2 = x - dx * r, Y2 = y - dy * r;
        if (!a && X1 >= 0 && Y1 >= 0 && X1 < W && Y1 < H && tela[Y1 * W + X1]) a = true; if (!b && X2 >= 0 && Y2 >= 0 && X2 < W && Y2 < H && tela[Y2 * W + X2]) b = true; }
      if (a && b) return true; } return false; };
  let raya = new Uint8Array(W * H), quitados = 0;
  for (let k = 0; k < W * H; k++) if (!tela[k] && hy[k] >= 0 && Math.abs(hy[k] - AXILA) < 0.09) { const [h, s, v] = hsv(data[k * C], data[k * C + 1], data[k * C + 2]);
    const mezcla = oro[k] || (v > 0.25 && s > 0.2 && !(h > 5 && h < 30 && s < 0.6)); if (mezcla && ent(k)) { raya[k] = 1; quitados++; } }
  for (let paso = 0; paso < 2; paso++) { const r2 = raya.slice();
    for (let k = 0; k < W * H; k++) { if (raya[k] || !tela[k]) continue; const x = k % W, y = (k / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const X = x + dx, Yy = y + dy; if (X >= 0 && Yy >= 0 && X < W && Yy < H && raya[Yy * W + X]) { r2[k] = 1; tela[k] = 0; quitados++; break; } } }
    raya = r2; }
  for (let paso = 0; paso < 10; paso++) { const nuevo = [];
    for (let k = 0; k < W * H; k++) { if (!raya[k]) continue; const x = k % W, y = (k / W) | 0; let r = 0, g = 0, b = 0, c = 0;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const X = x + dx, Yy = y + dy; if (X < 0 || Yy < 0 || X >= W || Yy >= H) continue; const j = Yy * W + X; if (tela[j]) { r += data[j * C]; g += data[j * C + 1]; b += data[j * C + 2]; c++; } }
      if (c >= 4) nuevo.push([k, r / c, g / c, b / c]); }
    for (const [k, r, g, b] of nuevo) { data[k * C] = r; data[k * C + 1] = g; data[k * C + 2] = b; tela[k] = 1; raya[k] = 0; }
    if (!nuevo.length) break; }
  // 2. la franja: la tela del tronco a esa altura, más oscura (en la colorada, bastante más: el rojo ya es oscuro y si no, no se veía); y sus dos filos, blancos con la luz de la tela. Con bordes suaves: cada píxel,
  //    según cuánto de él cae dentro (la parte de franja, la de filo y la de tela)
  let franja = 0; const OSC = rojo ? [0.5, 0.42, 0.46] : [0.85, 0.58, 0.78], cl = (x) => Math.min(1, Math.max(0, x));
  for (let k = 0; k < W * H; k++) { if (!tela[k] || hy[k] < 0 || hb[k] > 0.5) continue; const d = Math.abs(hy[k] - CEN), g = paso(k);
    const dentro = cl((MED - d) / g + 0.5), conFilo = cl((MED + FILO - d) / g + 0.5); if (conFilo <= 0) continue;
    const lum = (0.2126 * data[k * C] + 0.7152 * data[k * C + 1] + 0.0722 * data[k * C + 2]) / 255, base = rojo ? 0.2 : 0.42, kk = Math.min(1.15, Math.max(0.7, lum / base)), blanco = Math.min(255, 236 * kk);
    for (let c = 0; c < 3; c++) { const t = data[k * C + c]; data[k * C + c] = t * (1 - conFilo) + t * OSC[c] * dentro + blanco * (conFilo - dentro); }
    if (dentro > 0.5) franja++; }
  const img = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).removeAlpha().webp({ quality: 92 }).toBuffer();
  if (process.env.PRUEBA) { writeFileSync(`${process.env.PRUEBA}/${f.split('/').pop().replace('.glb', '')}.webp`, img); }
  else { tex.setImage(new Uint8Array(img)).setMimeType('image/webp'); malla.setExtras({ ...malla.getExtras(), franja: true }); await io.write(f, doc); }
  console.log(f.split('/').pop(), `${W}×${H}`, 'raya fuera:', quitados, 'px · franja:', franja, 'px', rojo ? '(roja)' : '(azul)');
}
