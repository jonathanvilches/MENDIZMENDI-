// EL FRONTÓN DE TU PUEBLO (29 dic 2026; el autor: «si tú eres de X pueblo y en tu pueblo hay un frontón muy pequeñito… que conforme vayamos ganando torneos podamos dar dinero al
// pueblo e ir mejorando poco a poco el frontón»; y luego: «el color de las paredes, diferentes verdes, el color del colchón de abajo, el de arriba, las butacas, cuántas gradas, el tipo de
// foco, el tipo de luz, los vestuarios, la calefacción, el suelo, la pintura, la contracancha de madera» y «el tamaño del frontón: más grande, más pequeño, más largo, menos largo»).
//
// Las partes, sus niveles y lo que cuesta cada uno, en txanponak (los que ya se ganan jugando). El nivel 0 es como lo encuentras: el frontón viejo del pueblo. Lo comprado es tuyo para
// siempre, y se puede volver a poner cualquiera de los anteriores. pide: lo que va antes en una obra de verdad. color: su paleta, desde el nivel que diga (cambiar de color no cuesta).
// Las medidas y los materiales, de la norma oficial (NIDE 2024 del Consejo Superior de Deportes y memorias F30, F36 y F54 de la federación internacional): la cancha, de 10 m de ancho y 30 o
// 36 de largo; la chapa de abajo, a 1 m; el colchón, 5 cm de espuma con lona; la pintura, dura y casi mate; el suelo, solera de hormigón con resina; la contracancha, igual que la cancha al
// aire libre y de madera solo bajo techo; la luz, 200 lux para entrenar, 500 en un nacional y 1.400 para la tele. Los 40 m, el más largo de los cortos (CSIC, Informes de la Construcción).
const N = (es, eu, precio, mas) => ({ es, eu, ...(precio ? { precio } : {}), ...(mas || {}) });
export const PARTES = [
  // ---- la cancha
  { id: 'medida', grupo: 'cancha', es: 'Largo', eu: 'Luzera', niveles: [N('30 metros', '30 metro', 0, { metros: 30 }), N('36 metros, el de los campeonatos', '36 metro, txapelketetakoa', 240, { metros: 36 }), N('40 metros', '40 metro', 380, { metros: 40 })] },
  { id: 'pared', grupo: 'cancha', es: 'Paredes', eu: 'Hormak', color: ['pared', 2], niveles: [N('Cemento viejo', 'Zementu zaharra'), N('Raseadas de nuevo', 'Berriz luzituak', 60), N('Pintadas', 'Margotuak', 140), N('Pintura de frontón, dura y sin brillos', 'Pilotaleku-pintura, gogorra eta distirarik gabe', 260)] },
  { id: 'abajo', grupo: 'cancha', es: 'Chapa de abajo', eu: 'Beheko txapa', color: ['abajo', 1], niveles: [N('Una raya pintada', 'Marra margotua'), N('De metal, que suena', 'Metalezkoa, hotsa ateratzen duena', 80), N('Colchón de espuma y lona', 'Aparrezko koltxoia, olanarekin', 160)] },
  { id: 'arriba', grupo: 'cancha', es: 'Chapa de arriba', eu: 'Goiko txapa', color: ['arriba', 1], niveles: [N('Sin chapa', 'Txaparik gabe'), N('De metal', 'Metalezkoa', 70), N('Colchón de arriba', 'Goiko koltxoia', 150)] },
  { id: 'numeros', grupo: 'cancha', es: 'Numeración', eu: 'Zenbakiak', color: ['numeros', 1], niveles: [N('Las rayas, medio borradas', 'Marrak, erdi ezabatuta'), N('Números a brocha', 'Zenbakiak brotxaz', 40), N('Números con sus postes', 'Zenbakiak beren zutoinekin', 110)] },
  { id: 'suelo', grupo: 'cancha', es: 'Suelo', eu: 'Lurra', color: ['suelo', 3], niveles: [N('Cemento agrietado', 'Zementu pitzatua'), N('Hormigón fratasado', 'Hormigoi arraspatua', 90), N('Hormigón pulido', 'Hormigoi leundua', 200), N('Resina, liso del todo', 'Erretxina, erabat leuna', 340, { pide: { techo: 1 } })] },
  { id: 'contra', grupo: 'cancha', es: 'Contracancha', eu: 'Kontrakantxa', color: ['contra', 2], niveles: [N('Tierra', 'Lurra'), N('Hormigón', 'Hormigoia', 70), N('Pintada', 'Margotua', 150), N('Tarima de madera', 'Zurezko oholtza', 320, { pide: { techo: 1 } })] },
  { id: 'ancho', grupo: 'cancha', es: 'Ancho de la contracancha', eu: 'Kontrakantxaren zabalera', niveles: [N('2,6 metros', '2,6 metro', 0, { metros: 2.6 }), N('3,5 metros', '3,5 metro', 90, { metros: 3.5 }), N('4,5 metros', '4,5 metro', 160, { metros: 4.5 })] },
  // ---- la gente
  { id: 'grada', grupo: 'gente', es: 'Gradas', eu: 'Harmailak', niveles: [N('De pie, junto a la raya', 'Zutik, marraren ondoan', 0, { filas: 0 }), N('Tres filas', 'Hiru ilara', 160, { filas: 3 }), N('Seis filas', 'Sei ilara', 300, { filas: 6 }), N('Ocho filas', 'Zortzi ilara', 420, { filas: 8 }),
    N('Doce filas', 'Hamabi ilara', 560, { filas: 12, pide: { techo: 3 } }), N('Diecisiete filas', 'Hamazazpi ilara', 800, { filas: 17, pide: { techo: 3 } }), N('Veinticuatro filas, en dos pisos', 'Hogeita lau ilara, bi solairutan', 1200, { filas: 24, pide: { techo: 4 } })] },
  { id: 'fondo', grupo: 'gente', es: 'Grada del fondo', eu: 'Atzeko harmailak', niveles: [N('Pared de rebote hasta el techo', 'Errebote-horma sabairaino', 0, { filas: 0 }), N('Ocho filas encima del rebote', 'Zortzi ilara errebotearen gainean', 700, { filas: 8, pide: { techo: 3 } }), N('Rebote de cristal y dieciséis filas detrás', 'Beirazko errebotea eta hamasei ilara atzean', 1200, { filas: 16, pide: { techo: 4 } })] },
  { id: 'palcos', grupo: 'gente', es: 'Palcos', eu: 'Palkoak', niveles: [N('Sin palcos', 'Palkorik gabe', 0, { gente: 0 }), N('Una fila, encima de la grada', 'Ilara bat, harmailen gainean', 480, { gente: 90, pide: { techo: 3 } }), N('También de frente, en dos pisos', 'Aurrez aurre ere bai, bi solairutan', 760, { gente: 120, pide: { techo: 4 } })] },
  { id: 'asiento', grupo: 'gente', es: 'Asientos', eu: 'Eserlekuak', color: ['asiento', 2], niveles: [N('Bancos de cemento', 'Zementuzko bankuak'), N('Bancos de madera', 'Zurezko bankuak', 70, { pide: { grada: 1 } }), N('Butacas', 'Besaulkiak', 180, { pide: { grada: 1 } }), N('Butacas acolchadas', 'Besaulki kuxindunak', 340, { pide: { techo: 2 } })] },
  { id: 'marcador', grupo: 'gente', es: 'Marcador', eu: 'Markagailua', niveles: [N('Sin marcador', 'Markagailurik gabe'), N('De tablas, a mano', 'Oholezkoa, eskuz', 40), N('Electrónico', 'Elektronikoa', 130)] },
  { id: 'pantallas', grupo: 'gente', es: 'Pantallas gigantes', eu: 'Pantaila erraldoiak', niveles: [N('Sin pantallas', 'Pantailarik gabe'), N('Una, para ver las repeticiones', 'Bat, errepikapenak ikusteko', 620, { pide: { techo: 4 } }), N('Dos, para que las vea toda la grada', 'Bi, harmaila osoak ikus ditzan', 900, { pide: { techo: 4 } })] },
  // ---- el edificio
  { id: 'techo', grupo: 'edificio', es: 'Techo', eu: 'Teilatua', color: ['techo', 3], niveles: [N('Al aire libre', 'Aire zabalean'), N('Cubierta de madera', 'Zurezko estalkia', 480, { pide: { pared: 1, suelo: 1 } }), N('Cerrado del todo', 'Erabat itxia', 900, { pide: { grada: 1, focos: 1, marcador: 1 } }),
    N('Pabellón de 16 metros de alto', '16 metro garaiko pabiloia', 1000, { alto: 16, pide: { grada: 3, focos: 2, ancho: 2 } }), N('El gran pabellón, de 20 metros', 'Pabiloi handia, 20 metrokoa', 1200, { alto: 20, pide: { grada: 4 } })] },
  { id: 'focos', grupo: 'edificio', es: 'Focos', eu: 'Argiak', color: ['luz', 1], niveles: [N('Solo de día', 'Egunez bakarrik'), N('Focos de los de antes, 200 lux', 'Garai bateko fokuak, 200 lux', 150, { lux: 200 }), N('Led, 500 lux: de campeonato', 'Led, 500 lux: txapelketakoa', 260, { lux: 500 }), N('Led de televisión, 1.400 lux', 'Telebistako led, 1.400 lux', 420, { lux: 1400 })] },
  { id: 'vestuario', grupo: 'edificio', es: 'Vestuarios', eu: 'Aldagelak', niveles: [N('Se cambian en casa', 'Etxean aldatzen dira'), N('Dos vestuarios', 'Bi aldagela', 160), N('Vestuarios con sala de masaje', 'Aldagelak masaje-gelarekin', 280), N('Con gimnasio y sala de prensa', 'Gimnasioarekin eta prentsa-aretoarekin', 460, { pide: { techo: 2 } })] },
  { id: 'calor', grupo: 'edificio', es: 'Calefacción', eu: 'Berogailua', niveles: [N('Sin calefacción', 'Berogailurik gabe'), N('Estufas en la grada', 'Berogailuak harmailetan', 140, { pide: { techo: 2 } }), N('Paneles en el techo: ni frío ni humedad', 'Panelak sabaian: ez hotzik ez hezetasunik', 320, { pide: { techo: 2 } }), N('Climatizado, con conductos en el techo', 'Klimatizatua, hodiak sabaian', 620, { pide: { techo: 3 } })] },
  { id: 'banda', grupo: 'edificio', es: 'Pared de encima', eu: 'Goiko horma', color: ['banda', 1], niveles: [N('Lisa', 'Leuna'), N('Pintada', 'Margotua', 220, { pide: { techo: 3 } }), N('Con el nombre del pueblo en grande', 'Herriaren izena handian duela', 380, { pide: { techo: 3 } })] },
  { id: 'cortina', grupo: 'edificio', es: 'Cortina', eu: 'Errezela', color: ['cortina', 1], niveles: [N('Sin cortina', 'Errezelik gabe'), N('En la pared del frontis: quita el eco', 'Frontisaren horman: oihartzuna kentzen du', 260, { pide: { techo: 3 } })] },
  { id: 'cintas', grupo: 'edificio', es: 'Luces de la grada', eu: 'Harmailetako argiak', color: ['cintas', 1], niveles: [N('Solo los focos', 'Fokuak bakarrik'), N('Balizas en los escalones', 'Balizak eskaileretan', 240, { pide: { techo: 3 } }), N('Y luz indirecta en las paredes', 'Eta zeharkako argia hormetan', 460, { pide: { techo: 3 } })] },
];
export const GRUPOS = [{ id: 'cancha', es: 'La cancha', eu: 'Kantxa' }, { id: 'gente', es: 'La gente', eu: 'Jendea' }, { id: 'edificio', es: 'El edificio', eu: 'Eraikina' }];
/** Las paletas. Las paredes y el suelo, sin claros: la pelota, casi blanca, se tiene que ver siempre (game/fronton.js, legible). El primero de cada una es el de fábrica */
const c = (id, es, eu, hex) => ({ id, es, eu, hex });
const VERDES = [c('verde', 'Verde frontón', 'Pilotaleku-berdea', '#2f7d4c'), c('hoja', 'Verde hoja', 'Hosto-berdea', '#4b8b45'), c('botella', 'Verde botella', 'Botila-berdea', '#1f5a3c'), c('oscuro', 'Verde oscuro', 'Berde iluna', '#1d463a'), c('turquesa', 'Turquesa', 'Turkesa', '#1c7f80')];
const VIVOS = [c('rojo', 'Rojo', 'Gorria', '#a4282c'), c('amarillo', 'Amarillo', 'Horia', '#d9a92f'), c('blanco', 'Blanco', 'Zuria', '#eceae2'), c('azul', 'Azul', 'Urdina', '#2456a8'), c('negro', 'Negro', 'Beltza', '#1d1d20'), c('verde', 'Verde', 'Berdea', '#2b7a48')];
export const PALETAS = {
  pared: [...VERDES, c('azul', 'Azul', 'Urdina', '#0f5f8f'), c('noche', 'Azul noche', 'Gau-urdina', '#27427c'), c('granate', 'Granate', 'Granatea', '#7d2f2c'), c('gris', 'Gris', 'Grisa', '#6f7274')],
  abajo: VIVOS, arriba: VIVOS,
  numeros: [c('blanco', 'Blanco', 'Zuria', '#f3efe2'), c('amarillo', 'Amarillo', 'Horia', '#efc13a'), c('rojo', 'Rojo', 'Gorria', '#d5533c')],
  suelo: [c('gris', 'Gris', 'Grisa', '#77736b'), c('verde', 'Verde', 'Berdea', '#3f6b52'), c('azul', 'Azul', 'Urdina', '#3d5f80'), c('tostado', 'Tostado', 'Txigortua', '#80705a')],
  contra: [c('azul', 'Azul', 'Urdina', '#3b6ea8'), c('rojo', 'Teja', 'Teila', '#96503c'), c('verde', 'Verde', 'Berdea', '#3f7a56'), c('gris', 'Gris oscuro', 'Gris iluna', '#4c5054')],
  asiento: [c('azul', 'Azul', 'Urdina', '#2456a8'), c('verde', 'Verde', 'Berdea', '#2b7a48'), c('rojo', 'Rojo', 'Gorria', '#a8323a'), c('gris', 'Gris', 'Grisa', '#7c8086'), c('negro', 'Negro', 'Beltza', '#26272b'), c('naranja', 'Naranja', 'Laranja', '#cf6a2a')],
  techo: [c('madera', 'Madera clara', 'Zur argia', '#c79a62'), c('nogal', 'Nogal', 'Intxaurrondoa', '#7a5233'), c('blanco', 'Blanco', 'Zuria', '#dfe1e2'), c('gris', 'Gris oscuro', 'Gris iluna', '#4b4f57'), c('azul', 'Azul noche', 'Gau-urdina', '#24365e'), c('verde', 'Verde bosque', 'Baso-berdea', '#2b5542')],
  banda: [c('azul', 'Azul', 'Urdina', '#1f55b8'), c('noche', 'Azul noche', 'Gau-urdina', '#1c2a52'), c('verde', 'Verde', 'Berdea', '#1f6a48'), c('granate', 'Granate', 'Granatea', '#7c2434'), c('rojo', 'Rojo', 'Gorria', '#a8262c'), c('morado', 'Morado', 'Morea', '#4a2a90'), c('gris', 'Gris', 'Grisa', '#565b63')],
  cortina: [c('azul', 'Azul', 'Urdina', '#2a5fc4'), c('rojo', 'Rojo', 'Gorria', '#a8262c'), c('verde', 'Verde', 'Berdea', '#1f7048'), c('naranja', 'Naranja', 'Laranja', '#c8602a'), c('morado', 'Morado', 'Morea', '#5a34b0'), c('gris', 'Gris', 'Grisa', '#6a6f77')],
  cintas: [c('blanca', 'Blanca', 'Zuria', '#f4f7ff'), c('morada', 'Morada', 'Morea', '#a06bff'), c('azul', 'Azul', 'Urdina', '#4aa3ff'), c('verde', 'Verde', 'Berdea', '#4fe0a0'), c('roja', 'Roja', 'Gorria', '#ff5a63'), c('dorada', 'Dorada', 'Urrekara', '#ffc65a')],
  luz: [c('neutra', 'Blanca', 'Zuria', '#fffaf0'), c('calida', 'Cálida', 'Epela', '#ffdca4'), c('fria', 'Fría', 'Hotza', '#dcebff')],
};
/** Lo que llega al pueblo al ganar un campeonato, además de lo tuyo: cuanto más grande, más */
export const premioDe = (vale = 2000) => 40 + Math.round(vale / 50) * 10;
/** LO QUE SE JUEGA EN ÉL (30 dic 2026; el autor: «al principio ni eso, no se pueden jugar ni partidos de exhibición, pero luego se podrán jugar partidos de exhibición y poco a poco… el frontón
 *  entrará dentro de los campeonatos. Conforme vaya mejorando el frontón, irán siendo campeonatos más grandes y porque se pueda jugar en nuestro frontón, nos darán dinero»). De menos a más. pide: las obras con que se llega, además de las de la categoría de antes. nivel: hasta qué frontones de los campeonatos llega (game/circuito.js, NIVELES: 0, las plazas más viejas;
 *  5, el mayor de todos). En el primero no se juega; en el segundo, solo partidos de exhibición.
 *  Las tres últimas (30 dic 2026; el autor: «hacer un frontón mucho más grande para que el jugador quiera seguir jugando y ganando torneos para tener el mejor frontón del mundo») ya tienen todas las
 *  rondas: lo que ganan es prima, por cuánto se multiplica lo que pagan los campeonatos por jugarse en él */
