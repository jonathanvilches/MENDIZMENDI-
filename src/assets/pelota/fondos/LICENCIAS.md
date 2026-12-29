# Imágenes de las cartas del menú de pelota

Quince imágenes hechas para el juego con Higgsfield (modelo gpt_image_2_6) la noche del 17 de noviembre de 2026. Cada
una es la foto de un frontón que existe, calcada tal cual: la misma cámara, las mismas paredes, rayas, chapas, gradas y
casas. Solo se ha quitado la publicidad, las letras y la gente que salía, y se ha puesto dentro a uno de los pelotaris
del autor (src/assets/pelotaris, sus ilustraciones) con los brazos cruzados (la postura A que eligió el autor), al tamaño
que tendría un chico de doce años en ese sitio y con la luz de la foto. La del Invierno lleva además una capa fina de
nieve.

El 18 de noviembre de 2026 se regeneraron las quince a 2048 px con el mismo modelo, cada una con su imagen aprobada como
referencia y la orden de repetirla tal cual (misma cámara, mismo frontón, mismo pelotari en el mismo sitio y postura),
porque en una pantalla de ordenador la de 896 px se veía borrosa en el carrusel de campeonatos; el autor: «no me vale que
apañes las imágenes. Si hace falta, genéralas de nuevo». Aquí van en tres tamaños, los tres de esa imagen de 2048 px y
en WebP: en esta carpeta a 896 px (la que se carga al abrir), en `media/` a 1280 px y en `hd/` a 2048 px (las pide el
carrusel solo para la portada de delante, ver `src/game/carrusel3d.js`). Las de 896 px de antes están en el historial
del repositorio (commit `dfaa214c` y anteriores). `mano.webp` sale de la versión recompuesta que quedó en el juego y
`cuatro.webp`, de la del pelotari grande (commit `dfaa214c`).

El 19 de noviembre de 2026 se ampliaron por abajo diez de ellas (`camara`, `coleccion`, `comarcas`, `fiestas`,
`frontones`, `gran`, `parejas`, `retos`, `trinquete` y `valles`): la figura tenía los pies pegados al borde de abajo y en
la carta del carrusel el nombre le tapaba las piernas (el autor: «los personajes no están cerrados en las cards»). Con
Higgsfield (gpt_image_2_6, con cada imagen aprobada de referencia) se pintó el suelo que sigue hacia la cámara, y encima
va la imagen de siempre, tal cual, píxel a píxel: ahora miden 2048 × 2560 (y 1280 × 1600 y 896 × 1120). Las cuadradas
de antes están en el historial del repositorio.

El 12 de diciembre de 2026, al pasar la plantilla a sus modelos nuevos (adultos, con la camiseta de camuflaje), se empezó a
cambiar al pelotari de dentro por el nuevo del mismo nombre, y solo a él: el frontón queda píxel a píxel como estaba
(`tools/portada-pelotari.py`; el método, el encargo a Higgsfield y cuáles están hechas, en
`investigacion/pelotaris-nuevos/PORTADAS.md`). Las de antes están en el historial del repositorio (commit `cc2b90bd` y
anteriores). El 17 de diciembre de 2026 se hicieron las doce que faltaban (los campeonatos y las ferias), con el mismo
método pero con la edición de imágenes de ElevenLabs (gpt-image-2.6, 2K) en vez de Higgsfield, que se había quedado sin
créditos; ya no queda ninguna con el pelotari de antes.

El 21 de diciembre de 2026 las camisetas dejaron de copiar el diseño de Baiko (camuflaje y raya dorada): el autor pidió un
diseño propio, una franja horizontal en el pecho («Quiero una franja en el pecho horizontal»). Con la edición de imágenes de
ElevenLabs (gemini-nano-banana-3, 2K, varias portadas en una misma hoja para que todas salgan iguales) se pintó la franja, y
luego solo la camiseta nueva se pegó sobre cada portada: las caras, los cuerpos y los frontones quedan píxel a píxel. Lo
mismo en la portada de entrada (`hp/leyendas.webp`, a 4K) y en las figuras de las cartas (`src/assets/pelotaris-nuevos`).

El mismo 21 de diciembre, por la tarde, la portada de entrada (`hp/leyendas.webp` y `hp/leyendas-2560.webp`) se rehízo con los
pelotaris del propio juego («prefiero que sean los propios pelotaris del juego los que salgan en la portada del juego, porque
ahora no pegan nada»): ElevenLabs, gemini-nano-banana-3 a 4K, con la portada anterior como composición y cinco figuras de las
cartas como referencia (`figura-pelotari-chico4-rojo`, `chica4`, `chico2`, `chica5-rojo`, `chico1`). Dos retoques: brazos menos
musculados y los tacos como de verdad —esparadrapo color carne en los dedos y la mano, sin el guante beis— («Los tacos de las manos
están mal», «Los esparadrapos no son blancos»).

