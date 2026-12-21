# Las portadas del menú de pelota, con los pelotaris nuevos (12 dic 2026)

Las veinte portadas de `src/assets/pelota/fondos/` (El Circuito, Partido libre, los campeonatos…) son la foto calcada de un frontón de
verdad con un pelotari de la plantilla dentro (quién va en cada una: `LICENCIAS.md` de esa carpeta). Llevaban al pelotari de antes
—un chico de doce años, con la ilustración antigua—. Al pasar la plantilla a su modelo nuevo hay que cambiarlo, **y solo a él**: el
frontón está aprobado por el autor tal cual.

## Cómo se hace cada una (2 créditos de Higgsfield)

1. **Recorte**: `/tmp/bl/bin/python tools/portada-pelotari.py recorte <nombre> <x> <y> <lado> recorte.jpg` saca de `uhd/<nombre>.webp`
   el cuadrado con el pelotari: los pies al 89 % del alto, la figura centrada de lado y el lado ≈ 1,78 veces el alto de la figura
   de antes (queda sitio arriba: el adulto es un 20 % más alto).
2. **Higgsfield** (`gpt_image_2_6`, 1:1, 2k, calidad alta), con tres referencias: el recorte (subido), la figura de carta del pelotari
   nuevo (brazos cruzados) y su lámina. El encargo:

   > Edit the first image (a photo of a real Basque pelota court with a small cartoon child standing on it). Keep the photo EXACTLY
   > as it is, pixel for pixel: the same camera, the same walls with every stone, stain and mark, the same lines, the same floor,
   > the same light and colours. Change ONLY the character.
   >
   > Remove the cartoon child completely and put in the same place the adult pelota player shown in the second and third images (the
   > second image shows him with his arms crossed; the third is his full-body turnaround sheet): exactly his head, face, hairstyle,
   > hair colour and skin tone, in the same 3D animated-film rendering style; a 20-year-old athletic adult man with realistic adult
   > proportions (about 7.5 heads tall, NOT a child, NOT a big head). He stands full body facing the camera with his arms crossed over
   > the chest and a friendly closed-mouth smile, wearing exactly his outfit: plain blue t-shirt with one horizontal darker-blue
   > band across the chest, edged top and bottom by a thin white line (desde el 21 dic 2026; antes, camuflaje y raya dorada), long white trousers, plain white trainers with white soles (both shoes
   > identical), white wristband and tan protective tape on his hands.
   >
   > Placement: his feet are on the floor exactly where the child's feet were, and he is about 20 percent taller than the child was.
   > He is lit by the same light as the photo and has the same kind of shadow on the floor as the child had. Nothing else is added.
   > No text, no logos.

   (para una chica, «adult woman», «her»; y se nombra lo propio del frontón: la banda naranja, el suelo mojado…)
3. **Montaje**: `/tmp/bl/bin/python tools/portada-pelotari.py monta <nombre> <x> <y> <lado> generada.png` pega en la portada solo lo
   que ha cambiado (el pelotari de antes, el nuevo y su sombra), con el borde difuminado; el resto queda píxel a píxel. Escribe los
   cuatro tamaños (uhd, hd, media y la de 896) y dice dónde queda la figura: esos tres números van a `FIGURA` de
   `src/game/torneo.js` (el encuadre de la carta). Con `--prueba salida.jpg` no toca el juego: solo deja la imagen montada para verla.
4. **Verla** en el menú a 1280×720 y 844×390 (pestañas «Jugar» y «Campeonatos»).

Dos cosas que fallaron la primera vez y ya hace el montaje: donde el pantalón blanco del nuevo cae sobre el del chico de antes (o
sobre un suelo claro) las dos imágenes se parecen y la pierna de antes asomaba —ahora se toma la franja entera del cuerpo, de la
cabeza a los pies—; y la cabeza, suelta del cuerpo cuando el cuello no se distingue de la pared, se quedaba fuera —ahora se cogen
también los trozos de encima y de debajo—. Y el tono: la pared generada sale un punto más clara u oscura, y en una pared lisa la franja pegada se notaba como un
rectángulo —ahora el fondo generado se iguala al tono del original antes de pegar—. Para `FIGURA`: la cabeza, la que mide el montaje; los pies, los de antes (el nuevo pisa
donde pisaba el chico; con suelo mojado, lo medido baja hasta el reflejo y no vale).

**Mirar también los pies** (revisión del 12 dic 2026): a Xabier, en la de El Circuito (`valles`), la imagen generada le puso suela
azul y rayas azules en las zapatillas; las de los pelotaris son blancas. Se quitó el azul a mano en los cuatro tamaños (los puntos
azulados de la caja de las zapatillas, llevados a gris claro). En el encargo ya va «white trainers»; si vuelve a pasar, se arregla igual.

