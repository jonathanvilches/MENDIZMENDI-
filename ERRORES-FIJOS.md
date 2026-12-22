# Errores fijos

El autor, 20 dic 2026: «Hay errores que se repiten. Por favor, ancla los errores para que no vuelvan a pasar. Soluciónalos y márcalos
como fijos para no volver a repetirlos».

Cada error de esta lista ya se arregló y tiene una prueba que lo vigila. **Nada se publica sin pasarlas todas** (CLAUDE.md, regla 5):

- Sin navegador: `node tools/errores-fijos.mjs` → tiene que acabar con `fijos: todo correcto`.
- En pantalla, con la web compilada (`WEB=1 npx vite build`) servida en el puerto 5190: `node tools/prueba-botones.mjs`,
  `node tools/prueba-final.mjs`, `node tools/prueba-fijos.mjs`, `node tools/prueba-carga.mjs`, `node tools/prueba-rey.mjs` y `node tools/prueba-ritmo.mjs` → las
  seis tienen que acabar con `mal []` y `errores []`.
- La app de las tiendas (CLAUDE.md, regla 8), con el puerto 5190 ya libre: `cd tiendas && node preparar-web.mjs && node probar-web.mjs`
  → tiene que acabar con `FIN 0` (las tres pruebas «bien» y ningún archivo que falte).

Si una falla, se arregla el juego, no la prueba. Y cuando el autor vea un error por segunda vez, se apunta aquí con su prueba.

