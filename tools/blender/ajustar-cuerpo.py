# EL CUERPO BASE CON LA FORMA DEL PELOTARI (1 dic 2026). Toma el cuerpo base de MakeHuman (tools/blender/cuerpo-base.py:
# malla ordenada, esqueleto Mixamo y pesos profesionales) y le da la forma del pelotari aprobado de Meshy, en dos pasos:
#   1. LOS HUESOS: cada hueso del cuerpo base se lleva al sitio, la dirección y el largo del mismo hueso del pelotari (el
#      esqueleto de Meshy ya corregido: dedos anatómicos, cuello centrado). Cada punto se mueve con sus huesos, con sus
#      pesos (como la piel en una postura): así brazos, piernas, manos, dedos y cabeza caen en su sitio sin romperse.
#      La mano y el pie, además, giran para que la palma y la planta miren como las del pelotari;
#   2. LA PIEL: unas pasadas en las que cada punto busca la superficie del pelotari (a lo largo de su normal, y si no, el
#      punto más cercano) y se acerca a ella; el desplazamiento se alisa sobre la malla en cada pasada, mucho al principio
#      y poco al final, para que la malla no se arrugue ni se monte (los anillos del hombro y de la boca siguen en orden).
# El esqueleto final es el del pelotari (sus articulaciones) con los pesos del cuerpo base.
# Uso: python tools/blender/ajustar-cuerpo.py -- cuerpo-base.glb (lee su .blend) pelotari-con-huesos.glb salida.glb [PASADAS=24]
import bpy, sys, os, math
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
BASE, MESHY, SAL = argv[:3]
PASADAS = int(os.environ.get('PASADAS', '24'))
bpy.ops.wm.read_factory_settings(use_empty=True)
def importar(ruta, pref):
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=ruta)
    nuevos = [o for o in bpy.data.objects if o not in antes]
    a = next(o for o in nuevos if o.type == 'ARMATURE')
    ms = [o for o in nuevos if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)]
    for o in nuevos:
        if o.type == 'MESH' and o not in ms: bpy.data.objects.remove(o, do_unlink=True)
    for o in [a] + ms: o.name = pref + o.name
    return a, ms
# (el cuerpo base, de su .blend: con los grupos del cuerpo y de las ayudas, y la malla sin cortar por las costuras)
bpy.ops.wm.open_mainfile(filepath=os.path.splitext(BASE)[0] + '.blend')
BA = bpy.data.objects['esqueleto']; BM = [bpy.data.objects['cuerpo']]
MA, MM = importar(MESHY, 'M_')
bm = BM[0]; mm = MM[0]
pre = lambda a: 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in a.data.bones) else ''
pb_, pm_ = pre(BA), pre(MA)
def J(a, p, n, cola=False):
    b = a.data.bones.get(p + n)
    if b is None: return None
    return a.matrix_world @ (b.tail_local if cola else b.head_local)
NOMBRES = [b.name[len(pb_):] for b in BA.data.bones]
# ---- 1. los huesos ----
H0 = [J(BA, pb_, 'Head'), J(BA, pb_, 'LeftToeBase')]; H1 = [J(MA, pm_, 'Head'), J(MA, pm_, 'LeftToeBase')]
alto0 = max(v.co.z for v in bm.data.vertices) - min(v.co.z for v in bm.data.vertices)
dm = mm.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
Pm = np.array([list(mm.matrix_world @ v.co) for v in dm.vertices])
alto1 = Pm[:, 2].max() - Pm[:, 2].min(); G = alto1 / alto0
print(f'alto del cuerpo base {alto0:.3f} m, del pelotari {alto1:.3f} m (escala {G:.3f})')
def hijo_cola(a, p, n):
    # (la cola de un hueso: la cabeza de su hijo principal si lo tiene; si no, su cola)
    b = a.data.bones.get(p + n)
    if b is None: return None
    for c in b.children:
        if (a.matrix_world @ c.head_local - a.matrix_world @ b.tail_local).length < 0.02: return a.matrix_world @ c.head_local
    return a.matrix_world @ b.tail_local
def base_mano(a, p, lado):
    # (la orientación de la palma: del nudillo del meñique al del índice, y el eje de la mano)
    i, k = J(a, p, lado + 'HandIndex1'), J(a, p, lado + 'HandPinky1'); h = J(a, p, lado + 'Hand')
    if i is None or k is None: return None
    m = (i + k) / 2; eje = (m - h).normalized(); lat = (i - k); lat = (lat - eje * lat.dot(eje)).normalized()
    return Matrix((eje, lat, eje.cross(lat))).transposed()
