# AL LEVANTARSE, LAS MANOS SE CLAVAN EN EL SUELO (el autor: «vigila el apoyo para subirse otra vez, para empujarse y levantarse»):
# desde que pone las manos bajo los hombros, cada mano se queda quieta en su sitio del suelo (posición y giro) y el brazo se dobla
# o se estira para llegar a ella (dos huesos, el codo hacia donde ya iba). La mano se suelta cuando ya no llega o cuando, al
# incorporarse, se levanta sola.
# Uso: python apoyo-manos.py crudo_entrada crudo_salida
import sys, os, json, numpy as np
from scipy.spatial.transform import Rotation as Rot, Slerp
B = os.path.dirname(os.path.abspath(__file__)); src, dst = sys.argv[1:3]
A = json.load(open(f'{src}/info.json')); hu = A['hu']; padres = json.load(open(f'{B}/padres.json')); T = A['tiempos']
def mat(a): return np.array(a, dtype=np.float64).reshape(4, 4).T
def lista(M): return M.T.reshape(-1).tolist()
M0 = {h: mat(m) for h, m in zip(hu, A['m0'])}
def ss(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def minrot(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); s = np.linalg.norm(v); c = np.dot(a, b)
    return np.eye(3) if s < 1e-9 else Rot.from_rotvec(v / s * np.arctan2(s, c)).as_matrix()
hijos = {}
for h in hu: hijos.setdefault(padres.get(h), []).append(h)
f = np.array(A['fotogramas']) / 30.0; t0 = T['levanta'] + 0.40
k0 = int(np.argmin(np.abs(f - t0))); nuevo = [list(fr) for fr in A['m']]
for lado in ('Right', 'Left'):
    Ar, Fa, Ha = lado + 'Arm', lado + 'ForeArm', lado + 'Hand'
    la = np.linalg.norm(M0[Fa][:3, 3] - M0[Ar][:3, 3]); lb = np.linalg.norm(M0[Ha][:3, 3] - M0[Fa][:3, 3])
    W0 = {h: mat(m) for h, m in zip(hu, A['m'][k0])}; P = W0[Ha][:3, 3].copy(); P[1] = 0.062; R_h0 = W0[Ha][:3, :3].copy()   # (la muñeca a ras de suelo: la palma plana)
    suelta = None; n = 0
    for k in range(k0, len(A['m'])):
        W = {h: mat(m) for h, m in zip(hu, nuevo[k])}; S = W[Ar][:3, 3]; d = np.linalg.norm(P - S)
        if suelta is None and (d > (la + lb) * 0.995 or W[Ha][1, 3] > 0.28): suelta = f[k]
        w = 1.0 if suelta is None else 1 - ss((f[k] - suelta) / 0.15)
        if w <= 1e-3: break
        # (dos huesos: el codo en el plano que ya tenía)
        u = (P - S) / d; dd = np.clip(d, abs(la - lb) + 1e-4, la + lb - 1e-4); x = (la * la - lb * lb + dd * dd) / (2 * dd); hh = np.sqrt(max(la * la - x * x, 0))
        E0 = W[Fa][:3, 3]; pv = (E0 - S) - u * np.dot(E0 - S, u); pv = pv / (np.linalg.norm(pv) + 1e-9); E = S + u * x + pv * hh; Tg = S + u * dd
        Q1 = minrot(W[Fa][:3, 3] - S, E - S); Q2 = minrot(Q1 @ (W[Ha][:3, 3] - W[Fa][:3, 3]), Tg - E)
        Rn = {Ar: Q1 @ W[Ar][:3, :3], lado + 'ArmTwist': Q1 @ W[lado + 'ArmTwist'][:3, :3], Fa: Q2 @ Q1 @ W[Fa][:3, :3], lado + 'ForeArmTwist': Q2 @ Q1 @ W[lado + 'ForeArmTwist'][:3, :3], Ha: R_h0}
        Wn = dict(W)
        def baja(h):
            p = padres[h]; M = np.eye(4)
            if h in Rn: R = Slerp([0, 1], Rot.from_matrix(np.stack([W[h][:3, :3], Rn[h]])))(w).as_matrix()
            else: R = Wn[p][:3, :3] @ (W[p][:3, :3].T @ W[h][:3, :3])
            M[:3, :3] = R; M[:3, 3] = Wn[p][:3, 3] + Wn[p][:3, :3] @ M0[p][:3, :3].T @ (M0[h][:3, 3] - M0[p][:3, 3]); Wn[h] = M
            for c in hijos.get(h, []): baja(c)
        baja(Ar); nuevo[k] = [lista(Wn[h]) for h in hu]; n += 1
    print(lado, 'mano clavada desde', round(t0, 2), 's', 'hasta', round(suelta, 2) if suelta else '-', 's ·', n, 'medios fotogramas')
os.makedirs(dst, exist_ok=True); A2 = dict(A); A2['m'] = nuevo; A2['clip'] = A.get('clip', '') + ' + manos clavadas'
json.dump(A2, open(f'{dst}/info.json', 'w'))
for fn in ('reposo.bin', 'index.bin', 'si.bin', 'sw.bin', 'reposo-piel.bin'):
    s_ = os.path.realpath(f'{src}/{fn}')
    if os.path.exists(s_) and not os.path.exists(f'{dst}/{fn}'): os.symlink(s_, f'{dst}/{fn}')
