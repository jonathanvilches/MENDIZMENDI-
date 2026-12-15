# Voces del juego de pelota que faltan por grabar

Auditoría del 28 de noviembre de 2026 (el autor: «hacer una auditoría para ver cuáles son las voces que hacen falta o lo que hace falta locutar»). Salen de cruzar lo que el comentario pide (`src/pelota/comenta.js`) con lo que está grabado (`src/pelota/guionVoz.js`, 817 frases). Mikel (M) narra y Edurne (E) explica y cuenta historias, como en las que ya hay. Los textos son una propuesta, en el mismo tono que las grabadas: se pueden cambiar antes de grabar.

**Cómo entran en el juego:** cada frase es un mp3 con el nombre de su clave en `src/assets/voz/hombre/es/` (Mikel) o `src/assets/voz/mujer/es/` (Edurne) y su línea en `guionVoz.js`. En cuanto estén, el juego las dice solo: las de los frontones ya están conectadas (`comenta.js` `sedeReal`), y mientras no estén, el comentarista no nombra el frontón y dice todo lo demás igual.

**Grabadas el 16 de diciembre de 2026** (el autor: «Me falta más locución, sobre todo al principio entre los comentaristas… que se hable más sobre el frontón, sobre los pelotaris que van a jugar, sobre el público, sobre el pueblo… sobre la chapa»): todas las de esta lista, con las voces de Mikel y Edurne y los mismos filtros que las demás, y ya están en `guionVoz.js` (algunos textos retocados para que se lean bien: «tres mil», «Atano Tercero», sin comillas). Con ellas, además, la salida del partido hablada —bienvenida, el frontón o el pueblo y su comarca, la grada, quién juega, la chapa con el nombre de quién saca con cada color, el color que sale y la vuelta a su sitio—: `comenta.js` (salida, chapa, chapaSale, vuelta) y `match.js` (comSalida, comChapa).

## Resumen

| Qué | Frases |
|---|---|
| Frontones (su nombre al empezar y dos historias) | 153 (51 frontones) |
| Campeonatos y ferias | 6 |
| Golpes estrella | 3 |
| Pelotaris estrella (presentación, saque, tantos, rachas y su historia) | 80 (8 pelotaris) |
| **Total** | **242** |

## 1. Los frontones

Al empezar, Mikel dice dónde se juega (`f-<frontón>-k`); entre tanto y tanto, Edurne cuenta su historia (`-1` y `-2`). Primero los míticos, después los del menú «Frontones». Hoy solo el Labrit tiene las suyas.

### Míticos

| Clave | Voz | Texto propuesto |
|---|---|---|
| `f-ogueta-k` | M | Estamos en el frontón Ogueta, en Vitoria-Gasteiz. ¡Y la grada, llena! |
| `f-ogueta-1` | E | Lleva el nombre del mejor pelotari alavés, Ogueta, dos veces campeón manomanista. El de la Blanca y de 14 finales del Cuatro y Medio. |
| `f-astelena-k` | M | Estamos en el frontón Astelena, en Éibar. ¡Y la grada, llena! |
| `f-astelena-1` | E | «La catedral de la pelota a mano»: nueve finales del Manomanista. Se inauguró el día de San Juan de 1904. |
| `f-atano-iii-k` | M | Estamos en el frontón Atano III, en Donostia. ¡Y la grada, llena! |
| `f-atano-iii-1` | E | En Anoeta, con el nombre del gran manista de Azpeitia: más de cuarenta finales del Manomanista. La casa de la Semana Grande. |
| `f-bizkaia-k` | M | Estamos en el frontón Bizkaia, en Bilbao. ¡Y la grada, llena! |
| `f-bizkaia-1` | E | El más grande de Euskadi: 3. 000 localidades, siete palcos y el rebote de cristal. La casa de la Aste Nagusia. |
| `f-beotibar-k` | M | Estamos en el frontón Beotibar, en Tolosa. ¡Y la grada, llena! |
| `f-beotibar-1` | E | En Tolosa, donde se jugaron las finales del Manomanista de 1958 y 1962. Casa de las escuelas de pelota del pueblo. |
| `f-deportivo-k` | M | Estamos en el frontón del Club Deportivo, en Bilbao. ¡Y la grada, llena! |
| `f-deportivo-1` | E | El frontón industrial de Bilbao, el clásico de la pala, dentro del Club Deportivo. |
| `f-gernika-k` | M | Estamos en el frontón Jai Alai, en Gernika-Lumo. ¡Y la grada, llena! |
| `f-gernika-1` | E | De Secundino Zuazo: el frontón más grande de Europa cuando se hizo, uno de los tres grandes de la cesta punta. |
| `f-beti-jai-k` | M | Estamos en el frontón Beti Jai, en Madrid. ¡Y la grada, llena! |
| `f-beti-jai-1` | E | De Joaquín Rucoba, el de la plaza de toros de la Malagueta. Cerró en 1919, fue taller de Citroën y es Bien de Interés Cultural desde 2011. |

