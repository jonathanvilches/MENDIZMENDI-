// EL ENTORNO REAL DE CADA FRONTÓN (el autor, 30 nov 2026: «lo que tienes que hacer es ver en la vida real cómo están
// ubicados esos frontones que tienen alrededor e intentar replicarlo… lo que más me interesa es que las ubicaciones de los
// frontones tengan el entorno que tienen en la realidad»).
// De cada frontón se apunta en tools/entorno-real.json dónde está de verdad (E, N: el centro de su frontis en UTM 30N
// ETRS89) y hacia dónde va su cancha (az: el rumbo, en grados desde el norte, del frontis hacia el rebote). Con eso, esta
// herramienta baja del Instituto Geográfico Nacional (servicios abiertos, CC BY 4.0 scne.es):
//  · el mapa base (IGN-Base), del que saca la planta de cada edificio de alrededor, en metros de cancha;
//  · la ortofoto (PNOA máxima actualidad), de la que saca qué hay en cada sitio —calles, plazas, prados, huertas, campos,
//    arbolado— en los ejes de la cancha, el color de cada tejado y dónde hay árboles. El suelo se PINTA con eso (tres
//    tamaños: cerca, medio y lejos), con los colores y la manera del juego: la foto no se ve.
// Deja src/data/entorno/<id>.json (casas y árboles) y src/assets/frontones/entorno/<id>-{0,1,2}.webp (el suelo).
// Uso: node tools/entorno-real.mjs izco [otro…]   (sin nombres, todos los del .json). Las descargas, a DESCARGAS (fuera).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '..');
const CONF = JSON.parse(fs.readFileSync(path.join(AQUI, 'entorno-real.json'), 'utf8'));
const DESC = process.env.DESCARGAS || '/tmp/entorno-real'; fs.mkdirSync(DESC, { recursive: true });
const SAL_D = path.join(RAIZ, 'src/data/entorno'), SAL_A = path.join(RAIZ, 'src/assets/frontones/entorno'); fs.mkdirSync(SAL_D, { recursive: true }); fs.mkdirSync(SAL_A, { recursive: true });
const CX = 2, CZ = 17;   // (el centro de la cancha, en sus metros: a su alrededor va todo)
// (los tres suelos: medio lado en metros y puntos de lado)
const NIVELES = [[42, 640], [150, 1024], [480, 512]];

function wms(capa, E, N, medio, px, out) {
  if (fs.existsSync(out) && fs.statSync(out).size > 2000) return;
  const base = capa === 'orto' ? 'https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&FORMAT=image/jpeg'
    : 'https://www.ign.es/wms-inspire/ign-base?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=IGNBaseTodo&STYLES=&FORMAT=image/png';
  const url = `${base}&CRS=EPSG:25830&BBOX=${(E - medio).toFixed(2)},${(N - medio).toFixed(2)},${(E + medio).toFixed(2)},${(N + medio).toFixed(2)}&WIDTH=${px}&HEIGHT=${px}`;
  for (let i = 0; i < 4; i++) { try { const r = execFileSync('curl', ['-sS', '-m', '120', '-A', 'mapa-frontones/1.0', '-o', out, '-w', '%{http_code} %{content_type}', url], { encoding: 'utf8' }); if (/^200 image/.test(r)) return; console.warn('  WMS', capa, r); } catch (e) { console.warn('  WMS', capa, String(e.message).slice(0, 120)); } execFileSync('sleep', [String(3 + i * 4)]); }
  throw new Error('no se pudo bajar ' + capa);
}
const crudo = async (f) => { const { data, info } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { d: data, w: info.width, h: info.height }; };

/** El rectángulo girado más pequeño que abarca unos puntos [[x, y]…]: { cx, cy, ux, uy (su lado largo), hl, hw, area } */
function rectMin(P, paso = 1) {
  let best = null;
  for (let a = 0; a < 90; a += paso) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) { const u = P[i][0] * c + P[i][1] * s, v = -P[i][0] * s + P[i][1] * c; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; }
    const A = (u1 - u0 + 1) * (v1 - v0 + 1); if (!best || A < best.area) best = { area: A, c, s, u0, u1, v0, v1 }; }
  const { c, s, u0, u1, v0, v1 } = best, um = (u0 + u1) / 2, vm = (v0 + v1) / 2, lu = (u1 - u0 + 1) / 2, lv = (v1 - v0 + 1) / 2;
  return lu >= lv ? { cx: um * c - vm * s, cy: um * s + vm * c, ux: c, uy: s, hl: lu, hw: lv, area: best.area } : { cx: um * c - vm * s, cy: um * s + vm * c, ux: -s, uy: c, hl: lv, hw: lu, area: best.area };
}
/** Una planta (sus puntos) en uno o varios rectángulos: si no lo llena (una L, una U), se parte por donde mejor queda */
function enRectangulos(P, nivel = 0) {
  const R = rectMin(P, nivel ? 3 : 1), lleno = P.length / R.area; R.n = P.length; R.lleno = lleno;
  if (lleno >= 0.8 || nivel >= 2 || P.length < 400) return [R];
  let mejor = null;
  for (const eje of [0, 1]) { const ax = eje ? -R.uy : R.ux, ay = eje ? R.ux : R.uy, med = eje ? R.hw : R.hl, c0 = R.cx * ax + R.cy * ay;
    for (let t = -0.6; t <= 0.61; t += 0.1) { const corte = c0 + t * med, A = [], B = []; for (const q of P) (q[0] * ax + q[1] * ay < corte ? A : B).push(q);
      if (A.length < 120 || B.length < 120) continue; const ra = rectMin(A, 5), rb = rectMin(B, 5), tot = ra.area + rb.area; if (!mejor || tot < mejor.tot) mejor = { tot, A, B }; } }
  if (!mejor || mejor.tot > R.area * 0.9) return [R];
  return [...enRectangulos(mejor.A, nivel + 1), ...enRectangulos(mejor.B, nivel + 1)];
}

