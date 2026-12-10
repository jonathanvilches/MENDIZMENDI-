// EL POLO DE LOS JUECES, DEL VERDE DE SIEMPRE (10 dic 2026). El autor: «la camiseta de los jueces es más verde. Es como el verde actualmente».
// Las láminas de los jueces nuevos salieron con un verde lima (tono 80°, muy claro); el de los jueces del juego es un verde de verdad
// (medido en su textura: tono 121°, saturación 0,52, brillo 0,6; RGB 67,142,67 a 87,164,86). Aquí, cada píxel verde lima —el polo— pasa a
// ese verde conservando sus luces y sombras (cuánto más claro u oscuro era que el lima medio), y el resto no se toca.
// Uso: node tools/juez-verde.mjs <entrada.glb|.png|.jpg> <salida (igual)>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import sharp from 'sharp';
const [,, ENT, SAL] = process.argv;
const H0 = 121, S0 = 0.52, V0 = 0.62;   // (el verde de los jueces del juego)
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx / 255]; };
const rgb = (h, s, v) => { const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c; const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [(r + m) * 255, (g + m) * 255, (b + m) * 255]; };
async function recolor(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // (el lima medio del polo, para medir las luces y sombras de cada píxel respecto a él)
  const L = []; for (let i = 0; i < data.length; i += 4) { const [h, s, v] = hsv(data[i], data[i + 1], data[i + 2]); if (h > 62 && h < 108 && s > 0.3 && v > 0.3) L.push([s, v]); }
  if (L.length < 200) return { buf, n: 0 };
  const med = (k) => { const a = L.map((x) => x[k]).sort((x, y) => x - y); return a[a.length >> 1]; }, sM = med(0), vM = med(1);
  let n = 0;
  for (let i = 0; i < data.length; i += 4) { const [h, s, v] = hsv(data[i], data[i + 1], data[i + 2]); if (!(h > 55 && h < 115 && s > 0.22 && v > 0.15)) continue;
    // (suave en el borde del tono, para que no quede un filo)
    const w = Math.min(1, (h - 55) / 8, (115 - h) / 8, (s - 0.22) / 0.08); const [r, g, b] = rgb(H0 + (h - 80) * 0.4, Math.min(1, S0 * s / sM), Math.min(1, V0 * v / vM));
    data[i] = Math.round(data[i] * (1 - w) + r * w); data[i + 1] = Math.round(data[i + 1] * (1 - w) + g * w); data[i + 2] = Math.round(data[i + 2] * (1 - w) + b * w); n++; }
  return { buf: await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer(), n };
}
if (/\.(png|jpe?g)$/i.test(ENT)) { const { buf, n } = await recolor(await sharp(ENT).toBuffer()); await sharp(buf).toFile(SAL); console.log(`polo: ${n} píxeles al verde de los jueces → ${SAL}`); }
else {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), d = await io.read(ENT); let tot = 0;
  for (const t of d.getRoot().listTextures()) { if (!/png|jpe?g|webp/.test(t.getMimeType())) continue; const { buf, n } = await recolor(Buffer.from(t.getImage())); if (n) { t.setImage(new Uint8Array(buf)).setMimeType('image/png'); tot += n; } }
  await io.write(SAL, d); console.log(`polo: ${tot} píxeles al verde de los jueces → ${SAL}`);
}