### Del menú «Frontones»

| Clave | Voz | Texto propuesto |
|---|---|---|
| `f-navarra-arena-k` | M | Estamos en el Navarra Arena, en Iruña. Buen ambiente en la grada. |
| `f-navarra-arena-1` | E | Se estrenó el 29 de septiembre de 2018 con la final del Cuatro y Medio, con el frontón lleno. |
| `f-navarra-arena-2` | E | Es un pabellón con una pista grande y un frontón propio, donde se juegan finales de los campeonatos de pelota profesional. |
| `f-euskal-jai-berri-k` | M | Estamos en el Euskal Jai Berri, en Uharte. Buen ambiente en la grada. |
| `f-euskal-jai-berri-1` | E | Se abrió en 1977, cuando cerró el Euskal Jai de Pamplona, para que el remonte tuviera casa. Lo diseñó Fernando Gibert. |
| `f-euskal-jai-berri-2` | E | Se preparó para los Mundiales de Pelota de 2002, con remonte y cesta punta, y es del Ayuntamiento de Huarte desde ese año. |
| `f-euskal-jai-k` | M | Estamos en el Euskal Jai, en Iruña. Buen ambiente en la grada. |
| `f-euskal-jai-1` | E | Se inauguró el 24 de enero de 1909 en la calle San Agustín, en el Casco Viejo. Lo hizo el arquitecto Serapio Esparza. Algunas de sus piedras son hoy bancos de un parque. |
| `f-euskal-jai-2` | E | Allí se formaron algunos de los mejores remontistas de la historia. El último partido de remonte se jugó el 14 de diciembre de 1977 y el edificio se derribó en 2004. |
| `f-atarrabia-k` | M | Estamos en el frontón Atarrabia. Buen ambiente en la grada. |
| `f-atarrabia-1` | E | El partido de inauguración se jugó en septiembre de 1931. |
| `f-atarrabia-2` | E | Lo construyó el ingeniero Martín Goñi, y las crónicas de entonces contaron con detalle el estilo de los pelotaris de aquel primer partido. |
| `f-lopez-k` | M | Estamos en el frontón López, en Iturrama. Buen ambiente en la grada. |
| `f-lopez-1` | E | Se levantó en 1935 en Iturrama, junto al paseo Félix Huarte, el mismo año que el frontón cubierto de la Rochapea. |
| `f-lopez-2` | E | Es uno de los frontones de barrio con más años de Pamplona. |
| `f-manueta-k` | M | Estamos en el frontón de la Mañueta, en Casco Viejo. Buen ambiente en la grada. |
| `f-manueta-1` | E | Está en la calle Mañueta, en el Casco Viejo de Iruña, en un sitio donde ya se jugaba a pelota antes. Es uno de los frontones con más historia de la ciudad. |
| `f-jito-alai-k` | M | Estamos en el frontón Jito Alai, en Iruña. Buen ambiente en la grada. |
| `f-jito-alai-1` | E | Es de 1962 y está junto al baluarte de Labrit, muy cerca de «La Bombonera». |
| `f-atxa-k` | M | Estamos en el Juanjo Atxa Mindegia Pilotalekua, en Elizondo. Buen ambiente en la grada. |
| `f-atxa-1` | E | Hasta julio de 2025 se llamaba Frontón Baztan. Ese verano tomó el nombre de Juanjo Atxa Mindegia, de Almandoz, que fundó la escuela de pelota de Baztan en 1977. |
| `f-elizondo-trinquete-k` | M | Estamos en el Trinquete de Elizondo. Buen ambiente en la grada. |
| `f-elizondo-trinquete-1` | E | En Baztan y en Malerreka se sigue jugando en trinquete, y en estos valles todavía hay campeonatos de pasaka por parejas. |
| `f-elizondo-trinquete-2` | E | El de Elizondo es uno de los seis trinquetes de Navarra. |
| `f-muzqui-k` | M | Estamos en el frontón de Muzqui. Buen ambiente en la grada. |
| `f-muzqui-1` | E | Es el único frontón de Navarra, y quizá del mundo, en el que una carretera cruza la cancha: cuando pasa un coche, se para el partido. |
| `f-nagore-k` | M | Estamos en el frontón de Nagore. Buen ambiente en la grada. |
| `f-nagore-1` | E | Se terminó en 1997, con 600 metros cuadrados construidos: mucho frontón para un pueblo pequeño del Prepirineo. |
| `f-alloz-k` | M | Estamos en el frontón de Alloz. Buen ambiente en la grada. |
| `f-alloz-1` | E | Se construyó en 2009, con una cubierta de 750 metros cuadrados, junto al embalse de Alloz. |
| `f-arraioz-k` | M | Estamos en la plaza del laxoa, en Arraioz. Buen ambiente en la grada. |
| `f-arraioz-1` | E | Detrás de la iglesia está la plaza para jugar al laxoa, uno de los juegos de pelota más antiguos, con guante y sin frontis: los dos equipos se lanzan la pelota de un lado a otro. |
| `f-arraioz-2` | E | El suelo es de hierba. |
| `f-almandoz-k` | M | Estamos en el Ederrena pilotalekua, en Almandoz. Buen ambiente en la grada. |
| `f-almandoz-1` | E | El frontón cubierto de Almandoz, el pueblo de Juanjo Atxa, que fundó la escuela de pelota de Baztan. |
| `f-irurita-k` | M | Estamos en el frontón de Irurita. Buen ambiente en la grada. |
| `f-irurita-1` | E | Uno de los frontones de los quince pueblos del valle de Baztan, donde casi cada pueblo tiene el suyo. |
| `f-igantzi-k` | M | Estamos en el frontón de Igantzi. Buen ambiente en la grada. |
| `f-igantzi-1` | E | El frontón cubierto de Igantzi, una de las Cinco Villas de la Montaña, en el valle del Bidasoa. |
| `f-urroz-k` | M | Estamos en el frontón de Urroz, en Urroz de Santesteban. Buen ambiente en la grada. |
| `f-urroz-1` | E | El frontón cubierto de Urroz, en Malerreka, uno de los valles donde la pelota sigue muy viva. |
| `f-areso-k` | M | Estamos en el frontón de Areso. Buen ambiente en la grada. |
| `f-areso-1` | E | El frontón de Areso, un pueblo pequeño de Leitzaldea, entre montes. |
| `f-lekunberri-k` | M | Estamos en el Trinquete de Lekunberri. Buen ambiente en la grada. |
| `f-lekunberri-1` | E | Lekunberri tiene frontón y también trinquete, uno de los seis que hay en Navarra. En la fachada del trinquete hay pelotaris pintados. |
| `f-isaba-k` | M | Estamos en el frontón Erminea, en Isaba. Buen ambiente en la grada. |
| `f-isaba-1` | E | El frontón cubierto de Isaba, en lo alto del valle de Roncal, donde en invierno nieva mucho: con techo se juega todo el año. |
| `f-roncal-k` | M | Estamos en el frontón de Roncal, en Erronkari. Buen ambiente en la grada. |
| `f-roncal-1` | E | El frontón clásico de Roncal, en el pueblo que da nombre al valle. |
| `f-olazagutia-k` | M | Estamos en el Udal pilotalekua, en Olazti. Buen ambiente en la grada. |
| `f-olazagutia-1` | E | El frontón municipal de Olazagutía, en Sakana, a los pies de la sierra de Urbasa. |
| `f-lakuntza-k` | M | Estamos en el frontón de Lakuntza. Buen ambiente en la grada. |
| `f-lakuntza-1` | E | En una pared del frontón de Lakuntza hay un pelotari pintado, a punto de golpear la pelota. Lakuntza está en el corredor de Sakana, entre las sierras de Aralar y Urbasa. |
| `f-iraneta-k` | M | Estamos en el frontón de Irañeta. Buen ambiente en la grada. |
| `f-iraneta-1` | E | El frontón cubierto de Irañeta, uno de los pueblos pequeños de Sakana, con las paredes verdes y la cubierta de madera. |
| `f-ziordia-k` | M | Estamos en el frontón de Ziordia. Buen ambiente en la grada. |
| `f-ziordia-1` | E | Ziordia es el último pueblo de Sakana por el oeste, ya en la raya con Álava. |
| `f-berrioplano-k` | M | Estamos en el frontón de Berrioplano. Buen ambiente en la grada. |
| `f-berrioplano-1` | E | El frontón de Berrioplano, en la Cuenca de Pamplona, a pocos kilómetros de la ciudad. |
| `f-bidaurreta-k` | M | Estamos en el frontón de Bidaurreta. Buen ambiente en la grada. |
| `f-bidaurreta-1` | E | El frontón de Bidaurreta, un pueblo pequeño al oeste de la Cuenca de Pamplona, tiene el tejado sobre pilares y los lados abiertos. |
| `f-igal-k` | M | Estamos en el frontón de Igal. Buen ambiente en la grada. |
| `f-igal-1` | E | El frontón de Igal, en el sur del valle de Salazar. |
| `f-izco-k` | M | Estamos en el frontón de Izco. Buen ambiente en la grada. |
| `f-izco-1` | E | El frontón de Izco, en el valle de Ibargoiti, junto a la sierra de Izco. |
| `f-petilla-k` | M | Estamos en el frontón de Petilla de Aragón. Buen ambiente en la grada. |
| `f-petilla-1` | E | Petilla de Aragón es un pedazo de Navarra rodeado de Aragón por todas partes, y también tiene su frontón. |
| `f-lana-k` | M | Estamos en el frontón de Galbarra. Buen ambiente en la grada. |
| `f-lana-1` | E | El frontón de Galbarra, en el valle de Lana, entre las sierras de Urbasa y Lokiz. |
| `f-nazar-k` | M | Estamos en el frontón de Nazar. Buen ambiente en la grada. |
| `f-nazar-1` | E | El frontón de Nazar, en el valle de la Berrueza, con la sierra al fondo entre las nubes. |
| `f-mendaza-k` | M | Estamos en el frontón de Mendaza. Buen ambiente en la grada. |
| `f-mendaza-1` | E | El frontón de Mendaza, en el valle de la Berrueza, en Tierra Estella. |
| `f-asarta-k` | M | Estamos en el frontón de Asarta. Buen ambiente en la grada. |
| `f-asarta-1` | E | Aquí el frontis es una pared de la iglesia de San Juan Bautista, como en los frontones más antiguos, y al lado hay una canasta de baloncesto. |
| `f-mirafuentes-k` | M | Estamos en el frontón de Mirafuentes. Buen ambiente en la grada. |
| `f-mirafuentes-1` | E | El frontón de Mirafuentes, en la Berrueza, al pie de la sierra de Codés. |
| `f-genevilla-k` | M | Estamos en el frontón de Genevilla. Buen ambiente en la grada. |
| `f-genevilla-1` | E | El frontón de Genevilla, en el valle de Aguilar, en el extremo oeste de Tierra Estella. |
| `f-maranon-k` | M | Estamos en el frontón de Marañón. Buen ambiente en la grada. |
| `f-maranon-1` | E | Marañón es uno de los pueblos más al oeste de Navarra, en la raya con Álava. |
| `f-luquin-k` | M | Estamos en el frontón viejo de Luquin. Buen ambiente en la grada. |
| `f-luquin-1` | E | El frontón viejo de Luquin, el de antes, que se ha quedado en el pueblo cuando se hizo otro. |
| `f-allo-k` | M | Estamos en el frontón de Allo. Buen ambiente en la grada. |
| `f-allo-1` | E | El frontón cubierto de Allo, en la parte baja de Tierra Estella, entre viñas y olivos. |
| `f-sartaguda-k` | M | Estamos en el frontón de Sartaguda. Buen ambiente en la grada. |
| `f-sartaguda-1` | E | El frontón de Sartaguda está en la Plaza de la Libertad, junto al río Ebro. |
| `f-peralta-k` | M | Estamos en el frontón Vicente Lacalle, en Peralta. Buen ambiente en la grada. |
| `f-peralta-1` | E | El frontón municipal de Peralta lleva el nombre de Vicente Lacalle, y en su fachada hay un pelotari pintado. |
| `f-cabanillas-k` | M | Estamos en el frontón de Cabanillas. Buen ambiente en la grada. |
| `f-cabanillas-1` | E | El frontón de Cabanillas, en la Ribera, junto al Ebro y cerca de Tudela. |
| `f-fontellas-k` | M | Estamos en el frontón de Fontellas. Buen ambiente en la grada. |
| `f-fontellas-1` | E | El frontón de Fontellas, en la Ribera de Tudela, donde el sol aprieta y se juega al caer la tarde. |

