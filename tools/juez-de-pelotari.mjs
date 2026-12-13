// LOS JUECES, CON EL CUERPO DE LOS PELOTARIS (13 dic 2026). El autor: «cuando empieza el partido, los jueces no tienen ni la forma de andar
// ni la proporción de los pelotaris… Y andan como a trompicones. No me gustan, no los quiero. Hay que poner otro tipo de jueces».
// Así que el juez y la jueza son ahora el cuerpo del de rizos —el de todos los pelotaris nuevos, con su esqueleto, su altura y sus
// movimientos— con su propia cabeza (la de su modelo de Meshy, tools/pelotari-de-plantilla.sh) y vestidos de juez, que es lo que hace
// este guion sobre el archivo ya montado:
//  · la camiseta, la de los pelotaris dibujada en el juego (actors/camisetaReal.js), pero lisa y verde: sin camuflaje ni raya dorada;
//  · sin muñequeras (el dato _MUNECA, apagado);
//  · el pantalón y las zapatillas, de blanco a negro, conservando su luz y sus arrugas (lo que mueven las piernas y los pies y no es piel);
//  · sin tacos: lo amarillo de las manos (lo que mueven la mano y los dedos), del color de su piel, con algo de su luz.
//  Después, tools/manos-finas.mjs les quita a los dedos el grosor de la cinta (13 dic 2026).
//
//   node tools/juez-de-pelotari.mjs entrada.glb salida.glb [--polo=r,g,b] [--pantalon=r,g,b] [--zapatillas=r,g,b|blancas]   (colores de 0 a 1)
// (13 dic 2026: --zapatillas, para los botilleros, vestidos de calle con estos mismos pasos: sin él, del color del pantalón, como los jueces;
// «blancas», las del pelotari tal cual)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
const arg = process.argv.slice(2), op = Object.fromEntries(arg.filter(a => a.startsWith('--')).map(a => { const [k, v] = a.slice(2).split('='); return [k, v ?? '1']; }));
const [ent, sal] = arg.filter(a => !a.startsWith('--'));
if (!ent || !sal) { console.log('uso: node tools/juez-de-pelotari.mjs entrada.glb salida.glb [--polo=r,g,b] [--pantalon=r,g,b]'); process.exit(1); }
const col = (s, d) => (s ? s.split(',').map(Number) : d);
// (el verde del polo de los jueces de la lámina —el que medía su modelo de Meshy, algo menos chillón— y el negro del pantalón)
const POLO = col(op.polo, [0.22, 0.58, 0.2]), PANT = col(op.pantalon, [0.075, 0.075, 0.085]), ZAP = op.zapatillas === 'blancas' ? null : col(op.zapatillas, PANT);
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(ent), root = doc.getRoot();
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, mx ? d / mx : 0, mx / 255]; };
// (la piel: rosada o morena, con el rojo por delante y algo saturada; lo blanco del pantalón y de las zapatillas, sin color)
const esPiel = (r, g, b) => { const [h, s, v] = hsv(r, g, b); return (h < 32 || h > 345) && s > 0.16 && s < 0.75 && v > 0.22; };
const esTaco = (r, g, b) => { const [h, s, v] = hsv(r, g, b); return h >= 32 && h <= 70 && s > 0.22 && v > 0.25; };
// (de qué es cada punto, por el hueso que más lo mueve)
const clase = (n) => { n = n.replace(/.*:/, ''); if (/Head|Neck|Eye/.test(n)) return 0; if (/Hand/.test(n)) return 1; if (/Foot|Toe/.test(n)) return 3; if (/UpLeg|Leg/.test(n)) return 2; if (/Hips/.test(n)) return 2; return 4; };
const hechas = new Map();   // (cada textura, una vez, aunque la compartan dos partes)
let nPant = 0, nTaco = 0, nPie = 0;
for (const n of root.listNodes()) {
  const m = n.getMesh(), sk = n.getSkin(); if (!m || !sk) continue;
  const H = sk.listJoints().map(j => clase(j.getName()));
  for (const p of m.listPrimitives()) {
    const mat = p.getMaterial(); if (!mat || !/^(cuerpo|Material_0)$/.test(mat.getName())) continue;
    // 1) la camiseta, lisa y verde; 2) sin muñequeras
    const ex = mat.getExtras() || {}; if (ex.camiseta) { ex.camiseta = { ...ex.camiseta, color: POLO, puntos: POLO, raya: POLO }; mat.setExtras(ex); }
    const MU = p.getAttribute('_MUNECA'); if (MU) { const e = [0, 0, 0, 0]; for (let v = 0; v < MU.getCount(); v++) { MU.getElement(v, e); e[3] = 1; MU.setElement(v, e); } }
    // 3) la textura: cada triángulo, de la clase de sus puntos, pintado en una máscara del tamaño de la textura
    const tex = mat.getBaseColorTexture(); if (!tex) continue;
    let T = hechas.get(tex); if (!T) { const { data, info } = await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true }); T = { data, W: info.width, Hh: info.height, cls: new Uint8Array(info.width * info.height) }; hechas.set(tex, T); }
    const J = p.getAttribute('JOINTS_0'), Wt = p.getAttribute('WEIGHTS_0'), UV = p.getAttribute('TEXCOORD_0'), I = p.getIndices();
    const nv = J.getCount(), cv = new Uint8Array(nv), j4 = [0, 0, 0, 0], w4 = [0, 0, 0, 0];
    for (let v = 0; v < nv; v++) { J.getElement(v, j4); Wt.getElement(v, w4); let b = 0; for (let k = 1; k < 4; k++) if (w4[k] > w4[b]) b = k; cv[v] = H[j4[b]]; }
    const uv = [0, 0], P = [[0, 0], [0, 0], [0, 0]], { W, Hh, cls } = T;
    for (let t = 0; t < I.getCount(); t += 3) {
      const a = I.getScalar(t), b = I.getScalar(t + 1), c = I.getScalar(t + 2), k = cv[a] === cv[b] || cv[a] === cv[c] ? cv[a] : cv[b];
      [a, b, c].forEach((v, q) => { UV.getElement(v, uv); P[q][0] = (uv[0] - Math.floor(uv[0])) * W; P[q][1] = (uv[1] - Math.floor(uv[1])) * Hh; });
      const x0 = Math.max(0, Math.floor(Math.min(P[0][0], P[1][0], P[2][0])) - 1), x1 = Math.min(W - 1, Math.ceil(Math.max(P[0][0], P[1][0], P[2][0])) + 1);
      const y0 = Math.max(0, Math.floor(Math.min(P[0][1], P[1][1], P[2][1])) - 1), y1 = Math.min(Hh - 1, Math.ceil(Math.max(P[0][1], P[1][1], P[2][1])) + 1);
      if (x1 - x0 > W / 2 || y1 - y0 > Hh / 2) continue;
      const d = (P[1][1] - P[2][1]) * (P[0][0] - P[2][0]) + (P[2][0] - P[1][0]) * (P[0][1] - P[2][1]); if (Math.abs(d) < 1e-9) continue;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const l0 = ((P[1][1] - P[2][1]) * (x + 0.5 - P[2][0]) + (P[2][0] - P[1][0]) * (y + 0.5 - P[2][1])) / d, l1 = ((P[2][1] - P[0][1]) * (x + 0.5 - P[2][0]) + (P[0][0] - P[2][0]) * (y + 0.5 - P[2][1])) / d, l2 = 1 - l0 - l1;
        if (l0 >= -0.6 && l1 >= -0.6 && l2 >= -0.6) { const i = y * W + x; if (!cls[i] || k === 1) cls[i] = k + 1; }   // (guardada como clase + 1; la mano manda en los bordes)
      }
    }
  }
}
for (const [tex, T] of hechas) {
  const { data, W, Hh, cls } = T, N = W * Hh;
  // (la máscara, ensanchada unos píxeles por los huecos entre trozos de la textura: si no, al alejarse, lo de alrededor —el blanco de las
  // zapatillas— se colaba por los bordes en rayas)
  for (let it = 0; it < 8; it++) { const c0 = cls.slice(); for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (c0[i]) continue; const v = c0[i - 1] || c0[i + 1] || c0[i - W] || c0[i + W]; if (v) cls[i] = v; } }
  // (la luz de cada punto, suavizada: las manos se pintan con ella, sin los cantos de las cintas de los tacos)
  const L = Buffer.alloc(N); for (let i = 0; i < N; i++) L[i] = Math.max(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]);
  const Ls = await sharp(L, { raw: { width: W, height: Hh, channels: 1 } }).blur(Math.max(4, W / 80)).raw().toBuffer();   // (más suave: con W/256 seguían las rayas de la cinta —13 dic, «las manos y los dedos de los jueces los veo raros»—)
  // (la piel de referencia para las manos: la del antebrazo y el brazo —clase tronco— que es piel; su luz media)
  // (la de la muñeca, junto a la mano —a menos de un 0,6 % de la textura—: con la del brazo entero, la mano salía más clara que el antebrazo y
  // con un escalón en la muñeca)
  const cerca = new Uint8Array(N); for (let i = 0; i < N; i++) cerca[i] = cls[i] === 2 ? 1 : 0;
  for (let it = 0, n = Math.max(6, Math.round(W * 0.006)); it < n; it++) { const c0 = cerca.slice(); for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!c0[i] && (c0[i - 1] || c0[i + 1] || c0[i - W] || c0[i + W])) cerca[i] = 1; } }
  const pr = [], pg = [], pb = []; for (let i = 0; i < N; i++) if (cerca[i] && cls[i] === 5 && esPiel(data[i * 3], data[i * 3 + 1], data[i * 3 + 2])) { pr.push(data[i * 3]); pg.push(data[i * 3 + 1]); pb.push(data[i * 3 + 2]); }
  if (pr.length < 50) for (let i = 0; i < N; i += 3) if (cls[i] === 5 && esPiel(data[i * 3], data[i * 3 + 1], data[i * 3 + 2])) { pr.push(data[i * 3]); pg.push(data[i * 3 + 1]); pb.push(data[i * 3 + 2]); }
  const med = (a) => { a.sort((x, y) => x - y); return a[a.length >> 1] || 0; }, SK = [med(pr), med(pg), med(pb)], skV = Math.max(...SK) / 255 || 0.7;
  // (la luz media de lo que se repinta, para conservar sus sombras y sus arrugas: el punto, tanto más oscuro cuanto más lo era)
  const vm = (f) => { const a = []; for (let i = 0; i < N; i += 2) if (f(i)) a.push(Math.max(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]) / 255); return med(a) || 0.8; };
  const esTela = (i) => (cls[i] === 3 || cls[i] === 4) && !esPiel(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]);
  const esMano = (i) => cls[i] === 2;
  const esMuneca = (i) => cls[i] === 5 && esTaco(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]);   // (la cinta que sube por el antebrazo)
  const vT = vm(esTela), vH = (() => { const a = []; for (let i = 0; i < N; i += 2) if (esMano(i)) a.push(Ls[i] / 255); return med(a) || 0.8; })();
  for (let i = 0; i < N; i++) {
    if (!cls[i]) continue; const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2], v = Math.max(r, g, b) / 255;
    if (esTela(i)) { const k = Math.min(1.6, v / vT), C = cls[i] === 4 ? ZAP : PANT; if (!C) continue; for (let q = 0; q < 3; q++) data[i * 3 + q] = Math.min(255, C[q] * 255 * k); if (cls[i] === 4) nPie++; else nPant++; }
    else if (esMano(i) || esMuneca(i)) { const k = Math.max(0.84, Math.min(1.06, 1 + (Ls[i] / 255 / vH - 1) * 0.35));   /* (solo un poco de su sombra: la piel lisa, como la del brazo) */ for (let q = 0; q < 3; q++) data[i * 3 + q] = Math.min(255, SK[q] * k); nTaco++; }
  }
  const mime = tex.getMimeType(), img = sharp(data, { raw: { width: W, height: Hh, channels: 3 } });
  tex.setImage(new Uint8Array(await (mime === 'image/webp' ? img.webp({ quality: 92 }) : mime === 'image/png' ? img.png() : img.jpeg({ quality: 94, chromaSubsampling: '4:4:4' })).toBuffer()));
  console.log(`textura ${W}×${Hh}: piel de las manos ${SK.join(',')} (luz ${skV.toFixed(2)})`);
}
console.log(`repintado: pantalón ${nPant}, zapatillas ${nPie}, tacos ${nTaco} puntos de textura; polo ${POLO.join(',')}`);
await io.write(sal, doc);
console.log('hecho', sal);
