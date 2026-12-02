// El cuello de la camiseta colorada, también colorado (se quedaba azul marino): en la textura del modelo, lo azul pasa al rojo de la camiseta
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
const [,, ENT, SAL, PX = '2048'] = process.argv;
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(ENT), R = doc.getRoot();
for (const tex of new Set(R.listMaterials().map(m => m.getBaseColorTexture()).filter(Boolean))) {
const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height; let n = 0;
for (let i = 0; i < W * H; i++) {
  const r = data[i * 4] / 255, g = data[i * 4 + 1] / 255, b = data[i * 4 + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < 0.08 || mx < 0.06) continue;
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360;
  const s = d / mx; if (!(h > 195 && h < 250 && s > 0.55 && mx < 0.85)) continue;   // (el azul fuerte de la camiseta; el claro de las zapatillas, no)
  // (el rojo de la camiseta, con su brillo: el marino era oscuro, se aclara hasta el de la camiseta)
  const v = Math.min(1, Math.max(mx * 1.6, 0.45)), sat = Math.max(s, 0.75), c = v * sat, hh = 356 / 60, x = c * (1 - Math.abs(hh % 2 - 1)), m0 = v - c;
  const [r1, g1, b1] = [c, 0, x];
  data[i * 4] = (r1 + m0) * 255; data[i * 4 + 1] = (g1 + m0) * 255; data[i * 4 + 2] = (b1 + m0) * 255; n++;
}
if (n) tex.setImage(new Uint8Array(await sharp(data, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 90 }).toBuffer())).setMimeType('image/webp');
console.log(tex.getName() || '(textura)', `${W}x${H}`, `${(100 * n / (W * H)).toFixed(2)} % pasado a colorado`);
}
await io.write(SAL, doc);
console.log(SAL);
