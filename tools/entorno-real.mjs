// EL ENTORNO REAL DE CADA FRONTÓN (el autor, 30 nov 2026: «lo que tienes que hacer es ver en la vida real cómo están
// ubicados esos frontones que tienen alrededor e intentar replicarlo… lo que más me interesa es que las ubicaciones de los
// frontones tengan el entorno que tienen en la realidad»).
// De cada frontón se apunta en tools/entorno-real.json dónde está de verdad (E, N: el centro de su frontis en UTM 30N
// ETRS89) y hacia dónde va su cancha (az: el rumbo, en grados desde el norte, del frontis hacia el rebote). Con eso, esta
// herramienta baja del Instituto Geográfico Nacional (servicios abiertos, CC BY 4.0 scne.es):
//  · el mapa base (IGN-Base), del que saca la planta de cada edificio de alrededor, en metros de cancha;
//  · la ortofoto (PNOA máxima actualidad), de la que saca el suelo de verdad —calles, plazas, huertas, campos— recolocado
//    en los ejes de la cancha (tres tamaños: cerca, medio y lejos), el color de cada tejado y dónde hay arbolado.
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

async function hazlo(id) {
  const F = CONF[id]; if (!F) throw new Error('no está en entorno-real.json: ' + id);
  const { E, N, az } = F, a = az * Math.PI / 180, de = Math.sin(a), dn = Math.cos(a), xe = -dn, xn = de;   // (ẑ = (de, dn); x̂ = (−dn, de))
  const aUTM = (x, z) => [E + x * xe + z * de, N + x * xn + z * dn], aCancha = (e, n) => [(e - E) * xe + (n - N) * xn, (e - E) * de + (n - N) * dn];
  const [CE, CN] = aUTM(CX, CZ);
  console.log(`${id}: frontis en ${E.toFixed(1)}, ${N.toFixed(1)}; rumbo ${az}°`);
  // --- lo que se baja: el mapa base (±190 m, 0,2 m/punto) y la ortofoto (±235 m a 0,2 y ±700 m a 0,7)
  const MB = 190, PB = 1900, fB = path.join(DESC, `${id}-base.png`), MO = 235, PO = 2350, fO = path.join(DESC, `${id}-orto.jpg`), ML = 700, PL = 2000, fL = path.join(DESC, `${id}-lejos.jpg`);
  wms('base', CE, CN, MB, PB, fB); wms('orto', CE, CN, MO, PO, fO); wms('orto', CE, CN, ML, PL, fL);
  const B = await crudo(fB), O = await crudo(fO), L = await crudo(fL);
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
  // (las que pisan la cancha del juego —que es más larga que muchas de verdad— o el pasillo de la cámara, fuera)
  const ZONA = { x0: -7.2, x1: 13.2, z0: -1.8, z1: 51 }, pisa = (c) => { for (const [s, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [-0.5, 0], [0.5, 0]]) { const x = c.x + c.ux * c.hl * s - c.uz * c.hw * v, z = c.z + c.uz * c.hl * s + c.ux * c.hw * v; if (x > ZONA.x0 && x < ZONA.x1 && z > ZONA.z0 && z < ZONA.z1) return true; } return Math.abs(c.x - 3) < 10.2 + c.hw && Math.abs(c.z - 24.6) < 26.4 + c.hw && c.hl > 12; };
  const quedan = []; for (const c of casas) (pisa(c) ? quitadas : quedan).push(c);
  // --- EL ARBOLADO: en la ortofoto, lo verde oscuro; un árbol cada 6 m o más donde la mancha es de copa (no de hierba)
  const esArbol = (e, n) => { const t = [0, 0, 0]; muestra(O, MO, e, n, t, 0); const [r, g, b] = t, luz = (r + g + b) / 3; return g > r * 1.03 && g > b * 1.1 && luz < 108 && luz > 18; };
  const enCasa = (x, z, m = 1.2) => casas.some(c => Math.abs((x - c.x) * c.ux + (z - c.z) * c.uz) < c.hl + m && Math.abs(-(x - c.x) * c.uz + (z - c.z) * c.ux) < c.hw + m);
  const arboles = [], rnd = (() => { let s = 1234567 + id.length * 7919; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })(), cand = [];
  for (let z = CZ - 200; z <= CZ + 200; z += 2.5) for (let x = CX - 200; x <= CX + 200; x += 2.5) { const xx = x + (rnd() - 0.5) * 2, zz = z + (rnd() - 0.5) * 2; let n = 0, tot = 0;
    for (let dz = -2; dz <= 2; dz += 1) for (let dx = -2; dx <= 2; dx += 1) { const [e, nn] = aUTM(xx + dx, zz + dz); tot++; if (esArbol(e, nn)) n++; }
    if (n / tot >= 0.72) { let r = 2; for (; r < 9; r += 1) { let k = 0; for (let q = 0; q < 8; q++) { const [e, nn] = aUTM(xx + Math.cos(q * 0.785) * r, zz + Math.sin(q * 0.785) * r); if (esArbol(e, nn)) k++; } if (k < 6) break; } cand.push([xx, zz, r, rnd()]); } }
  cand.sort((p, q) => (Math.hypot(p[0] - CX, p[1] - CZ) + p[3] * 40) - (Math.hypot(q[0] - CX, q[1] - CZ) + q[3] * 40));
  for (const [x, z, r] of cand) { if (arboles.length >= 150) break; if (x > ZONA.x0 - 2 && x < ZONA.x1 + 2 && z > ZONA.z0 - 3 && z < ZONA.z1 + 3) continue; if (enCasa(x, z)) continue;
    const sep = 4.6 + Math.min(4, Math.hypot(x - CX, z - CZ) / 40); if (arboles.some(q => Math.hypot(q[0] - x, q[1] - z) < sep)) continue;
    arboles.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, Math.round(Math.min(12.5, 4.6 + r * 0.95 + rnd() * 1.2) * 10) / 10]); }
  // --- EL SUELO: la ortofoto en los ejes de la cancha, tres tamaños; debajo de las casas quitadas, el suelo de al lado
  const suelo = [0, 0, 0]; { const t = [0, 0, 0]; let n = 0; for (let k = 0; k < 400; k++) { const an = rnd() * 6.283, rr = 24 + rnd() * 14, x = CX + Math.cos(an) * rr * 0.7, z = CZ + Math.sin(an) * rr * 1.2; if (enCasa(x, z, 2)) continue; const [e, nn] = aUTM(x, z); if (esArbol(e, nn)) continue; muestra(O, MO, e, nn, t, 0); if ((t[0] + t[1] + t[2]) / 3 < 70) continue; suelo[0] += t[0]; suelo[1] += t[1]; suelo[2] += t[2]; n++; } for (let c = 0; c < 3; c++) suelo[c] = Math.round(suelo[c] / Math.max(1, n)); }
  const pesos = [], borde = [0, 0, 0];
  for (let nv = 0; nv < NIVELES.length; nv++) { const [R, px] = NIVELES[nv], buf = Buffer.alloc(px * px * 3), I = nv === 2 ? L : O, M = nv === 2 ? ML : MO;
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const x = CX - R + (i + 0.5) / px * 2 * R, z = CZ + R - (j + 0.5) / px * 2 * R, [e, n] = aUTM(x, z), k = (j * px + i) * 3; muestra(I, M, e, n, buf, k);
      if (nv < 2) for (const c of casas) { const du = Math.abs((x - c.x) * c.ux + (z - c.z) * c.uz) - c.hl, dv = Math.abs(-(x - c.x) * c.uz + (z - c.z) * c.ux) - c.hw, d = Math.max(du, dv); if (d < 1.6) { const m = d < 0.6 ? 1 : 1 - (d - 0.6) / 1.0, g = 0.94 + 0.12 * ((Math.sin(x * 3.1 + z * 1.7) + Math.sin(x * 0.9 - z * 2.3)) * 0.25 + 0.5); for (let q = 0; q < 3; q++) buf[k + q] = buf[k + q] * (1 - m) + suelo[q] * g * m; } } }
    // (un punto de pintura: la mediana quita el grano de la foto y la deja más de dibujo, como lo demás del juego)
    if (nv === 2) { const bc = [0, 0, 0]; let nb = 0; for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { if (i > 3 && j > 3 && i < px - 4 && j < px - 4) continue; const k = (j * px + i) * 3; bc[0] += buf[k]; bc[1] += buf[k + 1]; bc[2] += buf[k + 2]; nb++; }
      for (let c = 0; c < 3; c++) borde[c] = Math.round(bc[c] / nb);
      for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const r = Math.max(Math.abs(i - px / 2), Math.abs(j - px / 2)) / (px / 2), m = Math.max(0, Math.min(1, (r - 0.72) / 0.26)), k = (j * px + i) * 3; for (let c = 0; c < 3; c++) buf[k + c] = buf[k + c] * (1 - m) + borde[c] * m; } }
    const out = path.join(SAL_A, `${id}-${nv}.webp`); await sharp(buf, { raw: { width: px, height: px, channels: 3 } }).blur(nv === 2 ? 0.8 : 0.55).linear(0.86, 18).modulate({ saturation: 1.1, brightness: 1.02 }).webp({ quality: nv === 0 ? 80 : 74, effort: 5 }).toFile(out); pesos.push(Math.round(fs.statSync(out).size / 1024)); }
  // --- lo que se guarda: cada casa por su fachada (el lado largo que mira a la cancha), su fondo y su tejado
  const hex = (c) => '#' + c.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
  const lista = quedan.filter(c => Math.hypot(c.x - CX, c.z - CZ) < 175).map(c => { let Dx = -c.uz, Dz = c.ux; if ((c.x - CX) * Dx + (c.z - CZ) * Dz < 0) { Dx = -Dx; Dz = -Dz; }   // (D: hacia atrás, alejándose de la cancha)
    const ux = -Dz, uz = Dx, a = [c.x - Dx * c.hw - ux * c.hl, c.z - Dz * c.hw - uz * c.hl], b = [c.x - Dx * c.hw + ux * c.hl, c.z - Dz * c.hw + uz * c.hl], r1 = (v) => Math.round(v * 10) / 10;
    return [r1(a[0]), r1(a[1]), r1(b[0]), r1(b[1]), r1(c.hw * 2), Math.round(c.area), hex(c.teja)]; }).sort((p, q) => Math.hypot((p[0] + p[2]) / 2 - CX, (p[1] + p[3]) / 2 - CZ) - Math.hypot((q[0] + q[2]) / 2 - CX, (q[1] + q[3]) / 2 - CZ));
  const datos = { id, utm: [Math.round(E * 10) / 10, Math.round(N * 10) / 10], rumbo: az, suelo: hex(suelo), borde: hex(borde), niveles: NIVELES.map(q => q[0]), casas: lista, arboles, fuente: 'IGN-Base y PNOA máxima actualidad, © Instituto Geográfico Nacional de España, CC BY 4.0 (scne.es)' };
  fs.writeFileSync(path.join(SAL_D, `${id}.json`), JSON.stringify(datos).replace(/\],\[/g, '],\n[') + '\n');
  console.log(`  ${lista.length} casas (${quitadas.length} quitadas por pisar la cancha), ${arboles.length} árboles, suelo ${hex(suelo)}, texturas ${pesos.join(' + ')} KB`);
}

const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CONF).filter(k => CONF[k].E);
for (const id of ids) { try { await hazlo(id); } catch (e) { console.error(id, 'FALLO', e.message); } }
