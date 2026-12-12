// UN JUEZ = EL CUERPO DEL DE RIZOS, SU CABEZA Y LA ROPA DE JUEZ (12 dic 2026). El autor, con el vídeo de la salida al frontón: «Los jueces no
// tienen nada que ver con el estilo de los pelotaris, andan diferentes, saludan diferente… yo quiero que sean también exactamente igual que los
// pelotaris de tamaño, de escala, de movilidad». Así que el juez se hace como un pelotari nuevo (tools/pelotari-cabeza.mjs: el cuerpo, el
// esqueleto y todos los movimientos del de rizos, y solo la cabeza de su lámina) y aquí se le cambia la ropa:
//   · el polo verde de los jueces de los frontones (la camiseta la dibuja el juego, src/actors/camisetaReal.js, con los colores del material:
//     todo del mismo verde, sin camuflaje ni raya);
//   · sin muñequeras (también las dibuja el juego, con _MUNECA: fuera), y donde estaban, piel;
//   · las manos sin tacos: lo beis de la textura (tools/pelotari-tacos.mjs), de piel —el color de la piel, el de sus brazos—;
//   · el pantalón y las zapatillas, negros, con sus pliegues y sus sombras (se guarda la luz de cada punto).
// Uso: node tools/pelotari-juez-ropa.mjs <entrada.glb> <salida.glb> [PX]
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize, dedup, prune, reorder, meshopt, textureCompress } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import sharp from 'sharp';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const [,, ENT, SAL, PXa] = process.argv; const PX = +(PXa || 2048);
if (!ENT || !SAL) { console.error('uso: node tools/pelotari-juez-ropa.mjs <entrada.glb> <salida.glb> [PX]'); process.exit(1); }
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(ENT); await doc.transform(dequantize());
// (el verde del polo de los jueces, el de su lámina; en sRGB de 0 a 1, como los colores de la camiseta de los pelotaris)
const VERDE = [0.22, 0.63, 0.2], POLO = { color: VERDE, puntos: VERDE, raya: VERDE, ancho: 0.011 };
const PANTALON = [27, 27, 31], ZAPATO = [22, 22, 25];
const nom = (j) => j.getName().replace(/^mixamorig:?/, '');
const MANO = 1, MUNECA = 2, PIE = 3, PIERNA = 4, BRAZO = 5;

const porTextura = new Map();   // (textura -> triángulos con su zona y sus uv)
let nMat = 0;
for (const node of doc.getRoot().listNodes()) {
  const mesh = node.getMesh(), skin = node.getSkin(); if (!mesh || !skin) continue;
  const J = skin.listJoints().map(nom), es = (re) => J.map((n) => re.test(n));
  const eMano = es(/Hand/), ePie = es(/Foot|ToeBase/), ePierna = es(/UpLeg|^(Left|Right)Leg$/), eCadera = es(/^Hips$/), eBrazo = es(/ForeArm|^(Left|Right)Arm/);
  for (const p of mesh.listPrimitives()) {
    const mat = p.getMaterial(), e = mat?.getExtras() || {}; if (!e.camiseta) continue;
    mat.setExtras({ ...e, camiseta: { ...POLO } }); nMat++;
    const JO = p.getAttribute('JOINTS_0'), WE = p.getAttribute('WEIGHTS_0'), UV = p.getAttribute('TEXCOORD_0'), MU = p.getAttribute('_MUNECA'), CA = p.getAttribute('_CAMISETA');
    const nv = p.getAttribute('POSITION').getCount(), zona = new Uint8Array(nv), j = [], w = [], m = [], c = [];
    for (let i = 0; i < nv; i++) {
      JO.getElement(i, j); WE.getElement(i, w); const suma = (E) => { let s = 0; for (let k = 0; k < 4; k++) if (E[j[k]]) s += w[k]; return s; };
      const enMuneca = MU ? (MU.getElement(i, m), m[0] > -0.9) : false, enCamiseta = CA ? (CA.getElement(i, c), c[0] > 0) : false;
      zona[i] = enMuneca ? MUNECA : suma(eMano) >= 0.5 ? MANO : suma(ePie) >= 0.5 ? PIE : enCamiseta ? 0 : (suma(ePierna) >= 0.4 || suma(eCadera) >= 0.5) ? PIERNA : suma(eBrazo) >= 0.5 ? BRAZO : 0;
    }
    // (sin muñequeras: el juego no las dibuja ni levanta la malla)
    if (MU) { const a = MU.getArray().slice(); for (let i = 0; i < nv; i++) a[i * 4] = -1; MU.setArray(a); }
    const tex = mat.getBaseColorTexture(); if (!tex) continue;
    if (!porTextura.has(tex)) porTextura.set(tex, []);
    const I = p.getIndices().getArray(), uv = [];
    for (let t = 0; t < I.length; t += 3) {
      const z = [zona[I[t]], zona[I[t + 1]], zona[I[t + 2]]];
      // (la zona del triángulo: la de sus tres puntos si coinciden; si no, la que más pesa —muñeca, mano, pie, pierna—)
      const Z = z[0] === z[1] && z[1] === z[2] ? z[0] : [MUNECA, MANO, PIE, PIERNA].find((k) => z.filter((x) => x === k).length >= 2) ?? 0;
      if (!Z) continue;
      const tri = [0, 1, 2].map((k) => (UV.getElement(I[t + k], uv), [uv[0], uv[1]])); porTextura.get(tex).push([Z, tri]);
    }
  }
}
if (!nMat) throw new Error('sin camiseta dibujada por el juego (extras.camiseta): ¿es un pelotari nuevo?');