## 2. Campeonatos y ferias

Edurne, al empezar el partido, como «Partido del Campeonato Manomanista: uno contra uno y toda la cancha para cada uno».

| Clave | Voz | Texto propuesto |
|---|---|---|
| `camp-trinquete` | E | Partido de trinquete: cuatro paredes, el tejadillo y la red. Aquí la pelota no para nunca. |
| `camp-sanfermin` | E | Torneo de San Fermín, el de las fiestas de Iruña: Cuatro y Medio en el Labrit. |
| `camp-blanca` | E | Torneo de la Blanca, el de las fiestas de Vitoria-Gasteiz: mano a mano en el Ogueta. |
| `camp-semanagrande` | E | Torneo de la Semana Grande de Donostia: mano a mano en el Atano Tercero. |
| `camp-astenagusia` | E | Torneo de Aste Nagusia de Bilbao: Cuatro y Medio en el frontón Bizkaia. |
| `camp-sanmateo` | E | Feria de San Mateo, en Logroño: dieciséis pelotaris de La Rioja, mano a mano en el Adarraga. |

Nota: «Atano III» se lee «Atano Tercero».

## 3. Golpes estrella

Edurne, al presentar al rival, como «Su golpe estrella es la dejada: la deja muerta junto al frontis». Son los de los pelotaris estrella.

