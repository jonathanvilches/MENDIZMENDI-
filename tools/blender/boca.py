# LA BOCA QUE SE ABRE (9 dic 2026; el autor: «me gustaría que también pudiera mover la boca»). La cabeza del pelotari es la
# de Meshy: una sola piel con los labios pintados, cerrada, sin boca por dentro. Para que hable, grite al celebrar o se
# enfade con la boca abierta:
#   1. la LÍNEA DE LOS LABIOS se busca en la cara, de frente (rayos cada 0,25 mm): en cada columna de los labios, lo más
#      oscuro entre el labio de arriba y el de abajo; sus dos puntas son las comisuras;
#   2. la piel se CORTA por esa línea, de comisura a comisura (un corte recto a su altura, que casi no se curva), y los dos
#      bordes se separan: el labio de arriba queda con la cabeza y el de abajo con la mandíbula;
#   3. la MANDÍBULA es un hueso nuevo, mixamorig:Jaw, hijo de la cabeza, que gira donde gira la de verdad —delante de la
#      oreja, unos 8,5 cm por detrás de los labios y 3 cm por encima de su línea—. Se lleva el labio de abajo, la barbilla y
#      la parte de abajo de las mejillas, cada vez menos hacia la oreja y hacia el cuello;
#   4. DENTRO, una boca: una concha oscura detrás de los labios, con los dientes de arriba (con la cabeza), los de abajo y la
#      lengua (con la mandíbula). Con la boca cerrada no se ve; al abrirla, no hay agujero.
# La mandíbula abre girando sobre su eje X (positivo, abre): unos 4-6° al hablar y 12-15° al gritar.
# Uso: python tools/blender/boca.py -- entrada.glb salida.glb [carpeta para ver la línea]
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform
a = sys.argv[sys.argv.index('--') + 1:]
ENT, SAL = a[0], a[1]; VER = a[2] if len(a) > 2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
ob = next(o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers) and o.name == 'cuerpo')
me = ob.data; mw = ob.matrix_world; imw = mw.inverted()
P_ = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.data.bones) else ''
cab = next(k for k, m in enumerate(me.materials) if m and m.name != 'cuerpo')
img = next(n.image for n in me.materials[cab].node_tree.nodes if n.type == 'TEX_IMAGE' and n.image)
TW, TH = img.size; TX = np.empty(TW * TH * 4, np.float32); img.pixels.foreach_get(TX); TX = TX.reshape(TH, TW, 4)[:, :, :3]
vs = [mw @ v.co for v in me.vertices]; tris, tuv, tpol = [], [], []
uvl = me.uv_layers.active.data
for poly in me.polygons:
    if poly.material_index != cab: continue
    li = list(poly.loop_indices)
    for k in range(1, len(li) - 1):
        ids = (li[0], li[k], li[k + 1]); tris.append(tuple(me.loops[i].vertex_index for i in ids)); tuv.append([tuple(uvl[i].uv) for i in ids])
