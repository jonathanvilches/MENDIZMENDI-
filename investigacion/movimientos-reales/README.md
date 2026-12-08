# Movimientos de pelota sacados de vídeos reales

Esqueleto fotograma a fotograma (MediaPipe, `tools/pose-video.mjs`) de golpes de pelotaris de verdad, recortado al golpe
(`tools/pose-golpes.py`). Es la referencia para afinar en Blender los movimientos de Meshy de los pelotaris nuevos:

    python tools/blender/pose-a-esqueleto.py -- personaje.glb investigacion/movimientos-reales/<golpe>.json salida.glb [carpeta_render]

Lo que se ha aprendido (17 nov):
- Lo mejor es un vídeo de cerca, de frente o de lado, con el cuerpo entero dentro: la volea de Erik Jaka sale casi igual.
- De espaldas una sola imagen no dice bien hacia dónde gira el cuerpo (con los brazos arriba los hombros se ven
  estrechos y parece girado). El paso a Blender lo compensa con reglas del cuerpo: la forma se toma de la imagen y la
  profundidad de la longitud de cada hueso; el pecho sólo gira lo que da la cintura (menos con los brazos arriba); la
  rodilla sólo dobla hacia delante; de espaldas la cabeza va derecha mirando al frente; la muñeca, firme.
- Lo que cae fuera de la imagen se lo inventa el detector aunque diga verlo al 99 %: no se usa, se rellena.
- Posturas humanas (el autor: «lo que me mandas se rompería huesos»): cada articulación tiene su límite en grados
  (rodilla y codo sólo hacia un lado y hasta 150°, cadera, hombro, muñeca, tobillo, columna en tres tramos, cuello y
  cabeza), el tobillo y los dedos del pie son bisagras (la dirección del pie la marca la cadera), la pelvis acompaña
  sólo media inclinación del tronco y la clavícula sube cuando el brazo pasa de la horizontal. Al acabar, el script
  dice cuántas veces y cuánto ha tenido que corregir cada hueso. Y fuera los fotogramas imposibles (tronco tumbado
  más de 70° o media vuelta de un fotograma a otro): se rellenan con los de al lado.
- El modelo grande de MediaPipe (`MODELO=pose_landmarker_heavy.task`) es bastante más preciso que el ligero del juego.
- (18 nov) El codo y la rodilla se limitan contando desde el brazo y la pierna **rectos**, no desde el reposo del
  esqueleto: el de Meshy trae el codo doblado ~28° (la chica, una rodilla 32°) y, contado desde ahí, el brazo no se
  estiraba nunca. En la derecha de Tabar el brazo sube recto por encima de la cabeza y ahora sale recto.
- (18 nov) De espaldas y de perfil, en el armado el brazo de Tabar no está vertical: va a unos 45° hacia la cámara (su
  lado derecho), con el tronco inclinado hacia delante; en el vídeo parece vertical por la perspectiva. La longitud de
  cada hueso en la imagen lo confirma (nunca se ve más largo de lo que mide).

