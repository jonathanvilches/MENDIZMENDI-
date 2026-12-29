// Los frontones del juego, calcados de los de verdad: cada uno, con los colores y la arquitectura de un frontón real de
// las fotos del capítulo «Frontones de Navarra» (src/assets/frontones; datos en data/frontones.js). Lo usan el cubierto
// de cada pueblo, donde se juegan los campeonatos (game/fronton.js, hallVenue), y los «Frontones» de pelota a mano, cada
// uno como en su foto (realVenue).
//
// Antes había siete modelos repartidos por comarca y los cubiertos de una misma comarca salían iguales: Sangüesa, Lumbier,
// Javier, Aoiz, Artajona y Puente la Reina, todos con el de Urroz; los seis del Pirineo, con el de Isaba. El autor, 26 nov
// 2026: «hay que cambiar los frontones para que no sean todos iguales y del mismo color… Sangüesa, Lumbier o varios
// frontones tienen el mismo color»; «dado que ya tienes imágenes reales de los frontones, podías replicar frontones
// reales». Ahora, cada uno de los 32 pueblos con el suyo, sin repetir, y casi siempre uno de su tierra: Isaba, el Erminea
// de Isaba; Roncal, el de Roncal; Ochagavía, el de Igal (su mismo valle de Salazar); Altsasu, el de Olazti, su vecino;
// Tudela, el de Cabanillas; Cortes, el de Fontellas; Viana, el de Marañón…
//
// Cada modelo (MODELOS, por la clave de su foto):
//  · arq: la arquitectura del cubierto, una de las de pelota/court.js (ARQ): pabellon, el moderno oscuro (el Navarra
//    Arena); erminea, techo blanco con cerchas claras y tubos de luz (Isaba); ziordia, igual de claro, con franja de
//    ventanas; iraneta, bóveda de madera laminada con ventanal en arco; igantzi, a dos aguas con cerchas de madera; urroz,
//    a dos aguas con cerchas de acero en celosía; peralta, nave en dientes de sierra.
//  · arqX: lo que cambia de esa arquitectura en este frontón (court.js lo junta con la de base): cercha, el color de las
//    cerchas; boveda: 'metal', la bóveda de chapa en vez de tablas (Allo); fondo, la pared del fondo; derecha, la pared de
//    detrás de la grada ('madera', 'claro' o 'policarbonato'); ventanas ('franja' o 'none'); marcoLado, la franja de color
//    que cierra el frontis por la derecha. Y para los Frontones al aire libre (fronton.js realVenue): red, la red de encima
//    del frontis que se ve en su foto; aire, los colores que cambian al aire libre (el revoque liso de Genevilla); entorno
//    'campo', si la foto es en el monte (si no, las casas del pueblo alrededor); iglesia, si la foto tiene la iglesia detrás;
//    adornos (los pilares de piedra de Nazar, el pelotari pintado de Asarta, el remate de Fontellas, los muros de Izco);
//    marcador ('etxekoa', el de tablas de los pueblos, con el nombre del pueblo); y en los cubiertos, abierto: el lado de
//    la grada sin pared, con sus pilares, como Bidaurreta y Allo.
//  · look: los colores de la cancha, como en su foto: frontis (hormigón pintado) o stone (sillería), wall (pared
//    izquierda), marco (la franja de encima del frontis y de la pared izquierda), line (las rayas), mark (la raya de la
//    chapa), floor y contra (suelo de la cancha y de la contracancha), chapa (el colchón de abajo) y chapaMetal. Con el
//    contraste que pide la pelota: fronton.js los pasa por legible, que oscurece sin cambiar de tono lo que es más claro de
//    la cuenta (por eso el frontis blanco de Mirafuentes sale gris claro, con su chapa naranja).
//  · eu: el lugar en euskera, para «…koaren antzekoa» de la tarjeta de «Elige tu frontón»; es, el de la tarjeta en
//    castellano. Los que son al aire libre en la realidad, en el cubierto «con los colores del de…», que no es el mismo.
//
// Los de los que solo hay foto de fuera (Allo, Bidaurreta, Berrioplano, Almandoz, Olazti, la Mañueta) llevan lo que se ve
// en ella (la bóveda de chapa de Allo, la pared amarilla de Bidaurreta, los pilares rojos y el naranja de Berrioplano, la
// piedra y los ventanales de Almandoz, el blanco y la piedra de Olazti, el hormigón de la Mañueta) y, para la cancha, los
// colores de los reglamentos.
// (escudo: el del letrero de su pared, si no es el de un pueblo del juego: con el formato de data/armas-navarra.js, dibujado
// a partir de lo que enseña su foto, mientras llega el de verdad: entrega/escudos-higgsfield.md)
import { PILOTA } from '../web/pilota.js';
import { modelosReales, RETOQUES } from './frontonReal.js';
const M = (arq, look, o = {}) => ({ arq, look, arqX: o.x || {}, aire: !!o.aire, es: o.es, eu: o.eu, escudo: o.escudo || null });
export const MODELOS = {
  // ---------- cubiertos, por dentro como en su foto ----------
  // (el Erminea de Isaba, calcado de su foto con el cuentagotas, 29 nov 2026: el frontis gris lleno de marcas blancas de
  // pelota, enmarcado por la franja azul ancha de arriba y de la derecha con la raya amarilla por dentro; la chapa negra,
  // lisa (el autor, 29 nov: «no hace falta que copies los textos» de las chapas); la pared izquierda verde con la banda azul clara encima de la raya amarilla; los números en postes
  // amarillos; el sello del ayuntamiento encima de «FRONTON ERMINEA»; las paredes altas de bloques de hormigón, el techo de
  // tablas claras, los ventanales y los haces de sol que entran en diagonal; la luz de día)
  isaba: M('erminea', { calibrado: true, frontis: '#95928a', wall: '#466d25', marco: '#0d60f0', marcoIzq: '#b4dcf2', line: '#f2cf3a', mark: '#f2cf3a', numeros: '#f2cf3a', rayaFrontis: '#f2cf3a',
    seat: '#1552c8', seat2: '#3f7de6', floor: '#5d6457', contra: '#5d6457', cap: '#0d60f0', chapa: '#1c1c1c', chapaMetal: false, marcas: 3, marcasClaras: true, numStyle: 'poste', rayaK: 0.65, brillo: true, nubes: 0.8,
    // (medido en su foto con los postes de los cuadros: el sello, a 21,7 m del frontis, de 2,7 por 3 m; «FRONTON», de 25,1 a
    // 22,2 m, y «ERMINEA», de 21,1 a 18,3 m, con mayúsculas de 45 cm. La raya de su pared está a 9 m y la del juego a 8)
    letrero: { arriba: true, fuente: 'cuna', piezas: [{ dibujo: 'isaba', z: 21.66, y: 6.23, alto: 3.0, ancho: 2.71 }, { texto: 'FRONTON', z0: 25.14, z1: 22.16, y: 4.21, alto: 0.45 }, { texto: 'ERMINEA', z0: 21.14, z1: 18.27, y: 4.21, alto: 0.45 }] },
    luz: { cielo: '#eef2f6', suelo: '#8c8e86', sol: '#fffaf0', hemi: 1.65, solK: 2.5 },
    sol: { color: '#fff6e2', pared: { tipo: 'haces', angulo: 30, ancho: 0.9, hueco: 2.8, k: 0.38 }, frontis: { tipo: 'haces', angulo: -35, ancho: 1.2, hueco: 2.5, k: 0.2 }, suelo: { tipo: 'ventanas', rects: [[10.6, 1.5, 3.2, 2.2], [11, 5.5, 3, 2.4]], k: 0.3 } } },
  { x: { marcoLado: true, marcoLadoAncho: 0.9, marcoArriba: 0.8, altoTex: 'bloques', alto: '#d6d4cf', techoTablas: '#d8c8aa', ventanas: 'franja' }, es: 'Isaba', eu: 'Izaba' }),
  // (Ziordia, calcado de su foto: el frontis de sillería de piedras de tonos crema, beis, gris y pardo, con su filo oscuro,
  // dentro del marco azul ancho que sigue por abajo como chapa; «TOKI-EDER-1947-57» encima, en la pared blanca; la pared
  // izquierda azul que acaba en blanco, sin raya de color; los postes rojos con el disco blanco y el número negro, y LUZE y
  // MOTZ en rojo; el emblema encima de «ZIORDIKO UDALA» con letra de remates; el suelo de losas de hormigón con sus juntas
  // oscuras, que hacen de rayas; la bóveda de yeso blanco)
  ziordia: M('iraneta', { calibrado: true, stone: '#8a7860', stonePaleta: ['#928674', '#857662', '#7a6c58', '#969186', '#a09585', '#7f7c75', '#8a7156', '#9a8a72', '#a39a8c'], stoneLlaga: '#7d705c', stoneTam: [0.32, 0.1, 0.4, 0.9], stoneFilo: '#2a2622', wall: '#0278e6', marco: '#013988', marcoIzq: '#e9e6df', rayaIzq: '#0278e6',
    line: '#4f4943', mark: '#4f4943', numeros: '#c8322c', floor: '#6b655e', contra: '#6b655e', brillo: true, seat: '#0a4aa8', seat2: '#2a6ad0', stoneRelieve: 0.3, stoneJunta: 1.2, stoneSombra: 0.04, chapa: '#013988', chapaMetal: false, marcas: 1.2, numStyle: 'rojo', rayasTxt: { PASA: 'LUZE', FALTA: 'MOTZ' }, rayasLado: { PASA: 1, FALTA: -1 }, rayaK: 0.45, nubes: 0.6,
    // (medido en su foto: el emblema, a 17,4 m del frontis, de 1,7 por 1,7 m, encima del hueco entre las dos palabras;
    // «ZIORDIKO», de 22,6 a 18,2 m, y «UDALA», de 16,7 a 13,8 m, con mayúsculas de medio metro. Su raya está a 9,3 m)
    letrero: { arriba: true, fuente: 'romana', piezas: [{ dibujo: 'ziordia', z: 17.43, y: 5.86, alto: 1.69, ancho: 1.73 }, { texto: 'ZIORDIKO', z0: 22.61, z1: 18.19, y: 4.31, alto: 0.49 }, { texto: 'UDALA', z0: 16.66, z1: 13.76, y: 4.3, alto: 0.5 }] },
    rotulos: [{ en: 'frente', x: 0.6, y: 10.55, color: '#1c1c1c', gastado: false, lineas: [{ t: 'TOKI-EDER-1947-57', alto: 0.34, fuente: 'cuadrada' }] }],
    cap: '#e9e6df',
    luz: { cielo: '#eef1f4', suelo: '#8f8a80', sol: '#fffaf2', hemi: 1.7, solK: 2.2 } },
  { x: { altoSala: 11.2, boveda: 'yeso', claro: '#ecebe6', fondo: '#ecebe6', alto: '#ecebe6', sobre: '#ecebe6', marcoLado: true, marcoLadoAncho: 0.7, derecha: 'claro', ventanas: 'none' }, es: 'Ziordia', eu: 'Ziordia' }),
  // (Irañeta, calcado de su foto: el frontis y la pared izquierda del mismo verde, con las rayas amarillas finas arriba y a la
  // derecha del frontis y ningún color más; la chapa negra, lisa; los números con poste y disco amarillos; sin
  // nombre en la pared; el suelo claro; la bóveda de madera laminada con el ventanal en arco; y el sol, que entra por las
  // rendijas en rayas largas sobre la pared izquierda y moteado por los árboles sobre el frontis y el suelo)
  iraneta: M('iraneta', { calibrado: true, frontis: '#86b03e', wall: '#6a962c', marco: '#6a962c', marcoIzq: '#6a962c', line: '#f2cf3a', mark: '#f2cf3a', rayaFrontis: '#f2cf3a', numeros: '#f2cf3a',
    floor: '#5f5b50', contra: '#5f5b50', seat: '#3a5f2c', seat2: '#4a7436', chapa: '#161616', chapaMetal: false, marcas: 0.8, numStyle: 'poste-disco', rayaK: 0.6,
    luz: { cielo: '#f3efe6', suelo: '#a49c8a', sol: '#fff3d8', hemi: 1.5, solK: 2.6, dir: [1.0, 0.7, 0.3] },
    sol: { color: '#fff1d2',
      pared: [{ tipo: 'bandas', desde: 0.9, hasta: 6.0, paso: 0.8, grueso: 0.42, suave: 0.16, k: 0.3 }, { tipo: 'rayas', alturas: [6.6], grueso: 0.16, suave: 0.03, k: 0.6 }],
      frontis: [{ tipo: 'bandas', desde: 0.6, hasta: 6.2, paso: 0.8, grueso: 0.42, pend: 0.2, suave: 0.16, k: 0.19 }, { tipo: 'bandas', desde: 6.55, hasta: 6.6, paso: 5, grueso: 0.09, pend: 0.22, suave: 0.03, k: 0.5 },
        { tipo: 'arboles', zona: [5.6, 10.2, 0.9, 3.0], suave: 0.5, angulo: 8, ramas: 16, hojas: 0.7, largo: [1, 3.2], bocados: 8, k: 0.5 }],
      suelo: { tipo: 'arboles', zona: [1.4, 14.5, 10.5, 34], suave: 1.1, angulo: 62, ramas: 60, hojas: 0.3, bocados: 26, grosor: [0.1, 0.34], largo: [2.5, 7], filo: 0.1, k: 0.6 } } },
  { x: { altoSala: 11.4, cercha: '#7a5230', tablas: '#6b4a2e', sinLuces: true, frente: '#86b03e', sobre: '#86b03e' }, es: 'Irañeta', eu: 'Irañeta' }),
  // (Igantzi, con su foto: el frontis de sillares de piedra gris clara, regulares, con la franja azul encima y a la derecha;
  // la pared izquierda verde con el remate claro; encima del frontis, la chapa ondulada gris hasta el techo de madera; a la
  // derecha, la pared verde)
  igantzi: M('igantzi', { calibrado: true, stone: '#cfd1d6', stonePaleta: ['#d6d8d9', '#c6c8c8', '#e0e2e2', '#bcbebd', '#cdcfd2'], stoneTam: [0.62, 0.04, 1.2, 0.3], stoneLlaga: '#9c9e9d', wall: '#78aa72', marco: '#2350c8', marcoIzq: '#e6e4dc',
    line: '#f1efe8', mark: '#e6e4dc', seat: '#3d7a3a', seat2: '#55995a', floor: '#7d827a', contra: '#7d827a', chapa: '#8f9190', chapaMetal: false, marcas: 0.9, marcasClaras: false, nubes: 0.6,
    luz: { cielo: '#efeee8', suelo: '#8f8a7c', sol: '#fff2dc', hemi: 1.7, solK: 2.0 } },
  { x: { marcoLado: true, marcoLadoAncho: 0.6, sobreTex: 'ondulada', sobre: '#aeb3b6', derecha: 'claro', claro: '#78aa72', fondo: '#78aa72' }, es: 'Igantzi', eu: 'Igantzi' }),
  // (como en su foto: la pared izquierda blanca, el frontis de hormigón gris y, a la derecha, las paredes amarillas)
  // (calcado con el cuentagotas, 29 nov 2026: la pared izquierda de revoco blanco roto con su raya negra arriba y los postes
  // negros finos de los cuadros, con los cortos de medio cuadro; el frontis de placas de piedra gris parda, moteada, con
  // su filo negro y la chapa de lo mismo; a la derecha y arriba, la pared amarilla con su zócalo verde oscuro; el suelo
  // de hormigón pulido claro con rayas negras finas; las cerchas rojas de acero en celosía)
  urroz: M('urroz', { calibrado: true, frontis: '#777077', wall: '#d6dbe2', marco: '#777077', marcoIzq: '#d6dbe2', rayaIzq: '#1e1e1e', rayaFrontis: '#1e1e1e', line: '#2a2a2a', mark: '#2a2a2a', numeros: '#1e1e1e',
    seat: '#2f4f3a', seat2: '#48705a', floor: '#a9a69e', contra: '#a9a69e', chapa: '#6e676c', chapaMetal: false, cap: '#d6dbe2', numStyle: 'poste', numMedios: true, rayaK: 0.5, marcas: 1.4, marcasClaras: false, granito: 1, brillo: true, nubes: 0.5,
    luz: { cielo: '#f1efe8', suelo: '#a09a8c', sol: '#fff6e4', hemi: 1.9, solK: 1.8 } },
  { x: { derecha: 'claro', claro: '#e7c25a', fondo: '#e7c25a', sobre: '#e7c25a', zocalo: '#2f4f3a' }, es: 'Urroz', eu: 'Urroz' }),
  // (Petilla de Aragón: todo azul, con el remate naranja arriba, los postes y la raya amarillos y el suelo de resina gris azulado)
  // (29 nov 2026, con su foto: la pared azul con la raya naranja arriba; los postes amarillos con su disco y los cortos de
  // medio cuadro; «Ayuntamiento de Petilla de Aragón» en blanco, con letra humanista, a la derecha del escudo; el suelo de
  // resina azul grisáceo oscuro, que brilla y refleja la pared)
  petilla: M('erminea', { calibrado: true, frontis: '#2390ee', wall: '#2390ee', marco: '#e8862e', marcoIzq: '#e8862e', rayaIzq: '#e8862e', line: '#e9e6dc', mark: '#f2b03a', numeros: '#f2b03a', rayaFrontis: '#e8862e',
    seat: '#1a55a8', seat2: '#3d7fd0', floor: '#58708c', contra: '#58708c', chapa: '#1f6fc8', chapaMetal: false, cap: '#e8862e', numStyle: 'poste-disco', numMedios: true, rayaK: 0.6, marcas: 0.6, brillo: true, nubes: 0.7,
    // (medido en su foto, que es de frente: el escudo con su corona, a 11,6 m del frontis, de 1,3 por 1,6 m, y debajo
    // «2020»; a su derecha las dos líneas, de 10,8 a 6,4 m, con mayúsculas de 36 cm. Su pared mide 7,1 m y la del juego 8)
    letrero: { fuente: 'humanistafuerte', color: '#ffffff', piezas: [{ dibujo: 'petilla', z: 11.64, y: 6.315, alto: 1.58, ancho: 1.3 }, { texto: '2020', z0: 12.1, z1: 11.21, y: 5.265, alto: 0.25 },
      { texto: 'Ayuntamiento de', z0: 10.8, z1: 6.4, y: 6.3, alto: 0.36 }, { texto: 'Petilla de Aragón', z0: 10.8, z1: 6.38, y: 5.675, alto: 0.35 }] },
    luz: { cielo: '#edf1f6', suelo: '#7d8590', sol: '#fffaf0', hemi: 1.9, solK: 1.8 } },
  { x: { marcoLado: false, fondo: '#dfe4ea' }, es: 'Petilla', eu: 'Petilla',
    // (el de su pared, con corona: los cuatro cuarteles de Aragón, como se ve en la foto)
    escudo: { id: 'fr-petilla', timbre: 'corona', part: 'cuartelado', q: [{ f: 'oro', ch: [{ c: 'holm', t: 'sinople', at: [0.5, 0.6], s: 0.72 }, { c: 'cross', t: 'gules', at: [0.5, 0.14], s: 0.22 }] }, { f: 'azur', ch: [{ c: 'cross', t: 'plata', at: [0.3, 0.3], s: 0.42 }] }, { f: 'plata', ch: [{ c: 'cross', t: 'gules', at: [0.5, 0.5], s: 0.95 }] }, { f: 'oro', ch: [{ c: 'pales4', t: 'gules' }] }] } }),
  'navarra-arena': M('pabellon', { frontis: '#2b6a56', wall: '#2b6a56' }, { es: 'el Navarra Arena', eu: 'Navarra Arena' }),
  // ---------- cubiertos de los que hay foto de fuera ----------
  peralta: M('peralta', { frontis: '#6e2a35', wall: '#6e2a35', floor: '#8e8a80', contra: '#aaa497' }, { es: 'Peralta', eu: 'Azkoien' }),
  allo: M('iraneta', { frontis: '#4a7a8a', wall: '#4a7a8a', marco: '#d9dde0', floor: '#8c8c88', contra: '#a3a39e', chapa: '#2f4f5e', chapaMetal: false }, { x: { abierto: true, boveda: 'metal', cercha: '#c9ced3', derecha: 'claro', claro: '#e6e3dc', fondo: '#cfcac0' }, es: 'Allo', eu: 'Allo' }),
  bidaurreta: M('urroz', { frontis: '#cfb24a', wall: '#cfb24a', floor: '#9e9a8e', contra: '#b2ad9f', chapa: '#6b5a2a', chapaMetal: false }, { x: { abierto: true, cercha: '#a2a7ad', derecha: 'claro', fondo: '#d9c46a' }, es: 'Bidaurreta', eu: 'Bidaurreta' }),
  berrioplano: M('urroz', { frontis: '#d9902e', wall: '#d9902e', marco: '#c8322c', floor: '#8f8d88', contra: '#a7a49c', chapa: '#9a2a24', chapaMetal: false }, { x: { cercha: '#c8322c', fondo: '#e9c86a', derecha: 'claro', claro: '#e9e4d6' }, es: 'Berrioplano', eu: 'Berriobeiti' }),
  almandoz: M('igantzi', { stone: '#8f8a80', wall: '#3e6a8a', floor: '#8a8d88', contra: '#a19e95', chapa: '#38503f', chapaMetal: false }, { x: { ventanas: 'franja', cercha: '#5a3a22', fondo: '#9a958a' }, es: 'Almandoz', eu: 'Almandoz' }),
  olazagutia: M('erminea', { frontis: '#2a4a7a', wall: '#2a4a7a', marco: '#b9a77f', floor: '#8b8f8a', contra: '#a4a69e', chapa: '#7a2b22', chapaMetal: false }, { x: { fondo: '#ecebe6', marcoLado: true }, es: 'Olazagutía', eu: 'Olazti' }),
  manueta: M('pabellon', { frontis: '#7f8c96', wall: '#5f6f7d', floor: '#6f7476', contra: '#8a8e8f', chapa: '#3a444c', chapaMetal: true }, { x: { fondo: '#9a9a96', sobre: '#4a4c50', derecha: 'claro', claro: '#b9b7b0' }, es: 'la Mañueta', eu: 'Mañueta' }),
  // (los dos murales: el pelotari verde de Lakuntza y el trinquete azul verdoso de Lekunberri)
  lakuntza: M('iraneta', { frontis: '#5b9a3e', wall: '#5b9a3e', marco: '#f0d03a', line: '#f4f2ec', floor: '#8d918a', contra: '#a3a69e', chapa: '#d8642a', chapaMetal: false }, { x: { boveda: 'metal', cercha: '#3e6e2e' }, es: 'Lakuntza', eu: 'Lakuntza' }),
  lekunberri: M('pabellon', { frontis: '#2f7f86', wall: '#2f7f86', floor: '#646d70', contra: '#7c8588', chapa: '#b8342e', chapaMetal: false, mark: '#f3f2ec' }, { x: { fondo: '#7fa7ad' }, es: 'Lekunberri', eu: 'Lekunberri' }),
  // ---------- al aire libre en la realidad: en el cubierto, sus colores ----------
  // (los de al aire libre, calcados de su foto, 29-30 nov 2026: sin oscurecer (calibrado), con la raya del color de la suya, sin
  // la chapa de arriba ni su raya, que no tienen, y con lo que cada uno tiene alrededor)
  // (Areso: la pared izquierda verde oscuro con la red encima, el frontis de sillería gris con las llagas claras, las rayas negras
  // y los números amarillos)
  areso: M('igantzi', { calibrado: true, juntas: false, stone: '#77756f', stonePaleta: ['#7d7b75', '#6f6d68', '#85837c', '#66645f', '#8e8c84'], stoneLlaga: '#a3a199', stoneTam: [0.36, 0.2, 0.5, 0.7], wall: '#2f6b4f', marcoIzq: '#2f6b4f', rayaIzq: '#2f6b4f',
    floor: '#a5a6a2', contra: '#8d8d89', chapa: '#6f6d68', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#1c1c1c', line: '#e6e4de', numeros: '#e2c23a', numStyle: 'poste-disco', marcas: 0.5 },
  { x: { fondo: '#8f8b82', cercha: '#7a5030', red: true }, aire: true, es: 'Areso', eu: 'Areso' }),
  // (Igal: verde gastado, con los desconchones blancos, el remate curvo con su placa encima del frontis y los postes blancos)
  igal: M('iraneta', { calibrado: true, juntas: false, frontis: '#5a9450', wall: '#4e8a4a', marcoIzq: '#4e8a4a', rayaIzq: '#4e8a4a', floor: '#7f8080', contra: '#8a8a88', chapa: '#5a9450', chapaMetal: false, chapaArriba: false, rayaArriba: false,
    mark: '#27402a', line: '#e6e4de', numeros: '#ecece6', numStyle: 'poste', marcas: 3, marcasClaras: true },
  { x: { red: true, adornos: [{ tipo: 'fronton', color: '#5a9450' }] }, aire: true, es: 'Igal', eu: 'Igari' }),
  // (Galbarra: el frontis verde oscuro suelto, con su raya blanca a la izquierda y la negra abajo, y a la derecha el murete
  // verde con los postes blancos de los cuadros)
  lana: M('igantzi', { calibrado: true, juntas: false, frontis: '#2a6a50', wall: '#2a6a50', floor: '#8f9592', contra: '#959a97', chapa: '#2a6a50', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#1c1c1c', line: '#ecece6', marcas: 0.5 },
  { x: { cercha: '#4a3424', fondo: '#c9c3b5', red: true, adornos: [{ tipo: 'murete', color: '#2a6a50' }] }, aire: true, es: 'Galbarra', eu: 'Galbarra' }),
  // (Nazar: el frontis verde suelto, con sus dos contrafuertes de arenisca, la raya blanca de abajo y la red en su marco)
  nazar: M('ziordia', { calibrado: true, juntas: false, frontis: '#4a9a52', wall: '#4a9a52', floor: '#8d8f8b', contra: '#9a9b96', chapa: '#4a9a52', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#ecece6', line: '#e6e4de', marcas: 0.6, marcasClaras: true },
  { x: { marcoLado: false, red: true, adornos: [{ tipo: 'contrafuertes', color: '#a58a62', alto: 4.6 }] }, aire: true, es: 'Nazar', eu: 'Nazar' }),
  // (Mirafuentes: el frontis blanco con la franja naranja abajo y su raya negra, y los contrafuertes blancos)
  mirafuentes: M('ziordia', { calibrado: true, juntas: false, frontis: '#eceae6', wall: '#eceae6', floor: '#9a9a96', contra: '#a8a7a2', chapa: '#f07a1c', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#1c1c1c', line: '#3a3a3a', marcas: 0.3, marcasClaras: false },
  { x: { marcoLado: false, red: true, adornos: [{ tipo: 'contrafuertes', color: '#eceae6', alto: 3.2, ancho: 1.3, pegado: true }, { tipo: 'escudo', dibujo: 'mirafuentes', x: -0.18, y: 8.5, alto: 1.17 }] }, aire: true, es: 'Mirafuentes', eu: 'Mirafuentes' }),
  // (Mendaza: la arenisca roja, de sillares desiguales con el mortero claro, la raya negra y la red en su marco de acero)
  mendaza: M('igantzi', { calibrado: true, juntas: false, stone: '#8f5a48', stonePaleta: ['#9a5f4a', '#844f40', '#a56a54', '#7a4a3c', '#b0836a', '#8a6658', '#96705e'], stoneLlaga: '#b8a394', stoneTam: [0.3, 0.14, 0.35, 0.5], wall: '#7c5a48',
    floor: '#a9a69e', contra: '#b3aea3', chapa: '#844f40', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#1c1c1c', line: '#e6e4de', marcas: 0.3 },
  { x: { cercha: '#3e2a1e', fondo: '#b6a48c', red: true }, aire: true, es: 'Mendaza', eu: 'Mendaza' }),
  // (Genevilla: la sillería ocre de piezas grandes y lisas, la raya gris verdosa, y pegada a su izquierda la casa asalmonada
  // con el balcón de flores, el mural de azulejos y el banco rojo)
  genevilla: M('urroz', { calibrado: true, juntas: false, stone: '#a8825a', stonePaleta: ['#ad875e', '#a37d56', '#b48e64', '#9a7650', '#a98560'], stoneLlaga: '#9d7b54', stoneTam: [0.55, 0.08, 1.1, 0.5], stoneJunta: 1.2, stoneSombra: 0.03, stoneRelieve: 0.15,
    wall: '#c9805e', floor: '#a8a49a', contra: '#b3aea3', chapa: '#9a7650', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#7d8a7a', line: '#e6e4de', marcas: 0.3 },
  { x: { cercha: '#6a3a2a', fondo: '#e0b48e', derecha: 'claro', claro: '#efe6d8', red: true, adornos: [] }, aire: true, es: 'Genevilla', eu: 'Genevilla' }),
  // (Asarta: el frontis ocre amarillo con el zócalo crema y su raya parda, el pelotari pintado de blanco y, a la derecha, la
  // torre de mampostería con las esquinas de sillares rojizos)
  asarta: M('urroz', { calibrado: true, juntas: false, frontis: '#d2b86c', wall: '#d2b86c', floor: '#a3a19b', contra: '#aeaba3', chapa: '#e0d3a8', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#7a4636', line: '#e6e4de', marcas: 0.3, marcasClaras: false },
  { x: { cercha: '#8c4a38', fondo: '#cdb27c', adornos: [{ tipo: 'pintura', x: 3.6, y: 5.6, alto: 2.8, ancho: 1.8 }, { tipo: 'torre', pegado: false }] }, aire: true, es: 'Asarta', eu: 'Asarta' }),
  // (Marañón: la sillería de arenisca ocre, lisa y regular, con la raya clara, y pegada a su izquierda la casa blanca de zócalo ocre)
  maranon: M('igantzi', { calibrado: true, juntas: false, stone: '#b39a66', stonePaleta: ['#b89f6a', '#ac935f', '#c0a874', '#a58c5a', '#b59c68'], stoneLlaga: '#a8905e', stoneTam: [0.42, 0.04, 0.8, 0.3], stoneJunta: 1.2, stoneSombra: 0.03, stoneRelieve: 0.15,
    wall: '#b39a66', floor: '#b3b0a8', contra: '#b9b6ae', chapa: '#ac935f', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#e8e2d0', line: '#e6e4de', marcas: 0.3 },
  { x: { cercha: '#6a4a2a', fondo: '#d8d0c0', red: true, adornos: [] }, aire: true, es: 'Marañón', eu: 'Marañon' }),
  // (Roncal: la pared izquierda de hormigón oscuro, alta, y el frontis de bloques grises claros; en el prado, sin casas)
  roncal: M('urroz', { calibrado: true, juntas: false, stone: '#9c9c96', stonePaleta: ['#a2a29c', '#94948e', '#aaaaa4', '#8c8c86'], stoneLlaga: '#7f7f7a', stoneTam: [0.28, 0.03, 0.55, 0.2], wall: '#4f5254', marcoIzq: '#4f5254', rayaIzq: '#4f5254',
    floor: '#77787a', contra: '#808184', chapa: '#94948e', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#2a2a2a', line: '#e6e4de', numeros: '#c9c9c4', numStyle: 'poste', marcas: 0.4, paneles: 2.4 },
  { x: { cercha: '#3a3d42', derecha: 'claro', claro: '#d9d8d2', fondo: '#a9a9a4', entorno: 'campo' }, aire: true, es: 'Roncal', eu: 'Erronkari' }),
  leitza: M('urroz', { frontis: '#b3b1aa', wall: '#a9a8a2', floor: '#8a8c8a', contra: '#9a9a94', chapa: '#5a6066', chapaMetal: false }, { x: { cercha: '#8a9096', fondo: '#c9c7c0' }, aire: true, es: 'Leitza', eu: 'Leitza' }),
  // (Sartaguda: la pared izquierda verde, el frontis de revoco beige con su remate y la franja verde abajo)
  sartaguda: M('ziordia', { calibrado: true, juntas: false, frontis: '#c9bd9f', wall: '#4f8a52', marcoIzq: '#4f8a52', rayaIzq: '#4f8a52', floor: '#a9a6a0', contra: '#b0ada6', chapa: '#4a7a4c', chapaMetal: false, chapaArriba: false, rayaArriba: false,
    mark: '#3a5a3c', line: '#e6e4de', numeros: '#ecece6', numStyle: 'poste', marcas: 0.5 },
  { x: { marcoLado: false, fondo: '#e2d9c2', adornos: [{ tipo: 'fronton', color: '#c9bd9f', ancho: 3.4, alto: 1.1 }] }, aire: true, es: 'Sartaguda', eu: 'Sartaguda' }),
  // (Cabanillas, con su foto de la pared izquierda: verde, con el escudo cuartelado (las cadenas de Navarra, la cruz blanca
  // sobre azul de la Orden de San Juan y el león) bajo su yelmo, «CABANILLAS» en amarillo debajo y, más abajo, dos líneas
  // pequeñas en blanco del Mundial de 2002)
  cabanillas: M('pabellon', { frontis: '#629f76', wall: '#629f76', seat: '#7a2b22', seat2: '#a8473a', floor: '#93918a', contra: '#a8a497', chapa: '#7a2b22', chapaMetal: false,
    juntas: false, marcas: 0.4, numStyle: 'poste',
    letrero: { arriba: true, fuente: 'palo', color: '#e6cf4a', dibujo: 'cabanillas', z: 0.3, escala: 1.18, arcoBajo: 0.056, arcoAng: 0.256, arcoRadio: 0.34, arcoCentro: 0.74 },
    rotulos: [{ en: 'izq', z: 10.35, y: 2.9, color: '#f1f1ec', gastado: false, lineas: [{ t: 'MUNDIAL NAVARRA 2002', alto: 0.12, fuente: 'cuadrada', grueso: 0.09 }] }, { en: 'izq', z: 10.35, y: 2.2, color: '#f1f1ec', gastado: false, lineas: [{ t: 'NAFARROAKO 2002 MUNDIALA', alto: 0.12, fuente: 'cuadrada', grueso: 0.09 }] }] },
  { x: { fondo: '#c9b393' }, aire: true, es: 'Cabanillas', eu: 'Cabanillas',
    escudo: { id: 'fr-cabanillas', timbre: 'yelmo', part: 'cuartelado', q: [{ f: 'gules', ch: [{ c: 'cadenas', t: 'oro' }] }, { f: 'azur', ch: [{ c: 'cross', t: 'plata', at: [0.5, 0.5], s: 0.72 }] }, { f: 'gules', ch: [{ c: 'lion', t: 'oro', at: [0.5, 0.52], s: 0.8 }] }, { f: 'gules', ch: [{ c: 'cadenas', t: 'oro' }] }] } }),
  // (Luquin, el viejo: la pared izquierda y el frontis verdes, muy gastados y con verdín, la raya blanca y la red de postes verdes)
  luquin: M('erminea', { calibrado: true, juntas: false, frontis: '#3f6e46', wall: '#3f6e46', marcoIzq: '#3f6e46', rayaIzq: '#3f6e46', floor: '#6f6f6c', contra: '#777774', chapa: '#3f6e46', chapaMetal: false, chapaArriba: false, rayaArriba: false,
    mark: '#ecece6', line: '#e6e4de', numeros: '#ecece6', numStyle: 'poste', marcas: 1.2, marcasClaras: false },
  { x: { marcoLado: false, fondo: '#d6cfbf', red: true }, aire: true, es: 'Luquin', eu: 'Luquin' }),
  fontellas: M('peralta', { stone: '#a8744e', wall: '#b07a50', floor: '#a49c90', contra: '#b8ab97', chapa: '#6a3a26', chapaMetal: false }, { x: { fondo: '#b8825a', adornos: [{ tipo: 'remate' }] }, aire: true, es: 'Fontellas', eu: 'Fontellas' }),
  // (los de las fotos que no tenían modelo: Izco, con sus muros de piedra escalonados a los lados del frontis verde y la red;
  // Arraioz, con su marcador de tablas ETXEKOA / KANPOKOA)
  izco: M('urroz', { frontis: '#3f6a4a', wall: '#3f6a4a', floor: '#a19d93', contra: '#b2ad9f', chapa: '#2e4e38', chapaMetal: false }, { x: { red: true, adornos: [{ tipo: 'muros', color: '#a8936e' }] }, aire: true, es: 'Izco', eu: 'Itzko' }),
  arraioz: M('igantzi', { frontis: '#3e7a52', wall: '#3e7a52', floor: '#9fa29b', contra: '#b0b1a9', chapa: '#2e5a3e', chapaMetal: false }, { x: { marcador: 'etxekoa' }, aire: true, es: 'Arraioz', eu: 'Arraioz' }),
  irurita: M('peralta', { stone: '#8a8378', wall: '#5f7a66', floor: '#8c8e8b', contra: '#a09c92', chapa: '#4a4a44', chapaMetal: false }, { x: { fondo: '#a39d92' }, aire: true, es: 'Irurita', eu: 'Irurita' }),
};
// (EN HERRI PILOTA, COMO EN SUS FOTOS POR DENTRO —28 dic 2026—: los que tenían la cancha a ojo o llevaban la de otro pueblo, encima de estos: data/frontonReal.js)
if (PILOTA) { Object.assign(MODELOS, modelosReales(M)); for (const [k, r] of Object.entries(RETOQUES)) MODELOS[k] = { ...MODELOS[k], ...(r.base ? M(r.base, {}, { x: {}, es: MODELOS[k].es, eu: MODELOS[k].eu }) : {}), look: { ...(r.base ? {} : MODELOS[k].look), ...r.look }, arqX: { ...(r.base ? {} : MODELOS[k].arqX), ...r.x } }; }
// el cubierto de cada pueblo, sin repetir ninguno (y casi siempre de su tierra). Los nueve de los campeonatos con
// imagen de su cancha en «Elige tu frontón» (src/assets/frontones-juego/<pueblo>-cubierto.webp) mantienen el suyo salvo
// Sangüesa, Estella y Puente la Reina, que compartían el de Urroz o el de Isaba con otros
export const MODELO_TOWN = {
  // Bidasoa y Baztan
  elizondo: 'iraneta', lesaka: 'igantzi', etxalar: 'almandoz', 'amaiur-maya-del-baztan': 'irurita', ituren: 'urroz', zugarramurdi: 'leitza',
  // Larraun y Leitzaldea
  leitza: 'ziordia', lekunberri: 'lekunberri',
  // Cuenca de Pamplona
  pamplona: 'navarra-arena', irulegi: 'berrioplano',
  // Pirineo
  'isaba-izaba': 'isaba', 'erronkari-roncal': 'roncal', 'otsagabia-ochagavia': 'igal', aribe: 'lana', 'burgui-burgi': 'luquin', 'orreaga-roncesvalles': 'areso',
  // Prepirineo y Sangüesa
  aoiz: 'nazar', sanguesa: 'petilla', lumbier: 'genevilla', javier: 'mirafuentes',
  // Sakana
  'altsasu-alsasua': 'olazagutia', irurtzun: 'lakuntza',
  // Tierra Estella
  estella: 'allo', viana: 'maranon',
  // Valdizarbe
  'puente-la-reina': 'manueta', artajona: 'asarta',
  // Zona Media
  tafalla: 'sartaguda', olite: 'bidaurreta', ujue: 'mendaza',
  // Ribera
  tudela: 'cabanillas', cortes: 'fontellas', marcilla: 'peralta',
};
// (los amarillos claros se oscurecen para que se vea la pelota y salen todos caqui: uno solo por zona. Viana, el de Marañón;
// Olite, el de Bidaurreta; Artajona, el frontis amarillo de Asarta con la pared del rojo de sus esquinas de arenisca)
// (un pueblo que no esté en la lista, uno de su comarca)
const MODELO_COMARCA = { bidasoa: 'igantzi', pirineo: 'isaba', 'larraun-leitzaldea': 'ziordia', sakana: 'iraneta', pamplona: 'navarra-arena', prepirineo: 'urroz', sanguesa: 'petilla', 'tierra-estella': 'allo', 'valdizarbe-novenera': 'manueta', 'zona-media': 'sartaguda', ribera: 'cabanillas', 'ribera-alta': 'peralta' };
/** El modelo (clave de MODELOS) del cubierto de un pueblo (su def de data/levels.js). */
export const arqDe = (def = {}) => MODELO_TOWN[def.id] || MODELO_COMARCA[def.comarca] || 'navarra-arena';
/** Los colores de la cancha de cada modelo. */
export const ARQ_LOOK = Object.fromEntries(Object.entries(MODELOS).map(([k, m]) => [k, m.look]));
// (29 dic 2026, y desde el mismo día también en Herriz Herri: el cubierto de cada pueblo toma la forma y los colores de un frontón de verdad, pero no lo que lleva ESCRITO: el de Etxalar
// decía «EDERRENA PILOTALEKUA», el de Leitza «ZIORDIKO UDALA» y el de Olite «BIDAURRETA». Si no es el suyo, fuera sus letreros, sus escudos y su placa, y en
// la pared, el escudo y el nombre del pueblo con la letra de aquel; en una pared clara, el nombre en oscuro, que en blanco no se leía: Artajona)
if (PILOTA) MODELO_TOWN['amaiur-maya-del-baztan'] = 'arraioz';   // (solo en Herri Pilota, donde el de Irurita, con su foto, es de piedra casi negra y al aire libre: Amaiur, como el cubierto de Arraioz, también de Baztan)
const esSuyo = (def, k) => !def?.id || k === 'navarra-arena' || String(def.id).startsWith(k);
const luzDe = (h) => { const c = String(h).replace('#', ''), v = (i) => { const x = parseInt(c.length === 3 ? c[i] + c[i] : c.slice(i * 2, i * 2 + 2), 16) / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * v(0) + 0.7152 * v(1) + 0.0722 * v(2); };
export const contrasteDe = (a, b) => { const x = luzDe(a), y = luzDe(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const LETRA_CLARA = '#fbf8f0', LETRA_OSCURA = '#2a2620';
/** Los colores de la cancha del cubierto de un pueblo, con los del modelo k y sin los rótulos de otro pueblo. */
export function lookPueblo(def, k) {
  const A = ARQ_LOOK[k] || {}; if (esSuyo(def, k)) return A;
  const L = A.letrero, ajeno = L && (L.piezas || L.dibujo || L.pie), pared = A.wall || A.frontis || '#2f5a46', letra = ajeno ? { arriba: L.arriba, fuente: L.fuente, color: L.color } : { ...L };
  if (contrasteDe(letra.color || LETRA_CLARA, pared) < 2.5) letra.color = contrasteDe(LETRA_CLARA, pared) < 2.5 ? LETRA_OSCURA : LETRA_CLARA;
  return { ...A, rotulos: null, letrero: letra };
}
/** Y su arquitectura, sin el escudo pintado de otro pueblo. */
export function arqXPueblo(def, k) { const x = MODELOS[k]?.arqX; return !x?.adornos || esSuyo(def, k) ? x : { ...x, adornos: x.adornos.filter(a => !a.dibujo) }; }
/** La foto del frontón de verdad de cada modelo y cómo se dice en la tarjeta de «Elige tu frontón»: «Como el de Isaba»
 *  (o, si el de verdad es al aire libre, «Con los colores del de Areso»). */
export const ARQ_REF = Object.fromEntries(Object.entries(MODELOS).map(([k, m]) => [k, [k,
  m.aire ? `Con los colores del de ${m.es}` : /^el /.test(m.es) ? `Como ${m.es}` : `Como el de ${m.es}`,
  m.aire ? `${euDe(m.eu)}aren koloreekin` : `${euDe(m.eu)}aren antzekoa`]]));
// (el lugar con su -ko del euskera: Izabako, Azkoiengo, Urrozko…; la Mañueta, Mañuetako; el Navarra Arena, tal cual)
function euDe(n) {
  if (/Arena$/.test(n)) return n;
  const ult = n.slice(-1).toLowerCase();
  return n + (/[aeiou]/.test(ult) ? 'ko' : /[nl]/.test(ult) ? 'go' : 'ko');
}
