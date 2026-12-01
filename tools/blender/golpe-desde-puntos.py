# UN GOLPE DE VERDAD, DE VÍDEO A NUESTRO PELOTARI (1 dic 2026). Entrada: los 70 puntos del esqueleto de cada fotograma que
# saca el modelo de cuerpo 3D de Meta (Higgsfield, «3D Body») de un vídeo de un pelotari real (los del autor). Para cada
# fotograma se calcula la orientación de cada hueso de nuestro esqueleto a partir de los puntos:
#   - cadera: de las dos caderas (lado) y de la línea cadera-hombros (arriba);
#   - tronco: la orientación del pecho (hombros/acromion y cuello) y la de la cadera, repartida entre las tres vértebras
#     (un tercio, dos tercios, entera): la rotación del tronco del golpe;
#   - cabeza y cuello: de las orejas y la nariz;
#   - húmero: apunta del hombro al codo; su giro sobre el eje, del plano en que se dobla el codo (si el codo va casi
#     estirado, ese plano no se sabe bien y se arrastra el del fotograma anterior: sin vueltas falsas);
#   - antebrazo: del codo a la muñeca; su giro (pronación), de la línea de los nudillos (índice-meñique);
#   - mano: de la muñeca al nudillo del dedo medio;
#   - muslo y pierna: de cadera a rodilla y de rodilla a tobillo, girados según el plano en que se dobla la rodilla;
#   - pie: del tobillo a los dedos;
#   - la clavícula y el omóplato no se toman del vídeo: los pone el ritmo del hombro en el juego (giros.js);
#   - el sitio de la cadera: el de la persona del vídeo, a la escala de nuestro pelotari.
# Luego se pasa a 30 fotogramas por segundo con curvas suaves y se mezcla cada pose con sus vecinas (sin tirones).
# Uso: python tools/blender/golpe-desde-puntos.py -- cuerpo.glb puntos.json fps nombre salida.glb [golpes.glb para añadir]
import bpy, sys, os, json, math
import numpy as np
from mathutils import Vector, Quaternion, Matrix
a = sys.argv[sys.argv.index('--') + 1:]
CUERPO, PUNTOS, FPS, NOMBRE, SAL = a[0], a[1], float(a[2]), a[3], a[4]; AÑADIR = a[5] if len(a) > 5 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=AÑADIR or CUERPO)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); AW = arm.matrix_world; P = arm.pose.bones; B = arm.data.bones
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in B) else ''
for pb in P: pb.rotation_mode = 'QUATERNION'
K = np.array(json.load(open(PUNTOS)))                 # (fotogramas, 70, 3), en el espacio de la cámara del modelo
NF = len(K)
# (la cámara del modelo mira hacia +y, con x a la derecha de la imagen y z arriba)
CASILLA = os.environ.get('MOSAICO')                   # p. ej. «780x908»: los fotogramas venían de mosaicos 2x2, en orden
if CASILLA:
    # cada casilla del mosaico era una imagen entera, centrada en su cámara; el modelo la ve desviada hacia su esquina y
    # le da la vuelta que tendría vista de lado. Se deshace: se gira cada persona para que el centro de su casilla vuelva
    # al eje de la cámara. La distancia focal sale de lo que se separan las personas de una casilla a otra.
    cw, ch = (float(x) for x in CASILLA.split('x'))
    cad = (K[:, 9] + K[:, 10]) / 2; uv = np.stack([cad[:, 0] / cad[:, 1], cad[:, 2] / cad[:, 1]], 1)
    t = np.arange(NF) % 4; der, aba = (t % 2 == 1), (t >= 2)
    FOCAL = (cw / (uv[der, 0].mean() - uv[~der, 0].mean()) + ch / (uv[~aba, 1].mean() - uv[aba, 1].mean())) / 2
    def gira_a(a_, b_):
        a_, b_ = a_ / np.linalg.norm(a_), b_ / np.linalg.norm(b_); w = np.cross(a_, b_); c = a_ @ b_; s_ = np.linalg.norm(w)
        if s_ < 1e-9: return np.eye(3)
        X = np.array([[0, -w[2], w[1]], [w[2], 0, -w[0]], [-w[1], w[0], 0]]); return np.eye(3) + X + X @ X * ((1 - c) / s_ ** 2)
    for f in range(NF):
        uc, vc = (cw / 2 if der[f] else -cw / 2) / FOCAL, (-ch / 2 if aba[f] else ch / 2) / FOCAL
        K[f] = K[f] @ gira_a(np.array([uc, 1, vc]), np.array([0, 1, 0.])).T
    print(f'mosaico: distancia focal {FOCAL:.0f} px (casilla {cw:.0f}x{ch:.0f})')
