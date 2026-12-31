// El relieve de las superficies del frontón: los poros y el árido del hormigón del suelo, la piel de naranja de la
// pintura, las juntas de las piedras y de los bloques, y el brillo que cambia de un sitio a otro (encerado donde más se
// corre, mate donde no). Mapas de normales y de rugosidad que se repiten por metros, encima del color de cada superficie,
// más los que salen del propio dibujo (las llagas de la sillería del frontis, las juntas de las placas del suelo).
// 29 nov 2026, el autor: «añadir más texturas a los suelos y a las paredes, porque al ser todo muy liso no tenemos esa
// sensación de profundidad, de 3D, de textura, de realismo».

// (ruido de valores que se repite sin costura: una rejilla de n × n con interpolación suave y varias octavas)
export function ruido(w, h, celdas, octavas, semilla = 1) {
  const out = new Float32Array(w * h);
  let amp = 1, tot = 0, n = celdas, s = semilla;
  for (let o = 0; o < octavas; o++) {
    const R = new Float32Array(n * n); for (let i = 0; i < R.length; i++) { s = (s * 16807) % 2147483647; R[i] = s / 2147483647; }
    for (let y = 0; y < h; y++) { const fy = y / h * n, y0 = Math.floor(fy), ty = fy - y0, sy = ty * ty * (3 - 2 * ty), ya = y0 % n, yb = (y0 + 1) % n;
      for (let x = 0; x < w; x++) { const fx = x / w * n, x0 = Math.floor(fx), tx = fx - x0, sx = tx * tx * (3 - 2 * tx), xa = x0 % n, xb = (x0 + 1) % n;
        const a = R[ya * n + xa], b = R[ya * n + xb], c = R[yb * n + xa], d = R[yb * n + xb];
        out[y * w + x] += amp * ((a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy); } }
    tot += amp; amp *= 0.5; n *= 2;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}
// (altura → normales, con las diferencias de los vecinos: envuelve por los bordes si el mapa se repite)
function normales(alt, w, h, fuerza, envuelve = true) {
  const px = new Uint8Array(w * h * 4);
  const A = (x, y) => { if (envuelve) { x = (x + w) % w; y = (y + h) % h; } else { x = Math.max(0, Math.min(w - 1, x)); y = Math.max(0, Math.min(h - 1, y)); } return alt[y * w + x]; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (A(x + 1, y) - A(x - 1, y)) * fuerza, dy = (A(x, y + 1) - A(x, y - 1)) * fuerza, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    // (v crece hacia arriba en la imagen de three: la fila de abajo del lienzo es la de arriba de la textura)
    px[i] = Math.round((-dx / l * 0.5 + 0.5) * 255); px[i + 1] = Math.round((-dy / l * 0.5 + 0.5) * 255); px[i + 2] = Math.round((1 / l * 0.5 + 0.5) * 255); px[i + 3] = 255;
  }
  return px;
}
export function textura(T, px, w, h, repite = true) {
  const t = new T.DataTexture(px, w, h, T.RGBAFormat);
  if ('colorSpace' in t) t.colorSpace = T.NoColorSpace;
  if (repite) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.flipY = false;
  t.anisotropy = Math.min(8, window.__renderer?.capabilities?.getMaxAnisotropy?.() || 4);
  t.needsUpdate = true; return t;
}
const gris = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));

// los de cada tipo, hechos una vez y compartidos por todos los frontones (y nunca liberados: son pocos y pequeños)
const CACHE = {};
const MEDIDA = { hormigon: 1.6, pintura: 2.2, bloques: 1.6, madera: 1.2, metal: 1 };   // (metros que cubre cada mapa)
/** El relieve de un tipo de superficie: { normal, rugo, metros }. hormigon: el suelo (poros, árido, rozaduras y brillos);
 *  pintura: la pared pintada (piel de naranja y ondulación de la llana); bloques: bloques de hormigón de 40 × 20 con su
 *  junta; madera: tablas; metal: chapa con su cepillado. rugo multiplica la rugosidad del material (de 0 a 1). */