| Clave | Voz | Texto propuesto |
|---|---|---|
| `estrella-rebote` | E | Su golpe estrella es el rebote: la saca del fondo cuando parecía perdida. |
| `estrella-saque` | E | Su golpe estrella es el saque: bota justo antes de la raya y no da tiempo a nada. |
| `estrella-aguante` | E | Su golpe estrella es el aguante: no se cansa nunca y gana los peloteos largos. |

## 4. Los pelotaris estrella

Los ocho que se consiguen pagando o en lo más alto (`src/data/estrellas.js`). El comentario los reconoce por su nombre de pila, así que sus claves van con él (`iker`, `maddi`…). Mikel dice su apellido en el juego, como en la tele.

### Iker Garaioa, «Haize» (Leitza)

| Clave | Voz | Texto propuesto |
|---|---|---|
| `n-presenta-a-iker` | M | Por un lado, Iker Garaioa, «Haize», de Leitza. |
| `n-presenta-b-iker` | M | Y enfrente, Iker Garaioa, «Haize», de Leitza. |
| `n-saque-iker` | M | Saca Garaioa. |
| `n-tanto-iker` | M | ¡Tanto para Garaioa! |
| `n-remonta-iker` | M | ¡Garaioa le da la vuelta al marcador! |
| `n-racha-iker` | M | Garaioa está imparable. |
| `n-partido-iker` | M | Tanto de partido para Garaioa. |
| `n-falla-iker` | M | Se le escapa a Garaioa. |
| `b-iker-1` | E | Iker Garaioa es de Leitza. «Haize», el viento: así lo llaman en los frontones. |
| `b-iker-2` | E | Es de las estrellas de la pelota: muy pocos le han ganado un partido. |