export const RANGOS = [
  { id: 'aldea', nivel: -1, es: 'Frontón de aldea', eu: 'Auzoko pilotalekua', pide: {} },
  { id: 'pueblo', nivel: -1, es: 'Frontón de pueblo', eu: 'Herriko pilotalekua', pide: { pared: 1, abajo: 1, numeros: 1 } },
  { id: 'valle', nivel: 1, es: 'Frontón de valle', eu: 'Haraneko pilotalekua', pide: { suelo: 1, contra: 1, grada: 1, marcador: 1 } },
  { id: 'comarca', nivel: 2, es: 'Frontón de comarca', eu: 'Eskualdeko pilotalekua', pide: { medida: 1, pared: 2, abajo: 2, techo: 1, focos: 1, vestuario: 1 } },
  { id: 'campeonato', nivel: 3, es: 'Frontón de campeonato', eu: 'Txapelketako pilotalekua', pide: { arriba: 1, suelo: 2, contra: 2, ancho: 1, grada: 2, asiento: 2, marcador: 2, techo: 2, focos: 2 } },
  { id: 'finales', nivel: 5, es: 'Frontón de grandes finales', eu: 'Final handien pilotalekua', pide: { arriba: 2, numeros: 2, pared: 3, suelo: 3, contra: 3, ancho: 2, grada: 3, focos: 3, vestuario: 2, calor: 1 } },
  { id: 'pabellon', nivel: 5, prima: 1.25, es: 'Gran pabellón', eu: 'Pabiloi handia', pide: { asiento: 3, calor: 2, techo: 3, grada: 4, banda: 1, cintas: 1 } },
  { id: 'templo', nivel: 5, prima: 1.5, es: 'Templo de la pelota', eu: 'Pilotaren tenplua', pide: { grada: 5, fondo: 1, palcos: 1, banda: 2, cortina: 1, vestuario: 3, calor: 3 } },
  { id: 'mundo', nivel: 5, prima: 2, es: 'El mejor frontón del mundo', eu: 'Munduko pilotalekurik onena', pide: { techo: 4, grada: 6, fondo: 2, palcos: 2, pantallas: 2, cintas: 2 } },
];
/** Lo que paga un campeonato por jugar una ronda en tu frontón: más cuanto más grande es (vale, los puntos de su txapela) y más cerca de la final (quedan, las rondas que faltan hasta ella) */
export const pagaSede = (vale = 2000, quedan = 0) => 5 * Math.round((20 + vale / 25) * [1, 0.75, 0.6, 0.5][Math.min(3, quedan)] / 5);

