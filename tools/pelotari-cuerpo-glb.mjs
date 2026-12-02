// El GLB del juego del PELOTARI NUEVO DE CUERPO PROPIO (investigacion/pelotaris-nuevos/LEEME.md, «Cuerpo nuevo para el
// movimiento»): el cuerpo de MakeHuman con la cabeza y las zapatillas del aprobado, ya con los movimientos del juego pasados
// (tools/blender/pasar-animaciones.py: Walk, Run, Slash, Fist y los golpes reales Real_*). Aquí:
//  - la camiseta lisa aprobada (tools/blender/camiseta-lisa.py) en lugar de la textura del cuerpo que traiga;
//  - movimientos nuevos sacados de los cálculos del hombro (cada hueso, su giro en el mundo en cada fotograma: info.json de
//    la tubería del hombro), como clips normales de three.js: CLIPS="Sprint=ruta/info.json,EstiradaR=ruta/info.json,...".
//    Con «@a-b» se queda solo con esos medios fotogramas (p. ej. el ciclo de una carrera, sin los fotogramas quietos);
//  - la camiseta del otro color (COLOR=rojo pasa el azul a colorado), solo en la textura del cuerpo: la cabeza va aparte;
//  - texturas en webp (PX, 2048 por defecto; 1024 para el móvil) y la malla y los movimientos comprimidos.
// Uso: node tools/pelotari-cuerpo-glb.mjs <cuerpo.glb> <salida.glb>   [TEX=camiseta.png] [CLIPS=...] [COLOR=rojo] [PX=2048]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { textureCompress, prune, dedup, reorder, meshopt } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import { readFileSync, statSync } from 'fs';
const [,, ENT, SAL] = process.argv;
if (!ENT || !SAL) { console.log('Uso: node tools/pelotari-cuerpo-glb.mjs <cuerpo.glb> <salida.glb>'); process.exit(1); }
const COLOR = process.env.COLOR || '', PX = +(process.env.PX || 2048);
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(ENT), R = doc.getRoot(), buf = R.listBuffers()[0];
const nombre = (n) => n.getName().replace('mixamorig:', '');
const P = new Map(); for (const n of R.listNodes()) for (const c of n.listChildren()) P.set(c, n);
const porNombre = new Map(R.listNodes().map(n => [nombre(n), n]));