Los recortes se suben a Higgsfield con `media_upload`; las direcciones de subida son larguísimas: mejor leerlas del historial de la
sesión con un guion que copiarlas a mano.

## Sin créditos de Higgsfield: la edición de imágenes de ElevenLabs (17 dic 2026)

Las doce últimas (de `parejas` a `sanmateo`) se hicieron igual, pero con ElevenLabs (`creative_edit_image`, modelo
`gpt-image-2.6-sunburst`, 1:1, 2K, calidad alta: unos 445 créditos cada una, 520 la de dos pelotaris), porque a Higgsfield le
quedaba 1 crédito. ElevenLabs no sube archivos del ordenador: el recorte se sube a Higgsfield (`media_upload`, gratis) y su dirección
pública se engancha en ElevenLabs con `creative_attach_reference_file`, igual que la figura y la lámina (las direcciones de los
trabajos de abajo, que da `jobs_wait`). El encargo, el de arriba; en `parejas`, con los dos: «in place of the boy on the left… the man
in the second and third images; in place of the girl on the right… the woman in the fourth and fifth». Salieron todas a la primera.
En las de suelo brillante el reflejo del adulto llega al borde de abajo del recorte: el montaje lo apaga poco a poco en el último 8 %.

## Todos iguales en todas las pantallas (17 dic 2026)

El autor: «Vigila las escalas. Que sean todos iguales. Y centrados en todos los dispositivos». Medido con
`tools/_tmp-ver/_sonda-escalas.mjs` (7 pantallas, de 667×375 a 1920×1080, pestañas Jugar y Campeonatos): en el móvil, los títulos de
dos líneas tapaban las piernas y a cuatro portadas (`frontones`, `promesas`, `coleccion`, `camara`) les faltaba suelo bajo los pies, y
su pelotari salía más abajo. Ahora:

- **Más suelo** a esas cuatro, con `tools/portada-suelo.py` (lienzo 4:5 con una franja gris abajo → ElevenLabs
  `gpt-image-2.6-sunburst`, 4:5, 4K, unos 480 créditos: «The bottom part of this image is a flat grey placeholder band. Replace ONLY
  that grey band by continuing the photo downward toward the camera: the same floor… Keep everything above the grey band EXACTLY as it
  is…» → se pega solo la franja nueva, al tono de la original). Miden ya 1 × 1,5 (`ALTO` en `src/game/torneo.js`).
- **En cada fila, los pies a la misma altura** (`encuadra()` en el menú y `pieMinimo()` junto a `encuadre()`): encima del texto que
  empieza más arriba y nunca tan arriba que a alguna foto le falte suelo, o ancho para dejar al pelotari en el centro.
- **Títulos de Campeonatos en una línea** (si no cabe, la letra un punto más pequeña), «Para los 18 primeros» y, en el móvil tumbado,
  sin la barrita de la ronda.

Resultado: en cada pantalla, todas las figuras de una fila del mismo tamaño (±0,1 %), la cabeza al 7 % del borde, centradas (±0,5 %)
y con los pies por encima del texto.

## Identificadores de Higgsfield (figura de carta y lámina de cada pelotari)

