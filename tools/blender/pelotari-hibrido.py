# EL PELOTARI CON CUERPO BASE (1 dic 2026). Junta lo mejor de cada modelo:
#   - del cuello a los tobillos, el cuerpo base de MakeHuman con la forma del pelotari (tools/blender/ajustar-cuerpo.py):
#     malla ordenada en anillos en el hombro, la axila, el codo, la muñeca, la cadera y las rodillas, y sus pesos
#     profesionales; es lo que se dobla, y así se dobla bien;
#   - la cabeza (cara aprobada y pelo) y las zapatillas, las del pelotari aprobado de Meshy tal cual: no se doblan (la
#     cabeza gira entera y la zapatilla es rígida), y así se ven exactamente como se aprobaron.
# Las costuras: la cabeza se corta por debajo del cuello de la camiseta (siguiendo su borde, que baja por delante y sube por
# detrás) y las zapatillas por encima del tobillo; el cuerpo, por el mismo sitio, y los dos bordes se sueldan en una sola
# malla. Las piezas toman los pesos de la superficie del cuerpo base que tienen debajo (los del cuello, alisados sobre la
# propia malla), así se mueven juntas. La pintura del cuerpo se pasa del pelotari aprobado a la textura del cuerpo base
# (horneado de color, punto a punto, 4096 px).
# Uso: python tools/blender/pelotari-hibrido.py -- ajustado.glb (lee su .blend) pelotari-con-huesos.glb salida.glb
import bpy, bmesh, sys, os
import numpy as np
from mathutils import Vector, kdtree, geometry
from mathutils.bvhtree import BVHTree
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
AJ, MESHY, SAL = argv[:3]
SOLAPE, DENTRO = 0.012, 0.0005
bpy.ops.wm.open_mainfile(filepath=os.path.splitext(AJ)[0] + '.blend')
BA = bpy.data.objects['esqueleto']; B = bpy.data.objects['cuerpo']
antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=MESHY); nuevos = [o for o in bpy.data.objects if o not in antes]
MA = next(o for o in nuevos if o.type == 'ARMATURE'); M = next(o for o in nuevos if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers))
for o in nuevos:
    if o.type == 'MESH' and o is not M: bpy.data.objects.remove(o, do_unlink=True)
BA.data.pose_position = 'REST'; MA.data.pose_position = 'REST'
pre = 'mixamorig:'
def peso(ob, v, pat):
    return sum(g.weight for g in v.groups if any(ob.vertex_groups[g.group].name.endswith(x) for x in pat))
# ---- 1. el cuerpo: fuera la cabeza, las ayudas (ojos, dientes, lengua) y los pies ----
# (el cuerpo entero, antes de cortarlo: sus puntos y sus pesos, para dárselos a las piezas, que así se mueven como el
# cuerpo base se movería ahí —la cabeza de Meshy tenía sus propios pesos de cuello y, al mover los hombros, se separaba—)
KD0 = kdtree.KDTree(len(B.data.vertices)); W0 = []
for v in B.data.vertices: KD0.insert(B.matrix_world @ v.co, v.index); W0.append({B.vertex_groups[g.group].name: g.weight for g in v.groups if B.vertex_groups[g.group].name.startswith('mixamorig:')})
KD0.balance()
ayudas = {B.vertex_groups[n].index for n in ('helper-l-eye', 'helper-r-eye', 'helper-upper-teeth', 'helper-lower-teeth', 'helper-tongue') if B.vertex_groups.get(n)}
# (los pesos se toman del punto más cercano de la SUPERFICIE del cuerpo base, mezclando los de las tres esquinas de su
# triángulo: varían suaves; copiando los del vértice más cercano salían a escalones y, al girar el cuello, la piel se
# arrugaba en rayas)
def arbol(ob, fuera=frozenset()):
    mw_ = ob.matrix_world; vs = [mw_ @ v.co for v in ob.data.vertices]; tris = []
    for poly in ob.data.polygons:
        ids = list(poly.vertices)
        if any(i in fuera for i in ids): continue
        for k in range(1, len(ids) - 1): tris.append((ids[0], ids[k], ids[k + 1]))
    return BVHTree.FromPolygons(vs, tris), vs, tris
