# MÁS SUELO DEBAJO DE LOS PIES EN UNA PORTADA DEL MENÚ DE PELOTA (src/assets/pelota/fondos), sin tocar nada de lo que ya hay.
#
# Para que el pelotari salga del mismo tamaño y en el mismo sitio en todas las cartas, en cualquier pantalla (el autor, 17 dic 2026:
# «Vigila las escalas. Que sean todos iguales. Y centrados en todos los dispositivos»), cada portada tiene que tener suelo de sobra
# debajo de los pies: si no, en las cartas anchas y bajas del móvil la foto se acaba antes y el pelotari se queda más abajo que los
# demás, con los pies tapados por el nombre. A las que les faltaba se les pinta el suelo que sigue hacia la cámara, y encima va la
# portada de siempre, tal cual, píxel a píxel (como las «ampliadas» del 19 nov 2026).
#
#   1) lienzo:  /tmp/bl/bin/python tools/portada-suelo.py lienzo <nombre> <alto final> lienzo.jpg
#        un lienzo 4:5 del ancho de la uhd/: arriba, el final de la portada; abajo, una franja gris del alto que se añade.
#   2) ese lienzo se edita con ElevenLabs (gpt-image-2.6-sunburst, 4:5, 4K): «replace ONLY that grey band by continuing the
#        photo downward…» (el encargo, en investigacion/pelotaris-nuevos/PORTADAS.md).
#   3) pega:    /tmp/bl/bin/python tools/portada-suelo.py pega <nombre> <alto final> generada.png [--prueba salida.jpg]
#        debajo de la portada, la franja nueva (al tono de la original y fundida en las últimas filas); escribe los cuatro tamaños.
#        Después, en src/game/torneo.js, ALTO[<nombre>] = alto final / ancho.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

DIR = 'src/assets/pelota/fondos'
modo, nombre, Hf = sys.argv[1], sys.argv[2], int(sys.argv[3])
Image.MAX_IMAGE_PIXELS = None
uhd = Image.open(f'{DIR}/uhd/{nombre}.webp').convert('RGB')
W, H = uhd.size
add = Hf - H
CH = round(W * 1.25)            # el lienzo, 4:5
desde = H - (CH - add)          # la fila de la portada con la que empieza el lienzo
assert add > 0 and desde >= 0, (W, H, Hf)
if modo == 'lienzo':
    can = Image.new('RGB', (W, CH), (128, 128, 128))
    can.paste(uhd.crop((0, desde, W, H)), (0, 0))
    can.save(sys.argv[4], quality=94)
    print(nombre, 'lienzo', can.size, 'desde la fila', desde, '· franja gris de', add)
    sys.exit(0)

gen = np.asarray(Image.open(sys.argv[4]).convert('RGB').resize((W, CH), Image.LANCZOS), dtype=np.float32)
org = np.asarray(uhd, dtype=np.float32)
corte = CH - add                # en el lienzo, donde acaba la portada
# EL TONO: la generada sale un punto más clara u oscura. Se mide, en las últimas filas de la portada, cuánto se aparta columna a
# columna (en grande, sin el grano) y se le resta a toda la franja nueva
b = min(400, corte)
d = org[H - b:H].mean(axis=0) - gen[corte - b:corte].mean(axis=0)          # (W, 3)
d = np.stack([ndi.gaussian_filter1d(d[:, c], 60) for c in range(3)], axis=1)
gen = gen + np.clip(d, -24, 24)[None, :, :]
nueva = np.zeros((Hf, W, 3), np.float32)
nueva[:H] = org
nueva[H:] = gen[corte:]
# LA COSTURA: en las últimas filas de la portada se pasa poco a poco de la original a la generada (que ahí es casi la misma), para que
# no quede raya; lo de más arriba, la original tal cual
f = 96
a = np.linspace(0, 1, f)[:, None, None]
nueva[H - f:H] = org[H - f:H] * (1 - a) + gen[corte - f:corte] * a
img = Image.fromarray(np.clip(nueva + 0.5, 0, 255).astype(np.uint8))
print(f'{nombre}: {W}×{H} → {W}×{Hf} (ALTO {Hf / W:.4f}); tono corregido (media):', np.round(d.mean(axis=0), 1))
if '--prueba' in sys.argv:
    sal = sys.argv[sys.argv.index('--prueba') + 1]
    img.crop((0, max(0, H - 1600), W, Hf)).save(sal, quality=90)
    sys.exit(0)
img.save(f'{DIR}/uhd/{nombre}.webp', quality=88, method=6)
for carpeta, ancho, q in (('hd/', 2048, 86), ('media/', 1280, 84), ('', 896, 82)):
    img.resize((ancho, round(Hf * ancho / W)), Image.LANCZOS).save(f'{DIR}/{carpeta}{nombre}.webp', quality=q, method=6)
print('  escritas uhd, hd, media y la de 896')