const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b, mediana = (a) => { if (!a.length) return 0; const s = Float64Array.from(a).sort(); return s[s.length >> 1]; };
for (const [tex, tris] of porTextura) {
  const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, Z = new Uint8Array(W * H);
  // (cada triángulo, pintado en el mapa de zonas de la textura)
  for (const [z, t] of tris) {
    const P = t.map(([u, v]) => [u * W - 0.5, v * H - 0.5]), x0 = Math.max(0, Math.floor(Math.min(P[0][0], P[1][0], P[2][0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(P[0][0], P[1][0], P[2][0])));
    const y0 = Math.max(0, Math.floor(Math.min(P[0][1], P[1][1], P[2][1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(P[0][1], P[1][1], P[2][1])));
    const d = (P[1][1] - P[2][1]) * (P[0][0] - P[2][0]) + (P[2][0] - P[1][0]) * (P[0][1] - P[2][1]); if (Math.abs(d) < 1e-9) continue;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const a = ((P[1][1] - P[2][1]) * (x - P[2][0]) + (P[2][0] - P[1][0]) * (y - P[2][1])) / d, b = ((P[2][1] - P[0][1]) * (x - P[2][0]) + (P[0][0] - P[2][0]) * (y - P[2][1])) / d;
      if (a >= -0.02 && b >= -0.02 && a + b <= 1.02) { const k = y * W + x; if (!Z[k] || z === MUNECA || z === MANO) Z[k] = z; }
    }
  }
  // (unos píxeles más alrededor de cada isla: si no, en los bordes asomaría el blanco al reducir la textura)
  for (let pasada = 0; pasada < 4; pasada++) { const Z2 = Z.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (Z[k]) continue;
    const v = Z[k - 1] || Z[k + 1] || Z[k - W] || Z[k + W]; if (v) Z2[k] = v; } Z.set(Z2); }
  const px = (k) => [data[k * 4], data[k * 4 + 1], data[k * 4 + 2]];
  const blanco = ([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b) < 45 && lum(r, g, b) > 85;
  const beis = ([r, g, b]) => g - b > 16 && r - g < 50 && r > 90;
  const piel = ([r, g, b]) => r > g && g > b && r - b > 25 && !beis([r, g, b]);
  // (el color de la piel: el de sus brazos, que la herramienta de la cabeza ya puso del tono de su cara)
  const PR = [], PG = [], PB = [], LB = [], LP = [], LZ = [], LM = [], LT = [];
  for (let k = 0; k < W * H; k++) { const z = Z[k]; if (!z) continue; const c = px(k), l = lum(...c);
    if (z === BRAZO && piel(c)) { PR.push(c[0]); PG.push(c[1]); PB.push(c[2]); }
    else if (z === PIERNA && blanco(c)) LP.push(l); else if (z === PIE) LZ.push(l); else if (z === MUNECA && blanco(c)) LM.push(l); else if (z === MANO && (beis(c) || blanco(c))) LT.push(l); }
  const PIEL = PR.length ? [mediana(PR), mediana(PG), mediana(PB)] : [214, 160, 130], lP = mediana(LP) || 200, lZ = mediana(LZ) || 180, lM = mediana(LM) || 200, lT = mediana(LT) || 170;
  const pon = (k, base, f) => { for (let e = 0; e < 3; e++) data[k * 4 + e] = Math.max(0, Math.min(255, Math.round(base[e] * f))); };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)); const n = [0, 0, 0, 0, 0];
  for (let k = 0; k < W * H; k++) { const z = Z[k]; if (!z || z === BRAZO) continue; const c = px(k), l = lum(...c);
    if (z === PIERNA && blanco(c)) { pon(k, PANTALON, cl(l / lP, 0.55, 1.6)); n[1]++; }
    else if (z === PIE) { pon(k, ZAPATO, cl(l / lZ, 0.5, 1.8)); n[2]++; }
    else if (z === MUNECA && (blanco(c) || beis(c))) { pon(k, PIEL, cl(l / lM, 0.8, 1.1)); n[3]++; }
    else if (z === MANO && (beis(c) || blanco(c))) { pon(k, PIEL, cl(Math.pow(l / lT, 0.8), 0.62, 1.15)); n[4]++; } }
  tex.setImage(await sharp(data, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer()).setMimeType('image/png');
  console.log(`textura ${W}×${H}: piel ${PIEL.map(Math.round).join(',')}; pantalón ${n[1]} px, zapatillas ${n[2]}, muñecas ${n[3]}, manos ${n[4]}`);
}
await doc.transform(dedup(), prune({ keepLeaves: true }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [PX, PX], quality: 90 }), reorder({ encoder: MeshoptEncoder }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(SAL, doc); console.log(`juez: polo verde en ${nMat} materiales, sin muñequeras → ${SAL}`);
