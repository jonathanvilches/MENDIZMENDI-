# Las caras de las leyendas de la pelota (5 dic 2026)

El autor: «busca las imágenes reales y genera imágenes con sus caras para las cards de las leyendas».

Cada figura es un dibujo hecho en Higgsfield (GPT Image 2.6, calidad media, 1k, fondo transparente) a partir de dos
referencias:

- **El cuerpo**: la figura azul de Jokin, `src/assets/pelotaris/web/vs/azul/jokin.webp`. De ella salen el estilo, la
  postura, la ropa y el encuadre, iguales que en las demás cartas.
- **La cara**: una foto libre de Wikimedia Commons, recortada a la cabeza.

La foto no va en el juego; solo el dibujo. Las figuras están en `src/assets/pelotaris/leyendas/{azul,rojo}/<id>.webp`, a
512 × 768. La colorada es la azul con la camiseta pasada a rojo por su tono
(`node tools/leyendas-figuras.mjs <carpeta de las generadas> src/assets/pelotaris/leyendas irujo olaizola …`). El juego las coge por el nombre de la leyenda
(`ui/pelotariFig.js`, `leyFig`).

| Leyenda | Foto de referencia (Wikimedia Commons) | Autor | Licencia | Trabajo de Higgsfield |
|---|---|---|---|---|
| Irujo | File:Juan_Martinez_de_Irujo_(cropped).jpg | Luistxo | CC BY-SA 3.0 | 1e53de0e-76c9-4c02-aa25-b75c16f0623a |
| Olaizola II | File:Olaizola_II.JPG (sale de Titin_iii.jpg) | kurtxio; recorte de GDuwen | CC BY 2.0 | 9343d401-d2ab-4a8f-a4c3-d1a8093069bf |
| Titín III | File:Titin_iii.jpg | kurtxio (Flickr) | CC BY 2.0 | 1642bcae-a5a0-49c9-a086-475e8f731812 |
| Barriola | File:Abel_Barriola_0001.jpg | bedaio3000 (Flickr) | CC BY-SA 2.0 | 80afca3f-472b-4f91-9148-ac51bf1c98be |

## Lo que falta

- **Atano III**: hay foto, File:Atano_III.jpg (Indalecio Ojanguren, Archivo General de Gipuzkoa, CC BY-SA 3.0, de 1946, con
  su txapela). Higgsfield cortó por el límite diario de generaciones de la cuenta. Hay que repetirla con el mismo texto
  y la txapela negra puesta.
- **Retegi II, Beloki y Urrutikoetxea**: no hay foto libre en Commons. Las de prensa (Noticias de Navarra, Deia, Onda
  Vasca) no se pueden bajar desde la sesión. Hace falta que el autor pase una foto de cada uno.

Mientras tanto, esas cuatro llevan la figura de su pelotari de la plantilla (`base` en `src/data/leyendas.js`).

## El texto que se usó

> Image 1 is a character from a mobile sports game: a stylized 3D animated cartoon Basque pelota player, full body,
> standing in a relaxed A-pose with open palms facing forward, wearing a plain bright blue t-shirt, white trousers, white
> sneakers and beige leather hand protectors, centered on a plain background. Image 2 is a photo of an adult man. Redraw
> the character of image 1 in exactly the same 3D animated art style, same pose, same framing and size in the frame, same
> clothes and same body proportions, but turn him into the man of image 2: [su edad, su pelo, su cara…], so the figure
> looks like a stylized animated version of that man. Keep the soft shading and big expressive eyes of image 1. Full body
> from head to sneakers, nothing cropped. No text, no logos, no background.

## Ojo con los derechos

Son caras de personas reales. Antes de publicar el juego fuera del círculo del autor conviene pedirles permiso, por el
derecho a la propia imagen. Los nombres y el palmarés son datos públicos, con sus fuentes en `src/data/leyendas.js`.