| Archivo | Fuente | Golpe | fps | Fotogramas |
|---|---|---|---|---|
| `irribarria-gancho.json` | Irribarria, partido (de lado, lejos, dos jugadores; poco fiable) | gancho | 30 | 40 |
| `jaka-golpe-por-arriba.json` | Erik Jaka, entrenamiento en Beasain (móvil cerca, **en la contracancha**, mirando a la pared izquierda: el frontis, a la derecha de la imagen; gira mucho siguiéndole. No está en espejo) | derecha, por encima de la cabeza: espera de lado con el pecho al móvil, paso largo hacia el frontis. **El golpe alto del juego desde el 6 dic** (golpes-reales.mjs, con la vista de cada fotograma) | 30 | 51 |
| `jaka-izquierda-por-arriba.json` | Erik Jaka, el mismo vídeo (4,5 s; modelo grande) | **mal apuntado: es con la derecha**, a la altura del hombro y de espaldas al móvil; se tomó por «de frente» y salía como izquierda | 30 | 51 |
| `jaka-salto.json` | Erik Jaka, entrenamiento (lejos, con rótulo encima; poco fiable) | golpe en salto (los fotogramas del salto los confunde el detector) | 30 | 44 |
| `tabar-derecha-1.json` | Elpelotari Tabar, técnica (de espalda, cerca; modelo grande de MediaPipe) | golpe normal de derecha | 30 | 51 |
| `tabar-derecha-2.json` | Elpelotari Tabar, técnica (de espalda, cerca; modelo grande de MediaPipe) | golpe normal de derecha | 30 | 51 |
| `tabar-derecha-3.json` | Elpelotari Tabar, técnica (de espaldas, cerca; grabación que pasó el autor el 18 nov; modelo grande) | golpe normal de derecha: el brazo recto por encima de la cabeza, el tronco inclinado, latigazo hasta la rodilla | 30 | 51 |
| `tabar-izquierda-2.json` | Elpelotari Tabar, técnica (la misma grabación) | golpe normal de izquierda, de verdad (no en espejo) | 30 | 51 |
| `tabar-izquierda.json` | Elpelotari Tabar, técnica (de espalda, cerca; modelo grande de MediaPipe) | golpe normal de izquierda (OJO: en la preparación el jugador está medio fuera del encuadre; sólo vale el final) | 30 | 51 |
| `tele-azul-por-arriba.json` | Partido profesional en la tele (de espalda, lejos) | derecha por arriba | 15 | 25 |
| `altuna-saque.json` | Altuna III, semifinal del Manomanista 2025 (Frontón TV): la cámara baja **en la contracancha**, mirando a la pared izquierda (el frontis, a la derecha; los cuadros bajan hacia la derecha), girando unos 19° con él (6 dic 2026; modelo grande) | el golpe del saque, después del bote: de lado, con el pecho a la cámara; brazo derecho arriba y atrás, golpe de abajo arriba a la altura de la cadera girando hacia el frontis | 25 | 27 |
| `rekalde-saque.json` | Rekalde, saque contra Bakaikoa (vídeo que pasó el autor; el móvil en la grada mirando a la pared izquierda, el frontis a la derecha; modelo grande, búsqueda en trozos ampliados: el color de la camiseta no vale, la pared es azul) | **el saque del juego desde el 7 dic, calcado**: brazo atrás y arriba por detrás —el armado, 45—, latigazo y golpe abajo delante del pie —51—; vale hasta el 56 (luego la cámara gira y el detector se va al juez) | 30 | 84 |
| `tele-rojo-derecha-hombro.json` | Partido profesional en la tele (de espalda, lejos) | derecha a la altura del hombro | 15 | 25 |

Los vídeos comparados (real al lado del pelotari del juego) están en `entrega/movimientos-reales/`.

**Ojo con la cámara** (6 dic 2026, el autor: «míralo todo bien… que si no, confundes las perspectivas y los ángulos y luego el
saque queda raro»). Antes de pasar un vídeo al juego, mirar dónde está la cámara respecto al frontón: los números de los
cuadros de la pared izquierda bajan hacia el frontis, y la tele y los móviles suelen estar en la contracancha mirando a la
pared izquierda, con el frontis a un lado de la imagen, no delante. Y si la cámara gira siguiendo al pelotari, medir cuánto
(las rayas del suelo o los postes de los cuadros) y quitarlo: `camara` en `tools/golpes-reales.mjs`. El saque de Altuna y el
golpe por arriba de Jaka estaban pasados como si la cámara estuviera en el frontis: el brazo salía hacia el lado, los brazos en
cruz y el golpe de lado; y la herramienta les cambiaba izquierda y derecha al quedarse de espaldas (`seGira`).

