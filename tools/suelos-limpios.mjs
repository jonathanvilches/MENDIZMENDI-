// EL SUELO DE ALREDEDOR, SIN RESTOS DE LA FOTO AÉREA (el autor, 29 dic 2026, con una foto de la plaza de Leitza: «Corrige todas las cosas
// residuales del IGN»). El suelo que rodea a los frontones de pueblo lo pinta tools/entorno-real.mjs leyendo la ortofoto, y lo mal leído
// se quedaba pintado: la piedra quemada por el sol y los toldos, de rastrojo; un coche a la sombra, de agua; y las sombras y los tejados
// del día de la foto, en cuadros oscuros sobre la calle. Sin navegador. Mira en cada suelo:
//  S1 ninguna mancha de campo, de tierra o de agua suelta en mitad de la calle
//  S2 la calle, de un tono: sin cuadros
// Uso: node tools/suelos-limpios.mjs [carpeta]   · acaba con mal []
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const DIR = process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/assets/frontones/entorno'), LADO = [84, 300], mal = [];
const CALLE = 0, VERDE = 1, CAMPO = 2, AGUA = 3;
// (rb: lo rojo que es la calle de ese pueblo frente a lo azul, su mediana; lo que tira más a tierra que ella no es calle, por claro que sea)
const clase = (r, g, b, rb = 0) => { if (b > r * 1.12) return AGUA; if (g > r * 1.08 && g > b * 1.2) return VERDE; return (rb ? r / Math.max(1, b) > rb * 1.07 : r > b * 1.2) ? CAMPO : CALLE; };
for (const f of fs.readdirSync(DIR).filter(f => /-[01]\.webp$/.test(f)).sort()) {
  const { data: d, info } = await sharp(path.join(DIR, f)).removeAlpha().raw().toBuffer({ resolveWithObject: true }), px = info.width, m2 = (LADO[+f.at(-6)] / px) ** 2, cls = new Uint8Array(px * px);
  const RB = []; for (let k = 0; k < px * px; k += 7) if (clase(d[k * 3], d[k * 3 + 1], d[k * 3 + 2]) === CALLE) RB.push(d[k * 3] / Math.max(1, d[k * 3 + 2])); RB.sort((a, b) => a - b); const rb = RB[RB.length >> 1];
  for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { let r = 0, g = 0, b = 0; for (let y = Math.max(0, j - 2); y <= Math.min(px - 1, j + 2); y++) for (let x = Math.max(0, i - 2); x <= Math.min(px - 1, i + 2); x++) { const q = (y * px + x) * 3; r += d[q]; g += d[q + 1]; b += d[q + 2]; } cls[j * px + i] = clase(r, g, b, rb); }
  // --- S1: las piezas de campo o de agua y lo que tienen alrededor
  const visto = new Uint8Array(px * px), pila = new Int32Array(px * px); let sueltas = 0, metros = 0;
  for (let k0 = 0; k0 < px * px; k0++) { const c = cls[k0]; if (visto[k0] || c < CAMPO) continue; let top = 0, n = 0, borde = 0, calle = 0; pila[top++] = k0; visto[k0] = 1;
    while (top) { const k = pila[--top], i = k % px; n++; for (const q of [i > 0 ? k - 1 : -1, i < px - 1 ? k + 1 : -1, k - px, k + px]) { if (q < 0 || q >= px * px) continue; if (cls[q] !== c) { borde++; if (cls[q] === CALLE) calle++; } else if (!visto[q]) { visto[q] = 1; pila[top++] = q; } } }
    const a = n * m2; if (a > 6 && a < 600 && calle / Math.max(1, borde) > 0.75) { sueltas++; metros += a; } }
  // --- S2: lo que cambia el tono de la calle de un sitio a otro (medias de 2 m, lejos de los bordes)
  const paso = Math.max(4, Math.round(2 / Math.sqrt(m2))), L = [];
  for (let j = 0; j + paso <= px; j += paso) for (let i = 0; i + paso <= px; i += paso) { let s = 0, ok = true; for (let y = j; y < j + paso && ok; y++) for (let x = i; x < i + paso; x++) { const k = y * px + x; if (cls[k] !== CALLE) { ok = false; break; } s += d[k * 3] + d[k * 3 + 1] + d[k * 3 + 2]; } if (ok) L.push(s / (paso * paso * 3)); }
  const media = L.reduce((a, b) => a + b, 0) / Math.max(1, L.length); L.sort((a, b) => a - b); const abre = L.length > 50 ? (L[Math.floor(L.length * 0.98)] - L[Math.floor(L.length * 0.02)]) / media * 100 : 0;
  console.log(f.padEnd(22), 'manchas sueltas', String(sueltas).padStart(3), `(${Math.round(metros)} m²)`.padEnd(10), 'la calle, de un sitio a otro', abre.toFixed(1) + ' %');
  if (sueltas) mal.push(`${f}: S1 ${sueltas} manchas de campo o de agua en mitad de la calle (${Math.round(metros)} m²)`);
  if (abre > 13) mal.push(`${f}: S2 la calle cambia de tono un ${abre.toFixed(1)} % (cuadros de la foto)`);
}
console.log('mal', JSON.stringify(mal, null, 1)); process.exitCode = mal.length ? 1 : 0;
