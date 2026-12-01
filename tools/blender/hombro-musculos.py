# LOS MÚSCULOS DEL HOMBRO (1 dic 2026). Segundo paso del hombro nuevo, sobre el esqueleto de tools/blender/hombro-huesos.py
# (las marcas: esternoclavicular SC, acromioclavicular AC, cabeza del húmero GH, acromion, espina y ángulos del omóplato).
# Referencias: las láminas y vídeos del autor (acción del deltoides, grupo lateral, vistas de las tres porciones, corte con
# las bolsas serosas).
#
# 1. LA FORMA EN REPOSO (bajo la camiseta)
#    El deltoides es una gota: ancho arriba —su origen va del tercio de fuera de la clavícula (porción anterior), por el
#    acromion (media), a la espina del omóplato (posterior)—, con la panza más gruesa a un tercio de su largo y acabando en
#    punta, la V del tendón, en la tuberosidad deltoidea, a media altura del húmero (11 cm de la cabeza). La panza saca el
#    hombro hasta DELT_MM (18 mm) por fuera, algo menos por delante y por detrás: el hombro queda más ancho que el brazo,
#    como en las láminas. Entre su borde de delante y el pectoral, el surco deltopectoral (un valle de 4 mm). La piel se
#    empuja por su normal, el empuje se suaviza entre vecinos y las normales se recalculan.
#
# 2. MÚSCULOS QUE SE MUEVEN: un hueso por porción del deltoides (DeltoidAnt, DeltoidMed, DeltoidPost), de su origen a la
#    inserción. El origen va con su hueso (la anterior con la clavícula; la media y la posterior con el omóplato); la
#    inserción, con el húmero (un hueso guía, DeltoidIns, hijo del brazo). En cada fotograma el hueso del músculo apunta de
#    su origen a la inserción y se estira o se acorta a lo largo; a lo ancho cambia al revés (1/√ del estiramiento): conserva
#    el volumen, y al contraerse —brazo arriba— engorda, como el músculo. Así la panza nunca se dobla por un punto: va
#    siempre tendida entre el hombro y el brazo.
#
# 3. LA PIEL, POR MÚSCULOS
#    - Deltoides: cada punto, según su porción (por dónde está alrededor del brazo) y según su sitio a lo largo de ella
#      (u: 0 en el origen, 1 en la inserción): cerca del origen, con el hueso del origen; en la panza, con el hueso del
#      músculo; cerca de la inserción, con el brazo (y su hueso de giro).
#    - La paleta de la espalda, con el omóplato (resbala sobre las costillas); lo alto del hombro por fuera de la
#      acromioclavicular, también.
#    - El resto (pecho, axila, cuello, el brazo más abajo), como estaba.
#    Todo se suaviza y se funde con lo de alrededor.
# Uso: python tools/blender/hombro-musculos.py -- esqueleto.glb salida.glb
import bpy, sys, os, math, json
import numpy as np
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
ENT, SAL = a[0], a[1]
DELT = float(os.environ.get('DELT_MM', '18')) / 1000; SURCO = float(os.environ.get('SURCO_MM', '4')) / 1000; T_INS = float(os.environ.get('T_INS', '0.11'))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); AW = arm.matrix_world; AWi = AW.inverted()
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.data.bones) else ''
ob = max((o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)), key=lambda o: len(o.data.vertices))
me = ob.data; MW = ob.matrix_world; MWi = MW.inverted(); NV = len(me.vertices)
X = np.array([list(MW @ v.co) for v in me.vertices])
CU = np.zeros(NV, bool)
for p in me.polygons:
    m_ = me.materials[p.material_index]
    if m_ and m_.name == 'cuerpo': CU[list(p.vertices)] = True
