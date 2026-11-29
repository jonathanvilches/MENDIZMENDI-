# Superresolución con Real-ESRGAN (el modelo compacto realesr-general-x4v3, licencia BSD) en numpy puro, sin torch:
# lee los pesos del .pth con un desempaquetador que solo admite tensores, y aplica la red por teselas.
# Uso: python -I sr.py modelo.pth entrada salida ancho_final [calidad]
import sys, zipfile, pickle, io
import numpy as np
from PIL import Image

class _Almacen:
    def __init__(self, dtype, datos): self.dtype = dtype; self.datos = datos

def cargar(pth):
    z = zipfile.ZipFile(pth); raiz = [n for n in z.namelist() if n.endswith('data.pkl')][0][:-len('data.pkl')]
    TIPOS = {'FloatStorage': np.float32, 'DoubleStorage': np.float64, 'HalfStorage': np.float16, 'LongStorage': np.int64}
    def reconstruir(alm, desp, tam, paso, *resto):
        a = np.frombuffer(alm.datos, dtype=alm.dtype)
        n = int(np.prod(tam)) if len(tam) else 1
        return a[desp:desp + n].reshape(tam).astype(np.float32)
    class U(pickle.Unpickler):
        def find_class(self, mod, nombre):
            if mod == 'collections' and nombre == 'OrderedDict':
                import collections; return collections.OrderedDict
            if mod == 'torch._utils' and nombre == '_rebuild_tensor_v2': return reconstruir
            if mod == 'torch' and nombre in TIPOS: return nombre
            raise pickle.UnpicklingError(f'no admitido: {mod}.{nombre}')
        def persistent_load(self, pid):
            _, tipo, clave, _, _ = pid
            return _Almacen(TIPOS[tipo], z.read(f'{raiz}data/{clave}'))
    d = U(io.BytesIO(z.read(raiz + 'data.pkl'))).load()
    return d.get('params_ema') or d.get('params') or d

def conv3(x, w, b):
    # x: (C, H, W) con el borde ya puesto; w: (O, C, 3, 3)
    C, H, W = x.shape; O = w.shape[0]; h, wd = H - 2, W - 2
    cols = np.empty((C * 9, h * wd), dtype=np.float32); k = 0
    for c in range(C):
        for i in range(3):
            for j in range(3):
                cols[k] = x[c, i:i + h, j:j + wd].reshape(-1); k += 1
    return (w.reshape(O, -1) @ cols + b[:, None]).reshape(O, h, wd)

def red(P, x):
    # SRVGGNetCompact: conv + prelu, 32 × (conv + prelu), conv a 48 canales, pixel shuffle ×4 y se suma la entrada ampliada
    n = max(int(k.split('.')[1]) for k in P if k.startswith('body.'))
    y = x; i = 0
    while i <= n:
        w = P[f'body.{i}.weight']
        if w.ndim == 4:
            y = np.pad(y, ((0, 0), (1, 1), (1, 1)), mode='edge'); y = conv3(y, w, P[f'body.{i}.bias'])
        else:
            a = w[:, None, None]; y = np.where(y >= 0, y, y * a)
        i += 1
    C, H, W = y.shape; r = 4
    y = y.reshape(3, r, r, H, W).transpose(0, 3, 1, 4, 2).reshape(3, H * r, W * r)
    return y + np.repeat(np.repeat(x, r, axis=1), r, axis=2)

def ampliar(P, im, tesela=192, solape=12):
    a = np.asarray(im.convert('RGB'), dtype=np.float32).transpose(2, 0, 1) / 255.0
    C, H, W = a.shape; out = np.zeros((3, H * 4, W * 4), dtype=np.float32)
    ys = list(range(0, H, tesela)); xs = list(range(0, W, tesela)); n = 0
    for y0 in ys:
        for x0 in xs:
            ya, yb, xa, xb = max(0, y0 - solape), min(H, y0 + tesela + solape), max(0, x0 - solape), min(W, x0 + tesela + solape)
            t = red(P, a[:, ya:yb, xa:xb])
            oy, ox = (y0 - ya) * 4, (x0 - xa) * 4; hh, ww = (min(H, y0 + tesela) - y0) * 4, (min(W, x0 + tesela) - x0) * 4
            out[:, y0 * 4:y0 * 4 + hh, x0 * 4:x0 * 4 + ww] = t[:, oy:oy + hh, ox:ox + ww]
            n += 1
            if n % 20 == 0: print(f'  {n}/{len(ys) * len(xs)}', flush=True)
    return Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8).transpose(1, 2, 0))

if __name__ == '__main__':
    pth, ent, sal, ancho = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); cal = int(sys.argv[5]) if len(sys.argv) > 5 else 86
    P = cargar(pth); im = Image.open(ent)
    g = ampliar(P, im)
    if g.width != ancho: g = g.resize((ancho, round(g.height * ancho / g.width)), Image.LANCZOS)
    g.save(sal, quality=cal, method=6); print('hecho', sal, g.size, flush=True)
