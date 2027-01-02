// LOS FRONTONES, IGUALES QUE LOS DE VERDAD, SEGUNDA VUELTA (28 dic 2026, noche; el autor: «que revises todos los frontones, uno por uno, para ver si
// realmente son así, tienen esa forma, ese color, el color del colchón, el color de la chapa, que los exteriores sean así, los edificios»; «Es muy
// importante que sean exactamente igual para que la gente de esos pueblos se identifique»).
//
// De once frontones el juego solo tenía la foto de fuera y los colores de la cancha estaban puestos a ojo; siete no tenían foto y llevaban los de otro
// pueblo; y tres que en la realidad están cubiertos salían al aire libre. Aquí va lo que enseñan sus fotos por dentro: paredes, frontis, marco, colchón,
// rayas, postes de los cuadros, suelo, contracancha, techo, escudo y letrero de la pared. Los colores, con el cuentagotas, quitándole a cada foto su
// sombra o su sol. Las fotos son solo una guía para mirar: no están en el juego.
//
// Solo para Herri Pilota (data/frontonArq.js y data/frontones.js lo ponen encima de lo suyo si PILOTA): Herriz Herri sigue con los de antes.
const TEJA = '#a25c44';

/** Los modelos: por la clave de su foto o, si no tiene, por su id. M, la de data/frontonArq.js */
// (y lo que comparten: el marcador, más pequeño y a la derecha del marco del frontis, sin pisarlo, con la puerta debajo; y la pared del lado de la grada,
// con la luz de los ventanales, que daba casi negra)
const remata = (o) => { for (const m of Object.values(o)) { const x = m.arqX; if (m.aire || !m.look.calibrado) continue; const an = x.marcoLado ? (x.marcoLadoAncho || 0.5) : 0;
  x.marcador ??= { ancho: 2.6, x: Math.max(0.75, 0.3 + an + 0.35), y: 4.2 }; x.puertaX ??= an ? an - 0.1 : 0; x.ladoLuz ??= 0.42; } return o; };