else: FOCAL, cw, ch = None, None, None
J = dict(nariz=0, orejaL=3, orejaR=4, hombroL=5, hombroR=6, codoL=7, codoR=8, caderaL=9, caderaR=10, rodillaL=11, rodillaR=12,
         tobilloL=13, tobilloR=14, dedoL=15, dedo2L=16, talonL=17, dedoR=18, dedo2R=19, talonR=20, munecaR=41, indiceR=28, medioR=32, meniqueR=40,
         munecaL=62, indiceL=49, medioL=53, meniqueL=61, acromL=67, acromR=68, cuello=69)
# --- de la cámara al mundo del pelotari (x su izquierda, y su espalda, z arriba) ---
# arriba: la normal del suelo, del plano que forman los pies (talones y dedos) de toda la toma
pies = K[:, [15, 16, 17, 18, 19, 20]].reshape(-1, 3); _, _, Vt = np.linalg.svd(pies - pies.mean(0)); up = Vt[2] * np.sign(Vt[2][2])
# izquierda: la línea de las caderas del primer fotograma, tumbada en el suelo
izq0 = K[0, J['caderaL']] - K[0, J['caderaR']]; izq0 -= (izq0 @ up) * up; izq0 /= np.linalg.norm(izq0)
atras0 = np.cross(up, izq0)               # (arriba × izquierda = atrás: así x, y, z quedan como en Blender, sin espejo)
R = np.array([izq0, atras0, up])          # filas: los ejes del pelotari en la cámara
assert np.linalg.det(R) > 0
Kw = K @ R.T                              # (los puntos, en ejes del pelotari)
# escala: la altura de la persona (nariz a tobillos, en el fotograma más erguido) frente a la nuestra
alto = max(np.linalg.norm(Kw[f, J['nariz']] - (Kw[f, J['tobilloL']] + Kw[f, J['tobilloR']]) / 2) for f in range(NF))
Wp = lambda n: AW @ B[pre + n].head_local
nuestro = (Wp('Head') - (Wp('LeftFoot') + Wp('RightFoot')) / 2).length * 1.05
ESC = nuestro / alto
print(f'{NOMBRE}: {NF} fotogramas a {FPS:.0f}/s; escala {ESC:.2f}')
Kw *= ESC
# --- a 30 fotogramas por segundo: los puntos, con curvas suaves (Catmull-Rom) entre los fotogramas del vídeo; los giros
# de los huesos se calculan después en cada fotograma, así que salen igual de suaves que los puntos ---
NS = int(round((NF - 1) * 30 / FPS)) + 1
def catmull(P_, t):
    i0 = min(int(t), len(P_) - 2); u = t - i0
    p0, p1, p2, p3 = P_[max(i0 - 1, 0)], P_[i0], P_[i0 + 1], P_[min(i0 + 2, len(P_) - 1)]
    return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u ** 3)