def pesos_en(arb, W, P):
    bvh, vs, tris = arb; loc, _, fi, _ = bvh.find_nearest(P)
    if fi is None: return {}
    t_ = tris[fi]; bc = geometry.barycentric_transform(loc, vs[t_[0]], vs[t_[1]], vs[t_[2]], Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
    bc = [max(0.0, x) for x in bc]; sb = sum(bc) or 1.0; out = {}
    for x, i in zip(bc, t_):
        for n, w in W[i].items(): out[n] = out.get(n, 0.0) + w * x / sb
    tot = sum(out.values()) or 1.0
    return {n: w / tot for n, w in out.items() if w / tot > 1e-4}
ayuda_v = {v.index for v in B.data.vertices if any(g.group in ayudas and g.weight > 0.5 for g in v.groups)}
ARB0 = arbol(B, ayuda_v)
# (EL CORTE DEL CUELLO, POR DEBAJO DEL CUELLO DE LA CAMISETA: el cuello de la camiseta del pelotari aprobado no es
# horizontal —baja por delante y sube por detrás—; se mide su borde con la pintura —dónde acaba la piel— en 24 sectores
# alrededor del cuello, se ajusta una curva suave (altura y radio) y se corta a unos 3 cm: hacia abajo por el cuello y
# hacia fuera por el hombro —en los lados el hombro es casi plano y un corte solo por altura se iba lejos, al trapecio—.
# Así el cuello y el cuello de la camiseta son los de Meshy enteros, con su relieve, y la costura cae sobre la tela)
BAJO_CUELLO, K_CUELLO = 0.03, 0.6
def colores_de(ob):
    # (el color de la pintura en cada punto de la malla de Meshy)
    me_ = ob.data; nv = len(me_.vertices)
    imgM = next(n.image for n in M.active_material.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image)
    Wm, Hm = imgM.size; pxm = np.empty(Wm * Hm * 4, dtype=np.float32); imgM.pixels.foreach_get(pxm); pxm = pxm.reshape(Hm, Wm, 4)
    uv_ = np.empty(len(me_.loops) * 2, dtype=np.float32); me_.uv_layers.active.data.foreach_get('uv', uv_); uv_ = uv_.reshape(-1, 2)
    li_ = np.empty(len(me_.loops), dtype=np.int64); me_.loops.foreach_get('vertex_index', li_)
    col = np.zeros((nv, 3)); cnt = np.zeros(nv)
    np.add.at(col, li_, pxm[(uv_[:, 1] % 1 * (Hm - 1)).astype(int), (uv_[:, 0] % 1 * (Wm - 1)).astype(int), :3]); np.add.at(cnt, li_, 1)
    return col / np.maximum(cnt, 1)[:, None]
def borde_camiseta():
    me_ = M.data; nv = len(me_.vertices); col = colores_de(M)
    co = np.empty(nv * 3, dtype=np.float32); me_.vertices.foreach_get('co', co); Mw = np.array(M.matrix_world); P = co.reshape(-1, 3) @ Mw[:3, :3].T + Mw[:3, 3]
    c = P[(P[:, 2] > 1.50) & (P[:, 2] < 1.53) & (np.abs(P[:, 0]) < 0.07)].mean(axis=0)
    r = np.hypot(P[:, 0] - c[0], P[:, 1] - c[1]); th = np.arctan2(P[:, 0] - c[0], -(P[:, 1] - c[1]))
    piel = (col[:, 0] - col[:, 2] > 0.12) & (col[:, 0] > 0.45) & (P[:, 2] > 1.30) & (P[:, 2] < 1.56) & (r < 0.11)
    A_, bz, br = [], [], []
    for k in range(24):
        a0 = -np.pi + k * np.pi / 12; m = piel & (th >= a0) & (th < a0 + np.pi / 12)
        if m.sum() < 5: continue
        z1 = np.percentile(P[m, 2], 1); bajos = m & (P[:, 2] < z1 + 0.003)
        t = a0 + np.pi / 24; A_.append([1, np.cos(t), np.sin(t), np.cos(2 * t), np.sin(2 * t)]); bz.append(z1); br.append(np.median(r[bajos]))
    A_ = np.array(A_); cz = np.linalg.lstsq(A_, np.array(bz), rcond=None)[0]; cr = np.linalg.lstsq(A_, np.array(br), rcond=None)[0]
    print(f'borde del cuello de la camiseta: delante {cz @ [1, 1, 0, 1, 0]:.3f} m (radio {cr @ [1, 1, 0, 1, 0]:.3f}), detrás {cz @ [1, -1, 0, 1, 0]:.3f} ({cr @ [1, -1, 0, 1, 0]:.3f}), a los lados {cz @ [1, 0, 1, -1, 0]:.3f} ({cr @ [1, 0, 1, -1, 0]:.3f}); error máximo del ajuste {np.abs(A_ @ cz - np.array(bz)).max() * 1000:.1f} mm')
    return float(c[0]), float(c[1]), cz, cr
CX_, CY_, CZ_, CR_ = borde_camiseta()
def s_cuello(p):
    # (>0, del lado de la cabeza; <0, del cuerpo: a BAJO_CUELLO del borde de la camiseta, contando la bajada y, menos, la
    # salida hacia fuera)
    r = ((p.x - CX_) ** 2 + (p.y - CY_) ** 2) ** 0.5; t = np.arctan2(p.x - CX_, -(p.y - CY_))
    f_ = np.array([1, np.cos(t), np.sin(t), np.cos(2 * t), np.sin(2 * t)])
    return (p.z - f_ @ CZ_) - K_CUELLO * (r - f_ @ CR_) + BAJO_CUELLO
def cortar_nivel(bm_, mw_, sfun, signo):
    # (corta la malla por la superficie sfun = 0, partiendo cada arista que la cruza en su punto y uniendo esos puntos en
    # cada cara; se queda con el lado del signo dado)
    S_ = {}
    for v in bm_.verts:
        x = sfun(mw_ @ v.co); S_[v] = x if abs(x) > 1e-7 else 1e-7
    nuevos = set()
    for e in [e for e in bm_.edges if S_[e.verts[0]] * S_[e.verts[1]] < 0]:
        a_, b_ = e.verts; t = S_[a_] / (S_[a_] - S_[b_])
        _, nv = bmesh.utils.edge_split(e, a_, t); S_[nv] = 0.0; nuevos.add(nv)
    raras = 0
    for f in list(bm_.faces):
        zs = [v for v in f.verts if v in nuevos]
        if len(zs) == 2 and not any(zs[1] in e.verts for e in zs[0].link_edges): bmesh.utils.face_split(f, zs[0], zs[1])
        elif len(zs) > 2: raras += 1
    if raras: print(f'corte: {raras} caras cruzadas más de una vez')
    bmesh.ops.delete(bm_, geom=[v for v in bm_.verts if S_.get(v, 0.0) * signo < 0], context='VERTS')
    bmesh.ops.delete(bm_, geom=[v for v in bm_.verts if not v.link_faces], context='VERTS')
fuera_cab, fuera_pie = set(), set()
for v in B.data.vertices:
    if any(g.group in ayudas and g.weight > 0.5 for g in v.groups) or peso(B, v, ('Head',)) > 0.5: fuera_cab.add(v.index)
    elif peso(B, v, ('Foot', 'ToeBase')) > 0.5: fuera_pie.add(v.index)
bmB = bmesh.new(); bmB.from_mesh(B.data); bmB.verts.ensure_lookup_table()
bmesh.ops.delete(bmB, geom=[bmB.verts[i] for i in fuera_cab | fuera_pie], context='VERTS')
# (los bordes que quedan: el del cuello y los de los tobillos)
borde = [v for v in bmB.verts if v.is_boundary]
zc = [v.co.z for v in borde if v.co.z > 1.0]; zt = [v.co.z for v in borde if v.co.z < 0.5]
print('bordes:', len(borde), 'cuello', len(zc), 'tobillos', len(zt), 'pies fuera', len(fuera_pie), 'z de los bordes', sorted(set(round(v.co.z, 2) for v in borde))[:12])
z_cuello = min(zc) - SOLAPE; z_tobillo = float(os.environ.get("Z_TOBILLO", "0.20"))   # (el de las piernas, a 20 cm del suelo: justo por encima de los pliegues del bajo del pantalón)
print(f'cuerpo: {len(fuera_cab)} puntos de cabeza y {len(fuera_pie)} de pies fuera; corte del cuello a {z_cuello:.3f} m, de los tobillos a {z_tobillo:.3f} m')
# (el cuerpo, cortado por los mismos planos que las piezas: los dos bordes quedan en el mismo sitio y se cosen)
mwB = B.matrix_world; inv_ = mwB.inverted(); no_ = (inv_.to_3x3() @ Vector((0, 0, 1))).normalized()
# (antes de cortar, el cuerpo se pega a la superficie de Meshy en una franja de 4 cm alrededor del corte: así los dos
# cortes caen en el mismo sitio y la soldadura cierra sin agujeros)
ARBM = arbol(M); invB = mwB.inverted(); dist_ = []
for v in bmB.verts:
    P_ = mwB @ v.co; sv = abs(s_cuello(P_))
    if sv >= 0.04: continue
    loc, _, _, d_ = ARBM[0].find_nearest(P_)
    if loc is None or d_ > 0.03: continue
    k_ = 1.0 if sv < 0.015 else (0.04 - sv) / 0.025; dist_.append(d_); v.co = invB @ (P_ + (loc - P_) * k_)
print(f'franja del cuello pegada a Meshy: {len(dist_)} puntos, separación media {np.mean(dist_) * 1000:.1f} mm, máxima {np.max(dist_) * 1000:.1f} mm')
cortar_nivel(bmB, mwB, s_cuello, -1)
bmesh.ops.bisect_plane(bmB, geom=bmB.verts[:] + bmB.edges[:] + bmB.faces[:], plane_co=inv_ @ Vector((0, 0, z_tobillo)), plane_no=no_, clear_inner=True)
bmesh.ops.delete(bmB, geom=[v for v in bmB.verts if not v.link_faces], context='VERTS')
bmB.to_mesh(B.data); bmB.free(); B.data.update()
# ---- 2. las piezas de Meshy: cabeza y zapatillas ----
def normales_meshy(ob):
    # (las normales de Meshy de cada punto, leídas nada más cortar la pieza: Blender guarda las normales a medida respecto
    # a la forma de alrededor, y al alisar el cuello cambiaban también en puntos que no se movían —puntitos de sombra—)
    me_ = ob.data; acc = [Vector() for _ in me_.vertices]
    cn = me_.corner_normals if hasattr(me_, 'corner_normals') else None
    for li, lp in enumerate(me_.loops):
        acc[lp.vertex_index] += Vector(cn[li].vector) if cn is not None else me_.vertices[lp.vertex_index].normal
    at = me_.attributes.get('nor_m') or me_.attributes.new('nor_m', 'FLOAT_VECTOR', 'POINT')
    for i, v in enumerate(me_.vertices): at.data[i].vector = acc[i].normalized() if acc[i].length > 1e-9 else v.normal
def pieza(nombre, dentro, plano=None, nivel=None):
    ob = M.copy(); ob.data = M.data.copy(); ob.name = nombre; bpy.context.scene.collection.objects.link(ob)
    bm_ = bmesh.new(); bm_.from_mesh(ob.data); mw = ob.matrix_world
    if nivel is not None: cortar_nivel(bm_, mw, nivel, 1)
    if plano is not None:
        # (el borde, recto: la pieza se corta por el plano, sin dientes de triángulos)
        z_, arriba_ = plano; co_ = mw.inverted() @ Vector((0, 0, z_)); no_ = (mw.inverted().to_3x3() @ Vector((0, 0, 1))).normalized()
        bmesh.ops.bisect_plane(bm_, geom=bm_.verts[:] + bm_.edges[:] + bm_.faces[:], plane_co=co_, plane_no=no_, clear_outer=not arriba_, clear_inner=arriba_)
    quita = [f for f in bm_.faces if not all(dentro(mw @ v.co) for v in f.verts)]
    bmesh.ops.delete(bm_, geom=quita, context='FACES'); bmesh.ops.delete(bm_, geom=[v for v in bm_.verts if not v.link_faces], context='VERTS')
    bm_.to_mesh(ob.data); bm_.free(); ob.data.update(); return ob
cab = pieza('cabeza', lambda p: True, nivel=s_cuello); normales_meshy(cab)   # (lo que queda del corte ya es la cabeza: sus puntos nuevos están en el borde, con s≈0 por arriba o por abajo)
zap = pieza('zapatillas', lambda p: p.z < z_tobillo + 1e-4, (z_tobillo, False))
def lazos(ob, cond):
    # (cuántos bordes cerrados deja el corte: tiene que ser uno por costura)
    import collections
    bm_ = bmesh.new(); bm_.from_mesh(ob.data); mw_ = ob.matrix_world
    def k_(e):
        ka = tuple(round(x, 4) for x in e.verts[0].co); kb = tuple(round(x, 4) for x in e.verts[1].co); return (ka, kb) if ka < kb else (kb, ka)
    bd = [e for e in bm_.edges if e.is_boundary and cond(mw_ @ e.verts[0].co) and cond(mw_ @ e.verts[1].co)]
    c_ = collections.Counter(k_(e) for e in bd); bd = [e for e in bd if c_[k_(e)] == 1]
    pos = collections.defaultdict(list)
    for e in bd:
        for v in e.verts: pos[tuple(round(x, 4) for x in v.co)].append(e)
    vis = set(); out = []
    for e in bd:
        if e in vis: continue
        st = [e]; n = 0; L = 0.0; zs = []
        while st:
            x = st.pop()
            if x in vis: continue
            vis.add(x); n += 1; L += (mw_ @ x.verts[0].co - mw_ @ x.verts[1].co).length; zs.append((mw_ @ x.verts[0].co).z)
            for v in x.verts:
                for y in pos[tuple(round(q, 4) for q in v.co)]:
                    if y not in vis: st.append(y)
        out.append((n, round(L * 100, 1), round(min(zs), 3), round(max(zs), 3)))
    bm_.free(); print(f'{ob.name}: bordes del corte (aristas, largo cm, z mín, z máx):', sorted(out, reverse=True)[:6])
lazos(cab, lambda P: abs(s_cuello(P)) < 3e-3); lazos(B, lambda P: abs(s_cuello(P)) < 3e-3)
# (en el solape, los pesos del cuerpo base que tienen debajo)
kd = kdtree.KDTree(len(B.data.vertices))
for v in B.data.vertices: kd.insert(B.matrix_world @ v.co, v.index)
kd.balance()
nomB = {g.index: g.name for g in B.vertex_groups}
# (LA CAMISETA NO GIRA CON EL CUELLO: los pesos del cuello del cuerpo base llegaban a la tela de la espalda y los hombros
# y, al girar la cabeza, la camiseta se retorcía en un pliegue en diagonal. En el cuerpo —ya cortado por debajo del cuello
# de la camiseta— lo del hueso del cuello pasa al de arriba de la espalda; el giro lo hace la piel del cuello)
gN_, gS_ = B.vertex_groups.get(pre + 'Neck'), B.vertex_groups.get(pre + 'Spine2'); n_cuello = 0
if gN_ and gS_:
    for v in B.data.vertices:
        w_ = next((g.weight for g in v.groups if g.group == gN_.index), 0.0)
        if w_ <= 0: continue
        ws_ = next((g.weight for g in v.groups if g.group == gS_.index), 0.0)
        gS_.add([v.index], ws_ + w_, 'REPLACE'); gN_.remove([v.index]); n_cuello += 1
print(f'cuerpo: {n_cuello} puntos de la camiseta pasan del cuello a la espalda')
# (y la clavícula tampoco tira del cuello de la camiseta: al subir el brazo, el omóplato y la clavícula suben el hombro,
# pero la tela alrededor del cuello se queda —antes se rasgaba junto al cuello—. Lo de la clavícula a menos de 6 cm del
# eje del cuello pasa a la espalda, y de 6 a 16 cm, poco a poco: con un paso más corto la tela se arrugaba junto al cuello)
# (lo mismo con el brazo: el cuerpo base trae un 10-15 % de peso del brazo en la tela junto al cuello y, al subir el brazo,
# levantaba el cuello de la camiseta de ese lado)
n_cla = 0; gS_ = B.vertex_groups.get(pre + 'Spine2')
for lado_, hueso_ in (('Left', 'Shoulder'), ('Right', 'Shoulder'), ('Left', 'Arm'), ('Right', 'Arm')):
    gC_ = B.vertex_groups.get(pre + lado_ + hueso_)
    if not (gC_ and gS_): continue
    for v in B.data.vertices:
        P_ = B.matrix_world @ v.co
        if P_.z < 1.33: continue
        r_ = ((P_.x - CX_) ** 2 + (P_.y - CY_) ** 2) ** 0.5; f_ = min(1.0, max(0.0, (0.16 - r_) / 0.10))
        f_ = max(f_, min(1.0, max(0.0, (s_cuello(P_) + 0.07) / 0.05)))   # (y la tela pegada al cuello de la camiseta, entera: hasta 2 cm por debajo, y de 2 a 7 cm, poco a poco)
        if f_ <= 0: continue
        w_ = next((g.weight for g in v.groups if g.group == gC_.index), 0.0)
        if w_ <= 0: continue
        ws_ = next((g.weight for g in v.groups if g.group == gS_.index), 0.0)
        gS_.add([v.index], ws_ + w_ * f_, 'REPLACE'); gC_.add([v.index], w_ * (1 - f_), 'REPLACE'); n_cla += 1
print(f'cuerpo: {n_cla} pesos junto al cuello dejan de seguir a la clavícula y al brazo')
ARB1 = arbol(B); W1 = [{nomB[g.group]: g.weight for g in v.groups if nomB[g.group].startswith(pre)} for v in B.data.vertices]
def alisar_pesos(ob, vueltas=80):
    # (EL CUELLO, SUAVE AL GIRAR: los pesos copiados del cuerpo base cambian a saltos donde su forma y la de Meshy no
    # coinciden —bajo la mandíbula, junto al cuello de la camiseta— y, al girar la cabeza, la piel se arrugaba en picos.
    # Se alisan sobre la propia malla —cada punto, hacia la media de sus vecinos—, en el cuello y bajo la mandíbula; la
    # franja de la costura se queda con los del cuerpo, para que los dos lados se muevan igual. Los puntos repetidos en
    # las costuras de la textura cuentan como uno: si no, se abrirían)
    me_ = ob.data; mw_ = ob.matrix_world; nv = len(me_.vertices)
    co = np.empty(nv * 3); me_.vertices.foreach_get('co', co); Mw = np.array(mw_); P_ = co.reshape(-1, 3) @ Mw[:3, :3].T + Mw[:3, 3]
    _, gid = np.unique(np.round(P_ / 2e-5).astype(np.int64), axis=0, return_inverse=True); gid = gid.ravel(); G = gid.max() + 1
    ed = np.empty(len(me_.edges) * 2, dtype=np.int64); me_.edges.foreach_get('vertices', ed); ed = gid[ed.reshape(-1, 2)]
    ed = ed[ed[:, 0] != ed[:, 1]]; ed = np.unique(np.sort(ed, axis=1), axis=0)
    nombres = sorted({g.name for g in ob.vertex_groups if g.name.startswith(pre)}); col_ = {n: k for k, n in enumerate(nombres)}
    idx_ = {g.index: col_[g.name] for g in ob.vertex_groups if g.name in col_}
    W_ = np.zeros((G, len(nombres))); cuenta = np.zeros(G)
    for v in me_.vertices:
        for g in v.groups:
            if g.group in idx_: W_[gid[v.index], idx_[g.group]] += g.weight
        cuenta[gid[v.index]] += 1
    W_ /= np.maximum(cuenta, 1)[:, None]
    Pg = np.zeros((G, 3)); np.add.at(Pg, gid, P_); Pg /= np.maximum(cuenta, 1)[:, None]
    sg = np.array([s_cuello(Vector(q)) for q in Pg])
    rg = np.hypot(Pg[:, 0] - CX_, Pg[:, 1] - CY_)
    # (la cara y la mandíbula, que van enteras con la cabeza, no se tocan: sujetan el alisado por arriba, como el cuello
    # de la camiseta por abajo)
    cab_ = [k for k, n_ in enumerate(nombres) if 'Head' in n_ or 'Eye' in n_]
    # (lo que es casi todo cabeza —desde el 90 %—, todo cabeza: bajo la barbilla había puntos con un 3-10 % del cuello que, con
    # la cabeza levantada para mirar la pelota, se quedaban atrás y salía un pico)
    fija = W_[:, cab_].sum(axis=1) >= 0.9
    # (y la parte de debajo de la mandíbula, por delante de la garganta —a más de 7,5 cm por delante del eje del cuello y por
    # encima de 1,485 m—, también: la transición va en el pliegue de la garganta)
    fija |= (Pg[:, 1] < CY_ - 0.075) & (Pg[:, 2] > 1.485) & (sg > 0.036)
    k_head = nombres.index(pre + 'Head') if (pre + 'Head') in nombres else None
    forzar = fija & (sg > 0.036) & (Pg[:, 2] < 1.66) & (rg < 0.16) & (W_[:, cab_].sum(axis=1) < 0.999)
    if k_head is not None: W_[forzar] = 0.0; W_[forzar, k_head] = 1.0
    libre = (sg > 0.036) & (Pg[:, 2] < 1.66) & (rg < 0.16) & ~fija
    grado = np.zeros(G); np.add.at(grado, ed[:, 0], 1); np.add.at(grado, ed[:, 1], 1)
    for _ in range(vueltas):
        suma = np.zeros_like(W_); np.add.at(suma, ed[:, 0], W_[ed[:, 1]]); np.add.at(suma, ed[:, 1], W_[ed[:, 0]])
        media = suma / np.maximum(grado, 1)[:, None]
        W_[libre] = 0.5 * W_[libre] + 0.5 * media[libre]
    # (como mucho cuatro huesos por punto, los que más pesan, y que sumen uno)
    orden = np.argsort(-W_, axis=1); W4 = np.zeros_like(W_)
    filas = np.arange(G)[:, None]; W4[filas, orden[:, :4]] = W_[filas, orden[:, :4]]
    W4[W4 < 1e-3] = 0; W4 /= np.maximum(W4.sum(axis=1), 1e-9)[:, None]
    for v in me_.vertices:
        if not (libre | forzar)[gid[v.index]]: continue
        for g in list(v.groups):
            if g.group in idx_: ob.vertex_groups[g.group].remove([v.index])
        for k in np.nonzero(W4[gid[v.index]])[0]: ob.vertex_groups[nombres[k]].add([v.index], float(W4[gid[v.index], k]), 'REPLACE')
    print(f'{ob.name}: pesos del cuello alisados en {int(libre.sum())} puntos ({vueltas} vueltas); {int(forzar.sum())} de la barbilla, enteros con la cabeza')
    # (Y LA FORMA DEL CUELLO: la malla de Meshy tiene en el cuello pliegues diminutos que en reposo no se ven —sus normales
    # los tapan— pero al girar la cabeza salen como rayitas, también con sus propios huesos. Se alisa la piel que se dobla
    # —la del cuello, por encima del cuello de la camiseta; ni la cara ni el pelo, que se mueven enteros con la cabeza—
    # con un alisado que no encoge —un paso hacia la media de los vecinos y otro, un poco mayor, hacia atrás—)
    colv = colores_de(ob); colg = np.zeros((G, 3)); np.add.at(colg, gid, colv); colg /= np.maximum(cuenta, 1)[:, None]
    piel_g = (colg[:, 0] - colg[:, 2] > 0.12) & (colg[:, 0] > 0.45)
    zona = libre & piel_g & (sg > 0.035) & (W4.max(axis=1) < 0.985)
    # (ni la mandíbula ni la barbilla: a dos vecinos de lo que va entero con la cabeza no se toca. Un punto de la barbilla se
    # movía 15 mm y, con la cabeza levantada, salía un pico bajo la barbilla)
    cerca_cab = fija.copy()
    for _ in range(2):
        nb = np.zeros(G, dtype=bool); nb[ed[:, 0][cerca_cab[ed[:, 1]]]] = True; nb[ed[:, 1][cerca_cab[ed[:, 0]]]] = True; cerca_cab |= nb
    zona &= ~cerca_cab
    # (con un paso suave en el borde de la zona: cuatro anillos de vecinos de menos a más)
    fuerza = zona.astype(float)
    for _ in range(4):
        suma = np.zeros(G); np.add.at(suma, ed[:, 0], fuerza[ed[:, 1]]); np.add.at(suma, ed[:, 1], fuerza[ed[:, 0]])
        fuerza = np.where(zona, np.minimum(fuerza, suma / np.maximum(grado, 1)), 0.0)
    Q = Pg.copy()
    for _ in range(30):
        for lam in (0.5, -0.53):
            suma = np.zeros_like(Q); np.add.at(suma, ed[:, 0], Q[ed[:, 1]]); np.add.at(suma, ed[:, 1], Q[ed[:, 0]])
            Q[zona] += (lam * fuerza[zona])[:, None] * (suma[zona] / np.maximum(grado[zona], 1)[:, None] - Q[zona])
    # (y nadie se mueve más de 4 mm: los pliegues que se quitan son de menos)
    dQ = Q - Pg; nQ = np.linalg.norm(dQ, axis=1); Q = Pg + dQ * np.minimum(1.0, 0.004 / np.maximum(nQ, 1e-9))[:, None]
    mov = np.linalg.norm(Q - Pg, axis=1)[zona]
    im_ = np.argmax(np.linalg.norm(Q - Pg, axis=1)); print('  mayor movimiento en', Pg[im_].round(3), 's', round(float(sg[im_]), 3))
    inv_ = np.array(mw_.inverted())
    for v in me_.vertices:
        if zona[gid[v.index]]: v.co = Vector(inv_[:3, :3] @ Q[gid[v.index]] + inv_[:3, 3])
    me_.update()
    print(f'{ob.name}: forma del cuello alisada en {int(zona.sum())} puntos, movimiento medio {mov.mean() * 1000:.2f} mm, máximo {mov.max() * 1000:.1f} mm')
for ob, en_solape in ((cab, lambda p: True), (zap, lambda p: True)):
    mw = ob.matrix_world; n = 0
    for v in ob.data.vertices:
        P = mw @ v.co
        if not en_solape(P): continue
        # (los pesos del punto más cercano del cuerpo base entero; en la cabeza y el pelo, de la cabeza del cuerpo base. Junto a
        # la costura, los del cuerpo ya cortado, que son los que tiene el otro lado: así los dos bordes se mueven igual y la
        # costura no se abre al subir los hombros)
        cerca_corte = abs(s_cuello(P)) < 0.036 if ob is cab else abs(P.z - z_tobillo) < 0.03
        wB = pesos_en(ARB1, W1, P) if cerca_corte else pesos_en(ARB0, W0, P)
        for g in list(v.groups): ob.vertex_groups[g.group].remove([v.index])
        for nn, w in wB.items():
            vg = ob.vertex_groups.get(nn) or ob.vertex_groups.new(name=nn); vg.add([v.index], w, 'REPLACE')
        n += 1
    for md in ob.modifiers:
        if md.type == 'ARMATURE': md.object = BA
    ob.parent = BA
    print(f'{ob.name}: {len(ob.data.vertices)} puntos, {n} junto al corte con los pesos del cuerpo')
    if ob is cab: alisar_pesos(cab)
# ---- 3. la pintura del cuerpo: horneada del pelotari aprobado ----
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1
img = bpy.data.images.new('cuerpo_color', 4096, 4096); img.colorspace_settings.name = 'sRGB'
mat = bpy.data.materials.new('cuerpo'); mat.use_nodes = True; nt = mat.node_tree; bsdf = nt.nodes['Principled BSDF']
tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img; nt.links.new(tx.outputs['Color'], bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value = 0.8
B.data.materials.clear(); B.data.materials.append(mat); nt.nodes.active = tx
bpy.ops.object.select_all(action='DESELECT'); M.select_set(True); B.select_set(True); bpy.context.view_layer.objects.active = B
# (dos horneados: de cerca, que es exacto; y de lejos, para lo que de cerca no encuentra —la palma, los bajos—, que solo se
# usa donde su color se parece al de alrededor: en la axila, de lejos se cogía la piel del brazo)
img_l = bpy.data.images.new('cuerpo_lejos', 4096, 4096); img_l.colorspace_settings.name = 'sRGB'
tx.image = img_l
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, use_selected_to_active=True, cage_extrusion=0.03, max_ray_distance=0.06, margin=0, use_clear=True)
tx.image = img
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, use_selected_to_active=True, cage_extrusion=0.005, max_ray_distance=0.012, margin=0, use_clear=True)
# (lo que se queda sin pintar —negro: el rayo no encontró la superficie, en la axila o entre los dedos— se rellena con el
# color de alrededor, dentro de la propia isla de la textura)
N_ = img.size[0]; px = np.empty(N_ * N_ * 4, dtype=np.float32); img.pixels.foreach_get(px); px = px.reshape(N_, N_, 4)
rgb = px[:, :, :3].copy(); vacio = rgb.sum(axis=2) < 0.004
# (las islas de la textura: dónde hay malla, dibujando sus triángulos a 2048 y ampliando)
R_ = 2048; isla = np.zeros((R_, R_), dtype=bool); uvl = B.data.uv_layers.active.data
for poly in B.data.polygons:
    li = list(poly.loop_indices); uvs = np.array([uvl[i].uv[:] for i in li]) * R_
    for k in range(1, len(li) - 1):
        t = uvs[[0, k, k + 1]]; x0, y0 = np.floor(t.min(0)).astype(int); x1, y1 = np.ceil(t.max(0)).astype(int)
        x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, R_ - 1), min(y1, R_ - 1)
        if x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        (ax, ay), (bx, by), (cx, cy) = t; den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-12: continue
        l1 = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / den; l2 = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / den; l3 = 1 - l1 - l2
        m = (l1 >= -0.02) & (l2 >= -0.02) & (l3 >= -0.02); isla[y0:y1 + 1, x0:x1 + 1] |= m
