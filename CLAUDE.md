# Herriz Herri / Mendiz Mendi: reglas para todas las ventanas de Claude

El autor del juego no lee inglés: escríbele siempre en castellano.

Varias ventanas de Claude trabajan a la vez sobre este repositorio, todas en `master`. Para no pisarse:

1. **Antes de empezar y antes de subir**: `git pull --rebase --autostash origin master`, lee `COORDINACION.md` y mira
   `git log --oneline -15`. Si otra ventana ya ha hecho lo que ibas a hacer, no lo repitas: parte de lo suyo.
2. **Cada ventana, lo suyo.** `COORDINACION.md` dice qué lleva cada una y qué archivos son suyos. No edites los de otra:
   si necesitas un cambio allí, apúntalo en «Peticiones» de ese archivo y díselo al autor.
3. **Subir**: commits pequeños a `master`, con mensaje en castellano. Si al subir hay conflicto en un archivo que no es
   tuyo, quédate con lo que hay en `master`.
4. **Publicar la web** (`docs/` y la rama `main`, que es lo que ve el autor en el móvil) lo hace la ventana principal,
   cuando está dentro lo de todas. Cuando acabes algo que deba publicarse, añade una línea en «Listo para publicar» de
   `COORDINACION.md`. Si el autor te pide a ti que publiques, hazlo, pero justo antes trae lo de todas con
   `git pull --rebase --autostash origin master` y apunta en `COORDINACION.md` hasta qué commit llega lo publicado.
