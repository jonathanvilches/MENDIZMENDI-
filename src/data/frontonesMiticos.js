// LOS FRONTONES MÍTICOS: réplicas de los frontones de verdad más importantes de Navarra, Euskadi, La Rioja y el Beti Jai de
// Madrid, para jugar en ellos y, más adelante, comprarlos (el autor, 28 nov 2026: «réplicas exactas de frontones importantes,
// con todos sus graderíos, con todos los rebotes, cristaleras, todo lo que tengan»; «todos los detalles al más mínimo
// detalle»). Solo datos: court.js los monta (opts.mitico = sala; miticoSala) y fronton.js realVenue los pone en el juego;
// se llevan tal cual a otro motor (PORTAR.md).
// Cada uno, como los de data/frontones.js (la ficha del menú «Frontones») y además:
//  · look: los colores de la cancha (frontis y pared izquierda, suelo de la cancha, contracancha, rayas, la chapa de abajo
//    y si es de metal, las butacas), sacados de sus fotos; parquet: la contracancha de tarima, de su color
//  · arq / arqX: la arquitectura de base del cubierto (court.js ARQ) y lo que cambia: el techo (claraboyas, tablas…), la
//    pared de detrás de la grada (bloques…), el fondo
//  · sala: el alto del techo; la grada (filas, fondo y subida de cada escalón, en metros); la banda de arriba del frontis y
//    de la pared izquierda (desde qué altura, cuánto mide, su color, sus rayas de abajo arriba y el letrero); las cortinas
//    (la del rebote desde qué altura y la de junto al frontis, desde dónde y de qué ancho); el marcador ('led', el negro de
//    cifras rojas; 'tv', la pantalla; 'tabla', la tablilla antigua); y los rótulos (rotulos): lo que lleva pintado o colgado
//    en sus paredes, con su tamaño en metros (el nombre del pueblo, el escudo, los carteles, el mural, la pantalla)
//  · escalon y precio: lo que cuesta en la tienda (txanponak); fuentes: de dónde salen las medidas y los colores
import { PILOTA } from '../web/pilota.js';
import { MITICOS_REALES } from './frontonReal.js';
export const ESCALONES = { clasico: 1500, mitico: 3000, leyenda: 5000 };