bvh = BVHTree.FromPolygons(vs, tris); TOP = max(vs[i].z for t in tris for i in t)
# ---- 1. la línea de los labios ----
PASO = 0.00025; xs = np.arange(-0.045, 0.045, PASO); zs = np.arange(TOP - 0.27, TOP - 0.17, PASO)
C = np.zeros((len(zs), len(xs), 3)); Y = np.full((len(zs), len(xs)), np.nan)
for i, z in enumerate(zs):
    for j, x in enumerate(xs):
        hit = bvh.ray_cast(Vector((x, -0.5, z)), Vector((0, 1, 0)), 1.0)
        if hit[0] is None: continue
        p, n, fi, _ = hit; t = tris[fi]
        bc = barycentric_transform(p, vs[t[0]], vs[t[1]], vs[t[2]], Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
        u = sum(bc[k] * tuv[fi][k][0] for k in range(3)) % 1; v = sum(bc[k] * tuv[fi][k][1] for k in range(3)) % 1
        C[i, j] = TX[int(v * (TH - 1)), int(u * (TW - 1))]; Y[i, j] = p.y
import scipy.ndimage as ndi
r, g, b_ = C[..., 0], C[..., 1], C[..., 2]
# (la línea entre los labios: una raya larga, oscura y roja. En esta cara la piel es tan rosada como los labios y por color
# de labio salía la piel; se busca la raya: rojo sin luz —r frente a g y b— y oscuro, y larga de lado a lado. Por debajo de
# las ventanas de la nariz, que también son oscuras pero cortas)
lum = C.mean(2); rojo = r - (g + b_) / 2; nota = rojo - 0.8 * lum
nota[np.isnan(Y)] = -9
cen = len(xs) // 2; ancho_c = int(0.015 / PASO)
perfil = ndi.uniform_filter1d(nota[:, cen - ancho_c:cen + ancho_c].mean(1), 3)
bajo_nariz = zs < TOP - 0.205
fila_c = int(np.argmax(np.where(bajo_nariz, perfil, -9)))
# (columna a columna, hacia los dos lados: la raya, cerca de la de la columna anterior y más oscura que lo de arriba y abajo)
zl = np.full(len(xs), np.nan); filas_ = {}
for sentido in (1, -1):
    f_ant = fila_c; fallos = 0
    for j in range(cen, len(xs) if sentido > 0 else -1, sentido):
        lo, hi = max(0, f_ant - int(0.0015 / PASO)), min(len(zs) - 1, f_ant + int(0.0015 / PASO))
        col_ = ndi.uniform_filter1d(nota[:, j], 3)
        f = lo + int(np.argmax(col_[lo:hi + 1]))
        alrededor = np.r_[col_[max(0, f - int(0.004 / PASO)):max(0, f - int(0.0025 / PASO))], col_[f + int(0.0025 / PASO):f + int(0.004 / PASO)]]
        contraste = col_[f] - (np.median(alrededor) if len(alrededor) else col_[f])
        if contraste < 0.06:
            fallos += 1
            if fallos > int(0.002 / PASO): break
            continue
        fallos = 0; zl[j] = zs[f]; f_ant = f
ok = ~np.isnan(zl); jx = np.nonzero(ok)[0]
pc = np.polyfit(xs[ok], zl[ok], 2)
res_ = np.abs(np.polyval(pc, xs[ok]) - zl[ok]); ok[np.nonzero(ok)[0][res_ > 0.0012]] = False; jx = np.nonzero(ok)[0]
pc = np.polyfit(xs[ok], zl[ok], 2)
X_IZ, X_DE = xs[jx.min()] + 0.002, xs[jx.max()] - 0.002
Z0 = float(np.polyval(pc, 0.0))
curva = abs(np.polyval(pc, X_DE) - Z0) + abs(np.polyval(pc, X_IZ) - Z0)
fila0 = int(np.argmin(np.abs(zs - Z0))); Y0 = float(np.nanmin(Y[fila0, cen - 8:cen + 8]))
print(f'labios: línea a {Z0:.4f} m, de comisura a comisura {(X_DE - X_IZ) * 100:.1f} cm, se curva {curva * 500:.1f} mm a cada lado; labios a y={Y0:.4f}')
# (BOCA_CURVA: lo más que puede curvarse la línea, sumando los dos lados. 6 mm por defecto; las caras que sonríen se curvan algo más:
# la chica 4, 3,2 mm a cada lado)
if not (0.04 < X_DE - X_IZ < 0.075) or curva > float(os.environ.get('BOCA_CURVA', '0.006')): sys.exit('la línea de los labios no se ha encontrado bien: no se corta')
if VER:
    os.makedirs(VER, exist_ok=True); vis = C.copy()
    for j in jx: vis[int(np.argmin(np.abs(zs - np.polyval(pc, xs[j])))), j] = (0, 1, 0)
    np.save(os.path.join(VER, 'boca-linea.npy'), vis)
# ---- 2. el corte ----
bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bm.faces.ensure_lookup_table()
# (los puntos repetidos en las costuras de la textura se juntan solo para cortar: si no, el corte se paraba en cada costura)
zona = [f for f in bm.faces if f.material_index == cab and all(abs((mw @ v.co).x) < X_DE - X_IZ and abs((mw @ v.co).z - Z0) < 0.012 and (mw @ v.co).y < Y0 + 0.03 for v in f.verts)]
geom = list({e for f in zona for e in f.edges}) + zona + list({v for f in zona for v in f.verts})
pco = imw @ Vector((0, 0, Z0)); pno = (imw.to_3x3() @ Vector((0, 0, 1))).normalized()
res = bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-6, plane_co=pco, plane_no=pno)
cortadas = [e for e in res['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
dentro = [e for e in cortadas if all(X_IZ < (mw @ v.co).x < X_DE for v in e.verts)]
# (solo las de delante: la cara, no el otro lado de la cabeza)
dentro = [e for e in dentro if all((mw @ v.co).y < Y0 + 0.02 for v in e.verts)]
bmesh.ops.split_edges(bm, edges=dentro)
print(f'corte: {len(cortadas)} aristas a la altura de la línea, {len(dentro)} abiertas entre las comisuras')
bm.verts.index_update(); bm.faces.index_update()   # (los puntos nuevos del corte, con su número: si no, las dos copias de cada punto partido se confundían)
bm.to_mesh(me); me.update()
# (cada punto del corte, de qué lado queda: por las caras que lo tocan)
lado_abajo = {}
for f in bm.faces:
    c = mw @ f.calc_center_median()
    for v in f.verts:
        if abs((mw @ v.co).z - Z0) < 1e-4: lado_abajo.setdefault(v.index, []).append(c.z < Z0)
bm.free()
# ---- 3. la mandíbula ----
TMJ = Vector((0.0, Y0 + 0.085, Z0 + 0.030)); MENTON = Vector((0.0, Y0 + 0.012, Z0 - 0.045))
bpy.context.view_layer.objects.active = arm; arm.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
eb = arm.data.edit_bones; ia = arm.matrix_world.inverted()
jw = eb.new(P_ + 'Jaw'); jw.head = ia @ TMJ; jw.tail = ia @ MENTON; jw.parent = eb[P_ + 'Head']; jw.use_deform = True
jw.align_roll(ia.to_3x3() @ Vector((0, 1, 0)))   # (así su eje X apunta a la izquierda del pelotari y girar en positivo abre)
bpy.ops.object.mode_set(mode='OBJECT')
# (los pesos: el labio de abajo y la barbilla enteros; cada vez menos hacia la oreja y hacia el cuello)
def sm(x0, x1, x):
    t = min(1.0, max(0.0, (x - x0) / (x1 - x0))); return t * t * (3 - 2 * t)
gJ = ob.vertex_groups.get(P_ + 'Jaw') or ob.vertex_groups.new(name=P_ + 'Jaw')
cab_v = set()
for poly in me.polygons:
    if poly.material_index == cab: cab_v.update(poly.vertices)
n_j = 0
for v in me.vertices:
    if v.index not in cab_v: continue
    p = mw @ v.co; debajo = Z0 - p.z
    # (entre las comisuras, el labio de abajo entero con la mandíbula —todo lo que queda por debajo del corte— y el de arriba
    # nada: con un paso suave, los puntos justo debajo del corte apenas bajaban y el labio salía en picos estirados hasta el de
    # arriba. Desde las comisuras hacia las mejillas, donde la piel sigue entera, sí un paso suave: la comisura se estira)
    fuera = max(p.x - X_DE, X_IZ - p.x); t_ = sm(-0.013, 0.0, fuera)   # (en el último 1,3 cm, la comisura abre menos: boca de almendra)
    if v.index in lado_abajo and fuera < 0: wv_in = 1.0 if all(lado_abajo[v.index]) else (0.0 if not any(lado_abajo[v.index]) else 0.5)
    else: wv_in = 1.0 if debajo > 1e-5 else 0.0
    wv = wv_in * (1 - t_) + sm(-0.002, 0.010, debajo) * t_
    w = wv * (1 - sm(TMJ.y - 0.055, TMJ.y - 0.008, p.y)) * sm(Z0 - 0.095, Z0 - 0.058, p.z)
    if w < 0.01: continue
    for gr in v.groups: gr.weight *= (1 - w)
    gJ.add([v.index], w, 'REPLACE'); n_j += 1
print(f'mandíbula: {n_j} puntos de la cara la siguen')
# ---- 4. la boca por dentro ----
ancho = (X_DE - X_IZ) / 2 + 0.003; xc = (X_DE + X_IZ) / 2; alto = 0.013; hondo = 0.014
def y_cara(x, z):
    hit = bvh.ray_cast(Vector((x, -0.5, z)), Vector((0, 1, 0)), 1.0)
    return hit[0].y if hit[0] is not None else Y0 + 0.01
NU, NV_ = 16, 10
tex = bpy.data.images.new('boca_dentro', 128, 128); px = np.zeros((128, 128, 4), np.float32); px[..., 3] = 1
uu, vv = np.meshgrid(np.linspace(0, 1, 128), np.linspace(0, 1, 128))
fondo = np.array([0.24, 0.07, 0.075]); px[..., :3] = fondo * (0.55 + 0.45 * np.clip(np.hypot(uu - 0.5, vv - 0.5) * 2, 0, 1))[..., None]
def dientes(v0, v1, col, osc):
    m = (vv >= v0) & (vv <= v1) & (np.abs(uu - 0.5) < 0.40)
    sep = (np.abs(((uu - 0.5) * 10) % 1 - 0.5) > 0.42)         # (la raya entre diente y diente)
    c = col[None, None, :] * (1 - osc * np.abs(uu - 0.5)[..., None] * 1.6)
    px[..., :3] = np.where(m[..., None], np.where(sep[..., None], c * 0.55, c), px[..., :3])
# (los de arriba cuelgan del labio de arriba: de la línea de los labios a medio centímetro por debajo; con la boca cerrada los
# tapa el labio de abajo. Los de abajo, junto al borde de abajo, y la lengua detrás de ellos)
lengua = (vv > 0.10) & (vv < 0.34) & (np.hypot((uu - 0.5) * 1.4, (vv - 0.20) * 2.6) < 0.40)
px[..., :3] = np.where(lengua[..., None], np.array([0.58, 0.20, 0.20]) * (0.8 + 0.2 * (vv[..., None] - 0.1) / 0.24), px[..., :3])
dientes(0.31, 0.51, np.array([0.97, 0.95, 0.89]), 0.30)        # (los de arriba)
dientes(0.03, 0.13, np.array([0.82, 0.78, 0.70]), 0.40)        # (los de abajo)
tex.pixels.foreach_set(px.ravel()); tex.pack()
mat = bpy.data.materials.new('boca_dentro'); mat.use_nodes = True; nt = mat.node_tree
tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = tex; nt.links.new(tn.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.6
me.materials.append(mat); mi = len(me.materials) - 1
bm = bmesh.new(); bm.from_mesh(me); uvb = bm.loops.layers.uv.active; dfl = bm.verts.layers.deform.verify()
gH = ob.vertex_groups[P_ + 'Head'].index
rej = []
for jv in range(NV_ + 1):
    fila = []
    for iu in range(NU + 1):
        u = iu / NU * 2 - 1; v = jv / NV_ * 2 - 1
        x = xc + u * ancho; z = Z0 + v * alto
        # (el borde, 4 mm por detrás de la piel de los labios; el fondo, 1,4 cm más atrás)
        yb = y_cara(x, Z0) + 0.004
        y = yb + hondo * (1 - u * u) * (1 - 0.6 * v * v)
        nv = bm.verts.new(imw @ Vector((x, y, z)))
        wj = sm(-0.45, -0.62, v)                                  # (los dientes de arriba con la cabeza; de ahí abajo, con la mandíbula)
        nv[dfl][gJ.index] = wj; nv[dfl][gH] = 1 - wj
        fila.append((nv, (iu / NU, jv / NV_)))
    rej.append(fila)
for jv in range(NV_):
    for iu in range(NU):
        q = [rej[jv][iu], rej[jv][iu + 1], rej[jv + 1][iu + 1], rej[jv + 1][iu]]
        f = bm.faces.new([e[0] for e in q]); f.material_index = mi; f.smooth = True
        for lp, e in zip(f.loops, q): lp[uvb].uv = e[1]
bm.normal_update()
# (que miren hacia delante: se ven desde fuera, por la boca abierta)
nuevas = [f for f in bm.faces if f.material_index == mi]
if sum((mw.to_3x3() @ f.normal).y for f in nuevas) > 0: bmesh.ops.reverse_faces(bm, faces=nuevas)
bm.to_mesh(me); bm.free(); me.update()
print(f'boca por dentro: {NU}×{NV_} caras, {ancho * 200:.1f} cm de ancho, {hondo * 100:.1f} cm de hondo')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=False, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
