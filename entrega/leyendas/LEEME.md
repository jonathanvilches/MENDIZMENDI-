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

De Beloki no hay foto libre en Commons, y el autor no ha pasado ninguna todavía. Urrutikoetxea ya no está entre las leyendas (el autor: «no quiero que
salga»).

`tools/leyendas-figuras.mjs` pasa una figura generada a 512 × 768, en azul y en colorado:
`node tools/leyendas-figuras.mjs <carpeta de las generadas> src/assets/pelotaris/leyendas id1 id2 …`.

## Ojo con los derechos

Son caras de personas reales. Antes de publicar el juego fuera del círculo del autor, conviene pedirles permiso (derecho a
la propia imagen).