**Calcar** (7 dic 2026, noche; el autor: «Imita los golpes de las referencias. Hay que calcar los golpes. Movimientos de todas las
partes del cuerpo»). La derecha (`tabar-derecha-3`), la izquierda (`tabar-izquierda-2`) y el saque (`rekalde-saque`) del pelotari
nuevo son el esqueleto del vídeo tal cual, a su ritmo, sin nada encima (`pelotaMoves.js`, LOS GOLPES CALCADOS). Dos cosas que
hay que corregir al pasarlo al cuerpo del juego, porque si no se aleja del vídeo aunque los números sean los mismos: el tronco
—la herramienta da el giro del pecho entero y el juego lo reparte entre la pelvis y la espalda: se mide y se gira la pelvis lo que
falta, con las manos en su sitio— y los pies, contados desde debajo de la cadera. Se comprueba con la misma cámara que el vídeo:
el ángulo de cada parte del cuerpo en el juego y en el vídeo, fotograma a fotograma (en la derecha, el tronco a 5°, las manos a
5° y las piernas a 8-21°).

**La izquierda, la derecha en espejo; y el cuello** (7 dic 2026, noche; el autor: «El de derecha, bueno, no está mal, pero el de
izquierda no está bien»; «añadir movilidad al cuello… Tiene un ligero movimiento, pero no se deforma»). Ningún vídeo trae una
izquierda entera y limpia: la de Tabar (`tabar-izquierda-2`) no convencía, y la de Altuna III en la final, de la tele y de lejos,
salía rota (la cabeza girada 100° sobre el pecho y, al taparle Laso, las rodillas al suelo; no se guarda). La izquierda del
juego es la derecha calcada en espejo, con el pie derecho delante. Y el cuello y la cabeza del vídeo, sumados, como mucho lo que
gira una persona sin forzar (55° a cada lado, 35° arriba, 25° abajo, 10° de lado), un tercio el cuello y el resto la cabeza
(`cuelloSano`, `pelotaMoves.js`); en el partido, la cabeza que sigue a la pelota no pasa de 60° sobre el pecho (`glbChar.js`).

**Fluido, el cuello y las piernas; y el saque** (7 dic 2026, noche, más tarde; el autor: «seguir mejorando el cuello y que el golpe
sea más fluido… mucho cuidado con la posición de las piernas»; «El saque, que tenías que perfeccionarlo mucho más»). El esqueleto
de cada vídeo se alisa en el tiempo antes de usarlo (`suavizaReal`): el detector tiembla de un fotograma a otro y la cadera daba
saltos. El cuello, con tope suave (45°, 28°, 20°, 8°). La punta del pie, como mucho 35° hacia fuera sobre la cadera: la rodilla
la sigue. En el saque de Rekalde, el brazo izquierdo y el final del derecho no se toman del detector, que los daba pegados al
cuerpo (la profundidad desde la grada no se ve): el izquierdo hace de contrapeso hacia el frontis y el derecho, después de pegar,
sigue hacia delante y arriba, como en el vídeo (`brazoLibreSaque`).

**Las piernas, vivas en la derecha, la izquierda y el saque; el gancho, como estaba** (7 dic 2026, noche, ya tarde; el autor:
«Ni el gancho está bien. Antes estaba bien»; «Los únicos golpes que había que mejorar están saque y el de derecha e izquierda»;
«Las piernas están muy estáticas»). Los topes del cuello y de la punta del pie, solo en los golpes calcados (la derecha, la
izquierda y el saque): en los hechos a mano —el gancho, la volea, la cortada y las dejadas— cambiaban la postura que ya estaba
bien. Y las piernas del vídeo de técnica de Tabar son las de un pelotari que enseña el brazo: casi de pie, los pies a 15 cm y
quietos casi todo el golpe. Encima del calco, solo piernas y cadera (`conZancada`): los pies, 10 cm más abiertos cada uno, el de
delante da un paso de 14 cm hacia el frontis mientras baja el brazo —llega al suelo justo antes de pegar— y se queda plantado;
la cadera, 5 cm más baja, carga atrás al armar y pasa 8 cm adelante al pegar: la rodilla de delante se dobla y el pie de atrás se
levanta de talón. La izquierda lo hereda en espejo. En el saque de Altuna III, la profundidad es lo que peor se mide y los pasos
salían en el sitio, con los pies juntos al botar (en el partido, parado justo después de botar) y a 11 cm al pegar: ahora andando
al botar, con las rodillas algo dobladas, y una zancada de 46 cm al pegar (`conPasoSaque`). Cada pie cambia de sitio solo
mientras está en el aire: apoyado, no patina.