Ks = np.array([catmull(Kw, k * FPS / 30) for k in range(NS)])
# (la profundidad —la distancia a la cámara— es lo que peor mide el modelo: el sitio de la cadera a lo largo de la línea
# de la cámara se suaviza mucho; a lo ancho y a lo alto se deja como está)
eje = R @ np.array([0, 1.0, 0]); cad = (Ks[:, J['caderaL']] + Ks[:, J['caderaR']]) / 2; pr = cad @ eje
sig = 0.5 * 30; ker = np.exp(-0.5 * (np.arange(-45, 46) / sig) ** 2)
prs = np.array([np.sum(ker[max(0, 45 - k):45 + NS - k] * pr[max(0, k - 45):k + 46]) / np.sum(ker[max(0, 45 - k):45 + NS - k]) for k in range(NS)])
Ks += ((prs - pr)[:, None] * eje)[:, None, :]
v = lambda f, n: Vector(Ks[f, J[n]].tolist())
# --- objetivos por hueso: dirección (de cabeza a cola) y un vector de referencia perpendicular (para el giro sobre el eje) ---
def norm(x): return x.normalized() if x.length > 1e-9 else x
prev = {}
def flex(f, a_, b_, c_, clave):
    """eje en que se dobla una articulación (a-b-c): el del codo o la rodilla; si va casi recta no se sabe bien y se
    arrastra el del fotograma anterior (sin vueltas falsas)"""
    u, w = v(f, b_) - v(f, a_), v(f, c_) - v(f, b_); n = u.cross(w); ang = u.angle(w) if u.length and w.length else 0
    peso = min(1.0, max(0.0, (math.degrees(ang) - 8) / 20)); p = prev[clave]
    if n.length > 1e-9:
        n = n.normalized()
        if n.dot(p) < 0 and peso < 0.5: n = -n
        n = (n * peso + p * (1 - peso)).normalized()
    else: n = p
    n = norm(n - u.normalized() * n.dot(u.normalized())) if u.length else n
    prev[clave] = n; return n
def objetivos(f):
    O = {}
    cadL, cadR = v(f, 'caderaL'), v(f, 'caderaR'); hmL, hmR = v(f, 'hombroL'), v(f, 'hombroR')
    midC, midH = (cadL + cadR) / 2, (hmL + hmR) / 2
    O['_tronco'] = (norm(midH - midC), norm(cadL - cadR))
    O['_pecho'] = (norm(v(f, 'cuello') - midC), norm(v(f, 'acromL') - v(f, 'acromR')))
    oL, oR = v(f, 'orejaL'), v(f, 'orejaR')
    O['Head'] = (norm((oL + oR) / 2 - v(f, 'cuello')), norm(oL - oR))
    for L, s in (('Left', 'L'), ('Right', 'R')):
        n_codo = flex(f, 'hombro' + s, 'codo' + s, 'muneca' + s, 'codo' + s)
        O[L + 'Arm'] = (norm(v(f, 'codo' + s) - v(f, 'hombro' + s)), n_codo)
        # (el antebrazo sigue la bisagra del codo; la pronación la lleva la mano —y la mitad, el hueso de giro del antebrazo)
        O[L + 'ForeArm'] = (norm(v(f, 'muneca' + s) - v(f, 'codo' + s)), n_codo)
        O[L + 'Hand'] = (norm(v(f, 'medio' + s) - v(f, 'muneca' + s)), norm(v(f, 'indice' + s) - v(f, 'menique' + s)))
        n_rod = flex(f, 'cadera' + s, 'rodilla' + s, 'tobillo' + s, 'rodilla' + s)
        O[L + 'UpLeg'] = (norm(v(f, 'rodilla' + s) - v(f, 'cadera' + s)), n_rod)
        O[L + 'Leg'] = (norm(v(f, 'tobillo' + s) - v(f, 'rodilla' + s)), n_rod)
        dedos = (v(f, 'dedo' + s) + v(f, 'dedo2' + s)) / 2
        O[L + 'Foot'] = (norm(dedos - v(f, 'tobillo' + s)), norm(v(f, 'dedo2' + s) - v(f, 'dedo' + s)))   # (hacia el dedo pequeño: fuera)
    O['_raiz'] = midC
    return O
