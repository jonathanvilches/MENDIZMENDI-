# ESTIRADA A LA DERECHA, versión 2 (el autor: «es una flexión»): sin la postura tumbada de Meshy, que caía como en una flexión.
# Posturas hechas aquí a partir del reposo del pelotari:
#   vuelo: el cuerpo en horizontal, algo arqueado, cabeza levantada mirando la pelota, piernas juntas atrás;
#   suelo: pecho y cadera apoyados, cabeza algo levantada, rodillas un poco dobladas (los pies se levantan).
# Los brazos los pone brazo-estirado.py (el derecho golpea; el izquierdo, delante y a su lado, para caer).
# Uso: python compone-estirada2.py crudo_sprint crudo_salida [crudo_meshy]  (con el de Meshy: se levanta, que es su caída al revés)
import sys, os, json, numpy as np
from scipy.spatial.transform import Rotation as Rot, Slerp
B = os.path.dirname(os.path.abspath(__file__)); sp, dst = sys.argv[1:3]; tu = sys.argv[3] if len(sys.argv) > 3 else None
Asp = json.load(open(f'{sp}/info.json')); hu = Asp['hu']; padres = json.load(open(f'{B}/padres.json'))
def mat(a): return np.array(a, dtype=np.float64).reshape(4, 4).T
def lista(M): return M.T.reshape(-1).tolist()
M0 = {h: mat(m) for h, m in zip(hu, Asp['m0'])}
orden = []; pend = list(hu)
while pend:
    for h in list(pend):
        p = padres.get(h)
        if p not in hu or p in orden: orden.append(h); pend.remove(h)
def locales(fr):
    W = {h: mat(m) for h, m in zip(hu, fr)}; L = {}
    for h in hu:
        p = padres.get(h); L[h] = W[h][:3, :3] if p not in hu else W[p][:3, :3].T @ W[h][:3, :3]
    return L, W['Hips'][:3, 3].copy()
def fk(L, raiz_R, raiz_p):
    W = {}
    for h in orden:
        p = padres.get(h); M = np.eye(4)
        if p not in hu: M[:3, :3] = raiz_R; M[:3, 3] = raiz_p
        else: M[:3, :3] = W[p][:3, :3] @ L[h]; M[:3, 3] = W[p][:3, 3] + W[p][:3, :3] @ M0[p][:3, :3].T @ (M0[h][:3, 3] - M0[p][:3, 3])
        W[h] = M
    return W