isla = np.repeat(np.repeat(isla, 2, 0), 2, 1)
# (LAS AXILAS: el cuerpo base tiene un hueco de axila de verdad que el pelotari de Meshy no tiene —la suya está rellena—, así
# que ahí no hay de dónde copiar: lo que se horneó ahí, de cualquier sitio, se descarta y se rellena con la tela de
# alrededor —pecho, espalda y manga—)
AX = np.zeros((4096, 4096), dtype=bool)
ApB = [BA.matrix_world @ BA.data.bones['mixamorig:' + s_ + 'Arm'].head_local for s_ in ('Left', 'Right')]
VAX = [a_ + Vector((0, 0, -0.085)) - Vector((a_.x, 0, 0)).normalized() * 0.02 for a_ in ApB]
# (el brazo, por su forma: lo que está a menos de 7 cm del eje del hombro al codo es brazo o manga, aunque sus pesos sean
# del tronco —cerca de la axila lo son—)
EJES_BR = [(BA.matrix_world @ BA.data.bones['mixamorig:' + s_ + 'Arm'].head_local, BA.matrix_world @ BA.data.bones['mixamorig:' + s_ + 'ForeArm'].head_local) for s_ in ('Left', 'Right')]
def en_brazo(P_):
    for A_, E_ in EJES_BR:
        d_ = E_ - A_; t_ = (P_ - A_).dot(d_) / d_.length_squared
        if 0.05 < t_ <= 1.05 and (P_ - (A_ + d_ * t_)).length < 0.07: return True
    return False