def giro_objetivo(d, r, d0, r0):
    """giro del mundo que lleva la dirección d0 a d y, sobre ella, la referencia r0 a r"""
    q1 = d0.rotation_difference(d)
    r1 = q1 @ r0; r1p = norm(r1 - d * r1.dot(d)); rp = norm(r - d * r.dot(d))
    if r1p.length < 1e-6 or rp.length < 1e-6: return q1
    return Quaternion(d, math.atan2(r1p.cross(rp).dot(d), r1p.dot(rp))) @ q1
# --- lo mismo medido en el reposo de nuestro pelotari (mira a -y: su izquierda es +x, su espalda +y) ---
assert Wp('LeftArm').x > Wp('RightArm').x
DEL, ATR = Vector((0, -1, 0)), Vector((0, 1, 0))
R0 = {}
hmL, hmR = Wp('LeftArm'), Wp('RightArm'); cdL, cdR = Wp('LeftUpLeg'), Wp('RightUpLeg')
R0['_tronco'] = (norm((hmL + hmR) / 2 - (cdL + cdR) / 2), norm(cdL - cdR))
R0['_pecho'] = (norm(Wp('Neck') - (cdL + cdR) / 2), norm(Wp('LeftScapula') - Wp('RightScapula')) if pre + 'LeftScapula' in B else norm(hmL - hmR))
R0['Head'] = (norm(Vector((0, -0.15, 1))), Vector((1, 0, 0)))     # (de la base del cuello a las orejas: algo adelantado)
for L in ('Left', 'Right'):
    fuera = Vector((1 if L == 'Left' else -1, 0, 0))
    dA = norm(Wp(L + 'ForeArm') - Wp(L + 'Arm')); nA = norm(dA.cross(DEL))     # (el antebrazo se dobla hacia delante)
    R0[L + 'Arm'] = (dA, nA); R0[L + 'ForeArm'] = (norm(Wp(L + 'Hand') - Wp(L + 'ForeArm')), nA)
    if pre + L + 'HandMiddle1' in B: R0[L + 'Hand'] = (norm(Wp(L + 'HandMiddle1') - Wp(L + 'Hand')), norm(Wp(L + 'HandIndex1') - Wp(L + 'HandPinky1')))
    else: R0[L + 'Hand'] = (R0[L + 'ForeArm'][0], None)   # (sin huesos de los dedos: la mano sigue al antebrazo en reposo y su giro se calibra en el primer fotograma)
    dU = norm(Wp(L + 'Leg') - Wp(L + 'UpLeg')); dL = norm(Wp(L + 'Foot') - Wp(L + 'Leg'))
    R0[L + 'UpLeg'] = (dU, norm(dU.cross(ATR))); R0[L + 'Leg'] = (dL, norm(dL.cross(ATR)))     # (la pierna se dobla hacia atrás)
    R0[L + 'Foot'] = (norm(Wp(L + 'ToeBase') - Wp(L + 'Foot')), fuera)
    prev['codo' + L[0]] = nA; prev['rodilla' + L[0]] = R0[L + 'UpLeg'][1]
# --- orden de los huesos (padres antes) y pose de cada fotograma ---
orden = []
def recorre(b):
    orden.append(b)
    for c in b.children: recorre(c)
for b in B:
    if b.parent is None: recorre(b)
