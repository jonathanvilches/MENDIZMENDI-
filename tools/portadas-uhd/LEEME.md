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

Si se cambia una portada de `hd/`, hay que borrar la suya de `uhd/` y volver a pasarlo (las que ya están, las salta).
Solo las pide la portada de delante en pantallas grandes (`src/game/carrusel3d.js`, «LA IMAGEN NÍTIDA»); el móvil no pasa de
la de 1280.
