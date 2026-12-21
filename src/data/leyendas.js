// LAS LEYENDAS DE LA PELOTA, como en los juegos de fútbol (el autor, 5 dic 2026: «que se puedan conseguir eso, o por sorteo,
// o que te toque, o que lo puedas comprar, como hacen en el FIFA»). Se consiguen en los sobres de leyenda, en el sorteo del
// día, cambiando cromos o comprándolas con txanponak (game/leyendas.js). En el partido juegan con el cuerpo de un pelotari de
// la plantilla (base, ui/pelotariFig.js), como las estrellas, y la carta lleva la figura de ese pelotari.
// INVENTADAS, en la web y en la app de las tiendas por igual (el autor, 21 dic 2026: «Tiene que ser todo igual en todas las
// versiones»; para las tiendas había elegido leyendas «inventadas»). Del 5 al 21 dic eran diecisiete pelotaris de verdad;
// usar el nombre, la cara o el palmarés de uno en un juego que se vende necesita su permiso (derecho a la propia imagen).
// Cada inventada ocupa la fila de una de aquellas, con el mismo puesto, época parecida, el mismo pelotari base, las mismas
// cualidades y el mismo golpe, para que el juego quede igual; los nombres, los pueblos y los palmarés, inventados. Las
// figuras con cara de las de verdad (src/assets/pelotaris/leyendas) ya no se cargan.
// Solo datos: se llevan tal cual a otro motor (PORTAR.md).
//  · name: su nombre de pelotari, el de los carteles; nombre: el suyo
//  · palmares: corona: tiene la Triple Corona (txapela en Manomanista, Parejas y Cuatro y Medio). era: cuándo jugó
//  · stats (de 1 a 5) y bonus (lo que suma a su media en la carta): del juego, como los de data/estrellas.js. Los iconos,
//    de 97 a 99 de media; las leyendas, de 92 a 94
//  · golpe: su golpe preferido en el juego (game/estrellas.js, statsEstrella)
//  · rareza: 'icono' o 'leyenda'
// Si se añade una, al final, con un id que no sea el de ninguna de antes (ANTES, abajo): tools/tienda-fija.mjs lo vigila.
export const LEYENDAS = [
  { id: 'iraizoz', name: 'Iraizoz II', nombre: 'Joxe Iraizoz', town: 'Lesaka', puesto: 'Delantero', era: 'Años 80 y 90', rareza: 'icono', base: 'Jokin',
    corona: true, palmares: [{ n: 8, t: 'Manomanista', d: 'cinco seguidos' }, { n: 4, t: 'Parejas' }, { n: 14, t: 'Txapelas' }],
    stats: { fuerza: 5, agilidad: 5, velocidad: 5 }, bonus: 8, golpe: 'largo' },
  { id: 'zalakain', name: 'Zalakain', nombre: 'Unai Zalakain', town: 'Uharte Arakil', puesto: 'Delantero', era: '2005 – 2019', rareza: 'icono', base: 'Ekaitz',
    corona: true, palmares: [{ n: 4, t: 'Manomanista' }, { n: 3, t: 'Parejas' }, { n: 2, t: 'Cuatro y Medio' }],
    stats: { fuerza: 5, agilidad: 5, velocidad: 5 }, bonus: 6, golpe: 'gancho' },
  { id: 'lizartza', name: 'Lizartza III', nombre: 'Joakin Lizartza', town: 'Zestoa', puesto: 'Delantero', era: 'Años 40', rareza: 'icono', base: 'Iñaki',
    palmares: [{ n: 3, t: 'Manomanista', d: 'de los primeros campeones' }],
    stats: { fuerza: 5, agilidad: 5, velocidad: 4 }, bonus: 8, golpe: 'cortada' },
  { id: 'mendiburu', name: 'Mendiburu II', nombre: 'Aitor Mendiburu', town: 'Arantza', puesto: 'Delantero', era: '1999 – 2022', rareza: 'icono', base: 'Julen',
    corona: true, palmares: [{ n: 3, t: 'Manomanista' }, { n: 5, t: 'Cuatro y Medio' }, { n: 2, t: 'Parejas' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 5 }, bonus: 8, golpe: 'dosparedes' },
  { id: 'ollokiegi', name: 'Ollokiegi', nombre: 'Iñigo Ollokiegi', town: 'Viana', puesto: 'Delantero', era: '1992 – 2015', rareza: 'leyenda', base: 'Aitor',
    palmares: [{ n: 3, t: 'Parejas' }, { n: 1, t: 'Cuatro y Medio' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 4 }, bonus: 9, golpe: 'dejada' },
  { id: 'azpiroz', name: 'Azpiroz', nombre: 'Xabier Azpiroz', town: 'Zizur', puesto: 'Zaguero', era: '1994 – 2011', rareza: 'leyenda', base: 'Asier',
    palmares: [{ n: 3, t: 'Manomanista', d: 'la primera, con 21 años' }, { n: 2, t: 'Parejas' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 5 }, bonus: 4, golpe: 'saque' },
  { id: 'urkiola', name: 'Urkiola', nombre: 'Peio Urkiola', town: 'Areso', puesto: 'Zaguero', era: '1997 – 2016', rareza: 'leyenda', base: 'Mikel',
    corona: true, palmares: [{ n: 1, t: 'Manomanista', d: 'siendo zaguero' }, { n: 1, t: 'Cuatro y Medio' }, { n: 2, t: 'Parejas' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 4 }, bonus: 8, golpe: 'rebote' },
  { id: 'basaburu', name: 'Basaburu', nombre: 'Inazio Basaburu', town: 'Durango', puesto: 'Zaguero', era: 'Años 60', rareza: 'icono', base: 'Ander',
    palmares: [{ n: 5, t: 'Manomanista' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 5 }, bonus: 9, golpe: 'largo' },
  { id: 'iraizoz1', name: 'Iraizoz I', nombre: 'Martin Iraizoz', town: 'Lesaka', puesto: 'Delantero', era: '1966 – 1984', rareza: 'icono', base: 'Unai',
    palmares: [{ n: 5, t: 'Manomanista' }],
    stats: { fuerza: 5, agilidad: 5, velocidad: 5 }, bonus: 4, golpe: 'gancho' },
  { id: 'arrizabal', name: 'Arrizabal', nombre: 'Benito Arrizabal', town: 'Soraluze', puesto: 'Zaguero', era: '1938 – 1959', rareza: 'leyenda', base: 'Xabier',
    palmares: [{ n: 3, t: 'Manomanista' }],
    stats: { fuerza: 5, agilidad: 5, velocidad: 4 }, bonus: 6, golpe: 'saque' },
  { id: 'ezpeleta', name: 'Ezpeleta', nombre: 'Koldo Ezpeleta', town: 'Lumbier', puesto: 'Delantero', era: '1990 – 2007', rareza: 'leyenda', base: 'Ekaitz',
    palmares: [{ n: 2, t: 'Manomanista' }, { n: 2, t: 'Cuatro y Medio' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 5 }, bonus: 3, golpe: 'cortada' },
  { id: 'oiartzabal', name: 'Oiartzabal III', nombre: 'Julen Oiartzabal', town: 'Agurain', puesto: 'Zaguero', era: 'Años 80 y 90', rareza: 'leyenda', base: 'Mikel',
    palmares: [{ n: 2, t: 'Manomanista' }, { n: 1, t: 'Cuatro y Medio' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 4 }, bonus: 8, golpe: 'saque' },
  { id: 'larrabide', name: 'Larrabide', nombre: 'Ramon Larrabide', town: 'Lekunberri', puesto: 'Zaguero', era: '1967 – 1985', rareza: 'leyenda', base: 'Asier',
    palmares: [{ n: 2, t: 'Manomanista' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 4 }, bonus: 5, golpe: 'rebote' },
  { id: 'lizartza7', name: 'Lizartza VII', nombre: 'Anjel Lizartza', town: 'Zestoa', puesto: 'Delantero', era: '1957 – 1973', rareza: 'leyenda', base: 'Iñaki',
    palmares: [{ n: 2, t: 'Manomanista' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 4 }, bonus: 5, golpe: 'dejada' },
  { id: 'irigoien', name: 'Irigoien', nombre: 'Bixente Irigoien', town: 'Erratzu', puesto: 'Zaguero', era: 'Años 80 y 90', rareza: 'leyenda', base: 'Julen',
    palmares: [{ n: 2, t: 'Manomanista' }, { n: 2, t: 'Parejas' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 5 }, bonus: 3, golpe: 'largo' },
  { id: 'aldabe', name: 'Aldabe', nombre: 'Iker Aldabe', town: 'Huarte', puesto: 'Delantero', era: 'Años 90 y 2000', rareza: 'leyenda', base: 'Aitor',
    palmares: [{ n: 2, t: 'Cuatro y Medio' }, { n: 1, t: 'Parejas' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 5 }, bonus: 3, golpe: 'dosparedes' },
  { id: 'sarasola', name: 'Sarasola VI', nombre: 'Eneko Sarasola', town: 'Goizueta', puesto: 'Delantero', era: '2003 – 2021', rareza: 'leyenda', base: 'Iñigo',
    corona: true, palmares: [{ n: 2, t: 'Manomanista' }, { n: 1, t: 'Parejas' }, { n: 1, t: 'Cuatro y Medio' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 5 }, bonus: 4, golpe: 'dejada' },
];
// (las de verdad de antes, en la misma fila que la inventada que las sustituye: solo para pasar a la nueva lo que cada
// jugador tenía guardado —las leyendas conseguidas y el pelotari elegido—; no se enseñan en ningún sitio)
const VIEJAS = [['retegi', 'Retegi II'], ['irujo', 'Irujo'], ['atano', 'Atano III'], ['olaizola', 'Olaizola II'], ['titin', 'Titín III'],
  ['beloki', 'Beloki'], ['barriola', 'Barriola'], ['azkarate', 'Azkarate'], ['retegi1', 'Retegi I'], ['gallastegui', 'Gallastegui'],
  ['eugi', 'Eugi'], ['galarza', 'Galarza III'], ['lajos', 'Lajos'], ['atano10', 'Atano X'], ['arretxe', 'Arretxe'], ['nagore', 'Nagore'],
  ['bengoetxea', 'Bengoetxea VI']];
/** De la de antes a la de ahora: por id y por nombre (en minúsculas) */
export const ANTES = Object.fromEntries(VIEJAS.flatMap(([id, name], i) => [[id, LEYENDAS[i].id], [name.toLowerCase(), LEYENDAS[i].name]]));
export const NOMBRES_ANTES = VIEJAS.map(([, name]) => name);
/** La leyenda de un nombre («Iraizoz II», o el de la carta con su pareja «Zalakain · Urkiola»), o null; también por el nombre de
 * la de verdad que había antes en su fila, para lo que estuviera guardado */
export const leyendaDe = (name) => { const n = String(name || '').split(/[,·(]/)[0].trim().toLowerCase(); if (!n) return null; const m = ANTES[n]?.toLowerCase() || n; return LEYENDAS.find(L => L.name.toLowerCase() === m) || null; };
