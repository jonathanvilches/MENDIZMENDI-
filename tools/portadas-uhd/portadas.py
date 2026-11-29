# Las portadas de los campeonatos a 4096 px de ancho, con la zona del pelotari reconstruida con Real-ESRGAN (sr.py) y el
# resto ampliado con Lanczos. Uso: python -I portadas.py modelo.pth carpeta_hd carpeta_salida
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageFilter
import sr
FIGURA = { 'camara': [0.504, 0.541, 0.93], 'coleccion': [0.52, 0.555, 0.925], 'comarcas': [0.527, 0.655, 0.935], 'cuatro': [0.525, 0.447, 0.776],
  'fiestas': [0.496, 0.66, 0.982], 'frontones': [0.544, 0.645, 0.98], 'gran': [0.497, 0.684, 0.912], 'invierno': [0.653, 0.572, 0.75], 'libre': [0.703, 0.51, 0.731],
  'mano': [0.486, 0.611, 0.812], 'parejas': [0.511, 0.607, 0.931], 'promesas': [0.502, 0.6166, 0.9826], 'retos': [0.472, 0.625, 0.915], 'trinquete': [0.518, 0.517, 0.93], 'valles': [0.545, 0.639, 0.943] }
pth, ent, sal = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(sal, exist_ok=True)
P = sr.cargar(pth)
for k, (cx, y0, y1) in FIGURA.items():
    dst = os.path.join(sal, k + '.webp')
    if os.path.exists(dst): print('ya', k, flush=True); continue
    im = Image.open(os.path.join(ent, k + '.webp')).convert('RGB'); W, H = im.size
    fh = (y1 - y0) * W; xa = max(0, int(cx * W - 1.2 * fh)); xb = min(W, int(cx * W + 1.2 * fh)); ya = max(0, int(y0 * W - 0.8 * fh)); yb = min(H, int(y1 * W + 0.7 * fh))
    print(k, im.size, 'zona', (xa, ya, xb, yb), flush=True)
    zona = sr.ampliar(P, im.crop((xa, ya, xb, yb))).resize(((xb - xa) * 2, (yb - ya) * 2), Image.LANCZOS)
    base = im.resize((W * 2, H * 2), Image.LANCZOS)
    # (la zona, fundida en sus bordes para que no se note la costura, salvo donde toca el borde de la imagen)
    m = Image.new('L', zona.size, 0); f = 40; inner = Image.new('L', (zona.size[0] - (2 * f if xa > 0 and xb < W else f if xa > 0 or xb < W else 0), zona.size[1] - (2 * f if ya > 0 and yb < H else f if ya > 0 or yb < H else 0)), 255)
    m.paste(inner, (f if xa > 0 else 0, f if ya > 0 else 0)); m = m.filter(ImageFilter.GaussianBlur(f / 2.5))
    base.paste(zona, (xa * 2, ya * 2), m)
    base.save(dst, quality=84, method=6); print('hecho', k, base.size, os.path.getsize(dst) // 1024, 'KB', flush=True)
print('FIN', flush=True)
