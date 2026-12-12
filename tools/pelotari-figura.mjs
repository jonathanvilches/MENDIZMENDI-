// LA FIGURA DE LA CARTA de un pelotari nuevo, a partir de la imagen generada sobre verde croma.
//   node tools/pelotari-figura.mjs entrada.png src/assets/pelotaris-nuevos/figura-pelotari-<modelo>.webp
//   node tools/pelotari-figura.mjs entrada.png src/assets/pelotaris-nuevos/figura-pelotari-<modelo>-rojo.webp --rojo
// La imagen se pide a Higgsfield (gpt_image_2_6, 2:3, 1k, calidad alta: 1,25 créditos) con dos referencias: la figura de otro
// pelotari nuevo sobre fondo liso (misma postura, brazos cruzados, y misma camiseta) y la lámina del pelotari (su cabeza), y fondo
// «flat solid chroma-key green (#00B140)». Aquí se recorta el verde, se le quita el reflejo verde al borde y se deja como las demás:
// webp de 512×768 con transparencia. Con --rojo, la camiseta azul pasa a colorada (el mismo dibujo; así no hace falta generar otra).
// Se registra en FIGURAS de src/pelota/estiloPelotari.js. Y al final, el encuadre, para que su cara mida y caiga donde la de todas
// (13 dic 2026): /usr/local/bin/python3.13 tools/encuadra-figuras.py <la figura azul> <la roja>.
import sharp from 'sharp';
const [, , ent, sal, ...resto] = process.argv, ROJO = resto.includes('--rojo');
if (!ent || !sal) { console.error('uso: node tools/pelotari-figura.mjs entrada.png salida.webp [--rojo]'); process.exit(1); }
const { data, info } = await sharp(ent).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), W = info.width, H = info.height, n = W * H;
const hsv = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let h = 0;
  if (d) { if (M === r) h = ((g - b) / d) % 6; else if (M === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, M ? d / M : 0, M]; };
const rgb = (h, s, v) => { const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c; let r, g, b;
  if (h < 60) [r, g, b] = [c, x, 0]; else if (h < 120) [r, g, b] = [x, c, 0]; else if (h < 180) [r, g, b] = [0, c, x]; else if (h < 240) [r, g, b] = [0, x, c]; else if (h < 300) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255]; };
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// 1. la camiseta, de azul a colorada: se cambia el tono y se guardan la luz y el dibujo (solo lo que es «azul de camiseta»)
if (ROJO) for (let i = 0; i < n; i++) { const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], [h, s, v] = hsv(r, g, b);
  const w = sm(0.22, 0.5, s) * sm(185, 197, h) * (1 - sm(232, 246, h)); if (w <= 0) continue; const [R, G, B] = rgb(357, Math.min(1, s * 0.97), v * 0.94);
  data[i * 4] = Math.round(r + (R - r) * w); data[i * 4 + 1] = Math.round(g + (G - g) * w); data[i * 4 + 2] = Math.round(b + (B - b) * w); }
// 2. fuera el verde: la transparencia sale de cuánto verde le sobra al píxel, y al borde se le quita el reflejo verde
const a = new Float32Array(n);
// (YA RECORTADA: a veces Higgsfield devuelve el fondo transparente en vez de verde —la de Mikel, 12 dic 2026—, con motas sueltas alrededor.
// Entonces vale su propia transparencia, y de lo opaco solo se queda la figura —el pedazo grande—: sin esto, recortando un verde que no
// hay, salía con un halo)
let transp = 0; for (let i = 0; i < n; i++) if (data[i * 4 + 3] < 16) transp++;
if (transp > n * 0.15) { const lab = new Int32Array(n).fill(-1), tam = []; 
  for (let i0 = 0; i0 < n; i0++) { if (lab[i0] >= 0 || data[i0 * 4 + 3] < 128) continue; const k = tam.length, pila = [i0]; lab[i0] = k; let c = 0;
    while (pila.length) { const i = pila.pop(), x = i % W, y = (i / W) | 0; c++; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (lab[j] < 0 && data[j * 4 + 3] >= 128) { lab[j] = k; pila.push(j); } } } tam.push(c); }
  const mayor = Math.max(...tam); let motas = 0;
  for (let i = 0; i < n; i++) { const k = lab[i]; if (k >= 0 && tam[k] >= mayor * 0.02) a[i] = data[i * 4 + 3] / 255; else { if (k >= 0) motas++; a[i] = 0; } }
  // (el borde, que no venía en ninguna mancha —medio transparente—: el de la figura, sí; el de las motas, no)
  for (let i = 0; i < n; i++) { if (lab[i] >= 0 || data[i * 4 + 3] < 16) continue; const x = i % W, y = (i / W) | 0; let junto = false; for (let dy = -2; dy <= 2 && !junto; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const k = lab[Y * W + X]; if (k >= 0 && tam[k] >= mayor * 0.02) { junto = true; break; } } if (junto) a[i] = data[i * 4 + 3] / 255; }
  console.log(`ya venía recortada: se usa su transparencia (${motas} píxeles de motas sueltas, fuera)`);
} else
for (let i = 0; i < n; i++) { const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], verde = g - Math.max(r, b);
  a[i] = 1 - Math.min(1, Math.max(0, (verde - 18) / 52)); if (verde > 0) data[i * 4 + 1] = Math.max(r, b) + Math.min(verde, 6) * a[i]; }
// 3. medio píxel de borde menos, para que no quede halo
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let m = 1; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = Math.min(W - 1, Math.max(0, x + dx)), Y = Math.min(H - 1, Math.max(0, y + dy)); m = Math.min(m, a[Y * W + X]); }
  data[(y * W + x) * 4 + 3] = Math.round(255 * (0.5 * m + 0.5 * a[y * W + x])); }
await sharp(data, { raw: { width: W, height: H, channels: 4 } }).resize(512, 768, { fit: 'cover', position: 'top' }).webp({ quality: 90, alphaQuality: 95 }).toFile(sal);
console.log('hecho', sal);