# (las articulaciones de destino: las del pelotari, salvo la columna, que se reparte entera de la cadera a la cabeza en la
# misma proporción que en el cuerpo base: Meshy hace el pecho corto y el cuello largo y MakeHuman al revés, y hueso a hueso
# el pecho se aplastaba)
CAD = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head']
J0 = {n: J(BA, pb_, n) for n in NOMBRES}; J1 = {n: J(MA, pm_, n) for n in NOMBRES}
def polilinea(pts, f):
    L = [0.0]
    for i in range(1, len(pts)): L.append(L[-1] + (pts[i] - pts[i - 1]).length)
    x = f * L[-1]
    for i in range(1, len(pts)):
        if x <= L[i] or i == len(pts) - 1:
            u = (x - L[i - 1]) / max(1e-9, L[i] - L[i - 1]); return pts[i - 1].lerp(pts[i], max(0.0, min(1.0, u)))
b0 = [J0[n] for n in CAD]; L0s = [0.0]
for i in range(1, len(b0)): L0s.append(L0s[-1] + (b0[i] - b0[i - 1]).length)
t1 = [J1['Hips'], J1['Head']]
mid = [J1[n] for n in CAD]
for i, n in enumerate(CAD): J1[n] = polilinea(mid, L0s[i] / L0s[-1])
# (las colas: la cabeza del hijo que sigue la cadena; la cabeza, hasta lo más alto de la figura; la mano, hasta el nudillo
# del corazón; el resto, su cola)
SIG = {'Hips': 'Spine', 'Spine': 'Spine1', 'Spine1': 'Spine2', 'Spine2': 'Neck', 'Neck': 'Head'}
top0 = max(v.co.z for v in bm.data.vertices if True); top1 = Pm[:, 2].max()
def cola(a, p, n, Jx, top):
    if n in SIG: return Jx[SIG[n]]
    if n == 'Head': return Vector((Jx['Head'].x, Jx['Head'].y, top))
    if n.endswith('Hand') and Jx.get(n[:-4] + 'HandMiddle1') is not None: return Jx[n[:-4] + 'HandMiddle1']
    return hijo_cola(a, p, n)
C0 = {n: cola(BA, pb_, n, J0, top0) for n in NOMBRES}; C1 = {n: cola(MA, pm_, n, J1, top1) for n in NOMBRES}
TRANS = {}
for n in NOMBRES:
    h0, h1, t0, t1_ = J0[n], J1[n], C0[n], C1[n]
    if h0 is None or h1 is None or t0 is None or t1_ is None: continue
    a0, a1 = (t0 - h0), (t1_ - h1); L0, L1 = a0.length, a1.length
    if L0 < 1e-5 or L1 < 1e-5: R = Matrix.Identity(3); k = G
    else:
        R = a0.normalized().rotation_difference(a1.normalized()).to_matrix(); k = L1 / L0
    rho = G
    if n.endswith('Hand'):
        F0, F1 = base_mano(BA, pb_, n[:-4]), base_mano(MA, pm_, n[:-4])
        if F0 is not None and F1 is not None: R = F1 @ F0.transposed()
    if n == 'Head' or 'Hand' in n or n.endswith(('Foot', 'ToeBase')): rho = k
    TRANS[n] = (h0, h1, R, a0.normalized() if L0 > 1e-5 else Vector((0, 0, 1)), k, rho)
print('huesos encajados:', len(TRANS))
for n in ('Hips', 'Spine2', 'Neck', 'Head', 'LeftArm', 'LeftHand', 'LeftHandIndex1', 'LeftUpLeg', 'LeftFoot', 'LeftToeBase'):
    t = TRANS.get(n)
    if t: print(f'  {n}: largo x{t[4]:.2f}, grosor x{t[5]:.2f}, base {tuple(round(x, 3) for x in t[0])} -> {tuple(round(x, 3) for x in t[1])}')
def mover(p, ws):
    out = Vector(); tot = 0.0
    for n, w in ws:
        t = TRANS.get(n)
        if not t: continue
        h0, h1, R, ax, k, rho = t; d = p - h0; s = d.dot(ax); r = d - ax * s
        out += (h1 + R @ (ax * (s * k) + r * rho)) * w; tot += w
    return out / tot if tot > 0 else p * G
nom = {g.index: g.name[len(pb_):] if g.name.startswith(pb_) else g.name for g in bm.vertex_groups}
mw = bm.matrix_world; P = []
for v in bm.data.vertices:
    ws = [(nom[g.group], g.weight) for g in v.groups if g.weight > 1e-4 and nom[g.group] in TRANS]
    P.append(mover(mw @ v.co, ws))