5. Nada entra en el juego sin haberlo visto en pantalla (ordenador 1280×720 y móvil tumbado 844×390).
   Y nada se publica sin pasar `node tools/prueba-botones.mjs` con la web compilada servida en el puerto 5190: prueba con el dedo y con
   el ratón cada botón del partido de pelota (el descanso, la pausa y sus filas, la pelota, los golpes; los de arriba, de colores también con
   «Alto contraste» puesto, que es como juega el autor) y un rato de partido tocando al
   azar. Tiene que acabar con `mal []` (el autor, 19 dic 2026: «Que no vuelva a fallar nada»).
   Ni sin pasar `node tools/prueba-final.mjs` con esa misma web: acaba un partido libre y una partida de «El rey de la pista», deja otro a
   medias desde la pausa, y en los tres vuelve al menú y empieza otro partido. Tiene que acabar con `mal []` y `errores []` (el autor,
   20 dic 2026: «Se me ha vuelto a parar»: la publicación 179 dejaba el juego parado al acabar cada partido, y ninguna prueba acababa uno).
   Ni sin pasar `node tools/sin-declarar.mjs`, que tiene que acabar con `sin declarar []`: busca en todo `src/` nombres que se usan sin
   estar declarados donde se usan (ese fallo de la 179 era uno: ni `node --check` ni el compilador los ven, y solo saltan al jugar).
   **Y nada se publica sin pasar las pruebas de `ERRORES-FIJOS.md`** (el autor, 20 dic 2026: «Hay errores que se repiten. Por favor,
   ancla los errores para que no vuelvan a pasar»): `node tools/errores-fijos.mjs` (sin navegador; incluye sin-declarar y las palabras que el autor no quiere en los textos: «dispositivo», nunca «aparato»), que acaba con
   `fijos: todo correcto`, y con la web compilada en el puerto 5190, además de las dos de arriba, `node tools/prueba-fijos.mjs`,
   `node tools/prueba-carga.mjs`, `node tools/prueba-rey.mjs`, `node tools/prueba-salto.mjs` (el móvil de mando nunca se queda conectado y sin botones, aunque la conexión salte de un camino a otro), `node tools/prueba-mandotodo.mjs` (con el móvil de mando se llega a todo: en cada pantalla, lo que se puede pulsar está en el móvil y hace algo; por partes, SOLO=pantallas, ajustes, pelotari, partido y movil), `node tools/prueba-mando.mjs` (el móvil como mando: sus botones grandes y, arriba, el menú, el descanso y la pelota como los de la pantalla del partido), `node tools/prueba-repe.mjs` (la repetición enseña lo que pasó, en cada golpe se ve la pelota en la mano, y su cortinilla lleva las franjas de mayor a menor), `node tools/prueba-rotulos.mjs` (el partido y el entrenamiento, bloque por bloque: cada cara con su foto, cada texto dentro de su sitio, sin marcos y sin nada encima de nada, en cuatro medidas y con Alto contraste, que es como juega el autor; y la velocidad de cada saque, a la vista. Por partes: SOLO=entreno, partido, rey, parejas), `node tools/prueba-menu.mjs` (el menú en el ordenador: bloques iguales, imágenes nítidas, nombres grandes y la fila de frontones con dos dedos), `node tools/prueba-perfiles.mjs` (varios perfiles en el mismo dispositivo: crear, cambiar, renombrar y borrar, en el ordenador y en el móvil, cada uno con la figura de su pelotari; lo de cada uno, aparte, y lo del dispositivo, de todos), `node tools/prueba-tuyo.mjs` (personalizar tu pelotari, arriba a la derecha y en un solo bloque con tu media: de un toque desde la portada, el menú y «Elige tu pelotari», con «Cómo vas», «Golpes» y «Partidos» en las pestañas de al lado, y al volver todo el juego —también los campeonatos empezados— con tu cara y tu nombre de ahora; en los tres tamaños), `node tools/prueba-ajustes.mjs` (los Ajustes: cada pestaña cabe entera sin bajar, en los tres tamaños, en castellano y en euskera y con alto contraste y textos grandes; todo se toca bien y se guarda), `node tools/prueba-pelotari.mjs` (crea tu pelotari: la cara, las muñequeras, las zapatillas y la suela de cada perfil, en la pantalla —el pelotari entero, en 3D y en reposo, que cambia al momento— y en el partido; y el color de las zapatillas coge la zapatilla entera y solo la zapatilla), `node tools/prueba-dos.mjs` (el uno contra uno: la carta del menú, la sala —un «versus» con los dos pelotaris, que cabe, se lee y va con la letra del juego—, el segundo jugador con su mando y no con la máquina, y un rato de partido en que los dos sacan y pegan; los botones, tocados de verdad en su centro), `node tools/prueba-estreno.mjs` (el primer día de un jugador nuevo, sin nada guardado: de la portada al primer saque de su primer partido; la carta grande no le dice «Continuar», el partido libre se llama igual de principio a fin y, mientras se espera su primer saque, se le dice cómo se saca), `node tools/prueba-idavuelta.mjs` (cada entrada del menú se abre con un toque de verdad y se vuelve con la flecha de arriba a la izquierda, en el móvil y en el ordenador), `node tools/prueba-dosmoviles.mjs` (el uno contra uno con dos páginas del mando de verdad: cada móvil mueve a su jugador y tiene sus botones; si uno se corta, el partido espera; el final habla de dos personas; y ningún botón que se vea deja de hacer lo que dice), `node tools/prueba-sinred.mjs` (sin internet: el juego ya visitado se abre, se juega un partido y el mando del móvil dice que hace falta conexión), `node tools/prueba-interrumpe.mjs` (el jugador se va y vuelve: con la pelota en juego, el partido espera en pausa y callado, y sigue donde estaba; y sin poder guardar nada, el juego se abre igual y lo avisa), `node tools/prueba-camara.mjs` («Pelota en casa»: sin permiso para la cámara se juega como siempre, con la palanca y los botones; «¡A jugar!», a la vista; y al salir la cámara se apaga), `node tools/prueba-atras.mjs` (el botón «atrás» del móvil: cierra la ventana de encima, en el partido abre la pausa, y solo desde la portada se sale), `node tools/prueba-circuito.mjs` (el campeonato por el que se empieza, de toque en toque: ganar cada ronda, cerrar el juego entre partidos y a mitad de uno y volver donde estaba, salir campeón, y quedar eliminado; y que cada pantalla diga lo que ha pasado), `node tools/prueba-retos.mjs` (los tres retos y el entreno, del menú al final y de vuelta: su ventana entera en seis tamaños, el consejo que no tapa la diana, y que cada pantalla diga la verdad), `node tools/prueba-tamanos.mjs` (cada pantalla del menú, la ventana de antes del partido, el juego, la pausa y el final, enteras en un iPad —tumbado y de pie—, en móviles bajos con la barra del navegador puesta y en móviles de pie pequeños: nada se sale, el botón que manda se ve entero y no pisa nada), `node tools/prueba-posturas.mjs` (las posturas de cada golpe en un partido: la mano en la pelota y por delante, la palma al frontis, los pies plantados, la mirada en la pelota; el saque: el codo abajo y la pelota en la mano al llevarla, pegar en marcha, sin pararse, y con la palma en la pelota al pegarle; el pase de la pelota, con la palma hacia arriba; y cada golpe en su propio clip: el codo igual con los dos brazos, el besagain con su gesto y sin subir el brazo sobre los hombros, el golpe alto con el tronco inclinado, la zancada de los bajos; la cortada, con su gesto solo hasta el pecho; ningún golpe entero al aire con la pelota lejos; con la pelota a la altura del pecho, el brazo largo; a la carrera, a la pelota baja se llega; el gesto que venía armando, hasta el final; la mano, en la pelota al tocarla; el golpe no arranca en falso —armar, deshacer y volver a armar— porque el juego dude un momento de si llega a la pelota; y al pegarle, la pelota está donde el juego le había dicho al cuerpo; y el que espera de pie a que le pasen la pelota para sacar, con los brazos caídos y las palmas hacia los muslos; la máquina deja botar la pelota que va a coger de bote y no le da a la que su cuerpo no alcanza —de aire por debajo de la volea, ni la muy alta—; el brazo que ya baja no cambia de mano al tocarla; a la pelota a un palmo del suelo, con la palma y no con la punta de los dedos; y a la pelota baja a la carrera, con el brazo largo; y la derecha y la izquierda, con el brazo de su gesto: el cuerpo se arrima hasta que la palma toca la pelota por fuera, no hasta meterla en ella; y a la pelota baja a la carrera, doblando las rodillas: la espalda no se tumba) `node tools/prueba-ritmo.mjs` (el partido a 60, 120, 144 y 240 imágenes por
   segundo y a trompicones, mirado imagen a imagen; el codo que la pared aparta, que no cambie de lado de una imagen a otra; y el golpe que llega a su impacto antes que la pelota, que la espere: ni se da por fallado ni vuelve a empezar con la pelota encima; y a toda carrera, la cadera no baja para un golpe más de lo que dejan correr las piernas, y el pie que va en el aire no pasa pegado a ella; y, toque donde toque la pelota, la mano vuelve a su golpe por un arco, sin latigazo) `node tools/prueba-verde.mjs` (las pantallas de Herri Pilota: el color que toca —el morado de base—, cada texto legible, sin bloques encuadrados, sin botones tapados por otra cosa y con el botón principal siempre a la vista; en el ordenador y, con `TAM=844x390` y `TAM=390x844`, con el móvil tumbado y en vertical), `node tools/prueba-sombras.mjs` (cada sombra, debajo de su figura: en el peloteo, la repetición, el descanso y la pausa), `node tools/prueba-jueces.mjs` (los jueces en la salida y el sorteo: la mano de la chapa no salta al subirla ni al soltarla, y la echa hacia arriba; quietos no se balancean a golpes, respiran; y su piel, con el tono de la de los pelotaris) y `node tools/prueba-fluido.mjs` (nada que pare la imagen: la cámara del sorteo no salta, en primer plano las figuras van enteras, la grada no prueba millones de triángulos con sus rayos, el juego no le pide medidas a la página en mitad de su paso, las manos dentro del cuerpo se miden igual que antes —con los mismos números— con menos trabajo y nada se calcula por primera vez con el partido en marcha), con `mal []` y `errores []`. Si una falla, se arregla el juego, no la
   prueba. Un error que el autor señale se apunta en `ERRORES-FIJOS.md` con una prueba que lo vigile, desde la primera vez (regla 10).
   Y, con el puerto 5190 ya libre, la app de las tiendas (regla 8): `cd tiendas && node preparar-web.mjs && node probar-web.mjs`, que
   acaba con `FIN 0`.
