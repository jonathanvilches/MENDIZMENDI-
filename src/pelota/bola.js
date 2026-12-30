// La pelota de la pelota a mano, como las de verdad: cuero color crema, algo gastado y con su marca de tinta, y la costura
// en forma de ocho (como la de una pelota de béisbol, pero más apretada) cosida a mano con un hilo color tabaco. En 3D,
// para la cancha (y para la mano en primera persona, donde se ve de cerca): la esfera con el cuero pintado, el surco de la
// costura y cada puntada en relieve, cruzando el surco en uve. Y en dibujo (SVG), para los menús y el cestaño.
const CUERO = '#efe5cd', CUERO_OSCURO = '#cdbd99', HILO = '#b0874f', SURCO = '#7f6646', TINTA = '#2a2420';
// el color de la pelota para comprobar que se ve contra las paredes (fronton.js): el del cuero
export const COLOR_BOLA = CUERO;
// LA PELOTA, DEL CUERO QUE MEJOR SE VE EN CADA FRONTÓN (29 dic 2026; el autor: «También es importante el color de la pelota según el frontón en el que estamos jugando, para mejorar la
// visualización»). Antes eran dos, el crema y un tostado para las paredes claras (21 dic: «En los frontones como el de Urroz, que son muy blancos, estaría bien que la pelota fuera un poco más
// oscura»), y se miraba solo la pared: en el López, de pared malva y suelo negro, la tostada se perdía en el suelo; en Alloz, de suelo casi blanco, la crema no se veía. Ahora se mira contra todo lo
// que tiene detrás en un tanto —el frontis, la pared izquierda y el suelo, más y menos iluminados— y se coge el cuero que, en el peor de los tres, más se distingue. El claro, el de siempre, si se
// ve bien (BASTA), aunque otro se viera algo más. Lo vigila tools/frontones-enteros.mjs
export const CUEROS = ['#f6f1e6', '#d8641c', '#b8431c', '#7a3018'], BASTA = 0.2;
const lineal = (h) => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
// (OKLab: la distancia entre dos colores tal como los distingue el ojo)
const ojo = ([r, g, b]) => { const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; };
/** Cuánto se distingue un cuero de lo que tiene detrás en ese frontón, en el peor sitio (OKLab: con 0,1 ya se ve; con 0,2, de sobra). look: los colores de la cancha; tipo: en la plaza libre no hay pared izquierda */
export function seDistingue(cuero, look, tipo) {
  const P = look.stonePaleta?.length ? look.stonePaleta : [look.stone || look.frontis], piedra = P.map(lineal).reduce((a, c) => a.map((v, i) => v + c[i] / P.length), [0, 0, 0]), b = ojo(lineal(cuero)); let peor = 9;
  for (const c of [piedra, tipo === 'plaza' ? null : lineal(look.wall), lineal(look.floor)]) if (c) for (const luz of [0.75, 1, 1.3]) { const q = ojo(c.map(v => Math.min(1, v * luz))); peor = Math.min(peor, Math.hypot(b[0] - q[0], b[1] - q[1], b[2] - q[2])); }
  return peor;
}
/** El cuero de la pelota en ese frontón */
export function cueroPara(look, tipo) { const D = CUEROS.map(c => seDistingue(c, look, tipo)); return D[0] >= BASTA ? CUEROS[0] : CUEROS[D.indexOf(Math.max(...D))]; }

// la costura sobre una esfera de radio 1: la curva del ocho (la de las pelotas de béisbol y de tenis), en t de 0 a 2π
const B = 0.27, K = 2 * Math.sqrt(B * (1 - B));
const curva = (t) => [(1 - B) * Math.cos(t) + B * Math.cos(3 * t), (1 - B) * Math.sin(t) - B * Math.sin(3 * t), K * Math.sin(2 * t)];

