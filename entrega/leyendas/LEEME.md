# Las caras de las leyendas de la pelota

## Primer intento (5 dic 2026): quitado

El autor pidió «busca las imágenes reales y genera imágenes con sus caras para las cards de las leyendas». Se dibujaron
cuatro en Higgsfield: Irujo, Olaizola II, Titín III y Barriola. Se usó GPT Image 2.6, calidad media, 1k y fondo
transparente. Cada una salió de dos referencias:

- la figura azul de Jokin (`src/assets/pelotaris/web/vs/azul/jokin.webp`), para el estilo, la postura y la ropa;
- una foto libre de Wikimedia Commons, recortada a la cabeza.

El autor, al verlas: «no se parecen en nada». Se quitaron del juego el mismo día y las leyendas volvieron a la figura de
su pelotari de la plantilla (`base` en `src/data/leyendas.js`). El código que las pone sigue: si hay archivos en
`src/assets/pelotaris/leyendas/{azul,rojo}/<id>.webp`, salen solos (`ui/pelotariFig.js`, `leyFig`).

### Por qué no se parecían

- **Las fotos eran malas para una cara**:
  - Olaizola II, de lejos y movido;
  - Titín III, tirándose al suelo con la cara hacia abajo;
  - Barriola, a media distancia.
  
  Solo la de Irujo era de frente, y era un selfi.
- **El estilo de las figuras del juego borra los rasgos**: ojos enormes y cara de niño. Con esas proporciones, cualquier
  adulto acaba pareciendo el mismo muñeco.
- **Calidad media**: se eligió por los créditos que quedaban (5).

### Qué haría falta para que se parezcan

1. **Una foto buena de cada uno**: de frente o de tres cuartos, con luz, la cara grande y sin gorra (Atano III, con su
   txapela). Mejor dos o tres por pelotari. En Commons no las hay. Las tiene que pasar el autor.
2. **Un estilo con los rasgos de verdad**: proporciones de adulto, ojos de tamaño normal, la nariz, la mandíbula y las
   arrugas de cada uno. Sería ilustrado, como las cartas de icono de los juegos de fútbol, y no el muñeco de las figuras.
3. **Calidad alta**: 1,25 créditos cada una.

Otra vía: poner en la carta su foto real recortada, como hace el FIFA. También hace falta una foto buena de cada uno.

### Fotos que se usaron (Wikimedia Commons)

| Leyenda | Foto | Autor | Licencia |
|---|---|---|---|
| Irujo | File:Juan_Martinez_de_Irujo_(cropped).jpg | Luistxo | CC BY-SA 3.0 |
| Olaizola II | File:Olaizola_II.JPG (sale de Titin_iii.jpg) | kurtxio; recorte de GDuwen | CC BY 2.0 |
| Titín III | File:Titin_iii.jpg | kurtxio (Flickr) | CC BY 2.0 |
| Barriola | File:Abel_Barriola_0001.jpg | bedaio3000 (Flickr) | CC BY-SA 2.0 |
| Atano III (no llegó a hacerse) | File:Atano_III.jpg | Indalecio Ojanguren, Archivo General de Gipuzkoa | CC BY-SA 3.0 |

Fotos nuevas para el segundo intento:
- **Titín III**: File:Titín_III.jpg, de Commons, el retrato de su artículo en Wikipedia. Sale de cara y nítido.
- **Olaizola II**: dos fotos que pasó el autor, de cara y con buena luz. Son de prensa: sirven solo de referencia y no
  van en el juego. Están en el scratchpad de la sesión, no en el repositorio.
- **Retegi II**: dos fotos que pasó el autor el 5 dic, con la camiseta roja de BBK. Una es de cuerpo entero, sacando,
  con la cara de frente y nítida; la otra, de medio cuerpo, con la cara de tres cuartos. Son de prensa, como las de
  Olaizola II: solo de referencia, y también están en el scratchpad.

De Beloki no hay foto libre en Commons; el autor pasó tres el 5 dic. Urrutikoetxea ya no está entre las leyendas (el autor: «no quiero que
salga»).

`tools/leyendas-figuras.mjs` pasa una figura generada a 512 × 768, en azul y en colorado:
`node tools/leyendas-figuras.mjs <carpeta de las generadas> src/assets/pelotaris/leyendas id1 id2 …`.

## Las que se quedan (6 dic 2026)

Siete leyendas con su figura dibujada en la carta: Retegi II, Irujo, Atano III, Olaizola II, Titín III, Beloki y Barriola
(`src/assets/pelotaris/leyendas/{azul,rojo}/<id>.webp`). Se llegó en cuatro pasos, todos con Olaizola II de prueba:

1. **Realista**, a partir de dos fotos suyas: se parecía, pero el autor quería «como los nuevos pelotaris y las nuevas
   ilustraciones».
2. **Con las ilustraciones de las portadas de referencia**: el cuerpo sí, pero la cara seguía de foto («el personaje, no
   los fondos»).
3. **Más dibujo** (ojos grandes de animación): ya no se parecía («no se parece mucho»). Con dos fotos nuevas del autor se
   rehízo solo la cabeza, con sus ojos pequeños y hundidos, sus cejas y sus entradas: se parecía, pero seguía «poco dibujo».
4. **Esa cabeza, pasada a dibujo animado** con el estilo del pelotari nuevo y de la portada de Semana Grande: piel lisa, formas
   simples y sus rasgos exagerados. Olaizola II salió «muy flaco» y se rehízo con la cara más llena.