6. **Menos es más** (el autor, 20 nov 2026: «Quédate con esta frase, menos es más»). En cada pantalla, tarjeta o panel,
   solo lo que hace falta: nada de cajas dentro de cajas ni de dos cosas que digan lo mismo, y las fotos de fondo detrás
   de un velo oscuro, que se intuyan sin competir. Más imágenes que texto, sin quitar información clave.
7. **Jerarquía de letra** (el autor, 30 nov 2026: «diferentes tamaños a la tipografía y diferentes grosores para generar una
   mejor legibilidad y una mejor jerarquización del contenido»). En cada bloque, lo que manda (la cifra clave, el nombre, el
   titular) más grande y más grueso; lo secundario (rótulos, pueblo, puesto, notas), más pequeño y más fino. Nunca todo del
   mismo tamaño y peso.
8. **La app de las tiendas va a la par de la web** (el autor, 21 dic 2026: «La idea es ir actualizando el juego mientras decido
   sacarlo a la venta. Para que lo tengan en cuenta y vayas actualizando a la par»). Herri Pilota se va a vender en la App Store
   y Google Play desde `tiendas/` (`tiendas/LEEME.md`), con el mismo código que la web. **El juego es el mismo en la web y en la
   app** (el autor, 21 dic 2026: «Tiene que ser todo igual en todas las versiones»): mismas leyendas, portada, icono, textos y
   créditos. Detrás de `__TIENDA__` solo va lo técnico (sin «Instalar», sin el móvil como mando, sin service worker, la
   envoltura nativa). Todo lo que se haga en Herri Pilota tiene que valer también allí:
   - **Lo que se pide ahora es solo para Herri Pilota** (el autor, 28 dic 2026: «estos cambios que estamos haciendo actualmente solo valen para el
     juego de pelota»). Un arreglo de aquí no se lleva a las pantallas propias de Herriz Herri (`src/hub/`) aunque tengan el mismo fallo: se le dice
     al autor. Y en Herriz Herri solo hay un explorador, sin elegir personaje: los demás de `src/data/cast.js` son antiguos y no salen en el juego.
   - Nada con nombre, cara, voz o marca de una persona, club o patrocinador de verdad, ni en la web ni en la app: las leyendas son
     inventadas (`src/data/leyendas.js`) y una nueva va al final, con un id nuevo.
   - Nada que llame a servidores de fuera en la app (anuncios, estadísticas, cuentas): `nativo.js` y la política de privacidad
     (`tiendas/privacidad/`, `src/web/pilotaLegal.js`) dicen que no se recoge nada. Si algún día hace falta, se cambian antes.
   - Música, sonidos, fotos o modelos nuevos de terceros: con licencia que valga para «Herri Pilota» y vendida, apuntados en
     `legal/registro-licencias.csv` y en los créditos de `src/web/pilotaLegal.js`.
   - Si Herri Pilota empieza a usar una carpeta de `src/assets` que hoy es solo de Herriz Herri, se saca de `FUERA` en
     `tiendas/preparar-web.mjs` (`probar-web.mjs` avisa de lo que falte).
   - Quien publica la web añade una línea en `tiendas/fichas/novedades/pendientes.md` con lo que nota el jugador (corto, en
     castellano): de ahí salen las novedades de la próxima versión de las tiendas (`tiendas/nueva-version.mjs`).
   - El identificador de la app (`com.herripilota.app`) no se cambia nunca. Lo vigila `tools/tienda-fija.mjs`, dentro de
     `errores-fijos.mjs`, con las leyendas y la versión.