MANGA = np.zeros((4096, 4096), dtype=bool)
grupos_brazo = {g.index for g in B.vertex_groups if g.name.replace('mixamorig:', '') in ('LeftArm', 'RightArm', 'LeftArmTwist', 'RightArmTwist', 'LeftShoulder', 'RightShoulder')}
for poly in B.data.polygons:
    Pw_ = [B.matrix_world @ B.data.vertices[i].co for i in poly.vertices]
    cen0 = sum(Pw_, Vector()) / len(Pw_)
    es_manga = all(sum(g.weight for g in B.data.vertices[i].groups if g.group in grupos_brazo) > 0.4 for i in poly.vertices) or en_brazo(cen0)
    if not es_manga and not any(min((q - c_).length for c_ in VAX) < 0.10 for q in Pw_): continue
    li = list(poly.loop_indices); uvs = np.array([uvl[i].uv[:] for i in li]) * 4096
    for k in range(1, len(li) - 1):
        t = uvs[[0, k, k + 1]]; x0, y0 = np.floor(t.min(0)).astype(int); x1, y1 = np.ceil(t.max(0)).astype(int)
        x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, 4095), min(y1, 4095)
        if x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        (ax, ay), (bx, by), (cx, cy) = t; den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-12: continue
        l1 = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / den; l2 = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / den; l3 = 1 - l1 - l2
        m_ = (l1 >= -0.03) & (l2 >= -0.03) & (l3 >= -0.03)
        if es_manga: MANGA[y0:y1 + 1, x0:x1 + 1] |= m_
        else: AX[y0:y1 + 1, x0:x1 + 1] |= m_