// --- EL SUELO PINTADO: lo que hay en cada punto de la ortofoto y cómo se pinta
// (col: el color del juego —los de lugar.js: la hierba, el arbolado de los montes, el cereal y el labrado de las parcelas,
// el hormigón y el asfalto de los suelos—; ver: el color del mapa de clases, para mirarlo con CLASES_PNG=carpeta)
const CLASES = [
  { k: 'calle', col: [138, 135, 127], ver: [128, 128, 128] },
  { k: 'hierba', col: [108, 152, 66], ver: [90, 170, 60] },
  { k: 'arbolado', col: [60, 100, 50], ver: [20, 90, 30] },
  { k: 'seco', col: [196, 178, 108], ver: [220, 200, 100] },
  { k: 'tierra', col: [146, 114, 80], ver: [150, 100, 60] },
  { k: 'agua', col: [86, 124, 140], ver: [40, 100, 200] },
  { k: 'yermo', col: [172, 164, 134], ver: [190, 170, 140] },   // (monte seco, matorral, eriales: fuera del pueblo, lo apagado que no es calle)
  { k: 'sombra', col: [0, 0, 0], ver: [0, 0, 0] },   // (no se pinta: se rellena con lo de alrededor)
];
const SOMBRA = 7;
/** Qué es un color de la ortofoto (r, g, b de 0 a 255): el índice de CLASES */
// (rug: lo rugoso que es alrededor —la desviación de la luz a un metro—: las copas de los árboles lo son, el césped no;
// null, sin medir. El verde de más, exg, delata los prados de un verde apagado, que si no parecían calle)
function tipoDe(r, g, b, rug = null, urbano = true) {
  const luz = (r + g + b) / 3, mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0, exg = (2 * g - r - b) / (r + g + b + 1);
  if (luz < 58) return g > r * 1.06 && g >= b * 0.96 && luz > 30 ? (rug != null && rug < 7 ? 1 : 2) : SOMBRA;
  // (el verde oscuro azulado de los pinos y del bosque en sombra también es arbolado: en Igal se tomaba por sombra)
  if (luz < 100 && g > r * 1.03 && g >= b * 0.96) return rug != null && rug < 6 ? 1 : 2;
  if ((g > r * 1.02 && g > b * 1.06) || (g > r && exg >= 0.035)) return luz < 98 && (rug == null || rug >= 9) ? 2 : 1;
  if (b > r * 1.06 && b >= g * 0.98) return !urbano && luz > 100 && b > r * 1.18 && b > g * 1.04 ? 5 : luz < 90 ? SOMBRA : 0;   // (azulado: oscuro, sombra; claro y muy azul, agua: el río)
  // (lo gris y apagado es calle solo en el pueblo —el casco urbano, las calles y las carreteras del mapa del IGN—; fuera, es
  // monte seco: antes, en Igal, todo el matorral de alrededor salía pintado de calle)
  // (y si es liso, un campo —rastrojo, labrado—; rugoso, con matas, el yermo. De lejos, sin medirlo, por lo claro)
  if (!urbano) { if (sat < 0.16) return (rug != null ? rug < 7 : luz > 150) ? (luz > 125 ? 3 : 4) : 6; if (r > g && g > b * 1.08) return luz > 128 ? 3 : 4; return 6; }
  if (sat < 0.12) return 0;
  if (r > g && g > b * 1.08) return luz > 128 ? 3 : 4;
  return 0;
}
/** Cada punto, lo que más hay en su ventana (2·rad+1)² (quita el grano: un coche, un banco, un tejadillo) */
function moda(cls, px, rad) {
  const src = cls.slice(), cnt = new Int32Array(CLASES.length);
  for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { cnt.fill(0);
    for (let jj = Math.max(0, j - rad); jj <= Math.min(px - 1, j + rad); jj++) for (let ii = Math.max(0, i - rad); ii <= Math.min(px - 1, i + rad); ii++) cnt[src[jj * px + ii]]++;
    let best = src[j * px + i], bn = cnt[best]; for (let c = 0; c < SOMBRA; c++) if (cnt[c] > bn) { bn = cnt[c]; best = c; } cls[j * px + i] = best; }
}
/** Las manchas de cada clase (4 vecinos): las que no llegan a su tamaño mínimo (en puntos), a rellenar */
function manchas(cls, px, alHacer) {
  const visto = new Uint8Array(px * px), pila = new Int32Array(px * px), P = [];
  for (let k0 = 0; k0 < px * px; k0++) { if (visto[k0]) continue; const c = cls[k0]; let n = 0, top = 0; pila[top++] = k0; visto[k0] = 1; P.length = 0;
    while (top) { const k = pila[--top], i = k % px, j = (k - i) / px; P.push(k); n++;
      if (i > 0 && !visto[k - 1] && cls[k - 1] === c) { visto[k - 1] = 1; pila[top++] = k - 1; } if (i < px - 1 && !visto[k + 1] && cls[k + 1] === c) { visto[k + 1] = 1; pila[top++] = k + 1; }
      if (j > 0 && !visto[k - px] && cls[k - px] === c) { visto[k - px] = 1; pila[top++] = k - px; } if (j < px - 1 && !visto[k + px] && cls[k + px] === c) { visto[k + px] = 1; pila[top++] = k + px; } }
    alHacer(c, P); }
}
/** Rellena las sombras (y lo que se ha quitado) con la clase más cercana: crece desde los bordes, como una mancha de tinta */
function rellena(cls, px) {
  const cola = new Int32Array(px * px); let a = 0, b = 0;
  for (let k = 0; k < px * px; k++) { if (cls[k] === SOMBRA) continue; const i = k % px; if ((i > 0 && cls[k - 1] === SOMBRA) || (i < px - 1 && cls[k + 1] === SOMBRA) || (k >= px && cls[k - px] === SOMBRA) || (k < px * px - px && cls[k + px] === SOMBRA)) cola[b++] = k; }
  while (a < b) { const k = cola[a++], i = k % px, c = cls[k];
    for (const q of [i > 0 ? k - 1 : -1, i < px - 1 ? k + 1 : -1, k - px, k + px]) if (q >= 0 && q < px * px && cls[q] === SOMBRA) { cls[q] = c; cola[b++] = q; } }
  if (b === 0 && cls.every(c => c === SOMBRA)) cls.fill(0);
}
/** La distancia de cada punto, en puntos, al más cercano de los que no están en m (Uint8Array). Lo de fuera de la foto no cuenta */
function distancia(m, px) {
  const G = 1e12, g = new Float64Array(px * px), f = new Float64Array(px), v = new Int32Array(px), z = new Float64Array(px + 1);
  const linea = (lee, pon) => { for (let q = 0; q < px; q++) f[q] = lee(q); let k = 0; v[0] = 0; z[0] = -G; z[1] = G;
    for (let q = 1; q < px; q++) { let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); } k++; v[k] = q; z[k] = s; z[k + 1] = G; }
    k = 0; for (let q = 0; q < px; q++) { while (z[k + 1] < q) k++; pon(q, (q - v[k]) ** 2 + f[v[k]]); } };
  for (let k = 0; k < px * px; k++) g[k] = m[k] ? 1e9 : 0;
  for (let i = 0; i < px; i++) linea(q => g[q * px + i], (q, d) => { g[q * px + i] = d; });
  for (let j = 0; j < px; j++) linea(q => g[j * px + q], (q, d) => { g[j * px + q] = d; });
  for (let k = 0; k < px * px; k++) g[k] = Math.sqrt(g[k]);
  return g;
}
// (LO QUE ES Y LO QUE NO —el autor, 29 dic 2026—: una pieza de suelo cuenta si cabe en ella un círculo de este radio, y se queda con la
// forma que ese círculo recorre por dentro: sin tiras —el canto de un muro, la sombra de un alero— y con los bordes redondos, no de foto.
// Metros de radio, por clase: calle, hierba, arbolado, seco, tierra, agua y yermo; y MIN, los metros cuadrados que tiene que tener)
const ANCHO = [0.6, 0.9, 0.8, 2, 2, 3, 2], MIN = [12, 14, 6, 90, 90, 160, 90];
// (Y UN CAMPO NO ESTÁ EN MITAD DE LA CALLE —el autor, 29 dic 2026: «Corrige todas las cosas residuales del IGN»—: la piedra de la plaza
// quemada por el sol, un toldo o un coche claro se tomaban por rastrojo, y un coche a la sombra, por agua. Lo seco, la tierra, el agua y el
// yermo que tienen calle en más de este tanto de su borde, si no pasan de estos metros cuadrados, son calle)
const CERCO = 0.55, CAMPO = 700;
/** Las piezas que no llegan a su tamaño y los campos rodeados de calle: fuera */
function piezas(cls, px, mpp) {
  for (let v = 0; v < 2; v++) { manchas(cls, px, (c, P) => { if (c < SOMBRA && P.length * mpp * mpp < MIN[c]) for (const k of P) cls[k] = SOMBRA; }); rellena(cls, px);
    manchas(cls, px, (c, P) => { if (c < 3 || c >= SOMBRA || P.length * mpp * mpp > CAMPO) return; let calle = 0, borde = 0;
      for (const k of P) { const i = k % px; for (const q of [i > 0 ? k - 1 : -1, i < px - 1 ? k + 1 : -1, k - px, k + px]) if (q >= 0 && q < px * px && cls[q] !== c) { borde++; if (cls[q] === 0) calle++; } }
      if (borde && calle / borde > CERCO) for (const k of P) cls[k] = 0; }); }
}
/** Deja en cada clase solo sus piezas de verdad, con sus bordes redondos; lo demás, de lo que tenga al lado */
function limpia(cls, px, mpp) {
  const sale = new Uint8Array(px * px).fill(SOMBRA), m = new Uint8Array(px * px);
  for (let c = 0; c < SOMBRA; c++) { const r = ANCHO[c] / mpp; if (r < 1) { for (let k = 0; k < px * px; k++) if (cls[k] === c) sale[k] = c; continue; }
    let hay = 0; for (let k = 0; k < px * px; k++) hay += m[k] = cls[k] === c ? 1 : 0; if (!hay) continue; if (hay === px * px) return;
    const d = distancia(m, px); let dentro = 0; for (let k = 0; k < px * px; k++) { const n = d[k] > r; m[k] = n ? 0 : 1; dentro += n; } if (!dentro) continue;
    const e = distancia(m, px); for (let k = 0; k < px * px; k++) if (e[k] <= r && cls[k] === c) sale[k] = c; }
  cls.set(sale); rellena(cls, px); piezas(cls, px, mpp);
}
/** El mapa de clases de un anillo: buf, la foto (rgb); bajo, lo que es calle sí o sí (las casas y su acera); mpp, metros por punto */
function clasifica(buf, px, bajo, mpp, urb = null) {
  const cls = new Uint8Array(px * px), W = px + 1, s1 = new Float64Array(W * W), s2 = new Float64Array(W * W), rr = Math.round(0.8 / mpp);
  // (lo rugoso: la desviación de la luz en un metro alrededor; de lejos, a casi 2 m el punto, no se mide)
  if (rr >= 1) for (let j = 0; j < px; j++) { let a1 = 0, a2 = 0; for (let i = 0; i < px; i++) { const q = (j * px + i) * 3, l = (buf[q] + buf[q + 1] + buf[q + 2]) / 3; a1 += l; a2 += l * l; s1[(j + 1) * W + i + 1] = s1[j * W + i + 1] + a1; s2[(j + 1) * W + i + 1] = s2[j * W + i + 1] + a2; } }
  const rug = (i, j) => { if (rr < 1) return null; const j0 = Math.max(0, j - rr), j1 = Math.min(px, j + rr + 1), i0 = Math.max(0, i - rr), i1 = Math.min(px, i + rr + 1), n = (j1 - j0) * (i1 - i0), A = s1[j1 * W + i1] - s1[j0 * W + i1] - s1[j1 * W + i0] + s1[j0 * W + i0], B = s2[j1 * W + i1] - s2[j0 * W + i1] - s2[j1 * W + i0] + s2[j0 * W + i0]; return Math.sqrt(Math.max(0, B / n - (A / n) ** 2)); };
  for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { let r = 0, g = 0, b = 0, c = 0;
    for (let jj = Math.max(0, j - 1); jj <= Math.min(px - 1, j + 1); jj++) for (let ii = Math.max(0, i - 1); ii <= Math.min(px - 1, i + 1); ii++) { const q = (jj * px + ii) * 3; r += buf[q]; g += buf[q + 1]; b += buf[q + 2]; c++; }
    const k = j * px + i; cls[k] = bajo[k] ? 0 : tipoDe(r / c, g / c, b / c, rug(i, j), urb ? !!urb[k] : true); }
  rellena(cls, px);
  for (const rad of mpp < 0.2 ? [2, 2] : mpp < 0.5 ? [1, 1, 1] : [1]) moda(cls, px, rad);
  limpia(cls, px, mpp); for (let v = 0; v < 2; v++) moda(cls, px, Math.max(1, Math.min(4, Math.round(0.4 / mpp))));
  for (let k = 0; k < px * px; k++) if (bajo[k]) cls[k] = 0;
  piezas(cls, px, mpp);   // (otra vez: lo que las casas han dejado partido)
  return cls;
}
// (ruido de valor, en metros del mundo: el mismo dibujo en los tres anillos)
const hash2 = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const ruido2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a = hash2(i, j), b = hash2(i + 1, j), c = hash2(i, j + 1), d = hash2(i + 1, j + 1); return ((a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy) * 2 - 1; };
/** Pinta un anillo: cada clase de su color, con el claro y el oscuro de la foto muy suavizados (que cada finca y cada
 *  calle tengan su tono, sin sombras ni coches), su grano, los surcos de los campos a lo largo de cada finca y la linde
 *  entre una cosa y otra. Devuelve los puntos rgb (Buffer) */