**El saque como Rekalde y Egiguren; la guardia; el gancho de derecha** (8 dic 2026; el autor: «No hay gancho de derecha y el
saque no está bien»; del gancho, con una captura, «no sé por qué parte de esta postura. Está mal»; del saque, «cuando botas la
pelota el cuerpo gira un poco más hacia la contracancha y luego se vuelve para golpear»; con capturas, «Esta postura no está
bien», «Estas posturas están mal»; y dos vídeos más, el saque de Rekalde y el de Julen Egiguren en Nájera). Los golpes hechos a
mano y los calcados ya no salen ni vuelven a la espera activa (agachado, los pies muy abiertos y las manos abiertas a los lados
con las palmas arriba): salen y vuelven a una guardia, con las manos delante a la altura de la cintura y las palmas hacia dentro
(`GUARDIA`); el gancho sale más erguido, con las manos delante del pecho y la cabeza arriba (`SALE_G2`). El saque: al botar, un
solo giro claro hacia la contracancha —la cadera 30°, los hombros 45°— que desenrolla hasta pegar (`giroSaque`); el último paso,
apoyado antes de armar, y el tronco más inclinado (`pieSaque`, `INCLINA_SAQUE`); le pega más abajo, a la altura de la rodilla
(`SAQUE_Y_BAJO`, game.js); el brazo izquierdo, hacia delante y abajo, sin quedarse en cruz; el derecho acaba por encima de la
cabeza, como Egiguren. Y en el partido, medido con una sonda: al botar frenaba en seco (de 3,2 m/s a casi parado en dos décimas)
y volvía a andar detrás de la pelota mientras armaba; ahora frena poco a poco hasta pegar casi parado, con la pelota botada para
quedarle a mano (`planeaSaque`), y las piernas del golpe mandan del todo del último paso al golpe: con un 13 % de las de andar, el
pie de atrás se metía 20 cm en el suelo y el de delante quedaba en el aire. Después de pegar, sigue unos pasos hacia el frontis.

**El saque, otra vez: el tronco, la cadera del golpe y la carrera de después** (8 dic 2026, mediodía; el autor: «El saque no
está bien»; antes, «Gancho de derecha eliminar»: el gancho sale siempre de izquierda, también en el zurdo). Comparado con Rekalde
a 20 imágenes por segundo y medido en el partido fotograma a fotograma (la inclinación del tronco, de la cadera a los hombros; la
cabeza, las manos y los pies): mientras botaba iba casi recto y, al plantarse para armar, el tronco caía de golpe hasta dejar la
cabeza a la altura de la cadera; pegaba todavía muy doblado; después de pegar no pasaba de 0,55 m/s, andando en el sitio; y
bajaba el brazo de arriba a la guardia por delante del pecho, con el otro también delante: los dos brazos estirados, como un
sonámbulo. Lo de caer de golpe era un fallo de glbChar.js: la cadera del golpe se mezcla con la de andar en dos partes —el giro
y la inclinación— y las dos salían siempre nada (`slerpQuaternions` con el mismo cuaternión de destino y de salida: three.js
copia primero el de partida encima), así que no entraba hasta plantarse del todo, y entonces entera en una imagen. Arreglado,
vale para todos los golpes en carrera; medido con la misma semilla, algo mejor que sin el arreglo (tirones 14,76 frente a
14,82; saltos de más de 2 cm/img², 585 frente a 606; pies en el aire, 68 frente a 71). En el saque, la mayor parte de lo que se
inclina la cadera en el vídeo la lleva la espalda (`TRONCO_SAQUE`), fuera la inclinación de más de por la mañana, una curva
suave encima (`CURVA_SAQUE`) y la cadera 10 cm más baja al pegar: agachado con las rodillas, de 14° al botar a unos 45° al armar,
unos 30° al pegar y recto al correr. Después de pegar, la velocidad se pone (no se empuja contra el freno de tu pelotari): sube
a 2,6 m/s y para en 1,1 s, metro y medio (game.js). Y los brazos, de arriba, bajan sueltos a los costados y de ahí a la guardia.