ESPINA = {'Spine': 1 / 3, 'Spine1': 2 / 3, 'Spine2': 1.0}
# LÍMITES (1 dic 2026; el autor: «no es necesario que se deforme tanto el cuerpo»): el pelotari no copia las posturas
# extremas del vídeo (el brazo detrás de la cabeza, cruzando el pecho, el húmero retorcido, la cabeza muy torcida), que doblan
# la piel en la axila, la manga y el cuello; las suaviza hasta estos topes. LIMITES=0 copia el vídeo tal cual
LIMITES = os.environ.get('LIMITES', '1') == '1'
ELEV_MAX, CRUCE_MAX, HORIZ_MAX, GIRO_MAX, CODO_MAX, CABEZA_MAX = (float(os.environ.get(k, d)) for k, d in (('ELEV_MAX', '130'), ('CRUCE_MAX', '20'), ('HORIZ_MAX', '80'), ('GIRO_MAX', '35'), ('CODO_MAX', '125'), ('CABEZA_MAX', '20')))
def suave(x, a_, b_):
    """x hasta a_ tal cual; de ahí, se acerca a b_ sin pasarlo"""
    return x if x <= a_ else a_ + (b_ - a_) * math.tanh((x - a_) / (b_ - a_))
def giro_eje(q, eje):
    """separa q = columpio · giro, con el giro sobre el eje (aplicado primero)"""
    pe = eje * Vector((q.x, q.y, q.z)).dot(eje); tw = Quaternion((q.w, pe.x, pe.y, pe.z))
    tw = tw.normalized() if tw.magnitude > 1e-9 else Quaternion()
    return q @ tw.inverted(), tw
def ang_giro(tw, eje):
    a_ = math.degrees(2 * math.atan2(Vector((tw.x, tw.y, tw.z)).dot(eje), tw.w)); return (a_ + 180) % 360 - 180