export function relieve(T, tipo) {
  if (CACHE[tipo]) return CACHE[tipo];
  const N = tipo === 'hormigon' ? 512 : 256, alt = new Float32Array(N * N), rg = new Uint8Array(N * N * 4);   // (el suelo, el doble de fino: la cámara baja hasta él cuando cae la chapa del sorteo, y se veía a borrones)
  let s = 7, NR = N; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let fuerza = 2;
  if (tipo === 'hormigon') {
    NR = 256; const a = ruido(N, N, 14, 5, 11), a2 = ruido(NR, NR, 8, 5, 11), b = ruido(NR, NR, 4, 3, 29);
    for (let i = 0; i < alt.length; i++) alt[i] = a[i] * 0.55;
    // (los poros: muchos como cabezas de alfiler y unos pocos de un centímetro, de borde comido y cada uno con su hondura)
    for (let k = 0; k < 3600; k++) { const x = (rnd() * N) | 0, y = (rnd() * N) | 0; alt[y * N + x] -= 0.12 + rnd() * 0.3; }
    for (let k = 0; k < 900; k++) { const x = rnd() * N, y = rnd() * N, r = 1.1 + rnd() * rnd() * 2.8, h = 0.18 + rnd() * 0.3, el = 0.6 + rnd() * 0.8, R = Math.ceil(r * 1.5);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i * el, j / el) / r + (rnd() - 0.5) * 0.4; if (d < 1) alt[(((y | 0) + j + N) % N) * N + ((x | 0) + i + N) % N] -= h * (1 - d * d); } }
    for (let k = 0; k < 2600; k++) { const x = (rnd() * N) | 0, y = (rnd() * N) | 0; alt[y * N + x] += 0.08 + rnd() * 0.16; }   // (el árido que asoma)
    fuerza = 3;
    for (let i = 0; i < NR * NR; i++) { const v = 0.62 + b[i] * 0.42 + (a2[i] - 0.5) * 0.12; rg[i * 4] = rg[i * 4 + 1] = rg[i * 4 + 2] = gris(v); rg[i * 4 + 3] = 255; }
  } else if (tipo === 'pintura') {
    const a = ruido(N, N, 32, 2, 5), b = ruido(N, N, 3, 3, 17);
    for (let i = 0; i < alt.length; i++) alt[i] = a[i] * 0.22 + b[i] * 0.9;
    fuerza = 1.1;
    for (let i = 0; i < N * N; i++) { const v = 0.8 + (b[i] - 0.5) * 0.25; rg[i * 4] = rg[i * 4 + 1] = rg[i * 4 + 2] = gris(v); rg[i * 4 + 3] = 255; }
  } else if (tipo === 'bloques') {
    const a = ruido(N, N, 16, 3, 3), bw = N / 4, bh = N / 8;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fila = Math.floor(y / bh), xo = (x + (fila % 2) * bw / 2) % bw, yo = y % bh;
      const junta = Math.min(xo, bw - xo, yo, bh - yo) < 2.2; alt[y * N + x] = junta ? 0 : 0.7 + a[y * N + x] * 0.3; }
    fuerza = 2.6;
    for (let i = 0; i < N * N; i++) { const v = 0.9 + (a[i] - 0.5) * 0.15; rg[i * 4] = rg[i * 4 + 1] = rg[i * 4 + 2] = gris(v); rg[i * 4 + 3] = 255; }
  } else if (tipo === 'madera') {
    const a = ruido(N, N, 4, 4, 23), tw = N / 6;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const xo = x % tw, junta = Math.min(xo, tw - xo) < 1.5; alt[y * N + x] = junta ? 0 : 0.6 + 0.25 * Math.sin((y / N) * 40 + a[y * N + x] * 9) * 0.5; }
    fuerza = 2;
    for (let i = 0; i < N * N; i++) { rg[i * 4] = rg[i * 4 + 1] = rg[i * 4 + 2] = gris(0.85); rg[i * 4 + 3] = 255; }
  } else {   // metal
    const a = ruido(N, N, 64, 1, 13);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) alt[y * N + x] = a[(y % 4) * N + x] * 0.25;
    fuerza = 1.2;
    for (let i = 0; i < N * N; i++) { rg[i * 4] = rg[i * 4 + 1] = rg[i * 4 + 2] = gris(0.75 + a[i] * 0.2); rg[i * 4 + 3] = 255; }
  }
  return (CACHE[tipo] = { normal: textura(T, normales(alt, N, N, fuerza), N, N), rugo: textura(T, NR === N ? rg : rg.slice(0, NR * NR * 4), NR, NR), metros: MEDIDA[tipo] || 2 });
}

