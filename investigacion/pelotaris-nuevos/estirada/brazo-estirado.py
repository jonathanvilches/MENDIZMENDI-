# El brazo que golpea, ESTIRADO por delante en la estirada (el autor: «me lanzo con el brazo estirado, la mano derecha por
# delante, para golpear la pelota»): en el vuelo el brazo va recto hacia la pelota (delante, algo a su lado y hacia abajo), y en
# el golpeo barre recto hacia el frontis con la palma de cara a la pelota; al caer vuelve a la postura de apoyo.
# Ejes: corre hacia +z; el frontis está a su izquierda (+x).
# Uso: python brazo-estirado.py crudo_estirada crudo_salida lado(Right) [segundos_del_golpeo_tras_despegar]
import sys, os, json, numpy as np
from scipy.spatial.transform import Rotation as Rot, Slerp
B = os.path.dirname(os.path.abspath(__file__)); src, dst, lado = sys.argv[1:4]; ADEL = float(sys.argv[4]) if len(sys.argv) > 4 else 0.10
A = json.load(open(f'{src}/info.json')); hu = A['hu']; padres = json.load(open(f'{B}/padres.json')); T = A['tiempos']
def mat(a): return np.array(a, dtype=np.float64).reshape(4, 4).T
def lista(M): return M.T.reshape(-1).tolist()
M0 = {h: mat(m) for h, m in zip(hu, A['m0'])}
def ss(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def minrot(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); s = np.linalg.norm(v); c = np.dot(a, b)
    return np.eye(3) if s < 1e-9 else Rot.from_rotvec(v / s * np.arctan2(s, c)).as_matrix()
def P0(h): return M0[h][:3, 3]
Ar, Fa, Ha = lado + 'Arm', lado + 'ForeArm', lado + 'Hand'
r_ar = P0(Fa) - P0(Ar); r_fa = P0(Ha) - P0(Fa); r_ha = P0(lado + 'HandMiddle1') - P0(Ha)
n0 = np.cross(P0(lado + 'HandIndex1') - P0(lado + 'HandPinky1'), r_ha); n0 /= np.linalg.norm(n0)
if np.dot(n0, [1.0 if lado == 'Right' else -1.0, 0, 0]) < 0: n0 = -n0              # (la palma, hacia el muslo en reposo)
cadena = [h for h in hu if h.startswith(lado) and any(x in h for x in ('Arm', 'Hand'))]
hijos = {}
for h in hu: hijos.setdefault(padres.get(h), []).append(h)
def dirv(yaw, pitch):
    y, p = np.radians(yaw), np.radians(pitch); return np.array([np.sin(y) * np.cos(p), np.sin(p), np.cos(y) * np.cos(p)])
tc = T['vuelo'] + ADEL                                     # (instante del golpeo)
def objetivo(t, k=None):
    # dirección del brazo y peso de la capa
    w = ss((t - (T['impulso'] - 0.10)) / 0.22)               # (al caer, el brazo se queda estirado sobre el suelo)
    TLv = T.get('levanta', 99)
    if k is not None and t >= TLv + 0.40:                     # (ya apoya las manos para levantarse: el brazo, el de la postura)
        Wk = {h: mat(A['m'][k][hu.index(h)]) for h in (Ar, Fa, Ha)}
        du_ = Wk[Fa][:3, 3] - Wk[Ar][:3, 3]; df0 = Wk[Ha][:3, 3] - Wk[Fa][:3, 3]
        return du_ / np.linalg.norm(du_), df0 / np.linalg.norm(df0), w * (1 - ss((t - (TLv + 0.45)) / 0.3))
    if k is not None and t >= TLv + 0.20:                     # (de la mano recogida a la postura de apoyo)
        k2 = int(np.argmin(np.abs(f / 30.0 - (TLv + 0.40)))); Wk = {h: mat(A['m'][k2][hu.index(h)]) for h in (Ar, Fa, Ha)}
        du_ = Wk[Fa][:3, 3] - Wk[Ar][:3, 3]; df0 = Wk[Ha][:3, 3] - Wk[Fa][:3, 3]; a_ = ss((t - (TLv + 0.20)) / 0.20)
        sg_ = 1.0 if lado == 'Right' else -1.0
        ru = (-0.90 * sg_, -0.25, 0.35) if MODO != 'apoyo' else (0.90, -0.25, 0.35); rf = (0.15 * sg_, -0.35, -0.92) if MODO != 'apoyo' else (-0.15, -0.35, -0.92)
        return esf(ru, du_, a_), esf(rf, df0, a_), w
    sg = 1.0 if lado == 'Right' else -1.0                     # (recoger: la mano junto a la cabeza, el codo hacia fuera)
    rec_u, rec_f = (-0.90 * sg, -0.25, 0.35), (0.15 * sg, -0.35, -0.92)
    if MODO == 'apoyo':
        Ka = [(-9.0, tuple(dirv(30, -24)), tuple(dirv(30, -24))), (TLv - 0.02, tuple(dirv(30, -24)), tuple(dirv(30, -24))), (TLv + 0.20, (0.90, -0.25, 0.35), (-0.15, -0.35, -0.92)), (99, (0.90, -0.25, 0.35), (-0.15, -0.35, -0.92))]
        for (ta, ua, fa), (tb, ub, fb) in zip(Ka[:-1], Ka[1:]):
            if ta <= t <= tb: a_ = ss((t - ta) / (tb - ta)); return esf(ua, ub, a_), esf(fa, fb, a_), w
        return np.array(Ka[-1][1]), np.array(Ka[-1][2]), w
    # golpeo: arma el brazo arriba y atrás a su derecha (codo doblado, la mano atrás), descarga hacia la pelota con el brazo
    # estirado y acompaña cruzando hacia el frontis; luego el brazo queda en el suelo
    # (golpe de derecha por abajo: el brazo atrás y bajo, pegado a su costado; pasa por delante a ras de suelo y golpea con la
    #  palma de cara al frontis; acaba por delante de la cabeza)
    K = [(-9.0, (-0.45, -0.55, -0.70), (-0.30, -0.45, -0.84)), (tc - 0.14, (-0.45, -0.55, -0.70), (-0.30, -0.45, -0.84)),
         (tc - 0.06, (-0.80, -0.55, 0.20), (-0.65, -0.60, 0.46)), (tc, (-0.15, -0.55, 0.82), (-0.15, -0.55, 0.82)),
         (tc + 0.14, (0.45, -0.30, 0.84), (0.45, -0.30, 0.84)), (T['suelo'] + 0.25, (0.20, -0.08, 0.98), (0.20, -0.08, 0.98)),
         (TLv - 0.02, (0.20, -0.08, 0.98), (0.20, -0.08, 0.98)), (TLv + 0.20, rec_u, rec_f), (99, rec_u, rec_f)]
    for (ta, ua, fa), (tb, ub, fb) in zip(K[:-1], K[1:]):
        if ta <= t <= tb:
            a_ = ss((t - ta) / (tb - ta)); return esf(ua, ub, a_), esf(fa, fb, a_), w
    return np.array(K[-1][1]), np.array(K[-1][2]), w
def esf(a, b, u):
    a = np.array(a, float); b = np.array(b, float); a /= np.linalg.norm(a); b /= np.linalg.norm(b)
    om = np.arccos(np.clip(np.dot(a, b), -1, 1))
    return a if om < 1e-6 else (np.sin((1 - u) * om) * a + np.sin(u * om) * b) / np.sin(om)
MODO = os.environ.get('MODO', 'golpe')
palma_obj = np.array([0, -1.0, 0]) if MODO == 'apoyo' else np.array([1.0, 0, 0])   # (golpe: la palma de cara al frontis; apoyo: hacia el suelo)
f = np.array(A['fotogramas']); nuevo = []
for k, fr in enumerate(A['m']):
    t = f[k] / 30.0; d, df_, w = objetivo(t, k)
    if w < 1e-3: nuevo.append(fr); continue
    W = {h: mat(m) for h, m in zip(hu, fr)}; Wn = dict(W)
    # (que la mano no se meta en el suelo: con el cuerpo ya abajo, el brazo sube lo justo)
    Lb = np.linalg.norm(r_ar) + np.linalg.norm(r_fa) + np.linalg.norm(r_ha); hy = W[Ar][1, 3]
    pmin = np.degrees(np.arcsin(np.clip((0.07 - hy) / Lb, -1, 1)))
    la, lf = np.linalg.norm(r_ar), np.linalg.norm(r_fa) + np.linalg.norm(r_ha)
    def sube(v, y_min):                                       # (levanta la dirección lo justo para que su punta quede sobre y_min)
        v = v / np.linalg.norm(v)
        if v[1] >= y_min: return v
        hz = np.array([v[0], 0, v[2]]); hz /= max(np.linalg.norm(hz), 1e-9); yy = np.clip(y_min, -1, 1); return hz * np.sqrt(1 - yy * yy) + np.array([0, yy, 0])
    d = sube(d, (0.06 - hy) / la); codo_y = hy + la * d[1]; df_ = sube(df_, (0.07 - codo_y) / lf)
    R_ar = minrot(r_ar, d) @ M0[Ar][:3, :3]; R_fa = minrot(r_fa, df_) @ M0[Fa][:3, :3]; R_h = minrot(r_ha, df_) @ M0[Ha][:3, :3]; d = df_
    # (giro sobre el propio brazo para que la palma mire al frontis: antebrazo y mano)
    n = minrot(r_ha, d) @ n0; pn = palma_obj - d * np.dot(palma_obj, d); nn = n - d * np.dot(n, d)
    if np.linalg.norm(pn) > 1e-6 and np.linalg.norm(nn) > 1e-6:
        pn /= np.linalg.norm(pn); nn /= np.linalg.norm(nn); ang = np.arctan2(np.dot(np.cross(nn, pn), d), np.dot(nn, pn))
        Rt = Rot.from_rotvec(d * ang).as_matrix(); R_fa = Rot.from_rotvec(d * ang * 0.6).as_matrix() @ R_fa; R_h = Rt @ R_h
    obj = {Ar: R_ar, lado + 'ArmTwist': R_ar, Fa: R_fa, lado + 'ForeArmTwist': Rot.from_rotvec(np.zeros(3)).as_matrix() @ R_fa, Ha: R_h}
    # (mezcla con lo que había, y cadena de posiciones desde el hombro)
    def baja(h):
        p = padres[h]; M = np.eye(4)
        if h in obj: Ro = W[h][:3, :3]; R = Slerp([0, 1], Rot.from_matrix(np.stack([Ro, obj[h]])))(w).as_matrix()
        else: R = Wn[p][:3, :3] @ (W[p][:3, :3].T @ W[h][:3, :3])          # (dedos: igual que iban respecto a la mano)
        M[:3, :3] = R; M[:3, 3] = Wn[p][:3, 3] + Wn[p][:3, :3] @ M0[p][:3, :3].T @ (M0[h][:3, 3] - M0[p][:3, 3]); Wn[h] = M
        for c in hijos.get(h, []):
            if c in cadena: baja(c)
    baja(Ar)
    nuevo.append([lista(Wn[h]) for h in hu])
os.makedirs(dst, exist_ok=True); A2 = dict(A); A2['m'] = nuevo; A2['clip'] = A.get('clip', '') + ' + brazo estirado'; A2['tiempos'] = dict(T, golpeo=tc) if MODO != 'apoyo' else T
json.dump(A2, open(f'{dst}/info.json', 'w'))
for fn in ('reposo.bin', 'index.bin', 'si.bin', 'sw.bin', 'reposo-piel.bin'):
    s_ = os.path.realpath(f'{src}/{fn}')
    if os.path.exists(s_) and not os.path.exists(f'{dst}/{fn}'): os.symlink(s_, f'{dst}/{fn}')
print('brazo estirado', dst, '· golpeo a los', round(tc, 3), 's (fotograma', round(tc * 30, 1), ')')
