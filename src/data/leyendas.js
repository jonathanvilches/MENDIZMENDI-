// LAS LEYENDAS DE LA PELOTA: pelotaris de verdad, los más grandes de la mano profesional (el autor, 5 dic 2026: «las
// leyendas de los pelotaris de Retegui, Olaizola, Juan Martínez de Irujo, Barriola. Revisa cuáles son los pelotaris más
// míticos y leyendas para añadirlos al juego y que se puedan conseguir eso, o por sorteo, o que te toque, o que lo puedas
// comprar, como hacen en el FIFA»). Se consiguen en los sobres de leyenda, en el sorteo del día, cambiando cromos o
// comprándolas con txanponak (game/leyendas.js). En la carta, las siete primeras llevan su figura dibujada, con su cara
// (src/assets/pelotaris/leyendas, 6 dic 2026; entrega/leyendas/LEEME.md); las demás, la de su pelotari base. En el
// partido, todas juegan con el cuerpo de un pelotari de la plantilla (base, ui/pelotariFig.js), como las estrellas.
// Solo datos: se llevan tal cual a otro motor (PORTAR.md).
//  · name: su nombre de pelotari, el de los carteles («Retegi II»); nombre: el suyo de verdad
//  · palmares: solo lo comprobado (fuentes, abajo); corona: tiene la Triple Corona (txapela en Manomanista, Parejas y
//    Cuatro y Medio). era: cuándo jugó
//  · stats (de 1 a 5) y bonus (lo que suma a su media en la carta): del juego, como los de data/estrellas.js. Los iconos,
//    de 97 a 99 de media; las leyendas, de 92 a 94
//  · golpe: su golpe preferido en el juego (game/estrellas.js, statsEstrella)
//  · rareza: 'icono' (las cuatro más grandes) o 'leyenda'
// (Mikel Urrutikoetxea estuvo en la primera lista; el autor, 5 dic 2026: «Urrutikoetxea no quiero que salga»)
// Las nueve del final (6 dic 2026: Azkarate y Retegi I, iconos; Gallastegui, Eugi, Galarza III, Lajos, Atano X, Arretxe y
// Nagore, leyendas), de Wikipedia en castellano: sus artículos y los de los campeonatos Manomanista, del Cuatro y Medio
// y de parejas (de ahí también el cuarto Parejas de Titín III y la Triple Corona de Barriola). De Galarza III, su artículo
// cuenta una Manomanista y su tabla, dos (1991 y 1992), como la lista del campeonato; de Retegi I, el pueblo es Erasun en
// el texto (Igoa en la ficha). No llevan cara todavía: su pelotari base.
// Bengoetxea VI (6 dic 2026): Manomanista 2008 y 2017, Parejas 2015 con Untoria y Cuatro y Medio 2016, de Leitza, profesional
// de 2002 a 2022 (Deia, 7 dic 2021 y 26 feb 2022; Noticias de Navarra, 21 feb 2022; Wikipedia en inglés, «Oinatz
// Bengoetxea»). Una crónica de 2021 le daba tres Cuatro y Medio: las demás, uno (2016), y se queda ese.
// Fuentes (consultadas el 5 dic 2026): Wikipedia (Campeonato Manomanista, Juan Martínez de Irujo, Rubén Beloki, zaguero, Augusto
// Ibáñez Sacristán «Titín III»); Wikimedia Commons (Atano III, de Azkoitia); Noticias de Navarra (Retegi II y el club de la Triple Corona, 31 mar 2026; la Triple
// Corona de Barriola); Deia (las txapelas de Olaizola II, 21 nov 2022); Argia y Ahotsak (Abel Barriola: 19 años de profesional).
const REALES = [
  { id: 'retegi', name: 'Retegi II', nombre: 'Julián Retegi', town: 'Eratsun', puesto: 'Delantero', era: 'Años 80 y 90', rareza: 'icono', base: 'Jokin',
    corona: true, palmares: [{ n: 11, t: 'Manomanista', d: 'nueve seguidos, el récord' }, { n: 5, t: 'Parejas' }, { n: 19, t: 'Txapelas' }],
    stats: { fuerza: 5, agilidad: 5, velocidad: 5 }, bonus: 8, golpe: 'largo' },
  { id: 'irujo', name: 'Irujo', nombre: 'Juan Martínez de Irujo', town: 'Ibero', puesto: 'Delantero', era: '2004 – 2018', rareza: 'icono', base: 'Ekaitz',
    corona: true, palmares: [{ n: 5, t: 'Manomanista' }, { n: 5, t: 'Parejas' }, { n: 3, t: 'Cuatro y Medio' }],
    stats: { fuerza: 5, agilidad: 5, velocidad: 5 }, bonus: 6, golpe: 'gancho' },
  { id: 'atano', name: 'Atano III', nombre: 'Mariano Juaristi', town: 'Azkoitia', puesto: 'Delantero', era: 'Años 40', rareza: 'icono', base: 'Iñaki',
    palmares: [{ n: 4, t: 'Manomanista', d: '1940, 1942, 1944 y 1946: el primer campeón' }],
    stats: { fuerza: 5, agilidad: 5, velocidad: 4 }, bonus: 8, golpe: 'cortada' },
  { id: 'olaizola', name: 'Olaizola II', nombre: 'Aimar Olaizola', town: 'Goizueta', puesto: 'Delantero', era: '1998 – 2023', rareza: 'icono', base: 'Julen',
    corona: true, palmares: [{ n: 4, t: 'Manomanista', d: '2005, 2007, 2012 y 2013' }, { n: 7, t: 'Cuatro y Medio' }, { n: 3, t: 'Parejas' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 5 }, bonus: 8, golpe: 'dosparedes' },
  { id: 'titin', name: 'Titín III', nombre: 'Augusto Ibáñez', town: 'Tricio', puesto: 'Delantero', era: '1991 – 2016', rareza: 'leyenda', base: 'Aitor',
    palmares: [{ n: 4, t: 'Parejas', d: '1994, 2000, 2004 y 2012' }, { n: 1, t: 'Cuatro y Medio', d: '2007' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 4 }, bonus: 9, golpe: 'dejada' },
  { id: 'beloki', name: 'Beloki', nombre: 'Rubén Beloki', town: 'Burlada', puesto: 'Zaguero', era: '1993 – 2010', rareza: 'leyenda', base: 'Asier',
    palmares: [{ n: 4, t: 'Manomanista', d: 'la primera, en 1995, con 20 años' }, { n: 2, t: 'Parejas', d: '1996 y 2003' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 5 }, bonus: 4, golpe: 'saque' },
  { id: 'barriola', name: 'Barriola', nombre: 'Abel Barriola', town: 'Leitza', puesto: 'Zaguero', era: '1998 – 2017', rareza: 'leyenda', base: 'Mikel',
    corona: true, palmares: [{ n: 1, t: 'Manomanista', d: '2002, siendo zaguero' }, { n: 1, t: 'Cuatro y Medio', d: '2001' }, { n: 1, t: 'Parejas', d: '2014, con Irujo' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 4 }, bonus: 8, golpe: 'rebote' },
  // (las nueve del 6 dic 2026, el autor: «busca más pelotaris leyenda e iconos»)
  { id: 'azkarate', name: 'Azkarate', nombre: 'Hilario Azkarate', town: 'Elorrio', puesto: 'Zaguero', era: 'Años 60', rareza: 'icono', base: 'Ander',
    palmares: [{ n: 6, t: 'Manomanista', d: 'el primero con seis txapelas' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 5 }, bonus: 9, golpe: 'largo' },
  { id: 'retegi1', name: 'Retegi I', nombre: 'Juan Ignacio Retegi', town: 'Eratsun', puesto: 'Delantero', era: '1965 – 1985', rareza: 'icono', base: 'Unai',
    palmares: [{ n: 6, t: 'Manomanista', d: '1969, 1970 y de 1972 a 1975' }],
    stats: { fuerza: 5, agilidad: 5, velocidad: 5 }, bonus: 4, golpe: 'gancho' },
  { id: 'gallastegui', name: 'Gallastegui', nombre: 'Miguel Gallastegui', town: 'Eibar', puesto: 'Zaguero', era: '1936 – 1960', rareza: 'leyenda', base: 'Xabier',
    palmares: [{ n: 3, t: 'Manomanista', d: '1948, 1950 y 1951' }],
    stats: { fuerza: 5, agilidad: 5, velocidad: 4 }, bonus: 6, golpe: 'saque' },
  { id: 'eugi', name: 'Eugi', nombre: 'Patxi Eugi', town: 'Aoiz', puesto: 'Delantero', era: '1991 – 2008', rareza: 'leyenda', base: 'Ekaitz',
    palmares: [{ n: 3, t: 'Manomanista', d: '1996, 1999 y 2000' }, { n: 3, t: 'Cuatro y Medio', d: '1992, 1994 y 2000' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 5 }, bonus: 3, golpe: 'cortada' },
  { id: 'galarza', name: 'Galarza III', nombre: 'Ladis Galarza', town: 'Baraibar', puesto: 'Zaguero', era: 'Años 80 y 90', rareza: 'leyenda', base: 'Mikel',
    palmares: [{ n: 2, t: 'Manomanista', d: '1991 y 1992' }, { n: 1, t: 'Cuatro y Medio', d: '1993' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 4 }, bonus: 8, golpe: 'saque' },
  { id: 'lajos', name: 'Lajos', nombre: 'Julián Lajos', town: 'Larraintzar', puesto: 'Zaguero', era: '1966 – 1986', rareza: 'leyenda', base: 'Asier',
    palmares: [{ n: 2, t: 'Manomanista', d: '1971 y 1976' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 4 }, bonus: 5, golpe: 'rebote' },
  { id: 'atano10', name: 'Atano X', nombre: 'Luciano Juaristi', town: 'Azkoitia', puesto: 'Delantero', era: '1956 – 1974', rareza: 'leyenda', base: 'Iñaki',
    palmares: [{ n: 2, t: 'Manomanista', d: '1966 y 1968' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 4 }, bonus: 5, golpe: 'dejada' },
  { id: 'arretxe', name: 'Arretxe', nombre: 'Fernando Arretxe', town: 'Luzaide', puesto: 'Zaguero', era: 'Años 80 y 90', rareza: 'leyenda', base: 'Julen',
    palmares: [{ n: 2, t: 'Manomanista', d: '1994 y 1997' }, { n: 3, t: 'Parejas', d: 'con Retegi II, Vergara II y Titín III' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 5 }, bonus: 3, golpe: 'largo' },
  { id: 'nagore', name: 'Nagore', nombre: 'Jorge Nagore', town: 'Irurtzun', puesto: 'Delantero', era: 'Años 90 y 2000', rareza: 'leyenda', base: 'Aitor',
    palmares: [{ n: 3, t: 'Cuatro y Medio', d: '1995, 1998 y 2003' }, { n: 1, t: 'Parejas', d: '1999' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 5 }, bonus: 3, golpe: 'dosparedes' },
  // (y Bengoetxea VI, el 6 dic 2026, cuando el autor pasó su foto: de la Triple Corona)
  { id: 'bengoetxea', name: 'Bengoetxea VI', nombre: 'Oinatz Bengoetxea', town: 'Leitza', puesto: 'Delantero', era: '2002 – 2022', rareza: 'leyenda', base: 'Iñigo',
    corona: true, palmares: [{ n: 2, t: 'Manomanista', d: '2008 y 2017' }, { n: 1, t: 'Parejas', d: '2015, con Untoria' }, { n: 1, t: 'Cuatro y Medio', d: '2016' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 5 }, bonus: 4, golpe: 'dejada' },
];
// LA VERSIÓN DE LAS TIENDAS (App Store y Google Play; tiendas/LEEME.md): las leyendas, inventadas. El autor, 21 dic 2026,
// para subir el juego a las tiendas: leyendas «inventadas», nombres y caras. Usar el nombre, la cara o el palmarés de un
// pelotari de verdad en una app que se vende necesita su permiso (derecho a la propia imagen), así que allí van estas: los
// mismos puestos, épocas parecidas, el mismo pelotari base, las mismas cualidades y el mismo golpe que la real de su fila,
// para que el juego quede igual; los nombres, los pueblos y los palmarés, inventados. Sin figura propia: su id no es el de
// ninguna figura de src/assets/pelotaris/leyendas, así que la carta lleva la de su pelotari base (ui/pelotariFig.js).
// La web (__TIENDA__ falso) sigue con las de verdad.
const INVENTADAS = [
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
export const LEYENDAS = typeof __TIENDA__ !== 'undefined' && __TIENDA__ ? INVENTADAS : REALES;
/** La leyenda de un nombre («Retegi II», «Irujo», o el de la carta con su pareja «Irujo · Barriola»), o null */
export const leyendaDe = (name) => { const n = String(name || '').split(/[,·(]/)[0].trim().toLowerCase(); return n ? LEYENDAS.find(L => L.name.toLowerCase() === n) || null : null; };