sm = lambda a_, b_, x: np.clip((x - a_) / (b_ - a_), 0, 1) ** 2 * (3 - 2 * np.clip((x - a_) / (b_ - a_), 0, 1))
DEL = np.array([0, -1.0, 0])
if (AW.to_3x3() @ Vector((0, -1, 0))).y > 0: DEL = -DEL
B = arm.data.bones
MARCAS = json.loads(arm['marcas_hombro']) if 'marcas_hombro' in arm else None
if MARCAS is None: raise SystemExit('faltan las marcas del hombro: antes, tools/blender/hombro-huesos.py')
ED = np.array([e.vertices[:] for e in me.edges])
def suaviza(v, n, mascara=None):
    for _ in range(n):
        acc = np.zeros_like(v); cnt = np.zeros(NV)
        np.add.at(acc, ED[:, 0], v[ED[:, 1]]); np.add.at(acc, ED[:, 1], v[ED[:, 0]]); np.add.at(cnt, ED[:, 0], 1); np.add.at(cnt, ED[:, 1], 1)
        nv = 0.5 * v + 0.5 * (acc / np.maximum(cnt, 1)[(...,) + (None,) * (v.ndim - 1)])
        v = nv if mascara is None else np.where(mascara[(...,) + (None,) * (v.ndim - 1)], nv, v)
    return v
# ---------------------------------------------------------------------------------------------------------------------
# geometría de cada deltoides, en el marco del brazo: t a lo largo del húmero desde la cabeza, φ alrededor (0 fuera, +90
# delante, -90 detrás, ±180 la axila)
# ---------------------------------------------------------------------------------------------------------------------
GEO = {}
for lado, M in MARCAS.items():
    GH, E = np.array(M['GH']), np.array(M['codo']); s = np.sign(GH[0])
    ax = (E - GH) / np.linalg.norm(E - GH); fuera = np.array([s, 0, 0.0]); Lv = fuera - (fuera @ ax) * ax; Lv /= np.linalg.norm(Lv)
    Fv = np.cross(ax, Lv); Fv = Fv if Fv @ DEL > 0 else -Fv
    q = X - GH; t = q @ ax; rad = q - t[:, None] * ax; rn = np.linalg.norm(rad, axis=1)
    phi = np.where(rn > 0.015, np.degrees(np.arctan2(rad @ Fv, rad @ Lv)), 0.0)
    dist = np.linalg.norm(q, axis=1)
    # (la gota: de lo alto del hombro, t = -6 cm, a la inserción; ancha —±125° alrededor— hasta la cabeza y estrechándose
    # hasta ±12° en la V de la inserción)
    T0 = -0.06; W = 12 + 113 * (1 - sm(0.0, T_INS, t))
    sl = np.clip((t - T0) / (T_INS - T0), 0, 1)
    largo = sm(0.0, 0.35, sl) * (1 - sm(0.55, 1.0, sl))                       # (la panza, a un tercio)
    ancho = 1 - sm(0.70 * W, W, np.abs(phi))
    cerca = (1 - sm(0.10, 0.13, dist)) * (t > T0 - 0.01) * (t < T_INS + 0.01) * ((X[:, 0] - GH[0]) * s > -0.06)
    terr = largo * 0 + sm(0.0, 0.12, sl) * (1 - sm(0.92, 1.0, sl)) * ancho * cerca * CU   # (territorio del deltoides, para la piel)
    GEO[lado] = dict(GH=GH, ax=ax, Lv=Lv, Fv=Fv, t=t, phi=phi, rn=rn, W=W, sl=sl, largo=largo, ancho=ancho, cerca=cerca, terr=terr, s=s)
# ---------------------------------------------------------------------------------------------------------------------
# 1. LA FORMA EN REPOSO
# ---------------------------------------------------------------------------------------------------------------------
def normales(c):
    n = np.zeros_like(c)
    for p in me.polygons:
        vs = list(p.vertices); v0 = c[vs[0]]
        for k in range(1, len(vs) - 1): n[vs] += np.cross(c[vs[k]] - v0, c[vs[k + 1]] - v0)
    clave = {}
    for i, x in enumerate(np.round(c, 5)): clave.setdefault(tuple(x), []).append(i)
    for ids in clave.values():
        if len(ids) > 1: n[ids] = n[ids].sum(0)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
N0 = normales(X); d = np.zeros(NV); g = np.zeros(NV)
for lado, G in GEO.items():
    perfil = (0.75 + 0.25 * np.cos(np.radians(G['phi'])))                      # (más grueso por fuera que delante y detrás)
    d = np.maximum(d, DELT * G['largo'] * G['ancho'] * perfil * G['cerca'])
    # (el surco deltopectoral: en el borde de delante del deltoides, del tercio de fuera de la clavícula hacia el brazo)
    g = np.maximum(g, SURCO * np.exp(-((G['phi'] - G['W']) / 10.0) ** 2) * sm(-0.05, -0.03, G['t']) * (1 - sm(0.06, 0.10, G['t'])) * G['cerca'])
