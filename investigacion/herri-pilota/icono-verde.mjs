// El cielo del icono de Herri Pilota, de azul a verde (el autor: «el fondo en vez de que sea azul, que sea verde»): solo el
// azul claro y vivo del cielo (tono 188-218); la camiseta, de un azul más oscuro y morado (tono ~225), y las nubes, quedan.
import sharp from 'sharp';
const [,, ENT, SAL] = process.argv;
const { data, info } = await sharp(ENT).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d > 1e-6) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; } return [h, mx ? d / mx : 0, mx]; };
const rgb = (h, s, v) => { const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c; const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [r + m, g + m, b + m]; };
let n = 0;
for (let i = 0; i < info.width * info.height; i++) { const r = data[i * 4] / 255, g = data[i * 4 + 1] / 255, b = data[i * 4 + 2] / 255, [h, s, v] = hsv(r, g, b);
  // (cuánto es cielo: dentro del tono y con color y luz; en los bordes, a medias, para que no quede filo)
  const wh = Math.min(1, Math.max(0, (h - 186) / 6), Math.max(0, (220 - h) / 6)), ws = Math.min(1, Math.max(0, (s - 0.2) / 0.2)), wv = Math.min(1, Math.max(0, (v - 0.55) / 0.15)), w = wh * ws * wv;
  if (w <= 0) continue;
  const [r2, g2, b2] = rgb(128 + (h - 207) * 0.2, Math.min(1, s * 0.24), Math.min(1, v * 0.9));   // (verde muy suave y claro, de fondo: «que se note bien toda la ilustración, no que el protagonismo se lo lleve el verde»)
  data[i * 4] = (r + (r2 - r) * w) * 255; data[i * 4 + 1] = (g + (g2 - g) * w) * 255; data[i * 4 + 2] = (b + (b2 - b) * w) * 255; n++; }
await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toFile(SAL);
console.log(SAL, n, 'píxeles de cielo a verde');