// el cuero pintado (equirectangular, como lo pide la esfera): manchas suaves de uso, alguna rozadura y una cruz de tinta.
// Pintado a mano, píxel a píxel, sin lienzo: en el iPhone, cuando Safari se queda sin memoria para lienzos (tiene un tope
// para todos juntos), un lienzo nuevo sale vacío sin avisar, la textura sube en negro y la pelota se veía negra (el autor,
// 19 dic 2026: «la pelota se ve negra»). Los píxeles se guardan y cada partido hace su textura con ellos.
let cueroPix = null;
const CW = 512, CH = 256;
function cuero() {
  if (cueroPix) return cueroPix;
  const W = CW, H = CH, f = new Float32Array(W * H * 3), hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const base = hex(CUERO); for (let i = 0; i < W * H; i++) { f[i * 3] = base[0]; f[i * 3 + 1] = base[1]; f[i * 3 + 2] = base[2]; }
  // (mezcla un color con su opacidad sobre el píxel x, y: x da la vuelta, como la esfera)
  const pon = (x, y, c, a) => { y = Math.round(y); if (y < 0 || y >= H || a <= 0) return; x = ((Math.round(x) % W) + W) % W; const k = (y * W + x) * 3; f[k] += (c[0] - f[k]) * a; f[k + 1] += (c[1] - f[k + 1]) * a; f[k + 2] += (c[2] - f[k + 2]) * a; };
  let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // (el grano del cuero: muchas motas pequeñas, claras y oscuras)
  for (let i = 0; i < 2600; i++) { const osc = r() < 0.5, x = r() * W, y = r() * H, d = Math.max(1, Math.round(0.6 + r() * 1.8)); for (let u = 0; u < d; u++) for (let v = 0; v < d; v++) pon(x + u, y + v, osc ? [120, 96, 60] : [255, 252, 240], osc ? 0.07 : 0.09); }
  // (el uso: manchas grandes y difusas, más oscuras)
  for (let i = 0; i < 22; i++) { const x = r() * W, y = H * 0.15 + r() * H * 0.7, rr = 10 + r() * 34, a0 = 0.08 + r() * 0.12;
    for (let v = -rr; v <= rr; v++) for (let u = -rr; u <= rr; u++) { const d = Math.hypot(u, v) / rr; if (d < 1) pon(x + u, y + v, [150, 125, 85], a0 * (1 - d)); } }
  // (rozaduras: rayitas finas, de los golpes contra la pared)
  for (let i = 0; i < 26; i++) { const x = r() * W, y = H * 0.2 + r() * H * 0.6, a = r() * Math.PI, l = 4 + r() * 12; for (let t = 0; t <= l; t += 0.7) pon(x + Math.cos(a) * t, y + Math.sin(a) * t, [110, 88, 58], 0.16); }
  // (la marca de tinta del pelotari, una cruz pequeña, como en las de la foto de los frontones)
  const tinta = hex(TINTA), mx = W * 0.71, my = H * 0.46;
  for (let v = -8; v <= 8; v++) for (let u = -8; u <= 8; u++) { const d = Math.min(Math.abs(u) <= 6 ? Math.abs(v) : 9, Math.abs(v) <= 6 ? Math.abs(u) : 9); pon(mx + u, my + v, tinta, Math.max(0, Math.min(1, 1.6 - d))); }
  // (las filas al revés: en una textura de datos la primera fila es la de abajo)
  const px = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 3, o = ((H - 1 - y) * W + x) * 4; px[o] = f[k]; px[o + 1] = f[k + 1]; px[o + 2] = f[k + 2]; px[o + 3] = 255; }
  return (cueroPix = px);
}
/** La textura del cuero (una nueva cada vez: quien la usa la suelta al acabar) */
export function texCuero(T) {
  const t = new T.DataTexture(cuero(), CW, CH, T.RGBAFormat); t.colorSpace = T.SRGBColorSpace;
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

/** La pelota en 3D, de radio R: { group, mat } (mat, el material del cuero, para el brillo cuando se puede golpear).
 *  M: la fábrica de materiales de quien la usa (la de la cancha guarda sus materiales para soltarlos al final) */
export function bolaMalla(THREE, R, M = (o) => new THREE.MeshStandardMaterial(o), tono = null) {   // (tono: el cuero de ese frontón, cueroPara)
  const T = THREE, group = new T.Group();
  const tex = texCuero(T);
  // (el tono tiñe el cuero pintado: el color que hay que poner para que el crema salga de ese tono)
  const tinte = new T.Color('#ffffff'); if (tono) { const a = new T.Color(tono), c = new T.Color(CUERO); tinte.setRGB(a.r / c.r, a.g / c.g, a.b / c.b); }
  const mat = M({ color: tinte, map: tex, roughness: 0.62, metalness: 0, emissive: '#000000' });
  group.add(new T.Mesh(new T.SphereGeometry(R, 28, 18), mat));
  // el surco de la costura: un tubo fino y oscuro, a ras del cuero
  const pts = []; for (let i = 0; i < 160; i++) { const [x, y, z] = curva((i / 160) * Math.PI * 2); pts.push(new T.Vector3(x, y, z).multiplyScalar(R * 1.002)); }
  const via = new T.CatmullRomCurve3(pts, true);
  group.add(new T.Mesh(new T.TubeGeometry(via, 220, R * 0.026, 6, true), M({ color: SURCO, roughness: 0.85, metalness: 0 })));
  // las puntadas: cada una cruza el surco en diagonal y la siguiente al revés, como una uve (en una sola malla repetida)
  const N = 108, hilo = new T.InstancedMesh(new T.CapsuleGeometry(R * 0.018, R * 0.15, 2, 6), M({ color: HILO, roughness: 0.75, metalness: 0 }), N);
  const p = new T.Vector3(), tg = new T.Vector3(), nrm = new T.Vector3(), lado = new T.Vector3(), d = new T.Vector3(), m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), esc = new T.Vector3(1, 1, 1);
  for (let i = 0; i < N; i++) {
    const u = i / N; via.getPointAt(u, p); via.getTangentAt(u, tg);
    nrm.copy(p).normalize(); lado.crossVectors(tg, nrm).normalize();
    // (a través del surco, inclinada hacia delante o hacia atrás según toque; un poco por encima del cuero)
    const a = (i % 2 ? 1 : -1) * 0.5; d.copy(lado).multiplyScalar(Math.cos(a)).addScaledVector(tg, Math.sin(a)).normalize();
    q.setFromUnitVectors(up, d); p.addScaledVector(nrm, R * 0.012);
    hilo.setMatrixAt(i, m4.compose(p, q, esc));
  }
  hilo.instanceMatrix.needsUpdate = true; hilo.frustumCulled = false;
  group.add(hilo);
  group.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { group, mat };
}

