// La pelota de la pelota a mano, como las de verdad: cuero blanco curtido por el uso —el polvo del suelo, el verde y el gris que se le pegan de las paredes, el poro— con su
// marca de tinta, y la costura en forma de ocho: un hilo fino que apenas asoma, cosido en onda y hundido en el cuero. Todo va pintado en la esfera, con su relieve, y no en
// piezas aparte: así nada sobresale del borde y, de lejos, la costura se funde con el cuero como en una pelota de verdad (31 dic 2026; el autor: «La pelota es muy poco real
// ahora» y «se ve demasiado la costura en el juego»: eran un tubo oscuro y 108 puntadas gordas en relieve, que a diez metros seguían marcándose y centelleaban al girar).
// En dibujo (SVG), para los menús y el cestaño, la misma pelota.
import { QUALITY } from '../util/quality.js';
const CUERO = '#f1ede2', CUERO_OSCURO = '#c3bcaa', HILO = '#a8946f', SURCO = '#8f8470', TINTA = '#2a2420';
// el color de la pelota para comprobar que se ve contra las paredes (fronton.js): el del cuero
export const COLOR_BOLA = CUERO;
// LA PELOTA, SIEMPRE BLANCA Y DESGASTADA (30 dic 2026; el autor, con dos fotos: «asegúrate de revisar que no haya pelotas de color marrón. Las pelotas siempre suelen ser de color blanco, desgastado»).
// Un día fue de cuatro cueros —tres, de naranja a marrón—, según cuál se distinguiera mejor en cada frontón (29 dic: «También es importante el color de la pelota según el frontón… para mejorar la
// visualización»). Ahora es la misma en todos, y donde el fondo es tan claro como ella lleva un cerco: una sombra suave a su alrededor, tanto más marcada cuanto menos se vea. Se mira contra todo lo que
// tiene detrás en un tanto —el frontis, la pared izquierda y el suelo, más y menos iluminados— y manda el peor de los tres. Lo vigila tools/frontones-enteros.mjs
const lineal = (h) => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
// (OKLab: la distancia entre dos colores tal como los distingue el ojo; con 0,1 ya se ven, con 0,25, de sobra)
const ojo = ([r, g, b]) => { const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; };
/** Cuánto cerco lleva la pelota en ese frontón, de 0 (se ve de sobra) a 1 (el fondo es tan claro como ella). look: los colores de la cancha; tipo: en la plaza libre no hay pared izquierda */
export function cercoPara(look, tipo) {
  const P = look.stonePaleta?.length ? look.stonePaleta : [look.stone || look.frontis], piedra = P.map(lineal).reduce((a, c) => a.map((v, i) => v + c[i] / P.length), [0, 0, 0]), b = ojo(lineal(CUERO)); let peor = 9;
  for (const c of [piedra, tipo === 'plaza' ? null : lineal(look.wall), lineal(look.floor)]) if (c) for (const luz of [0.75, 1, 1.3]) { const q = ojo(c.map(v => Math.min(1, v * luz))); peor = Math.min(peor, Math.hypot(b[0] - q[0], b[1] - q[1], b[2] - q[2])); }
  return Math.max(0, Math.min(1, (0.26 - peor) / 0.1));
}

// la costura sobre una esfera de radio 1: la curva del ocho (la de las pelotas de béisbol y de tenis), en t de 0 a 2π
const B = 0.27, K = 2 * Math.sqrt(B * (1 - B));
const curva = (t) => [(1 - B) * Math.cos(t) + B * Math.cos(3 * t), (1 - B) * Math.sin(t) - B * Math.sin(3 * t), K * Math.sin(2 * t)];