P = np.array([list(p) for p in P])
# (más resolución antes de ajustar la piel: el cuerpo base se subdivide una vez —cuatro caras por cada una, con los pesos y
# la textura repartidos—; con los anillos de la pierna a 3-4 cm, entre anillo y anillo la superficie quedaba plana y más
# delgada que el pantalón, y el hombro y los dedos, más bastos)
if os.environ.get('SUBDIVIDIR', '1') == '1':
    for i, v in enumerate(bm.data.vertices): v.co = mw.inverted() @ Vector(P[i])
    bm.data.update()
    bpy.context.view_layer.objects.active = bm
    sd = bm.modifiers.new('subdividir', 'SUBSURF'); sd.levels = 1; sd.subdivision_type = 'CATMULL_CLARK'; sd.uv_smooth = 'PRESERVE_BOUNDARIES'
    while bm.modifiers[0] != sd: bpy.ops.object.modifier_move_up(modifier=sd.name)
    bpy.ops.object.modifier_apply(modifier=sd.name)
    P = np.array([list(mw @ v.co) for v in bm.data.vertices])
    print('subdividido:', len(P), 'puntos')
# ---- 2. la piel ----
bvh = BVHTree.FromPolygons([tuple(p) for p in Pm], [tuple(p.vertices) for p in dm.polygons])
cuerpo = bm.vertex_groups.get('body'); ayudas = {bm.vertex_groups[n].index for n in ('helper-l-eye', 'helper-r-eye', 'helper-upper-teeth', 'helper-lower-teeth', 'helper-tongue') if bm.vertex_groups.get(n)}
es_cuerpo = np.array([any(g.group == cuerpo.index and g.weight > 0.5 for g in v.groups) for v in bm.data.vertices])
E = np.array([list(e.vertices) for e in bm.data.edges]); NV = len(P)
# (las manos: los dedos solo buscan la superficie a lo largo de su normal y cerca, así no se pegan al dedo de al lado y no
# salen como una manopla; los tobillos, donde el bajo del pantalón cuelga sobre la zapatilla y deja un hueco por debajo,
# con más alisado: la piel pasa por encima del hueco en vez de meterse en él y salir en picos)
def peso_de(v, pat):
    return sum(g.weight for g in v.groups if any(x in bm.vertex_groups[g.group].name for x in pat))
en_mano = np.array([peso_de(v, ('Hand',)) > 0.5 for v in bm.data.vertices])
P0 = P.copy()
z_tob = np.array([P0[i][2] for i in range(NV)])
en_tobillo = (z_tob > 0.04) & (z_tob < 0.13)   # (solo el bajo del pantalón sobre la zapatilla; más arriba la piel sigue al pantalón tal cual)
# (los puntos repetidos en las costuras de la textura, juntos)
clave = {}; rep = np.zeros(NV, dtype=int)
for i, p in enumerate(P): rep[i] = clave.setdefault((round(p[0] * 1e5), round(p[1] * 1e5), round(p[2] * 1e5)), i)
deg = np.zeros(NV); np.add.at(deg, E[:, 0], 1); np.add.at(deg, E[:, 1], 1)
def alisar(D, veces):
    for _ in range(veces):
        S = np.zeros_like(D); np.add.at(S, E[:, 0], D[E[:, 1]]); np.add.at(S, E[:, 1], D[E[:, 0]])
        D = np.where(deg[:, None] > 0, 0.5 * D + 0.5 * S / np.maximum(deg, 1)[:, None], D)
    return D