PELVIS = 0.6     # (al doblarse hacia delante o de lado, la pelvis pone el 60 % y la columna el resto)
nm = lambda b: b.name[len(pre):] if b.name.startswith(pre) else b.name
raiz0 = None; poses = []
for f in range(NS):
    O = objetivos(f)
    for L in ('Left', 'Right'):
        if R0[L + 'Hand'][1] is None:
            # (en el primer fotograma, con el brazo suelto, la mano no está girada respecto al antebrazo: de ahí su referencia)
            d0h = R0[L + 'Hand'][0]; r0h = giro_objetivo(*O[L + 'ForeArm'], *R0[L + 'ForeArm']).inverted() @ O[L + 'Hand'][1]
            R0[L + 'Hand'] = (d0h, norm(r0h - d0h * r0h.dot(d0h)))
    d, r = O['_tronco']; d0, r0 = R0['_tronco']
    dP = Quaternion().slerp(d0.rotation_difference(d), PELVIS) @ d0
    qH = giro_objetivo(dP, r, d0, r0); qC = giro_objetivo(*O['_pecho'], *R0['_pecho']); qHd = giro_objetivo(*O['Head'], *R0['Head'])
    Wq = {}   # (giro del mundo de cada hueso respecto a su reposo)
    for b in orden:
        n = nm(b)
        if n == 'Hips': Wq[n] = qH
        elif n in ESPINA: Wq[n] = qH.slerp(qC, ESPINA[n])
        elif n == 'Neck': Wq[n] = qC.slerp(qHd, 0.5)
        elif n == 'Head': Wq[n] = qHd
        elif n in O and n in R0: Wq[n] = giro_objetivo(*O[n], *R0[n])
        else: Wq[n] = None   # (sigue a su padre: dedos, clavícula, omóplato, músculos y huesos de giro, que pone el juego)
    if LIMITES:
        # (cada articulación dentro de lo que la piel del pelotari aguanta sin doblarse: el vídeo da el ritmo y el gesto)
        iC = qC.inverted(); abajo = Vector((0, 0, -1))
        for L in ('Left', 'Right'):
            fuera = Vector((1 if L == 'Left' else -1, 0, 0)); dA0, nA0 = R0[L + 'Arm']
            d, nh = O[L + 'Arm']; dF = O[L + 'ForeArm'][0]; dc = iC @ d
            s_ = math.degrees(math.asin(max(-1.0, min(1.0, -dc.dot(fuera))))); s2 = suave(s_, CRUCE_MAX * 0.5, CRUCE_MAX)
            if s2 < s_:                                   # (sin cruzar el brazo más allá del centro del pecho)
                pp = dc - fuera * dc.dot(fuera)
                if pp.length > 1e-6: dc = pp.normalized() * math.cos(math.radians(s2)) - fuera * math.sin(math.radians(s2))
            hz = dc - abajo * dc.dot(abajo)
            if hz.length > 0.2:                           # (por delante, el brazo como mucho a HORIZ_MAX grados de abierto a un lado)
                ph = math.degrees(math.atan2(hz.dot(Vector((0, -1, 0))), hz.dot(fuera))); ph2 = suave(ph, HORIZ_MAX - 20, HORIZ_MAX)
                k_ = min(1.0, (hz.length - 0.2) / 0.3)
                if ph2 < ph: dc = Quaternion(abajo, math.radians((ph - ph2) * k_) * (-1 if L == 'Left' else 1)) @ dc
            th = math.degrees(dc.angle(abajo)); th2 = suave(th, ELEV_MAX - 25, ELEV_MAX)
            if th2 < th:                                  # (el brazo, como mucho a ELEV_MAX grados de colgando)
                ax = abajo.cross(dc)
                if ax.length > 1e-6: dc = Quaternion(ax.normalized(), math.radians(th2)) @ abajo
            dn = qC @ dc; qcor = d.rotation_difference(dn); nh = qcor @ nh; dF = qcor @ dF
            qa = giro_objetivo(dn, nh, dA0, nA0)
            sw, tw = giro_eje(iC @ qa, dA0); g_ = ang_giro(tw, dA0)
            qa = qC @ sw @ Quaternion(dA0, math.radians(math.copysign(suave(abs(g_), GIRO_MAX * 0.6, GIRO_MAX), g_)))   # (el húmero, sin retorcerse)
            dobla = suave(math.degrees(dn.angle(dF)), CODO_MAX - 20, CODO_MAX) - math.degrees(dA0.angle(R0[L + 'ForeArm'][0]))
            qf = qa @ Quaternion(nA0, math.radians(max(dobla, 0.0)))                 # (el codo, bisagra pura)
            dH0 = R0[L + 'Hand'][0]; qh = giro_objetivo(*O[L + 'Hand'], *R0[L + 'Hand'])
            sw, tw = giro_eje(qf.inverted() @ qh, dH0); g_ = ang_giro(tw, dH0); g2 = math.copysign(suave(abs(g_), 40, 60), g_)
            if sw.w < 0: sw.negate()
            sa = math.degrees(2 * math.acos(min(1.0, sw.w)))
            if sa > 45: sw = Quaternion().slerp(sw, 45 / sa)                         # (la muñeca, doblada como mucho 45°)
            Wq[L + 'Arm'] = qa; Wq[L + 'ForeArm'] = qf; Wq[L + 'Hand'] = qf @ sw @ Quaternion(dH0, math.radians(g2))
            if pre + L + 'ForeArmTwist' in B: Wq[L + 'ForeArmTwist'] = qf @ Quaternion(dH0, math.radians(g2 * 0.5))   # (la mitad del giro de la mano)
        rel = iC @ qHd
        if rel.w < 0: rel.negate()
        an = math.degrees(2 * math.acos(min(1.0, rel.w)))
        an2 = suave(an * 0.7, CABEZA_MAX * 0.5, CABEZA_MAX)
        Wq['Neck'] = qC; Wq['Head'] = qC @ (Quaternion().slerp(rel, an2 / an) if an > 0.1 else Quaternion())   # (cuello fijo con el pecho; la cabeza, poco)
    if raiz0 is None: raiz0 = O['_raiz']
    poses.append((Wq, O['_raiz'] - raiz0))