9. **Herri Pilota, en su morado de base; el verde queda apagado** (el autor, 24 dic 2026, después de probar el verde un día: «Creo que el verde me
   gusta porque me recuerda al frontón, pero no sé si termina de gustarme cómo queda con el azul y el rojo. No lo veo. Creo que volvería a lo que
   teníamos antes, al diseño que teníamos ya de base»). Los colores son los morados y rosas de siempre, tal como están escritos en el código. El verde
   no se ha borrado: es un interruptor, `VERDE_ACTIVO` en `tools/tema-vite.mjs` (hoy `false`); con él apagado, el compilador no toca ningún color, la
   portada, el icono y las capturas son las moradas, y `index.html` no lleva la clase `verde`. **No se enciende sin que el autor lo pida.** Si un día
   vuelve, la regla de cada color está en `src/ui/temaVerde.js` (fondos casi negros, verde neón para lo que destaca, nunca amarillo en los botones).
   Lo que salió de aquellos días y **sigue en pie con cualquier color**:
   **Que se lea** (el autor, 24 dic 2026: «tienes que tener algún contraste… porque si no queda todo demasiado plano y cuesta muchísimo leer»,
   «Me preocupa mucho el contraste de colores en las cards»): cada texto, a 4,5:1 o más con lo que tiene detrás (3:1 la letra grande); sobre una
   foto, sobre la cancha o sobre el lila claro de una carta, con su cerco oscuro.
   **Y sin marcos** (el autor, 24 dic 2026: «no quiero que lo encuadres, quiero que aproveches todo el ancho de la pantalla; no quiero que encuadres por
   bloques» y «Aplícalo para todo lo demás»): ninguna ventana ni bloque dentro de una caja con borde o con fondo propio; a todo lo ancho, separando con aire
   o con una raya fina (`src/ui/sinCajas.css`, «SIN MARCOS»). Los botones y las cartas no son marcos.
   Lo vigilan `tools/verde-fijo.mjs` (dentro de `errores-fijos.mjs`: el interruptor y todo lo que depende de él van a una) y, en pantalla,
   `tools/prueba-verde.mjs` (el color que toca, el contraste de cada texto y los marcos).