**El brazo del saque y el gancho, alto** (8 dic 2026, noche; el autor: «No ha cambiado nada», «El gancho fatal», «El saque muy
mal»). Puesto el saque de la mañana al lado del de ahora, en el contacto apenas se diferenciaban: los dos pegaban con el brazo
encogido, la mano delante del muslo y el codo atrás, o abierto al costado. El detector daba la mano del saque de Rekalde al lado de
la cadera; ahora, del armado al contacto, la mano va por su camino —arriba y atrás, abajo por el costado, estirado, y por delante
del pie de delante— (`SAQUE_BAJA`, contada en el pecho, que va inclinado; un poco más allá de donde llega, para que el brazo vaya
recto), y el tronco algo más doblado al pegar. Visto desde cuatro lados en la página de posturas, con cámaras que lo siguen, y en el
partido: pega con el brazo estirado barriendo desde atrás. El gancho pegaba a la altura de la cara, con el brazo casi horizontal
hacia delante: contadas desde el hombro, la mano armaba 20 cm por encima y tocaba a 14 (en el cuerpo nuevo, el hombro está a
1,04 y el brazo mide 0,39; `codo` pone la mano a la distancia del codo doblado en la dirección que se le da). El gancho es de aire y
alto, y la pelota sale de arriba abajo hacia la contracancha: ahora arma con la mano por encima del hombro, toca por encima y
delante de la cabeza y baja cruzando hasta la cintura del otro lado. En el partido, la mano la lleva a la pelota el ajuste de
encima (`post`), así que en los ganchos más bajos baja a buscarla.

