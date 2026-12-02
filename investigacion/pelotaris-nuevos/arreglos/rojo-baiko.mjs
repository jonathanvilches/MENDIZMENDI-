// La camiseta colorada del pelotari nuevo, del rojo de la de Baiko (#D0302C; el autor, 2 dic 2026: «es este rojo»): en cada
// textura, el rojo de la camiseta pasa a ese tono, conservando sus luces y sombras
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
const [,, ENT, SAL] = process.argv;
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(ENT), R = doc.getRoot();
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; } return [h, mx ? d / mx : 0, mx]; };
const rgb = (h, s, v) => { const c = v * s, hh = h / 60, x = c * (1 - Math.abs(hh % 2 - 1)), m = v - c; const [r, g, b] = hh < 1 ? [c, x, 0] : hh < 2 ? [x, c, 0] : hh < 3 ? [0, c, x] : hh < 4 ? [0, x, c] : hh < 5 ? [x, 0, c] : [c, 0, x]; return [r + m, g + m, b + m]; };
// (solo el rojo intenso de la camiseta: la piel, los labios y las mejillas, menos saturados y más anaranjados, no)
const esRojo = ([h, s, v]) => (h > 340 || h < 8) && s > 0.75 && v > 0.2;
for (const tex of new Set(R.listMaterials().filter(m => !/^Eyelid/.test(m.getName())).map(m => m.getBaseColorTexture()).filter(Boolean))) {
  const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), n = info.width * info.height;
  const S = [], Vv = []; for (let i = 0; i < n; i++) { const c = hsv(data[i * 4] / 255, data[i * 4 + 1] / 255, data[i * 4 + 2] / 255); if (esRojo(c)) { S.push(c[1]); Vv.push(c[2]); } }
  if (S.length < 50) continue; S.sort((a, b) => a - b); Vv.sort((a, b) => a - b); const sm = S[S.length >> 1], vm = Vv[Vv.length >> 1];
  for (let i = 0; i < n; i++) { const c = hsv(data[i * 4] / 255, data[i * 4 + 1] / 255, data[i * 4 + 2] / 255); if (!esRojo(c)) continue;
    const [r, g, b] = rgb(1.5, Math.min(1, c[1] * 0.79 / sm), Math.min(1, c[2] * 0.82 / vm)); data[i * 4] = r * 255; data[i * 4 + 1] = g * 255; data[i * 4 + 2] = b * 255; }
  tex.setImage(new Uint8Array(await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 90 }).toBuffer())).setMimeType('image/webp');
  console.log(tex.getName(), `${S.length} píxeles rojos (antes: saturación ${sm.toFixed(2)}, brillo ${vm.toFixed(2)})`);
}
await io.write(SAL, doc); console.log(SAL);
