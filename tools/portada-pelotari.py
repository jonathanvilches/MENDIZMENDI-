# EL PELOTARI NUEVO DENTRO DE UNA PORTADA DEL MENÚ DE PELOTA (src/assets/pelota/fondos), sin tocar el frontón.
#
# Las portadas son la foto de un frontón de verdad calcada, con un pelotari de la plantilla dentro (LICENCIAS.md de esa carpeta). Al
# pasar los pelotaris a su modelo nuevo (diciembre de 2026) hay que cambiar al de dentro, y solo a él: el frontón está aprobado así.
#
#   1) recorte:  /tmp/bl/bin/python tools/portada-pelotari.py recorte <nombre> <x> <y> <lado> salida.jpg
#        saca de uhd/<nombre>.webp (4096 px de ancho) el cuadrado de <lado> px que empieza en (x, y), con el pelotari dentro y sitio
#        de sobra por arriba (el nuevo es un adulto: un 20 % más alto).
#   2) ese recorte se sube a Higgsfield (gpt_image_2_6, 1:1, 2k, calidad alta: 2 créditos) con la figura de carta y la lámina del
#        pelotari nuevo de referencia, y se pide cambiar SOLO al personaje (el encargo, en investigacion/pelotaris-nuevos/PORTADAS.md).
#   3) montaje:  /tmp/bl/bin/python tools/portada-pelotari.py monta <nombre> <x> <y> <lado> generada.png [--prueba salida.jpg]
#        pega en la portada solo lo que ha cambiado (el pelotari de antes, el nuevo y su sombra), con el borde difuminado; lo demás
#        queda píxel a píxel como estaba. Escribe los cuatro tamaños (uhd 4096, hd 2048, media 1280 y la de 896) y dice dónde queda
#        la figura, para FIGURA de src/game/torneo.js. Con --prueba no escribe nada en el juego: solo la imagen montada, para verla.
#        (monta parte de la uhd/ que hay: para repetir una ya montada, recuperar antes la de antes con git)
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

DIR = 'src/assets/pelota/fondos'
modo, nombre, x, y, lado = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
Image.MAX_IMAGE_PIXELS = None
uhd = Image.open(f'{DIR}/uhd/{nombre}.webp').convert('RGB')
W, H = uhd.size
caja = (x, y, x + lado, y + lado)
if modo == 'recorte':
    uhd.crop(caja).save(sys.argv[6], quality=95)
    print('recorte', caja, 'de', (W, H))
    sys.exit(0)

orig = uhd.crop(caja)
gen = Image.open(sys.argv[6]).convert('RGB').resize((lado, lado), Image.LANCZOS)
# lo que ha cambiado: la diferencia entre las dos, algo emborronadas para que el grano de la pared no cuente
a = np.asarray(orig.filter(ImageFilter.GaussianBlur(6)), dtype=np.float32)
b = np.asarray(gen.filter(ImageFilter.GaussianBlur(6)), dtype=np.float32)
dif = np.abs(a - b).max(axis=2)
m = dif > 30
m = ndi.binary_closing(m, iterations=10)
m = ndi.binary_fill_holes(m)
# solo el bulto grande (el pelotari con su sombra) y lo que lo toca; las motas sueltas de la pared, fuera
et, n = ndi.label(m)
if n == 0:
    sys.exit('no hay nada distinto entre el recorte y la imagen generada')
tam = ndi.sum(m, et, range(1, n + 1))
gordo = 1 + int(np.argmax(tam))
# (y los trozos que caen encima o debajo de él: la cabeza se queda suelta del cuerpo cuando el cuello, del color de la pared, no se
# distingue; sin ella, la portada salía con el pelotari sin cabeza)
gx = np.nonzero((et == gordo).any(axis=0))[0]
ancho = gx.max() - gx.min()
vale = [gordo]
for i in range(1, n + 1):
    if i == gordo or tam[i - 1] < 0.01 * tam[gordo - 1]:
        continue
    ix = np.nonzero((et == i).any(axis=0))[0]
    if ix.min() < gx.max() + 0.2 * ancho and ix.max() > gx.min() - 0.2 * ancho:
        vale.append(i)