/** Los vecinos que ponen dinero cuando tu pelotari da alegrías (game/miFronton.js, colecta): por turno. quien, quién lo trae; dice, lo que te dicen al dártelo */
export const VECINOS = [
  { quien: { es: 'La cuadrilla de la plaza', eu: 'Plazako koadrila' }, dice: { es: 'Hacía años que no salíamos de casa por un partido. Toma, para el frontón.', eu: 'Urteak genituen partida batengatik etxetik irten gabe. Tori, frontoirako.' } },
  { quien: { es: 'La panadera', eu: 'Okina' }, dice: { es: 'De cada hogaza de esta semana, un poco era para vosotros.', eu: 'Aste honetako ogi bakoitzetik, zati bat zuentzat zen.' } },
  { quien: { es: 'La escuela de pelota', eu: 'Pilota eskola' }, dice: { es: 'Los críos han vendido talos en la feria. Quieren jugar donde juegas tú.', eu: 'Umeek taloak saldu dituzte azokan. Zuk jokatzen duzun lekuan jokatu nahi dute.' } },
  { quien: { es: 'El bar del frontón', eu: 'Frontoiko taberna' }, dice: { es: 'El día que juegas no queda una silla libre. Esto también es tuyo.', eu: 'Zuk jokatzen duzunean ez da aulki bat libre geratzen. Hau ere zurea da.' } },
  { quien: { es: 'Los jubilados', eu: 'Erretiratuak' }, dice: { es: 'Ahí jugábamos nosotros de mozos. Que quede bonito.', eu: 'Hor jokatzen genuen guk gaztetan. Polit gera dadila.' } },
  { quien: { es: 'La sociedad', eu: 'Elkartea' }, dice: { es: 'Con la cena del sábado hemos juntado esto. Y sobró para el café.', eu: 'Larunbateko afariarekin hau bildu dugu. Eta kaferako ere bai.' } },
  { quien: { es: 'Los ganaderos', eu: 'Abeltzainak' }, dice: { es: 'Este año, lo de la lana va para el frontón.', eu: 'Aurten, artilearena frontoirako da.' } },
  { quien: { es: 'El coro del pueblo', eu: 'Herriko abesbatza' }, dice: { es: 'Hemos pasado la gorra al acabar el concierto.', eu: 'Kontzertua bukatzean txapela pasatu dugu.' } },
];
