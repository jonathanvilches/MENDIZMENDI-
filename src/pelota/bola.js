// La pelota de la pelota a mano, como las de verdad: cuero blanco, gastado y con su marca de tinta, y la costura
// en forma de ocho (como la de una pelota de béisbol, pero más apretada) cosida a mano con un hilo color tabaco. En 3D,
// para la cancha (y para la mano en primera persona, donde se ve de cerca): la esfera con el cuero pintado, el surco de la
// costura y cada puntada en relieve, cruzando el surco en uve. Y en dibujo (SVG), para los menús y el cestaño.
const CUERO = '#f1ede2', CUERO_OSCURO = '#cbc7ba', HILO = '#b59d73', SURCO = '#8a7f6b', TINTA = '#2a2420';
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
  for (let i = 0; i < 2600; i++) { const osc = r() < 0.5, x = r() * W, y = r() * H, d = Math.max(1, Math.round(0.6 + r() * 1.8)); for (let u = 0; u < d; u++) for (let v = 0; v < d; v++) pon(x + u, y + v, osc ? [112, 108, 94] : [255, 254, 249], osc ? 0.07 : 0.09); }
  // (el uso: manchas grandes y difusas, grises y del verde de las paredes, que es lo que se le pega de pegar en el frontis)
  for (let i = 0; i < 26; i++) { const x = r() * W, y = H * 0.12 + r() * H * 0.76, rr = 10 + r() * 34, a0 = 0.1 + r() * 0.16, c = i % 3 ? [158, 154, 140] : [136, 158, 142];
    for (let v = -rr; v <= rr; v++) for (let u = -rr; u <= rr; u++) { const d = Math.hypot(u, v) / rr; if (d < 1) pon(x + u, y + v, c, a0 * (1 - d)); } }
  // (rozaduras: rayitas finas, de los golpes contra la pared)
  for (let i = 0; i < 26; i++) { const x = r() * W, y = H * 0.2 + r() * H * 0.6, a = r() * Math.PI, l = 4 + r() * 12; for (let t = 0; t <= l; t += 0.7) pon(x + Math.cos(a) * t, y + Math.sin(a) * t, [96, 94, 84], 0.18); }
  // (la marca de tinta del pelotari, una cruz pequeña, como en las de la foto de los frontones)
  const tinta = hex(TINTA), mx = W * 0.71, my = H * 0.46;
  for (let v = -8; v <= 8; v++) for (let u = -8; u <= 8; u++) { const d = Math.min(Math.abs(u) <= 6 ? Math.abs(v) : 9, Math.abs(v) <= 6 ? Math.abs(u) : 9); pon(mx + u, my + v, tinta, Math.max(0, Math.min(1, 1.6 - d))); }
  // (las filas al revés: en una textura de datos la primera fila es la de abajo)
  const px = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 3, o = ((H - 1 - y) * W + x) * 4; px[o] = f[k]; px[o + 1] = f[k + 1]; px[o + 2] = f[k + 2]; px[o + 3] = 255; }
  return (cueroPix = px);
}
/** La textura del cuero (una nueva cada vez: quien la usa la suelta al acabar) */
function texCuero(T) {
  const t = new T.DataTexture(cuero(), CW, CH, T.RGBAFormat); t.colorSpace = T.SRGBColorSpace;
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

/** La pelota en 3D, de radio R: { group, mat } (mat, el material del cuero, para el brillo cuando se puede golpear).
 *  M: la fábrica de materiales de quien la usa (la de la cancha guarda sus materiales para soltarlos al final) */
export function bolaMalla(THREE, R, M = (o) => new THREE.MeshStandardMaterial(o)) {
  const T = THREE, group = new T.Group();
  const tex = texCuero(T);
  const mat = M({ color: '#ffffff', map: tex, roughness: 0.62, metalness: 0, emissive: '#000000' });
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
  // (la costura vista de frente: dos arcos que se miran, como en la pelota de verdad; las puntadas, rayitas que los cruzan)
  const arco = (s) => { let d = '', ticks = ''; for (let i = 0; i <= 14; i++) { const t = -1.15 + (i / 14) * 2.3, x = 16 + s * (9.6 - 4.4 * Math.cos(t)), y = 16 + 11 * Math.sin(t); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); if (i % 2 && i < 14) { const nx = Math.cos(t) * s, ny = 0.4 * Math.sin(t); ticks += `M${(x - nx * 1.6 - ny).toFixed(1)} ${(y - 1.1).toFixed(1)}L${(x + nx * 1.6 + ny).toFixed(1)} ${(y + 1.1).toFixed(1)}`; } } return [d, ticks]; };
  const [a1, t1] = arco(-1), [a2, t2] = arco(1);
  return `<svg viewBox="0 0 32 32" aria-hidden="true"><defs><radialGradient id="${id}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fdfcf7"/><stop offset=".7" stop-color="${CUERO}"/><stop offset="1" stop-color="${CUERO_OSCURO}"/></radialGradient></defs>`
    + `<circle cx="16" cy="16" r="13" fill="url(#${id})"${trazo ? ` stroke="${trazo}" stroke-width="2.5"` : ''}/>`
    + `<path d="${a1}${a2}" stroke="${SURCO}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`
    + `<path d="${t1}${t2}" stroke="${HILO}" stroke-width="1" fill="none" stroke-linecap="round"/></svg>`;
}
