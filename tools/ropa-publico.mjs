// La prenda de arriba de cada vecino del público de Herri Pilota (13 dic 2026; el autor: «Recuerda poner aficionados con las
// camisetas rojas y azules. Por cuadrillas que animan a los pelotaris. Debe quedar todo perfecto»). crowdAnim.js tiñe de
// colorado o de azul la camiseta de los de un bando; con los de antes, lo que pesaba en los huesos del tronco. Los vecinos
// nuevos van casi todos de manga larga (el jersey de la abuela, la sudadera del chico, la camisa del hombre…) y así se
// quedaban con el tronco teñido y las mangas de su color, como un chaleco. Aquí, en cada vértice, cuánto es prenda de
// arriba: que pese en el tronco, los hombros o los brazos (no en las manos, el cuello ni la cabeza) y que su color se
// parezca al de la prenda (la mediana del color del tronco, en Lab, con la luz pesando la mitad: las arrugas y las sombras
// de la tela entran; la piel, el pelo y los cuellos blancos de la camisa, no). Va en el atributo _ROPA (0–1) y la claridad
// media de la prenda, en extras.ropaLum de la malla, para que el colorado y el azul salgan iguales en todos.
// LA CAMISETA DE LOS PELOTARIS (el autor, 13 dic: «quiero que haya vecinos que lleven las camisetas de los pelotaris» y «si se lleva
// algo rojo o azul, que sea simplemente las camisetas»): la de los aficionados es la de juego, de manga corta, aunque debajo lleven
// manga larga o sudadera (la chica y el chico de quince años): la manga acaba a media altura del brazo, la capucha de la sudadera no
// entra, y la raya dorada va a la altura de las axilas (extras.ropaY0, ropaH y ropaRaya, en el espacio de la malla; crowdAnim.js).
// Uso: node tools/ropa-publico.mjs [nombres…]   (por defecto los ocho publico_* de src/assets/meshy/lod)
//      DEBUG=carpeta: además, la textura con la prenda marcada en magenta, para revisarla
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import * as THREE from 'three';
import { readdirSync } from 'fs';

