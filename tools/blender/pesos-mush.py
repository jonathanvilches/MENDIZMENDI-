# PESOS DEL HOMBRO SACADOS DEL ALISADO (1 dic 2026). Con los pesos del cuerpo base, al llevar el brazo a sus posturas
# extremas la piel del hombro y de la axila se pliega (en una persona la piel y la camiseta se estiran). El alisado que
# conserva el detalle de reposo («Corrective Smooth» de Blender, el «delta mush» de los estudios) lo deja muy bien en
# cualquier postura, pero en el juego no se puede calcular en cada fotograma. Lo que hacen los estudios —en Maya, «Bake
# Deformer»— es pasar ese alisado a los pesos de los huesos: se pone el brazo en unas cuarenta posturas que cubren todo su
# recorrido (arriba de lado y por delante, atrás, cruzado por delante del pecho, con el húmero girado), con el omóplato
# acompañando como en el juego; en cada una se calcula la piel alisada; y, punto a punto, se buscan los pesos —positivos,
# que sumen uno y como mucho cuatro huesos— que mejor reproducen esa piel en todas a la vez, sin alejarse sin motivo de los
# que tenía. Luego se suavizan un poco entre vecinos. Así la piel se dobla bien en cualquier postura, también en las
# intermedias, sin formas de corrección. Lo mismo en el codo: doblado hasta 145°, con el brazo abajo, por delante y arriba
# (el saque), y con la mano girada.
# La cabeza y el cuello de la camiseta (la pieza de Meshy) no se tocan.
# Uso: python tools/blender/pesos-mush.py -- entrada.glb salida.glb   (VUELTAS=40, RADIO=0.25, VOL=0)
import bpy, sys, os, math
import numpy as np
from mathutils import Vector, Quaternion, Matrix, kdtree
a = sys.argv[sys.argv.index('--') + 1:]
ENT, SAL = a[0], a[1]
VUELTAS = int(os.environ.get('VUELTAS', '40')); RADIO = float(os.environ.get('RADIO', '0.25'))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ENT, merge_vertices=True)   # (los puntos repetidos en las costuras de la textura, unidos: el alisado los abría)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
ob = next(o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers))
amod = next(m for m in ob.modifiers if m.type == 'ARMATURE')
# (la piel de partida, con la mezcla de siempre —la de las matrices, la que ajustan los pesos de aquí y la que usa el juego
# para este cuerpo—, no la de volumen conservado: esa gira cada punto de la franja alrededor de la articulación sin acercarlo
# y, con el brazo arriba o cruzado, la axila y la espalda salían como un globo, y el alisado lo copiaba. VOL=1: la de antes)
amod.use_deform_preserve_volume = os.environ.get('VOL', '0') == '1'
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.pose.bones) else ''
# (el deltoides gira la mitad que el brazo: tools/blender/huesos-extra.py)
for _l in ('Left', 'Right'):
    _d = arm.pose.bones.get(pre + _l + 'Deltoid')
    if _d and not any(c.type == 'COPY_ROTATION' for c in _d.constraints):
        _c = _d.constraints.new('COPY_ROTATION'); _c.target = arm; _c.subtarget = pre + _l + 'Arm'; _c.target_space = 'LOCAL'; _c.owner_space = 'LOCAL'; _c.influence = 0.5
P_ = arm.pose.bones
for pb in P_: pb.rotation_mode = 'QUATERNION'
upd = lambda: bpy.context.view_layer.update()
me = ob.data; NV = len(me.vertices); MW = ob.matrix_world
REST = np.array([list(MW @ v.co) for v in me.vertices])
arriba = Vector((0, 0, 1)); delante = Vector((0, -1, 0))
if (arm.matrix_world.to_3x3() @ delante).y > 0: delante = -delante
def reposo():
    for pb in P_: pb.rotation_quaternion = Quaternion(); pb.location = Vector(); pb.scale = Vector((1, 1, 1))
    upd()
def girar(pb, q):
    M = pb.matrix.copy(); h = M.to_translation()
    pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ M; upd()
def dir_(pb): return (pb.tail - pb.head).normalized()
def fuera_de(lado):
    A0 = arm.data.bones[pre + lado + 'Arm'].head_local; return Vector((A0.x, 0, 0)).normalized()