/** Pone el relieve de un tipo en un material que cubre una superficie de ancho × alto metros (con las uv de 0 a 1 de lado
 *  a lado): el mapa de normales y el de rugosidad, repetidos a su medida. k: la fuerza del relieve. Cada superficie, con
 *  su copia de las texturas (comparten la imagen: solo cambia cuánto se repiten). */
export function ponRelieve(T, mat, tipo, ancho, alto, k = 1, conRugo = true) {
  const R = relieve(T, tipo), rx = Math.max(1, ancho / R.metros), ry = Math.max(1, alto / R.metros);
  const n = R.normal.clone(); n.repeat.set(rx, ry); n.needsUpdate = true;
  mat.normalMap = n; mat.normalScale = new T.Vector2(0.55 * k, 0.55 * k);
  if (conRugo) { const r = R.rugo.clone(); r.repeat.set(rx * 0.37, ry * 0.37); r.needsUpdate = true; mat.roughnessMap = r; }
  mat.needsUpdate = true;
  return mat;
}

/** El relieve que sale del propio dibujo de una superficie (las llagas de la sillería, las juntas de las placas y de los
 *  paneles): lo oscuro, hundido. lienzo: el del color, antes de subirlo a la tarjeta. Se reduce a lo sumo a 1024 de lado. */
export function relieveDeLienzo(T, lienzo, fuerza = 3, desenfoque = 1) {
  const K = Math.min(1, 1024 / Math.max(lienzo.width, lienzo.height)), w = Math.max(8, Math.round(lienzo.width * K)), h = Math.max(8, Math.round(lienzo.height * K));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
  if (desenfoque && 'filter' in g) g.filter = `blur(${desenfoque}px)`;   // (los cantos, algo redondeados: sin escalones de un píxel)
  g.drawImage(lienzo, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, alt = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) alt[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.55 + d[i * 4 + 2] * 0.15) / 255;
  // (en la textura de three, la fila de arriba del lienzo es v = 1: se gira para que las normales vayan con el color)
  const flip = new Float32Array(w * h); for (let y = 0; y < h; y++) flip.set(alt.subarray(y * w, y * w + w), (h - 1 - y) * w);
  const t = textura(T, normales(flip, w, h, fuerza, false), w, h, false);
  c.width = c.height = 1;
  return t;
}

// --- lo que se pinta encima del color, en los lienzos de court.js

const rnd2 = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const gauss = (r) => (r() + r() + r() + r() - 2) * 1.732;   // (normal, de desviación 1)
/** Las marcas de los pelotazos en una pared: trazos cortos y finos en todas direcciones, muchos más donde más se da (cx,
 *  cy: el centro, en metros; sx, sy: lo que se reparten). claras: blancas, como en la sillería gris del Erminea de Isaba;
 *  si no, oscuras, como en las paredes pintadas de verde. mW × mH: los metros que cubre el lienzo (y abajo es y = 0). */
export function marcasPelota(c, w, h, mW, mH, { n = 260, cx, cy = 2.6, sx, sy = 1.6, claras = false, fuerza = 1, semilla = 3 } = {}) {
  const r = rnd2(semilla * 7919 + 1), px = w / mW, py = h / mH;
  cx ??= mW / 2; sx ??= mW / 4;
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    // (tres de cada diez, por cualquier sitio de abajo; las demás, alrededor de donde más se da)
    const suelta = r() < 0.3, x = (suelta ? r() * mW : cx + gauss(r) * sx) * px, y = h - Math.max(0.2, suelta ? 0.4 + r() * cy * 1.8 : cy + gauss(r) * sy) * py;
    // (con muchas, fuerza > 1, como en la sillería gris de Isaba: más largas y más marcadas, las rayas blancas que se ven de lejos)
    const largo = fuerza > 1.2, L = (largo ? 0.08 + r() * 0.42 : 0.04 + r() * 0.18) * px, an = r() * Math.PI, a = (largo ? 0.18 + r() * 0.3 : 0.05 + r() * 0.16) * Math.min(fuerza, 1.2);
    c.strokeStyle = claras ? `rgba(244,244,238,${Math.min(0.85, a * 1.6)})` : `rgba(18,20,16,${a})`; c.lineWidth = Math.max(1, (largo ? 0.018 + r() * 0.03 : 0.012 + r() * 0.025) * px);
    c.beginPath(); c.moveTo(x - Math.cos(an) * L / 2, y - Math.sin(an) * L / 2); c.lineTo(x + Math.cos(an) * L / 2, y + Math.sin(an) * L / 2); c.stroke();
    if (r() < 0.25) { c.fillStyle = claras ? `rgba(244,244,238,${a * 0.6})` : `rgba(18,20,16,${a * 0.5})`; c.beginPath(); c.arc(x, y, (0.03 + r() * 0.04) * px, 0, 7); c.fill(); }   // (y alguna mancha redonda, del golpe de lleno)
  }
  c.restore();
}
/** La sombra de las esquinas (oclusión): un degradado oscuro de ancho metros desde un borde del lienzo ('izq', 'der',
 *  'arriba', 'abajo'). mW × mH: los metros que cubre. */