d[~CU] = 0; g[~CU] = 0; d = suaviza(d, 18, CU) - suaviza(g, 4, CU)
nuevo = X + N0 * d[:, None]
for i in np.nonzero(np.abs(d) > 1e-6)[0]: me.vertices[i].co = MWi @ Vector(nuevo[i])
print(f'forma del deltoides: {int((d > 1e-4).sum())} puntos, hasta {d.max() * 1000:.1f} mm; surco hasta {max(0, -d.min()) * 1000:.1f} mm')
try:
    N1 = normales(nuevo); Ni = np.array([list((MW.to_3x3().inverted() @ Vector(n)).normalized()) for n in N1])
    viejas = np.zeros((NV, 3)); cn = me.corner_normals
    for l in me.loops: viejas[l.vertex_index] += cn[l.index].vector
    viejas /= np.maximum(np.linalg.norm(viejas, axis=1, keepdims=True), 1e-12)
    pe = np.clip(np.abs(d) / 0.002, 0, 1)[:, None]; fin = viejas * (1 - pe) + Ni * pe; fin /= np.maximum(np.linalg.norm(fin, axis=1, keepdims=True), 1e-12)
    me.normals_split_custom_set_from_vertices([tuple(x) for x in fin])
except Exception as ex: print('normales:', ex)
me.update(); X = nuevo
# ---------------------------------------------------------------------------------------------------------------------
# 2. LOS HUESOS DE LOS MÚSCULOS
# ---------------------------------------------------------------------------------------------------------------------
bpy.context.view_layer.objects.active = arm; arm.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); eb = arm.data.edit_bones
L_ = lambda p: AWi @ Vector(p)
MUSC = {}
for lado, M in MARCAS.items():
    G = GEO[lado]; GH = G['GH']
    SC, AC, ACR, RAIZ = (np.array(M[k]) for k in ('SC', 'AC', 'acromion', 'raiz_espina'))
    INS = GH + G['ax'] * T_INS + G['Lv'] * 0.015                                # (la tuberosidad deltoidea, en el hueso)
    ORIG = {'DeltoidAnt': (SC + 0.8 * (AC - SC) + DEL * 0.012, 'Shoulder'), 'DeltoidMed': (ACR, 'Scapula'), 'DeltoidPost': (RAIZ + 0.6 * (ACR - RAIZ), 'Scapula')}
    ins = eb.get(pre + lado + 'DeltoidIns') or eb.new(pre + lado + 'DeltoidIns')
    ins.head = L_(INS); ins.tail = L_(INS + G['ax'] * 0.02); ins.parent = eb[pre + lado + 'Arm']; ins.use_deform = False
    MUSC[lado] = {}
    for nm, (O, padre) in ORIG.items():
        b_ = eb.get(pre + lado + nm) or eb.new(pre + lado + nm)
        b_.head = L_(O); b_.tail = L_(INS); b_.roll = 0.0; b_.parent = eb[pre + lado + padre]; b_.use_deform = True; b_.use_connect = False
        MUSC[lado][nm] = dict(O=O, I=INS, padre=padre)
    print(f'{lado}: músculos ' + ', '.join(f'{nm} {np.linalg.norm(INS - v["O"]) * 100:.1f} cm' for nm, v in MUSC[lado].items()))
