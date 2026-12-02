# Lector de BVH sencillo: jerarquía, desplazamientos y matrices de mundo por fotograma (unidades del archivo)
import numpy as np
from scipy.spatial.transform import Rotation as Rot
def lee(path):
    tok = open(path).read().split(); i = 0; J = []; pila = []; canales = []
    while tok[i] != 'MOTION':
        t = tok[i]
        if t in ('ROOT', 'JOINT'):
            J.append(dict(nombre=tok[i + 1], padre=pila[-1] if pila else -1, canales=[])); i += 2; continue
        if t == 'End': J.append(dict(nombre=J[pila[-1]]['nombre'] + '_fin', padre=pila[-1], canales=[], fin=True)); i += 2; continue
        if t == '{': pila.append(len(J) - 1); i += 1; continue
        if t == '}': pila.pop(); i += 1; continue
        if t == 'OFFSET': J[-1]['off'] = np.array([float(x) for x in tok[i + 1:i + 4]]); i += 4; continue
        if t == 'CHANNELS':
            n = int(tok[i + 1]); J[-1]['canales'] = tok[i + 2:i + 2 + n]; i += 2 + n; continue
        i += 1
    nf = int(tok[i + 2]); dt = float(tok[i + 5]); datos = np.array([float(x) for x in tok[i + 6:]]).reshape(nf, -1)
    return J, datos, dt
def mundo(J, datos):
    nf = len(datos); W = np.zeros((nf, len(J), 4, 4)); col = 0; cols = []
    for j in J: cols.append(col); col += len(j['canales'])
    for f in range(nf):
        for k, j in enumerate(J):
            L = np.eye(4); L[:3, 3] = j['off']; c = j['canales']; v = datos[f, cols[k]:cols[k] + len(c)]
            pos = np.zeros(3); rs = ''; ang = []
            for nombre, val in zip(c, v):
                if nombre.endswith('position'): pos['XYZ'.index(nombre[0])] = val
                else: rs += nombre[0]; ang.append(val)
            if any(n.endswith('position') for n in c): L[:3, 3] = pos
            if rs: L[:3, :3] = Rot.from_euler(rs, ang, degrees=True).as_matrix()   # (mayúsculas = ejes intrínsecos, en orden)
            W[f, k] = L if j['padre'] < 0 else W[f, j['padre']] @ L
    return W
