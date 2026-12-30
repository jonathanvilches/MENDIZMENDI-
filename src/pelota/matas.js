// Las matas de hierba de alrededor de un frontón: las que salen al pie de los muros y de las casas, donde nadie pisa, y las de los
// rodales verdes. Son de verdad —cada una, su puñado de briznas que se mecen con el viento—, todas en una sola pieza repetida: un
// dibujo más para la tarjeta gráfica. Ni en la cancha ni delante de una puerta (30 dic 2026; el autor: «añadir más texturas y
// realismo a los frontones y a lo que lo rodea»).
import { VIENTO } from '../world/viento.js';

const CANCHA = { x0: -6.4, x1: 12.2, z0: -1.4, z1: 37 }, CENTRO = [3, 15], LEJOS = 34;
const enCancha = (x, z) => x > CANCHA.x0 && x < CANCHA.x1 && z > CANCHA.z0 && z < CANCHA.z1;
/** Una mata de un metro de alto (luego se encoge): briznas en abanico, oscuras por abajo y claras por la punta */
function mata(T, r, briznas) {
  const pos = [], nor = [], col = [], idx = [];
  for (let i = 0; i < briznas; i++) { const a = i / briznas * 6.283 + r() * 0.8, h = 0.55 + r() * 0.45, abre = 0.22 + r() * 0.5, an = 0.07 + r() * 0.05, cx = Math.cos(a), cz = Math.sin(a), b = pos.length / 3, d0 = r() * 0.16;
    for (const [t, w] of [[0, 1], [0.55, 0.75], [1, 0]]) { const s = d0 + abre * t * t, y = h * (t - 0.18 * t * t * abre); for (const q of w ? [-1, 1] : [0]) { pos.push(cx * s - cz * an * w * q, y, cz * s + cx * an * w * q); nor.push(cx * 0.35, 0.94, cz * 0.35); const k = 0.36 + 0.78 * t; col.push(k, k, k * (1 - 0.2 * t)); } }
    idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
const mece = (m) => { m.onBeforeCompile = (sh) => { sh.uniforms.uT = VIENTO.uT; sh.uniforms.uWind = VIENTO.uWind; sh.uniforms.uDir = VIENTO.uDir;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT, uWind; uniform vec2 uDir;').replace('#include <begin_vertex>', `#include <begin_vertex>
  #ifdef USE_INSTANCING
  { vec2 qP = instanceMatrix[3].xz; float qO = sin(uT * 1.7 + dot(qP, vec2(0.31, 0.23))) * 0.6 + sin(uT * 4.1 + dot(qP, vec2(1.7, 1.1))) * 0.25 + 0.5; transformed.xz += (uDir * mat2(instanceMatrix[0].xz, instanceMatrix[2].xz) / dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz)) * (qO * position.y * position.y * 0.16 * uWind * length(instanceMatrix[0].xyz)); }
  #endif`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(vNormal);'); };   // (la brizna se ilumina igual por las dos caras)
  m.customProgramCacheKey = () => 'matas'; return m; };

/** Siembra las matas. obra: los rectángulos de casas y muros (lugar.js obraDe, a ras de fachada); lugar: su lista, para las puertas y la
 *  hierba; seca: lo agostada que está (0 a 1). Devuelve la pieza, con siembra(imagen, R): las del verde de la foto del suelo, cuando llega */
export function matas(T, M, g, { obra, lugar = [], azar, ligero, seca = 0.3 }) {
  const r = azar, MAX = ligero ? 260 : 800, tipos = [mata(T, r, ligero ? 6 : 9), mata(T, r, ligero ? 5 : 8)], sitios = [];
  const dentro = (x, z, m) => obra.some(o => { const dx = x - o.cx, dz = z - o.cz; return Math.abs(dx * o.ux + dz * o.uz) < o.hl + m && Math.abs(-dx * o.uz + dz * o.ux) < o.hw + m; });
  const vale = (x, z) => !enCancha(x, z) && Math.hypot(x - CENTRO[0], z - CENTRO[1]) < LEJOS;
  // (al pie de cada muro: a corros, que ni salen en fila ni cada tanto)
  for (const o of obra) { if (o.que === 'cancha' || (lugar[o.i]?.y || 0) > 0.05) continue; const p = lugar[o.i] || {}, hw = o.que === 'muro' ? o.hw - 0.1 : o.hw, puertas = (p.huecos || []).filter(h => h[4] === 'p' || h[4] === 'pt' || h[4] === 'a');
    for (const [L, W, giro] of [[o.hl, hw, 1], [o.hl, hw, -1], [hw, o.hl, 2], [hw, o.hl, -2]]) for (let u = -L + 0.1, racha = 0; u < L; u += 0.1 + r() * 0.22) {
      if (racha <= 0) { u += 0.4 + r() * 2.8; racha = 2 + Math.floor(r() * 7); } racha--; if (u > L) break; const s = Math.sign(giro), v = s * (W + 0.03 + r() * r() * 0.16), [a, b] = Math.abs(giro) === 1 ? [u, v] : [v, u];
      if (giro === 1 && puertas.some(h => Math.abs(h[0] - (u + o.hl)) < h[2] / 2 + 0.35)) continue;   // (delante de la puerta, no)
      const x = o.cx + a * o.ux - b * o.uz, z = o.cz + a * o.uz + b * o.ux; if (vale(x, z) && !dentro(x, z, -0.01)) sitios.push([x, z, 0.16 + r() * r() * 0.34, 0]); } }
  // (y sueltas, por los trozos de hierba)
  for (const p of lugar) { if (p.t !== 'suelo' || (p.tipo || 'hierba') !== 'hierba' || (p.y || 0) > 0.05) continue; const w = Math.abs(p.x1 - p.x0), d = Math.abs(p.z1 - p.z0); for (let i = 0, n = Math.min(400, w * d * 0.6); i < n; i++) { const x = Math.min(p.x0, p.x1) + r() * w, z = Math.min(p.z0, p.z1) + r() * d; if (vale(x, z) && !dentro(x, z, 0.1)) sitios.push([x, z, 0.12 + r() * 0.16, p.color || '#6f9a44']); } }
  const mat = mece(M({ vertexColors: true, roughness: 0.95, side: T.DoubleSide })), G = new T.Group(); G.name = 'matas'; g.add(G);
  const piezas = tipos.map(geo => { const m = new T.InstancedMesh(geo, mat, MAX / 2); m.name = 'matas'; m.userData.blando = true; m.count = 0; m.receiveShadow = true; m.frustumCulled = false; G.add(m); return m; });
  const q = new T.Object3D(), c = new T.Color(), verde = new T.Color('#6f9040'), paja = new T.Color('#b3a263');
  const planta = (lista) => { for (const [x, z, h, prado] of lista) { const m = piezas[r() < 0.5 ? 0 : 1]; if (m.count >= MAX / 2) continue; q.position.set(x, -0.02, z); q.rotation.set(0, r() * 6.283, 0); q.scale.setScalar(h * (prado ? 1 : 1.1)); q.updateMatrix(); m.setMatrixAt(m.count, q.matrix); m.setColorAt(m.count, (prado ? c.set(prado).lerp(paja, r() * 0.12) : c.copy(verde).lerp(paja, Math.min(1, seca * (0.4 + r() * 1.4)))).multiplyScalar((prado ? 1.15 : 0.8) + r() * 0.35)); m.count++; }
    for (const m of piezas) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };
  const cerca = (a, b) => Math.hypot(a[0] - CENTRO[0], a[1] - CENTRO[1]) - Math.hypot(b[0] - CENTRO[0], b[1] - CENTRO[1]);
  planta(sitios.sort(cerca).slice(0, Math.round(MAX * 0.6)));
  // (la foto del suelo: donde es verde, hierba. R: los metros que abarca, del centro (2, 17) a cada lado)
  G.userData.siembra = (img, R) => { try { const N = 168, cv = document.createElement('canvas'); cv.width = cv.height = N; const k = cv.getContext('2d', { willReadFrequently: true }); k.drawImage(img, 0, 0, N, N); const D = k.getImageData(0, 0, N, N).data, L = []; cv.width = 1;
    for (let i = 0; i < 5000 && L.length < MAX * 0.7; i++) { const q = 7 + r() * (LEJOS - 7), a0 = r() * 6.283, x = CENTRO[0] + Math.cos(a0) * q, z = CENTRO[1] + Math.sin(a0) * q; if (!vale(x, z) || Math.abs(x - 2) > R || Math.abs(z - 17) > R) continue; const px = Math.floor((x - 2 + R) / (2 * R) * N), py = N - 1 - Math.floor((z - 17 + R) / (2 * R) * N), o = (py * N + px) * 4, [a, b, e] = [D[o], D[o + 1], D[o + 2]]; if (b < Math.max(a, e) * 1.1 || dentro(x, z, 0.15)) continue; L.push([x, z, 0.10 + r() * 0.16, `rgb(${a},${b},${e})`]); }
    planta(L.sort(cerca)); } catch (e) { console.warn('[lugar] matas', e); } };
  return G;
}