# --- a giros locales, un fotograma clave en cada fotograma (a 30/s), en una acción nueva ---
bpy.context.scene.render.fps = 30
act = bpy.data.actions.new(NOMBRE); arm.animation_data_create(); arm.animation_data.action = act
for pb in P: pb.rotation_quaternion = Quaternion(); pb.location = Vector()
A3 = AW.to_3x3().normalized().to_quaternion(); iA3 = A3.inverted()
LQ = {b.name: [] for b in orden}; LOC = []
for f, (Wq, dr) in enumerate(poses):
    M = {}
    for b in orden:
        n = nm(b)
        Lr = (b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local
        Mp = M[b.parent.name] if b.parent else Matrix.Identity(4)
        if Wq.get(n) is not None:
            Rw = (iA3 @ Wq[n] @ A3) @ b.matrix_local.to_quaternion()      # (orientación buscada, en el espacio del esqueleto)
            base = ((Mp @ Lr).to_quaternion()).inverted() @ Rw
        else: base = Quaternion()
        if LQ[b.name] and base.dot(LQ[b.name][-1]) < 0: base.negate()    # (mismo hemisferio que el anterior)
        LQ[b.name].append(base)
        loc = Vector()
        if n == 'Hips': loc = b.matrix_local.to_quaternion().inverted() @ (AW.to_3x3().inverted() @ dr); LOC.append(loc)
        M[b.name] = Mp @ Lr @ (Matrix.Translation(loc) @ base.to_matrix().to_4x4())
# (en el golpe rápido el vídeo sale movido y el codo, la muñeca y la mano bailan de un fotograma a otro: los giros de cada
# hueso se suavizan con sus vecinos, ¼ ½ ¼ dos veces; el primero y el último no se tocan. Se suavizan giros y no puntos:
# promediar puntos de un brazo que gira deprisa lo acortaría)
for _ in range(2):
    for k, L_ in LQ.items():
        Q = [q.copy() for q in L_]
        for f in range(1, len(Q) - 1):
            L_[f] = Quaternion(tuple(0.25 * a + 0.5 * b_ + 0.25 * c for a, b_, c in zip(Q[f - 1], Q[f], Q[f + 1]))).normalized()
for f in range(NS):
    for b in orden:
        pb = P[b.name]; pb.rotation_quaternion = LQ[b.name][f]; pb.location = LOC[f] if nm(b) == 'Hips' else Vector()
        pb.keyframe_insert('rotation_quaternion', frame=1 + f); pb.keyframe_insert('location', frame=1 + f)
fcs = act.fcurves if hasattr(act, 'fcurves') else [fc for l in act.layers for s in l.strips for cb in s.channelbags for fc in cb.fcurves]
for fc in fcs:
    for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
arm.animation_data.action = None
tr = arm.animation_data.nla_tracks.new(); tr.name = NOMBRE; tr.strips.new(NOMBRE, 1, act); tr.mute = True
for pb in P: pb.rotation_quaternion = Quaternion(); pb.location = Vector()
# --- la cámara del vídeo, en el mundo del juego (para comparar fotograma a fotograma): de la cámara del modelo, con la
# cadera del primer fotograma puesta sobre la de nuestro pelotari ---
if FOCAL:
    off = Wp('Hips') - Vector(((Kw[0, J['caderaL']] + Kw[0, J['caderaR']]) / 2).tolist())
    pos, fw, upc = off, Vector((R @ np.array([0, 1.0, 0])).tolist()), Vector((R @ np.array([0, 0, 1.0])).tolist())
    t3 = lambda x: [x.x, x.z, -x.y]
    json.dump(dict(pos=t3(pos), fw=t3(fw), up=t3(upc), fov=math.degrees(2 * math.atan(ch / 2 / FOCAL)), aspecto=cw / ch, fps_video=FPS),
              open(os.path.splitext(SAL)[0] + '-cam.json', 'w'))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True, export_extras=True, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL, f'({NS} fotogramas a 30/s)')
