// Las fotos de campeón de «El Frontis» (src/ui/portadaDiario.js): de los dibujos rojos de 2048 a las dos webp del juego.
// La azul sale de la roja: solo la camiseta (las manchas grandes de rojo pleno), con el azul de las figuras del juego
// (la tela, tono 204°; la franja y los ribetes, que son de un rojo menos vivo, 224°); la cara, las manos y la copa no se tocan.
// uso: node tools/campeones-fotos.mjs <carpeta con solo-<quién>.png y par-<quién>.png> <salida> [lado] [calidad]
import sharp from 'sharp'; import { readdirSync, mkdirSync, existsSync } from 'node:fs';
const [, , IN, OUT, LADO = '1400', Q = '82'] = process.argv; const L = +LADO;
const rojoDe = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx !== r || mx < 40) return 0; const s = (mx - mn) / mx; if (s < .5) return 0;
  const h = Math.abs(((g - b) / (mx - mn)) * 60); return Math.min(1, (s - .5) / .16) * Math.max(0, Math.min(1, (17 - h) / 6)); };
const paso = (x, a, b) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
async function una(f) {
  const quien = f.replace(/\.png$/, ''), limpio = `${IN}/${quien}-l.png`;   // («-l»: la repasada a mano)
  const { data: d, info } = await sharp(existsSync(limpio) ? limpio : `${IN}/${f}`).resize(L, L).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H, peso = new Float32Array(N), marca = new Int32Array(N), pila = new Int32Array(N), area = [0], alto = [H], bajo = [0];
  for (let i = 0; i < N; i++) if (d[i * 4 + 3] > 8) peso[i] = rojoDe(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
  // las manchas seguidas de rojo: solo valen las grandes (la tela), no los labios, la lengua ni los reflejos de la copa
  let n = 0;
  for (let i = 0; i < N; i++) {
    if (marca[i] || peso[i] < .5) continue; n++; let p = 0, c = 0, y1 = 0; const y0 = (i / W) | 0; pila[p++] = i; marca[i] = n;
    while (p) { const k = pila[--p], x = k % W; c++; y1 = Math.max(y1, (k / W) | 0); for (const q of [x ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W]) if (q >= 0 && q < N && !marca[q] && peso[q] >= .5) { marca[q] = n; pila[p++] = q; } }
    area[n] = c; alto[n] = y0; bajo[n] = y1;
  }
  // (y nada que acabe por encima de los hombros: la boca abierta también es una mancha roja grande)
  const hombros = Math.min(...alto.filter((_, k) => area[k] > N * .015)), bien = area.map((c, k) => c > N * .0012 && bajo[k] > hombros + H * .04);
  const tela = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (marca[i] && bien[marca[i]]) { const x = i % W, y = (i / W) | 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const X = x + a, Y = y + b; if (X >= 0 && X < W && Y >= 0 && Y < H) tela[Y * W + X] = 1; } }
  const az = Buffer.from(d);
  for (let i = 0; i < N; i++) {
    if (!tela[i] || d[i * 4 + 3] < 8) continue;
    const k = i * 4, r = d[k] / 255, g = d[k + 1] / 255, b = d[k + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0;
    // (el filo de la tela con lo blanco: a medias, según lo rojo que sea)
    const w = mx === r ? Math.max(peso[i], Math.abs(g - b) < .1 ? Math.min(1, s / .5) : 0) : 0; if (!w) continue;
    const viva = 1 - (1 - paso(s, .82, .92)) * (1 - paso(mx, .7, .82)), tono = 224 - 20 * viva;   // (la franja: menos viva y más oscura)
    const V = Math.min(1, mx * (1.18 - .1 * viva)), c = V * s, x = c * (1 - Math.abs((tono / 60) % 2 - 1)), m = V - c, R = [m, x + m, c + m], o = [r, g, b];
    for (let j = 0; j < 3; j++) az[k + j] = Math.round((o[j] * (1 - w) + R[j] * w) * 255);
  }
  for (const [col, b] of [['rojo', d], ['azul', az]]) { mkdirSync(`${OUT}/${col}`, { recursive: true }); await sharp(b, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: +Q, alphaQuality: 90, effort: 5 }).toFile(`${OUT}/${col}/${quien}.webp`); }
}
const fs = readdirSync(IN).filter((f) => /^(solo|par)-[a-z]+\d*\.png$/.test(f)); let i = 0;
await Promise.all([0, 1].map(async () => { while (i < fs.length) await una(fs[i++]); })); console.log(fs.length, 'fotos en dos colores');