| # | Error (lo que vio el autor) | Cuándo | Dónde se arregló | La prueba que lo vigila |
|---|---|---|---|---|
| 1 | El juego se queda parado o se reinicia al acabar el partido | 1, 6, 16 y 20 dic (publicación 179) | `game/fronton.js`, `vuelve()` | `prueba-final` (acaba un partido libre, uno del rey de la pista y uno a medias, y en los tres vuelve al menú y empieza otro) |
| 2 | Un nombre sin declarar rompe el juego al jugar (el «reyIds» de la 179, el banco de los talleres) | 20 dic | `game/fronton.js`, `game/townActividades.js` | `sin-declarar` (en `errores-fijos`) |
| 3 | Botones del partido que no responden: el descanso, la pausa, el golpe | 19 dic | `pelota/match.js`, `pelota/hud.js` | `prueba-botones` (cada botón con el dedo y con el ratón, y un rato tocando al azar) |
| 4 | Asoma la pantalla de carga de Herriz Herri en Herri Pilota | 14 dic y después dos veces más | `web/`, `game/` | `prueba-carga` C2 (del menú al frontón de otro pueblo) |
| 5 | Errores al cargar la web en el ordenador o en el móvil | — | — | `prueba-carga` C1 (1280×720 y 844×390, por la dirección de Herri Pilota) |
| 6 | No acierta a la pelota aunque pulse el botón | 20 dic | `pelota/game.js`, `BOTON_WIN`, rescate y `GRACIA` | `pelota-acierto` (en `errores-fijos`): de las pelotas que pasan a su alcance, golpea casi todas aunque suelte hasta 0,3 s antes o después |
| 7 | Sombras sueltas junto a los botilleros y en la cancha sin nadie encima | 20 dic (publicación 181) | `actors/glbChar.js`, `repasaSombras` | `prueba-fijos` F1 (ninguna sombra con su figura escondida ni lejos de sus pies; ninguna al volver al menú) |
| 8 | Se aprieta los tacos mientras lleva o bota la pelota | 20 dic | `game/fronton.js`, `tic`; `pelota/match.js`, `st.conPelota` | `prueba-fijos` F2 (ningún gesto de entre tantos con la pelota; y pedido a propósito con la pelota, lo deja) |
| 9 | Pasos laterales raros: de cara al frontis y de lado, con las piernas andando de frente | 20 dic | `pelota/match.js`, `LAT_V`; `actors/glbChar.js` | `prueba-fijos` F3 |
| 10 | El que gana desaparece y aparece al celebrar | 20 dic (publicación 181) | `actors/glbChar.js`, `caderaDelBaile` | `prueba-fijos` F4 (bailando, la cadera a menos de 1 m de su sitio) |
| 11 | Al dar la mano, el brazo atraviesa el cuerpo | 20 dic (publicación 181) | `pelota/match.js`, `pasoManos` y `manoIK` | `prueba-fijos` F5 (con la mano tendida, los dos de frente) |
| 12 | El rey de la pista: rotación, coronas y saque antes de tiempo | 20 dic (publicación 179) | `pelota/reyPista.js`, `pelota/match.js` | `pelota-rey` (en `errores-fijos`) |
| 13 | El reglamento: faltas, pasas y la pelota que llega al rebote | 18 y 19 dic | `pelota/rules.js`, `pelota/game.js` | `reglas-test` (en `errores-fijos`) |
| 14 | Los frontones con las medidas del reglamento | 19 dic | `pelota/rules.js`, `pelota/court.js` | `pelota-frontones-juego` (en `errores-fijos`) |
| 15 | El rey de la pista: los jueces se quedan en medio de la cancha | 20 dic, noche | `pelota/match.js`, `habraFila` (sin fila de salida en el rey, que no tiene sorteo) | `prueba-rey` R1 (al empezar a jugar, los dos jueces en sus sillas, fuera de la cancha) |
| 16 | El rey de la pista: el pase para sacar del rival que entra, mal (la pelota flotando lejos de su mano y el brazo quieto) | 20 dic, noche | `pelota/match.js`, `olvidaFigura` (los huesos guardados eran los del que salía) | `prueba-rey` R2 (tras el cambio de rival, la pelota a menos de 30 cm de su mano al llevarla y al balancear, y el brazo balanceando) |
| 17 | La app de las tiendas se queda atrás de la web o deja de ser igual: leyendas o portada distintas, una leyenda con nombre o cara de un pelotari de verdad, la versión de Android y la de iOS distintas, el identificador de la app cambiado | 21 dic (el autor: «vayas actualizando a la par») | `src/data/leyendas.js`, `tiendas/` | `tienda-fija` (en `errores-fijos`) y `tiendas/probar-web.mjs` (la app compilada: carga, partido completo y el rey de la pista, sin archivos que falten) |
| 18 | En el ordenador, el brazo de un pelotari que crece hasta hacerse gigante, brazos que se quedan doblados y parpadeos | 22 dic (el autor, con capturas y vídeos: «muchísimos errores en la versión ordenador», «que esto no vuelva a ocurrir») | `actors/glbChar.js`, `_sinTirones` (el suavizador, por tiempo y no por imágenes) y la mano a la pelota (`enImpacto`, `manoA`, `cuantoVa`) | `prueba-ritmo` R1 a R5 (a 60, 120, 144 y 240 imágenes por segundo; con `ROTO=1` tiene que salir mal) |
| 19 | La pelota del saque que sale y entra de la mano | 8 y 9 dic, y 22 dic | `actors/glbChar.js`, `bolaAhora`; `pelota/match.js`, `bolaEn` y el bote del saque (una sola pieza la coloca, al final) | `prueba-ritmo` R6 (a menos de 5 mm de su sitio entre los dedos mientras la lleva) |
| 20 | El móvil que hace de mando enseña «En el pueblo» en Herri Pilota | 22 dic (el autor: «Aún sale esto. Hay que desvincular un juego de otro») | `mando/contextos.js`, `public/mando/movil.js` | `prueba-carga` C3 |
| 21 | Un pelotari repetido: tu compañero de parejas o un rival con la misma cara que el pelotari con el que juegas | 22 dic (el autor: «cuidado con el parejas, que se repite el jugador y está mal») | `pelota/estiloPelotari.js`, `caraDe`; `game/torneo.js`, `torneo` y `ponPelotari`; `game/fronton.js`, `makeMates` | `pelota-caras` (en `errores-fijos`) |
| 22 | Un botillero que da un salto con los brazos la primera vez que se le ve sentado | 22 dic | `game/fronton.js`, `makeBotilleros` (entra en la escena ya con su postura, `enderezaSentado`) | `prueba-ritmo` R5 |
| 23 | Un brazo que salta 30° de golpe porque se pierde el giro del hombro —al levantarse de la estirada, medio metro en una imagen; también en el saque, el besagain, el sotamano y las celebraciones— | 22 dic (el autor: «había muchísimos parpadeos», «no quiero parches, quiero soluciones reales») | `actors/glbChar.js`, `_crudo` (el hombro, el brazo y la cabeza vuelven a lo que dejó el movimiento antes de seguir) | `prueba-ritmo` R7 (cada movimiento, solo y sin el alisado que lo tapaba) |
| 24 | Un gesto que al acabar vuelve a empezar un instante | 22 dic | `actors/glbChar.js`, `play` y `playOnce` (lo que se pide una vez se queda en su última postura) | `prueba-ritmo` R7 |
| 25 | El pie que da un respingo en cada zancada al esprintar, en los pasos de lado o al andar | 22 dic (el autor: «que todos los movimientos sean lo más fluido y armónico posible, evitando movimientos robóticos») | `actors/glbChar.js`, `cierraVuelta` | `prueba-ritmo` R8 (cada vuelta acaba donde empieza) |
| 26 | La figura y los brazos que van y vienen de golpe con el juego a saltos —en el ordenador, un brazo cruzaba medio metro de una imagen a otra— | 22 dic (el autor: «que esto no vuelva a ocurrir») | `actors/glbChar.js`, `_sinTirones` (el tirón se gasta con un muelle exacto, igual a cualquier velocidad) y el ritmo del paso, que ya no cambia de golpe | `prueba-ritmo` R4 y R5, a 60, a 144 y a trompicones |
| 27 | Con la pelota al fondo, la cámara sube y mira desde arriba: no se ve el frontis para golpear | 22 dic (publicación 197) | `pelota/match.js`, `encuadra` y `ALTO_FRONTIS` | `prueba-fijos` F6 (el frontis hasta 7 m y tus pies, en el móvil y en el ordenador) |
| 28 | La grada se levanta y aplaude todo el rato por el golpe estrella | 22 dic (publicación 197) | `pelota/match.js`, `empuje` | `prueba-fijos` F8 |
| 29 | Las caras del marcador, descentradas y de distinto tamaño en su aro | 22 dic (publicación 197) | `ui/caraAro.js` | `prueba-fijos` F7 |
| 30 | El joystick a la derecha no saca el gancho de aire (o la cortada al ancho tras el bote) | 22 dic (publicación 197) | `pelota/game.js`, `GANCHO_TU` y `anchoTu` | `pelota-gancho` (en `errores-fijos`) |
| 32 | El gancho sale flojo —más despacio cuanto más a la derecha se apunta— y siempre al mismo sitio, junto a la raya; y la cortada al ancho, bombeada | 22 dic (publicación 198; el autor: «siento que el gancho no tiene fuerza», «que se pueda dirigir bien») | `pelota/game.js`, `dianaAncho` | `pelota-gancho` (más rápido que la cortada, según la carga, y del centro a la raya con el joystick) y `pelota-repite` |
| 31 | Un juego lee, cambia o nombra lo del otro | 22 dic (el autor, dos veces: «hay que desvincular un juego de otro») | `util/clave.js` y `partida-propia` en `index.html` | `separados` (en `errores-fijos`) y `prueba-carga` C4 |
| 33 | El cuerpo del pelotari a tirones, «robótico»: se para en seco al pegar, arranca y gira a velocidad fija, y se queda clavado a mitad de giro al pasar de un paso a otro; y la estirada, que frenaba en seco contra la pared y arrancaba de un tirón, y un brazo que cambiaba de lado de golpe al mezclar dos posturas; y el latigazo del pecho cuando el golpe cambia de brazo al tocar la pelota | 22 dic (publicación 198; el autor: «todavía hay movimientos del pelotari que no son fluidos y orgánicos, son robóticos») | `actors/glbChar.js` (`_pesa`, `curvaViva`, el reloj del golpe, `acumulaFirme`, `troncoSuave`, `kt` en `avanzaGE`, `MUELLE_TRONCO`), `pelota/game.js` (`arranca`, la estirada), `pelota/match.js` (`yawJ`, `estira`) y `pelota/sinCabeza.js` | `prueba-ritmo` R9 (y R7) |
| 34 | En un monitor grande se pulsa un botón y se abre el de al lado: la pelota que hacía de cursor se dibujaba lejos de donde apuntaba el ratón (537 píxeles a 1920 de ancho) | 22 dic (publicación 198; el autor: «el botón de ajustes me lleva a frontones», «leyendas me lleva a retos», «quita el cursor de pelota») | Quitado `ui/cursorPelota.js`: la flecha de siempre. Lo que se coloque con píxeles de la pantalla, con `enCss` (`util/tele.js`) | `prueba-carga` C7 |
| 35 | Herri Pilota no se puede instalar, o al instalarla sustituye a Herriz Herri o al Mando: para el navegador eran la misma app | 22 dic (publicación 198; el autor: «no me sale la opción de instalar», «eso es importante»; y el 16 dic, «tenía instalado Herriz Herri y ahora apunta a Herri Pilota») | `vite.config.js` y `public/mando/manifest.webmanifest`: sin `id`, cada una con su dirección y su zona | `prueba-carga` C6 |
| 36 | Los bailes al ganar, y el final que sigue después del apretón de manos (el que gana bailando, las mejores jugadas) | 22 dic (publicación 198; el autor: «no quiero los bailes», «cuando se den la mano termina», «deja la celebración de levantamientos de brazos eso sí») | `pelota/match.js`, `manosFin` y `finPartido2`; `actors/glbChar.js`, `doCheer(brazos)` y sin `bailes.glb` | `prueba-fijos` F4 (nadie tiene un baile, el que gana levanta los dos brazos por encima de la cabeza y, dada la mano, el resultado en menos de 4 s y sin repeticiones) |

## Pruebas viejas que fallan desde antes

No vigilan ningún error de la lista. Fallan igual con el juego de antes de los últimos cambios, porque el juego cambió después de
escribirlas (el saque, la puntería, la fuerza). Quedan pendientes de poner al día y, mientras, no cuentan para publicar:
`pelota-saque`, `pelota-direccion`, `pelota-golpe-manual`, `pelota-potencia`, `pelota-energia`, `pelota-cansancio`, `pelota-bote`
y el atasco de `pelota-humano`. Y `pelota-joystick`, `pelota-fuerza`, `pelota-apunta`, `pelota-golpe-repite` y `pelota-game-test`,
que buscan un servidor de pruebas que ya no se usa (el puerto 5173).
