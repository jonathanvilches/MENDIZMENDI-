// Que no haya dos vecinos iguales (13 dic 2026; el autor: «Y que no haya dos vecinos iguales. Puedes cambiarles el color el pelo
// la chaqueta o los pantalones»). El público de Herri Pilota son ocho vecinos de Meshy repetidos por la grada; aquí, para cada uno,
// una imagen del tamaño de su textura que dice en cada punto cuánto es pelo (rojo), prenda de arriba (verde) y pantalón (azul):
// src/assets/meshy/lod/publico_*-tinte.webp. Con ella, crowdAnim.js y los retratos de crowd3d.js pintan a cada espectador con su
// color de pelo, de jersey o chaqueta y de pantalón (crowdSprites.js, tinteDe), conservando las arrugas, las sombras y los mechones
// de la textura: el color nuevo, por la claridad de cada punto con respecto a la media de la prenda (en la malla, extras.tinteL).
// Cada punto: la parte del cuerpo que lo mueve (los pesos de los huesos, pasados a la textura triángulo a triángulo) y que su
// color se parezca al de esa prenda (en Lab, con la luz pesando menos: entran las arrugas y los brillos, no la piel, los cuellos
// blancos de la camisa ni los zapatos). Los ojos y la boca, fuera del pelo (el iris castaño y los dientes de los abuelos se
// parecían al pelo). Si un punto se parece a dos prendas, se queda con la que más se parece.
// Uso: node tools/tinte-publico.mjs [nombres…]   (por defecto los ocho publico_* de src/assets/meshy/lod)
//      DEBUG=carpeta: además, la textura con el pelo en magenta, la prenda de arriba en verde y el pantalón en azul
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
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lab = (r, g, b) => {
  const R = lin(r), G = lin(g), B = lin(b);
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const X = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), Y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), Z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
};
const mediana = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
// (los grupos de huesos: tronco, hombros, brazos y antebrazos, cuello, cabeza, cadera, muslos, piernas, pies y manos)
const GRUPOS = [['tr', /^(Spine\d*|Chest|UpperChest)$/], ['sh', /^(Left|Right)Shoulder$/], ['ar', /^(Left|Right)(Arm|ForeArm)(Twist)?$/], ['nk', /^Neck\d*$/], ['hd', /^(Head|HeadFront|HeadTop_End)$/], ['hp', /^Hips$/], ['ul', /^(Left|Right)UpLeg$/], ['lg', /^(Left|Right)Leg$/], ['ft', /^(Left|Right)(Foot|ToeBase|Toe_End)$/], ['hn', /^(Left|Right)Hand/]];
const NG = GRUPOS.length, G = Object.fromEntries(GRUPOS.map(([k], i) => [k, i]));