vacio = vacio | AX
print('axilas: puntos de textura rellenados con la tela de alrededor:', int(AX.sum()))
# (la altura y el lado de cada punto de la textura del tronco, para la línea dorada: se dibujan sus triángulos con la
# altura y la x de sus vértices)
R2 = 4096; ZT = np.full((R2, R2), np.nan, dtype=np.float32); XT = np.full((R2, R2), np.nan, dtype=np.float32); YT = np.full((R2, R2), np.nan, dtype=np.float32); BR = np.zeros((R2, R2), dtype=bool)
Mb = B.matrix_world
for poly in B.data.polygons:
    vs = list(poly.vertices); Pw = [Mb @ B.data.vertices[i].co for i in vs]
    if not any(1.05 < q.z < 1.45 and abs(q.x) < 0.24 for q in Pw): continue
    # (solo el tronco: en reposo la cara interior del brazo queda a la misma altura que la línea, y al levantar el brazo
    # salía una raya dorada en la manga)
    cen_ = sum(Pw, Vector()) / len(Pw); n_ = (Mb.to_3x3() @ poly.normal).normalized()
    # (el costado que queda bajo el brazo, con pesos del brazo, cuenta como brazo: ahí la piel se pliega y, al levantar el
    # brazo, una línea dibujada en él salía en zigzag; la línea se acaba donde empieza el brazo, que en reposo la tapa)
    brazo_ = any(sum(g.weight for g in B.data.vertices[i].groups if any(x in B.vertex_groups[g.group].name for x in ('Arm', 'Shoulder', 'Hand'))) > 0.25 for i in vs) or en_brazo(cen_)
    # (y donde la piel está tumbada —el fondo de la axila—, una franja de altura es una mancha ancha: ahí no hay línea)
    tumbada = abs(n_.z) > 0.55
    li = list(poly.loop_indices); uvs = np.array([uvl[i].uv[:] for i in li]) * R2
    for k in range(1, len(li) - 1):
        ids = [0, k, k + 1]; t = uvs[ids]; zz = np.array([Pw[j].z for j in ids]); xx = np.array([Pw[j].x for j in ids]); yy = np.array([Pw[j].y for j in ids])
        x0, y0 = np.floor(t.min(0)).astype(int); x1, y1 = np.ceil(t.max(0)).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, R2 - 1), min(y1, R2 - 1)
        if x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        (ax, ay), (bx, by), (cx, cy) = t; den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-12: continue
        l1 = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / den; l2 = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / den; l3 = 1 - l1 - l2
        m = (l1 >= -0.03) & (l2 >= -0.03) & (l3 >= -0.03)
        zs_ = l1 * zz[0] + l2 * zz[1] + l3 * zz[2]; xs_ = l1 * xx[0] + l2 * xx[1] + l3 * xx[2]; ys_ = l1 * yy[0] + l2 * yy[1] + l3 * yy[2]
        if brazo_: BR[y0:y1 + 1, x0:x1 + 1] |= m; continue
        if tumbada: zs_ = np.full_like(zs_, 9.0)
        sub = ZT[y0:y1 + 1, x0:x1 + 1]; sub[m] = zs_[m]; subx = XT[y0:y1 + 1, x0:x1 + 1]; subx[m] = xs_[m]; suby = YT[y0:y1 + 1, x0:x1 + 1]; suby[m] = ys_[m]