export const MITICOS = [
  {
    // (como está hoy, por la foto de dominio público de Zarateman, «Vitoria - Frontón Ogueta 06»: paredes verdes, los postes
    // y la raya de la falta amarillos, banda azul arriba con su raya amarilla, tarima rojiza y butacas granates con azules.
    // La de 2010, con la banda blanca y las rayas naranjas, es de antes de la reforma)
    id: 'ogueta', nombre: 'Frontón Ogueta', lugar: 'Vitoria-Gasteiz', territorio: 'alava', tipo: 'izquierda', cubierto: true, anio: 1979, aforo: 2155,
    medidas: 'Corto, 36 m', historia: 'Lleva el nombre del mejor pelotari alavés, Ogueta, dos veces campeón manomanista. El de la Blanca y de 14 finales del Cuatro y Medio.',
    escalon: 'mitico', cancha: 'fr-ogueta',
    look: { frontis: '#2e6b50', wall: '#2e6b50', floor: '#3f4743', contra: '#a04a28', parquet: '#a04a28', line: '#f4f2ec', mark: '#f2c230', numeros: '#f2c230', rayaFrontis: '#f2c230', chapa: '#2b2b30', chapaMetal: false, marco: '#f2c230', seat: '#b55a32', seat2: '#2f5fc4', stone: null },
    arq: 'pabellon', arqX: { techo: 'claraboyas', derecha: 'bloques', claro: '#bdb6aa', fondo: '#bdb6aa' },
    sala: {
      alto: 17, filas: 20, fondo: 0.82, subida: 0.55, marcador: 'led', columnas2: [[11.2, 12.4], [21.2, 22.4], [27.6, 28.6]], rayas: { FALTA: 'F', PASA: 'P' },
      banda: { desde: 10, alto: 2.4, color: '#2a58b8', arriba: '#24489a', rayas: [] },
      cortina: { color: '#2a58b8', desde: 2.6, ancho: 3.2 },
      // (en la pared izquierda, encima del 5, el «Vitoria-Gasteiz» grande y blanco de la foto, con su «!»; por debajo de la chapa de arriba, que aquí la pared mide 8,5 m)
      rotulos: [{ en: 'izq', z: 17.5, y: 6.2, fuente: 'cond', peso: '800', al: 'left', color: '#f4f4f0', marca: '!',
        lineas: [{ t: 'VITORIA', alto: 0.95 }, { t: 'GASTEIZ', alto: 0.95 }, { t: 'green capital', alto: 0.45, peso: '700' }] }],
    },
    fuentes: ['https://es.wikipedia.org/wiki/Front%C3%B3n_Ogueta', 'https://commons.wikimedia.org/wiki/File:Vitoria_-_Front%C3%B3n_Ogueta_06.jpg', 'https://commons.wikimedia.org/wiki/File:Ogeta_pilotalekua_1.jpg', 'https://commons.wikimedia.org/wiki/File:Ogetapilotalekua.jpg'],
  },
  {
    id: 'astelena', nombre: 'Frontón Astelena', lugar: 'Éibar', territorio: 'gipuzkoa', tipo: 'izquierda', cubierto: true, anio: 1904, aforo: 1250,
    medidas: 'Corto, 41 × 11 m y 9 m de alto', historia: '«La catedral de la pelota a mano»: nueve finales del Manomanista. Se inauguró el día de San Juan de 1904.',
    escalon: 'leyenda', cancha: 'fr-astelena',
    look: { frontis: '#22806f', wall: '#22806f', floor: '#3e4a45', contra: '#b06a48', parquet: '#b46c48', line: '#f4f2ec', mark: '#e0482c', chapa: '#c9ccd0', chapaMetal: true, marco: '#eef1f6', seat: '#7a4a2c', seat2: '#5e3820', stone: null },
    arq: 'pabellon', arqX: { techo: 'tablas', derecha: 'claro', claro: '#efeeec', fondo: '#f1f0ee' },
    sala: {
      alto: 12.6, filas: 11, fondo: 0.8, subida: 0.44, marcador: 'tv',
      banda: { desde: 10, alto: 2.6, color: '#1f5fe0', arriba: '#1f5fe0', rayas: [{ y: 0, h: 0.1, c: '#f4f6fb' }] },
      cortina: { color: '#2b6fe8', desde: 1.2, ancho: 1.6 },
      // (como en la foto: en la pared izquierda, hacia el cuatro, el escudo de Eibar con «Eibarko Udala»; abajo a la derecha
      // del frontis, el cartel blanco «Eibarko Kirol Patronatua»; y en la pared blanca de encima de la grada, el pelotari pintado)
      rotulos: [
        { en: 'izq', z: 14, y: 6.6, escudo: { alto: 1.1 }, color: '#f3efe2', lineas: [{ t: 'EIBARKO UDALA', alto: 0.3, fuente: 'serif', peso: '700' }] },
        { en: 'frente', x: 7.1, y: 0.62, ancho: 3.4, alto: 0.6, fondo: '#f4f4f2', borde: '#d6402e', color: '#1d3f8f', lineas: [{ t: 'Eibarko Kirol Patronatua', alto: 0.26, peso: '700', fuente: 'cond' }] },
        { en: 'frente', tipo: 'mural', x: 10.4, y: 8.6, ancho: 2.2, alto: 3.0 },
      ],
    },
    fuentes: ['https://es.wikipedia.org/wiki/Front%C3%B3n_Astelena', 'https://commons.wikimedia.org/wiki/File:Astelena_pilotalekua.jpg'],
  },
  {
    // (por las tres fotos de dentro que pasó el autor el 28 nov 2026: la pared izquierda gris marengo con su raya blanca
    // arriba y todo lo de encima azul, con el escudo de Donostia y «Donostia Kirola»; el frontis casi negro con su filo
    // blanco y, abajo, la franja azul clara de «www.donostiakirola.eus»; el suelo oscuro y brillante con las rayas blancas;
    // «LUZE» y «MOTZ» en las rayas del saque; el marcador pequeño de leds a la derecha del frontis; el techo de placas en
    // retícula; y a la derecha, la grada de butacas de madera naranja, las tres primeras filas negras, con la grada alta de
    // escalones grises y su barandilla encima)
    id: 'atano-iii', nombre: 'Frontón Atano III', lugar: 'Donostia / San Sebastián', territorio: 'gipuzkoa', tipo: 'izquierda', cubierto: true, anio: 1963, aforo: 1856,
    medidas: 'Corto, 36 m', historia: 'En Anoeta, con el nombre del gran manista de Azpeitia: más de cuarenta finales del Manomanista. La casa de la Semana Grande.',
    escalon: 'mitico', cancha: 'fr-atano-iii',
    look: { frontis: '#2b2d30', wall: '#46494d', floor: '#2f3236', contra: '#33363a', parquet: false, line: '#f2f2f0', mark: '#f2f2f0', numeros: '#f2f2f0', rayaFrontis: '#f2f2f0', chapa: '#d6e4f2', chapaMetal: false, marco: '#2f6ed6', seat: '#b8743c', seat2: '#1d1e21', stone: null },
    arq: 'pabellon', arqX: { techo: 'reticula', derecha: 'claro', claro: '#2f6ed6', alto: '#2f6ed6', sobre: '#2f6ed6', fondo: '#2f6ed6', marcoLado: 'fino', marcoColor: '#f2f2f0' },   // (encima de las rayas, azul; el filo del frontis, blanco)
    sala: {
      // (la grada lateral, grande: quince filas de butacas abajo y, encima, la grada alta de doce filas hasta casi el techo; y
      // el suelo, de placas grandes, oscuro, gastado y con brillo)
      alto: 15, filas: 27, fondo: 0.8, subida: 0.42, filas2: 3, salto: { fila: 15, alto: 1.8, color: '#8f9399' },
      suelo: { placa: 1.5, brillo: true },
      marcador: 'led', ledColor: '#ffb31f', marcadorAncho: 1.9, marcadorY: 5.8, rayas: { FALTA: 'MOTZ', PASA: 'LUZE' },
      // (por la foto del Diario Vasco que pasó el autor: al fondo no hay rebote hasta el techo, sino uno azul más bajo, con la
      // cristalera y la salida, y encima la grada del fondo, de frente blanco y butacas rojas, hasta el techo)
      rebote: { alto: 5.4, color: '#2f6ed6', puertas: true },
      gradaFondo: { desde: 5.4, filas: 13, fondo: 0.85, subida: 0.62, color: '#b8342c', frente: '#f2f2f0', pared: '#2f6ed6' },
      banda: { desde: 10, alto: 0.1, color: '#2f6ed6', arriba: '#2f6ed6', rayas: [] },
      rotulos: [
        { en: 'izq', z: 20, y: 6.3, al: 'left', color: '#f2f2f0', escudo: { alto: 1.5, lado: 'izq', color: '#f2f2f0', trazo: '#f2f2f0', interior: '#46494d', barco: true },
          lineas: [{ t: 'DONOSTIA', alto: 0.42 }, { t: 'SAN SEBASTIÁN', alto: 0.42 }, { t: 'Donostia Kirola', alto: 0.28, peso: '700' }] },
        { en: 'frontis', x: 2.6, y: 0.45, color: '#1d5bb5', gastado: false, lineas: [{ t: 'www.donostiakirola.eus', alto: 0.2, peso: '700' }] },
      ],
    },
    fuentes: ['https://es.wikipedia.org/wiki/Front%C3%B3n_Atano_III', 'las tres fotos de dentro del autor (28 nov 2026)'],
  },
  {
    // (por las fotos de Turismo Vasco y del Gobierno Vasco, 28 nov 2026: el frontis y la pared izquierda casi negros, con el
    // escudo de Bizkaia; encima, la banda roja con «Bizkaia» y, hasta el techo, el hormigón visto; la cancha oscura y la
    // contracancha ancha de tarima clara; la grada lateral con los palcos encima; el rebote de cristal con el público sentado
    // detrás, a ras de suelo; el marcador pequeño en el hormigón, a la derecha del frontis, y la cortina roja junto a él)
    id: 'bizkaia', nombre: 'Frontón Bizkaia', lugar: 'Bilbao (Miribilla)', territorio: 'bizkaia', tipo: 'izquierda', cubierto: true, anio: 2011, aforo: 3000,
    medidas: 'Corto, 38 m', historia: 'El más grande de Euskadi: 3.000 localidades, siete palcos y el rebote de cristal. La casa de la Aste Nagusia.',
    escalon: 'mitico', cancha: 'fr-bizkaia',
    look: { frontis: '#1d2332', wall: '#1d2332', floor: '#232831', contra: '#d2a774', parquet: '#d2a774', line: '#f2f2f0', mark: '#f2f2f0', numeros: '#f2f2f0', rayaFrontis: '#f2f2f0', chapa: '#2a3550', chapaMetal: false, marco: '#a3242c', seat: '#2b2e36', seat2: '#3a3e48', stone: null },
    arq: 'pabellon', arqX: { techo: 'reticula', derecha: 'hormigon', claro: '#b9b5ad', alto: '#b9b5ad', sobre: '#b9b5ad', fondo: '#b9b5ad' },
    sala: {
      alto: 19, contra: 5.2, filas: 22, fondo: 0.8, subida: 0.45, salto: { fila: 15, alto: 2.6, color: '#2b2e36', barandilla: '#c9ced3' },
      marcador: 'led', ledColor: '#ffb31f', marcadorAncho: 1.7, marcadorY: 7,
      banda: { desde: 10, alto: 2.4, color: '#a3242c', arriba: '#b9b5ad', rayas: [{ y: 0, h: 0.1, c: '#f2f2f0' }], texto: 'Bizkaia', textoColor: '#ffffff', textoEstilo: '700', textoAlto: 0.9 },
      cortina: { color: '#a3242c', desde: 2.2, ancho: 1.2 },
      rebote: { alto: 8.5, cristal: true },
      gradaFondo: { desde: 0.6, filas: 13, fondo: 0.85, subida: 0.62, color: '#2b2e36', frente: '#2b2e36', pared: '#b9b5ad', sinRed: true },
      rotulos: [{ en: 'izq', z: 18, y: 6.4, color: '#f2f2f0', escudo: { alto: 1.5, color: '#c9a640', trazo: '#8a6a20' }, lineas: [{ t: 'Bizkaia', alto: 0.42, fuente: 'serif', peso: '700' }] }],
    },
    fuentes: ['https://es.wikipedia.org/wiki/Front%C3%B3n_Vizcaya', 'https://turismovasco.com/bizkaia/que-ver-bizkaia/fronton-bizkaia/', 'https://turismo.euskadi.eus/es/instalaciones-deportivas/fronton-bizkaia/webtur00-content/es/'],
  },
  {
    // (por la foto de Turismo Euskadi: el frontis verde con la banda azul arriba y a su derecha, con el nombre; la cancha
    // oscura y la contracancha azul; la grada de butacas verdes con su galería encima, de pilares verdeazulados)
    id: 'beotibar', nombre: 'Frontón Beotibar', lugar: 'Tolosa', territorio: 'gipuzkoa', tipo: 'izquierda', cubierto: true, anio: 1890, aforo: 1220,
    medidas: 'Corto, 32 m', historia: 'En Tolosa, donde se jugaron las finales del Manomanista de 1958 y 1962. Casa de las escuelas de pelota del pueblo.',
    escalon: 'clasico', cancha: 'fr-beotibar',
    look: { frontis: '#2f7d58', wall: '#2f7d58', floor: '#2e3134', contra: '#2f7fd8', parquet: false, line: '#f2f2f0', mark: '#f2f2f0', numeros: '#f2f2f0', rayaFrontis: '#f2f2f0', chapa: '#2a2c30', chapaMetal: false, marco: '#2f6fd0', seat: '#2f9a4a', seat2: '#2a8a44', stone: null },
    arq: 'pabellon', arqX: { techo: 'blanco', derecha: 'claro', claro: '#e9ece8', alto: '#2f6fd0', sobre: '#2f6fd0', fondo: '#e9ece8', marcoLado: true },
    sala: {
      alto: 13, filas: 14, fondo: 0.8, subida: 0.42, salto: { fila: 9, alto: 2.2, color: '#2f9a4a', barandilla: '#3c8a8a' },
      marcador: 'led', marcadorAncho: 1.6, marcadorY: 6.2,
      banda: { desde: 10, alto: 1.6, color: '#2f6fd0', arriba: '#2f6fd0', rayas: [], texto: 'BEOTIBAR', textoColor: '#ffffff', textoEstilo: '800', textoAlto: 0.55 },
    },
    fuentes: ['https://es.wikipedia.org/wiki/Front%C3%B3n_Beotibar', 'https://turismo.euskadi.eus/es/instalaciones-deportivas/fronton-beotibar-pilotalekua/webtur00-content/es/'],
  },
  {
    // (por la foto de Turismo Euskadi: el frontis verde enmarcado de azul, la cancha oscura y brillante con la franja azul de
    // la contracancha, y la grada de butacas rojas con la galería de los palcos encima, entre paredes blancas)
    id: 'deportivo', nombre: 'Frontón del Club Deportivo', lugar: 'Bilbao', territorio: 'bizkaia', tipo: 'izquierda', cubierto: true, anio: 1931, aforo: 1500,
    medidas: 'Corto (antes 52 m)', historia: 'El frontón industrial de Bilbao, el clásico de la pala, dentro del Club Deportivo.',
    escalon: 'clasico', cancha: 'fr-deportivo',
    look: { frontis: '#33884f', wall: '#33884f', floor: '#3a3d40', contra: '#2a62c0', parquet: false, line: '#f2f2f0', mark: '#f2f2f0', numeros: '#f2f2f0', rayaFrontis: '#f2f2f0', chapa: '#2a2c30', chapaMetal: false, marco: '#2a62c0', seat: '#c0352d', seat2: '#a82b24', stone: null },
    arq: 'pabellon', arqX: { techo: 'blanco', derecha: 'claro', claro: '#eef0ee', alto: '#2a62c0', sobre: '#2a62c0', fondo: '#eef0ee', marcoLado: true },
    sala: {
      alto: 14, filas: 16, fondo: 0.8, subida: 0.42, salto: { fila: 11, alto: 2.4, color: '#c0352d' }, suelo: { brillo: true },
      banda: { desde: 10, alto: 0.1, color: '#2a62c0', arriba: '#2a62c0', rayas: [] },
    },
    fuentes: ['https://en.wikipedia.org/wiki/Deportivo_fronton', 'https://turismo.euskadi.eus/es/instalaciones-deportivas/fronton-del-club-deportivo-de-bilbao/webtur00-content/es/'],
  },
  {
    // (por la foto de Turismo Euskadi: el frontis y la pared izquierda de sillería negra, con el escudo del roble y «Bakearen
    // hiria» en blanco; arriba, los ventanales; la contracancha de tarima y la grada de butacas rojas. Es de cesta punta y
    // mide 54 m: aquí, en la cancha de mano del juego)
    id: 'gernika', nombre: 'Frontón Jai Alai', lugar: 'Gernika-Lumo', territorio: 'bizkaia', tipo: 'izquierda', cubierto: true, anio: 1963, aforo: 1500,
    medidas: 'Largo, 54 m (cesta punta)', historia: 'De Secundino Zuazo: el frontón más grande de Europa cuando se hizo, uno de los tres grandes de la cesta punta.',
    escalon: 'clasico', cancha: 'fr-gernika',
    look: { stone: '#2e3033', wall: '#2e3033', floor: '#6f7276', contra: '#cfa77a', parquet: '#cfa77a', line: '#f2f2f0', mark: '#f2f2f0', numeros: '#f2f2f0', rayaFrontis: '#f2f2f0', chapa: '#2a2c30', chapaMetal: false, marco: '#2e3033', seat: '#c0352d', seat2: '#a82b24' },
    arq: 'pabellon', arqX: { techo: 'claraboyas', ventanas: 'franja', alto: '#2e3033', sobre: '#2e3033', derecha: 'claro', claro: '#e4e4e0', fondo: '#2e3033' },
    sala: {
      alto: 16, filas: 14, fondo: 0.8, subida: 0.42,
      rotulos: [{ en: 'izq', z: 16, y: 6.5, color: '#f2f2f0', escudo: { alto: 1.2, color: '#3f8a3a', trazo: '#2a5a26' }, lineas: [{ t: 'Bakearen hiria', alto: 0.5, fuente: 'serif', peso: 'italic 600' }] }],
    },
    fuentes: ['https://turismo.euskadi.eus/es/instalaciones-deportivas/fronton-gernika-jai-alai/webtur00-content/es/'],
  },
  {
    // (por las tres fotos que pasó el autor el 28 nov 2026 y su ficha de Wikipedia: la pared izquierda lisa y clara, el frontis
    // gris, la grada en media elipse de cuatro plantas con columnas de hierro rojizas y barandillas blancas de forja, techos de
    // madera y la fachada de ladrillo rojo y estuco blanco junto al frontis; al aire libre. court.js betiJai)
    id: 'beti-jai', nombre: 'Frontón Beti Jai', lugar: 'Madrid', territorio: 'madrid', tipo: 'izquierda', cubierto: false, anio: 1894, aforo: 4000,
    medidas: 'Largo, al aire libre', historia: 'De Joaquín Rucoba, el de la plaza de toros de la Malagueta. Cerró en 1919, fue taller de Citroën y es Bien de Interés Cultural desde 2011.',
    escalon: 'leyenda', cancha: 'fr-beti-jai',
    look: { frontis: '#9c9d98', wall: '#c9ccca', floor: '#8a867f', contra: '#958f86', line: '#f6f3ec', mark: '#c8322c', chapa: '#6f706c', chapaMetal: false, marco: '#6f706c', cap: '#efe9dc', stone: null, roof: null, red: false },
    // (contracancha ancha, de 20 m con la cancha; marcador de tablilla, negro con letra blanca; alrededor, las casas de Chamberí)
    sala: { tipo: 'betijai', marcador: 'tabla' },
    fuentes: ['https://es.wikipedia.org/wiki/Front%C3%B3n_Beti_Jai'],
  },
  ...(PILOTA ? [{
    // (29 dic 2026: la Feria de San Mateo se anunciaba en él y se jugaba en otro, porque no estaba. Por la foto de Pablovp de Commons: el frontis y la pared izquierda de un verde
    // botella; la banda azul de encima, y la de abajo del frontis, con sus filetes amarillos; amarillas también las rayas y los postes, con el número en su aro; la cancha gris
    // oscura y pulida; la bóveda de chapa con sus arcos de acero y los focos en dos filas; y a la derecha, la grada de hormigón con las butacas azul marino)
    id: 'adarraga', nombre: 'Frontón Adarraga', lugar: 'Logroño', territorio: 'larioja', tipo: 'izquierda', cubierto: true, anio: 1964, aforo: 1900,
    medidas: 'Corto, 35,68 × 11 m', historia: 'Se inauguró el 19 de septiembre de 1964, en las fiestas de San Mateo. Lleva el nombre del pelotari Javier Adarraga.',
    escalon: 'mitico', cancha: 'fr-adarraga',
    look: { juntas: false, frontis: '#1f6b4e', wall: '#217052', floor: '#424446', contra: '#6b6d6f', line: '#f0c419', mark: '#f0c419', numeros: '#f0c419', rayaIzq: '#f0c419', rayaFrontis: '#f0c419', chapa: '#1d4fb0', chapaMetal: false, marco: '#1f55c0', marcoIzq: '#1f55c0',
      seat: '#26406e', seat2: '#1f3660', stone: null, brillo: true, marcas: 0.8, marcasClaras: true, numStyle: 'propio', poste: { alto: 1.4, saque: 1.4, ancho: 0.09, remate: 'aro', r: 0.17, trazo: 0.03, hueco: 0, num: 0.2, letra: 'palo' } },
    arq: 'pabellon', arqX: { techo: 'arco', boveda: 'metal', cercha: '#9aa0a5', derecha: 'bloques', claro: '#c9c7c1', fondo: '#c9c7c1', alto: '#1f55c0', sobre: '#c9c7c1' },
    sala: {
      alto: 12.6, filas: 14, fondo: 0.82, subida: 0.45, marcador: 'led', luz: 0.12,
      banda: { desde: 10, alto: 1.5, color: '#1f55c0', arriba: '#c9c7c1', rayas: [{ y: 0, h: 0.1, c: '#f0c419' }] },
    },
    fuentes: ['https://es.wikipedia.org/wiki/Front%C3%B3n_Adarraga', 'https://commons.wikimedia.org/wiki/File:Fronton_Adarraga.JPG'],
  }] : []),
];
// (EN HERRI PILOTA, CORREGIDOS UNO POR UNO CON SUS FOTOS POR DENTRO —28 dic 2026—: data/frontonReal.js. Por partes: solo cambia lo que dice)
if (PILOTA) for (const m of MITICOS) { const R = MITICOS_REALES[m.id]; if (R) for (const k of ['look', 'arqX', 'sala']) m[k] = { ...m[k], ...R[k] }; }
export const miticoDe = (id) => MITICOS.find(m => m.id === id) || null;