| Pelotari | Figura (trabajo) | Lámina |
|---|---|---|
| Iñigo | `742488de-019a-4261-8b44-db9fec7c1845` | `6c292abe-9b46-419b-baa5-446f2ebf908e` |
| Unai | `b72d1fbc-0900-4a57-a83f-67f3a466d79f` | `861df40b-4f03-46fa-a5c7-565b6ad529c5` |
| Oihana | `b6338d29-fc82-41d4-a5c3-ed5db421ce23` | `813842a4-58a2-459a-9d9a-3a47d31f823b` |
| Garazi | `9d86cae1-1530-40fa-b907-140ecf2f4918` | `a27f2500-28b8-468d-9410-c2e72e956298` |
| Maialen | `5360f6f0-2397-410a-a669-719c454b7a57` | `7d2cc4e7-8466-4191-a6a8-b3d8efa414e0` |
| Ane | `b34a2137-e77a-4a20-9775-3345c8daf583` (su figura azul, subida) | — |
| Ander | `f33ad828-6668-47ac-8881-473d96582b47` | `1f8df746-2b02-4009-b0db-4aee4b5ed9b3` |
| Amaia | `5174f709-5d07-4e37-b4f3-1566300b1711` | `f14d2b3b-fd99-42f8-82e2-41d9fc88d80f` |
| Irati | `e41715bc-5ae3-42a4-8147-a0b00535f426` | `9cf17878-677b-42ab-92d0-4250a5734b2f` |
| Mikel | `19f0b2fa-23c4-411a-93ce-549b0958a9f6` | `e646bdf2-e43a-4391-a75f-8a1c35ec23ec` |
| Aitor | `8a93fdf8-4a55-4f1e-aedb-a1232c062018` | `389ca625-bab4-45bf-9c60-edc4879f8eb6` |
| Xabier | `1544e6ba-6505-4265-907d-b8eee768dc5a` | `067d5d76-1f05-4e54-9b04-83b47214f46c` |
| Jokin | `ce72bf58-0caf-4c34-8e57-1cc39cf1ab6d` | `6a813f48-e771-4d10-9f66-d97a050c33cb` |
| Nahia | `2e56b6dc-ad79-4fa0-ad28-0004d8cb5f65` | `e2fccc59-ba8a-4b62-9f78-1db597b8b205` |
| Miren | `3fa914e0-a01b-44e6-b7b0-bb95c19d21b3` | `1582668d-13d7-4386-a475-154803eac060` |
| Julen | `128fdd07-58e9-4e22-a4e8-fd55e1e3e6ca` | `42356b56-4357-44dd-9a09-7e9ab0ac9132` |
| Ekaitz | `cef798e3-bb29-498d-a797-7f0f20d93e03` | `9481d3cb-ed43-4de0-9315-27ee9f50b1fc` |
| Asier | `ba679216-c401-441c-ad88-1d9a404fa5db` | `a836febb-c618-40cc-8b8d-d9a0657e9ca9` |
| Nerea | `5c818a3b-0b69-4638-9c35-c13783a0f88e` | `54b3cf9e-7627-4d01-b2e8-63ab98fdea8b` |
| Leire (2.ª) | `ddf3ea0b-5bd2-4f07-842a-e9a8857f905c` | `07834268-7b30-49ef-805c-aeff8353b7e8` |
| Uxue (2.ª) | `7b857777-778a-4e9f-a1ef-cbae50e33274` | `ef9e8bbe-9aa9-4e74-a3b0-12df04d3e175` |

## Estado

| Portada | Carta | Pelotari | Recorte (x y lado, en la de 4096) | Hecha |
|---|---|---|---|---|
| `valles` | El Circuito | Xabier | 1132 1900 2200 | sí (12 dic) |
| `libre` | Partido libre | Jokin | 2073 1560 1611 | sí (12 dic) |
| `frontones` | Frontones | Maialen | 1007 1840 2442 | sí (12 dic) |
| `retos` | Retos | Ekaitz | 876 1866 2114 | sí (12 dic) |
| `promesas` | Entreno y Promesas | Ane | 722 1650 2668 | sí (12 dic) |
| `camara` | Pelota en casa | Oihana | 368 769 1813 (su uhd mide 2560) | sí (12 dic) |
| `coleccion` | Pelotaris | Amaia | 781 1388 2697 | sí (12 dic) |
| `mano` | Manomanista | Iñigo | 1240 1990 1500 | sí (12 dic) |
| `parejas` | Parejas | Mikel y Amaia | 898 1687 2389 | sí (17 dic, ElevenLabs) |
| `cuatro` | Cuatro y medio | Nahia | 938 1020 2425 | sí (17 dic, ElevenLabs) |
| `trinquete` | Trinquete | Unai | 600 1100 3044 | sí (17 dic, ElevenLabs) |
| `gran` | Gran Txapela | Garazi | 1196 2240 1680 | sí (17 dic, ElevenLabs) |
| `comarcas` | Comarcas | Ander | 1126 1992 2065 | sí (17 dic, ElevenLabs) |
| `fiestas` | Fiestas | Irati | 845 1909 2374 | sí (17 dic, ElevenLabs) |
| `invierno` | Invierno | Leire | 2019 1904 1312 | sí (17 dic, ElevenLabs) |
| `sanfermin` | San Fermín | Aitor | 0 19 2336 (su uhd mide 2336 de ancho) | sí (17 dic, ElevenLabs) |
| `blanca` | La Blanca | Nerea | 0 0 2336 | sí (17 dic, ElevenLabs) |
| `semanagrande` | Semana Grande | Julen | 0 0 2336 | sí (17 dic, ElevenLabs) |
| `astenagusia` | Aste Nagusia | Miren | 0 108 2336 | sí (17 dic, ElevenLabs) |
| `sanmateo` | San Mateo | Asier | 0 0 2336 | sí (17 dic, ElevenLabs) |
