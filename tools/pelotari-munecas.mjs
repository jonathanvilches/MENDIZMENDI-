// LAS MUÑEQUERAS DE CADA FIGURA, EN UNA MÁSCARA (27 dic 2026, «Crea tu pelotari»). Para que la pantalla «Tu pelotari» enseñe las muñequeras del color
// elegido sobre la figura de siempre: de cada figura azul de src/assets/pelotaris-nuevos saca dónde están sus muñequeras —lo blanco de los antebrazos— y lo
// guarda en src/assets/pelotaris-nuevos/munecas/<nombre>.webp (blanco, con la transparencia de la máscara). La pantalla pone encima un color que multiplica.
// Cómo las encuentra: lo blanco (poca saturación, claro) entre el 40 % y el 62 % del alto —por debajo empieza el pantalón—; fuera lo fino (los filos blancos
// de la franja del pecho, de 3 px), y se queda con las dos manchas mayores.
// Uso: node tools/pelotari-munecas.mjs      VER=carpeta: además, una lámina de comprobación · OUT=carpeta: dónde dejarlas (si no, en su sitio)
import sharp from 'sharp'; import { readdirSync, mkdirSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'), DIR = join(R, 'src/assets/pelotaris-nuevos'), OUT = process.env.OUT || join(DIR, 'munecas'); mkdirSync(OUT, { recursive: true });
const VER = process.env.VER; if (VER) mkdirSync(VER, { recursive: true });
const figs = readdirSync(DIR).filter(f => /^figura-pelotari-[a-z0-9]+\.webp$/.test(f)).sort(); const lamina = [];
for (const f of figs) {
  const { data, info } = await sharp(join(DIR, f)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), W = info.width, H = info.height, N = W * H;
  let m = new Uint8Array(N);
  for (let y = Math.round(H * 0.40); y < Math.round(H * 0.62); y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (a > 200 && mx > 175 && (mx - mn) / mx < 0.13) m[y * W + x] = 1; }
  const pasa = (src, radio, erosiona) => { const o = new Uint8Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = erosiona ? 1 : 0;
    for (let dy = -radio; dy <= radio && (erosiona ? v : !v); dy++) for (let dx = -radio; dx <= radio; dx++) { const X = x + dx, Y = y + dy, s = X >= 0 && Y >= 0 && X < W && Y < H ? src[Y * W + X] : 0; if (erosiona ? !s : s) { v = erosiona ? 0 : 1; break; } }
    o[y * W + x] = v; } return o; };
  m = pasa(pasa(m, 3, true), 3, false);   // (fuera lo fino)
  // (las manchas, de mayor a menor)
  const et = new Int32Array(N), areas = []; let n = 0;
  for (let p = 0; p < N; p++) if (m[p] && !et[p]) { n++; let a = 0; const pila = [p]; et[p] = n; while (pila.length) { const q = pila.pop(); a++; const x = q % W, y = (q - x) / W;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const k = Y * W + X; if (m[k] && !et[k]) { et[k] = n; pila.push(k); } } } areas.push([n, a]); }
  areas.sort((a, b) => b[1] - a[1]); const vale = new Set(areas.filter(a => a[1] >= 250).slice(0, 2).map(a => a[0]));
  const out = Buffer.alloc(N * 4); let cuenta = 0; for (let p = 0; p < N; p++) { const on = m[p] && vale.has(et[p]); out[p * 4] = out[p * 4 + 1] = out[p * 4 + 2] = 255; out[p * 4 + 3] = on ? 255 : 0; if (on) cuenta++; }
  const k = f.replace('figura-pelotari-', '').replace('.webp', '');
  const mask = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).blur(0.8).webp({ quality: 80, alphaQuality: 90 }).toBuffer(); await sharp(mask).toFile(join(OUT, k + '.webp'));
  console.log(k.padEnd(9), 'manchas', areas.slice(0, 4).map(a => a[1]).join(','), '· píxeles', cuenta, '·', mask.length, 'bytes');
  if (VER) { const rojo = await sharp({ create: { width: W, height: H, channels: 4, background: '#e0282e' } }).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
    const junta = await sharp(join(DIR, f)).composite([{ input: rojo, blend: 'multiply' }]).png().toBuffer();
    lamina.push(await sharp(junta).extract({ left: Math.round(W * 0.15), top: Math.round(H * 0.3), width: Math.round(W * 0.7), height: Math.round(H * 0.4) }).resize(200).png().toBuffer()); }
}
if (VER && lamina.length) { const C = 6, alto = (await sharp(lamina[0]).metadata()).height, F = Math.ceil(lamina.length / C);
  await sharp({ create: { width: C * 200, height: F * alto, channels: 4, background: '#241046' } }).composite(lamina.map((b, i) => ({ input: b, left: (i % C) * 200, top: Math.floor(i / C) * alto }))).png().toFile(join(VER, 'munecas.png')); console.log('lámina en', join(VER, 'munecas.png')); }
