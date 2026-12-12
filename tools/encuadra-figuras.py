# EL ENCUADRE DE LAS FIGURAS DE LOS PELOTARIS NUEVOS: la cara de todos del mismo tamaño y en el mismo sitio de la imagen.
#   /usr/local/bin/python3.13 tools/encuadra-figuras.py src/assets/pelotaris-nuevos/figura-pelotari-*.webp
#   (con --prueba=carpeta, deja las figuras encuadradas allí, en png, sin tocar las de verdad)
# (13 dic 2026, el autor, con tres cartas de «Elige tu pelotari» delante —Tú, Aitor, Iñaki—: «Las imágenes no ocupan el mismo
# espacio… corrígelo para que todos ocupen el mismo espacio y bien proporcionado». Todas las cartas recortan el mismo trozo de la
# figura —ui/sport.css, .gx-fig—, pero cada ilustración venía de Higgsfield con la cabeza a su tamaño y a su altura: las chicas, con la
# cara más grande y más abajo; Iñaki, con el pelo tocando el borde de arriba; Aitor, con la cabeza pequeña y mucho hueco encima.)
# Cómo: se busca la cara con YuNet (el detector de caras de OpenCV; el modelo se baja la primera vez a ~/.cache) y de cada figura se
# saca su tamaño de cara —la media de su caja, la distancia entre los ojos y la de los ojos a la boca, cada una contra la mediana de las
# 23 de diciembre— y el centro de los ojos. Después se escala la figura entera (sin deformarla) para que su cara mida CARA, y se
# mueve para que los ojos caigan en (OJO_X, OJO_Y). OJO_Y es el más alto que deja sitio, sin cortar, al moño más alto (chica5) y al
# pelo afro de Iñaki (chico1). El pelo y el cuerpo de cada uno siguen siendo los suyos; lo que se iguala es la cabeza.
# Las figuras acaban cortadas en el pantalón: al encoger una, el corte subiría y quedaría flotando, así que antes se alarga el
# pantalón repitiendo su última fila buena (las piernas siguen rectas) para que llegue siempre al borde de abajo.
# Una figura nueva (tools/pelotari-figura.mjs) se pasa por aquí al final. Pasar otra vez una ya encuadrada no la toca.
import sys, os, urllib.request, cv2, numpy as np
from PIL import Image

CARA, OJO_X, OJO_Y = 102.0, 254.0, 140.0
REF = dict(w=110.3, h=144.4, iod=50.6, em=50.4)   # las medianas de las 23 figuras azules de diciembre (tamaño de cara 108)
W, H = 512, 768
MODELO = os.path.expanduser('~/.cache/encuadra-figuras/face_detection_yunet_2023mar.onnx')
URL = 'https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx'

def modelo():
    if not os.path.exists(MODELO):
        os.makedirs(os.path.dirname(MODELO), exist_ok=True); urllib.request.urlretrieve(URL, MODELO)
    return cv2.FaceDetectorYN.create(MODELO, '', (W, H), 0.5, 0.3, 5)

def cara(det, im):
    """Tamaño de la cara (en la escala de REF) y centro de los ojos, o None si no la encuentra"""
    a = im[:, :, 3:4] / 255.0; c = (im[:, :, :3] * a + 110 * (1 - a)).astype(np.uint8)
    det.setInputSize((c.shape[1], c.shape[0])); _, fs = det.detect(c)
    if fs is None: return None
    b = max(fs, key=lambda r: r[14]); le, re, ml, mr = b[4:6], b[6:8], b[10:12], b[12:14]
    ojos = (le + re) / 2; em = (ml[1] + mr[1]) / 2 - ojos[1]
    t = 108 * np.mean([b[2] / REF['w'], b[3] / REF['h'], np.hypot(*(re - le)) / REF['iod'], em / REF['em']])
    return float(t), float(ojos[0]), float(ojos[1])

def encuadra(im, t, ex, ey):
    s = CARA / t
    a = im[:, :, 3:4] / 255.0; pm = np.concatenate([im[:, :, :3] * a, im[:, :, 3:4]], 2)   # alfa premultiplicado: sin halos al remuestrear
    yl = int(np.where((im[:, :, 3] > 128).sum(1) > 20)[0][-1]) - 3
    pm = np.concatenate([pm[:yl + 1], np.repeat(pm[yl:yl + 1], H + 400 - yl - 1, 0)], 0)   # el pantalón, más largo
    M = np.float32([[s, 0, OJO_X - s * ex], [0, s, OJO_Y - s * ey]])
    w = cv2.warpAffine(pm, M, (W, H), flags=cv2.INTER_LANCZOS4 if s > 1 else cv2.INTER_AREA, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    al = np.clip(w[:, :, 3:4], 0, 255); rgb = np.where(al > 0.5, w[:, :, :3] / np.maximum(al / 255.0, 1e-6), 0)
    return np.concatenate([np.clip(rgb, 0, 255), al], 2).astype(np.uint8), s

def main():
    prueba = next((x.split('=', 1)[1] for x in sys.argv[1:] if x.startswith('--prueba=')), None)
    fs = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not fs: print(__doc__ or 'uso: tools/encuadra-figuras.py figura.webp…'); sys.exit(1)
    if prueba: os.makedirs(prueba, exist_ok=True)
    det = modelo()
    for f in fs:
        im = cv2.imread(f, cv2.IMREAD_UNCHANGED)
        if im is None or im.shape[2] != 4 or im.shape[:2] != (H, W): print('  no es una figura de 512×768 con transparencia:', f); continue
        r = cara(det, im.astype(np.float32))
        if not r: print('  SIN CARA, no se toca:', f); continue
        t, ex, ey = r
        # (la medida de la cara varía hasta un 5 % y 4 px si se vuelve a medir una ya encuadrada: dentro de eso, no se toca, para no
        # remuestrearla otra vez por nada)
        if abs(CARA / t - 1) < 0.06 and abs(ex - OJO_X) < 5 and abs(ey - OJO_Y) < 5: print('  ya encuadrada:', os.path.basename(f)); continue
        o, s = encuadra(im.astype(np.float32), t, ex, ey)
        arriba = int(np.where((o[:, :, 3] > 128).any(1))[0][0])
        aviso = '  ¡OJO: el pelo toca el borde de arriba!' if arriba < 4 else ''
        print(f'  {os.path.basename(f)}: cara {t:.1f} → {CARA:.0f} (×{s:.3f}), ojos {ex:.0f},{ey:.0f} → {OJO_X:.0f},{OJO_Y:.0f}, pelo a {arriba} px del borde{aviso}')
        rgba = Image.fromarray(cv2.cvtColor(o, cv2.COLOR_BGRA2RGBA))
        if prueba: rgba.save(os.path.join(prueba, os.path.splitext(os.path.basename(f))[0] + '.png'))
        else: rgba.save(f, 'WEBP', quality=90, alpha_quality=95, method=6)

if __name__ == '__main__': main()