hueco = vacio & isla
# (relleno suave, de lo grueso a lo fino: cada hueco toma la media de lo pintado a su alrededor, a la escala que haga falta)
def piramide(c, w):
    niveles = [(c, w)]
    while niveles[-1][0].shape[0] > 4:
        c_, w_ = niveles[-1]; h = c_.shape[0] // 2
        cw = (c_ * w_[:, :, None]).reshape(h, 2, h, 2, 3).sum(axis=(1, 3)); ws = w_.reshape(h, 2, h, 2).sum(axis=(1, 3))
        niveles.append((cw / np.maximum(ws, 1e-9)[:, :, None], (ws > 0).astype(np.float32)))
    return niveles
niv = piramide(rgb, (~vacio).astype(np.float32))
lleno = niv[-1][0]
for c_, w_ in reversed(niv[:-1]):
    up = np.repeat(np.repeat(lleno, 2, 0), 2, 1); lleno = np.where(w_[:, :, None] > 0, c_, up)
pl = np.empty(N_ * N_ * 4, dtype=np.float32); img_l.pixels.foreach_get(pl); pl = pl.reshape(N_, N_, 4)[:, :, :3]
vale_l = hueco & ~AX & ~MANGA & (pl.sum(axis=2) > 0.004) & (np.abs(pl - lleno).max(axis=2) < 0.22)   # (en la manga y la axila, nada de lejos: traía trozos de camuflaje de otros sitios)
rgb[hueco] = lleno[hueco]; rgb[vale_l] = pl[vale_l]
# (la axila, de un azul liso de camiseta —el tono medio del camuflaje—: el relleno por medias dejaba manchas con bordes de
# camuflaje a medias, que al levantar el brazo se veían)
azul_t = (~vacio) & isla & (rgb[:, :, 2] > rgb[:, :, 0] + 0.15)
if azul_t.sum() > 1000:
    rgb[AX & isla] = np.median(rgb[azul_t], axis=0)   # (el tono medio de la camiseta: el claro se veía más claro que lo de alrededor, que en la axila queda en sombra)
# (LA MANGA, SOLO AZUL O PIEL: lo que no sea ni azul de camiseta ni piel —dorado, gris o marrón copiados del costado del
# pelotari viejo, que en reposo está pegado a la cara interior del brazo— se rellena con el azul de alrededor)
mx_ = rgb.max(axis=2); mn_ = rgb.min(axis=2); sat_ = (mx_ - mn_) / np.maximum(mx_, 1e-6)
azul_ = (rgb[:, :, 2] > rgb[:, :, 0] + 0.1) & (sat_ > 0.35)
piel_ = (rgb[:, :, 0] - rgb[:, :, 1] > 0.17) & (rgb[:, :, 1] > rgb[:, :, 2] + 0.02) & (sat_ > 0.2) & (sat_ < 0.62) & (mx_ > 0.45) & (rgb[:, :, 2] > 0.3)   # (la piel tiene mucho más rojo que verde; el dorado apagado, casi oliva, no)
raro = MANGA & ~azul_ & ~piel_
if raro.any():
    niv2 = piramide(rgb, (~raro & ~vacio & isla).astype(np.float32)); ll2 = niv2[-1][0]
    for c_, w_ in reversed(niv2[:-1]):
        up = np.repeat(np.repeat(ll2, 2, 0), 2, 1); ll2 = np.where(w_[:, :, None] > 0, c_, up)
    rgb[raro] = ll2[raro]
    for _ in range(12):
        acc = np.zeros_like(rgb); cnt = np.zeros(rgb.shape[:2], dtype=np.float32)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            m_ = np.roll(np.roll(isla, dy, 0), dx, 1); acc += np.roll(np.roll(rgb, dy, 0), dx, 1) * m_[:, :, None]; cnt += m_
        rgb[raro] = (acc[raro] / np.maximum(cnt[raro], 1)[:, None]) * 0.7 + rgb[raro] * 0.3
