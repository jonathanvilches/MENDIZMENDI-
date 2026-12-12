// MANOS DE PERSONA, SIN EL GROSOR DE LOS TACOS: estrecha los dedos y la palma de un modelo con el cuerpo de los pelotaris nuevos.
//   node tools/manos-finas.mjs entrada.glb salida.glb [--dedos=0.8] [--palma=0.92]
// (13 dic 2026, el autor: «Las manos y los dedos de los jueces los veo raros». Los jueces llevan el cuerpo de los pelotaris —tools/
// juez-de-pelotari.mjs—, y las manos de ese cuerpo son las de los tacos: los dedos, gruesos de cinta, que pintados de piel parecían
// guantes de goma. Aquí cada punto de la mano se acerca al hueso que lo mueve —el de su falange, o la línea de la muñeca al nudillo
// del corazón para la palma—, en la proporción que diga --dedos o --palma, mezclando por sus pesos, así que el dedo sigue entero y se
// dobla igual; solo adelgaza. Se apunta en el archivo y no se aplica dos veces.)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const arg = process.argv.slice(2), op = Object.fromEntries(arg.filter(a => a.startsWith('--')).map(a => { const [k, v] = a.slice(2).split('='); return [k, v ?? '1']; }));
const [ent, sal] = arg.filter(a => !a.startsWith('--'));
if (!ent || !sal) { console.log('uso: node tools/manos-finas.mjs entrada.glb salida.glb [--dedos=0.8] [--palma=0.92]'); process.exit(1); }
const FD = +(op.dedos || 0.8), FP = +(op.palma || 0.92);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(ent), root = doc.getRoot(), ex = root.getAsset().extras || {};
if (ex.manosFinas) { console.log('ya tiene las manos finas:', JSON.stringify(ex.manosFinas)); process.exit(0); }
// (una matriz 4×4 de glTF, por columnas: la inversa de una afín, para sacar dónde está cada hueso en la postura de reposo)
const inv = (m) => { const a = m, r = new Array(16).fill(0), [a00, a01, a02, a10, a11, a12, a20, a21, a22] = [a[0], a[4], a[8], a[1], a[5], a[9], a[2], a[6], a[10]];
  const d = a00 * (a11 * a22 - a12 * a21) - a01 * (a10 * a22 - a12 * a20) + a02 * (a10 * a21 - a11 * a20), i = [
    (a11 * a22 - a12 * a21) / d, (a02 * a21 - a01 * a22) / d, (a01 * a12 - a02 * a11) / d,
    (a12 * a20 - a10 * a22) / d, (a00 * a22 - a02 * a20) / d, (a02 * a10 - a00 * a12) / d,
    (a10 * a21 - a11 * a20) / d, (a01 * a20 - a00 * a21) / d, (a00 * a11 - a01 * a10) / d];
  const t = [a[12], a[13], a[14]]; return [-(i[0] * t[0] + i[1] * t[1] + i[2] * t[2]), -(i[3] * t[0] + i[4] * t[1] + i[5] * t[2]), -(i[6] * t[0] + i[7] * t[1] + i[8] * t[2])]; };
let total = 0;
for (const n of root.listNodes()) {
  const m = n.getMesh(), sk = n.getSkin(); if (!m || !sk) continue;
  const J = sk.listJoints(), IB = sk.getInverseBindMatrices(), nom = J.map(j => j.getName().replace(/^mixamorig:?/, ''));
  const pos = J.map((_, k) => inv(IB.getElement(k, new Array(16))));
  const idx = (s) => nom.indexOf(s);
  // (cada hueso de la mano, su tramo: del hueso a su hijo; la última falange, otro tanto como la anterior; la palma, hasta el corazón)
  const tramo = new Map();
  for (const L of ['Left', 'Right']) {
    const h = idx(L + 'Hand'), md = idx(L + 'HandMiddle1'); if (h >= 0 && md >= 0) tramo.set(h, [pos[h], pos[md], FP]);
    for (const d of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) for (let f = 1; f <= 3; f++) {
      const a = idx(`${L}Hand${d}${f}`); if (a < 0) continue; const b = idx(`${L}Hand${d}${f + 1}`), pa = pos[a];
      let pb; if (b >= 0) pb = pos[b]; else { const p0 = pos[idx(`${L}Hand${d}${f - 1}`)] || pos[h]; pb = [0, 1, 2].map(q => pa[q] + (pa[q] - p0[q])); }
      tramo.set(a, [pa, pb, FD]);
    }
  }
  for (const p of m.listPrimitives()) {
    const P = p.getAttribute('POSITION'), JJ = p.getAttribute('JOINTS_0'), WW = p.getAttribute('WEIGHTS_0'); if (!P || !JJ || !WW) continue;
    const v = [0, 0, 0], j4 = [0, 0, 0, 0], w4 = [0, 0, 0, 0]; let nv = 0;
    for (let i = 0; i < P.getCount(); i++) {
      JJ.getElement(i, j4); WW.getElement(i, w4); let toca = false; for (let k = 0; k < 4; k++) if (w4[k] > 0 && tramo.has(j4[k])) toca = true; if (!toca) continue;
      P.getElement(i, v); const dv = [0, 0, 0];
      for (let k = 0; k < 4; k++) { const T = tramo.get(j4[k]); if (!T || !(w4[k] > 0)) continue; const [a, b, f] = T;
        const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2 || 1e-12;
        const t = Math.max(0, Math.min(1, ((v[0] - a[0]) * ab[0] + (v[1] - a[1]) * ab[1] + (v[2] - a[2]) * ab[2]) / L2)), q = [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t];
        for (let c = 0; c < 3; c++) dv[c] += w4[k] * (q[c] + (v[c] - q[c]) * f - v[c]); }
      P.setElement(i, [v[0] + dv[0], v[1] + dv[1], v[2] + dv[2]]); nv++;
    }
    total += nv;
  }
}
root.getAsset().extras = { ...ex, manosFinas: { dedos: FD, palma: FP } };
await io.write(sal, doc);
console.log(`hecho ${sal}: ${total} puntos de las manos, dedos ×${FD}, palma ×${FP}`);