// ---- la camiseta lisa
const matCuerpo = R.listMaterials().find(m => m.getName() === 'cuerpo');
if (process.env.TEX && matCuerpo) {
  const t = matCuerpo.getBaseColorTexture(); t.setImage(new Uint8Array(readFileSync(process.env.TEX))).setMimeType('image/png');
  console.log('  camiseta lisa:', process.env.TEX.split('/').pop());
}
// ---- la camiseta del otro color (solo la textura del cuerpo; la cabeza y las zapatillas van en la suya)
if (COLOR && matCuerpo) {
  const tex = matCuerpo.getBaseColorTexture();
  const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const destino = COLOR === 'rojo' ? 356 : 226; let n = 0;
  for (let i = 0; i < info.width * info.height; i++) {
    const r = data[i * 4] / 255, g = data[i * 4 + 1] / 255, b = data[i * 4 + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    if (d < 0.18 || mx < 0.12) continue;
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360;
    const s = d / mx, esAzul = h > 205 && h < 255 && s > 0.35, esRojo = (h > 340 || h < 12) && s > 0.5;
    if (!(COLOR === 'rojo' ? esAzul : esRojo)) continue;
    const v = COLOR === 'rojo' ? Math.min(1, mx * 1.08) : mx * 0.9, c = v * s, hh = destino / 60, x = c * (1 - Math.abs(hh % 2 - 1)), m0 = v - c;
    const [r1, g1, b1] = hh < 1 ? [c, x, 0] : hh < 2 ? [x, c, 0] : hh < 3 ? [0, c, x] : hh < 4 ? [0, x, c] : hh < 5 ? [x, 0, c] : [c, 0, x];
    data[i * 4] = (r1 + m0) * 255; data[i * 4 + 1] = (g1 + m0) * 255; data[i * 4 + 2] = (b1 + m0) * 255; n++;
  }
  tex.setImage(new Uint8Array(await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer())).setMimeType('image/png');
  console.log(`  camiseta a ${COLOR}: ${(100 * n / (info.width * info.height)).toFixed(1)} % de la textura`);
}

// ---- cuaterniones [x, y, z, w] de una matriz de giro (columnas: m[0..2], m[4..6], m[8..10]; matriz 4×4 en columnas)
function quatDe(m) {
  const sx = Math.hypot(m[0], m[1], m[2]), sy = Math.hypot(m[4], m[5], m[6]), sz = Math.hypot(m[8], m[9], m[10]);
  const a = m[0] / sx, b = m[4] / sy, c = m[8] / sz, d = m[1] / sx, e = m[5] / sy, f = m[9] / sz, g = m[2] / sx, h = m[6] / sy, i = m[10] / sz, tr = a + e + i;
  let x, y, z, w;
  if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); w = 0.25 / s; x = (h - f) * s; y = (c - g) * s; z = (d - b) * s; }
  else if (a > e && a > i) { const s = 2 * Math.sqrt(1 + a - e - i); w = (h - f) / s; x = 0.25 * s; y = (b + d) / s; z = (c + g) / s; }
  else if (e > i) { const s = 2 * Math.sqrt(1 + e - a - i); w = (c - g) / s; x = (b + d) / s; y = 0.25 * s; z = (f + h) / s; }
  else { const s = 2 * Math.sqrt(1 + i - a - e); w = (d - b) / s; x = (c + g) / s; y = (f + h) / s; z = 0.25 * s; }
  const l = Math.hypot(x, y, z, w); return [x / l, y / l, z / l, w / l];
}
const mulQ = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const invQ = (q) => [-q[0], -q[1], -q[2], q[3]];
// ---- los movimientos nuevos (los giros en el mundo de cada hueso, de la tubería del hombro)
for (const espec of (process.env.CLIPS || '').split(',').filter(Boolean)) {
  const [nom, resto] = espec.split('='), [ruta, rango] = resto.split('@');
  const I = JSON.parse(readFileSync(ruta)); let ks = I.m.map((_, k) => k);
  if (rango) { const [a, b] = rango.split('-').map(Number); ks = ks.filter(k => k >= a && k <= b); }
  ks = ks.filter(k => Number.isInteger(I.fotogramas[k]) || (rango && false));      // (a 30 por segundo)
  const t0 = I.fotogramas[ks[0]], T = ks.map(k => (I.fotogramas[k] - t0) / 30);
  const A = doc.createAnimation(nom), tiempos = doc.createAccessor().setType('SCALAR').setArray(new Float32Array(T)).setBuffer(buf);
  const canal = (n, path, arr, tipo) => { const s = doc.createAnimationSampler().setInterpolation('LINEAR').setInput(tiempos)
      .setOutput(doc.createAccessor().setType(tipo).setArray(new Float32Array(arr)).setBuffer(buf));
    A.addSampler(s); A.addChannel(doc.createAnimationChannel().setTargetNode(n).setTargetPath(path).setSampler(s)); };
  let nh = 0;
  for (const [j, h] of I.hu.entries()) {
    const n = porNombre.get(h); if (!n) continue;
    const p = I.hu.indexOf(P.get(n) ? nombre(P.get(n)) : '');
    const rot = [], pos = [];
    for (const k of ks) {
      const W = I.m[k][j], q = quatDe(W);
      let L = q;
      if (p >= 0) L = mulQ(invQ(quatDe(I.m[k][p])), q);
      else if (P.get(n)) L = mulQ(invQ(P.get(n).getWorldMatrix ? quatDe(P.get(n).getWorldMatrix()) : [0, 0, 0, 1]), q);
      // (continuidad: sin saltar al cuaternión opuesto entre fotogramas)
      if (rot.length >= 4) { const o = rot.slice(-4); if (o[0] * L[0] + o[1] * L[1] + o[2] * L[2] + o[3] * L[3] < 0) L = L.map(v => -v); }
      rot.push(...L);
      if (h === 'Hips') pos.push(W[12], W[13], W[14]);
    }
    canal(n, 'rotation', rot, 'VEC4'); if (pos.length) canal(n, 'translation', pos, 'VEC3'); nh++;
  }
  console.log(`  ${nom}: ${T.length} fotogramas (${T[T.length - 1].toFixed(2)} s), ${nh} huesos`);
}
await doc.transform(
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [PX, PX], quality: 90 }),
  dedup(), prune({ keepLeaves: true }), reorder({ encoder: MeshoptEncoder }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
);
await io.write(SAL, doc);
console.log(`  ${SAL}: ${(statSync(SAL).size / 1048576).toFixed(2)} MB · clips: ${R.listAnimations().map(a => a.getName()).join(', ')}`);
