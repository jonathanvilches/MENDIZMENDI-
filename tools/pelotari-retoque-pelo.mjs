// MECHONES DE OTRO COLOR EN LA CABEZA DE UN PELOTARI DE MESHY (12 dic 2026). A Garazi, Meshy le pintó de verde oliva el rizo suelto de
// la frente y las puntas de los mechones de los lados (el pelo es castaño): de lejos no se ve, pero en el primer plano del saque sí.
// Aquí se repintan del color del pelo, conservando su luz y su sombra, SOLO los puntos de la textura que pisa la cabeza (lo que mueve
// el hueso Head) y que tienen ese tono raro; ni la piel ni los ojos ni el resto del cuerpo se tocan.
//
//   node tools/pelotari-retoque-pelo.mjs entrada.glb salida.glb <tono mínimo> <tono máximo> [saturación mínima=0.3]
//   (tonos en grados: el castaño y la piel andan por 20°; el oliva de Garazi, entre 30° y 75°)
//
// MOTAS DE COLOR PIEL EN LAS PUNTAS DEL PELO. A Iñigo le salieron de color carne tres puntas del pelo de pincho. Con
// --piel-sobre=0.70 se repinta de pelo lo que tenga color de piel POR ENCIMA de esa altura de la cabeza (0 = barbilla, 1 = coronilla):
// hay que poner una altura por encima de donde nace el pelo, que el guion enseña con --alturas (reparto de la piel por alturas).
//
//   node tools/pelotari-retoque-pelo.mjs entrada.glb salida.glb --piel-sobre=0.70
//   node tools/pelotari-retoque-pelo.mjs entrada.glb - --alturas          (solo mira, no escribe)
//
// Lo llama tools/pelotari-de-plantilla.sh antes de montar la cabeza para los nombres apuntados en RETOQUE_PELO de ese guion.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
const arg = process.argv.slice(2), op = Object.fromEntries(arg.filter(a => a.startsWith('--')).map(a => { const [k, v] = a.slice(2).split('='); return [k, v ?? '1']; }));
const [ent, sal, t0s, t1s, s0s] = arg.filter(a => !a.startsWith('--'));
const SOBRE = op['piel-sobre'] ? +op['piel-sobre'] : null;
if (!ent || !sal || (!t0s && SOBRE == null && !op.alturas)) { console.log('uso: node tools/pelotari-retoque-pelo.mjs entrada.glb salida.glb [<tono mín> <tono máx> [sat mín]] [--piel-sobre=<altura>] [--alturas]'); process.exit(1); }
const T0 = t0s ? +t0s : 999, T1 = t1s ? +t1s : -1, S0 = +(s0s || 0.3);
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(ent), root = doc.getRoot();
// la malla del cuerpo (la de más puntos) y su piel
let prim = null, nodo = null;
for (const n of root.listNodes()) { const m = n.getMesh(); if (!m || !n.getSkin()) continue; for (const p of m.listPrimitives()) if (!prim || p.getAttribute('POSITION').getCount() > prim.getAttribute('POSITION').getCount()) { prim = p; nodo = n; } }
if (!prim) { console.log('sin malla con huesos'); process.exit(1); }
const huesos = nodo.getSkin().listJoints().map(j => j.getName());
const deCabeza = new Set(huesos.map((n, i) => /(^|:)(Head|head_end|headfront|HeadTop_End|.*Eye.*)$/i.test(n) ? i : -1).filter(i => i >= 0));
const J = prim.getAttribute('JOINTS_0'), Wt = prim.getAttribute('WEIGHTS_0'), UV = prim.getAttribute('TEXCOORD_0'), PO = prim.getAttribute('POSITION'), I = prim.getIndices();
const nv = J.getCount(), esCab = new Uint8Array(nv), j4 = [0, 0, 0, 0], w4 = [0, 0, 0, 0];
const pos = [0, 0, 0]; let yBajo = 1e9, yAlto = -1e9;   // (la altura de la cabeza, de la barbilla a la coronilla)
for (let v = 0; v < nv; v++) { J.getElement(v, j4); Wt.getElement(v, w4); let w = 0; for (let k = 0; k < 4; k++) if (deCabeza.has(j4[k])) w += w4[k]; esCab[v] = w > 0.5 ? 1 : 0;
  if (esCab[v]) { PO.getElement(v, pos); yBajo = Math.min(yBajo, pos[1]); yAlto = Math.max(yAlto, pos[1]); } }
