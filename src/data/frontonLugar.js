// El lugar de cada frontón de verdad, sacado de su foto (src/assets/frontones): las casas de al lado, con su piedra, su
// revoco, su teja y sus ventanas; los muros, el monte, los árboles y el suelo. Lo monta src/pelota/lugar.js, que explica
// cada pieza. Las medidas, las de la cancha: x de lado (la pared izquierda en -5, la contracancha hacia +; la grada del
// juego va de 7,6 a 11), z desde el frontis (lo de detrás, en negativo) y la altura; calculadas con el frontis como regla.
// Los colores, sacados de la foto con el cuentagotas y aclarados lo que les quita la sombra.
// Las fachadas: a y b, sus dos extremos por el suelo, de izquierda a derecha mirándola de frente. Para que mire a la cancha:
// detrás del frontis, de menos x a más x; a la derecha, de menos z a más z; a la izquierda, de más z a menos; al fondo, de
// más x a menos x.
// (30 nov 2026, el autor: «pon empeño en que cada frontón sea exactamente igual, tanto el frontón, pared izquierda, frontis,
// suelo, como la ubicación. Si tiene edificios alrededor, no quiero que simplemente pongas polígonos»)
import { PILOTA } from '../web/pilota.js';
import { lugaresReales } from './frontonReal.js';
const TEJA = '#a25c44', VIEJA = '#8f6a56', ROJA = '#a06a5c';
/** El horizonte: los montes de lejos, que dan toda la vuelta, para que el suelo no acabe en una raya */
const lejos = (color = '#8fa6b8', alto = 70, dist = 700) => ({ t: 'monte', desde: -180, hasta: 180, dist, alto, fondo: alto * 3, tipo: 'lejos', color, color2: color });
/** Una casa de pueblo de las de cerrar la plaza por donde no mira la foto: de la piedra o del revoco de allí */
const vecina = (a, b, o = {}) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), alto = o.alto || 6.2, n = Math.max(2, Math.round(L / 3.6)), hs = [];
  for (let i = 0; i < n; i++) { const u = L * (i + 0.5) / n; hs.push([u, alto > 5 ? 3.5 : 2.6, 1, 1.3]); if (i === Math.floor(n / 2)) hs.push([u, 0, 1.2, 2.2, 'p']); else if (alto > 5) hs.push([u, 1, 0.9, 1.15, 'v', { reja: true }]); }
  return { t: 'casa', a, b, fondo: 9, alto, carp: '#5a3a2a', huecos: hs, tejado: { color: VIEJA, alto: 2 }, ...(PILOTA ? { relleno: true } : {}), ...o }; };   // (relleno: la pone quien no tiene el pueblo de verdad alrededor; pelota/lugar.js)