function pintaSuelo(buf, cls, bajo, px, R, COL, cx, cz, lejos) {
  const n = px * px, mpp = 2 * R / px, out = Buffer.alloc(n * 3), fac = new Float32Array(n).fill(1);
  // (el tono de cada finca y de cada prado: la luz de la foto, media de su clase a unos metros alrededor, frente a la media de toda la
  // clase. Tres medias seguidas, que una sola deja cuadros. LA CALLE NO: su claro y su oscuro son las sombras y los tejados del día de la
  // foto, y salían cuadros oscuros en el suelo de la plaza; la suya, un poco de ruido a lo grande, más abajo)
  const rad = Math.max(1, Math.round((lejos ? 5 : 3) / mpp)), media3 = (A) => { const T = new Float64Array(n), S = new Float64Array(px + 1);
    for (let v = 0; v < 3; v++) { for (const [paso, salto] of [[1, px], [px, 1]]) { for (let l = 0; l < px; l++) { const b = l * salto; for (let q = 0; q < px; q++) S[q + 1] = S[q] + A[b + q * paso]; for (let q = 0; q < px; q++) { const q0 = Math.max(0, q - rad), q1 = Math.min(px, q + rad + 1); T[b + q * paso] = (S[q1] - S[q0]) / (2 * rad + 1); } } A.set(T); } } return A; };
  for (let c = 1; c < SOMBRA; c++) { let tot = 0, nt = 0; const L = new Float64Array(n), M = new Float64Array(n);
    for (let k = 0; k < n; k++) if (cls[k] === c && !bajo[k]) { const l = (buf[k * 3] + buf[k * 3 + 1] + buf[k * 3 + 2]) / 3; L[k] = l; M[k] = 1; tot += l; nt++; }
    if (!nt) continue; const media = tot / nt; media3(L); media3(M);
    for (let k = 0; k < n; k++) if (cls[k] === c && M[k] > 1e-3) fac[k] = Math.max(0.9, Math.min(1.1, 1 + (L[k] / M[k] / media - 1) * 0.35)); }
  // (los surcos: en cada finca de cereal o de labrado, a lo largo de su lado largo)
  const ang = new Float32Array(n).fill(NaN);
  manchas(cls, px, (c, P) => { if ((c !== 3 && c !== 4) || P.length * mpp * mpp < 150) return; let sx = 0, sz = 0; for (const k of P) { sx += k % px; sz += (k - k % px) / px; } sx /= P.length; sz /= P.length;
    let a = 0, b = 0, d = 0; for (const k of P) { const u = k % px - sx, v = (k - k % px) / px - sz; a += u * u; b += u * v; d += v * v; } const th = 0.5 * Math.atan2(2 * b, a - d); for (const k of P) ang[k] = -th; });
  const lin = Math.max(1, Math.round(0.14 / mpp));
  for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const k = j * px + i, c = cls[k], x = cx - R + (i + 0.5) * mpp, z = cz + R - (j + 0.5) * mpp; let f = fac[k];
    const g1 = c === 2 ? 1.7 : 3.6, a1 = c === 2 ? 0.16 : c === 0 ? 0.035 : 0.07, a2 = lejos ? 0.02 : c === 0 ? 0.03 : 0.05;
    f *= 1 + ruido2(x / g1, z / g1) * a1 + ruido2(x / 0.45 + 31, z / 0.45) * a2;
    if (c === 0) f *= 1 + ruido2((x * 0.8 + z * 0.6) / 13 + 5, (z * 0.8 - x * 0.6) / 13) * 0.045;   // (la calle, su claro y su oscuro a lo grande)
    if (c === 6) { const u = x + ruido2(x / 2.3, z / 2.3 + 9) * 1.4, w = z + ruido2(x / 2.3 + 17, z / 2.3) * 1.4, m = ruido2((u * 0.8 + w * 0.6) / 1.3 + 7, (w * 0.8 - u * 0.6) / 1.3 - 3), t = Math.max(0, Math.min(1, (m - 0.25) / 0.4)); f *= 1 - 0.17 * t * t * (3 - 2 * t); }   // (el yermo, con sus matas: redondas y sin canto)
    if (!Number.isNaN(ang[k]) && !lejos) { const u = -x * Math.sin(ang[k]) + z * Math.cos(ang[k]); f *= 1 - (0.5 + 0.5 * Math.sin(u * 2.856)) * (c === 4 ? 0.1 : 0.055); }
    // (la linde: donde cambia lo que hay, una raya algo más oscura, como las de las parcelas)
    if ((i >= lin && cls[k - lin] !== c) || (i < px - lin && cls[k + lin] !== c) || (j >= lin && cls[k - lin * px] !== c) || (j < px - lin && cls[k + lin * px] !== c)) f *= lejos ? 0.94 : 0.9;
    const col = COL[c]; for (let q = 0; q < 3; q++) out[k * 3 + q] = Math.max(0, Math.min(255, Math.round(col[q] * f))); }
  return out;
}