**El saque sencillo, el gancho de la animación y la estabilidad** (8 dic 2026, noche). El autor: «Sacas con la pelota en la
mano derecha, haces la carrerilla, botas, golpeas dando un giro con la cadera, el golpeo es normal, y golpeas hacia la izquierda»;
«el brazo no gira tanto… la pelota desde el principio siempre se lleva bien agarrada en la mano». El saque ya no sale del vídeo
de Altuna III: está hecho a mano (`SAQ_BOTA`, `SAQ_PREP`, `SAQ_ARMA`, `SAQ_BAJA`, `SAQ_IMP`, `SAQ_SIG`; el de antes, con
SIN=__saqueViejo): bota agachado con la pelota agarrada, arma sin girar el brazo y pega normal, girando la cadera hacia la
izquierda. El gancho, de izquierda, como en la animación 3D de Unai Laso que pasó el autor: ve venir la pelota, arma la mano
alta y doblada, la suelta y barre de izquierda a derecha hasta acabar casi en el otro lado, con el brazo que sigue todo el
recorrido; y después de cada golpe, un instante en el final y vuelta a la guardia, por si hay que volver a pegar.
Y la estabilidad. El autor: «nuestros movimientos están genial, pero hay que perfeccionarlos un poco. Hay que perfeccionar el
movimiento de las piernas, la estabilidad… hay que hacer un híbrido». Medido en la página de posturas: la espera ya tenía la
base ancha (los pies a 1,38 veces la anchura de los hombros, como en la animación) y las rodillas no se cerraban. Lo que se
apartaba de la animación estaba en los golpes: allí el tronco va casi derecho y baja la cadera; aquí se doblaba el tronco —53°
en el sotamano, 51° al acabar la derecha— y la cabeza bajaba hasta 74 cm del suelo; en la derecha, además, las piernas iban casi
rectas y la cadera, 4 cm más alta que en la espera. Ahora (`estable`, al cocer cada golpe; SIN=__sinEstable, como antes), de lo
que el tronco se dobla hacia delante más que en la espera se quita un 35 % y la cadera baja en proporción, y en los calcados
baja además 6 cm: sotamano 53° → 39° y la cabeza 7 cm más arriba; cortada 44° → 32°; derecha 51° → 44° con la cadera 9 cm más
baja y las rodillas dobladas. El gancho y la volea, que ya iban derechos, igual. En el partido (semilla 7) sale como antes:
tirones 14,57 de media (antes 14,76), ninguno de más de 80, ningún pie que resbala; saltos del cuerpo de más de 2 cm/img², 612
frente a 585.
Y la mano derecha en el gancho de izquierda (el autor: «no me gusta cómo se queda la mano derecha. Recuerda que todo tienen que
ser posturas humanas reales, normales, lógicas»). Medida en el pecho: al pegar se abría en horizontal hacia atrás y, después,
se quedaba con el codo doblado a 90° y metido 12 cm por detrás del pecho. Ahora se abre un poco al costado al pegar, para
equilibrar, y cae suelta junto a la cadera: la mano 44 cm por debajo del hombro, el codo debajo de él y casi estirado (140°).
Y el brazo izquierdo del saque (el autor, después de jugar: «el brazo izquierdo lo tiene que tener más relajado»). Iba todo el
saque con el codo doblado en ángulo recto (88° a 107°) y la mano delante del pecho, y al pegar se iba atrás con el codo 15 cm
por detrás del cuerpo. Ahora cuelga junto a la cadera, un poco por delante, a unos 40 cm por debajo del hombro y con el codo
casi estirado (130° a 150°), y al pegar se abre algo con el giro de la cadera, sin subir. En la carrerilla, como al trotar.

**Los golpes en el partido: la pelota sale de la mano y a su ritmo** (8 dic 2026, noche). El autor: «que se vea en los golpes de
un partido real todos los movimientos completos, que se vean claros. Y que la pelota salga de la mano justo en el golpeo»; «los
golpeos tienen que verse con el mismo ritmo y velocidad que los de un partido de pelota normal»; «lo bonito de la pelota es el
contacto de la mano con la pelota, con los tacos». Medido en un partido de verdad, golpe a golpe (la palma contra el sitio
donde sale la pelota, en la imagen del golpe): la derecha y el saque, bien, a 5-20 cm; la sotamano, la cortada y las dejadas,
a 50-150; de media, 51-58 cm; y uno de cada tres golpes sin armado. Las causas: 1) el pelotari bajaba una derecha y en las
últimas imágenes el partido decidía sotamano —la pelota llegaba más baja—; en el contacto se cambiaba de golpe y la sotamano
entraba desde el impacto, sin peso; 2) la sotamano se daba corriendo, con las piernas de correr y la cadera a 90 cm; 3) esos
golpes tienen la mano 50-65 cm por delante de los pies y el juego coloca al pelotari con la pelota a 25; 4) la mano solo se
llevaba a la pelota a menos de 45 cm. Ahora (glbChar.js): si el pedido es de la misma mano y familia que el armado, sigue el
armado; si la pelota llega de otra manera mientras baja, el golpe cambia en el mismo punto de su bajada, fundiéndose; en los
golpes de abajo se agacha también corriendo, desde el armado; el cuerpo se desplaza hasta 70 cm para que la mano del golpe
llegue al sitio del golpe (`ajustaGolpe`, con el sitio que calcula el juego, st.cpW, match.js); la mano va a la pelota desde 14
centésimas antes y, en el contacto, entera hasta 40 cm. Tú, al pulsar, armas el golpe del sitio donde vas a encontrar la pelota
(interceptFor), no del de la pelota en ese momento. El ritmo: el armado va de 0,85 a 1,3 veces su velocidad y la bajada de 0,85
a 1,25 —antes, de la mitad a tres veces—; y el final y su instante quieto se ven siempre enteros antes de salir corriendo.
Medido con la misma semilla: palma-pelota al salir, 23 cm de media (antes 51-58); tirones 14,5 de media, ninguno de más de 80,
ningún pie que resbala. SIN=__sinAjusteGolpe, __sinAgacha, __sinCambiaBajando, __sinManoAntes, __sinSigueArmado, para comparar.
La herramienta: scratchpad, sonda-contacto.mjs (cada golpe del partido, con la palma, el punto, el armado y el final).

