# Pasa un BVH de Meshy (texto a movimiento) al esqueleto del pelotari: cada hueso copia el giro de su pareja en el BVH, contado
# desde una postura de reposo «virtual» (nuestros brazos caídos llevados a la cruz del BVH); las posiciones salen de nuestros
# propios huesos (cadena desde la cadera), y la cadera se mueve como la del BVH a nuestra escala.
# Uso: python bvh-a-crudo.py archivo.bvh crudo_modelo crudo_salida
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bvh
from scipy.spatial.transform import Rotation as Rot, Slerp
F, src, dst = sys.argv[1:4]; B = os.path.dirname(os.path.abspath(__file__))
J, datos, dt = bvh.lee(F); Wb = bvh.mundo(J, datos); Wb[:, :, :3, 3] /= 100.0; jx = {j['nombre']: k for k, j in enumerate(J)}
A = json.load(open(f'{src}/info.json')); hu = A['hu']; padres = json.load(open(f'{B}/padres.json'))
def mat(a): return np.array(a, dtype=np.float64).reshape(4, 4).T
def lista(M): return M.T.reshape(-1).tolist()
M0 = {h: mat(m) for h, m in zip(hu, A['m0'])}
# pareja en el BVH y el hijo que da la dirección del hueso (nuestro, BVH)
par = {'Hips': ('Hips', None, None), 'Spine': ('Spine1', 'Spine1', 'Spine2'), 'Spine1': ('Spine2', 'Spine2', 'Chest'), 'Spine2': ('Chest', 'Neck', 'Neck1'),
       'Neck': ('Neck1', 'Head', 'Head'), 'Head': ('Head', None, None)}
for L in ('Left', 'Right'):
    par.update({L + 'Shoulder': (L + 'Shoulder', L + 'Arm', L + 'Arm'), L + 'Arm': (L + 'Arm', L + 'ForeArm', L + 'ForeArm'), L + 'ForeArm': (L + 'ForeArm', L + 'Hand', L + 'Hand'),
                L + 'Hand': (L + 'Hand', L + 'HandMiddle1', L + 'HandMiddle1'), L + 'UpLeg': (L + 'Leg', L + 'Leg', L + 'Shin'), L + 'Leg': (L + 'Shin', L + 'Foot', L + 'Foot'),
                L + 'Foot': (L + 'Foot', L + 'ToeBase', L + 'ToeBase'), L + 'ToeBase': (L + 'ToeBase', None, None)})
Pb0 = bvh.mundo(J, np.zeros_like(datos[:1]))[0][:, :3, 3] / 100.0 + J[jx['Hips']]['off'] / 100.0     # (reposo del BVH: todos los giros a cero)
def minrot(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); s = np.linalg.norm(v); c = np.dot(a, b)
    if s < 1e-8: return np.eye(3)
    return Rot.from_rotvec(v / s * np.arctan2(s, c)).as_matrix()
Q = {}
for h, (jb, hc, jc) in par.items():
    Q[h] = np.eye(3) if hc is None else minrot(M0[hc][:3, 3] - M0[h][:3, 3], Pb0[jx[jc]] - Pb0[jx[jb]])
# (orden de padres a hijos)
orden = []; pend = list(hu)
while pend:
    for h in list(pend):
        p = padres.get(h)
        if p not in hu or p in orden: orden.append(h); pend.remove(h)
esc = M0['Hips'][1, 3] / Pb0[jx['Hips']][1]
def pose(Wf):
    W = {}
    for h in orden:
        p = padres.get(h); p = p if p in hu else None
        if h in par: R = Wf[jx[par[h][0]]][:3, :3] @ Q[h] @ M0[h][:3, :3]
        elif 'Twist' in h:                                            # (giro repartido: brazo / mitad del antebrazo a la mano)
            if 'ForeArm' in h:
                Ra = W[p][:3, :3] @ M0[p][:3, :3].T; Rh = Wf[jx[h.replace('ForeArmTwist', 'Hand')]][:3, :3] @ Q[h.replace('ForeArmTwist', 'Hand')]
                R = Slerp([0, 1], Rot.from_matrix(np.stack([Ra, Rh])))(0.5).as_matrix() @ M0[h][:3, :3]
            else: R = W[p][:3, :3] @ M0[p][:3, :3].T @ M0[h][:3, :3]
        else: R = W[p][:3, :3] @ M0[p][:3, :3].T @ M0[h][:3, :3]      # (dedos y demás: su postura de reposo respecto al padre)
        M = np.eye(4); M[:3, :3] = R
        if p is None: M[:3, 3] = Wf[jx['Hips']][:3, 3] * esc + (M0['Hips'][:3, 3] - Pb0[jx['Hips']] * esc)
        else: M[:3, 3] = W[p][:3, 3] + W[p][:3, :3] @ M0[p][:3, :3].T @ (M0[h][:3, 3] - M0[p][:3, 3])
        W[h] = M
    return [lista(W[h]) for h in hu]
# medios fotogramas (60 por segundo) interpolando el BVH
nf = len(Wb); fr = []; tl = []
for k in range(2 * (nf - 1) + 1):
    a = k / 2.0; i = int(np.floor(a)); u = a - i; j = min(i + 1, nf - 1)
    Wf = Wb[i].copy()
    if u > 0:
        for q in range(len(J)):
            R = Slerp([0, 1], Rot.from_matrix(np.stack([Wb[i, q, :3, :3], Wb[j, q, :3, :3]])))(u).as_matrix(); Wf[q, :3, :3] = R; Wf[q, :3, 3] = (1 - u) * Wb[i, q, :3, 3] + u * Wb[j, q, :3, 3]
    fr.append(pose(Wf)); tl.append(a * (dt * 30))
os.makedirs(dst, exist_ok=True); A2 = dict(A); A2['m'] = fr; A2['fotogramas'] = tl; A2['clip'] = 'texto a movimiento: ' + os.path.basename(F)
json.dump(A2, open(f'{dst}/info.json', 'w'))
for f in ('reposo.bin', 'index.bin', 'si.bin', 'sw.bin', 'reposo-piel.bin'):
    s_ = os.path.realpath(f'{src}/{f}')
    if os.path.exists(s_) and not os.path.exists(f'{dst}/{f}'): os.symlink(s_, f'{dst}/{f}')
print('crudo', dst, len(fr), 'medios fotogramas · escala', round(esc, 3))