### Maddi Arregi, «Txapeldun» (Elizondo)

| Clave | Voz | Texto propuesto |
|---|---|---|
| `n-presenta-a-maddi` | M | Por un lado, Maddi Arregi, «Txapeldun», de Elizondo. |
| `n-presenta-b-maddi` | M | Y enfrente, Maddi Arregi, «Txapeldun», de Elizondo. |
| `n-saque-maddi` | M | Saca Arregi. |
| `n-tanto-maddi` | M | ¡Tanto para Arregi! |
| `n-remonta-maddi` | M | ¡Arregi le da la vuelta al marcador! |
| `n-racha-maddi` | M | Arregi está imparable. |
| `n-partido-maddi` | M | Tanto de partido para Arregi. |
| `n-falla-maddi` | M | Se le escapa a Arregi. |
| `b-maddi-1` | E | Maddi Arregi es de Elizondo. «Txapeldun», la campeona: así la llaman en los frontones. |
| `b-maddi-2` | E | Es de las estrellas de la pelota: muy pocos le han ganado un partido. |

### Unax Otxoa, «Harria» (Lekunberri)

| Clave | Voz | Texto propuesto |
|---|---|---|
| `n-presenta-a-unax` | M | Por un lado, Unax Otxoa, «Harria», de Lekunberri. |
| `n-presenta-b-unax` | M | Y enfrente, Unax Otxoa, «Harria», de Lekunberri. |
| `n-saque-unax` | M | Saca Otxoa. |
| `n-tanto-unax` | M | ¡Tanto para Otxoa! |
| `n-remonta-unax` | M | ¡Otxoa le da la vuelta al marcador! |
| `n-racha-unax` | M | Otxoa está imparable. |
| `n-partido-unax` | M | Tanto de partido para Otxoa. |
| `n-falla-unax` | M | Se le escapa a Otxoa. |
| `b-unax-1` | E | Unax Otxoa es de Lekunberri. «Harria», la piedra: así lo llaman en los frontones. |
| `b-unax-2` | E | Es de las estrellas de la pelota: muy pocos le han ganado un partido. |