def normales(P):
    N = np.zeros_like(P)
    for poly in bm.data.polygons:
        vs = list(poly.vertices); a, b, c = P[vs[0]], P[vs[1]], P[vs[2]]; n = np.cross(b - a, c - a)
        for i in vs: N[i] += n
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
if os.environ.get('SOLO_HUESOS'): PASADAS = 0
for it in range(PASADAS):
    f = it / max(1, PASADAS - 1); veces = int(round(40 * (1 - f) ** 2 + 2)); paso = 0.35 + 0.6 * f
    N = normales(P); D = np.zeros_like(P)
    for i in range(NV):
        if not es_cuerpo[i]: continue
        p = Vector(P[i]); n = Vector(N[i]); mejor = None
        lejos = 0.015 if en_mano[i] else 0.08
        for sg in (1, -1):
            hit = bvh.ray_cast(p - n * sg * 1e-4, n * sg, lejos)
            if hit[0] is not None and (mejor is None or hit[3] < mejor[1]):
                if hit[1].dot(n) > 0.5: mejor = (hit[0], hit[3])
        if mejor is None and en_mano[i]: continue
        if mejor is None:
            q, nq, _, dist = bvh.find_nearest(p, 0.12)
            if q is None: continue
            mejor = (q, dist)
        D[i] = np.array(mejor[0]) - P[i]
    D = alisar(D, veces)
    if en_tobillo.any(): D[en_tobillo] = alisar(D, 12)[en_tobillo]
    lim = np.linalg.norm(D, axis=1); D = D * np.minimum(1.0, 0.015 / np.maximum(lim, 1e-9))[:, None]
    P = P + D * paso
    P = P[rep] if it % 4 == 3 else P
    err = np.linalg.norm(D[es_cuerpo], axis=1)
    print(f'pasada {it + 1}/{PASADAS}: alisado {veces}, distancia media {err.mean() * 1000:.1f} mm, p95 {np.percentile(err, 95) * 1000:.1f} mm')
P = P[rep]
# (los pliegues: las caras que han quedado del revés respecto a como estaban tras el paso de los huesos se alisan con su
# entorno hasta que se enderezan)
def caras_reves(P):
    malos = set()
    for poly in bm.data.polygons:
        vs = list(poly.vertices); a0, b0, c0 = P0[vs[0]], P0[vs[1]], P0[vs[2]]; a1, b1, c1 = P[vs[0]], P[vs[1]], P[vs[2]]
        if np.dot(np.cross(b0 - a0, c0 - a0), np.cross(b1 - a1, c1 - a1)) < 0: malos.update(vs)
    return malos
for ronda in range(6):
    malos = caras_reves(P)
    if not malos: break
    zona = set(malos)
    for _ in range(2):
        zona |= {int(b) for a, b in E if a in zona} | {int(a) for a, b in E if b in zona}
    idx = np.array(sorted(zona))
    for _ in range(10):
        S = np.zeros_like(P); np.add.at(S, E[:, 0], P[E[:, 1]]); np.add.at(S, E[:, 1], P[E[:, 0]])
        Q = S / np.maximum(deg, 1)[:, None]; P[idx] = 0.5 * P[idx] + 0.5 * Q[idx]
    zonas_ = {}
    for i in malos:
        v = bm.data.vertices[i]; g = max([x for x in v.groups if bm.vertex_groups[x.group].name.startswith(pb_)], key=lambda x: x.weight, default=None)
        n_ = bm.vertex_groups[g.group].name.replace(pb_, '') if g else '-'; n_ = 'dedos' if any(x in n_ for x in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky')) else n_
        zonas_[n_] = zonas_.get(n_, 0) + 1
    print(f'pliegues: ronda {ronda + 1}, {len(malos)} puntos en caras del revés:', dict(sorted(zonas_.items(), key=lambda e: -e[1])[:8]))
# ---- las ayudas (ojos, dientes, lengua) se quedan con la cabeza tal como las dejó el paso 1 ----
for i, v in enumerate(bm.data.vertices): v.co = mw.inverted() @ Vector(P[i])
bm.data.update()
# ---- el esqueleto: las articulaciones del pelotari ----
bpy.context.view_layer.objects.active = BA; bpy.ops.object.mode_set(mode='EDIT')
for eb in BA.data.edit_bones:
    n = eb.name[len(pb_):]; mb = MA.data.bones.get(pm_ + n)
    if mb is None: continue
    eb.use_connect = False
inv = BA.matrix_world.inverted()
for eb in BA.data.edit_bones:
    n = eb.name[len(pb_):]; mb = MA.data.bones.get(pm_ + n)
    if mb is None: continue
    eb.head = inv @ J1[n] if J1.get(n) is not None else inv @ (MA.matrix_world @ mb.head_local)
    eb.tail = inv @ (C1[n] if n in SIG or n == 'Head' else (MA.matrix_world @ mb.tail_local)) if C1.get(n) is not None else inv @ (MA.matrix_world @ mb.tail_local)
    eb.roll = 0.0
    # (el giro de cada hueso, como el del pelotari: su eje Z apunta igual)
    zm = (MA.matrix_world.to_3x3() @ mb.matrix_local.to_3x3()) @ Vector((0, 0, 1))
    eb.align_roll(inv.to_3x3() @ zm)
bpy.ops.object.mode_set(mode='OBJECT')
bpy.data.objects.remove(MA, do_unlink=True)
for o in MM: bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.splitext(SAL)[0] + '.blend')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=False)
print('exportado', SAL)
