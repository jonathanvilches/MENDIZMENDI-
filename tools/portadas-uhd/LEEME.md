# Portadas de los campeonatos a 4096 px (`src/assets/pelota/fondos/uhd/`)

En una pantalla de ordenador la portada de delante del carrusel agranda al pelotari hasta 800 px o más, y dentro de la imagen
de 2048 px mide unos 400: se veía pixelado (el autor, 29 nov 2026). Estas se hacen a partir de las de `hd/`:

- la zona del pelotari, reconstruida al cuádruple con **Real-ESRGAN** (modelo compacto `realesr-general-x4v3`, licencia BSD
  de 3 cláusulas, de https://github.com/xinntao/Real-ESRGAN, versión v0.2.5.0) y bajada después al doble;
- el resto de la imagen, ampliado al doble con Lanczos, y la costura fundida.

`sr.py` aplica la red en numpy puro (sin torch): lee los pesos del `.pth` con un desempaquetador que solo admite tensores.

```
python3 -m venv venv && ./venv/bin/pip install numpy pillow
curl -L -o realesr-general-x4v3.pth https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-x4v3.pth
./venv/bin/python -I portadas.py realesr-general-x4v3.pth ../../src/assets/pelota/fondos/hd ../../src/assets/pelota/fondos/uhd
```

**Fiel a la original** (30 nov 2026; el autor: «vigila cada imagen para que la superresolución no deforme tanto… líneas
perfectas»). La red, sola, alisaba las paredes y cambiaba un poco las caras. Después de ampliar, `fiel.py` corrige la
ampliada con lo que le falta para que, vuelta a reducir, sea la original píxel a píxel (cuatro vueltas; el error medio
baja de 3 niveles a 0,05): conserva los bordes nítidos, pero no puede cambiar formas ni borrar el grano de la piedra.

```
for f in ../../src/assets/pelota/fondos/hd/*.webp; do k=$(basename $f .webp); ./venv/bin/python -I fiel.py $f ../../src/assets/pelota/fondos/uhd/$k.webp ../../src/assets/pelota/fondos/uhd/$k.webp 4 82; done
```

Cada una se revisa al lado de su original antes de darla por buena (la cara, las manos y la pared, de cerca).

Si se cambia una portada de `hd/`, hay que borrar la suya de `uhd/` y volver a pasarlo (las que ya están, las salta).
Solo las pide la portada de delante en pantallas grandes (`src/game/carrusel3d.js`, «LA IMAGEN NÍTIDA»); el móvil no pasa de
la de 1280.
