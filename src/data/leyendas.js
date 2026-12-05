// LAS LEYENDAS DE LA PELOTA: pelotaris de verdad, los más grandes de la mano profesional (el autor, 5 dic 2026: «las
// leyendas de los pelotaris de Retegui, Olaizola, Juan Martínez de Irujo, Barriola. Revisa cuáles son los pelotaris más
// míticos y leyendas para añadirlos al juego y que se puedan conseguir eso, o por sorteo, o que te toque, o que lo puedas
// comprar, como hacen en el FIFA»). Se consiguen en los sobres de leyenda, en el sorteo del día, cambiando cromos o
// comprándolas con txanponak (game/leyendas.js). No llevan su cara: juegan con el cuerpo de un pelotari de la plantilla
// (base, ui/pelotariFig.js), como las estrellas.
// Solo datos: se llevan tal cual a otro motor (PORTAR.md).
//  · name: su nombre de pelotari, el de los carteles («Retegi II»); nombre: el suyo de verdad
//  · palmares: solo lo comprobado (fuentes, abajo); corona: tiene la Triple Corona (txapela en Manomanista, Parejas y
//    Cuatro y Medio). era: cuándo jugó
//  · stats (de 1 a 5) y bonus (lo que suma a su media en la carta): del juego, como los de data/estrellas.js. Los iconos,
//    de 97 a 99 de media; las leyendas, de 92 a 94
//  · golpe: su golpe preferido en el juego (game/estrellas.js, statsEstrella)
//  · rareza: 'icono' (las cuatro más grandes) o 'leyenda'
// Fuentes (consultadas el 5 dic 2026): Wikipedia (Campeonato Manomanista, Juan Martínez de Irujo, Rubén Beloki, zaguero, Augusto
// Ibáñez Sacristán «Titín III»); Wikimedia Commons (Atano III, de Azkoitia); Noticias de Navarra (Retegi II y el club de la Triple Corona, 31 mar 2026; Mikel
// Urrutikoetxea, 18 sep 2025; la Triple Corona de Barriola); Deia (las txapelas de Olaizola II, 21 nov 2022); Argia y Ahotsak (Abel Barriola: 19 años de profesional).
export const LEYENDAS = [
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
    corona: true, palmares: [{ n: 4, t: 'Manomanista', d: '2005, 2007, 2012 y 2013' }, { n: 14, t: 'Txapelas' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 5 }, bonus: 8, golpe: 'dosparedes' },
  { id: 'titin', name: 'Titín III', nombre: 'Augusto Ibáñez', town: 'Tricio', puesto: 'Delantero', era: '1991 – 2016', rareza: 'leyenda', base: 'Aitor',
    palmares: [{ n: 3, t: 'Parejas', d: '1994, 2000 y 2004' }, { n: 1, t: 'Cuatro y Medio', d: '2007' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 4 }, bonus: 9, golpe: 'dejada' },
  { id: 'beloki', name: 'Beloki', nombre: 'Rubén Beloki', town: 'Burlada', puesto: 'Zaguero', era: '1993 – 2010', rareza: 'leyenda', base: 'Asier',
    palmares: [{ n: 4, t: 'Manomanista', d: 'la primera, en 1995, con 20 años' }, { n: 2, t: 'Parejas', d: '1996 y 2003' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 5 }, bonus: 4, golpe: 'saque' },
  { id: 'barriola', name: 'Barriola', nombre: 'Abel Barriola', town: 'Leitza', puesto: 'Zaguero', era: '1998 – 2017', rareza: 'leyenda', base: 'Mikel',
    corona: true, palmares: [{ n: 19, t: 'Temporadas', d: 'de profesional, de zaguero' }],
    stats: { fuerza: 5, agilidad: 4, velocidad: 4 }, bonus: 8, golpe: 'rebote' },
  { id: 'urrutikoetxea', name: 'Urrutikoetxea', nombre: 'Mikel Urrutikoetxea', town: 'Zaratamo', puesto: 'Delantero', era: '2009 – 2025', rareza: 'leyenda', base: 'Unai',
    corona: true, palmares: [{ n: 1, t: 'Manomanista', d: '2015' }],
    stats: { fuerza: 4, agilidad: 5, velocidad: 4 }, bonus: 6, golpe: 'aguante' },
];
/** La leyenda de un nombre («Retegi II», «Irujo», o el de la carta con su pareja «Irujo · Barriola»), o null */
export const leyendaDe = (name) => { const n = String(name || '').split(/[,·(]/)[0].trim().toLowerCase(); return n ? LEYENDAS.find(L => L.name.toLowerCase() === n) || null : null; };