El autor pidió el 17 de noviembre que fueran «frontones reales», calcados «centímetro a centímetro» de fotografías, y
que para las portadas hubiera «frontones grandes, frontones cubiertos»; dijo «me valen el Ogueta y el Beotibar». El
Ogueta está en Vitoria y el Beotibar en Tolosa. Las dos fotos del Navarra Arena que mandó no tienen licencia libre y no
se han usado.

Como las imágenes salen de las fotos, llevan el crédito de cada autor y las que vienen de una foto CC BY-SA se comparten
con esa misma licencia.

| Imagen | Carta | Frontón | Foto | Autor | Licencia | Pelotari |
|---|---|---|---|---|---|---|
| `mano.webp` | Manomanista | Ogueta, Vitoria | [Ogeta pilotalekua 2.jpg](https://commons.wikimedia.org/wiki/File:Ogeta_pilotalekua_2.jpg) | Assar | CC BY-SA 3.0 | Iñigo |
| `gran.webp` | Gran Txapela | Ogueta, Vitoria | [Ogeta pilotalekua 1.jpg](https://commons.wikimedia.org/wiki/File:Ogeta_pilotalekua_1.jpg) | Assar | CC BY-SA 3.0 | Garazi |
| `parejas.webp` | Parejas | Beotibar, Tolosa | [Beotibar pilotalekua, 2014-12-26 (1).JPG](https://commons.wikimedia.org/wiki/File:Beotibar_pilotalekua,_2014-12-26_(1).JPG) | Xabier Armendaritz | CC BY-SA 4.0 | Mikel y Amaia |
| `cuatro.webp` | Cuatro y medio | Ogueta, Vitoria | [Vitoria - Frontón Ogueta 06.jpg](https://commons.wikimedia.org/wiki/File:Vitoria_-_Front%C3%B3n_Ogueta_06.jpg) | Zarateman | CC0 | Nahia |
| `trinquete.webp` | Trinquete | Trinquete de Elizondo | [Elizondo trinquete.jpg](https://commons.wikimedia.org/wiki/File:Elizondo_trinquete.jpg) | JMSE | CC BY-SA 3.0 | Unai |
| `comarcas.webp` | Comarcas | Nazar | [Nazar - Frontón 01.jpg](https://commons.wikimedia.org/wiki/File:Nazar_-_Front%C3%B3n_01.jpg) | Basotxerri | CC BY-SA 4.0 | Ander |
| `fiestas.webp` | Fiestas | Genevilla | [Frontón, Genevilla.jpg](https://commons.wikimedia.org/wiki/File:Front%C3%B3n,_Genevilla.jpg) | Mentxuwiki | CC BY-SA 4.0 | Irati |
| `valles.webp` | Valles | Igal | [Igal - Frontón.jpg](https://commons.wikimedia.org/wiki/File:Igal_-_Front%C3%B3n.jpg) | Jialxv | CC BY-SA 4.0 | Xabier |
| `invierno.webp` | Invierno | Roncal, con nieve | [Roncal fronton.jpg](https://commons.wikimedia.org/wiki/File:Roncal_fronton.jpg) | Ardo Beltz | CC BY-SA 3.0 | Leire |
| `promesas.webp` | Promesas | Marañón | [Frontón de Marañón.jpg](https://commons.wikimedia.org/wiki/File:Front%C3%B3n_de_Mara%C3%B1%C3%B3n.jpg) | Mentxuwiki | CC BY-SA 4.0 | Ane |
| `libre.webp` | Partido libre | Areso | [Areso - Frontón 01.jpg](https://commons.wikimedia.org/wiki/File:Areso_-_Front%C3%B3n_01.jpg) | Basotxerri | CC BY-SA 4.0 | Jokin |
| `frontones.webp` | Frontones | Mendaza | [Frontón de Mendaza.jpg](https://commons.wikimedia.org/wiki/File:Front%C3%B3n_de_Mendaza.jpg) | Mentxuwiki | CC BY-SA 4.0 | Maialen |
| `retos.webp` | Retos | Mirafuentes | [Mirafuentes - Frontón 01.jpg](https://commons.wikimedia.org/wiki/File:Mirafuentes_-_Front%C3%B3n_01.jpg) | Basotxerri | CC BY-SA 4.0 | Ekaitz |
| `camara.webp` | Pelota en casa | Irañeta (cubierto) | [Irañeta - Frontón 01.jpg](https://commons.wikimedia.org/wiki/File:Ira%C3%B1eta_-_Front%C3%B3n_01.jpg) | Basotxerri | CC BY-SA 4.0 | Oihana |
| `coleccion.webp` | Pelotaris | Urroz de Santesteban | [Urroz de Santesteban - Frontón 01.jpg](https://commons.wikimedia.org/wiki/File:Urroz_de_Santesteban_-_Front%C3%B3n_01.jpg) | Basotxerri | CC BY-SA 4.0 | Amaia |
| `sanfermin.webp` | San Fermín | Labrit, Iruña | foto de dentro que pasó el autor el 2 dic 2026 | — | sin licencia libre conocida (referencia del autor) | Aitor |
| `blanca.webp` | La Blanca | Ogueta, Vitoria | [Vitoria - Frontón Ogueta 03.jpg](https://commons.wikimedia.org/wiki/File:Vitoria_-_Front%C3%B3n_Ogueta_03.jpg), con dos fotos del autor para cómo está hoy | Zarateman | CC0 | Nerea |
| `semanagrande.webp` | Semana Grande | Atano III, Donostia | [Atano 3 pilotalekua barnetik.png](https://commons.wikimedia.org/wiki/File:Atano_3_pilotalekua_barnetik.png) | Gotzon | CC BY-SA 4.0 | Julen |
| `astenagusia.webp` | Aste Nagusia | Bizkaia, Bilbao | dos fotos de dentro que pasó el autor el 2 dic 2026 | — | sin licencia libre conocida (referencia del autor) | Miren |
| `sanmateo.webp` | San Mateo | Adarraga, Logroño | [Fronton Adarraga.JPG](https://commons.wikimedia.org/wiki/File:Fronton_Adarraga.JPG) | Pablovp | CC BY-SA 4.0 | Asier |

El 19 de noviembre de 2026, por la noche, se rehízo `camara.webp`: en la de Fontellas la pelotari quedaba pequeña en
una esquina de la calle y el frontón no se reconocía (el autor: «cambia la de la chica que está en la esquina del
frontón. Todos los pelotaris tienen que tener en el fondo un frontón real»). La nueva es el frontón cubierto de Irañeta,
calcado de su foto, con Oihana de brazos cruzados en el centro. Esa misma noche se rehízo otra vez (el autor: «pon al
personaje mucho más dentro del frontón. Ahí está como muy pequeña con respecto al frontón, la perspectiva no está bien»
y «en la nueva imagen no se ve de fondo el frontón»): Oihana dentro de la cancha, delante del frontis y junto a la pared
izquierda, con la cámara a la altura del pecho, y luego ampliada alrededor con Higgsfield (más suelo, más pared y el
tejado de madera) para que quepa del mismo tamaño y en el mismo sitio que los demás; 2048 × 2542. Y `promesas.webp` se amplió por
arriba y por abajo (la herramienta de ampliar de Higgsfield, sin tocar lo de dentro) para que su pelotari quepa del
mismo tamaño y en el mismo sitio que los demás.

Las del 16 de noviembre, dibujadas en el estilo del juego, están en entrega/pelota-fondos-dibujados-16nov; las de antes,
sin pelotari, en entrega/pelota-fondos-anteriores. En entrega/pelota-fondos-reales-17nov/alternativas quedan otras
versiones con el pelotari más grande, por si el autor las prefiere.

Las cinco de las ferias de verdad (San Fermín, La Blanca, Semana Grande, Aste Nagusia y San Mateo) se hicieron el 2 de diciembre de 2026
con el mismo modelo, a 4K nativo (2336 × 3504, los mismos píxeles que una pantalla 4K puesta en vertical, sin ampliar) y en
vertical 2 × 3, con suelo de sobra bajo los pies para encuadrar al pelotari como en las demás cartas: el frontón vacío, sin
publicidad ni letras (salvo el nombre «Ogueta» de su franja azul y el «Bizkaia» de su franja roja), con la perspectiva limpia y el pelotari de brazos
cruzados a su tamaño en la cancha (el autor: «frontones vacíos sí… publicidad, quitarla… con perspectiva lógica y limpia»,
«todas las imágenes del juego deben ir en 4k… definición perfecta, no apaños» y, de una prueba con otro modelo, «tiene la
cabeza grande, cuidado»: los pelotaris, con sus proporciones de siempre). Aquí a 896, 1280 y 2048 px, y en `uhd/` la
original de 2336 px tal cual sale.

El mismo 2 de diciembre, por la tarde, las cinco de las ferias y la de Pelota en casa (`camara.webp`) se rehicieron
cambiando solo el pelotari (el frontón, la luz y el encuadre, los mismos): el autor, «los estilos y tamaños de personajes
y de morfología no es igual en todos los carteles. Me gustan más estilos más realistas como en comarcas o retos… todas
deben ser iguales». Ahora llevan el pelotari con las proporciones y el estilo de las de Comarcas, Retos, Valles, Trinquete
y Promesas (cabeza de tamaño normal, piernas largas, muñequeras blancas), con la referencia de esos personajes. La de
Pelota en casa, a 2560 × 3200 nativa (antes, 4096 ampliada).

## `mifronton.webp` (29 dic 2026)

El bloque «Tu frontón» del menú. Es una captura del propio juego (el frontón de tu pueblo a medio arreglar, con un pueblo
inventado): no hay nada de fuera ni ningún nombre real. Tres tamaños: 896 px, `media/` 1280 y `hd/` 2048.