print(f'manga: {int(raro.sum())} puntos de otro color, rellenados de azul')
# (lo rellenado, suavizado: sin los cuadros del relleno de lo grueso a lo fino)
suave_ = hueco & ~vale_l
for _ in range(24):
    acc = np.zeros_like(rgb); cnt = np.zeros(rgb.shape[:2], dtype=np.float32)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        m_ = np.roll(np.roll(isla, dy, 0), dx, 1); acc += np.roll(np.roll(rgb, dy, 0), dx, 1) * m_[:, :, None]; cnt += m_
    rgb[suave_] = (acc[suave_] / np.maximum(cnt[suave_], 1)[:, None]) * 0.7 + rgb[suave_] * 0.3
# (y el margen fuera de las islas, para que el borde no se vea al alejar la cámara)
fuera_ = ~isla
for _ in range(10):
    lleno_ = ~(rgb.sum(axis=2) < 0.004) | isla; acc = np.zeros_like(rgb); cnt = np.zeros(rgb.shape[:2], dtype=np.float32)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        m_ = np.roll(np.roll(lleno_, dy, 0), dx, 1); acc += np.roll(np.roll(rgb * lleno_[:, :, None], dy, 0), dx, 1); cnt += m_
    nuevo_ = fuera_ & ~lleno_ & (cnt > 0); rgb[nuevo_] = acc[nuevo_] / cnt[nuevo_][:, None]
print(f'de lejos: {int(vale_l.sum())} puntos; rellenos suavizados: {int(suave_.sum())}')
# LA LÍNEA DORADA: su altura, la de lo dorado en el centro del pecho; lo dorado de 2,5 cm alrededor se borra al azul de la
# camiseta y se traza una línea limpia de su mismo grueso en todo el tronco
dor = (~np.isnan(ZT)) & (rgb[:, :, 0] > rgb[:, :, 2] + 0.25) & (rgb[:, :, 1] > rgb[:, :, 2] + 0.12) & (rgb[:, :, 2] < 0.4) & (np.abs(np.nan_to_num(XT)) < 0.05) & (np.nan_to_num(ZT) > 1.1) & (np.nan_to_num(ZT) < 1.38)
if dor.sum() > 50:
    zl = float(np.median(ZT[dor])); gl = float(np.clip(np.percentile(ZT[dor], 90) - np.percentile(ZT[dor], 10), 0.005, 0.009))
    cerca = (~np.isnan(ZT)) & (np.abs(np.nan_to_num(ZT) - zl) < 0.025) & (np.abs(np.nan_to_num(XT)) < 0.23)
    azul_ = cerca & (rgb[:, :, 2] > rgb[:, :, 0] + 0.15)
    camisa = np.median(rgb[azul_], axis=0) if azul_.sum() > 50 else np.array([0.03, 0.2, 0.5])
    oro_ = dor.any() and np.median(rgb[dor], axis=0)
    no_azul = cerca & ~(rgb[:, :, 2] > rgb[:, :, 0] + 0.15)
    rgb[no_azul] = camisa
    d_ = np.abs(np.nan_to_num(ZT) - zl); a_ = np.clip((gl / 2 + 0.0006 - d_) / 0.0012, 0, 1) * (np.abs(np.nan_to_num(XT)) < 0.23) * cerca
    # (la línea se desvanece al entrar bajo el brazo —de 10 a 6 cm del fondo de la axila—: ahí la piel se pliega y, al levantar
    # el brazo, acababa en una punta gruesa; en reposo el brazo tapa ese tramo)
    for v_ in VAX:
        dax = np.sqrt((np.nan_to_num(XT) - v_.x) ** 2 + (np.nan_to_num(YT) - v_.y) ** 2 + (np.nan_to_num(ZT) - v_.z) ** 2)
        a_ = a_ * np.clip((dax - 0.06) / 0.04, 0, 1)
    rgb[:] = rgb * (1 - a_[:, :, None]) + np.array(oro_)[None, None, :] * a_[:, :, None]
    # (y en el brazo y la manga, nada dorado: en reposo la cara interior del brazo toca el costado y el horneado le copiaba la
    # línea del pecho, que al levantar el brazo salía como rayas en la manga)
    mx_ = rgb.max(axis=2); sat_ = (mx_ - rgb.min(axis=2)) / np.maximum(mx_, 1e-6)
    oro_brazo = BR & (rgb[:, :, 0] > rgb[:, :, 2] + 0.2) & (rgb[:, :, 1] > rgb[:, :, 2] + 0.12) & (rgb[:, :, 2] < 0.36) & (sat_ > 0.55)   # (dorado, no piel: la piel tiene menos color y más azul)
    azul_brazo = BR & (rgb[:, :, 2] > rgb[:, :, 0] + 0.15)
    if azul_brazo.sum() > 50: rgb[oro_brazo] = np.median(rgb[azul_brazo], axis=0)
    # (y fuera de la línea, en el tronco, ni dorado ni verdoso: la camiseta es azul. En la axila el horneado traía trozos
    # de la línea y de color oliva que, al levantar el brazo, salían como manchas)
    mx_ = rgb.max(axis=2); sat_ = (mx_ - rgb.min(axis=2)) / np.maximum(mx_, 1e-6)
    piel2 = (rgb[:, :, 0] - rgb[:, :, 1] > 0.17) & (rgb[:, :, 1] > rgb[:, :, 2] + 0.02) & (sat_ > 0.2) & (sat_ < 0.62) & (mx_ > 0.45) & (rgb[:, :, 2] > 0.3)
    azul2 = rgb[:, :, 2] > rgb[:, :, 0] + 0.08
    fuera_l = (~np.isnan(ZT)) & ~BR & (np.nan_to_num(ZT) > 1.12) & (np.abs(np.nan_to_num(ZT) - zl) > gl / 2 + 0.003) & ~azul2
    raro_br = BR & ~azul2 & ~piel2
    rgb[fuera_l] = camisa
    if azul_brazo.sum() > 50: rgb[raro_br] = np.median(rgb[azul_brazo], axis=0)
    print(f'línea dorada a {zl:.3f} m, {gl * 1000:.1f} mm de grueso; dorado quitado del brazo: {int(oro_brazo.sum())} puntos; fuera de la línea: {int(fuera_l.sum())} en el tronco y {int(raro_br.sum())} en el brazo')
px[:, :, :3] = rgb; px[:, :, 3] = 1.0; img.pixels.foreach_set(px.ravel())
print(f'puntos sin pintar dentro de la malla, rellenados: {int(hueco.sum())}')

img.filepath_raw = os.path.splitext(SAL)[0] + '-cuerpo.png'; img.file_format = 'PNG'; img.save()
print('pintura horneada:', img.filepath_raw)
# (las normales de cada punto, guardadas antes de unir: las piezas, la de Meshy —media de sus esquinas—; en su franja de
# la costura, la del cuerpo que tiene debajo; el cuerpo, la suya)
def guardar_normales(ob, banda=None):
    me_ = ob.data; acc = [Vector() for _ in me_.vertices]
    cn = me_.corner_normals if hasattr(me_, 'corner_normals') else None
    for li, lp in enumerate(me_.loops):
        n_ = Vector(cn[li].vector) if cn is not None else me_.vertices[lp.vertex_index].normal
        acc[lp.vertex_index] += n_
    nm_ = me_.attributes.get('nor_m')
    if nm_ is not None:
        acc = [Vector(nm_.data[i].vector) for i in range(len(me_.vertices))]; me_.attributes.remove(nm_)
    at = me_.attributes.get('nor_') or me_.attributes.new('nor_', 'FLOAT_VECTOR', 'POINT')
    mw_ = ob.matrix_world
    for i, v in enumerate(me_.vertices):
        n_ = acc[i].normalized() if acc[i].length > 1e-9 else v.normal
        if banda is not None and banda(mw_ @ v.co):
            _, j, _ = kd.find(mw_ @ v.co); n_ = (mw_.inverted().to_3x3() @ (B.matrix_world.to_3x3() @ B.data.vertices[j].normal)).normalized()
        at.data[i].vector = n_