def ab(l, e): r = math.radians(e); return fuera_de(l) * math.sin(r) + Vector((0, 0, -math.cos(r)))
def fl(l, g): r = math.radians(g); return delante * math.sin(r) + Vector((0, 0, -math.cos(r))) + fuera_de(l) * 0.12
def esc(l, e): r = math.radians(e); return (fuera_de(l) + delante).normalized() * math.sin(r) + Vector((0, 0, -math.cos(r)))
def hz(l, h, e=90): r = math.radians(h); v = fuera_de(l) * math.cos(r) + delante * math.sin(r); z = math.radians(e); return v * math.sin(z) + Vector((0, 0, -math.cos(z)))
def giro_natural(l, h, e=90):
    # (el giro del húmero sobre su eje con el que una persona cruza el brazo: primero lo sube de lado hasta su altura y luego
    # lo barre en horizontal. El arco más corto desde el reposo, el que da pose(), lo deja girado hacia dentro —a 130°, unos
    # 100°— y arrastraba la piel de la espalda en una bola. En los golpes del juego, al cruzar, va de 0 a 105°, unos 50 de media)
    d0 = dir_(P_[pre + l + 'Arm']); f_ = fuera_de(l); z = math.radians(e)
    vab = f_ * math.sin(z) + Vector((0, 0, -math.cos(z))); d1 = hz(l, h, e).normalized()
    qab = d0.rotation_difference(vab)
    hv, hd = Vector((vab.x, vab.y, 0)).normalized(), Vector((d1.x, d1.y, 0)).normalized()
    qsw = Quaternion((0, 0, 1), math.atan2(hv.cross(hd).z, hv.dot(hd)))
    r = d0.rotation_difference(d1).inverted() @ (qsw @ qab)
    tw = math.degrees(2 * math.atan2(Vector(r[1:]).dot(d0), r[0])); tw = (tw + 180) % 360 - 180
    return -tw * (1 if l == 'Right' else -1)
def pose(lado, d1, codo=0.0, giro=0.0, prono=0.0):
    # (como tools/blender/hombro-prueba.py: el omóplato, un cuarto del giro del brazo que pasa de 15°; el codo hacia delante;
    # el húmero girado sobre su eje y su hueso de giro la mitad al revés)
    reposo()
    if callable(giro): giro = giro(lado)
    ARM, FORE, SHO = P_[pre + lado + 'Arm'], P_[pre + lado + 'ForeArm'], P_[pre + lado + 'Shoulder']; ATW = P_.get(pre + lado + 'ArmTwist')
    d1 = d1.normalized(); d0 = dir_(ARM); e_ = max(0.0, math.degrees(d0.angle(d1)) - 15.0) / 4.0; eje = d0.cross(d1)
    if eje.length > 1e-6 and e_ > 0: girar(SHO, Quaternion(eje.normalized(), math.radians(e_)))
    girar(ARM, dir_(ARM).rotation_difference(d1))
    if codo:
        dA = dir_(ARM); ref = delante if abs(dA.dot(delante)) < 0.9 else arriba; n = dA.cross(ref).normalized()
        for sg in (1, -1):
            M0 = FORE.matrix.copy(); girar(FORE, Quaternion(n * sg, math.radians(codo)))
            if dir_(FORE).dot(ref) > 0.3 or codo < 20: break
            FORE.matrix = M0; upd()
    if giro:
        s_ = 1 if lado == 'Right' else -1
        girar(ARM, Quaternion(dir_(ARM), math.radians(-giro * s_)))
        if ATW: girar(ATW, Quaternion(dir_(ARM), math.radians(giro * s_ * 0.5)))
    if prono:
        # (la mano girada sobre el antebrazo —pronación y supinación— y el hueso de giro del antebrazo, la mitad)
        HAND = P_[pre + lado + 'Hand']; FTW = P_.get(pre + lado + 'ForeArmTwist'); s_ = 1 if lado == 'Right' else -1
        girar(HAND, Quaternion(dir_(FORE), math.radians(prono * s_)))
        if FTW: girar(FTW, Quaternion(dir_(FORE), math.radians(prono * s_ * 0.5)))