bpy.ops.object.mode_set(mode='OBJECT')
# ---------------------------------------------------------------------------------------------------------------------
# 3. LA PIEL, POR MÚSCULOS
# ---------------------------------------------------------------------------------------------------------------------
gn = {g.index: g.name for g in ob.vertex_groups}
W0 = [{gn[g.group]: g.weight for g in v.groups if g.weight > 1e-5 and gn[g.group] in B} for v in me.vertices]
NUEVO = [dict(w) for w in W0]; tocado = np.zeros(NV, bool)
sp2 = np.array(AW @ B[pre + 'Spine2'].head_local)
for lado, M in MARCAS.items():
    G = GEO[lado]; s = G['s']; n_ = lambda k: pre + lado + k
    AC = np.array(M['AC'])
    # (la paleta del omóplato y lo alto del hombro por fuera de la acromioclavicular: con el omóplato)
    lat = (X[:, 0] - sp2[0]) * s; atr = -((X - sp2) @ DEL); dz = X[:, 2] - AC[2]
    pal = sm(0.045, 0.085, lat) * sm(0.0, 0.03, atr) * sm(-0.21, -0.15, dz) * (1 - sm(0.0, 0.04, dz)) * CU
    acr = sm(-0.005, 0.02, (X[:, 0] - AC[0]) * s) * (1 - sm(0.05, 0.08, np.linalg.norm(X - AC, axis=1))) * CU
    g_sc = np.maximum(pal, acr) * (1 - G['terr'])
    # (las porciones del deltoides, por dónde está el punto alrededor del brazo)
    m_ant = sm(25, 60, G['phi']); m_post = sm(25, 60, -G['phi']); m_med = np.clip(1 - m_ant - m_post, 0, 1)
    for i in np.nonzero((G['terr'] > 1e-3) | (g_sc > 1e-3))[0]:
        w0 = W0[i]; nw = {}
        # deltoides
        k = G['terr'][i]
        if k > 1e-3:
            ftw = 0.6 * (1 - float(sm(0.0, 0.14, G['t'][i])))
            for nm, mh in (('DeltoidAnt', m_ant[i]), ('DeltoidMed', m_med[i]), ('DeltoidPost', m_post[i])):
                if mh < 1e-3: continue
                mu = MUSC[lado][nm]; O, I = mu['O'], mu['I']; u = float(np.clip((X[i] - O) @ (I - O) / ((I - O) @ (I - O)), 0, 1))
                wo = 1 - float(sm(0.05, 0.35, u)); wi = float(sm(0.65, 0.95, u)); wm = 1 - wo - wi
                nw[n_(mu['padre'])] = nw.get(n_(mu['padre']), 0) + mh * wo
                nw[n_(nm)] = nw.get(n_(nm), 0) + mh * wm
                nw[n_('Arm')] = nw.get(n_('Arm'), 0) + mh * wi * (1 - ftw); nw[n_('ArmTwist')] = nw.get(n_('ArmTwist'), 0) + mh * wi * ftw
            mez = {kk: (1 - k) * v for kk, v in w0.items()}
            for kk, v in nw.items(): mez[kk] = mez.get(kk, 0) + k * v
        else: mez = dict(w0)
        # omóplato: lo que era de la clavícula, y en la paleta también la mitad del tronco
        gs = g_sc[i]
        if gs > 1e-3:
            pas = mez.get(n_('Shoulder'), 0) * gs; mez[n_('Shoulder')] = mez.get(n_('Shoulder'), 0) - pas
            for tr in ('Spine2', 'Spine1'):
                kk = pre + tr
                if kk in mez and pal[i] > 0: t_ = mez[kk] * 0.5 * pal[i]; mez[kk] -= t_; pas += t_
            mez[n_('Scapula')] = mez.get(n_('Scapula'), 0) + pas
        NUEVO[i] = mez; tocado[i] = True
claves = sorted({k for i in np.nonzero(tocado)[0] for k in NUEVO[i]})
Wm = np.array([[NUEVO[i].get(k, 0.0) for k in claves] for i in range(NV)])
Wm = suaviza(Wm, int(os.environ.get('SUAVE', '5')), tocado)
for i in np.nonzero(tocado)[0]:
    w = Wm[i]; orden = np.argsort(-w)[:4]; w4 = {claves[j]: w[j] for j in orden if w[j] > 1e-3}; tot = sum(w4.values())
    for g in list(me.vertices[i].groups):
        if gn.get(g.group) in B: ob.vertex_groups[g.group].remove([int(i)])
    for k, v in w4.items():
        g = ob.vertex_groups.get(k) or ob.vertex_groups.new(name=k); g.add([int(i)], float(v / tot), 'REPLACE')
print(f'piel por músculos: {int(tocado.sum())} puntos')
arm['musculos_hombro'] = json.dumps({l: {nm: dict(O=[float(x) for x in v['O']], I=[float(x) for x in v['I']], padre=v['padre']) for nm, v in mm.items()} for l, mm in MUSC.items()})
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=False, export_extras=True, export_morph=True, export_morph_normal=False, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