m = np.isin(et, vale)
ys, xs = np.nonzero(m)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
borde = min(x0, lado - 1 - x1, y0, lado - 1 - y1)
# EL CUERPO ENTERO, AUNQUE NO SE NOTE LA DIFERENCIA: donde el pantalón blanco del nuevo cae sobre el pantalón blanco del de antes (o
# sobre un suelo claro) las dos imágenes se parecen y esa pierna se quedaba fuera, con la del chico de antes asomando. Se toma toda
# la franja del cuerpo, de la cabeza a los pies: las columnas donde el bulto es alto (el tronco y las piernas; la sombra, no) y un
# poco más a cada lado. El fondo de la imagen generada es el mismo que el original, así que ahí no se nota
alto_col = m.sum(axis=0)
franja = np.nonzero(alto_col > 0.35 * alto_col.max())[0]
hol = int(0.05 * (y1 - y0))
m[y0:y1 + 1, max(franja.min() - hol, 0):min(franja.max() + hol, lado - 1) + 1] = True
m = ndi.binary_dilation(m, iterations=22)
# EL FONDO GENERADO, AL TONO DEL ORIGINAL: la pared que devuelve Higgsfield es la misma, pero un punto más clara u oscura, y en una
# pared lisa (el verde del Ogueta) la franja pegada se notaba como un rectángulo. Se mide, lejos del pelotari, cuánto se aparta la
# generada de la original en cada zona (en grande, sin el grano) y se le resta: dentro de la franja el fondo queda del tono de fuera
quieto = (~ndi.binary_dilation(np.isin(et, vale), iterations=40)).astype(np.float32)
go = np.asarray(orig, dtype=np.float32) - np.asarray(gen, dtype=np.float32)
peso = ndi.gaussian_filter(quieto, 60) + 1e-3
tono = np.stack([ndi.gaussian_filter(go[..., c] * quieto, 60) / peso for c in range(3)], axis=2)
gen = Image.fromarray(np.clip(np.asarray(gen, dtype=np.float32) + np.clip(tono, -24, 24) + 0.5, 0, 255).astype(np.uint8))
print('  tono corregido (media por canal):', np.round(tono.reshape(-1, 3).mean(axis=0), 1))
alfa = ndi.gaussian_filter(m.astype(np.float32), 9)
alfa = np.clip((alfa - 0.08) / 0.84, 0, 1)
# (el borde del recorte, siempre el original: que no se vea el corte)
orla = 12
alfa[:orla, :] = 0; alfa[-orla:, :] = 0; alfa[:, :orla] = 0; alfa[:, -orla:] = 0
# (y si lo que cambia llega al borde —el reflejo del adulto en un suelo brillante baja más que el del chico—, se apaga poco a poco
# en el último 8 % del recorte en vez de cortarse de golpe: sin la rampa quedaba una raya en el suelo, 17 dic 2026)
rampa = max(orla + 1, int(0.08 * lado))
r = np.clip((np.arange(lado) - orla) / (rampa - orla), 0, 1)
r = np.minimum(r, r[::-1])
alfa *= np.minimum.outer(r, r)
mezcla = np.asarray(orig, dtype=np.float32) * (1 - alfa[..., None]) + np.asarray(gen, dtype=np.float32) * alfa[..., None]
nueva = uhd.copy()
nueva.paste(Image.fromarray(np.clip(mezcla + 0.5, 0, 255).astype(np.uint8)), (x, y))

# dónde queda la figura (sin la sombra: la columna del cuerpo, alrededor de donde el bulto es más alto)
cx = (franja.min() + franja.max()) / 2
arriba, abajo = y0, y1
fig = [round((x + cx) / W, 3), round((y + arriba) / W, 3), round((y + abajo) / W, 3)]
print(f"{nombre}: [{fig[0]}, {fig[1]}, {fig[2]}]   (bulto {x1 - x0}×{y1 - y0} px; a {borde} px del borde del recorte; cambia el {100 * m.mean():.0f} % del recorte)")
if borde < 30:
    print('  ¡OJO! lo que cambia toca el borde del recorte: el recorte se queda corto o el fondo ha cambiado')

if '--prueba' in sys.argv:
    sal = sys.argv[sys.argv.index('--prueba') + 1]
    nueva.crop((x, y, x + lado, min(H, y + lado + lado // 6))).save(sal, quality=92)   # (con un poco de lo de debajo, para ver el borde)
    Image.fromarray((alfa * 255).astype(np.uint8)).save(sal.replace('.jpg', '-mascara.jpg'), quality=80)
    sys.exit(0)

nueva.save(f'{DIR}/uhd/{nombre}.webp', quality=88, method=6)
for carpeta, ancho, q in (('hd/', 2048, 86), ('media/', 1280, 84), ('', 896, 82)):
    nueva.resize((ancho, round(H * ancho / W)), Image.LANCZOS).save(f'{DIR}/{carpeta}{nombre}.webp', quality=q, method=6)
print('  escritas uhd, hd, media y la de 896')