POSTURAS = ([(lambda l, e=e: ab(l, e), 0, 0) for e in (30, 60, 90, 120, 150, 170)] +
            [(lambda l, e=e: fl(l, e), 0, 0) for e in (30, 60, 90, 120, 150, 170)] +
            [(lambda l, e=e: esc(l, e), 0, 0) for e in (60, 110, 160)] +
            [(lambda l, e=e: fl(l, e), 0, 0) for e in (-20, -45)] +
            [(lambda l, h=h: hz(l, h), 25 if h > 60 else 0, (lambda l, h=h, k=k: giro_natural(l, h) * k)) for h in (30, 60, 100, 130) for k in (0.5, 1.0)] +
            [(lambda l, h=h: hz(l, h, 50), 20, (lambda l, h=h, k=k: giro_natural(l, h, 50) * k)) for h in (60, 110) for k in (0.5, 1.0)] +
            [(lambda l: ab(l, 90), 90, g) for g in (60, 90, -40, -70)] +
            [(lambda l: fl(l, 90), 90, g) for g in (45, -45)] +
            [(lambda l: ab(l, 150), 60, g) for g in (40, -30)] +
            [(lambda l: fl(l, -30), 70, -40)])
POSTURAS = [(f, c, g, 0.0) for f, c, g in POSTURAS]
# (el codo: doblado de poco a del todo, con el brazo abajo, por delante y arriba —el saque—, y con la mano girada)
POSTURAS_CODO = ([(lambda l: ab(l, 15), c, 0, 0.0) for c in (45, 90, 120, 145)] +
                 [(lambda l: fl(l, 80), c, 0, 0.0) for c in (60, 110, 140)] +
                 [(lambda l: fl(l, 160), c, 0, 0.0) for c in (90, 130)] +
                 [(lambda l: ab(l, 15), c, 0, p) for c in (20, 90) for p in (70, -70)] +
                 [(lambda l: fl(l, 60), 100, 0, p) for p in (60, -60)])
ZONAS = [('Arm', RADIO, POSTURAS, ('Spine', 'Spine1', 'Spine2', 'Neck', '{l}Shoulder', '{l}Deltoid', '{l}Arm', '{l}ArmTwist', '{l}ForeArm', '{l}ForeArmTwist')),
         ('ForeArm', 0.13, POSTURAS_CODO, ('{l}Arm', '{l}ArmTwist', '{l}ForeArm', '{l}ForeArmTwist', '{l}Hand'))]
# (la pieza de Meshy —cabeza y cuello de la camiseta— fuera; el alisado se apaga a 4 cm de ella)
pieza_v = {i for poly in me.polygons if me.materials[poly.material_index] and me.materials[poly.material_index].name != 'cuerpo' for i in poly.vertices}
KDP = kdtree.KDTree(max(1, len(pieza_v)))
for i in pieza_v: KDP.insert(Vector(REST[i]), i)
KDP.balance()
# EL BRAZO NO TIRA DE LA ESPALDA. Los pesos del cuerpo base dejan algo del brazo (de 0,1 a 0,3) sobre el omóplato, hasta
# 16 cm del hombro: al cruzar el brazo por delante, esa piel se iba con él y se despegaba de la espalda. En una persona la
# piel del omóplato va con el omóplato (aquí el hueso Shoulder). Detrás del hombro, por encima de la axila y más allá del
# deltoides (a más de 8,5 cm del centro del hombro), lo que tenía del brazo pasa al omóplato, con transiciones suaves.
# La axila (por debajo) no se toca: se estira con el brazo. ESPALDA=0: sin esto
if os.environ.get('ESPALDA', '1') == '1':
    atras_ = -(arm.matrix_world.to_3x3() @ delante).normalized()
    cl_ = lambda x: max(0.0, min(1.0, x))
    for lado in ('Right', 'Left'):
        c_ = arm.matrix_world @ arm.data.bones[pre + lado + 'Arm'].head_local
        gA_ = [g for g in (ob.vertex_groups.get(pre + lado + 'Arm'), ob.vertex_groups.get(pre + lado + 'ArmTwist')) if g]
        gS_ = ob.vertex_groups.get(pre + lado + 'Shoulder'); n_ = 0
        if not gS_: continue
        idxA = {g.index for g in gA_}
        for v in me.vertices:
            q_ = MW @ v.co - c_; f_ = cl_((q_.dot(atras_) - 0.02) / 0.03) * cl_((q_.length - 0.085) / 0.04) * cl_((q_.z + 0.06) / 0.04)
            if f_ <= 0: continue
            pas_ = 0.0
            for g in v.groups:
                if g.group in idxA and g.weight > 0:
                    pas_ += g.weight * f_; ob.vertex_groups[g.group].add([v.index], g.weight * (1 - f_), 'REPLACE')
            if pas_ > 0:
                w_s = next((g.weight for g in v.groups if g.group == gS_.index), 0.0); gS_.add([v.index], w_s + pas_, 'REPLACE'); n_ += 1
        print(f'{lado}: {n_} puntos de la espalda pasan del brazo al omóplato')