/** La pelota en dibujo (SVG, 32 × 32): el cuero con su sombra suave, la costura en ocho y sus puntadas. trazo: el color
 *  del aro de alrededor (la clase de pelota en el cestaño) o nada */
let nSvg = 0;
export function bolaSVG(trazo = '') {
  const id = 'bc' + (++nSvg);   // (cada dibujo con su degradado: si se quita uno de la página, los demás no se quedan sin él)
  // (la costura vista de frente: dos arcos que se miran, como en la pelota de verdad; las puntadas, rayitas que los cruzan)
  const arco = (s) => { let d = '', ticks = ''; for (let i = 0; i <= 14; i++) { const t = -1.15 + (i / 14) * 2.3, x = 16 + s * (9.6 - 4.4 * Math.cos(t)), y = 16 + 11 * Math.sin(t); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); if (i % 2 && i < 14) { const nx = Math.cos(t) * s, ny = 0.4 * Math.sin(t); ticks += `M${(x - nx * 1.6 - ny).toFixed(1)} ${(y - 1.1).toFixed(1)}L${(x + nx * 1.6 + ny).toFixed(1)} ${(y + 1.1).toFixed(1)}`; } } return [d, ticks]; };
  const [a1, t1] = arco(-1), [a2, t2] = arco(1);
  return `<svg viewBox="0 0 32 32" aria-hidden="true"><defs><radialGradient id="${id}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fbf5e6"/><stop offset=".7" stop-color="${CUERO}"/><stop offset="1" stop-color="${CUERO_OSCURO}"/></radialGradient></defs>`
    + `<circle cx="16" cy="16" r="13" fill="url(#${id})"${trazo ? ` stroke="${trazo}" stroke-width="2.5"` : ''}/>`
    + `<path d="${a1}${a2}" stroke="${SURCO}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`
    + `<path d="${t1}${t2}" stroke="${HILO}" stroke-width="1" fill="none" stroke-linecap="round"/></svg>`;
}