export const LUGAR = {
  // MIRAFUENTES (la Berrueza). A la izquierda del frontis, retranqueada sobre su poyo de dos escalones, la casa larga: el
  // tramo encalado, con las esquinas, el zócalo y los marcos de arenisca roja y su chimenea grande, y el tramo de mampostería
  // rojiza a la vista; por el callejón de entre la casa y el frontis asoma otra de piedra. A la derecha, calle abajo, las
  // casas blancas con los marcos de ladrillo y una de fachada granate.
  mirafuentes: [
    { t: 'casa', a: [-31, -2.8], b: [-17.2, -2.8], fondo: 9, alto: 6.3, muro: '#eeeceb', zocalo: [0.95, ['sillar', 'roja', 0.32]], esquinas: ROJA, marco: ['sillar', ROJA], carp: '#5a3a2a', rejas: true,
      huecos: [[12.2, 3.6, 1.0, 1.3], [7.4, 3.6, 1.0, 1.3], [2.8, 3.6, 1.0, 1.3], [7.4, 0, 1.25, 2.25, 'p'], [12.2, 1.05, 0.9, 1.1], [2.8, 1.05, 0.9, 1.1]], chimeneas: [[10.4, 0.42, 1.9]], tejado: { color: VIEJA, alto: 2.1 } },
    { t: 'casa', a: [-17.2, -2.8], b: [-6.6, -2.8], fondo: 9, alto: 6.3, muro: ['piedra', 'roja'], carp: '#5a3a2a', huecos: [[4.3, 4.7, 0.45, 0.5, 'o'], [9.9, 0.9, 0.55, 1.5, 'p', { color: '#3a2a22' }]], huecosDer: [[4.5, 3.4, 0.9, 1.1], [4.5, 0, 1.1, 2.1, 'p']], tejado: { color: VIEJA, alto: 2.1 } },
    { t: 'escalones', a: [-31, -1.7], b: [-6.6, -1.7], n: 2, huella: 0.55, contra: 0.2, muro: ['sillar', 'clara', 0.2], color: '#a8a296' },
    { t: 'farola', tipo: 'clasica', x: -16.4, z: -2.4, y: 3.2, alto: 0.5 },
    { t: 'casa', a: [-9.5, -12], b: [-1.5, -12], fondo: 8, alto: 7.6, muro: ['piedra', 'parda'], carp: '#5a3a2a', huecos: [[2, 4.4, 0.8, 1.1], [5.5, 4.4, 0.8, 1.1], [2, 1.4, 0.8, 1.1]], chimeneas: [[2.2, 0.5, 1.5, '#d8d2c4'], [5.6, 0.5, 1.3, '#d8d2c4']], tejado: { color: VIEJA, alto: 2.2 } },
    // (a la derecha, calle abajo: la blanca de los marcos de ladrillo, con su balcón, y la granate)
    { t: 'casa', a: [12.4, -13.5], b: [12.4, -2.2], fondo: 8, alto: 7.4, muro: '#f0eee8', zocalo: [0.8, '#b8b2a6'], esquinas: '#a05c4a', marco: '#a05c4a', carp: '#f0ece2',
      huecos: [[8.8, 3.3, 1.0, 2.1, 'b'], [4.6, 3.6, 1.0, 1.3], [8.8, 0.9, 0.9, 1.2, 'v', { reja: true }], [4.6, 0, 1.1, 2.2, 'p'], [8.8, 5.9, 0.7, 0.7, 'o'], [1.6, 3.6, 0.9, 1.2]], huecosDer: [[4, 3.6, 0.9, 1.2], [4, 1, 0.9, 1.2, 'v', { reja: true }]], tejado: { color: TEJA, alto: 1.9, vuelo: 0.8 } },
    vecina([12.4, -27], [12.4, -14.2], { alto: 6.6, muro: '#e9e4d8', zocalo: [0.8, ['piedra', 'parda']], marco: '#a05c4a' }),
    { t: 'casa', a: [17.4, -1], b: [17.4, 11], fondo: 8, alto: 6.8, muro: '#8f3a36', zocalo: [0.9, '#6a2e2c'], marco: '#e8e2d4', carp: '#f0ece2', huecos: [[3, 3.5, 1, 1.3], [7, 3.5, 1, 1.3], [10.5, 3.5, 1, 1.3], [3, 0, 1.1, 2.2, 'p'], [7, 1, 1, 1.2, 'v', { reja: true }], [10.5, 1, 1, 1.2, 'v', { reja: true }]], tejado: { color: TEJA, alto: 1.9 } },
    // (y cerrando la plaza, por detrás y por los lados: casas del pueblo, de piedra rojiza y encaladas)
    vecina([17.4, 12.2], [17.4, 25], { muro: '#eeeceb', zocalo: [0.95, ['sillar', 'roja', 0.32]], esquinas: ROJA, marco: ['sillar', ROJA], chimeneas: [[4, 0.5, 1.5]] }),
    vecina([17.4, 26.2], [17.4, 38], { alto: 5.8, muro: ['piedra', 'roja'], marco: ['sillar', '#a08878'] }),
    vecina([14, 50], [0, 50], { alto: 6.6, muro: '#eeeceb', zocalo: [0.95, ['sillar', 'roja', 0.32]], esquinas: ROJA, marco: ['sillar', ROJA], chimeneas: [[10, 0.5, 1.6]] }),
    vecina([-1, 50], [-13, 50], { alto: 5.9, muro: ['piedra', 'roja'] }),
    vecina([-21, 36], [-21, 22], { muro: '#ebe6da', zocalo: [0.9, ['piedra', 'roja']], marco: ['sillar', ROJA] }),
    vecina([-21, 20.5], [-21, 6], { alto: 6, muro: ['piedra', 'roja'] }),
    { t: 'monte', desde: -150, hasta: 30, dist: 260, alto: 90, fondo: 300, tipo: 'roca', color: '#6a7a52', color2: '#7a7a6a' },   // (la sierra de Codés, por detrás)
    lejos('#9aaab4', 60),
  ],

  // ARESO (Leitzaldea). El frontis de sillería gris sigue por la derecha en un muro con su arco de paso; a la derecha, la casa
  // de piedra con sus soportales y sus balcones de hierro con flores; por detrás, la ladera de prados y bosque, muy cerca; y
  // por delante, el prado.
  areso: [
    { t: 'muro', a: [5.3, -0.45], b: [13.6, -0.45], alto: 9.2, grosor: 0.8, muro: ['sillar', 'gris', 0.42], huecos: [[4.7, 0, 1.3, 2.9, 'a', { peldanos: 4, dovela: '#8e8e88' }]] },
    { t: 'casa', a: [14.4, -3], b: [14.4, 9.5], fondo: 10, alto: 10.4, muro: ['piedra', 'gris', 0.34], esquinas: '#6e6a62', marco: '#8a857a', carp: '#3a2a22', contras: '#7a3a2e',
      huecos: [[2.3, 0, 1.7, 3.1, 'a', { dovela: '#7e7a72' }], [6.2, 0, 1.7, 3.1, 'a', { dovela: '#7e7a72' }], [10.1, 0, 1.7, 3.1, 'a', { dovela: '#7e7a72' }],
        [3.2, 4.2, 1.0, 2.2, 'b', { balcon: 3.4, macetas: true }], [9.2, 4.2, 1.0, 2.2, 'b', { balcon: 3.4, macetas: true }], [3.2, 7.5, 1.0, 2.0, 'b', { balcon: 2.4, macetas: true }], [9.2, 7.5, 1.0, 2.0, 'b', { balcon: 2.4 }]],
      huecosIzq: [[5, 4.6, 1, 1.4], [5, 7.6, 1, 1.3]], tejado: { color: VIEJA, alto: 2.3, vuelo: 1.1, canto: '#3a2a20' } },
    { t: 'monte', desde: -80, hasta: 105, dist: 30, alto: 120, fondo: 180, tipo: 'prado', color: '#86a644', color2: '#6f9440', bosque: '#5c8436', suave: true },
    { t: 'prado', color: '#84942e' },
    { t: 'monte', desde: -180, hasta: -80, dist: 120, alto: 60, fondo: 200, tipo: 'bosque' }, { t: 'monte', desde: 105, hasta: 180, dist: 120, alto: 50, fondo: 200, tipo: 'bosque' },
    ...[[-3, -9, 7, '#8aa844'], [2.5, -11, 8, '#6f9a3c'], [7, -9, 6.5, '#9ab04a'], [-8, -12, 8, '#5f8a3a'], [11, -13, 7.5, '#7a9c3c']].map(([x, z, alto, copa]) => ({ t: 'arbol', x, z, alto, copa, y: 1.5 })),
    { t: 'arbol', tipo: 'pelado', x: -0.5, z: -13, alto: 8, y: 2 }, { t: 'arbol', tipo: 'pelado', x: 5, z: -14, alto: 7, y: 2 },
    vecina([-22, 40], [-22, 26], { muro: ['piedra', 'gris', 0.34], alto: 7, marco: '#8a857a', contras: '#7a3a2e' }),
  ],

  // IGAL / IGARI (valle de Salazar). La carretera pasa por la derecha, con su raya; al otro lado del frontis, el edificio bajo
  // de piedra con sus ventanas en arco y las casas blancas de teja; a la izquierda, por delante, el de bloque con la esquina
  // de piedra; y alrededor, los montes de pino y boj.
  igal: [
    { t: 'suelo', x0: 12, x1: 19.5, z0: -110, z1: 90, tipo: 'asfalto', color: '#7d8085', rayas: [[3.75, 0, 3.75, 200, 0.14]] },
    { t: 'casa', a: [11.6, -2.6], b: [11.6, -15.5], fondo: 6, alto: 4.3, muro: ['piedra', 'gris'], carp: '#e8e4dc', huecos: [[2.6, 1.1, 1.2, 2.1, 'a', { puerta: '#39485a' }], [6.4, 1.1, 1.2, 2.1, 'a', { puerta: '#39485a' }], [10.2, 1.1, 1.2, 2.1, 'a', { puerta: '#39485a' }]], huecosIzq: [[3, 1.2, 1, 1.6, 'a', { puerta: '#39485a' }]], tejado: { color: '#9a8478', alto: 1.5 } },
    { t: 'casa', a: [11.6, -17], b: [11.6, -28], fondo: 7.5, alto: 5.6, muro: '#e6dfd8', zocalo: [0.8, ['piedra', 'gris']], carp: '#5a3a2a', huecos: [[2.6, 3.2, 0.9, 1.2], [8, 3.2, 0.9, 1.2], [5.4, 0, 1.1, 2.1, 'p'], [5.4, 2.7, 2.0, 0.45, 'c', { color: '#e8e2d2' }]], huecosIzq: [[3.7, 3.2, 0.9, 1.2]], tejado: { color: '#9a8478', alto: 2.2 } },
    vecina([11.6, -30], [11.6, -42], { muro: ['piedra', 'gris'], alto: 5.4, tejado: { color: '#9a8478', alto: 2 } }),
    vecina([20.5, -40], [20.5, -26], { muro: '#e6dfd8', alto: 5.8, tejado: { color: '#9a8478', alto: 2 } }),
    { t: 'casa', a: [-6.6, 48], b: [-6.6, 37.5], fondo: 8, alto: 6.6, muro: ['bloque', '#c9cbd0'], esquinas: '#8a8378', zocalo: [1.4, ['piedra', 'gris']], huecos: [], tejado: { color: '#9a8478', alto: 1.8, vuelo: 0.7 } },
    { t: 'farola', x: 20, z: -8, alto: 8 },
    { t: 'monte', desde: -170, hasta: 60, dist: 70, alto: 95, fondo: 240, tipo: 'bosque', color: '#56603e', color2: '#3e4a34' },
    { t: 'monte', desde: 60, hasta: 190, dist: 150, alto: 80, fondo: 240, tipo: 'bosque', color: '#56603e', color2: '#3e4a34' },
  ],

  // GALBARRA (valle de Lana). Detrás del frontis, a la derecha, la casa de mampostería con sus contraventanas granates y su
  // porche de madera; la ladera de hierba que sube por la derecha, con los árboles sin hoja; y delante, la casa blanca de
  // esquinas de sillar dorado y balcón de hierro. Por la izquierda, a lo lejos, las peñas.
  lana: [
    { t: 'casa', a: [5.6, -9.5], b: [17.5, -9.5], fondo: 9, alto: 5.7, muro: ['piedra', 'parda'], marco: '#a89878', carp: '#5a3a2a', cerradas: true, contras: '#7a2e2a',
      huecos: [[3.2, 3.3, 0.9, 1.15], [7, 3.3, 0.9, 1.15], [3.2, 0, 1.2, 2.1, 'p', { color: '#3a2a22' }], [10.3, 0, 1.1, 2.1, 'p']], chimeneas: [[2.5, 0.45, 1.3, '#d8d2c4']], tejado: { color: VIEJA, alto: 2.2 } },
    { t: 'porche', a: [13.4, -9.5], b: [16.8, -9.5], fondo: 2.5, alto: 2.4 },
    { t: 'prado', color: '#7a8050' },
    { t: 'monte', desde: 28, hasta: 150, dist: 24, alto: 17, fondo: 70, tipo: 'prado', color: '#6a7a3c', color2: '#566a34', suave: true },
    ...[[20, -6, 9], [15, -2.5, 8], [24, 2, 9.5], [28, -10, 8], [19, -17, 8.5]].map(([x, z, alto]) => ({ t: 'arbol', tipo: 'pelado', x, z, alto, y: 0.5 })),
    { t: 'casa', a: [17.2, 6.5], b: [17.2, 19], fondo: 9.5, alto: 7.2, muro: '#e4e0dc', zocalo: [0.9, ['sillar', 'dorada', 0.3]], esquinas: '#b09468', marco: ['sillar', '#b09468'], carp: '#5a3a2a', cerradas: true, contras: '#6a4434',
      huecos: [[3.2, 3.9, 1.0, 1.5], [8.8, 3.7, 1.1, 2.1, 'b', { balcon: 2.8 }], [3.2, 1.0, 1.0, 1.4], [8.8, 0, 1.2, 2.2, 'p']], huecosIzq: [[3, 4, 1.0, 1.5], [6.5, 4, 1.0, 2.0, 'b', { balcon: 2.6 }], [3, 1, 1, 1.4]], tejado: { color: VIEJA, alto: 2.1, vuelo: 0.9 } },
    { t: 'monte', desde: -160, hasta: 30, dist: 190, alto: 120, fondo: 300, tipo: 'roca', color: '#5a6a4a', color2: '#8a8c84' },
    vecina([-20, 12], [-20, 0], { muro: ['piedra', 'parda'], cerradas: true, contras: '#7a2e2a' }),
    lejos('#9aa8b0', 60),
  ],

  // NAZAR (la Berrueza). El frontis suelto con sus contrafuertes; a la izquierda, las gradas de obra pintadas de verde y, por
  // encima, el muro de piedra, el árbol en flor y las casas en alto; a la derecha, más abajo, las casas blancas de teja roja y
  // la farola alta; y detrás, la sierra con la niebla agarrada.
  nazar: [
    { t: 'prado', color: '#6c7a3e' },
    { t: 'escalones', a: [-25, 6.4], b: [-6.9, 6.4], n: 3, huella: 1.7, contra: 0.42, muro: ['revoco', '#5f7a4c'], color: '#5f7a4c' },
    { t: 'muro', a: [-27, 1.0], b: [-6.9, 1.0], alto: 2.9, muro: ['piedra', 'parda'] },
    { t: 'suelo', x0: -60, x1: -6.9, z0: -40, z1: 0.8, y: 2.85, tipo: 'hierba', color: '#6c7a3e' },
    { t: 'casa', a: [-33, -5], b: [-22, -5], y: 2.85, fondo: 9, alto: 5.6, muro: '#e0cdb8', carp: '#5a3a2a', huecos: [[2.6, 3, 1, 1.2], [8, 3, 1, 1.2], [5.3, 0, 1.2, 2.1, 'p']], chimeneas: [[3, 0.5, 1.3]], tejado: { color: TEJA, alto: 1.9 } },
    { t: 'casa', a: [-18, -15], b: [-10.5, -15], y: 2.85, fondo: 8, alto: 5.2, muro: '#c98a5a', carp: '#f0ece2', huecos: [[2, 2.9, 1, 1.2], [5.5, 2.9, 1, 1.2]], tejado: { color: TEJA, alto: 1.7 } },
    { t: 'arbol', x: -12.5, z: -3.5, y: 2.85, alto: 6, copa: '#7a9a5a', flor: '#f4f0ea', ancho: 0.36 }, { t: 'arbol', tipo: 'pelado', x: -19, z: -4, y: 2.85, alto: 8 }, { t: 'arbol', tipo: 'pelado', x: -8, z: -8, y: 2.85, alto: 7 },
    { t: 'casa', a: [14.5, -12], b: [14.5, 0.5], y: -1.0, fondo: 9, alto: 6.4, muro: '#e6e7e8', zocalo: [1.1, '#c9c2b6'], carp: '#5a3a2a', huecos: [[3, 4.4, 1, 1.2], [8.5, 4.4, 1, 1.2], [3, 1.6, 1, 1.2], [8.5, 1, 1.2, 2.2, 'p']], huecosDer: [[4.5, 4.4, 1, 1.2]], chimeneas: [[6, 0.5, 1.4, '#b85a48']], tejado: { color: TEJA, alto: 1.9 } },
    vecina([26, -6], [26, 8], { y: -1.0, muro: '#e6e7e8', alto: 6, tejado: { color: TEJA, alto: 1.9 } }), vecina([15, -28], [15, -15], { y: -1.5, muro: '#e6e7e8', alto: 6.2, tejado: { color: TEJA, alto: 1.9 } }),
    { t: 'farola', x: 12.6, z: 2.5, alto: 11 },
    { t: 'monte', desde: -130, hasta: 130, dist: 150, alto: 135, fondo: 300, tipo: 'bosque', color: '#4a5a52', color2: '#3a4a48', niebla: 0.74 },
    { t: 'monte', desde: 130, hasta: 230, dist: 200, alto: 60, fondo: 260, tipo: 'bosque', color: '#4a5a52', color2: '#3a4a48', niebla: 0.6 },
  ],

  // MENDAZA (la Berrueza). El frontis de arenisca roja, en alto: por detrás se abre el valle, con los campos de cereal y, al
  // fondo, la sierra azulada; a la izquierda, más abajo, los tejados y la casa amarilla; a la derecha, el edificio anaranjado
  // de los arcos; y detrás, el abeto.
  mendaza: [
    { t: 'monte', desde: -110, hasta: 20, dist: 900, alto: 170, fondo: 500, tipo: 'lejos', color: '#8fb4d4', color2: '#9fc0dc', caida: 3 },
    { t: 'monte', desde: 20, hasta: 250, dist: 500, alto: 90, fondo: 400, tipo: 'seco', color: '#b4ac80', color2: '#9a9a6a' },
    { t: 'arbol', tipo: 'abeto', x: 2, z: -7.5, alto: 15 },
    { t: 'casa', a: [-27, -11], b: [-13, -11], y: -4.4, fondo: 10, alto: 6.6, muro: '#d8b070', carp: '#5a3a2a', huecos: [[3, 3.6, 1, 1.3], [10, 3.6, 1, 1.3]], chimeneas: [[9, 0.5, 1.6, '#e8e2d4']], tejado: { color: VIEJA, alto: 2.2 } },
    vecina([-30, 4], [-30, -9], { y: -4.4, muro: ['piedra', 'roja'], alto: 6.4 }), vecina([-12, -22], [0, -22], { y: -5, muro: '#e4dccb', alto: 6.5 }),
    { t: 'casa', a: [13, -19], b: [13, -6], y: -3.2, fondo: 10, alto: 9.4, muro: '#c08a66', esquinas: '#8a5a48', marco: '#8a5a48', carp: '#f0ece2',
      huecos: [[2.4, 0, 1.5, 2.9, 'a', { dovela: '#8a5a48' }], [6.5, 0, 1.5, 2.9, 'a', { dovela: '#8a5a48' }], [10.6, 0, 1.5, 2.9, 'a', { dovela: '#8a5a48' }], [6.5, 4.4, 1.1, 2.2, 'b', { balcon: 5 }], [2.4, 4.6, 1, 1.5], [10.6, 4.6, 1, 1.5], [6.5, 7.4, 1, 1.2]], huecosDer: [[5, 5, 1, 1.4]], tejado: { color: TEJA, alto: 1.8, vuelo: 0.8 } },
    { t: 'muro', a: [12.8, 2], b: [12.8, 24], alto: 1.5, muro: ['piedra', 'roja'], albardilla: '#a08c7a' },
    { t: 'arbol', x: 16, z: 9, alto: 6, copa: '#3f6a3a' }, { t: 'arbol', x: 16.5, z: 17, alto: 5, copa: '#4f7a3a' },
    vecina([13, 26], [13, 38], { muro: '#e4dccb', esquinas: ROJA, marco: ['sillar', ROJA] }),
  ],

  // GENEVILLA (valle de Aguilar). Pegada al frontis por la izquierda, la casa asalmonada: el tejado a un agua que sube hacia
  // el frontis, con su alero de madera oscura; el balcón corrido de hierro lleno de macetas, con sus dos puertas; el ventanuco
  // de arriba, el mural de azulejos, el banco rojo. A los lados, las casas de la plaza.
  genevilla: [
    { t: 'casa', a: [-12.7, -0.32], b: [-5.32, -0.32], fondo: 8.5, alto: 7.7, muro: '#cf8a68', franjas: [[0, 2.95, '#c97a54']], marco: '#3a2a22', carp: '#2a2420',
      huecos: [[2.3, 3.3, 1.05, 1.9, 'b', { balcon: 5.7, bu: 3.9, macetas: true, losa: '#c98a68' }], [5.3, 3.3, 1.05, 1.9, 'b', { balcon: false }], [4.6, 6.4, 0.6, 0.6, 'o', { flores: true }],
        [3.2, 1.25, 2.7, 1.35, 'm'], [5.9, 1.2, 0.8, 0.95, 'v', { contras: false }], [1.0, 2.15, 0.6, 0.3, 'c', { color: '#d8b48c' }]],
      tejado: { tipo: 'una', cae: 'izq', alto: 2.0, color: '#8a5a44', canto: '#3a2a20', bajo: '#3a2a20', vuelo: 0.9, lado: 0.5 } },
    { t: 'banco', x: -9.6, z: 0.75, color: '#a8262c', largo: 2.8 },
    { t: 'casa', a: [-15.2, 13], b: [-15.2, 1.2], fondo: 9, alto: 6.4, muro: '#e2d2c0', zocalo: [0.9, '#cfc0ac'], carp: '#5a3a2a', huecos: [[3, 3.5, 1, 2, 'b', { balcon: 2.6 }], [8.5, 3.5, 1, 1.3], [3, 0, 1.1, 2.1, 'p'], [8.5, 1, 1, 1.2]], tejado: { color: TEJA, alto: 1.9, vuelo: 0.8 } },
    vecina([-15.2, 27], [-15.2, 14.5], { muro: '#e9dcc4', alto: 6.8, tejado: { color: TEJA, alto: 1.9 } }),
    { t: 'casa', a: [12.4, -7], b: [12.4, 4.5], fondo: 9, alto: 7.2, muro: '#e8e4de', zocalo: [2.9, ['piedra', 'parda']], carp: '#5a3a2a', huecos: [[3, 3.6, 1, 2, 'b', { balcon: 2.8 }], [8.2, 3.6, 1, 1.3], [8.2, 0, 1.2, 2.2, 'p']], tejado: { color: TEJA, alto: 1.9, vuelo: 0.8 } },
    vecina([12.4, 6], [12.4, 19], { muro: '#e2d2c0', tejado: { color: TEJA, alto: 1.9 } }), vecina([12.4, 20.5], [12.4, 34], { muro: ['piedra', 'parda'], alto: 5.8 }),
    vecina([12, 48], [-1, 48], { muro: '#e9dcc4', tejado: { color: TEJA, alto: 1.9 } }), vecina([-2.5, 48], [-15, 48], { muro: '#cf9a78', alto: 6.8, tejado: { color: TEJA, alto: 1.9 } }),
    vecina([4, -11], [12, -11], { muro: '#e2d2c0', alto: 7, tejado: { color: TEJA, alto: 1.9 } }),
    lejos('#9aaab4', 70),
  ],

  // ASARTA (la Berrueza). El frontis es el pie de un edificio alto, ocre, con la esquina de sillares rojizos y su ventanuco; a
  // la derecha, la torre de mampostería (court.js, adornos); a la izquierda, la tapia de piedra, el árbol sin hoja y las casas
  // grises con sus chimeneas.
  asarta: [
    { t: 'casa', a: [-2.9, -0.95], b: [7.4, -0.95], fondo: 9, alto: 14, muro: '#d8bc74', esquinas: '#7a4a40', huecos: [[7.3, 10.3, 0.55, 0.85, 'o', { marco: ['sillar', '#7a4a40'], reja: true }]], tejado: { color: VIEJA, alto: 1.9, vuelo: 0.6 } },
    { t: 'muro', a: [-27, -0.7], b: [-5.5, -0.7], alto: 2.8, muro: ['piedra', 'parda'] },
    { t: 'arbol', tipo: 'pelado', x: -9, z: -5.5, alto: 10 }, { t: 'arbol', tipo: 'abeto', x: -24, z: -9, alto: 8, copa: '#2a4a34' },
    { t: 'casa', a: [-23, -9.5], b: [-12.5, -9.5], fondo: 8, alto: 5.2, muro: ['piedra', 'gris'], carp: '#5a3a2a', huecos: [[3, 2.8, 0.8, 1], [7.5, 2.8, 0.8, 1]], chimeneas: [[2.5, 0.5, 1.6, '#e4e0d6'], [6.5, 0.4, 1.4, '#e4e0d6']], tejado: { color: '#7a6a62', alto: 1.9 } },
    vecina([-21, 16], [-21, 3], { muro: ['piedra', 'parda'] }), vecina([-21, 31], [-21, 17.5], { muro: '#e6dcc4', esquinas: '#7a4a40', marco: ['sillar', '#7a4a40'] }),
    vecina([18, 6], [18, 19], { muro: ['piedra', 'dorada'], esquinas: '#7a4a40' }), vecina([18, 20.5], [18, 34], { muro: '#e6dcc4', esquinas: '#7a4a40', marco: ['sillar', '#7a4a40'] }),
    vecina([13, 49], [-1, 49], { muro: ['piedra', 'dorada'] }), vecina([-2.5, 49], [-15, 49], { muro: '#e6dcc4', esquinas: '#7a4a40' }),
    { t: 'monte', desde: -160, hasta: 40, dist: 300, alto: 100, fondo: 300, tipo: 'roca', color: '#6a7a52', color2: '#7a7a6a' }, lejos('#9aaab4', 60),
  ],

  // MARAÑÓN. Pegada al frontis por la izquierda y un par de metros por delante, la casa blanca de zócalo ocre, con las
  // ventanas cerradas y su puerta oscura; más a la izquierda, el cobertizo asalmonado y la farola de fundición; a la derecha,
  // la tapia de piedra clara con los árboles grandes por encima, y la calle que sigue.
  maranon: [
    { t: 'casa', a: [-13.9, 2.3], b: [-5.35, 2.3], fondo: 10.5, alto: 8.5, muro: '#eceef2', franjas: [[0, 2.15, '#d6c9a0']], carp: '#2a2a2e', cerradas: true, contras: '#26262a',
      huecos: [[5.2, 5.7, 1.15, 1.5], [5.2, 2.95, 1.15, 1.35], [6.3, 0, 1.0, 2.05, 'p', { color: '#3a2422' }]], der: { muro: '#cfc7ae', franjas: [[0, 2.15, '#c9bd98']] }, huecosDer: [[1.3, 4.6, 0.3, 1.2, 'o']], tejado: { color: '#7a4a3c', alto: 1.3, vuelo: 0.45 } },
    { t: 'casa', a: [-25, 3.3], b: [-14.3, 3.3], fondo: 6.5, alto: 3.2, muro: '#d9a88c', franjas: [[0, 1.25, '#b86a4c']], huecos: [[6.5, 1.5, 0.6, 0.9, 'o']], tejado: { tipo: 'una', alto: 0.9, color: TEJA, vuelo: 0.5 } },
    { t: 'farola', tipo: 'clasica', x: -14.1, z: 4.6, alto: 4.2 },
    { t: 'muro', a: [12.6, -34], b: [12.6, 6], alto: 1.8, muro: ['piedra', 'clara', 0.3] }, { t: 'muro', a: [12.6, 9], b: [12.6, 40], alto: 1.8, muro: ['piedra', 'clara', 0.3] },
    { t: 'verja', a: [13.4, -34], b: [13.4, -6], alto: 1.6, murete: 0, color: '#3a7a6a' },
    ...[[15.5, 11, 12.5, '#4f7a3a', 0.36], [16, 22, 11.5, '#456f34', 0.34], [16.5, 33, 11, '#55803c', 0.34], [15, -3, 9, '#4f7a3a', 0.3], [16, -14, 8.5, '#5a8440', 0.3], [15.5, -25, 8, '#4f7a3a', 0.3]].map(([x, z, alto, copa, ancho]) => ({ t: 'arbol', x, z, alto, copa, ancho })),
    vecina([4, -16], [14, -16], { muro: '#e6dcc4', alto: 6.4, tejado: { color: TEJA, alto: 1.8 } }),
    vecina([13, 52], [0, 52], { muro: '#eceef2', tejado: { color: '#7a4a3c', alto: 1.8 } }), vecina([-1.5, 52], [-14, 52], { muro: '#d9c8a4', tejado: { color: TEJA, alto: 1.8 } }),
    vecina([-26, 36], [-26, 22], { muro: '#e6dcc4', tejado: { color: TEJA, alto: 1.8 } }), vecina([-26, 20.5], [-26, 8], { muro: '#eceef2', franjas: [[0, 1.2, '#d6c9a0']], tejado: { color: '#7a4a3c', alto: 1.8 } }),
    lejos('#9aaab4', 60),
  ],

  // RONCAL / ERRONKARI. Las paredes de bloque gris, la izquierda rematada en pico; alrededor, el prado; a la derecha, la fila
  // de plátanos de sombra podados, de tronco blanco; detrás, la casa de tejado rojo con su torreón; los abetos y, al fondo, el
  // monte.
  roncal: [
    { t: 'muro', a: [-5.3, 0.4], b: [-5.3, 20], y: 8.45, alto: 1.3, alto2: 4.0, grosor: 0.62, muro: ['bloque', '#5a5a58'] }, { t: 'muro', a: [-5.3, 20], b: [-5.3, 34.4], y: 8.45, alto: 4.0, alto2: 0.1, grosor: 0.62, muro: ['bloque', '#5a5a58'] },
    { t: 'casa', a: [-10, -9], b: [1.5, -9], fondo: 10, alto: 9.6, muro: '#d8ccc0', carp: '#5a3a2a', huecos: [[3, 6.2, 1, 1.4], [8.5, 6.2, 1, 1.4], [3, 3, 1, 1.4], [8.5, 3, 1, 1.4]], tejado: { color: '#8a4a3c', alto: 1.7, vuelo: 0.9 } },
    { t: 'casa', torre: true, a: [-6.5, -11.5], b: [-2, -11.5], fondo: 4.5, alto: 12.6, muro: '#d8ccc0', huecos: [[2.25, 11.2, 2.6, 0.8, 'v', { contras: false }]], tejado: { color: '#8a4a3c', alto: 0.9, vuelo: 0.7 } },
    { t: 'prado', color: '#7a7440' },
    ...[3, 10, 17, 24, 31, 38].map((z, i) => ({ t: 'arbol', tipo: 'platano', x: 13.6 + (i % 2) * 0.4, z, alto: 6.4 + (i % 3) * 0.4, giro: i })),
    { t: 'arbol', tipo: 'abeto', x: -13, z: 31, alto: 15, copa: '#24402e' }, { t: 'arbol', tipo: 'abeto', x: 17.5, z: -8, alto: 12, copa: '#2a4a34' }, { t: 'arbol', tipo: 'abeto', x: -16, z: 2, alto: 11, copa: '#2a4a34' },
    { t: 'monte', desde: 5, hasta: 150, dist: 170, alto: 115, fondo: 300, tipo: 'bosque', color: '#6a6a4a', color2: '#55583e' },
    { t: 'monte', desde: -170, hasta: 5, dist: 230, alto: 90, fondo: 300, tipo: 'bosque', color: '#5a6248', color2: '#4a5440' },
    vecina([24, 6], [24, 20], { muro: ['piedra', 'gris'], alto: 7, tejado: { color: '#8a4a3c', alto: 2.2, vuelo: 0.9 } }),
  ],

  // SARTAGUDA. La plaza: a continuación del frontis, la casa amarilla; los plátanos de sombra en fila a los dos lados; las
  // farolas altas; el parque infantil, con su suelo de caucho; y las casas de la plaza.
  sartaguda: [
    { t: 'casa', a: [5.4, -1.3], b: [12, -1.3], fondo: 9, alto: 9.5, muro: '#e0bc5c', zocalo: [1.1, '#c9a850'], carp: '#5a4030', cerradas: true, contras: '#6a5038',
      huecos: [[3.6, 6.5, 1.1, 1.5], [3.6, 3.7, 1.1, 1.5], [3.4, 1.1, 1.5, 1.4, 'c', { color: '#4a7a9a' }]], tejado: { color: TEJA, alto: 1.6, vuelo: 0.7 } },
    ...[21, 28, 35, 42].map((z) => ({ t: 'arbol', x: -10.6, z, alto: 8, copa: '#5a8a3e', ancho: 0.3 })), ...[2, 9, 16, 23, 30].map((z) => ({ t: 'arbol', x: 14.6, z, alto: 9, copa: '#5f9040', ancho: 0.3 })),
    { t: 'farola', x: 12.8, z: -3, alto: 12 }, { t: 'farola', x: 13.2, z: 19.5, alto: 9, giro: Math.PI }, { t: 'farola', x: -9.2, z: 25, alto: 9 },
    { t: 'parque', x: 18.5, z: 40, giro: 0.1 },
    vecina([-22, 34], [-22, 20], { muro: '#d8c4a0', alto: 8.6, tejado: { color: TEJA, alto: 1.8 } }), vecina([-22, 18.5], [-22, 5], { muro: '#e2cfa8', alto: 6.4, tejado: { color: TEJA, alto: 1.8 } }),
    vecina([-21, -8], [-7, -8], { muro: '#d8c4a0', alto: 6.6, tejado: { color: TEJA, alto: 1.8 } }),
    vecina([21, 2], [21, 16], { muro: '#e6dcc4', alto: 8.4, tejado: { color: TEJA, alto: 1.8 } }), vecina([21, 17.5], [21, 31], { muro: '#d8c4a0', alto: 6.4, tejado: { color: TEJA, alto: 1.8 } }),
    vecina([16, 58], [2, 58], { muro: '#e2cfa8', alto: 8.4, tejado: { color: TEJA, alto: 1.8 } }), vecina([0.5, 58], [-14, 58], { muro: '#d8c4a0', tejado: { color: TEJA, alto: 1.8 } }),
    lejos('#a4b0b6', 45),
  ],

  // LUQUIN (el frontón viejo). Las paredes verdes desconchadas, con la hiedra que cuelga por encima del frontis; a la derecha,
  // la casa grande blanca, de alero de madera, con los marcos granates y el farol; a la izquierda, por delante, el pilar de
  // piedra y la verja verde; y el suelo de adoquín.
  luquin: [
    { t: 'casa', a: [12.2, 1.5], b: [12.2, 27], fondo: 11, alto: 7.9, muro: '#eef0f2', zocalo: [0.95, ['sillar', 'dorada', 0.3]], marco: '#6a3a34', carp: '#e8e6e0', cerradas: true, contras: '#e6e4de',
      huecos: [...[3, 8, 13, 18, 23].flatMap((u) => [[u, 4.7, 0.95, 1.6], [u, 1.3, 0.95, 1.4]])], huecosIzq: [[3.5, 4.7, 0.95, 1.6], [7.5, 4.7, 0.95, 1.6], [5.5, 0, 1.3, 2.3, 'p', { color: '#e6e4de' }]], tejado: { color: '#8a7466', alto: 2.3, vuelo: 1.1, canto: '#4a3020', bajo: '#4a3020' } },
    { t: 'farola', tipo: 'clasica', x: 11.7, z: 6, y: 3.9, alto: 0.4 },
    { t: 'hiedra', x: 2.6, y: 10.5, z: 0.2, ancho: 5.4, alto: 2.8 }, { t: 'hiedra', x: -1.5, y: 10.4, z: 0.15, ancho: 2.5, alto: 1.2, n: 6 }, { t: 'hiedra', cara: 'x', x: -4.8, y: 8.7, z: 2.6, ancho: 4.4, alto: 1.8 },
    { t: 'muro', a: [-6.7, 37.4], b: [-5.8, 37.4], alto: 3.3, grosor: 0.9, muro: ['sillar', 'clara', 0.3], albardilla: '#c8c0ae' }, { t: 'verja', a: [-14, 37.4], b: [-6.7, 37.4], alto: 1.6, murete: 0.9, color: '#2e6a3e', muro: ['sillar', 'clara', 0.3] },
    { t: 'casa', a: [-16, 30], b: [-16, 6], fondo: 9, alto: 4.2, muro: '#d8d2c4', huecos: [], tejado: { color: '#8a7466', alto: 2.4, vuelo: 0.6 } },
    vecina([12.2, -14], [12.2, -1], { muro: '#eef0f2', zocalo: [0.95, ['sillar', 'dorada', 0.3]], marco: '#6a3a34', alto: 7.2, tejado: { color: '#8a7466', alto: 2.2, vuelo: 1 } }),
    vecina([-12, -9], [2, -9], { muro: ['piedra', 'dorada'], alto: 6.6, tejado: { color: '#8a7466', alto: 2.2 } }), vecina([13, 54], [-1, 54], { muro: '#eef0f2', marco: '#6a3a34', tejado: { color: '#8a7466', alto: 2.2 } }),
    lejos('#9aa8b0', 55),
  ],

  // IZCO (Ibargoiti). Por detrás y por los lados, los muros de piedra dorada en escalones (court.js, adornos); pegada, la casa
  // blanca de dos plantas con los marcos oscuros y su alero; al otro lado, la escalera, la casa de piedra con su farol y la
  // casa baja de teja; y el suelo de hierba seca.
  izco: [
    { t: 'prado', color: '#a39a6a' },
    { t: 'casa', a: [12.6, -4], b: [12.6, 11], fondo: 9, alto: 6.6, muro: '#eeece6', zocalo: [0.9, ['piedra', 'dorada']], marco: '#4a3a30', carp: '#3a2a22', rejas: true,
      huecos: [[3, 3.7, 1.1, 1.3], [7.5, 3.7, 1.1, 1.3], [12, 3.7, 1.1, 1.3], [3, 1, 1.1, 1.3], [7.5, 0, 1.2, 2.2, 'p'], [12, 1, 1.1, 1.3]], huecosIzq: [[4.5, 3.7, 1.1, 1.3]], tejado: { color: VIEJA, alto: 2, vuelo: 1, canto: '#3a2a20' } },
    { t: 'farola', tipo: 'clasica', x: 12.1, z: 2, y: 3.4, alto: 0.4 },
    vecina([-21, 14], [-21, 1], { muro: ['piedra', 'dorada'], alto: 6.2 }), vecina([-20, -9], [-8, -9], { muro: ['piedra', 'dorada'], alto: 3.6, tejado: { color: VIEJA, alto: 1.6 } }),
    { t: 'escalones', a: [-19, 22], b: [-13, 22], n: 5, huella: 0.4, contra: 0.18, muro: ['sillar', 'clara', 0.18], color: '#b0aa9c' },
    vecina([13, 30], [13, 43], { muro: '#eeece6', marco: '#4a3a30' }), vecina([12, 52], [-2, 52], { muro: ['piedra', 'dorada'] }),
    { t: 'monte', desde: -180, hasta: 180, dist: 400, alto: 80, fondo: 300, tipo: 'seco', color: '#a8a470', color2: '#8a8c5c' },
  ],

  // ARRAIOZ (Baztan), la plaza del laxoa. El prado grande; la fila de plátanos de sombra a un lado; al fondo, la iglesia de
  // piedra con su torre; las casas baztanesas, blancas, con las esquinas y los marcos de piedra roja y el alero ancho; y el
  // monte de bosque.
  arraioz: [
    { t: 'prado', color: '#5fa838' },
    ...[3, 9, 15, 21, 27, 33, 39].map((z, i) => ({ t: 'arbol', x: -11 - (i % 2) * 0.5, z, alto: 7.5, copa: '#5a9a3a', ancho: 0.4 })),
    { t: 'casa', a: [-9, -17], b: [9, -17], fondo: 13, alto: 11.5, muro: ['sillar', 'parda', 0.4], huecos: [[9, 6.5, 1.2, 2.6, 'a', { puerta: '#2a2e36' }], [3, 7, 0.9, 1.8, 'a', { puerta: '#2a2e36' }], [15, 7, 0.9, 1.8, 'a', { puerta: '#2a2e36' }]], tejado: { color: TEJA, alto: 3, vuelo: 0.6 } },
    { t: 'casa', a: [9.2, -15], b: [14.2, -15], fondo: 5, alto: 20, muro: ['sillar', 'parda', 0.4], huecos: [[2.5, 16.4, 1.1, 2.2, 'a'], [2.5, 11, 0.5, 1, 'o']], huecosDer: [[2.5, 16.4, 1.1, 2.2, 'a']], huecosIzq: [[2.5, 16.4, 1.1, 2.2, 'a']], tejado: { tipo: 'pinon', color: TEJA, alto: 1.6, vuelo: 0.5 } },
    { t: 'casa', a: [14.5, 2], b: [14.5, 16], fondo: 11, alto: 7.6, muro: '#f0eee8', zocalo: [0.8, ['sillar', 'roja', 0.3]], esquinas: '#9a5a4a', marco: ['sillar', '#9a5a4a'], carp: '#5a3a2a', contras: '#7a3a2e',
      huecos: [[3, 4.4, 1, 1.4], [7, 4.2, 1.1, 2.1, 'b', { balcon: 4.6, macetas: true, hierro: '#5a3a2a' }], [11, 4.4, 1, 1.4], [3, 1.1, 1, 1.3], [7, 0, 1.6, 2.6, 'a', { puerta: '#5a3a2a', dovela: '#9a5a4a' }], [11, 1.1, 1, 1.3]], tejado: { tipo: 'pinon', color: TEJA, alto: 2.4, vuelo: 1.2, canto: '#4a3020', bajo: '#4a3020' } },
    vecina([14.5, 19], [14.5, 33], { alto: 7.2, muro: '#f0eee8', zocalo: [0.8, ['sillar', 'roja', 0.3]], esquinas: '#9a5a4a', marco: ['sillar', '#9a5a4a'], contras: '#3f6a4a', tejado: { color: TEJA, alto: 2.2, vuelo: 1.1, canto: '#4a3020' } }),
    vecina([-24, 8], [-24, -6], { alto: 7.2, muro: '#f0eee8', esquinas: '#9a5a4a', marco: ['sillar', '#9a5a4a'], contras: '#7a3a2e', tejado: { color: TEJA, alto: 2.2, vuelo: 1.1 } }),
    { t: 'monte', desde: -170, hasta: 30, dist: 110, alto: 90, fondo: 240, tipo: 'bosque', color: '#3f6a34', color2: '#2f5630' }, { t: 'monte', desde: 30, hasta: 190, dist: 220, alto: 80, fondo: 260, tipo: 'prado', color: '#6f9a44', color2: '#4f7a3a' },
  ],

  // IRURITA (Baztan). El frontis de piedra oscura entre las casas baztanesas; los árboles que asoman por encima; el farol.
  irurita: [
    ...[[7.5, -5, 11, '#4f8a34'], [12, -8, 10, '#5a9a3a'], [-4.5, -9, 9, '#4f8a34']].map(([x, z, alto, copa]) => ({ t: 'arbol', x, z, alto, copa, ancho: 0.34 })),
    { t: 'farola', tipo: 'clasica', x: -6.2, z: 1.5, alto: 4 },
    { t: 'casa', a: [-21, -3], b: [-8.5, -3], fondo: 10, alto: 7.6, muro: '#f0eee8', zocalo: [0.8, ['sillar', 'roja', 0.3]], esquinas: '#9a5a4a', marco: ['sillar', '#9a5a4a'], carp: '#5a3a2a', contras: '#7a3a2e',
      huecos: [[3, 4.4, 1, 1.4], [6.3, 4.2, 1.1, 2.1, 'b', { balcon: 4.4, macetas: true, hierro: '#5a3a2a' }], [9.6, 4.4, 1, 1.4], [3, 1.1, 1, 1.3], [6.3, 0, 1.6, 2.6, 'a', { puerta: '#5a3a2a', dovela: '#9a5a4a' }]], tejado: { tipo: 'pinon', color: TEJA, alto: 2.4, vuelo: 1.2, canto: '#4a3020', bajo: '#4a3020' } },
    vecina([12.5, -2], [12.5, 12], { alto: 7.4, muro: '#f0eee8', zocalo: [0.8, ['sillar', 'roja', 0.3]], esquinas: '#9a5a4a', marco: ['sillar', '#9a5a4a'], contras: '#3f6a4a', tejado: { color: TEJA, alto: 2.2, vuelo: 1.1, canto: '#4a3020' } }),
    vecina([12.5, 14], [12.5, 28], { alto: 7, muro: ['piedra', 'roja'], marco: ['sillar', '#9a5a4a'], tejado: { color: TEJA, alto: 2.2, vuelo: 1.1 } }),
    vecina([-21, 26], [-21, 12], { alto: 7.2, muro: '#f0eee8', esquinas: '#9a5a4a', marco: ['sillar', '#9a5a4a'], contras: '#7a3a2e', tejado: { color: TEJA, alto: 2.2, vuelo: 1.1 } }),
    vecina([13, 50], [-1, 50], { alto: 7.2, muro: '#f0eee8', esquinas: '#9a5a4a', marco: ['sillar', '#9a5a4a'], tejado: { color: TEJA, alto: 2.2, vuelo: 1.1 } }),
    { t: 'monte', desde: -180, hasta: 180, dist: 200, alto: 85, fondo: 260, tipo: 'bosque', color: '#3f6a34', color2: '#2f5630' },
  ],

  // FONTELLAS (la Ribera). El frontis de ladrillo y piedra, con su remate en escalones (court.js, adornos); la casa rosada de
  // tejado rojo, las casas bajas encaladas, los setos y la calle.
  fontellas: [
    { t: 'suelo', x0: 12, x1: 19.5, z0: -90, z1: 90, tipo: 'asfalto', color: '#6a6c70', rayas: [[3.75, 0, 3.75, 180, 0.12]] },
    { t: 'casa', a: [20, -6], b: [20, 8], fondo: 10, alto: 7.6, muro: '#e2b49c', zocalo: [0.9, '#c9a08a'], carp: '#5a3a2a', huecos: [[3, 4.2, 1, 1.3], [7, 4.2, 1, 1.3], [11, 4.2, 1, 1.3], [3, 1.2, 1, 1.3], [7, 0, 1.2, 2.2, 'p'], [11, 1.2, 1, 1.3]], tejado: { color: '#a8503a', alto: 2 } },
    vecina([20, 10], [20, 23], { alto: 4, muro: '#e8e2d4', tejado: { color: TEJA, alto: 1.4 } }), vecina([-22, 14], [-22, 0], { alto: 3.8, muro: '#e8e2d4', tejado: { color: TEJA, alto: 1.4 } }), vecina([-22, 30], [-22, 16], { alto: 6, muro: ['ladrillo', '#a8643c'], tejado: { color: TEJA, alto: 1.8 } }),
    vecina([-14, -10], [0, -10], { alto: 4.2, muro: '#d8ccb8', tejado: { color: TEJA, alto: 1.5 } }), vecina([14, 50], [0, 50], { alto: 6.2, muro: '#e2b49c', tejado: { color: '#a8503a', alto: 1.8 } }),
    ...[[-8.5, -3.5], [-11.5, -3], [8, -4]].map(([x, z]) => ({ t: 'arbol', x, z, alto: 2.6, copa: '#3f6a34', ancho: 0.62, tronco: '#4a3a2a' })),
    lejos('#a8b4ba', 45),
  ],

  // LEITZA. Detrás, la casa consistorial: de sillería gris, con sus soportales, su balcón corrido y su tejado rojo; las casas
  // de la plaza; y alrededor, los montes verdes de Leitzaldea.
  leitza: [
    { t: 'casa', a: [-24, -5], b: [-7, -5], fondo: 12, alto: 9.2, muro: ['sillar', 'gris', 0.4], esquinas: '#7e7a72', marco: '#8a867c', carp: '#5a3a2a',
      huecos: [[2.6, 0, 1.8, 3, 'a'], [6.3, 0, 1.8, 3, 'a'], [10, 0, 1.8, 3, 'a'], [13.7, 0, 1.8, 3, 'a'], [5, 4.2, 1.1, 2.2, 'b', { balcon: 12, bu: 8.5 }], [8.5, 4.2, 1.1, 2.2, 'b', { balcon: false }], [12, 4.2, 1.1, 2.2, 'b', { balcon: false }], [5, 7.2, 1, 1.3], [8.5, 7.2, 1, 1.3], [12, 7.2, 1, 1.3]], tejado: { color: '#a8503a', alto: 2.4, vuelo: 1 } },
    { t: 'casa', torre: true, a: [-17, -9.5], b: [-14, -9.5], fondo: 3, alto: 13.4, muro: ['sillar', 'gris', 0.4], huecos: [[1.5, 11.6, 1.2, 1.2, 'c', { color: '#f0ece2' }]], tejado: { tipo: 'pinon', color: '#a8503a', alto: 1.2, vuelo: 0.4 } },
    vecina([12.5, -4], [12.5, 10], { alto: 8.4, muro: '#f0eee8', esquinas: '#7e7a72', marco: '#8a867c', contras: '#7a3a2e', tejado: { color: '#a8503a', alto: 2.2, vuelo: 1 } }),
    vecina([12.5, 12], [12.5, 26], { alto: 8, muro: '#e6dcc8', marco: '#8a867c', contras: '#3f6a4a', tejado: { color: '#a8503a', alto: 2.2, vuelo: 1 } }),
    vecina([13, 52], [-1, 52], { alto: 8, muro: '#f0eee8', contras: '#7a3a2e', tejado: { color: '#a8503a', alto: 2.2, vuelo: 1 } }),
    { t: 'monte', desde: -180, hasta: 180, dist: 180, alto: 100, fondo: 280, tipo: 'prado', color: '#6f9a44', color2: '#4f7a3a', bosque: '#3f6a34' },
  ],
};

// (EN HERRI PILOTA, LOS ALREDEDORES CORREGIDOS UNO POR UNO CON SUS FOTOS —28 dic 2026—: Muzqui y su carretera, el Jito Alai y la muralla, Irurita, Leitza: data/frontonReal.js)
if (PILOTA) Object.assign(LUGAR, lugaresReales({ vecina, lejos, VIEJA, L: LUGAR }));

/** El color del terreno de alrededor, donde no es la plaza gris: el prado, los campos de cereal, el adoquín */
export const CAMPO = { izco: '#a39a6a', arraioz: '#5fa838', fontellas: '#9a968e', areso: '#84942e', lana: '#7a8050', nazar: '#6c7a3e', mendaza: '#b9b2a2', roncal: '#7a7440', sartaguda: '#a39a92', luquin: '#77747a', igal: '#9a958a' };