// la textura de color
const tex = prim.getMaterial().getBaseColorTexture();
const { data, info } = await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, mask = new Uint8Array(W * H), alt = new Float32Array(W * H);
// los triángulos de la cabeza, pintados en una máscara del tamaño de la textura
const uv = [0, 0], P = [[0, 0], [0, 0], [0, 0]]; let ntri = 0, ya = 0;
for (let t = 0; t < I.getCount(); t += 3) {
  const a = I.getScalar(t), b = I.getScalar(t + 1), c = I.getScalar(t + 2); if (!(esCab[a] && esCab[b] && esCab[c])) continue; ntri++;
  ya = 0; [a, b, c].forEach((v, k) => { UV.getElement(v, uv); P[k][0] = (uv[0] - Math.floor(uv[0])) * W; P[k][1] = (uv[1] - Math.floor(uv[1])) * H; PO.getElement(v, pos); ya += pos[1] / 3; });
  ya = (ya - yBajo) / (yAlto - yBajo);
  const x0 = Math.max(0, Math.floor(Math.min(P[0][0], P[1][0], P[2][0])) - 1), x1 = Math.min(W - 1, Math.ceil(Math.max(P[0][0], P[1][0], P[2][0])) + 1);
  const y0 = Math.max(0, Math.floor(Math.min(P[0][1], P[1][1], P[2][1])) - 1), y1 = Math.min(H - 1, Math.ceil(Math.max(P[0][1], P[1][1], P[2][1])) + 1);
  if (x1 - x0 > W / 2 || y1 - y0 > H / 2) continue;   // (un triángulo partido por el borde de la textura)
  const d = (P[1][1] - P[2][1]) * (P[0][0] - P[2][0]) + (P[2][0] - P[1][0]) * (P[0][1] - P[2][1]); if (Math.abs(d) < 1e-9) continue;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const l0 = ((P[1][1] - P[2][1]) * (x + 0.5 - P[2][0]) + (P[2][0] - P[1][0]) * (y + 0.5 - P[2][1])) / d, l1 = ((P[2][1] - P[0][1]) * (x + 0.5 - P[2][0]) + (P[0][0] - P[2][0]) * (y + 0.5 - P[2][1])) / d, l2 = 1 - l0 - l1;
    if (l0 >= -0.6 && l1 >= -0.6 && l2 >= -0.6) { mask[y * W + x] = 1; alt[y * W + x] = ya; }   // (con un poco de margen: el borde del triángulo también se ve)
  }
}
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, mx ? d / mx : 0, mx / 255]; };
const rgb = (h, s, v) => { const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c; const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [(r + m) * 255, (g + m) * 255, (b + m) * 255]; };
// el pelo de referencia (lo oscuro y saturado de la cabeza, del tono de la piel o por debajo del raro) y los puntos raros
const pelo = { h: [], s: [], v: [] }, raros = [], esPiel = (i) => { const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2]; return r > 140 && r > g && g > b && (r - b) / r > 0.12; };
if (op.alturas) { const n = new Array(20).fill(0), np = new Array(20).fill(0); for (let i = 0; i < W * H; i++) { if (!mask[i]) continue; const k = Math.min(19, Math.max(0, (alt[i] * 20) | 0)); n[k]++; if (esPiel(i)) np[k]++; }
  console.log('altura  piel      todo   (donde la piel cae a casi nada, ahí nace el pelo)'); for (let k = 0; k < 20; k++) console.log((k / 20).toFixed(2), String(np[k]).padStart(8), String(n[k]).padStart(9), (100 * np[k] / Math.max(1, n[k])).toFixed(1) + ' %'); process.exit(0); }
for (let i = 0; i < W * H; i++) { if (!mask[i]) continue; const [h, s, v] = hsv(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]);
  if (h >= T0 && h <= T1 && s >= S0 && v > 0.25 && v < 0.95) raros.push(i);
  else if (SOBRE != null && alt[i] >= SOBRE && esPiel(i)) raros.push(i);
  else if (v < 0.5 && v > 0.12 && s > 0.45 && h < Math.min(T0, 40) && (i % 7) === 0) { pelo.h.push(h); pelo.s.push(s); pelo.v.push(v); } }
const med = (a) => { a.sort((x, y) => x - y); return a[a.length >> 1]; };
if (!pelo.h.length) { console.log('no encuentro el pelo de referencia'); process.exit(1); }
const ph = med(pelo.h), ps = med(pelo.s), pv = med(pelo.v), rv = raros.length ? med(raros.map(i => Math.max(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]) / 255)) : 1;
// (un poco más claro que el pelo medio, como el brillo de un mechón suelto, y con la luz y la sombra que traía)
const k = pv * 1.25 / rv;
for (const i of raros) { const v = Math.max(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]) / 255; const [r, g, b] = rgb(ph, ps, Math.min(0.75, v * k)); data[i * 3] = r; data[i * 3 + 1] = g; data[i * 3 + 2] = b; }
let ncab = 0; for (let i = 0; i < W * H; i++) ncab += mask[i];
console.log(`cabeza: ${ntri} triángulos, ${ncab} puntos de textura; pelo ${ph.toFixed(0)}° s ${ps.toFixed(2)} v ${pv.toFixed(2)}; repintados ${raros.length} puntos (${(100 * raros.length / ncab).toFixed(2)} % de la cabeza)`);
tex.setImage(new Uint8Array(await sharp(data, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 95, chromaSubsampling: '4:4:4' }).toBuffer())).setMimeType('image/jpeg');
await io.write(sal, doc);
console.log('hecho', sal);