// LA PELOTA PINTADA: el color y el relieve, a la vez, en la proyección de la esfera (equirectangular). Píxel a píxel, sin lienzo: en el iPhone, cuando Safari se queda sin
// memoria para lienzos (tiene un tope para todos juntos), un lienzo nuevo sale vacío sin avisar, la textura sube en negro y la pelota se veía negra (el autor, 19 dic 2026:
// «la pelota se ve negra»). Los píxeles se guardan y cada partido hace sus texturas con ellos.
let pintada = null;   // { px, rl, W, H }: 512 × 256 en el móvil y el doble en el ordenador
// (el azar de siempre —la misma pelota en todos los partidos— y un ruido suave en el espacio: sin corte donde la imagen da la vuelta ni pellizcos en los polos)
const dado = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ruido = (x, y, z) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = w * w * (3 - 2 * w), m = (p, q, t) => p + (q - p) * t;
  return m(m(m(dado(i, j, k), dado(i + 1, j, k), a), m(dado(i, j + 1, k), dado(i + 1, j + 1, k), a), b), m(m(dado(i, j, k + 1), dado(i + 1, j, k + 1), a), m(dado(i, j + 1, k + 1), dado(i + 1, j + 1, k + 1), a), b), c);
};
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function pinta() {
  if (pintada) return pintada;
  const W = QUALITY === 'low' ? 512 : 1024, H = W / 2, n = W * H, hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), col = new Float32Array(n * 3), alto = new Float32Array(n);
  // (a qué distancia de la costura cae cada píxel, de qué lado y por dónde del recorrido: solo cerca de ella. La curva, tumbada: así no pasa por los polos, donde la imagen se estira)
  const cerca = new Float32Array(n).fill(9), lado = new Float32Array(n), por = new Float32Array(n), ANCHO = 0.11, PASOS = 1600, V = [];
  for (let i = 0; i <= PASOS; i++) { const [x, y, z] = curva((i / PASOS) * Math.PI * 2), l = Math.hypot(x, y, z); V.push([x / l, z / l, y / l]); }
  let largo = 0; const L = V.map((c, i) => (i ? (largo += Math.hypot(c[0] - V[i - 1][0], c[1] - V[i - 1][1], c[2] - V[i - 1][2])) : 0));
  const punto = (x, y) => { const f = ((x + 0.5) / W) * Math.PI * 2, t = ((y + 0.5) / H) * Math.PI, q = Math.sin(t); return [-Math.cos(f) * q, Math.cos(t), Math.sin(f) * q]; };
  const PT = new Float32Array(n * 3); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) PT.set(punto(x, y), (y * W + x) * 3);
  for (let i = 0; i < PASOS; i++) {
    const c = V[i], d = V[i + 1], tx = d[0] - c[0], ty = d[1] - c[1], tz = d[2] - c[2], tl = Math.hypot(tx, ty, tz), nx = (ty * c[2] - tz * c[1]) / tl, ny = (tz * c[0] - tx * c[2]) / tl, nz = (tx * c[1] - ty * c[0]) / tl;
    const t = Math.acos(c[1]), f = (Math.atan2(c[2], -c[0]) + Math.PI * 2) % (Math.PI * 2), cy = (t / Math.PI) * H, cx = (f / (Math.PI * 2)) * W, ry = Math.ceil((ANCHO / Math.PI) * H), rx = Math.ceil(ry / Math.sin(t)) + 1;
    for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(H - 1, cy + ry); y++) for (let u = Math.floor(cx - rx); u <= cx + rx; u++) {
      const o = y * W + ((u % W) + W) % W, k = o * 3, dx = PT[k] - c[0], dy = PT[k + 1] - c[1], dz = PT[k + 2] - c[2], q = Math.sqrt(dx * dx + dy * dy + dz * dz); if (q < cerca[o]) { cerca[o] = q; lado[o] = dx * nx + dy * ny + dz * nz; por[o] = L[i]; } }
  }
  const claro = hex(CUERO), hueso = [214, 202, 174], polvo = [158, 151, 136], verde = [140, 158, 142], hilo = hex(HILO), surco = hex(SURCO), poro = [120, 113, 98], ONDAS = Math.round(largo / 0.125);
  for (let o = 0; o < n; o++) {
    const k = o * 3, x = PT[k], y = PT[k + 1], z = PT[k + 2], c = [claro[0], claro[1], claro[2]], mezcla = (q, a) => { for (let e = 0; e < 3; e++) c[e] += (q[e] - c[e]) * a; };
    // el cuero: marfil por donde más se agarra, el polvo del suelo en manchas y, a trozos, el verde de las paredes; y el poro, fino y repartido a corros
    const g = ruido(x * 1.7 + 9, y * 1.7 + 4, z * 1.7 + 2), m = ruido(x * 4.3 + 31, y * 4.3 + 7, z * 4.3 + 19) * 0.62 + ruido(x * 11 + 3, y * 11 + 40, z * 11 + 8) * 0.38, v = ruido(x * 2.6 + 51, y * 2.6 + 17, z * 2.6 + 33), p = ruido(x * 46 + 5, y * 46 + 60, z * 46 + 70), fino = ruido(x * 90 + 80, y * 90 + 12, z * 90 + 44);
    mezcla(hueso, 0.34 * suave(0.35, 0.8, g)); mezcla(polvo, 0.34 * suave(0.46, 0.8, m)); mezcla(verde, 0.32 * suave(0.6, 0.84, v) * (0.4 + 0.6 * m)); mezcla(poro, 0.26 * suave(0.66, 0.88, p) * suave(0.3, 0.7, m + (g - 0.5) * 0.5));
    let h = (fino - 0.5) * 0.06 - 0.1 * suave(0.66, 0.88, p);
    // la costura: los dos cueros se hunden hacia la junta, que guarda la suciedad, y el hilo la cruza en onda, casi del color del cuero
    const q = cerca[o]; if (q < ANCHO) { const s = lado[o], onda = 0.017 * Math.sin((por[o] / largo) * Math.PI * 2 * ONDAS), th = 1 - suave(0.006, 0.017, Math.abs(s - onda)), junta = 1 - suave(0.004, 0.013, Math.abs(s));
      mezcla(polvo, 0.2 * (1 - suave(0.02, 0.09, q))); mezcla(surco, 0.45 * junta); mezcla(hilo, 0.62 * th * (0.8 + 0.4 * fino)); h += -1.1 * (1 - suave(0, 0.055, q)) + 0.75 * th; }
    const luz = 1 + (fino - 0.5) * 0.05; col[k] = c[0] * luz; col[k + 1] = c[1] * luz; col[k + 2] = c[2] * luz; alto[o] = h;
  }
  // (rozaduras: rayitas finas, de los golpes contra la pared; y la marca de tinta de quien la eligió, una cruz pequeña a boli)
  const pon = (x, y, c, a) => { y = Math.round(y); if (y < 0 || y >= H) return; const k = (y * W + ((Math.round(x) % W) + W) % W) * 3; for (let e = 0; e < 3; e++) col[k + e] += (c[e] - col[k + e]) * a; }, E = W / 512;
  for (let i = 0; i < 22; i++) { const x = dado(i, 1, 5) * W, y = H * (0.22 + dado(i, 2, 5) * 0.56), a = dado(i, 3, 5) * Math.PI, l = (3 + dado(i, 4, 5) * 9) * E; for (let t = 0; t <= l; t += 0.7) pon(x + Math.cos(a) * t, y + Math.sin(a) * t, poro, 0.22 * (1 - t / l)); }
  const tinta = hex(TINTA), mx = W * 0.47, my = H * 0.52; for (let v = -6 * E; v <= 6 * E; v++) for (let u = -6 * E; u <= 6 * E; u++) { const d = Math.min(Math.abs(u) <= 4.6 * E ? Math.abs(v + u * 0.12) : 9, Math.abs(v) <= 4.2 * E ? Math.abs(u - v * 0.1) : 9) / E; const a = Math.max(0, Math.min(1, 1.25 - d)) * 0.82; if (a) pon(mx + u, my + v, tinta, a); }
  // (del relieve, hacia dónde mira cada punto. Las filas, al revés: en una textura de datos la primera es la de abajo)
  const px = new Uint8Array(n * 4), rl = new Uint8Array(n * 4), F = W / 512 * 0.9;
  for (let y = 0; y < H; y++) { const q = Math.max(0.2, Math.sin(((y + 0.5) / H) * Math.PI)); for (let x = 0; x < W; x++) {
    const i = y * W + x, k = i * 3, o = ((H - 1 - y) * W + x) * 4, gx = (alto[y * W + (x + 1) % W] - alto[y * W + (x + W - 1) % W]) * F / q, gy = (alto[Math.max(0, y - 1) * W + x] - alto[Math.min(H - 1, y + 1) * W + x]) * F, l = Math.hypot(gx, gy, 1);
    for (let e = 0; e < 3; e++) px[o + e] = Math.max(0, Math.min(255, col[k + e])); px[o + 3] = 255; rl[o] = 127.5 - (gx / l) * 127.5; rl[o + 1] = 127.5 - (gy / l) * 127.5; rl[o + 2] = 127.5 + 127.5 / l; rl[o + 3] = 255; } }
  return (pintada = { px, rl, W, H });
}
/** Una textura de la pelota con esos píxeles (nueva cada vez: quien la usa la suelta al acabar) */
function textura(T, px, color) {
  const t = new T.DataTexture(px, pintada.W, pintada.H, T.RGBAFormat); if (color) t.colorSpace = T.SRGBColorSpace;
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

/** La pelota en 3D, de radio R: { group, mat } (mat, el material del cuero, para el brillo cuando se puede golpear).
 *  M: la fábrica de materiales de quien la usa (la de la cancha guarda sus materiales para soltarlos al final) */
export function bolaMalla(THREE, R, M = (o) => new THREE.MeshStandardMaterial(o)) {
  const T = THREE, group = new T.Group(), { px, rl } = pinta();
  const mat = M({ color: '#ffffff', map: textura(T, px, true), normalMap: textura(T, rl, false), roughness: 0.74, metalness: 0, emissive: '#000000' });
  const bola = new T.Mesh(new T.SphereGeometry(R, 40, 28), mat); bola.castShadow = true; group.add(bola);
  return { group, mat };
}

// el cerco: un anillo de sombra que sale del borde de la pelota y se funde hacia fuera. Con sus píxeles, sin lienzo (como el cuero)
let cercoPix = null; const CE = 64, CERCO_R = 1.9;
/** El cerco de una pelota de radio R, siempre de cara a la cámara; y ponCerco, lo marcado que va: k, de 0 a 1 (cercoPara) */
export const ponCerco = (s, k) => { s.material.opacity = 0.72 * k; s.visible = k > 0; };
export function cercoMalla(T, R) {
  if (!cercoPix) { cercoPix = new Uint8Array(CE * CE * 4); for (let y = 0; y < CE; y++) for (let x = 0; x < CE; x++) { const d = Math.hypot(x - CE / 2 + 0.5, y - CE / 2 + 0.5) / (CE / 2) * CERCO_R, f = Math.max(0, Math.min(1, (CERCO_R - d) / (CERCO_R - 1))), o = (y * CE + x) * 4; cercoPix[o] = 34; cercoPix[o + 1] = 40; cercoPix[o + 2] = 38; cercoPix[o + 3] = 255 * f * f * (3 - 2 * f); } }
  const t = new T.DataTexture(cercoPix, CE, CE, T.RGBAFormat); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.setScalar(R * CERCO_R * 2); s.name = 'cerco-pelota'; return s;
}

/** La pelota en dibujo (SVG, 32 × 32): el cuero con su sombra suave, la costura en ocho y sus puntadas. trazo: el color
 *  del aro de alrededor (la clase de pelota en el cestaño) o nada */
let nSvg = 0;
export function bolaSVG(trazo = '') {
  const id = 'bc' + (++nSvg);   // (cada dibujo con su degradado: si se quita uno de la página, los demás no se quedan sin él)
  // (la costura vista de frente: dos arcos que se miran, finos, con el hilo en onda)
  const arco = (s) => { let d = ''; for (let i = 0; i <= 44; i++) { const t = -1.15 + (i / 44) * 2.3, x = 16 + s * (9.6 - 4.4 * Math.cos(t)) + Math.sin(i * 1.45) * 0.42, y = 16 + 11 * Math.sin(t); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d; };
  return `<svg viewBox="0 0 32 32" aria-hidden="true"><defs><radialGradient id="${id}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fdfcf7"/><stop offset=".7" stop-color="${CUERO}"/><stop offset="1" stop-color="${CUERO_OSCURO}"/></radialGradient></defs>`
    + `<circle cx="16" cy="16" r="13" fill="url(#${id})"${trazo ? ` stroke="${trazo}" stroke-width="2.5"` : ''}/>`
    + `<path d="${arco(-1)}${arco(1)}" stroke="${HILO}" stroke-opacity=".8" stroke-width=".9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