gnom = {g.index: g.name for g in ob.vertex_groups}
W0 = [{gnom[g.group]: g.weight for g in v.groups if g.weight > 1e-4 and gnom[g.group] in arm.data.bones} for v in me.vertices]
# vecinos, para suavizar al final
ed = np.array([e.vertices[:] for e in me.edges])
def deformada():
    dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg); m = ev.to_mesh()
    co = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', co); ev.to_mesh_clear()
    Mw = np.array(MW); return co.reshape(-1, 3) @ Mw[:3, :3].T + Mw[:3, 3]
for (centro, radio_, posturas_, huesos_), lado in [(z_, l_) for z_ in ZONAS for l_ in ('Right', 'Left')]:
    A = arm.matrix_world @ arm.data.bones[pre + (centro if centro in ('Spine2',) else lado + centro)].head_local
    d = np.linalg.norm(REST - np.array(A), axis=1)
    k = np.clip(1 - (d - radio_ * 0.65) / (radio_ * 0.35), 0, 1)
    for i in np.nonzero(k > 0)[0]:
        if pieza_v:
            _, _, dp = KDP.find(Vector(REST[i])); k[i] *= min(1.0, dp / 0.04)
    zona = ob.vertex_groups.new(name='mush_' + lado)
    for i in np.nonzero(k > 0)[0]: zona.add([int(i)], float(k[i]), 'REPLACE')
    cs = ob.modifiers.new('mush', 'CORRECTIVE_SMOOTH'); cs.vertex_group = zona.name; cs.factor = 1.0; cs.iterations = VUELTAS
    cs.smooth_type = 'LENGTH_WEIGHTED'; cs.rest_source = 'ORCO'; cs.use_only_smooth = False; cs.use_pin_boundary = False
    idx = np.nonzero(k > 1e-3)[0]
    huesos = [pre + n.format(l=lado) for n in huesos_]
    huesos = [h for h in huesos if h in arm.data.bones]
    # en cada postura: la piel alisada (el objetivo) y cómo lleva cada hueso cada punto de reposo
    Y, T = [], []
    for f, codo, giro, prono in posturas_:
        pose(lado, f(lado), codo, giro, prono)
        Y.append(deformada()[idx])
        mats = []
        for h in huesos:
            pb = P_[h]; S = arm.matrix_world @ pb.matrix @ pb.bone.matrix_local.inverted() @ arm.matrix_world.inverted()
            mats.append(np.array(S))
        T.append(mats)
    ob.modifiers.remove(cs); reposo()
    NP_ = len(posturas_); H = len(huesos); Xh = np.hstack([REST[idx], np.ones((len(idx), 1))])
    # (columnas: la posición a la que cada hueso llevaría el punto en cada postura)
    COL = np.zeros((len(idx), NP_, 3, H))
    for p in range(NP_):
        for j in range(H): COL[:, p, :, j] = Xh @ T[p][j][:3, :].T
    Yv = np.stack(Y, axis=1)   # (n, P, 3)
    lam = 1e-4
    def resolver(Am, bv, w0):
        act = list(range(Am.shape[1]))
        for _ in range(Am.shape[1]):
            Aa = Am[:, act]; n_ = len(act)
            Hm = Aa.T @ Aa + lam * np.eye(n_); g = Aa.T @ bv + lam * w0[act]
            K = np.zeros((n_ + 1, n_ + 1)); K[:n_, :n_] = Hm; K[:n_, n_] = 1; K[n_, :n_] = 1
            sol = np.linalg.solve(K, np.concatenate([g, [1.0]])); w = sol[:n_]
            if (w >= -1e-9).all() or n_ == 1: break
            act.pop(int(np.argmin(w)))
        out = np.zeros(Am.shape[1]); out[act] = np.clip(w, 0, None); s_ = out.sum()
        return out / s_ if s_ > 0 else w0
    err0, err1 = [], []
    WF = np.zeros((len(idx), H)); WO = np.zeros((len(idx), H)); salta = np.zeros(len(idx), dtype=bool)
    for n_, i in enumerate(idx):
        w0 = np.array([W0[i].get(h, 0.0) for h in huesos]); otros = sum(w for b_, w in W0[i].items() if b_ not in huesos)
        # (los puntos que también dependen de otros huesos —el otro hombro, la cabeza— se quedan como estaban)
        if otros > 0.02 or w0.sum() < 1e-6: WF[n_] = w0 / max(w0.sum(), 1e-9); WO[n_] = WF[n_]; salta[n_] = True; continue
        w0 = w0 / w0.sum()
        Am = COL[n_].reshape(NP_ * 3, H); bv = Yv[n_].reshape(-1)
        w = resolver(Am, bv, w0)
        if (w > 1e-4).sum() > 4:
            top = np.argsort(-w)[:4]; Am4 = Am[:, top]; w4 = resolver(Am4, bv, w0[top] / max(w0[top].sum(), 1e-9)); w = np.zeros(H); w[top] = w4
        WF[n_] = w; WO[n_] = w0
        err0.append(np.sqrt(np.mean((Am @ w0 - bv) ** 2))); err1.append(np.sqrt(np.mean((Am @ w - bv) ** 2)))
    # (un poco de suavizado entre vecinos, y paso suave al borde de la zona)
    pos = {int(i): n_ for n_, i in enumerate(idx)}
    for _ in range(3):
        acc = np.zeros_like(WF); cnt = np.zeros(len(idx))
        for u, v in ed:
            if u in pos and v in pos: acc[pos[u]] += WF[pos[v]]; acc[pos[v]] += WF[pos[u]]; cnt[pos[u]] += 1; cnt[pos[v]] += 1
        m_ = cnt > 0; WF[m_] = 0.6 * WF[m_] + 0.4 * acc[m_] / cnt[m_, None]
    WF = WF * k[idx, None] + WO * (1 - k[idx, None])
    NUEVO = {}
    for n_, i in enumerate(idx):
        if salta[n_]: continue
        w = WF[n_].copy(); top = np.argsort(-w)[:4]; w4 = np.zeros(H); w4[top] = w[top]; w4[w4 < 1e-3] = 0
        if w4.sum() > 0: NUEVO[int(i)] = (huesos, w4 / w4.sum())
    # (a la malla ya, para que el otro lado parta de estos: los huesos de la zona, sustituidos; los demás, como estaban)
    for i, (hs, w) in NUEVO.items():
        for h in hs:
            g = ob.vertex_groups.get(h)
            if g: g.remove([i])
        for h, x in zip(hs, w):
            if x <= 0: continue
            g = ob.vertex_groups.get(h) or ob.vertex_groups.new(name=h); g.add([i], float(x), 'REPLACE')
        W0[i] = {gnom_[g.group]: g.weight for g in me.vertices[i].groups if g.weight > 1e-4 and gnom_.get(g.group) in arm.data.bones} if (gnom_ := {g.index: g.name for g in ob.vertex_groups}) else W0[i]
    print(f'{lado} {centro}: {len(idx)} puntos, {NP_} posturas; diferencia con el alisado (media cuadrática por punto): antes {np.mean(err0) * 1000:.1f} mm, después {np.mean(err1) * 1000:.1f} mm')
for g in [g for g in ob.vertex_groups if g.name.startswith('mush_')]: ob.vertex_groups.remove(g)
reposo()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=False, export_morph=True, export_morph_normal=False, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