guardar_normales(B)
guardar_normales(cab, lambda p: s_cuello(p) < 1.5 * SOLAPE)
guardar_normales(zap, lambda p: p.z > z_tobillo - 1.5 * SOLAPE)
# ---- 4. las costuras: una sola malla, con caras entre el borde del cuerpo y el de cada pieza (cuello y dos tobillos) ----
bpy.ops.object.select_all(action='DESELECT'); B.select_set(True); cab.select_set(True); zap.select_set(True); bpy.context.view_layer.objects.active = B
bpy.ops.object.join()
def coser(cond):
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.mesh.select_mode(type='EDGE'); bpy.ops.object.mode_set(mode='OBJECT')
    me = B.data; mw_ = B.matrix_world
    bord = set()
    cnt = {}
    for e in me.edges:
        for i in e.vertices: cnt[i] = cnt.get(i, 0)
    import collections
    caras_de = collections.Counter()
    for poly in me.polygons:
        for k in poly.edge_keys: caras_de[k] += 1
    # (la malla de Meshy tiene los puntos repetidos en las costuras de su textura —un borde «de mentira», con otro igual al
    # lado—: esos no son el borde del corte y no se cosen)
    def clave(a_, b_):
        ka = tuple(round(x, 5) for x in a_); kb = tuple(round(x, 5) for x in b_); return (ka, kb) if ka < kb else (kb, ka)
    cand = [e for e in me.edges if caras_de[tuple(sorted(e.vertices))] == 1 and cond(mw_ @ me.vertices[e.vertices[0]].co) and cond(mw_ @ me.vertices[e.vertices[1]].co)]
    veces = collections.Counter(clave(me.vertices[e.vertices[0]].co, me.vertices[e.vertices[1]].co) for e in cand)
    for e in cand:
        if veces[clave(me.vertices[e.vertices[0]].co, me.vertices[e.vertices[1]].co)] > 1: continue
        e.select = True; me.vertices[e.vertices[0]].select = True; me.vertices[e.vertices[1]].select = True
    n_ = sum(1 for e in me.edges if e.select)
    # (antes de coser, cada punto del borde del cuerpo se lleva al punto más cercano del borde de la pieza: las caras de unión
    # quedan sin ancho y no se ven; sin esto, salían como un hilo claro, con la textura de dos sitios)
    mat_de = {}
    for poly in me.polygons:
        for i in poly.vertices: mat_de.setdefault(i, set()).add(poly.material_index)
    sel = [e for e in me.edges if e.select]
    cuerpo_v = {i for e in sel for i in e.vertices if 0 in mat_de.get(i, ())}
    pieza_e = [e for e in sel if not any(0 in mat_de.get(i, ()) for i in e.vertices)]
    inv_ = mw_.inverted(); dsn = []
    for i in cuerpo_v:
        P_ = mw_ @ me.vertices[i].co; mejor = None
        for e in pieza_e:
            A_, B_ = mw_ @ me.vertices[e.vertices[0]].co, mw_ @ me.vertices[e.vertices[1]].co; d_ = B_ - A_
            t_ = max(0.0, min(1.0, (P_ - A_).dot(d_) / max(d_.length_squared, 1e-12))); Q_ = A_ + d_ * t_
            if mejor is None or (Q_ - P_).length < mejor[0]: mejor = ((Q_ - P_).length, Q_)
        if mejor is not None: dsn.append(mejor[0])
        if mejor is not None and mejor[0] < 0.02: me.vertices[i].co = inv_ @ mejor[1]
    if dsn: print(f'  costura: distancia del borde del cuerpo al de la pieza: media {np.mean(dsn) * 1000:.1f} mm, máxima {np.max(dsn) * 1000:.1f} mm')
    me.update()
    # (SOLDAR, sin caras de unión: cada borde recibe los puntos del otro —partiendo sus aristas en el sitio exacto— y los
    # puntos que coinciden se funden; queda una sola malla, cada lado con su textura, sin franja que se estire)
    bm_ = bmesh.new(); bm_.from_mesh(me); bm_.verts.ensure_lookup_table(); bm_.edges.ensure_lookup_table()
    def bordes(lado_cuerpo):
        out = []
        for e in bm_.edges:
            if not e.is_boundary or not e.link_faces: continue
            es_c = e.link_faces[0].material_index == 0
            if es_c != lado_cuerpo: continue
            if cond(mw_ @ e.verts[0].co) and cond(mw_ @ e.verts[1].co): out.append(e)
        veces_ = collections.Counter(clave(e.verts[0].co, e.verts[1].co) for e in out)
        return [e for e in out if veces_[clave(e.verts[0].co, e.verts[1].co)] == 1]
    def partir(origen, destino_cuerpo):
        n = 0
        for v in list(origen):
            p_ = v.co.copy(); mejor = None
            for e in bordes(destino_cuerpo):
                a_, b_ = e.verts[0].co, e.verts[1].co; d_ = b_ - a_
                t_ = max(0.0, min(1.0, (p_ - a_).dot(d_) / max(d_.length_squared, 1e-14))); q_ = a_ + d_ * t_
                if mejor is None or (q_ - p_).length < mejor[0]: mejor = ((q_ - p_).length, e, t_)
            if mejor is None or mejor[0] > 0.01: continue
            _, e, t_ = mejor
            if (e.verts[0].co - p_).length < 1e-5 or (e.verts[1].co - p_).length < 1e-5: continue
            ne, nv = bmesh.utils.edge_split(e, e.verts[0], t_); nv.co = p_.copy(); n += 1
        return n
    vc = {v for e in bordes(True) for v in e.verts}; vp = {v for e in bordes(False) for v in e.verts}
    n1 = partir(vc, False); n2 = partir(vp, True)
    junt = list({v for e in bordes(True) + bordes(False) for v in e.verts})
    antes_ = len(bm_.verts); bmesh.ops.remove_doubles(bm_, verts=junt, dist=2e-5); fund = antes_ - len(bm_.verts)
    quedan = len(bordes(True)) + len(bordes(False))
    bm_.to_mesh(me); bm_.free(); me.update()
    return n_, f'soldado: {n1}+{n2} puntos insertados, {fund} fundidos, {quedan} aristas de borde sueltas'
print('cuello:', coser(lambda P: abs(s_cuello(P)) < 3e-3))
print('tobillo izquierdo:', coser(lambda P: abs(P.z - z_tobillo) < 2e-3 and P.x > 0))
print('tobillo derecho:', coser(lambda P: abs(P.z - z_tobillo) < 2e-3 and P.x < 0))
# (la luz, igual a los dos lados de cada costura: cada punto con la normal guardada antes de unir —las piezas, la suya de
# Meshy, que es suave; el cuerpo, la suya; y la franja de la costura de las piezas, la del cuerpo que tiene debajo—)
at_ = B.data.attributes.get('nor_')
if at_ is not None:
    for poly in B.data.polygons: poly.use_smooth = True
    B.data.normals_split_custom_set_from_vertices([tuple(at_.data[i].vector) for i in range(len(B.data.vertices))])
    B.data.attributes.remove(at_)
B.data.update()
# ---- 5. fuera el pelotari de Meshy y a exportar ----
bpy.data.objects.remove(M, do_unlink=True); bpy.data.objects.remove(MA, do_unlink=True)
BA.data.pose_position = 'POSE'
bpy.ops.wm.save_as_mainfile(filepath=os.path.splitext(SAL)[0] + '.blend')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=False, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