export function sombraEsquina(c, w, h, mW, mH, borde, ancho = 1, a = 0.28) {
  const px = w / mW, py = h / mH, d = (borde === 'izq' || borde === 'der' ? px : py) * ancho;
  let gr;
  if (borde === 'izq') { gr = c.createLinearGradient(0, 0, d, 0); } else if (borde === 'der') { gr = c.createLinearGradient(w, 0, w - d, 0); }
  else if (borde === 'arriba') { gr = c.createLinearGradient(0, 0, 0, d); } else { gr = c.createLinearGradient(0, h, 0, h - d); }
  for (let i = 0; i <= 10; i++) gr.addColorStop(i / 10, `rgba(0,0,0,${(a * Math.pow(1 - i / 10, 2.4)).toFixed(4)})`);   // (se apaga en curva: con tres colores se veía dónde cambiaba la cuesta)
  c.fillStyle = gr;
  if (borde === 'izq') c.fillRect(0, 0, d, h); else if (borde === 'der') c.fillRect(w - d, 0, d, h); else if (borde === 'arriba') c.fillRect(0, 0, w, d); else c.fillRect(0, h - d, w, d);
}
let MANCHA = null;
/** La mancha de la sombra de la pelota: oscura en el centro y apagándose hasta nada antes del borde (la misma para todas las canchas) */
export function manchaSuave(T) {
  if (MANCHA) return MANCHA; const n = 64, d = new Uint8Array(n * n * 4);
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { const r = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2 - 1), k = Math.max(0, 1 - r * r); d[i] = d[i + 1] = d[i + 2] = Math.round(255 * k * k * k); d[i + 3] = 255; }
  MANCHA = new T.DataTexture(d, n, n); MANCHA.minFilter = MANCHA.magFilter = T.LinearFilter; MANCHA.needsUpdate = true; return MANCHA;
}
/** Las rozaduras del suelo: arcos finos de las suelas y las pelotas, más donde más se juega (entre z0 y z1, en metros; el
 *  lienzo cubre de x0 a x1 de ancho y de 0 a mL de largo, con z = 0 arriba). claras: en un suelo oscuro, grises claras. */
export function rozaduras(c, w, h, { x0, x1, mL, z0 = 3, z1 = 26, n = 420, claras = false, semilla = 5, fuerza = 1, ancho = 1 }) {
  const r = rnd2(semilla * 104729 + 3), sx = w / (x1 - x0), sz = h / mL;
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = (x0 + r() * (x1 - x0) - x0) * sx, z = (z0 + (r() * 0.6 + r() * 0.4) * (z1 - z0)) * sz, rad = (0.15 + r() * 0.8) * sx, a0 = r() * 6.28, da = 0.4 + r() * 1.6, a = (0.04 + r() * 0.1) * fuerza;
    // (ancho > 1: los barridos anchos y blandos de la máquina de pulir, los que se ven de lejos en el suelo del Navarra Arena)
    c.strokeStyle = claras ? `rgba(225,222,214,${a})` : `rgba(12,12,12,${a})`; c.lineWidth = Math.max(1, (0.006 + r() * 0.012) * sx * ancho);
    c.beginPath(); c.ellipse(x, z, rad * (ancho > 1 ? 2.2 : 1), rad * (0.5 + r() * 0.8) * (ancho > 1 ? 2.2 : 1), r() * 3, a0, a0 + da); c.stroke();
  }
  c.restore();
}