### Ainhoa Lasa, «Txori» (Isaba)

| Clave | Voz | Texto propuesto |
|---|---|---|
| `n-presenta-a-ainhoa` | M | Por un lado, Ainhoa Lasa, «Txori», de Isaba. |
| `n-presenta-b-ainhoa` | M | Y enfrente, Ainhoa Lasa, «Txori», de Isaba. |
| `n-saque-ainhoa` | M | Saca Lasa. |
| `n-tanto-ainhoa` | M | ¡Tanto para Lasa! |
| `n-remonta-ainhoa` | M | ¡Lasa le da la vuelta al marcador! |
| `n-racha-ainhoa` | M | Lasa está imparable. |
| `n-partido-ainhoa` | M | Tanto de partido para Lasa. |
| `n-falla-ainhoa` | M | Se le escapa a Lasa. |
| `b-ainhoa-1` | E | Ainhoa Lasa es de Isaba. «Txori», el pájaro: así la llaman en los frontones. |
| `b-ainhoa-2` | E | Es de las estrellas de la pelota: muy pocos le han ganado un partido. |

### Jon Iturralde, «Ezkerra» (Estella)

| Clave | Voz | Texto propuesto |
|---|---|---|
| `n-presenta-a-jon` | M | Por un lado, Jon Iturralde, «Ezkerra», de Estella. |
| `n-presenta-b-jon` | M | Y enfrente, Jon Iturralde, «Ezkerra», de Estella. |
| `n-saque-jon` | M | Saca Iturralde. |
| `n-tanto-jon` | M | ¡Tanto para Iturralde! |
| `n-remonta-jon` | M | ¡Iturralde le da la vuelta al marcador! |
| `n-racha-jon` | M | Iturralde está imparable. |
| `n-partido-jon` | M | Tanto de partido para Iturralde. |
| `n-falla-jon` | M | Se le escapa a Iturralde. |
| `b-jon-1` | E | Jon Iturralde es de Estella. «Ezkerra», el zurdo: así lo llaman en los frontones. |
| `b-jon-2` | E | Es de las estrellas de la pelota: muy pocos le han ganado un partido. |