**Piernas con flexión, saque con la pelota agarrada y la vuelta a su sitio** (8 dic 2026, noche). El autor, después de jugar:
«es como si no tuviera flexibilidad en las piernas, ni en las rodillas, ni en los tobillos… las piernas, aparte de correr, dan
potencia, apoyo»; «cuando hace el saque no lleva la pelota agarrada en la mano, la lleva como volando»; «después de terminar un
tanto, los pelotaris se quedan como en posición como de defensa así estáticos». 1) Quitado lo que abría las piernas en las
posturas raras de su captura (el agachado de los golpes bajos a la carrera, el ajuste que estiraba el cuerpo hacia el sitio
del golpe y la bajada de cadera de la estabilidad) y, al moverse —corriendo, andando o de lado—, la cadera baja de 5,5 a 7,5
cm y cada pie sigue en su sitio con su pierna: rodilla y tobillo doblados, como un pelotari, que se mueve agachado y con apoyo
(`glbChar.js`, `_flexiona`; SIN=__sinFlexion). 2) En el saque, la pelota va pegada a la palma todo el rato, también en la
carrerilla (la ponía un fotograma tarde y antes de los últimos ajustes del cuerpo: medido, 6 cm de la palma a la pelota, igual
que la mano dibujada). 3) Al acabar el tanto, como en los vídeos de Altuna III – Laso (vuelven andando a su sitio, mirando hacia
donde van, frotándose las manos o con las manos en la cadera; no corre ninguno): el que pierde a los 0,7 s y el que gana a
los 1,3, tras celebrarlo, echan a andar a 1,7 m/s hacia su sitio del saque siguiente, de cara adonde van; al ir a sacar, lo que
les queda, al trote (2,6 m/s; antes, quietos en guardia y luego esprintando a 6,2). La prueba: scratchpad, vuelta-ver.mjs.

**La charla con el botillero entre tantos** (8 dic 2026, noche). El autor: «para dar más dinamismo al juego… entre tantos, se
puede levantar un botillero y acercarse un poco sin entrar dentro del campo de juego… darle un consejo y volverse a su sitio
y sentarse»; «aunque los apliques al personaje de ahora no pasa nada porque te servirán para aplicarlos a los futuros
personajes nuevos». Cuando tu botillero tiene algo que decirte (lo que el rival te ha leído o la racha de tantos perdidos) y
hay contracancha: se levanta de su silla, anda hasta la raya por fuera de la cancha, espera a tu pelotari —que se desvía
andando hacia él— y le habla, con su gesto de hablar y su burbuja; luego vuelve a su silla y se sienta, y tu pelotari sigue a
su sitio para el saque, que le espera. Como mucho una vez cada tres tantos; si no se puede (por parejas, sin contracancha, en
el descanso, en pleno juego), su burbuja sola. Sin animación de levantarse ni de sentarse en la figura (la sentada es su
postura de la grada y la de pie, otra): se funden en casi medio segundo mientras la de pie sube o baja un palmo. Todo en
`game/fronton.js` (charlaBotillero) y `pelota/match.js` (charla), con la figura que tenga cada botillero: sirve igual para los
nuevos. La prueba: scratchpad, charla-ver.mjs.
