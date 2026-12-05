// Las figuras de las leyendas para el juego: de la generada (688×1024, fondo transparente) a 512×768 en azul y su copia
// en colorado (la camiseta azul pasada al rojo de las figuras del juego, píxel a píxel por su tono; la piel y lo demás, igual).
// Uso: node tools/leyendas-figuras.mjs <carpeta de las generadas> <carpeta del juego> id1 id2 …
import sharp from 'sharp';
import { mkdirSync } from 'fs';
const [,, IN, OUT, ...IDS] = process.argv;
for (const c of ['azul', 'rojo']) mkdirSync(`${OUT}/${c}`, { recursive: true });
const W = 512, H = 768;
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2; let h = 0, s = 0;
  if (M !== m) { const d = M - m; s = l > 0.5 ? d / (2 - M - m) : d / (M + m); h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; };
const rgb = (h, s, l) => { const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [f(0) * 255, f(8) * 255, f(4) * 255]; };
for (const id of IDS) {
  // (encajada en 512×768 por su alto, centrada, con el mismo aire arriba que las del juego)
  const base = await sharp(`${IN}/${id}.png`).resize(W, H, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data, info } = base;
  await sharp(data, { raw: info }).webp({ quality: 86, alphaQuality: 90 }).toFile(`${OUT}/azul/${id}.webp`);
  const roja = Buffer.from(data); let n = 0;
  for (let i = 0; i < roja.length; i += 4) {
    if (roja[i + 3] < 8) continue;
    const [h, s, l] = hsl(roja[i], roja[i + 1], roja[i + 2]);
    if (h > 195 && h < 250 && s > 0.35 && l > 0.12) {   // (la camiseta: azul intenso; el borde, mezclado según lo azul que sea)
      const t = Math.min(1, (s - 0.35) / 0.25), [r, g, b] = rgb((h + 146) % 360, Math.min(1, s * 0.98), Math.min(0.92, l * 1.04));
      roja[i] = roja[i] * (1 - t) + r * t; roja[i + 1] = roja[i + 1] * (1 - t) + g * t; roja[i + 2] = roja[i + 2] * (1 - t) + b * t; n++;
    }
  }
  await sharp(roja, { raw: info }).webp({ quality: 86, alphaQuality: 90 }).toFile(`${OUT}/rojo/${id}.webp`);
  console.log(id, info.width + 'x' + info.height, 'píxeles de camiseta', n);
}