await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const DIR = 'src/assets/meshy/lod';
const nombres = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(DIR).filter(f => /^publico_.*\.glb$/.test(f)).map(f => f.replace('.glb', ''));
const TRONCO = /^(Spine\d*|Chest|UpperChest)$/, ARRIBA = /^(Spine\d*|Chest|UpperChest|(Left|Right)(Shoulder|Arm|ForeArm)(Twist)?)$/;
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lab = (r, g, b) => {
  const R = lin(r), G = lin(g), B = lin(b);
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const X = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), Y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), Z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
};
const mediana = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
for (const nombre of nombres) {
  const doc = await io.read(`${DIR}/${nombre}.glb`), root = doc.getRoot();
  const nodo = root.listNodes().find(n => n.getMesh() && n.getSkin()), mesh = nodo.getMesh(), skin = nodo.getSkin();
  const huesos = skin.listJoints().map(j => j.getName().replace(/^mixamorig:?/, ''));
  // (los huesos que cuelgan del antebrazo —la mano, los dedos y los que añade Meshy en la muñeca, como los Bone_0xx de la chica—)
  const deMano = skin.listJoints().map(j => { for (let q = j.getParentNode(); q; q = q.getParentNode()) if (/ForeArm$/.test(q.getName())) return true; return false; });
  // (cada hueso, dónde está en la malla: la inversa de su matriz de unión)
  const IBM = skin.getInverseBindMatrices(), jpos = {}, m16 = new Array(16).fill(0);
  huesos.forEach((h, j) => { IBM.getElement(j, m16); jpos[h] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(m16).invert()); });
  const prim = mesh.listPrimitives().find(p => p.getAttribute('JOINTS_0'));
  const P = prim.getAttribute('POSITION'), UV = prim.getAttribute('TEXCOORD_0'), J = prim.getAttribute('JOINTS_0'), W = prim.getAttribute('WEIGHTS_0'), n = P.getCount();
  const tex = prim.getMaterial().getBaseColorTexture();
  const { data, info } = await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const tw = info.width, th = info.height;
  const color = (u, v) => { // (la media de un punto y sus cuatro vecinos)
    const x = Math.min(tw - 1, Math.max(0, Math.floor((u - Math.floor(u)) * tw))), y = Math.min(th - 1, Math.max(0, Math.floor((v - Math.floor(v)) * th)));
    let r = 0, g = 0, b = 0;
    for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (Math.min(th - 1, Math.max(0, y + oy)) * tw + Math.min(tw - 1, Math.max(0, x + ox))) * 3; r += data[q]; g += data[q + 1]; b += data[q + 2]; }
    return [r / 1275, g / 1275, b / 1275];
  };
  const L = new Float32Array(n * 3), RGB = new Float32Array(n * 3), tr = new Float32Array(n), ar = new Float32Array(n), hi = new Float32Array(n), br = new Float32Array(n), ma = new Float32Array(n), j4 = [0, 0, 0, 0], w4 = [0, 0, 0, 0], uv = [0, 0], p3 = [0, 0, 0];
  const PS = new Float32Array(n * 3); let y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) { P.getElement(i, p3); PS.set(p3, i * 3); y0 = Math.min(y0, p3[1]); y1 = Math.max(y1, p3[1]); }
  const H = y1 - y0, yHombro = (jpos.LeftArm.y + jpos.RightArm.y) / 2, zCuello = jpos.Neck ? jpos.Neck.z : 0;
  // (la manga corta: de la cabeza del brazo a media altura del brazo; y la capucha, por encima de los hombros y detrás del cuello)
  const manga = (i, h) => { const a = jpos[h], e = jpos[h.replace('Arm', 'ForeArm')]; if (!a || !e) return 1; const ae = e.clone().sub(a), t = new THREE.Vector3(PS[i * 3], PS[i * 3 + 1], PS[i * 3 + 2]).sub(a).dot(ae) / ae.lengthSq(); return t <= 0.42 ? 1 : t >= 0.55 ? 0 : 1 - (t - 0.42) / 0.13; };
  // (y por dónde empieza el brazo de piel, algo antes: el borde de la manga lo traza luego, recto, el sombreado —CAMI_GLSL pielK—)
  const mangaB = (i, h) => { const a = jpos[h], e = jpos[h.replace('Arm', 'ForeArm')]; if (!a || !e) return 1; const ae = e.clone().sub(a), t = new THREE.Vector3(PS[i * 3], PS[i * 3 + 1], PS[i * 3 + 2]).sub(a).dot(ae) / ae.lengthSq(); return t <= 0.28 ? 1 : t >= 0.38 ? 0 : 1 - (t - 0.28) / 0.1; };
  const capucha = (i) => PS[i * 3 + 1] > yHombro + 0.035 * H && PS[i * 3 + 2] < zCuello;
  for (let i = 0; i < n; i++) {
    J.getElement(i, j4); W.getElement(i, w4); UV.getElement(i, uv);
    let s = 0, t = 0, a = 0, ca = 0, b = 0, mm = 0; for (let k = 0; k < 4; k++) { s += w4[k]; const h = huesos[j4[k]] || ''; if (TRONCO.test(h)) t += w4[k]; if (ARRIBA.test(h)) a += w4[k] * (/^(Left|Right)ForeArm/.test(h) ? 0 : /^(Left|Right)Arm/.test(h) ? manga(i, h.replace(/Twist$/, '')) : 1); if (h === 'Hips') ca += w4[k];
      // (el brazo que queda fuera de la manga corta —el resto del brazo, el antebrazo y la mano—: ahí, piel)
      if (/^(Left|Right)ForeArm/.test(h) || deMano[j4[k]]) b += w4[k]; else if (/^(Left|Right)Arm/.test(h)) b += w4[k] * (1 - mangaB(i, h.replace(/Twist$/, '')));
      if (deMano[j4[k]]) mm += w4[k]; }
    if (capucha(i)) a = 0;
    tr[i] = t / (s || 1); ar[i] = a / (s || 1); hi[i] = ca / (s || 1); br[i] = b / (s || 1); ma[i] = mm / (s || 1);
    const rgb = color(uv[0], uv[1]); RGB.set(rgb, i * 3);
    const c = lab(...rgb); L[i * 3] = c[0]; L[i * 3 + 1] = c[1]; L[i * 3 + 2] = c[2];
  }
  // el color de la prenda: el más repetido en el tronco y los hombros (en casillas de Lab de 8 en 8, cada vértice con lo que
  // pesa en ellos), y la mediana de los de esa casilla y las de al lado. Con solo lo que es tronco del todo quedaban un
  // puñado de vértices y al abuelo le salía el color del cuello blanco de la camisa en vez del granate del jersey
  // (solo por delante: por detrás, a la chica le cae la coleta sobre la espalda y salía el castaño del pelo)
  const pesoT = new Float32Array(n); for (let i = 0; i < n; i++) pesoT[i] = PS[i * 3 + 2] > zCuello ? Math.max(0, tr[i] + (ar[i] - tr[i]) * 0.35 - 0.3) : 0;
  const cas = new Map(), kc = (i) => [0, 1, 2].map(k => Math.floor(L[i * 3 + k] / 8));
  for (let i = 0; i < n; i++) if (pesoT[i] > 0) { const k = kc(i).join(','); cas.set(k, (cas.get(k) || 0) + pesoT[i]); }
  const mejor = [...cas.entries()].sort((x, y) => y[1] - x[1])[0][0].split(',').map(Number);
  const sel = []; for (let i = 0; i < n; i++) if (pesoT[i] > 0 && kc(i).every((v, k) => Math.abs(v - mejor[k]) <= 1)) sel.push(i);
  if (process.env.DEBUG) console.log(nombre, 'vértices para el color de la prenda', sel.length);
  const ref = [0, 1, 2].map(k => mediana(sel.map(i => L[i * 3 + k])));
  const D0 = +(process.env.D0 || 13), D1 = +(process.env.D1 || 24);
  const ropa = new Float32Array(n); let suma = 0, cuenta = 0;
  for (let i = 0; i < n; i++) {
    const d = Math.hypot((L[i * 3] - ref[0]) * 0.5, L[i * 3 + 1] - ref[1], L[i * 3 + 2] - ref[2]);
    const parece = d <= D0 ? 1 : d >= D1 ? 0 : 1 - (d - D0) / (D1 - D0);
    // (el bajo de la prenda va con la cadera, como la cintura del pantalón: ahí, solo si el color se parece mucho más; si no,
    // los de un bando llevaban una franja de su color de siempre abajo, y el pantalón azul marino de la abuela se teñía)
    const pareceC = d <= 10 ? 1 : d >= 17 ? 0 : 1 - (d - 10) / 7;
    ropa[i] = Math.min(1, Math.max(0, (ar[i] * parece + hi[i] * pareceC - 0.2) / 0.6));
    if (ropa[i] > 0.9) { suma += L[i * 3]; cuenta++; }
  }
  prim.setAttribute('_ROPA', doc.createAccessor().setType('SCALAR').setArray(ropa).setBuffer(root.listBuffers()[0]));
  // SOLO LA CAMISETA (el autor, 13 dic: «quiero que tengan solo la camiseta, no que sea camiseta de manga larga»): en los de las
  // cuadrillas, lo que asoma bajo la manga corta —la manga larga del jersey o de la sudadera de debajo— va de piel, la de sus
  // manos (la mediana del color de lo que pesa del todo en las manos). Lo que ya es de ese color, como está. Va en el atributo
  // _BRAZO (0–1); el color de la piel, en lineal, en extras.piel, y la claridad media de lo que se pinta, en extras.brazoLum
  let manos = []; for (let i = 0; i < n; i++) if (ma[i] > 0.9) manos.push(i);
  if (manos.length < 40) { manos = []; for (let i = 0; i < n; i++) if (ma[i] > 0.5) manos.push(i); }
  const pielS = [0, 1, 2].map(k => mediana(manos.map(i => RGB[i * 3 + k]))), pielL = lab(...pielS);
  const brazo = new Float32Array(n); let sB = 0, cB = 0;
  for (let i = 0; i < n; i++) {
    const d = Math.hypot((L[i * 3] - pielL[0]) * 0.5, L[i * 3 + 1] - pielL[1], L[i * 3 + 2] - pielL[2]);
    const piel = d <= 12 ? 1 : d >= 22 ? 0 : 1 - (d - 12) / 10;
    brazo[i] = Math.min(1, Math.max(0, (br[i] * (1 - piel) - 0.2) / 0.6));
    if (brazo[i] > 0.9) { sB += lin(RGB[i * 3]) * 0.2126 + lin(RGB[i * 3 + 1]) * 0.7152 + lin(RGB[i * 3 + 2]) * 0.0722; cB++; }
  }
  prim.setAttribute('_BRAZO', doc.createAccessor().setType('SCALAR').setArray(brazo).setBuffer(root.listBuffers()[0]));
  const lumRef = Math.max(0.03, Math.min(1, ((suma / (cuenta || 1)) + 16) / 116) ** 3);   // (de L* a claridad lineal)
  // (la raya dorada, a la altura de las axilas: algo por debajo de la cabeza del brazo)
  mesh.setExtras({ ...mesh.getExtras(), ropaLum: +lumRef.toFixed(4), ropaY0: +y0.toFixed(5), ropaH: +H.toFixed(5), ropaRaya: +((yHombro - 0.05 * H - y0) / H).toFixed(4), ropaX: +((Math.abs(jpos.LeftArm.x) + Math.abs(jpos.RightArm.x)) / 2).toFixed(5),
    piel: pielS.map(v => +lin(v).toFixed(4)), brazoLum: +Math.max(0.02, sB / (cB || 1)).toFixed(4),
    brazos: ['LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm'].flatMap(h => jpos[h].toArray().map(v => +v.toFixed(5))) });
  await io.write(`${DIR}/${nombre}.glb`, doc);
  console.log(nombre, 'prenda Lab', ref.map(v => v.toFixed(1)).join(' '), 'claridad', lumRef.toFixed(3), 'vértices de prenda', cuenta, 'de', n, '· piel', pielS.map(v => Math.round(v * 255)).join(','), 'de', manos.length, 'vértices de las manos · brazo a piel', cB);
  if (process.env.DEBUG) { // la textura, con la prenda en magenta (cada vértice, un punto)
    const out = Buffer.from(data);
    for (let i = 0; i < n; i++) { const pr = ropa[i] >= 0.5, pb = brazo[i] >= 0.5; if (!pr && !pb) continue; UV.getElement(i, uv); const x = Math.floor((uv[0] - Math.floor(uv[0])) * tw), y = Math.floor((uv[1] - Math.floor(uv[1])) * th);
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const q = (Math.min(th - 1, Math.max(0, y + oy)) * tw + Math.min(tw - 1, Math.max(0, x + ox))) * 3; out[q] = pr ? 255 : 0; out[q + 1] = pr ? 0 : 255; out[q + 2] = pr ? 255 : 0; } }
    await sharp(out, { raw: { width: tw, height: th, channels: 3 } }).png().toFile(`${process.env.DEBUG}/${nombre}-ropa.png`);
  }
}