def mezcla(La, Lb, u): return {h: Slerp([0, 1], Rot.from_matrix(np.stack([La[h], Lb[h]])))(u).as_matrix() for h in hu}
def ss(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
Rx = lambda g: Rot.from_euler('x', g, degrees=True).as_matrix()
def postura(extra):
    # reposo con giros añadidos alrededor del eje de lado a lado (x) en algunos huesos: arquear, levantar la cabeza, doblar rodillas
    L = {}
    for h in hu:
        p = padres.get(h)
        if p not in hu: L[h] = M0[h][:3, :3]; continue
        L[h] = M0[p][:3, :3].T @ Rx(extra.get(h, 0.0)) @ M0[h][:3, :3]
    return L
Lvuelo = postura({'Spine1': -6, 'Spine2': -6, 'Neck': -18, 'Head': -16, 'LeftLeg': 12, 'RightLeg': 8, 'LeftFoot': 60, 'RightFoot': 60})
Lsuelo = postura({'Spine1': -3, 'Spine2': -3, 'Neck': -20, 'Head': -18, 'LeftLeg': 30, 'RightLeg': 18, 'LeftFoot': 55, 'RightFoot': 55})
R_vuelo = Rx(78) @ M0['Hips'][:3, :3]; R_suelo = Rx(90) @ M0['Hips'][:3, :3]
# altura de la cadera tumbado: que el pecho y la cadera toquen el suelo (malla con LBS)
R = np.fromfile(f'{sp}/reposo.bin', np.float32).reshape(-1, 3); si = np.fromfile(f'{sp}/si.bin', np.float32).reshape(-1, 4).astype(int); sw = np.fromfile(f'{sp}/sw.bin', np.float32).reshape(-1, 4)
M0i = [np.linalg.inv(M0[h]) for h in hu]
def malla(W):
    Sk = np.stack([W[h] @ M0i[i] for i, h in enumerate(hu)]); Rh = np.c_[R, np.ones(len(R))]; P = np.zeros((len(R), 3))
    for q in range(4): P += sw[:, q:q + 1] * np.einsum('nij,nj->ni', Sk[si[:, q]], Rh)[:, :3]
    return P
Ws = fk(Lsuelo, R_suelo, np.zeros(3)); Pm = malla(Ws)
tronco = (sw * np.isin(si, [hu.index(h) for h in ('Hips', 'Spine', 'Spine1', 'Spine2')])).sum(1) > 0.5
h_suelo = -Pm[tronco, 1].min() + 0.004
print('cadera tumbado a', round(h_suelo, 3), 'm · punto más bajo de todo el cuerpo', round(Pm[:, 1].min() + h_suelo, 3))
V = float(os.environ.get('VEL', '8.0')); INI, PER = 2, 28
def sprint(n): return locales(Asp['m'][INI + (n % PER)])
T1 = float(os.environ.get('T_SPRINT', '0.9')); TL = 0.20; TV = 0.24; TS = 0.6; TQ = 0.6
TQ2, TT, TU, TH = 0.35, 0.40, 1.7, 0.8                     # (levantarse: quieto, manos bajo los hombros, se levanta, de pie)
if tu:
    Atu = json.load(open(f'{tu}/info.json')); K0, K1 = 200, 160      # (Meshy: tumbado en el medio fotograma 200, de pie en el 160)
    Wt0 = {h: mat(m) for h, m in zip(hu, Atu['m'][K0])}; ej = Wt0['Head'][:3, 3] - Wt0['Hips'][:3, 3]; yaw_t = np.arctan2(ej[0], ej[2])
    Ryt = Rot.from_euler('y', -yaw_t).as_matrix(); pt0 = Wt0['Hips'][:3, 3].copy()
    def meshy(kf):
        i = int(np.floor(kf)); j = min(i + 1, len(Atu['m']) - 1); u_ = kf - i
        La, pa = locales(Atu['m'][i]); Lb, pb = locales(Atu['m'][j]); L = mezcla(La, Lb, u_); p = (1 - u_) * pa + u_ * pb
        return L, Ryt @ L['Hips'], Ryt @ (p - pt0)
    TQ = TQ2 + TT + TU + TH
n_imp = int(round(T1 * 60)); n_imp += (10 - (INI + n_imp % PER)) % PER; T1 = n_imp / 60.0
h_vuelo = 0.66; N = int(round((T1 + TL + TV + TS + TQ) * 60)) + 1
Ls_imp, ps_imp = sprint(n_imp); Rs_imp = Ls_imp['Hips']; x0 = ps_imp[0]; pos_imp = None; fr = []; pfin = None
for n in range(N):
    t = n / 60.0
    if t <= T1:
        L, p = sprint(n); p = p.copy(); p[2] += V * t; Rr = L['Hips']
        if n == n_imp: pos_imp = p.copy()
    else:
        u = t - T1
        if u < TL + TV: dz = V * u * (1 - 0.06 * u / (TL + TV))
        else: w = u - TL - TV; v0 = V * 0.94; dz = V * (TL + TV) * 0.97 + v0 * min(w, TS) - v0 / (2 * TS) * min(w, TS) ** 2
        if u < TL:
            a = ss(u / TL); L = mezcla(Ls_imp, Lvuelo, a); Rr = Slerp([0, 1], Rot.from_matrix(np.stack([Rs_imp, R_vuelo])))(a).as_matrix()
            y = (1 - a) * pos_imp[1] + a * h_vuelo + 0.10 * np.sin(np.pi * u / TL)
        elif u < TL + TV:
            w = (u - TL) / TV; a = ss((w - 0.45) / 0.55); L = mezcla(Lvuelo, Lsuelo, a)
            Rr = Slerp([0, 1], Rot.from_matrix(np.stack([R_vuelo, R_suelo])))(a).as_matrix(); y = h_vuelo + (h_suelo - h_vuelo) * w * w
        else: L = Lsuelo; Rr = R_suelo; y = h_suelo
        p = np.array([x0, y, pos_imp[2] + dz])
        w2 = u - (TL + TV + TS + TQ2)
        if tu and w2 > 0:
            if pfin is None: pfin = p.copy()
            if w2 < TT:                                       # (pone las manos bajo los hombros: postura tumbada de Meshy)
                a = ss(w2 / TT); Lm, Rm, dm = meshy(K0); L = mezcla(Lsuelo, Lm, a); Rr = Slerp([0, 1], Rot.from_matrix(np.stack([R_suelo, Rm])))(a).as_matrix()
                p = pfin.copy(); p[1] = (1 - a) * h_suelo + a * (pt0[1] + 0.005)
            else:                                             # (se levanta: la caída de Meshy al revés, más despacio)
                v_ = min((w2 - TT) / TU, 1.0); kf = K0 - (K0 - K1) * ss(v_) ** 0.9
                L, Rr, dm = meshy(kf); p = pfin + dm; p[1] = pt0[1] + 0.005 + dm[1]
    W = fk(L, Rr, p); fr.append([lista(W[h]) for h in hu])
os.makedirs(dst, exist_ok=True); A2 = dict(Asp); A2['m'] = fr; A2['fotogramas'] = [k / 2.0 for k in range(N)]; A2['clip'] = 'estirada compuesta 2'
A2['tiempos'] = dict(impulso=T1, vuelo=T1 + TL, suelo=T1 + TL + TV, para=T1 + TL + TV + TS, levanta=(T1 + TL + TV + TS + TQ2) if tu else 99)
json.dump(A2, open(f'{dst}/info.json', 'w'))
for f in ('reposo.bin', 'index.bin', 'si.bin', 'sw.bin', 'reposo-piel.bin'):
    s_ = os.path.realpath(f'{sp}/{f}')
    if os.path.exists(s_) and not os.path.exists(f'{dst}/{f}'): os.symlink(s_, f'{dst}/{f}')
print('estirada 2', dst, N, 'medios fotogramas', A2['tiempos'])