Las otras seis se hicieron igual: primero la cabeza sobre el cuerpo de la de Olaizola II (con sus fotos) y luego pasada a
dibujo. El autor dejó elegir la versión: «mira tú cuál se parece más y los subes al juego». Elegidas: Olaizola II A,
Retegi II A, Irujo A, Atano III A, Titín III B, Barriola B y Beloki A.

- Fotos de cada una, todas de referencia y en el scratchpad de la sesión, nunca en el repositorio: Olaizola II, cuatro del
  autor; Retegi II, dos del autor; Beloki, tres del autor; Barriola, dos del autor (las de Commons eran borrosas); Titín
  III, dos del autor; Irujo y Atano III, las de Commons de la tabla de abajo.
- Higgsfield, GPT Image 2.6, calidad alta, 1k, 2:3, fondo transparente: 1,25 créditos cada una. En total, 45 créditos.
- `node tools/leyendas-figuras.mjs <carpeta> src/assets/pelotaris/leyendas olaizola retegi irujo atano titin barriola beloki`.

## Cuatro más (6 dic 2026, noche)

El autor: «buscar las fotos de los pelotaris que falten y crear las imágenes». De las diez que faltaban, solo cuatro
tenían fotos con la cara grande y nítida: **Bengoetxea VI, Gallastegui, Arretxe y Eugi**. El autor eligió hacer esas
cuatro («Los 4 con foto»); las otras seis siguen con la figura de su pelotari base.

- Esta vez en un solo paso: dos referencias por figura.
  - Una hoja con dos caras recortadas de sus fotos, una al lado de la otra.
  - La figura ya terminada de Olaizola II, para que el estilo, la postura y la ropa sean los mismos que en las siete
    primeras.
- Gallastegui: una foto de joven (1942, en blanco y negro) y otra de muy mayor. Se pidió joven, como jugaba, y la de
  mayor solo para la nariz, los ojos y la sonrisa.
- Arretxe: dibujado como cuando jugaba (unos 35 años), aunque la foto más nítida es de retirado.
- Higgsfield, GPT Image 2.6, calidad alta, 1k, 2:3, fondo transparente: 1,25 créditos cada una, 5 en total, sin
  repeticiones.
- `node tools/leyendas-figuras.mjs <carpeta> src/assets/pelotaris/leyendas bengoetxea gallastegui arretxe eugi`.
- Fotos de referencia, en el scratchpad de la sesión y nunca en el repositorio:
  - Gallastegui: la de Commons File:Gallastegi_(1942).JPG y una de EITB.
  - Arretxe: la de Commons File:FernandoArretxe.jpg y otra de prensa.
  - El autor y la licencia de las dos de Commons están por comprobar: Wikimedia no dejaba consultarlo desde aquí.
  - Bengoetxea VI y Eugi: de prensa.

## Las seis que faltaban (6 dic 2026, noche): «el parecido primero»

El autor: «Busca las que faltan. Y mejora mucho más las que están. No se parecen mucho». Eligió hacer solo las seis que
faltaban: **Azkarate, Retegi I, Galarza III, Lajos, Atano X y Nagore**.

Cambia la receta para que se parezcan:

- **2k** en vez de 1k: 2 créditos cada una, 12 en total.
- **Dos o tres fotos de cada uno**, cada una como referencia aparte, sin juntarlas en una hoja.
- En el prompt, **«el parecido primero»**: la cara con sus proporciones reales, los ojos de su tamaño (sin agrandarlos), y
  la nariz, la boca, la mandíbula, las orejas y el nacimiento del pelo como en las fotos. Solo se estiliza el acabado (piel
  lisa, luz de estudio), nunca la anatomía.
- La figura de Olaizola II sigue de referencia para la postura, la ropa y el encuadre.
- Salen más realistas que las once primeras. El autor, al verlas: «Rehaz las once leyendas igual, que se parezcan». Se
  rehicieron las once (Retegi II, Irujo, Atano III, Olaizola II, Titín III, Beloki, Barriola, Bengoetxea VI, Gallastegui,
  Arretxe y Eugi) con la misma receta y sus fotos de siempre: 22 créditos. Las diecisiete van ya en el mismo estilo.
- La portada de Herri Pilota y su icono (`tools/pilota-icono.mjs`) se rehicieron el 7 dic con las caras nuevas de las cinco (Retegi II, Irujo, Olaizola II, Titín III y Atano III), tal como están en el juego.mjs`) llevan todavía las figuras de antes de cinco de ellas.

Fotos (todas de referencia, en el scratchpad de la sesión):

- Azkarate: la de Commons de 1967 (File:Hilario-Azkarate-1967.jpg).
- Retegi I: dos en blanco y negro, una de ellas con la txapela (Aspe).
- Galarza III: una de joven jugando y otra de mayor en la tele (EITB). Dibujado joven.
- Lajos: tres de un blog sobre él.
- Atano X: una de joven de perfil con la txapela (EITB) y otra de mayor (Aspe). Dibujado joven.
- Nagore: la de Commons, de joven.

`node tools/leyendas-figuras.mjs <carpeta> src/assets/pelotaris/leyendas azkarate retegi1 galarza lajos atano10 nagore`.

Con estas, las diecisiete leyendas tienen su figura.

## Ojo con los derechos

Son caras de personas reales. Antes de publicar el juego fuera del círculo del autor, conviene pedirles permiso (derecho a
la propia imagen).
