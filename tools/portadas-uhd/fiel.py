# La portada ampliada, fiel a su original: a la ampliación (S) se le corrige todo lo que, vuelta a reducir, no coincide con
# la original (O): S ← S + ampliar(O − reducir(S)), unas cuantas vueltas. Así conserva los bordes nítidos de la
# superresolución, pero no puede cambiar formas ni borrar el grano de las paredes: reducida, es la original.
# Uso: python -I fiel.py original.webp ampliada.webp salida.webp [vueltas] [calidad]
import sys
import numpy as np
from PIL import Image
o, s, out = sys.argv[1], sys.argv[2], sys.argv[3]; n = int(sys.argv[4]) if len(sys.argv) > 4 else 4; q = int(sys.argv[5]) if len(sys.argv) > 5 else 88
O = Image.open(o).convert('RGB'); S = Image.open(s).convert('RGB'); W, H = O.size
if S.size != (2 * W, 2 * H): S = S.resize((2 * W, 2 * H), Image.LANCZOS)
Of = np.asarray(O, dtype=np.float32); Sf = np.asarray(S, dtype=np.float32)
def reducir(a): return a.reshape(H, 2, W, 2, 3).mean(axis=(1, 3))
def ampliar(d):   # (la diferencia, canal a canal, ampliada con bicúbica; puede ser negativa)
    return np.stack([np.asarray(Image.fromarray(d[..., c], mode='F').resize((2 * W, 2 * H), Image.BICUBIC), dtype=np.float32) for c in range(3)], axis=-1)
for i in range(n):
    D = Of - reducir(Sf); Sf = Sf + ampliar(D)
    print(f'  vuelta {i + 1}: error medio {np.abs(D).mean():.2f}', flush=True)
Image.fromarray(np.clip(Sf + 0.5, 0, 255).astype(np.uint8)).save(out, quality=q, method=6); print('hecho', out, flush=True)