### Nora Eraso, «Tximista» (Sangüesa)

| Clave | Voz | Texto propuesto |
|---|---|---|
| `n-presenta-a-nora` | M | Por un lado, Nora Eraso, «Tximista», de Sangüesa. |
| `n-presenta-b-nora` | M | Y enfrente, Nora Eraso, «Tximista», de Sangüesa. |
| `n-saque-nora` | M | Saca Eraso. |
| `n-tanto-nora` | M | ¡Tanto para Eraso! |
| `n-remonta-nora` | M | ¡Eraso le da la vuelta al marcador! |
| `n-racha-nora` | M | Eraso está imparable. |
| `n-partido-nora` | M | Tanto de partido para Eraso. |
| `n-falla-nora` | M | Se le escapa a Eraso. |
| `b-nora-1` | E | Nora Eraso es de Sangüesa. «Tximista», el rayo: así la llaman en los frontones. |
| `b-nora-2` | E | Es de las estrellas de la pelota: muy pocos le han ganado un partido. |

### Beñat Zubiri, «Hormetxe» (Altsasu)

| Clave | Voz | Texto propuesto |
|---|---|---|
| `n-presenta-a-benat` | M | Por un lado, Beñat Zubiri, «Hormetxe», de Altsasu. |
| `n-presenta-b-benat` | M | Y enfrente, Beñat Zubiri, «Hormetxe», de Altsasu. |
| `n-saque-benat` | M | Saca Zubiri. |
| `n-tanto-benat` | M | ¡Tanto para Zubiri! |
| `n-remonta-benat` | M | ¡Zubiri le da la vuelta al marcador! |
| `n-racha-benat` | M | Zubiri está imparable. |
| `n-partido-benat` | M | Tanto de partido para Zubiri. |
| `n-falla-benat` | M | Se le escapa a Zubiri. |
| `b-benat-1` | E | Beñat Zubiri es de Altsasu. «Hormetxe», el muro: así lo llaman en los frontones. |
| `b-benat-2` | E | Es de las estrellas de la pelota: muy pocos le han ganado un partido. |

### Itziar Ostiza, «Erregina» (Tudela)

| Clave | Voz | Texto propuesto |
|---|---|---|
| `n-presenta-a-itziar` | M | Por un lado, Itziar Ostiza, «Erregina», de Tudela. |
| `n-presenta-b-itziar` | M | Y enfrente, Itziar Ostiza, «Erregina», de Tudela. |
| `n-saque-itziar` | M | Saca Ostiza. |
| `n-tanto-itziar` | M | ¡Tanto para Ostiza! |
| `n-remonta-itziar` | M | ¡Ostiza le da la vuelta al marcador! |
| `n-racha-itziar` | M | Ostiza está imparable. |
| `n-partido-itziar` | M | Tanto de partido para Ostiza. |
| `n-falla-itziar` | M | Se le escapa a Ostiza. |
| `b-itziar-1` | E | Itziar Ostiza es de Tudela. «Erregina», la reina: así la llaman en los frontones. |
| `b-itziar-2` | E | Es de las estrellas de la pelota: muy pocos le han ganado un partido. |