export const modelosReales = (M) => remata({
  // ---------- los que tenían la cancha a ojo ----------
  // (Lakuntza: verde con la raya, los postes y las letras amarillas; el marco azul oscuro del frontis y, por encima, el azul vivo de la pared hasta el
  // techo; colchón negro; el suelo de la cancha pulido, tostado, y la contracancha AZUL; a la derecha la chapa ondulada beige con sus ventanas)
  lakuntza: M('urroz', { calibrado: true, frontis: '#2d784a', wall: '#188655', marco: '#2b2f93', marcoIzq: '#2167c4', rayaIzq: '#eeb23a', rayaFrontis: '#eeb23a', line: '#f0b62e', mark: '#f0b62e', numeros: '#f0b62e',
    floor: '#7d765f', contra: '#629ae9', chapa: '#19191b', chapaMetal: false, cap: '#2b2f93', seat: '#2f6fb8', seat2: '#4c88cc', numStyle: 'propio', poste: { alto: 1.28, saque: 1.78, ancho: 0.075, remate: 'aro', r: 0.12, trazo: 0.028, hueco: 0, num: 0.17, letra: 'palo', falta: { tipo: 'placa', lado: -1, alto: 0.2, tinta: '#23573a' } }, zonaBaja: { color: '#187a49', alto: 2.35, k: 0.5 }, marcas: 0.9, marcasClaras: true, brillo: true, nubes: 0.7,
    letrero: { arriba: true, fuente: 'cuna', color: '#f0b62e', piezas: [{ texto: 'LAKUNTZAKO-PILOTALEKUA', z0: 23.6, z1: 15.4, y: 7.3, alto: 0.42 }, { dibujo: 'lakuntza', z: 19.5, y: 5.75, alto: 2.1, ancho: 1.3 }, { texto: 'LAKUNTZAKO-UDALA', z0: 22.6, z1: 16.4, y: 4.2, alto: 0.42 }] },
    luz: { cielo: '#f0f2f4', suelo: '#98907c', sol: '#fffaf0', hemi: 1.75, solK: 2.0 } },
  { x: { marcoLado: true, marcoLadoAncho: 0.9, marcoArriba: 0.8, alto: '#2167c4', sobre: '#2167c4', claro: '#d3c6a8', fondo: '#d3c6a8', derecha: 'chapa', chapaColor: '#a39c8c', filas: 4, bancos: '#d8ccb0', gradaColor: '#cfc3a6', gradaCanto: '#b9a47c', gradaFrente: 'nada', frentePinta: { color: '#a09886', chapa: true, base: [2.5, '#dccfb2'] }, puerta: { ancho: 2.5, alto: 2.3, color: '#eeeeec', hojas: 2 }, cercha: '#e8eaec', cubierta: '#b9b6ab', lucernarios: [[-1, 0.3, 0.55], [1, 0.3, 0.55]] }, es: 'Lakuntza', eu: 'Lakuntza' }),
  // (Olazti: la pared izquierda verde turquesa, el frontis de un verde azulado más oscuro, el marco azul que da toda la vuelta, también por abajo;
  // los postes rojos con su bola; el suelo de hormigón rosado con la raya oscura; paredes y techo blancos, liso, con su claraboya, y la galería de
  // arriba con la barandilla azul)
  olazagutia: M('erminea', { calibrado: true, frontis: '#0f7b82', wall: '#0dc9ca', marco: '#2150c0', marcoIzq: '#f0f1ef', rayaIzq: '#dfe3e0', rayaFrontis: '#1a2c55', line: '#54565c', mark: '#2150c0', numeros: '#c8553c',
    floor: '#a79ea4', contra: '#948a8d', chapa: '#2150c0', chapaMetal: false, cap: '#2150c0', seat: '#8a6a4c', seat2: '#a07e5c', numStyle: 'propio', poste: { alto: 1.62, saque: 1.62, ancho: 0.09, remate: 'disco', r: 0.15, hueco: 0, num: 0.2, numColor: '#23665e', letra: 'palo', medio: 0.92, falta: { tipo: 'flecha', lado: -1, alto: 0.17 } }, marcas: 0.8, marcasClaras: true, nubes: 0.6, brillo: true,
    luz: { cielo: '#f4f3f2', suelo: '#a9a1a0', sol: '#fffaf4', hemi: 1.9, solK: 1.6 } },
  { x: { marcoLado: true, marcoLadoAncho: 0.8, marcoArriba: 0.75, alto: '#f3f3f1', sobre: '#f3f3f1', claro: '#f1f0ed', fondo: '#ece9e4', lado: '#e9e8ea', ladoLuz: 0.55, ventanas: 'none', sinCerchas: true, claraboya: true, filas: 4, bancos: '#6b5a4a', gradaColor: '#6e6a68', gradaCanto: '#8a8582', gradaFrente: 'nada', balcon: { y: 5.2, fondo: 1.7, losa: '#ecebe7', barandilla: '#2f5fa8' } }, es: 'Olazagutía', eu: 'Olazti' }),
  // (Almandoz, el Ederrena: el frontis de sillería a la vista, gris parda, sin colchón ni chapa, solo la raya oscura; la pared izquierda verde hoja con
  // «EDERRENA PILOTALEKUA» en blanco; el suelo gris oscuro muy pulido; las cerchas de acero oscuras; y a la derecha, las dos filas de cristalera entre
  // vigas de madera, con los bancos oscuros debajo)
  almandoz: M('urroz', { calibrado: true, juntas: false, stone: '#a39a89', stonePaleta: ['#a89f8e', '#9b9282', '#afa695', '#948b7b', '#a99f8c'], stoneLlaga: '#857c6d', stoneTam: [0.42, 0.06, 1.35, 0.45], stoneJunta: 1.3, stoneRelieve: 0.35,
    wall: '#5c8653', marcoIzq: '#4f7a42', rayaIzq: '#2c3a28', rayaFrontis: '#2a2722', line: '#d8d8d0', mark: '#2a2722', numeros: '#e8e8e0', floor: '#40483f', contra: '#737b77', chapa: '#867e70', chapaMetal: false, chapaArriba: false, rayaArriba: false,
    cap: '#4f7a42', seat: '#3a3330', seat2: '#4a423d', numStyle: 'propio', poste: { alto: 1.12, saque: 1.95, ancho: 0.07, remate: 'num', num: 0.22, letra: 'palo', falta: { tipo: 'texto', lado: 1, alto: 0.17 } }, stoneSuave: 0.35, marcas: 0.5, brillo: true, nubes: 0.8,
    letrero: { arriba: true, fuente: 'cuna', color: '#eceee6', piezas: [{ texto: 'EDERRENA', z0: 23.4, z1: 19.4, y: 6.7, alto: 0.44 }, { texto: 'PILOTALEKUA', z0: 18.8, z1: 13.4, y: 6.7, alto: 0.44 }, { dibujo: 'almandoz', z: 18.6, y: 5.25, alto: 1.3, ancho: 0.82 }] },
    luz: { cielo: '#e6ebe6', suelo: '#6f6e64', sol: '#fff6e6', hemi: 1.55, solK: 2.1 } },
  { x: { alto: '#5a5c58', sobre: '#5d5f5c', sobreTex: 'ondulada', claro: '#b7b6ae', fondo: '#8f8c84', derecha: 'galeria', madera: '#7a4a2a', cercha: '#3b3e42', cubierta: '#5c5e5e', cubiertaLuz: 0.15, filas: 4, bancos: '#4a3a30', gradaColor: '#4e4b47', gradaCanto: '#6a5a4c', gradaFrente: 'nada' }, es: 'Almandoz', eu: 'Almandoz' }),
  // (Berrioplano: la pared izquierda blanca, algo azulada, con la franja verde encima; el frontis de placas de piedra tostada, lisas, con su filo negro
  // y lo de alrededor blanco; a la derecha, la pared VERDE con «AÑO 1992» y el escudo del concejo; el suelo gris pulido; las cerchas blancas y las
  // claraboyas que lo cruzan de luz)
  berrioplano: M('urroz', { calibrado: true, juntas: false, stone: '#b7a68f', stonePaleta: ['#b9a891', '#b4a38c', '#bcab94', '#b1a089'], stoneLlaga: '#a89780', stoneTam: [0.42, 0.03, 1.2, 0.2], stoneJunta: 1, stoneSombra: 0.03, stoneRelieve: 0.12, stoneFilo: '#1c1c1c',
    wall: '#e6f6f6', marco: '#eef0f1', marcoIzq: '#3d7a4c', rayaIzq: '#1e1e20', rayaFrontis: '#1c1c1c', line: '#e8e9ea', mark: '#1c1c1c', numeros: '#59646c', floor: '#828ca0', contra: '#8791a6', chapa: '#e4e6e8', chapaMetal: false, cap: '#eef0f1',
    seat: '#2f6e4a', seat2: '#4a8a62', numStyle: 'propio', poste: { alto: 1.42, saque: 1.5, ancho: 0.05, remate: 'aro', r: 0.135, trazo: 0.022, hueco: 0.05, num: 0.18, letra: 'palo', falta: { tipo: 'marco', lado: -1, alto: 0.19 } }, stoneSuave: 0.25, marcas: 1.0, marcasClaras: false, brillo: true, nubes: 0.8,
    rotulos: [{ en: 'frente', x: 9.4, y: 8.75, color: '#15301f', gastado: false, lineas: [{ t: 'AÑO 1992', alto: 0.42, fuente: 'cuna' }] }, { en: 'frente', tipo: 'dibujo', dibujo: 'berrioplano', x: 9.4, y: 7.3, ancho: 1.7, alto: 2.1, gastado: false }],
    luz: { cielo: '#dfe9fb', suelo: '#8e98a6', sol: '#fbfbff', hemi: 1.85, solK: 2.3 }, sol: { color: '#fffaf0', frontis: { tipo: 'haces', angulo: -32, ancho: 2.4, hueco: 9, k: 0.26 } } },
  { x: { marcoLado: true, marcoLadoAncho: 0.5, alto: '#2f6b46', sobre: '#f0f1f2', claro: '#5fa078', fondo: '#dfe3e6', derecha: 'claro', lado: '#6cab84', filas: 5, bancos: '#b9bdbe', gradaColor: '#a9adae', gradaFrente: 'nada', frentePinta: { color: '#5fa078', base: [0.75, '#2c6a40'], rayas: [[9.55, 0.4, '#2c6a40']] }, cercha: '#e9ebee', cubierta: '#b9bec4', lucernarios: [[1, 0.05, 0.3], [1, 0.72, 0.95]] }, es: 'Berrioplano', eu: 'Berriobeiti' }),
  // (Bidaurreta: el frontis amarillo vivo con su filo rojizo y la pared izquierda amarilla, moteada; alrededor del frontis y a la derecha, el verde
  // lima; las cerchas azul muy oscuro; el suelo de hormigón pulido, gris oliva; abierto por la derecha, con sus escalones y los montes)
  bidaurreta: M('urroz', { calibrado: true, frontis: '#f6f60d', wall: '#f6f41c', marco: '#8fb53c', marcoIzq: '#d6c43c', rayaIzq: '#5a5626', rayaFrontis: '#8c3c28', line: '#dedccc', mark: '#8c3c28', numeros: '#3d4a2c', floor: '#6b6a56', contra: '#787e7d',
    chapa: '#8fb53c', chapaMetal: false, cap: '#8fb53c', seat: '#6f8f3a', seat2: '#86a64a', numStyle: 'propio', poste: { alto: 0.82, saque: 1.7, desde: 0.2, ancho: 0.075, remate: 'nada' }, picado: { color: 'rgba(70,62,24,.5)', n: 9, tam: 0.045 }, marcas: 0.6, marcasClaras: false, brillo: true, nubes: 0.8,
    letrero: { arriba: true, fuente: 'palo', color: '#35341f', piezas: [{ texto: 'BIDAURRETA', z0: 21.8, z1: 15.2, y: 6.9, alto: 0.62 }] },
    luz: { cielo: '#f3f3e2', suelo: '#96946e', sol: '#fff8e2', hemi: 1.65, solK: 2.2 } },
  { x: { abierto: true, marcoLado: true, marcoLadoAncho: 0.6, sobre: '#8fb53c', claro: '#8fb53c', alto: '#d6c43c', fondo: '#8fb53c', pilar: '#2f3a4a', cercha: '#2f3a4a', cubierta: '#b7b48e', filas: 4, bancos: '#8a7a56', gradaColor: '#8c8266', gradaCanto: '#b7a46a', gradaFrente: 'nada',
    fuera: [
      { t: 'monte', desde: -60, hasta: 165, dist: 46, alto: 15, fondo: 60, tipo: 'prado', suave: true }, { t: 'monte', desde: -80, hasta: 170, dist: 170, alto: 78, tipo: 'bosque' },
      { t: 'arbol', x: 22, z: 3, alto: 5.5, copa: '#5a7c38', ancho: 0.55 }, { t: 'arbol', x: 26, z: 12, alto: 6.5, copa: '#4f7434', ancho: 0.5 }, { t: 'arbol', x: 24, z: 25, alto: 6, copa: '#5a7c38', ancho: 0.55 },
    ] }, es: 'Bidaurreta', eu: 'Bidaurreta' }),
  // (La Mañueta: las paredes de un verde agua muy claro, gastado, el frontis de bloques pardos con su raya negra, los postes blancos con el disco y el
  // número; techo de hormigón con sus vigas; y a la derecha, los pilares de hormigón y la plaza con las casas altas del Casco Viejo)
  manueta: M('erminea', { calibrado: true, juntas: false, stone: '#8d7560', stonePaleta: ['#907863', '#89715c', '#947c67', '#866e59', '#8e7661'], stoneLlaga: '#7b6450', stoneTam: [0.45, 0.04, 1.1, 0.3], stoneJunta: 1.2, stoneRelieve: 0.2,
    wall: '#a6c4b4', marcoIzq: '#b4c6bd', rayaIzq: '#b4c6bd', rayaFrontis: '#7a5d41', line: '#4a474c', mark: '#1a1a1a', numeros: '#efeaec', floor: '#b3aab2', contra: '#b3aab2', chapa: '#7f6245', chapaMetal: false, chapaArriba: false, rayaArriba: false,
    cap: '#b4c6bd', seat: '#8c8a86', seat2: '#9c9a96', numStyle: 'propio', poste: { alto: 1.7, ancho: 0.08, remate: 'disco', r: 0.13, hueco: 0, num: 0.19, numColor: '#4a4a4c', letra: 'palo', falta: { tipo: 'texto', lado: -1, alto: 0.15, color: '#3a3a3c' } }, stoneSuave: 0.3, zonaBaja: { color: '#8fbfae', alto: 3.2, k: 0.6 }, marcas: 0.7, marcasClaras: false, nubes: 1.2,
    luz: { cielo: '#eef0f2', suelo: '#9a949a', sol: '#fffaf2', hemi: 1.6, solK: 1.7 } },
  { x: { abierto: true, marcoLado: false, ventanas: 'none', alto: '#b4c6bd', sobre: '#aaa69e', claro: '#9fcfc2', fondo: '#b4c6bd', pilar: '#a5a299', techoColor: '#aeaaa2', acero: '#98948b', filas: 3, bancos: '#a9a4a2', gradaColor: '#9d9896', gradaFrente: 'nada', fueraCalle: true,
    fuera: [
      { t: 'suelo', x0: 17, x1: 60, z0: -50, z1: 90, tipo: 'adoquin', color: '#8f8d8a' },
      { t: 'casa', a: [34, -16], b: [34, 6], fondo: 12, alto: 19, muro: '#e9e4d8', zocalo: [3.2, '#b9b2a4'], marco: '#d4cdbd', carp: '#6a5a4a', huecos: [0, 1, 2, 3, 4].flatMap(p => [2.6, 6.6, 10.6, 14.6, 18.6].map(u => [u, 1 + p * 3.5, 1.1, p ? 1.7 : 2.1, 'v'])), tejado: { color: TEJA, alto: 1.6 } },
      { t: 'casa', a: [34, 7], b: [34, 27], fondo: 12, alto: 18, muro: '#ddd6c6', zocalo: [3.2, '#aaa496'], marco: '#c9c2b2', carp: '#5a4a3a', huecos: [0, 1, 2, 3].flatMap(p => [2.6, 6.8, 11, 15.4].map(u => [u, 1 + p * 3.9, 1.1, p ? 1.8 : 2.1, 'v'])), tejado: { color: TEJA, alto: 1.6 } },
      { t: 'casa', a: [34, 28], b: [34, 46], fondo: 12, alto: 16, muro: '#e6d9c2', zocalo: [3, '#b0a898'], marco: '#cbbfa8', carp: '#5a4a3a', huecos: [0, 1, 2, 3].flatMap(p => [2.6, 6.8, 11, 15].map(u => [u, 1 + p * 3.7, 1.1, p ? 1.7 : 2.1, 'v'])), tejado: { color: TEJA, alto: 1.6 } },
      { t: 'arbol', x: 24, z: 2, alto: 9, copa: '#6d8a3a', ancho: 0.34 }, { t: 'arbol', x: 24.5, z: 24, alto: 8.5, copa: '#7a8c3a', ancho: 0.34 }, { t: 'banco', x: 21.5, z: 9 }, { t: 'banco', x: 21.5, z: 16 }, { t: 'farola', tipo: 'clasica', x: 23.5, z: 12.5, alto: 4.2 },
    ] }, es: 'la Mañueta', eu: 'Mañueta' }),
  // (Irañeta, con las dos fotos que hay, una al sol y otra a la sombra: el verde de hierba, más hondo que el lima de antes; las rayas y los postes, amarillo dorado; el techo de
  // vigas de madera laminada, rojizas, con el ventanal en arco; y por la derecha, abierto entre los pilares ROJOS de acero: la plaza con sus plátanos de copa podada, el banco y la farola)
  iraneta: M('iraneta', { calibrado: true, frontis: '#2f6b4c', wall: '#2c6a49', marco: '#2b6748', marcoIzq: '#2b6748', line: '#c9a08a', mark: '#eebb36', rayaFrontis: '#eebb36', rayaIzq: '#eebb36', numeros: '#eebb36', 
    floor: '#818997', contra: '#737b88', seat: '#8d8a80', seat2: '#9d9a90', chapa: '#17171a', chapaMetal: false, marcas: 0.9, marcasClaras: true, nubes: 0.7, numStyle: 'propio', poste: { alto: 1.42, saque: 1.6, ancho: 0.075, remate: 'disco', r: 0.13, hueco: 0.03, num: 0.18, numColor: '#2f6a34', letra: 'palo', falta: { tipo: 'placa', lado: -1, alto: 0.17, tinta: '#2f6a34' } },
    luz: { cielo: '#f1f2ea', suelo: '#98937f', sol: '#fff3d8', hemi: 1.6, solK: 2.2, dir: [1.0, 0.7, 0.3] },
    sol: { color: '#fff1d2', pared: [{ tipo: 'rayas', alturas: [6.6], grueso: 0.16, suave: 0.03, k: 0.35 }], suelo: { tipo: 'arboles', zona: [1.4, 14.5, 10.5, 34], suave: 1.1, angulo: 62, ramas: 60, hojas: 0.3, bocados: 26, grosor: [0.1, 0.34], largo: [2.5, 7], filo: 0.1, k: 0.27 } } },   // (k: lo que aclara el sol en su momento más fuerte, que sube y baja con las nubes; con 0,4 el suelo se quedaba del color de la pelota y no se veía. 2 ene 2027)
  { x: { abierto: true, altoSala: 11.4, cercha: '#b0522e', tablas: '#a8482a', pilar: '#a83a2e', sinLuces: true, frente: '#2b6748', sobre: '#2b6748', claro: '#2b6748', fondo: '#8d8a80', filas: 3, bancos: '#a9a69c', gradaColor: '#9b988e', gradaFrente: 'nada',
    fuera: [
      { t: 'suelo', x0: 17, x1: 46, z0: -30, z1: 60, tipo: 'hormigon', color: '#b9b2a4' },
      ...[[22, 4], [22.6, 11.5], [22, 19], [22.8, 27]].map(([x, z]) => ({ t: 'arbol', x, z, alto: 5.6, copa: '#6f9a3c', ancho: 0.95 })),
      { t: 'banco', x: 24.6, z: 8 }, { t: 'banco', x: 24.6, z: 15.5 }, { t: 'farola', tipo: 'clasica', x: 21, z: 14.8, alto: 4.2 },
      { t: 'casa', a: [40, -6], b: [40, 10], fondo: 10, alto: 7.6, muro: '#efe9dc', zocalo: [1, ['piedra', 'gris']], esquinas: '#a99c86', carp: '#5a3a2a', huecos: [[3, 4.4, 1, 1.3], [8, 4.4, 1, 1.3], [13, 4.4, 1, 1.3], [3, 1.1, 1, 1.3], [8, 0, 1.5, 2.5, 'a'], [13, 1.1, 1, 1.3]], tejado: { color: TEJA, alto: 2.2, vuelo: 0.9 } },
      { t: 'casa', a: [41, 18], b: [41, 33], fondo: 10, alto: 7.8, muro: ['piedra', 'dorada'], esquinas: '#a99c86', carp: '#5a3a2a', huecos: [[3, 4.6, 1, 1.3], [7.5, 4.6, 1, 1.3], [12, 4.6, 1, 1.3], [3, 1.1, 1, 1.3], [7.5, 0, 1.5, 2.5, 'a'], [12, 1.1, 1, 1.3]], tejado: { color: TEJA, alto: 2.2, vuelo: 0.9 } },
    ] }, es: 'Irañeta', eu: 'Irañeta' }),
  // (Peralta, el Vicente Lacalle: de dentro no hay foto; de fuera, la nave en dientes de sierra, beis y crema, con los remates rojos. La cancha, verde,
  // la del reglamento y la de casi todos los municipales, en vez del granate inventado de antes)
  peralta: M('peralta', { calibrado: true, frontis: '#2f6f52', wall: '#2f7356', marco: '#a2352c', marcoIzq: '#e7dcc0', rayaIzq: '#f0ede2', rayaFrontis: '#f0ede2', line: '#f0ede2', mark: '#f0ede2', numeros: '#f0ede2', floor: '#6d706c', contra: '#a59f92',
    chapa: '#232426', chapaMetal: false, cap: '#a2352c', seat: '#a2352c', seat2: '#c2564a', numStyle: 'poste', marcas: 0.8, brillo: true, nubes: 0.6, luz: { cielo: '#f3f0e6', suelo: '#8e897c', sol: '#fff8ea', hemi: 1.75, solK: 1.9 } },
  { x: { marcoLado: true, marcoLadoAncho: 0.5, alto: '#e7dcc0', sobre: '#e7dcc0', claro: '#ece3cc', fondo: '#e2d6b8' }, es: 'Peralta', eu: 'Azkoien' }),
  // (Allo: por el lado abierto de su foto se ve la pared larga pintada de oscuro hasta arriba, la del fondo verde claro y el suelo de fuera de adoquín
  // rojo; la bóveda de chapa sobre vigas de madera laminada y los pilares blancos)
  allo: M('iraneta', { calibrado: true, frontis: '#4d8a58', wall: '#3f5a48', marco: '#dfe3e2', marcoIzq: '#3f5a48', rayaIzq: '#e6e6de', rayaFrontis: '#e6e6de', line: '#e6e6de', mark: '#e6e6de', numeros: '#e6e6de', floor: '#8f8f8b', contra: '#a59a94', chapa: '#26282a',
    chapaMetal: false, cap: '#dfe3e2', seat: '#7f8a86', seat2: '#949e9a', numStyle: 'poste', marcas: 0.8, nubes: 0.8, luz: { cielo: '#eef3f8', suelo: '#94908a', sol: '#fffaf0', hemi: 1.6, solK: 2.3 } },
  { x: { abierto: true, boveda: 'metal', cercha: '#8a5a38', pilar: '#e4e2dc', derecha: 'claro', claro: '#dedad0', fondo: '#6fae78', filas: 3, bancos: '#9c9588', gradaColor: '#a39c8f', gradaCanto: '#b4ada0', gradaFrente: 'nada' }, es: 'Allo', eu: 'Allo' }),

  // ---------- los que no tenían foto y llevaban los de otro ----------
  // (el Euskal Jai Berri de Huarte: la pared larga verde, con la raya y las letras amarillas de «EUSKAL JAI BERRI» y la banda oscura encima; el frontis
  // de un verde más oscuro; colchón blanco roto; la contracancha de tarima de madera oscura; las butacas marrones)
  'euskal-jai-berri': M('urroz', { calibrado: true, frontis: '#1d503f', wall: '#35756a', marco: '#cbc4b0', marcoIzq: '#282824', rayaIzq: '#e9b83c', rayaFrontis: '#e9b83c', line: '#e6c350', mark: '#e9b83c', numeros: '#ecebe0', floor: '#5b6250', contra: '#6b4128', parquet: '#5c3a24',
    chapa: '#dcd7c6', chapaMetal: false, cap: '#26664a', seat: '#3c2a22', seat2: '#4c372c', numStyle: 'propio', poste: { alto: 1.55, saque: 1.95, ancho: 0.085, remate: 'disco', r: 0.13, hueco: 0.02, num: 0.18, numColor: '#26664a', letra: 'palo', falta: { tipo: 'placa', lado: 1, alto: 0.2, color: '#e9b83c', tinta: '#22302a' } }, marcas: 1.0, brillo: true, nubes: 0.6,
    letrero: { arriba: true, fuente: 'cuna', color: '#f0b83a', piezas: [{ texto: 'EUSKAL', z0: 23.8, z1: 19.2, y: 6.2, alto: 0.95 }, { texto: 'JAI', z0: 18.3, z1: 16.3, y: 6.2, alto: 0.95 }, { texto: 'BERRI', z0: 15.6, z1: 12.0, y: 6.2, alto: 0.95 }, { texto: 'HUARTE - PAMPLONA', z0: 21.6, z1: 14.4, y: 4.95, alto: 0.46 }] },
    luz: { cielo: '#f2ecdc', suelo: '#7a7460', sol: '#fff4dc', hemi: 1.5, solK: 1.8 } },
  { x: { alto: '#282824', sobre: '#cfc7b2', sobreTex: 'ondulada', claro: '#cfc7b2', fondo: '#9a9280', derecha: 'claro', cercha: '#6a3426', cubierta: '#8e8d86', lucernarios: [[-1, 0.35, 0.6]] }, es: 'el Euskal Jai Berri', eu: 'Euskal Jai Berri' }),
  // (el Euskal Jai de la calle San Agustín, derribado en 2004: el salón de 1909, con las paredes gris verdosas, los balcones de madera y el techo de tablas)
  'euskal-jai': M('igantzi', { calibrado: true, frontis: '#5a6a60', wall: '#64756a', marco: '#d8cfb8', marcoIzq: '#d8cfb8', rayaIzq: '#ecebe0', rayaFrontis: '#ecebe0', line: '#ecebe0', mark: '#ecebe0', numeros: '#ecebe0', floor: '#77736a', contra: '#8d857a', chapa: '#4a4f4a', chapaMetal: true,
    cap: '#d8cfb8', seat: '#6a4a30', seat2: '#7d5a3c', numStyle: 'poste', marcas: 1.6, nubes: 1.1, luz: { cielo: '#f2e8d2', suelo: '#7d7360', sol: '#ffedcc', hemi: 1.45, solK: 1.9 } },
  { x: { marcoLado: false, alto: '#d8cfb8', sobre: '#d8cfb8', claro: '#d8cfb8', fondo: '#cdc3aa', cercha: '#6a4426' }, es: 'el Euskal Jai', eu: 'Euskal Jai' }),
  // (el Atarrabia de Villava: la pared izquierda crema con «1931 - 2006», el escudo de la villa y «VILLAVA - ATARRABIA» en negro; el frontis de piedra
  // tostada con su filo negro; el colchón negro; la cancha gris oscura llena de rayas blancas y la contracancha granate; las cerchas blancas)
  atarrabia: M('urroz', { calibrado: true, juntas: false, stone: '#a4967e', stonePaleta: ['#a79981', '#a1937b', '#ab9d86', '#9d8f77'], stoneLlaga: '#8f8169', stoneTam: [0.32, 0.03, 0.8, 0.25], stoneJunta: 1, stoneSombra: 0.04, stoneRelieve: 0.15, stoneFilo: '#17171a',
    wall: '#e2dfd3', marco: '#e8e8f0', marcoIzq: '#e8e8f0', rayaIzq: '#17171a', rayaFrontis: '#17171a', line: '#eeece6', mark: '#17171a', numeros: '#2c2c2e', floor: '#5e5a5b', contra: '#7c3b3b', chapa: '#18181a', chapaMetal: false, cap: '#e8e8f0',
    seat: '#8b8b88', seat2: '#9d9d9a', numStyle: 'poste', numMedios: true, marcas: 1.6, marcasClaras: false, brillo: true, nubes: 0.5,
    letrero: { arriba: true, fuente: 'cuadrada', color: '#1d1d28', piezas: [{ texto: '1931 - 2006', z0: 20.5, z1: 16.9, y: 7.05, alto: 0.42 }, { dibujo: 'atarrabia', z: 18.7, y: 5.75, alto: 1.75, ancho: 1.35 }, { texto: 'VILLAVA - ATARRABIA', z0: 22.2, z1: 15.2, y: 4.35, alto: 0.42 }] },
    luz: { cielo: '#f1f1f8', suelo: '#85807e', sol: '#fffaf2', hemi: 1.75, solK: 1.9 } },
  { x: { alto: '#e6e6f0', sobre: '#e6e6f0', claro: '#e6e5ec', fondo: '#dcdbe2', derecha: 'claro', cercha: '#eef0f3', cubierta: '#d3d6dc', lucernarios: [[-1, 0.45, 0.62], [1, 0.45, 0.62]] }, es: 'el Atarrabia', eu: 'Atarrabia' }),
  // (el Atxa de Elizondo, el Baztan de antes: verde agua, con el marco azul por arriba y por la derecha y su filo blanco; colchón negro; el suelo gris
  // verdoso con las rayas blancas y la contracancha casi blanca; la grada azul; las cerchas grises con el techo de claraboyas)
  atxa: M('urroz', { calibrado: true, frontis: '#209b90', wall: '#3ec5b5', marco: '#2636ae', marcoIzq: '#efeee9', rayaIzq: '#efeee9', rayaFrontis: '#efeee9', line: '#eeeee8', mark: '#efeee9', numeros: '#f4f4ef', floor: '#2c4543', contra: '#dfd9de', chapa: '#18191b', chapaMetal: false,
    cap: '#2636ae', seat: '#4d82a4', seat2: '#6498b8', numStyle: 'propio', poste: { alto: 1.42, ancho: 0.08, remate: 'disco', r: 0.12, hueco: 0.05, num: 0.17, numColor: '#2f8f7c', letra: 'palo', falta: { tipo: 'placa', lado: 1, alto: 0.17, tinta: '#2f8f7c' } }, marcas: 1.0, marcasClaras: true, brillo: true, nubes: 0.6, luz: { cielo: '#f4f5f6', suelo: '#8b9490', sol: '#fffcf6', hemi: 1.85, solK: 1.9 } },
  { x: { marcoLado: true, marcoLadoAncho: 0.75, marcoArriba: 0.6, alto: '#efeee9', sobre: '#efeee9', claro: '#f0eeea', fondo: '#e6e3dd', gradaColor: '#5f8ea8', bancos: '#6d9cb6', gradaCanto: '#7fa9c0', gradaFrente: '#5f8ea8', puerta: { ancho: 1.9, alto: 2.4, color: '#e4e0d8', hojas: 2 }, derecha: 'claro', cercha: '#80868c', cubierta: '#c3c7ca', lucernarios: [[1, 0.3, 0.85]] }, es: 'Elizondo', eu: 'Elizondo' }),
  // (Nagore: el frontis y la pared verdes en su marco de hormigón claro, con la raya negra; los postes blancos; el suelo de hormigón claro con las rayas
  // oscuras; el techo de celosía de acero verde y abierto por la derecha: las casas del pueblo y el monte)
  nagore: M('urroz', { calibrado: true, frontis: '#3b7259', wall: '#4f886d', marco: '#cbcbcc', marcoIzq: '#cbcbcc', rayaIzq: '#1c1c1e', rayaFrontis: '#1c1c1e', line: '#5e5e60', mark: '#1c1c1e', numeros: '#eeeee8', floor: '#929497', contra: '#989ba0', chapa: '#bfbfbd', chapaMetal: false,
    cap: '#cbcbcc', seat: '#8f8f8b', seat2: '#a1a19d', numStyle: 'propio', poste: { alto: 1.75, ancho: 0.085, remate: 'num', num: 0.24, letra: 'palo', falta: { tipo: 'texto', lado: -1, alto: 0.16 } }, zonaBaja: { color: '#2f6a55', alto: 2.15, k: 0.55 }, zonaBajaFrontis: { color: '#2f6a55', alto: 2.15, k: 0.4 }, rotulos: [{ en: 'frente', x: 6.0, y: 8.35, color: '#4a4a4c', gastado: false, lineas: [{ t: 'MCMXCVII', alto: 0.2, fuente: 'romana' }] }], marcas: 0.6, marcasClaras: true, nubes: 1.0, luz: { cielo: '#f0f3f6', suelo: '#9c9a96', sol: '#fffaf0', hemi: 1.6, solK: 2.0 } },
  { x: { abierto: true, marcoLado: true, marcoLadoAncho: 1.0, marcoArriba: 0.6, sobre: '#dfe5ea', claro: '#c6c5c0', alto: '#dfe5ea', fondo: '#c6c5c0', pilar: '#2c5540', cercha: '#2c5540', cubierta: '#c4c6c5', sobreAbierto: true, frenteBajo: 2.4, frentePinta: { color: '#bdbcb7' }, pie: true, filas: 3,
    fuera: [
      { t: 'monte', desde: -70, hasta: 150, dist: 210, alto: 62, tipo: 'bosque' },
      { t: 'casa', a: [17.5, -9], b: [28, -9], fondo: 9, alto: 6.2, muro: '#ecb877', zocalo: [0.8, '#c9a878'], carp: '#5a3a2a', marco: '#f0e6d2', huecos: [[2.2, 3.5, 1, 1.3], [5.2, 3.5, 1, 1.3], [8.2, 3.5, 1, 1.3], [2.2, 1, 1, 1.3], [5.2, 0, 1.2, 2.2, 'p'], [8.2, 1, 1, 1.3]], tejado: { color: '#b5553c', alto: 2.2, vuelo: 0.9 } },
      { t: 'verja', a: [17.4, -1], b: [17.4, 34], alto: 1.5 },
      { t: 'casa', a: [27, 4], b: [27, 15], fondo: 9, alto: 6.4, muro: '#eac48e', zocalo: [0.8, '#c9a878'], carp: '#5a3a2a', marco: '#f0e6d2', huecos: [[2.6, 3.6, 1, 1.3], [5.5, 3.6, 1, 1.3], [8.4, 3.6, 1, 1.3], [2.6, 1, 1, 1.3], [5.5, 0, 1.2, 2.2, 'p'], [8.4, 1, 1, 1.3]], tejado: { color: '#b5553c', alto: 2.2, vuelo: 0.9 } },
      { t: 'casa', a: [30, 20], b: [30, 32], fondo: 9, alto: 6.2, muro: ['piedra', 'gris'], carp: '#4a3224', huecos: [[3, 3.5, 0.9, 1.2], [9, 3.5, 0.9, 1.2], [3, 1, 0.9, 1.2], [6, 0, 1.2, 2.2, 'p'], [9, 1, 0.9, 1.2]], tejado: { color: '#a05a42', alto: 2.4, vuelo: 0.8 } },
      { t: 'arbol', x: 23, z: 19, alto: 6.5, copa: '#4f7f38', ancho: 0.42 }, { t: 'arbol', x: 24, z: 33, alto: 7.5, copa: '#557f3a', ancho: 0.42 },
    ] }, es: 'Nagore', eu: 'Nagore' }),
  // (Alloz: verde vivo dentro de un marco de color teja, colchón y raya negros; el murete de la derecha MORADO, los pilares amarillos y el techo curvo de
  // chapa sobre arcos amarillos; el suelo casi blanco, con el sol entrando por los lados abiertos)
  alloz: M('iraneta', { calibrado: true, frontis: '#209b47', wall: '#1c773a', marco: '#ba5a40', marcoIzq: '#246a34', rayaIzq: '#1a4a26', rayaFrontis: '#141416', line: '#55565c', mark: '#141416', numeros: '#17181a', floor: '#dbe8ee', contra: '#dae7ed', chapa: '#1c1c1e', chapaMetal: false,
    cap: '#ba5a40', seat: '#c9a42c', seat2: '#d8b63c', numStyle: 'propio', poste: { alto: 0.82, saque: 1.45, ancho: 0.075, remate: 'num', num: 0.2, letra: 'palo' }, marcas: 0.4, nubes: 0.7, luz: { cielo: '#f2f6fa', suelo: '#b4b4ae', sol: '#fff8e8', hemi: 1.6, solK: 2.6 },
    sol: { color: '#fff6de', frontis: { tipo: 'haces', angulo: -38, ancho: 3.6, hueco: 10, k: 0.3 } } },
  { x: { abierto: true, boveda: 'metal', cercha: '#e6b02a', marcoLado: true, marcoLadoAncho: 1.2, marcoArriba: 0.9, frente: '#ba5a40', sobre: '#cfe2ee', claro: '#5c4c8c', fondo: '#246a34', pilar: '#f2d62c', sobreAbierto: true, altoAbierto: true, frenteBajo: 2.6, pie: true, filas: 3,
    fuera: [
      { t: 'monte', desde: -80, hasta: 160, dist: 150, alto: 46, tipo: 'bosque' },
      { t: 'casa', a: [17, -13], b: [28, -13], fondo: 9, alto: 6, muro: ['piedra', 'gris'], carp: '#4a3224', huecos: [[2.4, 3.4, 1, 1.2], [5.5, 3.4, 1, 1.2], [8.6, 3.4, 1, 1.2], [2.4, 1, 1, 1.2], [5.5, 0, 1.2, 2.2, 'p'], [8.6, 1, 1, 1.2]], tejado: { color: '#a35c44', alto: 2.2, vuelo: 0.8 } },
      { t: 'casa', a: [31, 6], b: [31, 18], fondo: 9, alto: 6.4, muro: '#efe6d4', zocalo: [0.8, '#b9a98c'], carp: '#4a3224', huecos: [[3, 3.6, 1, 1.3], [6, 3.6, 1, 1.3], [9, 3.6, 1, 1.3], [3, 1, 1, 1.3], [6, 0, 1.2, 2.2, 'p'], [9, 1, 1, 1.3]], tejado: { color: '#a35c44', alto: 2.3, vuelo: 0.8 } },
      { t: 'arbol', x: 20, z: -4, alto: 5.5, copa: '#4c7f34', ancho: 0.5 }, { t: 'arbol', x: 23.5, z: 1, alto: 6.2, copa: '#58893c', ancho: 0.5 }, { t: 'arbol', x: 25, z: 24, alto: 6.8, copa: '#4c7f34', ancho: 0.45 }, { t: 'arbol', x: 28, z: 31, alto: 6, copa: '#5b8f3e', ancho: 0.5 },
    ] }, es: 'Alloz', eu: 'Alloz' }),
  // (Muzqui: el frontis suelto, verde muy oscuro, con la raya blanca y el escudo del concejo en lo alto, bajo su cinta; a la derecha, el murete verde de
  // los postes blancos y, detrás, los muros de piedra)
  muzqui: M('igantzi', { calibrado: true, juntas: false, frontis: '#20493a', wall: '#24553f', floor: '#a7a39c', contra: '#a7a39c', chapa: '#1c4234', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#eceee8', line: '#e6e4de', marcas: 0.5, marcasClaras: true },
  { x: { red: true, adornos: [{ tipo: 'murete', color: '#26583f', alto: 2.2, largo: 9 }, { tipo: 'escudo', dibujo: 'muzqui', x: 0, y: 8.55, alto: 1.5 }] }, aire: true, es: 'Muzqui', eu: 'Muzki' }),
  // (el López de Iturrama: cerrado, blanco malva, moteado, con las rayas anchas de color gris oscuro alrededor del frontis; las marcas de los cuadros, en
  // punta, y el suelo pardo muy pulido; la luz le entra por arriba)
  lopez: M('erminea', { calibrado: true, frontis: '#cbcade', wall: '#eaeaf6', marco: '#cfcbd0', marcoIzq: '#cfcbd0', rayaIzq: '#3a3734', rayaFrontis: '#3a3734', line: '#c9c5c0', mark: '#3a3734', numeros: '#3a3734', floor: '#4d4a45', contra: '#484540', chapa: '#c4bcbb', chapaMetal: false,
    cap: '#cfcbd0', seat: '#8a8580', seat2: '#9b9691', numStyle: 'propio', poste: { alto: 0.85, saque: 2.1, desde: 0.06, ancho: 0.2, remate: 'placa', num: 0.24, numColor: '#f0eeea', letra: 'humanista', falta: { tipo: 'flecha', lado: -1, alto: 0.34, tinta: '#f0eeea' } }, picado: { color: 'rgba(60,56,58,.42)', n: 7, tam: 0.05 }, marcas: 1.0, marcasClaras: false, brillo: true, nubes: 0.5, luz: { cielo: '#f2f0f6', suelo: '#8a837d', sol: '#fffaf4', hemi: 1.7, solK: 1.7 } },
  { x: { marcoLado: false, alto: '#cfdcea', sobre: '#cfcbd0', claro: '#cdb39a', fondo: '#cdb39a', acero: '#7c8088', filas: 5, bancos: '#b5a894', gradaColor: '#a9a096' }, es: 'el López', eu: 'López' }),
  // (el Jito Alai, junto al baluarte de Labrit: el frontis suelto de cemento, a tres tonos de repintado —gris, crema y ocre claro—, al pie de la muralla)
  'jito-alai': M('igantzi', { calibrado: true, juntas: false, frontis: '#d2b886', wall: '#8f8a7f', marcoIzq: '#8f8a7f', rayaIzq: '#8f8a7f', floor: '#a9a49d', contra: '#a9a49d', chapa: '#c9ae7a', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#4e6a4a', line: '#cfcac2', numeros: '#d8d4ca', numStyle: 'poste', marcas: 0.8, marcasClaras: false, nubes: 1.4 },
  { x: { red: false }, aire: true, es: 'el Jito Alai', eu: 'Jito Alai' }),

  // ---------- los de plaza que llevaban colores inventados ----------
  // (Irurita: el frontis de arenisca granate oscura, a hiladas, con su remate en arco, los dos pináculos y el marco de la red encima)
  irurita: M('igantzi', { calibrado: true, juntas: false, stone: '#66504a', stonePaleta: ['#6d554e', '#5d4842', '#775e56', '#54403b', '#806a62'], stoneLlaga: '#4b3a35', stoneTam: [0.34, 0.08, 0.8, 0.5], stoneJunta: 1.4, stoneRelieve: 0.4, wall: '#66504a',
    floor: '#a3a29f', contra: '#a3a29f', chapa: '#5d4842', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#2b211e', line: '#e4e2dc', marcas: 0.4, marcasClaras: true },
  { x: { red: true, fondo: '#a39d92', adornos: [{ tipo: 'arco', alto: 2.3 }] }, aire: true, es: 'Irurita', eu: 'Irurita' }),
  // (Leitza: el frontis de sillería gris, alto y manchado por el agua, con el escudo encima, y a los dos lados las alas más bajas de la misma piedra; la
  // plaza, de cemento claro)
  leitza: M('igantzi', { calibrado: true, juntas: false, stone: '#8b8c90', stonePaleta: ['#909196', '#828388', '#9a9b9f', '#77787d', '#a3a3a5'], stoneLlaga: '#6f7075', stoneTam: [0.4, 0.05, 0.75, 0.3], stoneJunta: 1.2, stoneRelieve: 0.3, wall: '#8b8c90',
    floor: '#b1aea9', contra: '#b1aea9', chapa: '#828388', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#2c2c30', line: '#a3594a', marcas: 0.5, marcasClaras: true, nubes: 1.4 },
  { x: { red: true, fondo: '#c9c7c0', adornos: [{ tipo: 'alas', alto: 5.4, ancho: 3.6 }, { tipo: 'blason' }] }, aire: true, es: 'Leitza', eu: 'Leitza' }),
  // (Fontellas, ya restaurado: el frontis verde botella con la raya blanca, entre machones de ladrillo y piedra, con los tres pináculos de ladrillo encima)
  fontellas: M('igantzi', { calibrado: true, juntas: false, frontis: '#1c5243', wall: '#1c5243', floor: '#b3afa8', contra: '#b3afa8', chapa: '#184839', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#eceee8', line: '#e6e4de', marcas: 0.4, marcasClaras: true },
  { x: { fondo: '#b8825a', adornos: [{ tipo: 'pinaculos', color: '#a8603f' }, { tipo: 'contrafuertes', color: '#b08a66', alto: 6.4, ancho: 1.8, pegado: true }, { tipo: 'murete', color: '#1f5847', alto: 2.4, largo: 16 }] }, aire: true, es: 'Fontellas', eu: 'Fontellas' }),
  // (Izco: la pared izquierda verde con los postes y los aros blancos, el frontis de un verde más oscuro y la red en su marco por encima de los dos)
  izco: M('igantzi', { calibrado: true, juntas: false, frontis: '#2f5232', wall: '#41693a', marcoIzq: '#41693a', rayaIzq: '#41693a', floor: '#b0ada8', contra: '#b0ada8', chapa: '#2b4b2e', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#23381f', line: '#e6e4de', numeros: '#eeeee8', numStyle: 'disco', marcas: 0.5, marcasClaras: true },
  { x: { red: true }, aire: true, es: 'Izco', eu: 'Itzko' }),
  // (Nazar: el suelo de la cancha, rojizo, como en su foto; lo demás, ya calcado)
  nazar: M('ziordia', { calibrado: true, juntas: false, frontis: '#3f8a4a', wall: '#3f8a4a', floor: '#b5786a', contra: '#a89c94', chapa: '#3f8a4a', chapaMetal: false, chapaArriba: false, rayaArriba: false, mark: '#ecece6', line: '#e6e4de', marcas: 0.6, marcasClaras: true },
  { x: { marcoLado: false, red: true, adornos: [{ tipo: 'contrafuertes', color: '#a58a62', alto: 4.6 }] }, aire: true, es: 'Nazar', eu: 'Nazar' }),
  // (Cabanillas: cubierto; el marco azul del frontis y su colchón, el suelo rojizo y la pared de la derecha blanca; la izquierda, verde, con su escudo,
  // como en la foto del juego, la de después del Mundial de 2002)
  cabanillas: M('erminea', { calibrado: true, frontis: '#549468', wall: '#549468', marco: '#1f4aa0', marcoIzq: '#e6e1d8', rayaIzq: '#e6e1d8', rayaFrontis: '#e6e1d8', line: '#e8e4dc', mark: '#e6e1d8', numeros: '#eeeae0', floor: '#9a5a48', contra: '#9a5a48', chapa: '#1f4aa0', chapaMetal: false,
    cap: '#1f4aa0', seat: '#7a5a48', seat2: '#8c6a56', juntas: false, marcas: 0.6, brillo: true, numStyle: 'poste', nubes: 0.6, luz: { cielo: '#f3efe8', suelo: '#96786a', sol: '#fff8ec', hemi: 1.75, solK: 1.7 },
    letrero: { arriba: true, fuente: 'palo', color: '#e6cf4a', dibujo: 'cabanillas', z: 0.3, escala: 1.18, arcoBajo: 0.056, arcoAng: 0.256, arcoRadio: 0.34, arcoCentro: 0.74 },
    rotulos: [{ en: 'izq', z: 10.35, y: 2.9, color: '#f1f1ec', gastado: false, lineas: [{ t: 'MUNDIAL NAVARRA 2002', alto: 0.12, fuente: 'cuadrada', grueso: 0.09 }] }, { en: 'izq', z: 10.35, y: 2.2, color: '#f1f1ec', gastado: false, lineas: [{ t: 'NAFARROAKO 2002 MUNDIALA', alto: 0.12, fuente: 'cuadrada', grueso: 0.09 }] }] },
  { x: { marcoLado: true, marcoLadoAncho: 0.9, marcoArriba: 0.8, ventanas: 'none', alto: '#e6e1d8', sobre: '#e6e1d8', claro: '#ebe7df', fondo: '#e0dad0' }, es: 'Cabanillas', eu: 'Cabanillas' }),
});

/** Lo que cambia en la ficha de cada uno (data/frontones.js): los que en la realidad están cubiertos, los que tienen o no pared izquierda, lo que pone de
 *  verdad en la pared y, en los trinquetes, sus colores */
export const FICHAS_REALES = {
  lakuntza: { cubierto: true }, atxa: { cubierto: true, pared: false }, nagore: { cubierto: true, pared: false }, lopez: { cubierto: true, pared: false }, cabanillas: { cubierto: true },
  // (el trinquete de Elizondo: el techo de madera a dos aguas con su lucernario en la cumbrera, la galería de madera oscura, el suelo gris y la raya amarilla en el borde de arriba de las paredes)
  'elizondo-trinquete': { look: { calibrado: true, juntas: false, wall: '#4c7a52', frontis: '#43704a', floor: '#96939a', contra: '#96939a', line: '#e2c23c', mark: '#e2c23c', marco: '#e2c23c', lineaLado: 10, brillo: true, chapa: '#b3262c', chapaMetal: false, tejadillo: '#7f9a86', letrero: { arriba: true, arco: true, fuente: 'egipcia', pie: '2004 - 2006', escala: 0.6, z: 0.36 } }, arqX: { techo: 'madera', cercha: '#d9ae82', cubierta: '#cf9f70', cubiertaLuz: 0.5, lucernarios: [[-1, 0.82, 1], [1, 0.82, 1]], galeriaMadera: '#6b4632', alto: '#efe4cf' } },
  petilla: { cubierto: true }, igantzi: { pared: false },
  arraioz: { nombre: 'Frontón de Arraioz', tipo: 'izquierda', cubierto: true, pared: false, texto: 'El frontón cubierto de Arraioz, en el valle de Baztan. En el pueblo, detrás de la iglesia, está también la plaza para jugar al laxoa, uno de los juegos de pelota más antiguos, con guante y sin frontis: los dos equipos se lanzan la pelota de un lado a otro.' },
  olazagutia: { pared: false }, berrioplano: { pared: false }, manueta: { pared: false }, alloz: { pared: false }, peralta: {}, 'euskal-jai': { pared: false },
  leitza: { tipo: 'plaza' }, izco: { tipo: 'izquierda', pared: false }, 'jito-alai': { pared: false },
  // (el trinquete de Lekunberri: abajo, verde oscuro; por encima de la raya amarilla, azul; el suelo, casi negro, con las rayas amarillas; y sobre el
  // frontis, en amarillo, «JAYAN · 1919 - 1976 · JAI» y «1983»)
  lekunberri: { pared: false, look: { calibrado: true, juntas: false, frontis: '#1f5438', wall: '#24603f', marco: '#e8c040', banda: '#1c5fae', tambor: '#1c5fae', lineaLado: 6.2, escalon: 2.2, tejadillo: '#7d8a7a', line: '#e8c040', mark: '#e8c040', cap: '#1c5fae', floor: '#35322d', contra: '#35322d', chapa: '#1c4a32', chapaMetal: false, brillo: true, marcas: 0.6, marcasClaras: true,
    rotulos: [{ en: 'frente', x: 0, y: 11.25, color: '#f0c53e', gastado: false, lineas: [{ t: 'JAYAN · 1919 - 1976 · JAI', alto: 0.62, fuente: 'cuna' }, { t: '1983', alto: 0.46, fuente: 'cuna' }] }] }, arqX: { sobre: '#1c5fae', alto: '#1c5fae', altoSala: 13, sinBalcon: true, galeriaMadera: '#2a5a40' } },
};

/** RETOQUES, FOTO EN MANO (28 dic 2026; el autor: «quiero que revises todos los frontones, uno por uno, para ver si realmente son así, tienen esa forma, ese color…»): lo que se cambia por
 *  encima de cada modelo. look, los colores y el desgaste; x, la forma: la red (red: court.js, buildRed), hasta dónde sigue la pared por la derecha (paredDcha), el tanteador (pizarra) y el público */
export const RETOQUES = {
  // (Isaba: en su foto el suelo está liso, sin una raya en cada cuadro: solo la del 4, la del 7 y la del lado, que son las que hacen falta para jugar)
  isaba: { look: { } },
  // (Areso: la izquierda, verde claro arriba y azulado abajo, con su pico y la red desde el frontis; el muro del frontis sigue a la derecha, de sillares grandes; los postes, ocres)
  areso: { look: { stone: '#8f959c', stonePaleta: ['#959ba2', '#858b92', '#a0a5aa', '#777d85', '#aaadb0'], stoneLlaga: '#b6b9bb', stoneTam: [0.52, 0.14, 1.0, 0.7], stoneJunta: 1.8, wall: '#70b49a', marcoIzq: '#70b49a', rayaIzq: '#70b49a', zonaBaja: { color: '#24634b', alto: 3.6, k: 0.75, suave: 0.9 }, numeros: '#dba53a', floor: '#b5bbc5', contra: '#b0a8a4', desgaste: { verdin: 0.7, largo: 0.4 } },
    x: { red: { frontis: false, izq: [0.2, 12.5, 10.3, 12.7], altoIzq: 3.4, techoIzq: 13.6 }, paredDcha: 13.6, pizarra: { x: 7.1, y: 3.5, ancho: 2.2, pared: true } } },
  // (Igal: verdes gastados, la pintura del frontis saltada en escamas, el remate curvo ancho con su losa blanca y los postes blancos)
  igal: { look: { frontis: '#66b277', wall: '#85c39a', marcoIzq: '#85c39a', rayaIzq: '#85c39a', chapa: '#66b277', floor: '#909294', contra: '#909294', mark: '#22352a', marcas: 1.2, desgaste: { saltada: 620, verdin: 0.35, largo: 0.25, manchas: [[3.1, 4.0, 0.7, 0.9, '#dfe4da', 0.85], [0.1, 5.2, 0.3, 2.2, '#cfd9cc', 0.4]] }, desgasteIzq: { saltada: 160, verdin: 0.3, largo: 0.3 } },
    x: { red: { alto: 2.6, frontis: true, izq: false }, adornos: [{ tipo: 'fronton', color: '#4d8f55', ancho: 6.2, alto: 1.55, losa: '#e2e4dc', placa: '#e6e8e0' }] } },
  // (Galbarra: la raya blanca de arriba y la del lado; el marco gris de la red; la gente, en la ladera)
  lana: { look: { frontis: '#328d79', chapa: '#328d79', floor: '#959596', contra: '#959596', desgaste: { verdin: 0.6, largo: 0.35, manchas: [[0, 9.72, 10, 0.14, '#e9ece4', 0.95]] } }, x: { red: { alto: 2.8, color: '#a8adb0', vanos: 6 }, publico: { x: 1.15, y: 0.95, desde: 1.6, hasta: 26, izq: 4.1 } } },
  // (Roncal: el frontis de bloques grises claros, y la izquierda de hormigón casi negro, chorreados los dos por el agua; sin postes pintados)
  roncal: { look: { stone: '#ebeff8', stonePaleta: ['#f3f7f8', '#dee2eb', '#f8f8f8', '#cfd1d9'], stoneLlaga: '#bfc2c9', stoneTam: [0.25, 0.02, 0.5, 0.05], stoneJunta: 1.4, wall: '#545d69', marcoIzq: '#545d69', rayaIzq: '#545d69', numeros: '#5d5e5d', floor: '#7c8087', contra: '#7c8087', desgaste: { verdin: 0.9, largo: 0.45, tinte: '#2c2c2a' }, desgasteIzq: { verdin: 1.6, largo: 0.8, tinte: '#1c1d1c' } }, x: { red: { alto: 2.2, izq: false } } },
  // (Mirafuentes: el blanco más blanco y el escudo a su tamaño)
  mirafuentes: { look: { frontis: '#f8f8f8', chapa: '#ff9c3c', wall: '#f8f8f8', floor: '#9b9996', contra: '#9b9996', desgaste: { verdin: 0.25, largo: 0.25, tinte: '#6a5a44' } }, x: { red: { alto: 2.8, vanos: 6 }, adornos: [{ tipo: 'contrafuertes', color: '#f0eeea', alto: 3.2, ancho: 1.3, pegado: true }, { tipo: 'escudo', dibujo: 'mirafuentes', x: -0.18, y: 8.35, alto: 1.4 }] } },
  // (Mendaza: la piedra rojiza parda, de piezas desiguales, con el mortero claro, y el bastidor de acero de la red, que baja por los dos lados)
  mendaza: { look: { stone: '#957a7f', stonePaleta: ['#917579', '#a5888c', '#7e6165', '#b6a1a5', '#9d868a', '#ad918d', '#886e71'], stoneLlaga: '#d5d4db', stoneTam: [0.34, 0.2, 0.34, 0.75], stoneJunta: 3.6, stoneSombra: 0.2, chapa: '#886e71', floor: '#bebfbc', contra: '#bebfbc', mark: '#161414' }, x: { red: { alto: 4.4, color: '#a4aaae', lados: [2.6, 2.6] } } },
  // (Genevilla: la sillería ocre tan lisa que parece revoco, con sus dos paños más claros)
  genevilla: { look: { stone: '#c39a72', stonePaleta: ['#c89f76', '#bd946c', '#cfa67e', '#b58c65', '#c49b73'], stoneLlaga: '#b8906a', stoneJunta: 0.8, stoneSombra: 0.015, stoneRelieve: 0.06, floor: '#a7a5a2', contra: '#a7a5a2', desgaste: { verdin: 0.3, largo: 0.35, tinte: '#5a4630', manchas: [[1.5, 7.5, 0.95, 1.0, '#d8bf9c', 1.01], [5.1, 7.7, 0.55, 0.7, '#d8bf9c', 1.01]] } } },
  // (Asarta: el ocre claro, el zócalo crema con la raya parda, y a la derecha el paño que sale hacia la plaza, con la torre)
  asarta: { look: { frontis: '#f8dfa3', wall: '#f8dfa3', chapa: '#e8dfbf', floor: '#b4b1a9', contra: '#b4b1a9', desgaste: { verdin: 0.2, largo: 0.3, tinte: '#7a6438', manchas: [[0, 9.5, 10, 0.12, '#7a4636', 0.8]] } },
    x: { red: false, paredDcha: 8.8, pizarra: { x: 6.9, y: 3.2, ancho: 2.1, pared: true }, publico: { desde: 5.4 }, adornos: [{ tipo: 'torre', pegado: false, sale: 4.2, pano: '#d6c288' }] } },
  // (Marañón: la sillería ocre, clara y lisa)
  maranon: { look: { stone: '#c5b184', stoneJunta: 0.9, stoneSombra: 0.02, stoneRelieve: 0.08, floor: '#b1b3b1', contra: '#b1b3b1' }, x: { red: { alto: 3.4 } } },
  // (Leitza: el sillar claro, alisado y chorreado por el agua, con los paños caídos; las alas, pegadas; y el bastidor de la red, altísimo)
  leitza: { look: { stone: '#dcf3f8', stonePaleta: ['#e0f7f8', '#d3e9f8', '#eaf8f8', '#c8def8', '#f0f8f8'], stoneLlaga: '#c0d5f5', stoneTam: [0.4, 0.04, 0.8, 0.3], stoneJunta: 0.9, stoneSombra: 0.05, stoneRelieve: 0.16, chapa: '#d3e9f8', nubes: 0.5, desgaste: { verdin: 1.0, largo: 0.55, tinte: '#3c4044', calvas: 9, calva: '#c9c9c6', calvaK: 0.35 } },
    x: { red: { alto: 4.8, color: '#4a4e52', lados: [3.0, 0], desde: 5.6 }, paredDcha: 8.6, adornos: [{ tipo: 'alas', alto: 5.4, ancho: 3.6, derecha: 0, color: '#aeb0af' }, { tipo: 'blason' }] } },
  // (Sartaguda: la izquierda, verde pálido; el revoco beis; el remate con su escudo)
  sartaguda: { look: { wall: '#93c09a', marcoIzq: '#93c09a', rayaIzq: '#93c09a', frontis: '#e7dac2', chapa: '#5d8a5f', floor: '#a8a4a0', contra: '#a8a4a0', desgaste: { verdin: 0.35, largo: 0.25, tinte: '#6a5f48' }, desgasteIzq: { saltada: 60, verdin: 0.25, largo: 0.2 } }, x: { red: { alto: 1.8, izq: [0.3, 11, 10.3, 10.3], altoIzq: 2.6 } } },
  // (Luquin: el verde comido por el agua, con el revoco caído arriba y los chorretones negros, y los postes verdes de la red)
  luquin: { look: { frontis: '#48825c', wall: '#568e64', marcoIzq: '#568e64', rayaIzq: '#568e64', desgaste: { verdin: 2.4, largo: 0.75, tinte: '#1d201b', calvas: 8, calva: '#8a8172' }, desgasteIzq: { verdin: 1.5, largo: 0.6, tinte: '#1d201b', calvas: 22, calva: '#9a9080' } }, x: { red: { alto: 2.0, color: '#2f6a45', izq: [0.3, 9, 10.3, 10.3], altoIzq: 3.4 } } },
  // (Fontellas: la red alta del lado derecho)
  fontellas: { look: { floor: '#c0bcb3', contra: '#c0bcb3' }, x: { red: { frontis: false, lados: [0, 3.0], desde: 6.2, alto: 1.2 } } },
  // (Izco: la izquierda, verde vivo; el frontis, botella; la red baja, siguiendo el pico de la pared)
  izco: { look: { frontis: '#296d41', wall: '#4cb359', marcoIzq: '#4cb359', rayaIzq: '#4cb359', chapa: '#296d41', floor: '#a7a9a8', contra: '#a7a9a8', numeros: '#eeeee8' }, x: { red: { alto: 2.6, izq: [0.2, 9, 10.4, 11.5], altoIzq: 3.2, techoIzq: 13.6 }, paredDcha: 5.4 } },
  // (Nazar: el verde vivo de la hierba, y el bastidor bajo de la red, que sale por los lados)
  nazar: { look: { frontis: '#5fc168', wall: '#5fc168', chapa: '#5fc168', floor: '#a8968c', contra: '#aba49c', desgaste: { verdin: 0.8, largo: 0.4, saltada: 60 } }, x: { adornos: [{ tipo: 'contrafuertes', color: '#b0946a', alto: 5.4, ancho: 1.3, pegado: true }], red: { alto: 1.8, color: '#5a5f63' }, publico: { izqDesde: 8 } } },
  // (Igantzi: sin grada; la cancha abierta por la derecha, con los postes de hierro oscuros, y la calle del pueblo detrás; el techo de madera, con la luz de su foto)
  igantzi: { look: { floor: '#a9aba4', contra: '#a9aba4', wall: '#86ab7c', nubes: 0.8, juntas: false }, x: { pie: true, filas: 3, abierto: true, frenteBajo: 10, pilar: '#24272b', cercha: '#8a5a30', cubierta: '#c08c56', cubiertaLuz: 0.42, altoAbierto: true, lucernarios: [[-1, 0.86, 1], [1, 0.86, 1]], claro: '#86ab7c', fondo: '#86ab7c', fueraCalle: true, monte: true,
    fuera: [{ t: 'casa', a: [21, 0], b: [21, 12], fondo: 10, alto: 7.6, muro: '#f2efe8', zocalo: [0.8, ['sillar', 'roja', 0.3]], esquinas: '#9a5a4a', marco: ['sillar', '#9a5a4a'], carp: '#5a3a2a', contras: '#7a2e26', huecos: [[2.5, 4.5, 1, 1.4], [6, 4.3, 1.1, 2.1, 'b', { balcon: 4, macetas: true, hierro: '#4a2e22' }], [9.5, 4.5, 1, 1.4], [2.5, 1.1, 1, 1.3], [6, 0, 1.6, 2.6, 'a', { puerta: '#5a3a2a', dovela: '#9a5a4a' }], [9.5, 1.1, 1, 1.3]], tejado: { tipo: 'pinon', color: '#a5664c', alto: 2.4, vuelo: 1.2, canto: '#4a3020', bajo: '#4a3020' } },
      { t: 'casa', a: [22, 16], b: [22, 29], fondo: 11, alto: 7, muro: '#f0eee8', zocalo: [0.8, ['sillar', 'roja', 0.3]], esquinas: '#9a5a4a', marco: ['sillar', '#9a5a4a'], contras: '#3f6a4a', huecos: [[3, 4.2, 1, 1.4], [6.5, 4.2, 1, 1.4], [10, 4.2, 1, 1.4], [3, 1.1, 1, 1.3], [6.5, 0, 1.4, 2.4, 'p'], [10, 1.1, 1, 1.3]], tejado: { color: '#a5664c', alto: 2.2, vuelo: 1.1, canto: '#4a3020' } },
      { t: 'arbol', x: 17.5, z: -5, alto: 11, tipo: 'abeto' }, { t: 'arbol', x: 18.5, z: 31, alto: 6.5, copa: '#4f7f38', ancho: 0.42 }, { t: 'farola', tipo: 'clasica', x: 15.6, z: 14 }] } },
  // (Petilla: cubierto, con las vigas de madera clara y la chapa; las paredes azules, la cancha azul marino que brilla, las rayas amarillas y el pie del frontis gris claro; sin grada)
  petilla: { base: 'urroz', look: { calibrado: true, juntas: false, frontis: '#2b86e6', wall: '#2f9bf4', marco: '#f0a43a', marcoIzq: '#f0a43a', rayaIzq: '#f0a43a', rayaFrontis: '#f0a43a', line: '#f2b92e', mark: '#f2b92e', numeros: '#f2b03a', floor: '#1d2b4c', contra: '#1d2b4c', chapa: '#b9bcbb', chapaMetal: false, cap: '#8f9192', numStyle: 'poste-disco', numMedios: true, marcas: 0.5, brillo: true, nubes: 0.7, 
    letrero: { fuente: 'humanistafuerte', color: '#ffffff', piezas: [{ dibujo: 'petilla', z: 11.64, y: 6.315, alto: 1.58, ancho: 1.3 }, { texto: '2020', z0: 12.1, z1: 11.21, y: 5.265, alto: 0.25 }, { texto: 'Ayuntamiento de', z0: 10.8, z1: 6.4, y: 6.3, alto: 0.36 }, { texto: 'Petilla de Aragón', z0: 10.8, z1: 6.38, y: 5.675, alto: 0.35 }] },
    luz: { cielo: '#f2f5fa', suelo: '#8a8c94', sol: '#fff6e4', hemi: 1.8, solK: 2.1 } },
    x: { techo: 'cerchas', cercha: '#dcae6a', cubierta: '#a9acad', cubiertaLuz: 0.35, alto: '#9b9d9e', sobre: '#9b9d9e', claro: '#2b86e6', fondo: '#c9ccce', lado: '#c9ccce', derecha: 'claro', ladoLuz: 0.3, pie: true, filas: 3 } },
  // (Ziordia: la grada de la derecha, de escalones de hormigón con su barandilla, no de butacas azules)
  ziordia: { look: { stone: '#a8947a', stonePaleta: ['#b3a48e', '#a3927a', '#97866e', '#b8b2a5', '#c4b7a2', '#9c988f', '#a98c68', '#bba88a', '#c6bba9'], juntas: false }, x: { filas: 7, bancos: '#a9b2a8', gradaColor: '#8f9a90', gradaCanto: '#b9c1b8', gradaFrente: 'nada', claro: '#f0f0ee', claroLuz: 0.18, lado: '#e6e8e8', ladoLuz: 0.35 } },
  // (Urroz: el frontis de granito tostado con su filo negro; los tres escalones verdes de la derecha; la chapa clara del techo entre las cerchas rojas)
  urroz: { look: { frontis: '#93878a', chapa: '#857a7c', marco: '#1f1f20', floor: '#a39c98', contra: '#a39c98', juntas: false, }, x: { filas: 3, bancos: '#33634b', gradaColor: '#2c5140', gradaCanto: '#3f7a5c', gradaFrente: 'nada', ladoLuz: 0.4, lado: '#8a7f78', cubierta: '#dcdfde', cubiertaLuz: 0.5, marcoLado: true, marcoLadoAncho: 0.12 } },
  // (Berrioplano: sin grada)
  berrioplano: { look: {}, x: { pie: true, filas: 3 } },
  // (Arraioz: la plaza del laxoa no tiene frontis; donde se juega a mano es en su frontón cubierto: las paredes crema, el marco OCRE alrededor del frontis, por encima y al lado, con su filo rojizo; los postes rojizos y
  // finos; el suelo verde gris que brilla; el techo de madera; y a la derecha, la pared blanca con la galería de madera)
  arraioz: { base: 'igantzi', look: { calibrado: true, juntas: false, frontis: '#e6dfcd', wall: '#e2dfd6', marco: '#c98a4e', marcoIzq: '#e2dfd6', rayaIzq: '#a8604a', rayaFrontis: '#8a4636', line: '#a8604a', mark: '#a8604a', numeros: '#8a4a3c', floor: '#5f7266', contra: '#5f7266', chapa: '#b3703e', chapaMetal: false, cap: '#e2dfd6', numStyle: 'propio', poste: { alto: 1.3, saque: 1.6, ancho: 0.035, remate: 'aro', r: 0.12, trazo: 0.02, hueco: 0, num: 0.15, letra: 'palo' }, marcas: 0.9, brillo: true, nubes: 0.9, zonaBaja: { color: '#b9b2a4', alto: 1.1, k: 0.4, suave: 0.8 },
    luz: { cielo: '#f4f0e6', suelo: '#8c9084', sol: '#fff2d8', hemi: 1.75, solK: 2.2 } },
    x: { techo: 'madera', cercha: '#b06a34', cubierta: '#d69a5c', cubiertaLuz: 0.45, alto: '#ded9cc', sobre: '#eadfb8', claro: '#efe4bc', fondo: '#e4dfd2', derecha: 'galeria', madera: '#7a4a32', lado: '#e8e2d2', marcoLado: true, marcoLadoAncho: 1.0, marcoArriba: 1.0, filas: 3, bancos: '#6a4636', gradaColor: '#c9c4b6', gradaFrente: 'nada', puerta: { ancho: 1.4, alto: 2.2, color: '#6a4636', hojas: 1 } } },
  // (Muzqui: el escudo, a su tamaño)
  muzqui: { look: {}, x: { adornos: [{ tipo: 'murete', color: '#26583f', alto: 2.2, largo: 9 }, { tipo: 'escudo', dibujo: 'muzqui', x: 0, y: 8.4, alto: 1.75 }] } },
};

/** Lo de alrededor de los que no lo tenían, o lo tenían distinto (se pone encima de data/frontonLugar.js; casa, muro, monte…: pelota/lugar.js) */
export const lugaresReales = ({ vecina, lejos, VIEJA, L }) => ({
  // (Areso: la pared izquierda sube desde el frontis hasta su pico y baja hacia el fondo)
  areso: [...L.areso.map(q => q.t === 'muro' ? { ...q, alto: 10.1, muro: ['sillar', { paleta: ['#86898c', '#7a7d80', '#929597', '#6f7275', '#9a9c9d'], llaga: '#a5a7a8' }, 0.55] } : q), { t: 'muro', a: [-5.3, 0.4], b: [-5.3, 12.5], y: 10, alto: 0.3, alto2: 2.7, grosor: 0.6, muro: ['revoco', RETOQUES.areso.look.wall] }, { t: 'muro', a: [-5.3, 12.5], b: [-5.3, 35.4], y: 10, alto: 2.7, alto2: 0.3, grosor: 0.6, muro: ['revoco', RETOQUES.areso.look.wall] }],
  // (Galbarra: detrás del murete, la ladera de hierba, que es desde donde se mira el partido)
  lana: [...L.lana, { t: 'suelo', x0: 8.3, x1: 17, z0: -1, z1: 27, y: 0.95, tipo: 'hierba', color: '#6f8242' }, { t: 'muro', a: [8.3, 27.1], b: [17, 27.1], alto: 1.05, muro: ['piedra', 'parda'] }],
  // (Roncal: el tejado rojo de la casa de atrás, asomando por encima del frontis, a la izquierda)
  roncal: L.roncal.map(q => q.t === 'casa' && q.torre ? { ...q, alto: 15.2, a: [-4.5, -11.5], b: [0, -11.5] } : q.t === 'casa' && !q.relleno ? { ...q, alto: 11.6 } : q),
  // (Izco: la casa blanca, pegada por detrás a la derecha del frontis, con la fachada hacia la cancha, las ventanas azules y el farol; la pared izquierda, con su pico junto al frontis)
  izco: [...L.izco.filter(q => !(q.t === 'casa' && !q.relleno) && q.t !== 'farola'),
    { t: 'casa', a: [5.4, -1.1], b: [21.5, -1.1], fondo: 9, alto: 6.4, muro: '#f0eeea', zocalo: [0.5, '#c9c6be'], marco: '#d8d6d0', carp: '#5a7ea0', contras: '#7f9cb8', cerradas: true, huecos: [[4.2, 3.9, 0.9, 1.1], [8.2, 3.9, 0.9, 1.1], [13, 3.9, 0.9, 1.1], [7.4, 1.1, 0.9, 1.1], [11, 0, 3.2, 2.5, 'p', { color: '#7d8a90' }]], tejado: { color: VIEJA, alto: 1.9, vuelo: 0.9, canto: '#3a2a20' } },
    { t: 'farola', tipo: 'clasica', x: 10.6, z: -0.55, y: 3.6, alto: 0.4 },
    { t: 'muro', a: [-5.3, 0.4], b: [-5.3, 9], y: 10, alto: 0.4, alto2: 1.5, grosor: 0.6, muro: ['revoco', RETOQUES.izco.look.wall] }, { t: 'muro', a: [-5.3, 9], b: [-5.3, 35.4], y: 10, alto: 1.5, alto2: 0.2, grosor: 0.6, muro: ['revoco', RETOQUES.izco.look.wall] }],
  // (Igal: la pared izquierda, más alta junto al frontis y con dos escalones hacia el fondo)
  igal: [...L.igal, { t: 'muro', a: [-5.3, 1.5], b: [-5.3, 13], y: 10, alto: 1.5, grosor: 0.6, muro: ['revoco', RETOQUES.igal.look.wall] }, { t: 'muro', a: [-5.3, 13], b: [-5.3, 21], y: 10, alto: 0.85, grosor: 0.6, muro: ['revoco', RETOQUES.igal.look.wall] }],
  // (Muzqui: la carretera que cruza la cancha; a la izquierda, la casa blanca y, detrás del frontis, el caserón de piedra y cal con su tejado; a la
  // derecha, los muros de mampostería en cuesta, el monte bajo y la torre de la iglesia)
  muzqui: [
    { t: 'suelo', x0: -90, x1: 90, z0: 3.2, z1: 8.4, tipo: 'asfalto', color: '#5e6066', real: true },
    { t: 'casa', a: [-30, -4], b: [-16, -4], fondo: 9, alto: 5.2, muro: '#eceae6', carp: '#5a3a2a', huecos: [[3, 1.2, 1, 1.2], [7, 0, 1.2, 2.2, 'p'], [11, 1.2, 1, 1.2]], tejado: { color: VIEJA, alto: 1.7 } },
    { t: 'casa', a: [-12, -15], b: [-1, -15], fondo: 9, alto: 7.4, muro: ['piedra', 'dorada'], carp: '#5a3a2a', huecos: [[3, 4.6, 0.9, 1.1], [7.5, 4.6, 0.9, 1.1]], tejado: { color: VIEJA, alto: 2 } },
    { t: 'casa', a: [-0.6, -12], b: [11.5, -12], fondo: 10, alto: 10.4, muro: '#e6e2da', carp: '#5a3a2a', esquinas: '#b0a284', huecos: [[3, 7.4, 0.9, 1.1], [6.5, 7.4, 0.9, 1.1], [9.6, 7.4, 0.9, 1.1]], chimeneas: [[5.5, 0.6, 1.4, '#c8bfa8']], tejado: { color: VIEJA, alto: 2 } },
    { t: 'muro', a: [12.6, -5], b: [12.6, 1.6], alto: 3.4, muro: ['piedra', 'dorada'] }, { t: 'muro', a: [12.6, 10], b: [12.6, 34], alto: 2.6, muro: ['piedra', 'dorada'] },
    { t: 'casa', torre: true, a: [20, -17], b: [25, -17], fondo: 5, alto: 17, muro: ['sillar', 'dorada', 0.4], huecos: [[2.5, 13.2, 1.1, 2, 'a']], huecosIzq: [[2.5, 13.2, 1.1, 2, 'a']], tejado: { tipo: 'pinon', color: VIEJA, alto: 1.2, vuelo: 0.3 } },
    vecina([-20, 30], [-20, 15], { muro: '#eceae6', alto: 6 }), vecina([14, 52], [0, 52], { muro: ['piedra', 'dorada'], alto: 6 }),
    { t: 'arbol', x: -14.2, z: -7.6, alto: 5, copa: '#4f6a34', ancho: 0.5 }, { t: 'arbol', x: 16.5, z: -8, alto: 4.6, copa: '#5a7038', ancho: 0.5 },
    { t: 'monte', desde: -180, hasta: 180, dist: 260, alto: 45, fondo: 240, tipo: 'seco', color: '#a49a68', color2: '#7f8252' },
  ],
  // (el Jito Alai: a la izquierda y detrás, la muralla de Pamplona, de sillería oscurecida, con los árboles de la ronda asomando por encima)
  'jito-alai': [
    { t: 'muro', a: [-6.4, -2.2], b: [15.5, -2.2], alto: 12.5, muro: ['sillar', 'parda', 0.34] }, { t: 'muro', a: [-34, -2.2], b: [-6.4, -2.2], alto: 9.5, muro: ['sillar', 'parda', 0.34] }, { t: 'muro', a: [15.5, -2.2], b: [15.5, 30], alto: 7, muro: ['sillar', 'gris', 0.34] },
    ...[[-12, -9, 10], [-19, -10, 11], [-26, -9, 10], [6, -11, 9], [13, -10, 10]].map(([x, z, alto]) => ({ t: 'arbol', x, z, alto: alto + 8, copa: '#4a6a34', ancho: 0.4 })),
    vecina([14, 56], [-2, 56], { alto: 9, muro: '#e4dccb' }), vecina([-24, 44], [-24, 28], { alto: 9, muro: '#ddd2bd' }),
    lejos('#9fb0b8', 45),
  ],
  // (Irurita: detrás, a la izquierda, la casa larga blanca de tejado rojo con su balconada; a la izquierda, la casa baztanesa con las esquinas de piedra
  // roja y los balcones; a la derecha, la otra casa blanca de ventanas con marco granate; por el hueco, los prados)
  irurita: [
    { t: 'casa', a: [-22, -13], b: [-3.5, -13], fondo: 9, alto: 9, muro: '#efece6', marco: '#6e4a42', carp: '#4a2e28', contras: '#4a2e28', huecos: [[2.6, 6.4, 1, 1.2], [7, 6.4, 1, 1.2], [11.4, 6.4, 1, 1.2], [15.8, 6.4, 1, 1.2], [2.6, 3.3, 1, 2, 'b', { balcon: 16.5, bu: 9.2 }], [7, 3.3, 1, 2, 'b', { balcon: false }], [11.4, 3.3, 1, 2, 'b', { balcon: false }], [15.8, 3.3, 1, 2, 'b', { balcon: false }]], tejado: { color: '#b5553c', alto: 2.2, vuelo: 0.9 } },
    { t: 'casa', a: [-15.5, 12], b: [-15.5, -2.5], fondo: 21, alto: 10.6, muro: '#f0eee8', zocalo: [1, ['sillar', 'roja', 0.3]], esquinas: '#7c4a40', marco: ['sillar', '#7c4a40'], carp: '#4a2e24', contras: '#4a2e24',
      huecosIzq: [3, 7.5, 12, 16.5].flatMap(u => [[u, 7.4, 1, 1.4], [u, 4.1, 1, 1.4], [u, 1, 1, 1.3]]),
      huecos: [[3, 7.4, 1, 1.4], [7.2, 7.2, 1.1, 2.1, 'b', { balcon: 5, hierro: '#3a2a24' }], [11.5, 7.4, 1, 1.4], [3, 4.1, 1, 1.4], [7.2, 3.9, 1.1, 2.1, 'b', { balcon: 5, hierro: '#3a2a24' }], [11.5, 4.1, 1, 1.4], [3, 1, 1, 1.3], [7.2, 0, 1.6, 2.6, 'a', { puerta: '#4a2e24', dovela: '#7c4a40' }]], tejado: { tipo: 'pinon', color: TEJA, alto: 2.4, vuelo: 1.3, canto: '#3a2418', bajo: '#3a2418' } },
    { t: 'farola', tipo: 'clasica', x: -10.5, z: 0.6, alto: 4 },
    { t: 'muro', a: [-13, -0.5], b: [-5.4, -0.5], alto: 5.6, grosor: 0.9, muro: ['piedra', 'oscura'] }, { t: 'muro', a: [5.4, -0.5], b: [13, -0.5], alto: 5.6, grosor: 0.9, muro: ['piedra', 'oscura'] },
    { t: 'casa', a: [-12.6, 54], b: [-12.6, 33], fondo: 10, alto: 6.4, muro: '#f0eee8', esquinas: '#7c4a40', carp: '#4a2e24', huecos: [[3, 3.6, 1, 1.2], [7.5, 3.6, 1, 1.2], [13.5, 3.6, 1, 1.2], [18, 3.6, 1, 1.2], [5, 0, 2.2, 2.6, 'p'], [10.5, 0, 2.2, 2.6, 'p'], [16, 0, 2.2, 2.6, 'p']], tejado: { color: TEJA, alto: 2.2, vuelo: 1.1, canto: '#3a2418' } },
    { t: 'casa', a: [14, 0], b: [14, 25], fondo: 14, alto: 10.4, muro: '#f0eee8', zocalo: [0.9, ['sillar', 'roja', 0.3]], esquinas: '#7c4a40', marco: ['sillar', '#7c4a40'], carp: '#4a2e24', contras: '#6a3a30',
      huecos: [...[2.6, 6.6, 10.6, 14.6, 18.6, 22.6].flatMap(u => [[u, 7.3, 1, 1.3], [u, 4, 1, 1.4]]), [2.6, 1, 1, 1.3], [6.6, 1, 1, 1.3], [12.6, 0, 1.6, 2.6, 'a', { puerta: '#4a2e24', dovela: '#7c4a40' }], [18.6, 1, 1, 1.3], [22.6, 1, 1, 1.3]], tejado: { tipo: 'pinon', color: TEJA, alto: 2.4, vuelo: 1.3, canto: '#3a2418', bajo: '#3a2418' } },
    vecina([15.5, 31], [15.5, 45], { alto: 7.4, muro: '#f0eee8', esquinas: '#7c4a40', marco: ['sillar', '#7c4a40'], contras: '#3f6a4a', tejado: { color: TEJA, alto: 2.2, vuelo: 1.1 } }),
    vecina([-17, 30], [-17, 16], { alto: 7.2, muro: '#f0eee8', esquinas: '#7c4a40', marco: ['sillar', '#7c4a40'], contras: '#6a3a30', tejado: { color: TEJA, alto: 2.2, vuelo: 1.1 } }),
    vecina([13, 52], [-1, 52], { alto: 7.2, muro: '#f0eee8', esquinas: '#7c4a40', marco: ['sillar', '#7c4a40'], tejado: { color: TEJA, alto: 2.2, vuelo: 1.1 } }),
    { t: 'monte', desde: -180, hasta: 180, dist: 200, alto: 70, fondo: 260, tipo: 'prado', color: '#6fa044', color2: '#4f7f3a', bosque: '#3f6a34' },
  ],
  // (Leitza: detrás, a la izquierda, el ayuntamiento; a la derecha, el caserón blanco de tres alturas con las esquinas grises y sus balcones corridos;
  // más allá, la torre de la iglesia, con su cúpula, y el soportal; y encima de todo, los montes)
  leitza: [
    { t: 'casa', a: [-27, -8], b: [-9.5, -8], fondo: 12, alto: 9.6, muro: '#ebe9e4', esquinas: '#77777a', marco: ['sillar', '#85858a'], carp: '#4a3a34',
      huecos: [[2.6, 0, 1.8, 3, 'a'], [6.3, 0, 1.8, 3, 'a'], [10, 0, 1.8, 3, 'a'], [13.7, 0, 1.8, 3, 'a'], [5, 4.2, 1.1, 2.2, 'b', { balcon: 12, bu: 8.5 }], [8.5, 4.2, 1.1, 2.2, 'b', { balcon: false }], [12, 4.2, 1.1, 2.2, 'b', { balcon: false }], [5, 7.4, 1, 1.3], [8.5, 7.4, 1, 1.3], [12, 7.4, 1, 1.3]], tejado: { color: '#b0583c', alto: 2.4, vuelo: 1 } },
    { t: 'casa', a: [-8.5, -11], b: [13.5, -11], fondo: 13, alto: 13, muro: '#f0eee9', esquinas: '#6f6f73', marco: ['sillar', '#7c7c80'], carp: '#4a3428', contras: '#4a3428',
      huecos: [0, 1, 2].flatMap(p => [2.6, 6.8, 11, 15.2, 19.4].map((u, i) => p === 1 ? [u, 5, 1.1, 2.1, 'b', i === 2 ? { balcon: 19, bu: 11 } : { balcon: false }] : [u, p ? 9.8 : 1.2, 1, p ? 1.3 : 1.4])), tejado: { color: '#8f5a48', alto: 2.4, vuelo: 1.3, canto: '#3a2a20' } },
    { t: 'casa', torre: true, a: [21, -30], b: [27, -30], fondo: 6, alto: 23, muro: ['sillar', 'gris', 0.4], huecos: [[3, 17.4, 1.5, 3, 'a'], [3, 11, 1, 1.6, 'a']], huecosIzq: [[3, 17.4, 1.5, 3, 'a']], tejado: { tipo: 'pinon', color: '#8a8c90', alto: 3.2, vuelo: 0.3 } },
    vecina([15, -5], [15, 9], { alto: 9.4, muro: '#f0eee8', esquinas: '#6f6f73', marco: ['sillar', '#7c7c80'], contras: '#5a3a2e', tejado: { color: '#8f5a48', alto: 2.2, vuelo: 1.2 } }),
    vecina([15, 12], [15, 27], { alto: 9, muro: '#ece8de', esquinas: '#6f6f73', marco: ['sillar', '#7c7c80'], contras: '#3f5a4a', tejado: { color: '#8f5a48', alto: 2.2, vuelo: 1.2 } }),
    vecina([13, 52], [-1, 52], { alto: 8, muro: '#f0eee8', contras: '#5a3a2e', tejado: { color: '#a8503a', alto: 2.2, vuelo: 1 } }),
    { t: 'monte', desde: -180, hasta: 180, dist: 170, alto: 110, fondo: 280, tipo: 'prado', color: '#6f9a44', color2: '#4f7a3a', bosque: '#3f6a34' },
  ],
  // SEIS PUEBLOS MÁS CON SU PLANO DE VERDAD ALREDEDOR (2 ene 2027; el autor: «los exteriores que sean iguales a la realidad»). Las casas de siempre, las hechas a mano, se quedan con
  // su fachada, pero puestas donde están en la foto aérea, para que no pisen a las calcadas. Se hace aquí y no en frontonLugar.js, que es también de Herriz Herri: allí el pueblo sigue
  // como estaba (tools/frontones-datos.mjs, D6).
  // (Mendaza: la casa amarilla de la izquierda, a la altura del frontis; y el murete y el árbol de la derecha, solo hasta la calle)
  mendaza: L.mendaza.flatMap(q => q.t === 'casa' && q.a[1] === -11 ? { ...q, a: [-27, 0], b: [-14.5, 0], fondo: 12 } : q.t === 'muro' && q.a[0] === 12.8 ? { ...q, a: [12.8, -1], b: [12.8, 7] } : q.t === 'arbol' && q.x === 16 ? { ...q, z: 4 } : q.t === 'arbol' && q.x === 16.5 ? [] : q),
  // (Asarta: la casa de detrás del frontis, con todo su fondo; y la de piedra gris, más a la izquierda)
  asarta: L.asarta.map(q => q.t === 'casa' && q.a[0] === -2.9 ? { ...q, fondo: 20 } : q.t === 'casa' && q.a[0] === -23 ? { ...q, a: [-37.5, -1.5], b: [-27, -1.5], fondo: 11 } : q),
  // (Marañón: la caseta rosada y su farol, pegados a la izquierda de la cancha y mirándola)
  maranon: L.maranon.map(q => q.t === 'casa' && q.a[0] === -25 ? { ...q, a: [-9.2, 17], b: [-9.2, 8.2], fondo: 5 } : q.t === 'farola' ? { ...q, x: -8.9, z: 7 } : q),
  // (Sartaguda: la casa amarilla de detrás coge todo el ancho del frontis; la fila de árboles de la izquierda, más cerca y desde el frontis; y el parque, al fondo)
  sartaguda: L.sartaguda.flatMap(q => q.t === 'casa' && q.a[0] === 5.4 ? { ...q, a: [-5, -1.3], fondo: 16, huecos: [[14, 6.5, 1.1, 1.5], [14, 3.7, 1.1, 1.5], [13.8, 1.1, 1.5, 1.4, 'c', { color: '#4a7a9a' }]] }
    : q.t === 'arbol' && q.x === -10.6 ? (q.z === 21 ? [7, 14, 21] : [q.z]).map(z => ({ ...q, x: -8.6, z })) : q.t === 'parque' ? { ...q, x: 3, z: 57 } : q),
  // (Luquin: la casa blanca de la derecha empieza antes del frontis; la nave de la izquierda, pegada a la cancha; y la vecina, más atrás)
  luquin: L.luquin.map(q => q.t === 'casa' && q.a[1] === 1.5 ? { ...q, a: [12.2, -6], b: [12.2, 21.5], huecos: [3, 7.3, 11.6, 15.9, 20.2, 24.5].flatMap(u => [[u, 4.7, 0.95, 1.6], [u, 1.3, 0.95, 1.4]]) }
    : q.t === 'casa' && q.a[0] === -16 ? { ...q, a: [-7.6, 12], b: [-7.6, -2.5], fondo: 9.5 } : q.t === 'casa' && q.a[1] === -14 ? { ...q, a: [12.2, -21], b: [12.2, -8] } : q),
  // (Fontellas: sin la carretera de la derecha; la casa rosada, a la izquierda de la cancha y con las ventanas de su costado; y dos arbolitos detrás del frontis)
  fontellas: L.fontellas.flatMap(q => q.t === 'suelo' && q.tipo === 'asfalto' && q.x0 === 12 ? []
    : q.t === 'casa' && q.a[1] === -6 ? { ...q, a: [-9.8, 19.6], b: [-9.8, 9.4], fondo: 8.6, alto: 6.4, huecos: [[2.4, 3.8, 1, 1.3], [7.8, 3.8, 1, 1.3], [2.4, 1, 1, 1.3], [7.2, 0, 2.2, 2.6, 'p']], huecosDer: [[2.2, 4.4, 0.8, 1], [5.2, 4.4, 0.8, 1], [2.2, 2.4, 0.8, 1], [5.2, 2.4, 0.8, 1]] }
    : q.t === 'arbol' && q.alto === 2.6 ? (q.x === -8.5 ? { ...q, x: 1.5, z: -3.4 } : q.x === -11.5 ? { ...q, x: 5.5, z: -3.6 } : []) : q),
});

/** LOS MÍTICOS, MIRADOS OTRA VEZ CON SUS FOTOS POR DENTRO (28 dic 2026). Lo que se cambia de cada uno (data/frontonesMiticos.js lo pone encima, por partes). El Atano III, el
 *  Beti Jai y el Navarra Arena se quedan como están: van por las fotos que mandó el autor, que son más nuevas. */
export const MITICOS_REALES = {
  // (el Ogueta, como en la foto de después de la reforma: el marco del frontis y la banda de arriba, azules; todas las rayas y los postes, amarillos; la cancha casi negra; la
  // tarima rojiza; las butacas, de madera granate con un bloque azul; y «Ogueta», de pincel, en lo alto de la pared larga)
  ogueta: { look: { juntas: false, frontis: '#24574a', wall: '#2c6a56', floor: '#45443f', contra: '#c4834a', parquet: '#c4834a', line: '#e8d23a', mark: '#e8d23a', numeros: '#e8d23a', rayaIzq: '#e8d23a', rayaFrontis: '#e8d23a', chapa: '#26428f', marco: '#26428f', marcoIzq: '#3560b8', seat: '#7a3a2a', seat2: '#8a4632', numStyle: 'propio', marcas: 0.9, marcasClaras: true, brillo: true, poste: { alto: 1.3, saque: 1.55, ancho: 0.07, remate: 'aro', r: 0.12, trazo: 0.03, hueco: 0, num: 0.15, letra: 'palo' } },
    arqX: { marcoLado: true, marcoLadoAncho: 0.7, sobre: '#26428f', alto: '#e4e2dc', techoTono: '#c9cbc9' },
    sala: { banda: { desde: 10, alto: 2.4, color: '#2b4a9c', arriba: '#e4e2dc', fuera: '#cfcac0', fin: 1.3, rayas: [], izq: [{ t: 'Ogueta', z: 17.5, y: 1.35, alto: 1.5, fuente: 'pincel', color: '#f6f6f2' }] }, luz: 0.12, cortina: { color: '#26428f', desde: 0.1, hasta: 12.4, ancho: 1.3 },
      rotulos: [{ en: 'izq', dz: 0.6, y: 6.1, fuente: 'cond', peso: '800', al: 'left', color: '#f4f4f0', marca: '!', gastado: false, lineas: [{ t: 'VITORIA', alto: 1.3 }, { t: 'GASTEIZ', alto: 1.3 }] },
        { en: 'izq', dz: -3.1, y: 6.95, fuente: 'cond', peso: '700', al: 'left', color: '#f4f4f0', gastado: false, lineas: [{ t: 'european', alto: 0.38 }, { t: 'green capital', alto: 0.38 }, { t: '2012', alto: 0.38 }] }] } },
  // (el Astelena: verde azulado oscuro; el azul vivo por encima, alrededor del frontis y en el colchón; las rayas blancas; la cancha casi negra; la tarima rojiza; las butacas de
  // madera clara; los postes blancos con el aro y el número; y en la pared larga, el escudo de Éibar con «EIBARKO UDALA»)
  astelena: { look: { juntas: false, frontis: '#205c50', wall: '#23675a', floor: '#454440', contra: '#c0793f', parquet: '#c0793f', line: '#f1f0ea', mark: '#f1f0ea', numeros: '#eef0ec', rayaIzq: '#f1f0ea', rayaFrontis: '#f1f0ea', chapa: '#1f52d8', chapaMetal: false, marco: '#1f52d8', marcoIzq: '#1f52d8', seat: '#c9b48c', seat2: '#b89f74', numStyle: 'propio', brillo: true, marcas: 0.9, marcasClaras: true, poste: { alto: 1.35, saque: 1.6, ancho: 0.08, remate: 'aro', r: 0.14, trazo: 0.03, hueco: 0, num: 0.17, letra: 'palo' } },
    arqX: { marcoLado: true, marcoLadoAncho: 0.8, sobre: '#1f52d8', techoTono: '#6e4030', lucernas: [[0.56, 0.98, 6]], claro: '#f7f7f5', fondo: '#f7f7f5', claroLuz: 0.3 },
    sala: { luz: 0.15, banda: { desde: 10, alto: 2.6, color: '#1f52d8', arriba: '#1f52d8', fuera: '#f7f7f5', fin: 1.5, rayas: [] }, cortina: { color: '#1f52d8', desde: 0.1, hasta: 12.6, ancho: 1.5 }, rotulos: [{ en: 'izq', tipo: 'dibujo', dibujo: 'eibar', y: 6.65, ancho: 1.7, alto: 1.75, gastado: false }, { en: 'izq', y: 5.5, color: '#f2f1ea', gastado: false, lineas: [{ t: 'EIBARKO UDALA', alto: 0.4, fuente: 'romana' }] }, { en: 'frente', tipo: 'mural', x: 10.4, y: 8.6, ancho: 2.2, alto: 3.0 }] } },
  // (el Beotibar: verde azulado; el azul de encima con «BEOTIBAR · TOLOSAKO UDALA · 1890 1988» en letra de cuña, el del lado y el colchón; la contracancha azul clara; los postes
  // blancos con el aro, y naranjas los del saque, con sus dos banderines; y en la pared larga, «TOLOSAKO», el escudo y «UDALA»)
  beotibar: { look: { juntas: false, frontis: '#24584a', wall: '#2b6b57', floor: '#55524c', contra: '#4a94d6', line: '#f0eee4', mark: '#f0eee4', numeros: '#f0f0ea', rayaIzq: '#f0eee4', rayaFrontis: '#f0eee4', chapa: '#4a94e6', marco: '#4a94e6', marcoIzq: '#5a9cec', numStyle: 'propio', brillo: true, marcas: 0.8, marcasClaras: true, poste: { alto: 1.6, saque: 1.75, ancho: 0.09, remate: 'aro', r: 0.16, trazo: 0.035, hueco: 0, num: 0.18, letra: 'palo', saqueColor: '#c8542e' } },
    arqX: { techo: 'cerchas', cercha: '#8e979c', cubierta: '#cfd3d1', lucernarios: [[-1, 0.4, 0.98], [1, 0.4, 0.98]], claro: '#bfe0cc', fondo: '#bfe0cc', alto: '#5a9cec', sobre: '#4a94e6', marcoLado: false, claroLuz: 0.12 },
    sala: { luz: 0.12, cortina: { color: '#4a94e6', desde: 0.1, hasta: 12.6, ancho: 1.0 }, banda: { desde: 10, alto: 2.6, color: '#4a94e6', arriba: '#4a94e6', fuera: '#bfe0cc', fin: 1.0, rayas: [], textoColor: '#f1ead4', lineas: [{ t: 'BEOTIBAR', y: 1.75, alto: 0.72, fuente: 'cuna', aire: 0.22 }, { t: 'TOLOSAKO UDALA', y: 1.08, alto: 0.36, fuente: 'cuna', aire: 0.12 }, { t: '1890        1988', y: 0.52, alto: 0.4, fuente: 'cuna', aire: 0.1 }] },
      rotulos: [{ en: 'izq', dz: 2.75, y: 6.3, color: '#f2f1ec', gastado: false, lineas: [{ t: 'TOLOSAKO', alto: 0.68, fuente: 'humanista' }] }, { en: 'izq', tipo: 'dibujo', dibujo: 'tolosa', y: 6.3, ancho: 1.1, alto: 2.0, gastado: false }, { en: 'izq', dz: -2.0, y: 6.3, color: '#f2f1ec', gastado: false, lineas: [{ t: 'UDALA', alto: 0.68, fuente: 'humanista' }] }] } },
  // (el Deportivo: verde azulado muy oscuro; azules la banda de encima, la cortina de al lado del frontis y la contracancha; rayas blancas; el techo blanco con su luz; y en la
  // pared larga, el nombre del club)
  deportivo: { look: { juntas: false, frontis: '#2b7466', wall: '#1f5a4e', floor: '#4b4742', contra: '#3a80d6', line: '#efede4', mark: '#efede4', numeros: '#eeeee8', rayaIzq: '#e6eaf0', rayaFrontis: '#eef0ee', chapa: '#3c86de', marco: '#4a9cf0', marcoIzq: '#4a8cec', numStyle: 'propio', poste: { alto: 0.5, saque: 1.35, ancho: 0.13, desde: 0.05, remate: 'placa', num: 0.14, letra: 'palo' }, marcas: 0.9, marcasClaras: true },
    arqX: { acero: '#d8cfba', claro: '#ece7da', fondo: '#ece7da', claroLuz: 0.2, alto: '#4a8cec', sobre: '#4a9cf0', marcoLadoAncho: 0.8 },
    sala: { banda: { desde: 10, alto: 2.2, color: '#4a9cf0', arriba: '#5aa6f2', fuera: '#ece7da', fin: 1.8, rayas: [] }, luz: 0.16, cortina: { color: '#4a9cf0', desde: 0.1, ancho: 1.8 }, rotulos: [{ en: 'izq', y: 5.7, color: '#e9ece8', lineas: [{ t: 'CLUB DEPORTIVO BILBAO', alto: 0.36, fuente: 'palo' }] }] } },
  // (el Jai Alai: las paredes negras; el frontis de placas negras con sus vetas blancas; el NARANJA vivo encima, al lado y debajo; la contracancha de tarima clara; el suelo gris
  // pulido; las butacas rojas; y en la pared larga, el escudo del roble y «Bakearen hiria» escrito a mano)
  gernika: { look: { juntas: false, stone: '#2b2d31', stonePaleta: ['#2b2d31', '#25272b', '#323439', '#2e3034'], stoneLlaga: '#17181a', stoneTam: [0.85, 0.02, 0.85, 0.1], stoneJunta: 0.8, stoneRelieve: 0.08, wall: '#393a40', floor: '#5c5e61', contra: '#d6b184', parquet: '#d6b184', chapa: '#1d1d20', marco: '#f47a22', marcoIzq: '#2c2d32', rayaIzq: '#f2f2f0', seat: '#dc4a24', seat2: '#c23e1e', brillo: true, marcas: 1.2, marcasClaras: true, numStyle: 'propio', poste: { alto: 0.5, saque: 1.5, desde: 0.05, ancho: 0.05, remate: 'num', num: 0.24, letra: 'palo' } },
    arqX: { marcoLado: true, marcoLadoAncho: 0.7, alto: '#2c2d32', sobre: '#f2f1ed', claro: '#3a3b40', fondo: '#3a3b40', techoTono: '#c4c2bc' },
    sala: { banda: { desde: 10, alto: 1.3, color: '#f47a22', arriba: '#f2f1ed', fuera: '#33343a', fin: 1.0, rayas: [], izqColor: '#2c2d32', izqArriba: '#2c2d32' }, luz: 0.14, cortina: { color: '#f47a22', desde: 0.1, hasta: 11.3, ancho: 1.0 }, rotulos: [{ en: 'izq', tipo: 'dibujo', dibujo: 'gernika', y: 6.7, ancho: 1.7, alto: 2.0, gastado: false }, { en: 'izq', y: 5.1, color: '#f4f4f2', gastado: false, lineas: [{ t: 'Bakearen hiria', alto: 0.85, fuente: 'mano' }] }] } },
  // (el Bizkaia: las paredes negras de verdad, sin azul; la franja roja oscura encima, al lado y debajo del frontis; el hormigón visto hasta el techo; la tarima clara; los postes
  // blancos con el aro; y la rama verde con «Bizkaia» en la cortina, a la derecha)
  bizkaia: { look: { juntas: false, frontis: '#2a2c30', wall: '#2e3034', floor: '#3a3b3f', contra: '#d9b27c', parquet: '#d9b27c', chapa: '#8f2430', marco: '#8f2430', marcoIzq: '#a83038', rayaIzq: '#ecebe6', seat: '#33353a', seat2: '#3f4147', brillo: true, marcas: 0.9, marcasClaras: true, numStyle: 'propio', poste: { alto: 1.3, saque: 1.5, ancho: 0.055, remate: 'aro', r: 0.15, trazo: 0.028, hueco: 0, num: 0.17, letra: 'palo' } },
    arqX: { claroTex: 'encofrado', claroLuz: 0.16, marcoLado: true, marcoLadoAncho: 0.8, claro: '#9fa2a6', alto: '#9fa2a6', sobre: '#9fa2a6', fondo: '#9fa2a6', techoTono: '#4c4e52', lucernas: [[0.1, 0.46, 3]] },
    sala: { banda: { desde: 10, alto: 1.5, color: '#8f2430', arriba: '#9fa2a6', muro: 'encofrado', fin: 1.3, rayas: [], textoColor: '#efece4', lineas: [{ t: 'Bizkaia', x: 3.1, y: 0.72, alto: 0.85, fuente: 'romana' }] }, luz: 0.16, cortina: { color: '#8f2430', desde: 0.1, hasta: 11.5, ancho: 1.3 }, rotulos: [{ en: 'frente', tipo: 'dibujo', dibujo: 'bizkaia', x: 1.15, y: 10.8, ancho: 0.9, alto: 1.15, gastado: false }] } },
};