for (const nombre of nombres) {
  const JOVEN = /^publico_joven_/.test(nombre), SIN_ARRIBA = JOVEN, SIN_PELO = /^publico_joven_chico/.test(nombre);   // (al chico no se le encuentra el pelo, corto y oscuro: tomaba la piel por pelo; se queda con el suyo)
  // (las chicas jóvenes, con el pelo teñido pero la cara nunca —JOVEN, caraJoven—: el 16 dic el pelo se les metía en la cara —a la rubia, la piel
  // entera; a la morena, las cejas y las pestañas— y salían con un antifaz oscuro; sin teñir, la misma rubia salía cinco veces seguidas)
  const doc = await io.read(`${DIR}/${nombre}.glb`), root = doc.getRoot();
  const nodo = root.listNodes().find(n => n.getMesh() && n.getSkin()), mesh = nodo.getMesh(), skin = nodo.getSkin();
  const huesos = skin.listJoints().map(j => j.getName().replace(/^mixamorig:?/, ''));
  const grupoDe = huesos.map(h => { const g = GRUPOS.findIndex(([, re]) => re.test(h)); return g; });
  const IBM = skin.getInverseBindMatrices(), jpos = {}, m16 = new Array(16).fill(0);
  huesos.forEach((h, j) => { IBM.getElement(j, m16); jpos[h] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(m16).invert()); });
  const prim = mesh.listPrimitives().find(p => p.getAttribute('JOINTS_0'));
  const P = prim.getAttribute('POSITION'), UV = prim.getAttribute('TEXCOORD_0'), J = prim.getAttribute('JOINTS_0'), W = prim.getAttribute('WEIGHTS_0'), I = prim.getIndices().getArray(), n = P.getCount();
  const tex = prim.getMaterial().getBaseColorTexture();
  const { data, info } = await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const tw = info.width, th = info.height, NT = tw * th;
  // ── en cada vértice: dónde está y cuánto pesa en él cada grupo de huesos ──
  const PS = new Float32Array(n * 3), WG = new Float32Array(n * NG), UVs = new Float32Array(n * 2), j4 = [0, 0, 0, 0], w4 = [0, 0, 0, 0], p3 = [0, 0, 0], uv = [0, 0];
  let y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) {
    P.getElement(i, p3); PS.set(p3, i * 3); y0 = Math.min(y0, p3[1]); y1 = Math.max(y1, p3[1]);
    UV.getElement(i, uv); UVs[i * 2] = uv[0]; UVs[i * 2 + 1] = uv[1];
    J.getElement(i, j4); W.getElement(i, w4); let s = 0; for (let k = 0; k < 4; k++) s += w4[k];
    for (let k = 0; k < 4; k++) { const g = grupoDe[j4[k]]; if (g >= 0) WG[i * NG + g] += w4[k] / (s || 1); }
  }
  const yTobillo = ((jpos.LeftFoot?.y ?? y0) + (jpos.RightFoot?.y ?? y0)) / 2;
  const H = y1 - y0, cab = jpos.Head, cue = jpos.Neck, yHombro = (jpos.LeftArm.y + jpos.RightArm.y) / 2, xHombro = (Math.abs(jpos.LeftArm.x) + Math.abs(jpos.RightArm.x)) / 2;
  // ── a la textura: cada punto, con lo del triángulo que lo cubre (posición y pesos, por baricéntricas) ──
  const cubre = new Uint8Array(NT), TP = new Float32Array(NT * 3), TW = new Float32Array(NT * NG);
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2];
    const ax = UVs[a * 2] * tw - 0.5, ay = UVs[a * 2 + 1] * th - 0.5, bx = UVs[b * 2] * tw - 0.5, by = UVs[b * 2 + 1] * th - 0.5, cx = UVs[c * 2] * tw - 0.5, cy = UVs[c * 2 + 1] * th - 0.5;
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-12) continue;
    const xa = Math.max(0, Math.floor(Math.min(ax, bx, cx))), xb = Math.min(tw - 1, Math.ceil(Math.max(ax, bx, cx))), ya = Math.max(0, Math.floor(Math.min(ay, by, cy))), yb = Math.min(th - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      let l1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / den, l2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / den, l3 = 1 - l1 - l2;
      const e = -0.02; if (l1 < e || l2 < e || l3 < e) continue;   // (un poco de margen: los puntos del borde de cada isla)
      l1 = Math.max(0, l1); l2 = Math.max(0, l2); l3 = Math.max(0, l3); const s = l1 + l2 + l3; l1 /= s; l2 /= s; l3 /= s;
      const q = y * tw + x; cubre[q] = 1;
      for (let k = 0; k < 3; k++) TP[q * 3 + k] = l1 * PS[a * 3 + k] + l2 * PS[b * 3 + k] + l3 * PS[c * 3 + k];
      for (let g = 0; g < NG; g++) TW[q * NG + g] = l1 * WG[a * NG + g] + l2 * WG[b * NG + g] + l3 * WG[c * NG + g];
    }
  }
  const L = new Float32Array(NT * 3);
  for (let q = 0; q < NT; q++) { const c = lab(data[q * 3] / 255, data[q * 3 + 1] / 255, data[q * 3 + 2] / 255); L[q * 3] = c[0]; L[q * 3 + 1] = c[1]; L[q * 3 + 2] = c[2]; }
  const w = (q, k) => TW[q * NG + G[k]], px = (q) => TP[q * 3], py = (q) => TP[q * 3 + 1], pz = (q) => TP[q * 3 + 2];
  // ── los ojos y la boca, fuera del pelo: el iris castaño se parecía al pelo, y los dientes y el bigote, al de los abuelos.
  // Los ojos, en todos a unos 0,07 H por encima del hueso de la cabeza (medido en cada uno con una regla pintada en la cara); donde
  // se ve bien lo blanco del ojo (los niños, los de quince años y la mujer), en su sitio exacto ──
  let zFrente = -Infinity; for (let q = 0; q < NT; q++) if (cubre[q] && w(q, 'hd') > 0.6 && py(q) > cab.y && py(q) < cab.y + 0.08 * H) zFrente = Math.max(zFrente, pz(q));
  const hs = (jpos.HeadTop_End ? jpos.HeadTop_End.y : y1) - cab.y, grande = hs > 0.18 * H, delante = (q) => pz(q) > cab.z + 0.4 * (zFrente - cab.z);
  const ojos = [-1, 1].map(sg => {
    const c = []; for (let q = 0; q < NT; q++) if (cubre[q] && w(q, 'hd') > 0.5 && pz(q) > cab.z + 0.5 * (zFrente - cab.z) && Math.sign(px(q)) === sg && Math.abs(px(q)) > 0.015 * H && Math.abs(px(q)) < 0.05 * H && py(q) > cab.y + 0.05 * H && py(q) < cab.y + 0.082 * H && L[q * 3] > 62 && Math.hypot(L[q * 3 + 1], L[q * 3 + 2]) < 20) c.push(q);
    return c.length > 15 ? { x: mediana(c.map(px)), y: mediana(c.map(py)), n: c.length } : { x: sg * 0.03 * H, y: cab.y + 0.074 * H, n: 0 };
  });
  const RX = (grande ? 0.03 : 0.021) * H, RY = (grande ? 0.026 : 0.014) * H, ojoY = (ojos[0].y + ojos[1].y) / 2;
  const enCara = (q) => {
    if (pz(q) > cue.z && py(q) < cab.y - 0.015 * H && Math.abs(px(q)) < 0.09 * H && L[q * 3] > 70) return true;   // (los cuellos blancos de la blusa y de la camisa de los abuelos)
    if (!delante(q)) return false;
    for (const o of ojos) if (((px(q) - o.x) / RX) ** 2 + ((py(q) - o.y) / RY) ** 2 < 1) return true;
    if (Math.abs(px(q)) < 0.055 * H && py(q) < ojoY - 0.022 * H && py(q) > cab.y - 0.06 * H) return true;   // (la nariz, la boca, el bigote y la barba)
    return py(q) < cab.y - 0.015 * H && Math.abs(px(q)) < 0.055 * H;   // (y por debajo de la barbilla)
  };
  // (la cara de las chicas jóvenes, entera fuera del pelo: por delante, de la barbilla a justo encima de las cejas y entre las orejas; el
  // flequillo, por encima, y los mechones de los lados, sí se tiñen)
  const caraJoven = (q) => JOVEN && delante(q) && py(q) < ojoY + 0.02 * H && py(q) > cab.y - 0.08 * H && Math.abs(px(q)) < 0.055 * H;
  // ── las tres partes, por la posición y los huesos ──
  const zona = (q) => {
    const detras = pz(q) < cue.z;
    const arriba = w(q, 'tr') + w(q, 'sh') + w(q, 'ar') + w(q, 'nk') + (detras && py(q) < cab.y ? w(q, 'hd') : 0) + w(q, 'hp') + w(q, 'hn');   // (la capucha, detrás del cuello; el bajo, con la cadera; los puños, con la mano)
    const abajo = w(q, 'hp') + w(q, 'ul') + w(q, 'lg') + (py(q) > yTobillo + 0.012 * H ? w(q, 'ft') : 0);   // (el bajo del pantalón sobre el tobillo, que mueve el pie; el zapato, no)
    const pelo = enCara(q) || caraJoven(q) ? 0 : w(q, 'hd') + (detras ? w(q, 'nk') : 0) + (detras && py(q) > yHombro - 0.25 * H ? w(q, 'tr') + w(q, 'sh') : 0);   // (la nuca y la coleta, por detrás; por delante, el cuello blanco de la camisa de los abuelos se parecía a su pelo)
    // (los jóvenes con la camiseta de los pelotaris —publico_joven_*, 15 dic 2026—: la camiseta no se tiñe nunca; el pelo y el pantalón, sí)
    return [SIN_PELO ? 0 : Math.min(1, pelo), SIN_ARRIBA ? 0 : Math.min(1, arriba), Math.min(1, abajo)];
  };
  // ── el color de cada parte: el más repetido (casillas de Lab de 8 en 8) donde seguro que es esa parte, y la mediana de esa casilla y las de al lado ──
  const refDe = (sel) => {
    const cas = new Map(), kc = (q) => [0, 1, 2].map(k => Math.floor(L[q * 3 + k] / 8));
    const qs = []; for (let q = 0; q < NT; q++) if (cubre[q] && sel(q)) { qs.push(q); const k = kc(q).join(','); cas.set(k, (cas.get(k) || 0) + 1); }
    if (!qs.length) return null;
    const mejor = [...cas.entries()].sort((x, y) => y[1] - x[1])[0][0].split(',').map(Number);
    const en = qs.filter(q => kc(q).every((v, k) => Math.abs(v - mejor[k]) <= 1));
    return [0, 1, 2].map(k => mediana(en.map(q => L[q * 3 + k])));
  };
  const REF = [
    // (el pelo: la parte de atrás de la cabeza, a la altura de las orejas; por encima, al abuelo le tapa la boina)
    refDe(q => w(q, 'hd') > 0.6 && pz(q) < cab.z - 0.02 * H && py(q) > cab.y && py(q) < cab.y + 0.06 * H),
    // (la prenda de arriba: el pecho, por delante, entre las axilas y el cuello)
    refDe(q => w(q, 'tr') + w(q, 'sh') > 0.6 && pz(q) > cue.z && py(q) > yHombro - 0.22 * H && py(q) < yHombro - 0.04 * H && Math.abs(px(q)) < 0.6 * xHombro),
    // (el pantalón: los muslos)
    refDe(q => w(q, 'ul') > 0.6),
  ];
  // (la piel: las mejillas. Un punto que se parece más a la piel que a una prenda no es de esa prenda: la frente en sombra, junto al
  // flequillo de la niña, se parecía a su pelo castaño. En el pelo, solo en la cara: los mechones claros del chico se parecían a la piel)
  const PIEL = refDe(q => w(q, 'hd') > 0.6 && delante(q) && py(q) > cab.y + 0.02 * H && py(q) < ojoY - 0.025 * H && Math.abs(px(q)) > 0.02 * H && Math.abs(px(q)) < 0.045 * H);
  // (cuánto se parece: la luz pesa poco: el pelo trae mechones claros y oscuros, y las prendas, el bajo y los puños más oscuros)
  const LUZ = [0.35, 0.35, 0.35], D0 = [14, 14, 14], D1 = [26, 28, 28];
  const M = new Float32Array(NT * 3), lumS = [0, 0, 0], lumN = [0, 0, 0];
  for (let q = 0; q < NT; q++) {
    if (!cubre[q]) continue;
    const z = zona(q); let mejor = -1, dMin = Infinity; const pa = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      if (!REF[k] || z[k] < 0.05) continue;
      const d = Math.hypot((L[q * 3] - REF[k][0]) * LUZ[k], L[q * 3 + 1] - REF[k][1], L[q * 3 + 2] - REF[k][2]);
      pa[k] = (d <= D0[k] ? 1 : d >= D1[k] ? 0 : 1 - (d - D0[k]) / (D1[k] - D0[k])) * Math.min(1, (z[k] - 0.05) / 0.15);   // (con poco peso basta: en el bajo de la camiseta, la cadera y el muslo se reparten el peso, y la prenda se quedaba a medio teñir)
      if (pa[k] > 0 && d < dMin) { dMin = d; mejor = k; }
    }
    if (mejor < 0) continue;
    if (PIEL && (mejor !== 0 || delante(q)) && Math.hypot((L[q * 3] - PIEL[0]) * LUZ[mejor], L[q * 3 + 1] - PIEL[1], L[q * 3 + 2] - PIEL[2]) < dMin) continue;
    M[q * 3 + mejor] = pa[mejor];
    if (pa[mejor] > 0.9) { lumS[mejor] += 0.2126 * lin(data[q * 3] / 255) + 0.7152 * lin(data[q * 3 + 1] / 255) + 0.0722 * lin(data[q * 3 + 2] / 255); lumN[mejor]++; }
  }
  // (fuera de las islas, lo de al lado: si no, en las costuras de la textura asomaba el color de siempre)
  let borde = cubre.slice();
  for (let it = 0; it < 6; it++) {
    const nuevo = borde.slice();
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
      const q = y * tw + x; if (borde[q]) continue; let s0 = 0, s1 = 0, s2 = 0, c = 0;
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const xx = x + ox, yy = y + oy; if (xx < 0 || yy < 0 || xx >= tw || yy >= th) continue; const r = yy * tw + xx; if (!borde[r]) continue; s0 += M[r * 3]; s1 += M[r * 3 + 1]; s2 += M[r * 3 + 2]; c++; }
      if (c) { M[q * 3] = s0 / c; M[q * 3 + 1] = s1 / c; M[q * 3 + 2] = s2 / c; nuevo[q] = 1; }
    }
    borde = nuevo;
  }
  const out = Buffer.alloc(NT * 3); for (let q = 0; q < NT * 3; q++) out[q] = Math.round(Math.min(1, Math.max(0, M[q])) * 255);
  await sharp(out, { raw: { width: tw, height: th, channels: 3 } }).webp({ lossless: true }).toFile(`${DIR}/${nombre}-tinte.webp`);
  const tinteL = [0, 1, 2].map(k => +Math.max(0.004, lumS[k] / (lumN[k] || 1)).toFixed(4));
  mesh.setExtras({ ...mesh.getExtras(), tinteL });
  await io.write(`${DIR}/${nombre}.glb`, doc);
  console.log(nombre, 'ojos', ojos.map(o => `${(o.x / H).toFixed(3)},${((o.y - cab.y) / H).toFixed(3)}${o.n ? '' : '?'}`).join(' '), '| piel', PIEL?.map(v => v.toFixed(0)).join(' '), '| pelo', REF[0]?.map(v => v.toFixed(0)).join(' '), lumN[0], '| arriba', REF[1]?.map(v => v.toFixed(0)).join(' '), lumN[1], '| abajo', REF[2]?.map(v => v.toFixed(0)).join(' '), lumN[2], '| claridad', tinteL.join(' '));
  if (process.env.DEBUG) {
    const o = Buffer.from(data), COL = [[255, 0, 255], [0, 220, 0], [0, 90, 255]];
    for (let q = 0; q < NT; q++) for (let k = 0; k < 3; k++) if (M[q * 3 + k] > 0.05) { const a = M[q * 3 + k] * 0.75; for (let c = 0; c < 3; c++) o[q * 3 + c] = Math.round(o[q * 3 + c] * (1 - a) + COL[k][c] * a); }
    await sharp(o, { raw: { width: tw, height: th, channels: 3 } }).resize(1024, 1024, { kernel: 'nearest' }).png().toFile(`${process.env.DEBUG}/${nombre}-tinte.png`);
  }
}