10. **Solucionar es que no vuelva** (el autor, 24 dic 2026: «Tienes que empezar a poner límites para que estos errores no se repitan y se repitan y se
   repitan. Hay cosas que hay que dejar zanjadas… Se llama solucionar el problema. Si vuelve a ocurrir es que el problema no está solucionado»). Un fallo
   que señala el autor no está arreglado hasta que se cumplen las cuatro cosas: **(a)** una prueba lo reproduce: falla con el juego tal como estaba;
   **(b)** se quita la causa, no lo que se ve: si había dos caminos para hacer lo mismo (dos maneras de colocar una sombra, dos sitios que deciden un
   tamaño), queda uno; **(c)** la prueba pasa y entra en la lista de la regla 5, y mira todos los momentos —el saque, el peloteo, la repetición, el
   descanso, la pausa, el final; el móvil y el ordenador—, no solo aquel en que se vio; **(d)** queda apuntado en `ERRORES-FIJOS.md`. Desde la primera
   vez que se ve, no desde la segunda.
11. **Un comentario nunca tapa código** (24 dic 2026). Aquí las líneas son largas y los comentarios van detrás de `//`: un comentario escrito en medio
   de una línea deja sin ejecutar todo lo que tiene detrás, y ni `node --check` ni el compilador avisan. Así estuvo un día entero sin hacerse la cuenta
   que hace que el pie siga su sitio al dar el paso (`glbChar.js`), y de ahí salía un tirón de la rodilla. El comentario va al final de la línea o en
   una línea suya, nunca en medio. Lo vigila `tools/comentario-tapa.mjs`, dentro de `errores-fijos.mjs`.
   Y en los estilos, **`:has(…)` nunca con «cualquier elemento» a la derecha** (`> *`, `> :last-child`, `> span`): obliga a repasar la página entera con
   cada cambio y para la imagen de 8 a 20 ms (fila 185). Una clase puesta desde el código. Lo vigila `tools/estilos-pesados.mjs`, también ahí dentro.

La web se compila con `WEB=1 npx vite build` (sale en `docs/`). `npx vite build` a secas hace el archivo único de descarga,
que hoy falla al empaquetar y no hace falta para publicar.