async function hazlo(id) {
  const F = CONF[id]; if (!F) throw new Error('no está en entorno-real.json: ' + id);
  const { E, N, az } = F, a = az * Math.PI / 180, de = Math.sin(a), dn = Math.cos(a), xe = -dn, xn = de;   // (ẑ = (de, dn); x̂ = (−dn, de))
  const aUTM = (x, z) => [E + x * xe + z * de, N + x * xn + z * dn], aCancha = (e, n) => [(e - E) * xe + (n - N) * xn, (e - E) * de + (n - N) * dn];
  const [CE, CN] = aUTM(CX, CZ);
  console.log(`${id}: frontis en ${E.toFixed(1)}, ${N.toFixed(1)}; rumbo ${az}°`);
  // --- lo que se baja: el mapa base (±190 m, 0,2 m/punto) y la ortofoto (±235 m a 0,2 y ±700 m a 0,7)
  const MB = 190, PB = 1900, fB = path.join(DESC, `${id}-base.png`), MO = 235, PO = 2350, fO = path.join(DESC, `${id}-orto.jpg`), ML = 700, PL = 2000, fL = path.join(DESC, `${id}-lejos.jpg`);
  // (y el mapa base de lejos, ±700 m a 1 m el punto: dónde acaba el pueblo y por dónde van las carreteras, para el suelo)
  const MBL = 700, PBL = 1400, fBL = path.join(DESC, `${id}-base-lejos.png`);
  wms('base', CE, CN, MB, PB, fB); wms('orto', CE, CN, MO, PO, fO); wms('orto', CE, CN, ML, PL, fL); wms('base', CE, CN, MBL, PBL, fBL);
  const B = await crudo(fB), O = await crudo(fO), L = await crudo(fL), BL = await crudo(fBL);
  // (¿es del pueblo? En el mapa base del IGN todo lo que no es el crema del campo: el casco urbano en gris, las calles en
  // blanco, las carreteras en naranja, las casas y las instalaciones. Se mira el punto y cuatro a metro y medio)
  const crema = (I, k) => I.d[k] >= 249 && I.d[k + 1] >= 249 && I.d[k + 2] >= 233 && I.d[k + 2] <= 246;
  const delPueblo1 = (e, n) => { const near = Math.abs(e - CE) < MB - 2 && Math.abs(n - CN) < MB - 2, I = near ? B : BL, M = near ? MB : MBL, P = near ? PB : PBL;
    const i = Math.round((e - CE) / (2 * M) * P + P / 2 - 0.5), j = Math.round((CN - n) / (2 * M) * P + P / 2 - 0.5); if (i < 0 || j < 0 || i >= P || j >= P) return false; return !crema(I, (j * P + i) * 3); };
  const delPueblo = (e, n) => delPueblo1(e, n) || delPueblo1(e + 1.5, n) || delPueblo1(e - 1.5, n) || delPueblo1(e, n + 1.5) || delPueblo1(e, n - 1.5);
  const mapaB = (i, j) => [CE + (i + 0.5 - PB / 2) * (2 * MB / PB), CN - (j + 0.5 - PB / 2) * (2 * MB / PB)];
  // (un punto de la ortofoto en UTM, con mezcla de los cuatro de alrededor)
  const muestra = (I, M, e, n, out, k) => { const fx = (e - CE) / (2 * M) * I.w + I.w / 2 - 0.5, fy = (CN - n) / (2 * M) * I.h + I.h / 2 - 0.5, x0 = Math.max(0, Math.min(I.w - 2, Math.floor(fx))), y0 = Math.max(0, Math.min(I.h - 2, Math.floor(fy))), tx = Math.max(0, Math.min(1, fx - x0)), ty = Math.max(0, Math.min(1, fy - y0)), p = (y0 * I.w + x0) * 3, q = p + I.w * 3;
    for (let c = 0; c < 3; c++) out[k + c] = (I.d[p + c] * (1 - tx) + I.d[p + 3 + c] * tx) * (1 - ty) + (I.d[q + c] * (1 - tx) + I.d[q + 3 + c] * tx) * ty; };
  // --- LAS CASAS: los puntos de relleno de edificio del mapa base, por manchas
  const esCasa = (p) => Math.abs(B.d[p] - 253) <= 3 && Math.abs(B.d[p + 1] - 236) <= 6 && Math.abs(B.d[p + 2] - 215) <= 8;
  const visto = new Uint8Array(B.w * B.h), casas = [], quitadas = [], mpp = 2 * MB / PB;
  for (let j0 = 0; j0 < B.h; j0++) for (let i0 = 0; i0 < B.w; i0++) { const k0 = j0 * B.w + i0; if (visto[k0] || !esCasa(k0 * 3)) continue;
    const pila = [k0], P = []; visto[k0] = 1;
    while (pila.length) { const k = pila.pop(), i = k % B.w, j = (k - i) / B.w; P.push([i, j]);
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= B.w || jj >= B.h) continue; const kk = jj * B.w + ii; if (!visto[kk] && esCasa(kk * 3)) { visto[kk] = 1; pila.push(kk); } } }
    if (P.length * mpp * mpp < 9) continue;   // (menos de 9 m²: un número de portal, una mota)
    if (P.some(([i, j]) => i < 2 || j < 2 || i > B.w - 3 || j > B.h - 3)) continue;   // (cortada por el borde de lo bajado)
    for (const R of enRectangulos(P)) { const [ce, cn] = mapaB(R.cx, R.cy), [x, z] = aCancha(ce, cn);
      // (el lado largo, en los ejes de la cancha: en el mapa, (ux, −uy) es (este, norte))
      const le = R.ux, ln = -R.uy; let ux = le * xe + ln * xn, uz = le * de + ln * dn; const hl = R.hl * mpp + 0.15, hw = R.hw * mpp + 0.15, area = R.n * mpp * mpp;
      // (el color del tejado: la media de la ortofoto dentro de la planta, sin el borde)
      const col = [0, 0, 0], t = [0, 0, 0]; let nn = 0; for (let s = -0.6; s <= 0.61; s += 0.3) for (let v = -0.6; v <= 0.61; v += 0.3) { const [e2, n2] = aUTM(x + ux * hl * s - uz * hw * v, z + uz * hl * s + ux * hw * v); muestra(O, MO, e2, n2, t, 0); col[0] += t[0]; col[1] += t[1]; col[2] += t[2]; nn++; }
      casas.push({ x, z, ux, uz, hl, hw, area, lleno: R.lleno, teja: col.map(v => Math.round(v / nn)) }); } }
  // (LAS QUE PISAN LA CANCHA DEL JUEGO —más larga que muchas de verdad— o el pasillo de la cámara, RECORTADAS hasta su borde, por el lado que menos pierde; y fuera si no queda casa.
  // 2 ene 2027; el autor: «los exteriores que sean iguales a la realidad». Se quitaban enteras, y eran las que más se reconocen: la fila de Genevilla o la casona de Irurita, pegadas a la cancha)
  const ZONA = { x0: -7.2, x1: 13.2, z0: -1.8, z1: 51 }, MX = (ZONA.x0 + ZONA.x1) / 2, MZ = (ZONA.z0 + ZONA.z1) / 2, LX = (ZONA.x1 - ZONA.x0) / 2, LZ = (ZONA.z1 - ZONA.z0) / 2;
  const pisa = (c) => { const dx = MX - c.x, dz = MZ - c.z, u = Math.abs(c.ux), v = Math.abs(c.uz); return Math.abs(dx) < LX + c.hl * u + c.hw * v && Math.abs(dz) < LZ + c.hl * v + c.hw * u && Math.abs(dx * c.ux + dz * c.uz) < c.hl + LX * u + LZ * v && Math.abs(dz * c.ux - dx * c.uz) < c.hw + LX * v + LZ * u; };
  const recorta = (c) => { if (!pisa(c)) return c; let m = null;
    for (const lado of ['hl', 'hw']) for (const s of [1, -1]) { const ax = lado === 'hl' ? c.ux : -c.uz, az = lado === 'hl' ? c.uz : c.ux, con = (t) => ({ ...c, [lado]: c[lado] - t / 2, x: c.x - ax * s * t / 2, z: c.z - az * s * t / 2 });
      let a = 0, b = 2 * c[lado]; for (let n = 0; n < 20; n++) { const t = (a + b) / 2; if (pisa(con(t))) a = t; else b = t; } const q = con(b); if (2 * q[lado] > 3.6 && q.hl * q.hw > 7 && (!m || q.hl * q.hw > m.hl * m.hw)) m = q; }
    if (!m) return null; m.area = c.area * (m.hl * m.hw) / (c.hl * c.hw); return m.hl >= m.hw ? m : { ...m, hl: m.hw, hw: m.hl, ux: -m.uz, uz: m.ux }; };
  const quedan = []; let recortadas = 0; for (const c of casas) { const q = recorta(c); if (!q) quitadas.push(c); else { if (q !== c) recortadas++; quedan.push(q); } }
  // --- EL ARBOLADO: en la ortofoto, lo verde oscuro; un árbol cada 6 m o más donde la mancha es de copa (no de hierba)
  const esArbol = (e, n) => { const t = [0, 0, 0]; muestra(O, MO, e, n, t, 0); const [r, g, b] = t, luz = (r + g + b) / 3; return g > r * 1.03 && g >= b * 0.97 && luz < 108 && luz > 18; };   // (también el verde azulado de los pinos)
  const enCasa = (x, z, m = 1.2) => casas.some(c => Math.abs((x - c.x) * c.ux + (z - c.z) * c.uz) < c.hl + m && Math.abs(-(x - c.x) * c.uz + (z - c.z) * c.ux) < c.hw + m);
  const arboles = [], rnd = (() => { let s = 1234567 + id.length * 7919; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })(), cand = [];
  for (let z = CZ - 200; z <= CZ + 200; z += 2.5) for (let x = CX - 200; x <= CX + 200; x += 2.5) { const xx = x + (rnd() - 0.5) * 2, zz = z + (rnd() - 0.5) * 2; let n = 0, tot = 0;
    for (let dz = -2; dz <= 2; dz += 1) for (let dx = -2; dx <= 2; dx += 1) { const [e, nn] = aUTM(xx + dx, zz + dz); tot++; if (esArbol(e, nn)) n++; }
    if (n / tot >= 0.72) { let r = 2; for (; r < 9; r += 1) { let k = 0; for (let q = 0; q < 8; q++) { const [e, nn] = aUTM(xx + Math.cos(q * 0.785) * r, zz + Math.sin(q * 0.785) * r); if (esArbol(e, nn)) k++; } if (k < 6) break; } cand.push([xx, zz, r, rnd()]); } }
  cand.sort((p, q) => (Math.hypot(p[0] - CX, p[1] - CZ) + p[3] * 40) - (Math.hypot(q[0] - CX, q[1] - CZ) + q[3] * 40));
  for (const [x, z, r] of cand) { if (arboles.length >= 150) break; if (x > ZONA.x0 - 2 && x < ZONA.x1 + 2 && z > ZONA.z0 - 3 && z < ZONA.z1 + 3) continue; if (enCasa(x, z)) continue;
    const sep = 4.6 + Math.min(4, Math.hypot(x - CX, z - CZ) / 40); if (arboles.some(q => Math.hypot(q[0] - x, q[1] - z) < sep)) continue;
    arboles.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, Math.round(Math.min(12.5, 4.6 + r * 0.95 + rnd() * 1.2) * 10) / 10]); }
  // --- EL SUELO, PINTADO (el autor, 30 nov 2026, viendo el vuelo del dron: «el mapa… no está bien integrado con el 3D.
  // Conviven los dos, pero no está bien»). Antes era la ortofoto tal cual: con las sombras de las casas y de los árboles,
  // los coches, las copas aplastadas en el suelo, borrosa de cerca y blanquecina. Ahora de la foto solo se lee QUÉ hay en
  // cada sitio —calle o plaza, hierba, arbolado, campo seco, tierra, agua— y se pinta con los colores y la manera del resto
  // del juego (los mismos que el campo de parcelas de lugar.js): las sombras y los coches se rellenan con lo de alrededor
  // y cada mancha lleva su linde. El sitio es el de verdad; el dibujo, el del juego.
  const anillos = [], cuenta = new Float64Array(CLASES.length * 4);
  for (let nv = 0; nv < NIVELES.length; nv++) { const [R, px] = NIVELES[nv], buf = new Float32Array(px * px * 3), I = nv === 2 ? L : O, M = nv === 2 ? ML : MO, bajo = new Uint8Array(px * px), urb = new Uint8Array(px * px), t3 = [0, 0, 0];
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const x = CX - R + (i + 0.5) / px * 2 * R, z = CZ + R - (j + 0.5) / px * 2 * R, [e, n] = aUTM(x, z), k = j * px + i; muestra(I, M, e, n, t3, 0); buf[k * 3] = t3[0]; buf[k * 3 + 1] = t3[1]; buf[k * 3 + 2] = t3[2]; urb[k] = delPueblo(e, n) ? 1 : 0;
      // (debajo de las casas y a su alrededor —su acera—, calle: las que se levantan la tapan y las quitadas dejan su solar)
      if (nv < 2) for (const c of casas) { if (Math.abs(x - c.x) > c.hl + c.hw + 2 || Math.abs(z - c.z) > c.hl + c.hw + 2) continue; const du = Math.abs((x - c.x) * c.ux + (z - c.z) * c.uz) - c.hl, dv = Math.abs(-(x - c.x) * c.uz + (z - c.z) * c.ux) - c.hw; if (Math.max(du, dv) < 1.2) { bajo[k] = 1; break; } } }
    const cls = clasifica(buf, px, bajo, 2 * R / px, urb);
    // (de cerca, el arbolado sin un árbol de verdad encima —un seto, un arbusto que no se levanta— es hierba: si no, era una
    // mancha oscura en el suelo; de más lejos se queda, que desde el dron se lea el bosque)
    if (nv === 0) for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const k = j * px + i; if (cls[k] !== 2) continue; const x = CX - R + (i + 0.5) / px * 2 * R, z = CZ + R - (j + 0.5) / px * 2 * R;
      if (!arboles.some(([ax, az, al]) => Math.abs(ax - x) < 6 && Math.abs(az - z) < 6 && Math.hypot(ax - x, az - z) < Math.max(2.6, al * 0.42))) cls[k] = 1; }
    for (let k = 0; k < px * px; k++) { const c = cls[k], q = c * 4; cuenta[q] += buf[k * 3]; cuenta[q + 1] += buf[k * 3 + 1]; cuenta[q + 2] += buf[k * 3 + 2]; cuenta[q + 3]++; }
    anillos.push({ R, px, buf, cls, bajo }); }
  // (el color de cada cosa: el del juego, con un tercio del de la foto de este sitio, para que cada pueblo tenga el suyo)
  const COL = CLASES.map((c, i) => { const n = cuenta[i * 4 + 3]; return n < 50 ? c.col : c.col.map((v, q) => v * 0.66 + (cuenta[i * 4 + q] / n) * 0.34); });
  const pesos = [], borde = [0, 0, 0], suelo = [0, 0, 0];
  for (let nv = 0; nv < anillos.length; nv++) { const { R, px, buf, cls, bajo } = anillos[nv], out = pintaSuelo(buf, cls, bajo, px, R, COL, CX, CZ, nv === 2);
    if (nv === 0) { let n = 0; for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const x = CX - R + (i + 0.5) / px * 2 * R, z = CZ + R - (j + 0.5) / px * 2 * R, d = Math.hypot((x - CX) / 0.7, (z - CZ) / 1.2); if (d < 24 || d > 38) continue; const k = (j * px + i) * 3; for (let c = 0; c < 3; c++) suelo[c] += out[k + c]; n++; } for (let c = 0; c < 3; c++) suelo[c] = Math.round(suelo[c] / Math.max(1, n)); }
    if (nv === 2) { const bc = [0, 0, 0]; let nb = 0; for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { if (i > 3 && j > 3 && i < px - 4 && j < px - 4) continue; const k = (j * px + i) * 3; bc[0] += out[k]; bc[1] += out[k + 1]; bc[2] += out[k + 2]; nb++; }
      for (let c = 0; c < 3; c++) borde[c] = Math.round(bc[c] / nb);
      // (lo de lejos se funde con el color del llano, que el borde de la foto no se vea)
      for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const r = Math.max(Math.abs(i - px / 2), Math.abs(j - px / 2)) / (px / 2), m = Math.max(0, Math.min(1, (r - 0.72) / 0.26)), k = (j * px + i) * 3; for (let c = 0; c < 3; c++) out[k + c] = out[k + c] * (1 - m) + borde[c] * m; } }
    const f = path.join(SAL_A, `${id}-${nv}.webp`); await sharp(out, { raw: { width: px, height: px, channels: 3 } }).webp({ quality: nv === 0 ? 82 : 76, effort: 5 }).toFile(f); pesos.push(Math.round(fs.statSync(f).size / 1024));
    if (process.env.CLASES_PNG) { const cb = Buffer.alloc(px * px * 3); for (let k = 0; k < px * px; k++) { const c = CLASES[cls[k]].ver; cb[k * 3] = c[0]; cb[k * 3 + 1] = c[1]; cb[k * 3 + 2] = c[2]; } await sharp(cb, { raw: { width: px, height: px, channels: 3 } }).png().toFile(path.join(process.env.CLASES_PNG, `${id}-${nv}-clases.png`)); } }
  // --- lo que se guarda: cada casa por su fachada (el lado largo que mira a la cancha), su fondo y su tejado
  const hex = (c) => '#' + c.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
  const lista = quedan.filter(c => Math.hypot(c.x - CX, c.z - CZ) < 175).map(c => { let Dx = -c.uz, Dz = c.ux; if ((c.x - CX) * Dx + (c.z - CZ) * Dz < 0) { Dx = -Dx; Dz = -Dz; }   // (D: hacia atrás, alejándose de la cancha)
    const ux = -Dz, uz = Dx, a = [c.x - Dx * c.hw - ux * c.hl, c.z - Dz * c.hw - uz * c.hl], b = [c.x - Dx * c.hw + ux * c.hl, c.z - Dz * c.hw + uz * c.hl], r1 = (v) => Math.round(v * 10) / 10;
    return [r1(a[0]), r1(a[1]), r1(b[0]), r1(b[1]), r1(c.hw * 2), Math.round(c.area), hex(c.teja)]; }).sort((p, q) => Math.hypot((p[0] + p[2]) / 2 - CX, (p[1] + p[3]) / 2 - CZ) - Math.hypot((q[0] + q[2]) / 2 - CX, (q[1] + q[3]) / 2 - CZ));
  const datos = { id, utm: [Math.round(E * 10) / 10, Math.round(N * 10) / 10], rumbo: az, suelo: hex(suelo), borde: hex(borde), niveles: NIVELES.map(q => q[0]), casas: lista, arboles, fuente: 'IGN-Base y PNOA máxima actualidad, © Instituto Geográfico Nacional de España, CC BY 4.0 (scne.es)' };
  fs.writeFileSync(path.join(SAL_D, `${id}.json`), JSON.stringify(datos).replace(/\],\[/g, '],\n[') + '\n');
  console.log(`  ${lista.length} casas (${recortadas} recortadas y ${quitadas.length} quitadas por pisar la cancha), ${arboles.length} árboles, suelo ${hex(suelo)}, texturas ${pesos.join(' + ')} KB`);
}

const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CONF).filter(k => CONF[k].E);
for (const id of ids) { try { await hazlo(id); } catch (e) { console.error(id, 'FALLO', e.message); } }
