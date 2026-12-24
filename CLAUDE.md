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
   el ratón cada botón del partido de pelota (el descanso, la pausa y sus filas, la pelota, los golpes) y un rato de partido tocando al
   azar. Tiene que acabar con `mal []` (el autor, 19 dic 2026: «Que no vuelva a fallar nada»).
   Ni sin pasar `node tools/prueba-final.mjs` con esa misma web: acaba un partido libre y una partida de «El rey de la pista», deja otro a
   medias desde la pausa, y en los tres vuelve al menú y empieza otro partido. Tiene que acabar con `mal []` y `errores []` (el autor,
   20 dic 2026: «Se me ha vuelto a parar»: la publicación 179 dejaba el juego parado al acabar cada partido, y ninguna prueba acababa uno).
   Ni sin pasar `node tools/sin-declarar.mjs`, que tiene que acabar con `sin declarar []`: busca en todo `src/` nombres que se usan sin
   estar declarados donde se usan (ese fallo de la 179 era uno: ni `node --check` ni el compilador los ven, y solo saltan al jugar).
   **Y nada se publica sin pasar las pruebas de `ERRORES-FIJOS.md`** (el autor, 20 dic 2026: «Hay errores que se repiten. Por favor,
   ancla los errores para que no vuelvan a pasar»): `node tools/errores-fijos.mjs` (sin navegador; incluye sin-declarar), que acaba con
   `fijos: todo correcto`, y con la web compilada en el puerto 5190, además de las dos de arriba, `node tools/prueba-fijos.mjs`,
   `node tools/prueba-carga.mjs`, `node tools/prueba-rey.mjs`, `node tools/prueba-mando.mjs` (el móvil como mando), `node tools/prueba-repe.mjs` (la repetición enseña lo que pasó), `node tools/prueba-menu.mjs` (el menú en el ordenador: bloques iguales, imágenes nítidas, nombres grandes y la fila de frontones con dos dedos) `node tools/prueba-posturas.mjs` (las posturas de cada golpe en un partido: la mano en la pelota y por delante, la palma al frontis, los pies plantados) `node tools/prueba-ritmo.mjs` (el partido a 60, 120, 144 y 240 imágenes por
   segundo y a trompicones, mirado imagen a imagen) `node tools/prueba-verde.mjs` (Herri Pilota, todo en verde, con cada texto legible y sin bloques encuadrados; Herriz Herri, en su morado) y `node tools/prueba-sombras.mjs` (cada sombra, debajo de su figura: en el peloteo, la repetición, el descanso y la pausa), con `mal []` y `errores []`. Si una falla, se arregla el juego, no la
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

9. **Herri Pilota va en verde; Herriz Herri, en su morado** (el autor, 23 dic 2026: «la pelota y el frontón se asocia mucho a colores como el verde…
   creo que habría que cambiar la identidad global por un verde como predominante»). El código se sigue escribiendo en los morados y rosas de siempre:
   el compilador (`tools/tema-vite.mjs`) convierte cada uno, cuando está en un texto de estilo (un `.css`, un `<style>`, un `style="…"`, un `fill="…"`),
   en una variable que en Herri Pilota vale su verde (`src/ui/temaVerde.js`, la regla: fondos y paneles → verdes casi negros, con el doble de luz como
   mucho de la que tenían en morado, para que el azul y el colorado de los pelotaris resalten; violetas de botón → verde de botón con la luz que tenían,
   para que la letra blanca se lea; lilas → gris verdoso claro; rosas, lo que destaca → **verde neón** —letra, filo, brillo y resplandor; el autor, 24 dic:
   «tienes que tener como más verdes neones, para realizar más contrastes con los verdes y los negros»—, nunca amarillo —«No me gusta eso que estás
   haciendo con ese amarillo en los botones»—; en el degradado de un botón, el rosa va al verde claro del botón; el colorado fucsia → rojo de verdad; el
   azul del pelotari azul y el dorado del nivel y los tantos no se tocan). Las cartas de los pelotaris, oscuras por dentro.
   **Y que se lea** (el autor, 24 dic 2026: «tienes que tener algún contraste con el verde porque si no queda todo demasiado plano y cuesta muchísimo
   leer»): cada texto, a 4,5:1 o más con lo que tiene detrás (3:1 la letra grande); sobre una foto o sobre la cancha, con su cerco oscuro.
   **Y sin marcos** (el autor, 24 dic 2026: «no quiero que lo encuadres, quiero que aproveches todo el ancho de la pantalla; no quiero que encuadres por
   bloques» y «Aplícalo para todo lo demás»): ninguna ventana ni bloque dentro de una caja con borde o con fondo propio; a todo lo ancho, separando con aire
   o con una raya fina (`src/ui/sinCajas.css`, «SIN MARCOS»). Los botones y las cartas no son marcos. **Un color que no va por estilo** —un lienzo, la escena
   3D, un valor que se pasa— no lo ve el compilador: se escribe `verdeDe('#7b2ff7')` (`import { verdeDe } from '…/ui/temaVerde.js'`). Lo vigilan
   `tools/verde-fijo.mjs` (dentro de `errores-fijos.mjs`) y, en pantalla, `tools/prueba-verde.mjs`.
10. **Solucionar es que no vuelva** (el autor, 24 dic 2026: «Tienes que empezar a poner límites para que estos errores no se repitan y se repitan y se
   repitan. Hay cosas que hay que dejar zanjadas… Se llama solucionar el problema. Si vuelve a ocurrir es que el problema no está solucionado»). Un fallo
   que señala el autor no está arreglado hasta que se cumplen las cuatro cosas: **(a)** una prueba lo reproduce: falla con el juego tal como estaba;
   **(b)** se quita la causa, no lo que se ve: si había dos caminos para hacer lo mismo (dos maneras de colocar una sombra, dos sitios que deciden un
   tamaño), queda uno; **(c)** la prueba pasa y entra en la lista de la regla 5, y mira todos los momentos —el saque, el peloteo, la repetición, el
   descanso, la pausa, el final; el móvil y el ordenador—, no solo aquel en que se vio; **(d)** queda apuntado en `ERRORES-FIJOS.md`. Desde la primera
   vez que se ve, no desde la segunda.

La web se compila con `WEB=1 npx vite build` (sale en `docs/`). `npx vite build` a secas hace el archivo único de descarga,
que hoy falla al empaquetar y no hace falta para publicar.
