# LA MANGA COMO UN ANILLO (1 dic 2026). La pintura de la camiseta del cuerpo nuevo deja la manga más corta por dentro del
# brazo que por fuera: con el brazo abajo no se ve, pero al levantarlo asoma la piel de la cara interna del brazo hasta la
# axila (una V en la camiseta) y, con el brazo cruzado por delante, se ve el brazo por detrás como por un agujero. En
# gris, sin pintura, la forma es lisa: es la pintura. Aquí la manga se pinta del mismo largo por todo el brazo, como una
# camiseta de verdad: el dobladillo es donde acaba la camiseta por fuera del brazo, y todo lo que queda del hombro al
# dobladillo dentro del cilindro del brazo y está pintado de piel pasa al color de la manga (su tono por fuera).
# Uso: python tools/blender/manga-anillo.py -- entrada.glb salida.glb
import bpy, sys
import numpy as np
a = sys.argv[sys.argv.index('--') + 1:]; ENT, SAL = a[0], a[1]
import os; EXTRA = float(os.environ.get('EXTRA', '0.0')); DOBLADILLO = float(os.environ.get('DOBLADILLO', '0.095'))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); AW = arm.matrix_world
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.data.bones) else ''
ob = max((o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)), key=lambda o: len(o.data.vertices))
me = ob.data; MW = ob.matrix_world
P = np.array([list(MW @ v.co) for v in me.vertices]); nv = len(P)
uvl = me.uv_layers.active.data
# (la pintura de cada cara: su material y su imagen)
imgs = {}
for i, m in enumerate(me.materials):
    if m and m.use_nodes:
        im = next((n.image for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image), None)
        if im: imgs[i] = im
ref = max(imgs.values(), key=lambda im: im.size[0] * im.size[1])
W, H = ref.size; px = np.zeros(W * H * 4, dtype=np.float32); ref.pixels.foreach_get(px); px = px.reshape(H, W, 4)
caras = [p for p in me.polygons if imgs.get(p.material_index) is ref]
print('pintura', ref.name, W, H, 'caras', len(caras))
def color_uv(u, v): return px[np.clip((np.asarray(v) * H).astype(int), 0, H - 1), np.clip((np.asarray(u) * W).astype(int), 0, W - 1), :3]
vuv = np.zeros((nv, 2)); cnt = np.zeros(nv)
for p in caras:
    for li, vi in zip(p.loop_indices, p.vertices): vuv[vi] += uvl[li].uv; cnt[vi] += 1
tiene = cnt > 0; vuv[tiene] /= cnt[tiene][:, None]
col = np.zeros((nv, 3)); col[tiene] = color_uv(vuv[tiene, 0], vuv[tiene, 1])
nombres = {g.index: g.name for g in ob.vertex_groups}
def pesos(prefijos):
    w = np.zeros(nv)
    for v in me.vertices:
        for g in v.groups:
            if any(nombres[g.group].endswith(x) for x in prefijos): w[v.index] += g.weight
    return w
SP2 = np.array(AW @ arm.data.bones[pre + 'Spine2'].head_local)
wS2 = pesos(['Spine2']); wFA = pesos(['LeftForeArm', 'RightForeArm'])
pecho = tiene & (np.abs(P[:, 0]) < 0.10) & (np.abs(P[:, 2] - SP2[2]) < 0.08) & (wS2 > 0.8)
carne = np.median(col[tiene & (wFA > 0.7)], axis=0); cam = np.median(col[pecho], axis=0)
es_cam = lambda c: np.linalg.norm(c - cam, axis=-1) < np.linalg.norm(c - carne, axis=-1)
print('camiseta', np.round(cam, 3), 'piel', np.round(carne, 3))
pintar = np.zeros(nv, bool); tonos = {}; BRAZO = {}; carne_brazo = {}; TH_MED = {}
for s in ('Left', 'Right'):
    A = np.array(AW @ arm.data.bones[pre + s + 'Arm'].head_local); F = np.array(AW @ arm.data.bones[pre + s + 'ForeArm'].head_local)
    u = (F - A) / np.linalg.norm(F - A); L = np.linalg.norm(F - A); sg = 1 if A[0] > 0 else -1
    t = (P - A) @ u; c = A + np.outer(t, u); r = P - c; rn = np.linalg.norm(r, axis=1)
    enbrazo = tiene & (t > 0.0) & (t < L) & (rn < 0.075)
    fuera = enbrazo & (r[:, 0] * sg > 0.4 * rn)   # (la cara de fuera del brazo: en reposo el brazo cuelga)
    dentro = enbrazo & (r[:, 0] * sg < -0.4 * rn) # (la cara interna, la que da al costado)
    def dobladillo(m):
        th = None
        for b in np.arange(0.0, L, 0.01):
            mm = m & (t >= b) & (t < b + 0.01)
            if mm.sum() < 4: continue
            if es_cam(col[mm]).mean() > 0.5: th = b + 0.01
            elif th is not None: break
        return th
    th_f, th_d = dobladillo(fuera), dobladillo(dentro)
    if th_f is None: print(s, 'sin dobladillo por fuera'); continue
    tono = np.median(col[fuera & (t > 0.02) & (t < th_f - 0.02)], axis=0); tonos[s] = tono
    R = np.median(rn[fuera & (t > 0.03) & (t < th_f - 0.01)]) + 0.02
    # (por debajo del brazo la manga va más larga, en diagonal: hasta EXTRA más en la cara interna. Con el brazo levantado,
    # la tela de debajo se recoge en la axila y sigue tapando; con el brazo abajo no se ve, va contra el costado)
    lat = (r[:, 0] * sg) / (rn + 1e-9); k_in = np.clip(-lat / 0.7, 0, 1); k_in = k_in * k_in * (3 - 2 * k_in)
    th_med = th_f; th_f = DOBLADILLO
    zona = tiene & (t > -0.06) & (t < th_f + EXTRA * k_in) & (rn < R) & ~es_cam(col)
    pintar |= zona; BRAZO[s] = (A, u, R, th_f, sg); TH_MED[s] = th_med
    sk = tiene & (t > th_f + 0.04) & (t < th_f + 0.08) & (rn < R) & ~es_cam(col); carne_brazo[s] = np.median(col[sk], axis=0) if sk.any() else carne
    print(f'{s}: dobladillo por fuera {th_f * 100:.0f} cm, por dentro {"-" if th_d is None else f"{th_d * 100:.0f}"} cm del hombro; {zona.sum()} puntos de piel dentro de la manga')
# --- pintar en la imagen, píxel a píxel: la posición de cada píxel en el cuerpo (dentro de su triángulo) decide si queda
# dentro de la manga; así el dobladillo sale como una línea limpia y no con los dientes de los triángulos ---
cubierto = np.zeros((H, W), bool)
px0 = px.copy()
PECHO = np.array([0.0, float(P[:, 1].min()) - 0.05, float(SP2[2]) + 0.10])   # (por delante del pecho: el punto más cercano cae en el pecho)
from mathutils import Vector
from mathutils.bvhtree import BVHTree
TRI, TUV = [], []
for p in caras:
    vs = list(p.vertices); uv_ = [uvl[li].uv[:] for li in p.loop_indices]
    for k in range(1, len(vs) - 1): TRI.append((vs[0], vs[k], vs[k + 1])); TUV.append((uv_[0], uv_[k], uv_[k + 1]))
TRI = np.array(TRI); TUV = np.array(TUV)
bvh = BVHTree.FromPolygons([tuple(x) for x in P], [tuple(t) for t in TRI])
def muestra(Q):
    # (el color de la pintura original en el punto del cuerpo más cercano a Q)
    loc, nrm, i, dd = bvh.find_nearest(Vector(Q))
    if i is None: return None
    a_, b_, c_ = P[TRI[i]]; v0, v1, v2 = b_ - a_, c_ - a_, np.array(loc) - a_
    d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; den = d00 * d11 - d01 * d01
    if abs(den) < 1e-14: return None
    bv = (d11 * d20 - d01 * d21) / den; bw = (d00 * d21 - d01 * d20) / den; bu = 1 - bv - bw
    uv_ = bu * TUV[i][0] + bv * TUV[i][1] + bw * TUV[i][2]
    return px0[min(H - 1, max(0, int(uv_[1] * H))), min(W - 1, max(0, int(uv_[0] * W))), :3]
def tri_rellena(uvs, P3, lado):
    A, u, R, th_f, sg = BRAZO[lado]; tono = tonos[lado]
    xs, ys = uvs[:, 0] * W, uvs[:, 1] * H
    x0, x1 = int(max(0, np.floor(xs.min()) - 1)), int(min(W - 1, np.ceil(xs.max()) + 1)); y0, y1 = int(max(0, np.floor(ys.min()) - 1)), int(min(H - 1, np.ceil(ys.max()) + 1))
    if x1 < x0 or y1 < y0: return 0
    gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
    (ax, ay), (bx, by), (cx, cy) = zip(xs, ys)
    d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
    if abs(d) < 1e-12: return 0
    l1 = ((by - cy) * (gx - cx) + (cx - bx) * (gy - cy)) / d; l2 = ((cy - ay) * (gx - cx) + (ax - cx) * (gy - cy)) / d; l3 = 1 - l1 - l2
    dentro_tri = (l1 >= -0.05) & (l2 >= -0.05) & (l3 >= -0.05)
    Q = l1[..., None] * P3[0] + l2[..., None] * P3[1] + l3[..., None] * P3[2]
    t = (Q - A) @ u; c = A + t[..., None] * u; r = Q - c; rn = np.linalg.norm(r, axis=-1)
    lat = (r[..., 0] * sg) / (rn + 1e-9); k_in = np.clip(-lat / 0.7, 0, 1); k_in = k_in * k_in * (3 - 2 * k_in)
    zona = dentro_tri & (t > -0.06) & (t < th_f + EXTRA * k_in) & (rn < R)
    blk = px[y0:y1 + 1, x0:x1 + 1, :3]; piel_ = np.linalg.norm(blk - carne, axis=-1) < np.linalg.norm(blk - cam, axis=-1)
    # (la línea dorada no entra en la manga ni bajo el brazo: dentro de la manga, el dorado también pasa a camiseta)
    oro_ = (blk[..., 0] > 1.4 * blk[..., 2]) & (blk[..., 1] > 1.2 * blk[..., 2])
    axila_ = A + np.array([-sg * 0.03, 0.0, -0.08])           # (la axila: 8 cm por debajo de la bola y 3 hacia dentro)
    piel_ |= oro_ & (zona | (np.linalg.norm(Q - axila_, axis=-1) < 0.07))
    zona = zona | (oro_ & dentro_tri & (np.linalg.norm(Q - axila_, axis=-1) < 0.07))
    bajo = dentro_tri & (t >= th_f + EXTRA * k_in) & (t < th_f + 0.04) & (rn < R)
    cam_ = ~piel_ & bajo & ~((blk[..., 0] > 1.4 * blk[..., 2]) & (blk[..., 1] > 1.2 * blk[..., 2]))
    if cam_.any(): blk[cam_] = carne_brazo[lado]; cubierto[y0:y1 + 1, x0:x1 + 1] |= cam_
    # (por la cara interna de la manga, todo: la camiseta original lleva ahí un dibujo de rejilla más claro —y algún resto de
    # escudo— que solo se ve con el brazo levantado y quedaba como un parche; por fuera, solo donde había piel)
    m = zona & (piel_ | (k_in > 0.35))
    # (cada píxel, con el color de la manga en la cara opuesta del brazo —reflejada hacia fuera— a la misma distancia del
    # hombro, o un poco más arriba si por fuera ya no hay manga: así sigue el camuflaje)
    lv = np.array([sg, 0.0, 0.0]); lv -= (lv @ u) * u; lv /= np.linalg.norm(lv)
    # (el camuflaje del pecho, entre el cuello y la línea dorada, el más liso y sin escudos: cada punto de la manga, por su
    # altura en el brazo y su vuelta alrededor de él, toma el color de un punto del pecho a la misma escala; el de la cara
    # de fuera de la manga tiene un dibujo punteado y un escudo que no van por dentro)
    ang = np.arctan2(r @ np.cross(u, lv), r @ lv)
    for iy, ix in zip(*np.where(m)):
        c_ = muestra(PECHO + np.array([ang[iy, ix] * 0.04 * sg, 0.0, -t[iy, ix] * 0.5]))
        ok_ = c_ is not None and not (np.linalg.norm(c_ - carne) < np.linalg.norm(c_ - cam)) and not (c_[0] > 1.4 * c_[2] and c_[1] > 1.2 * c_[2])
        blk[iy, ix] = c_ if ok_ else tono
    px[y0:y1 + 1, x0:x1 + 1, :3] = blk; cubierto[y0:y1 + 1, x0:x1 + 1] |= m; return int(m.sum())
n = 0
cerca = np.zeros(nv, bool)
for lado, (A, u, R, th_f, sg) in BRAZO.items():
    t = (P - A) @ u; rn = np.linalg.norm(P - (A + np.outer(t, u)), axis=1); cerca |= (t > -0.09) & (t < th_f + EXTRA + 0.03) & (rn < R + 0.03)
for p in caras:
    vs = list(p.vertices)
    if not cerca[vs].any(): continue
    lado = 'Left' if P[vs, 0].mean() > 0 else 'Right'
    if lado not in tonos: continue
    uvs = np.array([uvl[li].uv[:] for li in p.loop_indices]); P3 = P[vs]
    for k in range(1, len(uvs) - 1): n += tri_rellena(uvs[[0, k, k + 1]], P3[[0, k, k + 1]], lado)
# (lo copiado, algo difuminado —1,5 píxeles—: copiado punto a punto salía punteado, como una rejilla)
from scipy import ndimage as _nd
if cubierto.any():
    bl = np.stack([_nd.gaussian_filter(px[..., k], 1.5) for k in range(3)], -1); ys_, xs_ = np.where(cubierto); px[ys_, xs_, :3] = bl[ys_, xs_]
# (las costuras de la pintura: 3 píxeles de margen alrededor de lo pintado, solo donde había piel)
borde = cubierto.copy()
for _ in range(3):
    b2 = borde.copy(); b2[1:] |= borde[:-1]; b2[:-1] |= borde[1:]; b2[:, 1:] |= borde[:, :-1]; b2[:, :-1] |= borde[:, 1:]; borde = b2
nuevo_ = borde & ~cubierto
if nuevo_.any():
    ys_, xs_ = np.where(nuevo_); cc = px[ys_, xs_, :3]; es_p = np.linalg.norm(cc - carne, axis=-1) < np.linalg.norm(cc - cam, axis=-1)
    tono_m = np.mean(list(tonos.values()), axis=0); px[ys_[es_p], xs_[es_p], :3] = tono_m; n += int(es_p.sum())
# LIMPIEZA DE LA CAMISETA: en la pintura había manchas verdosas, rayas claras y puntitos del color de la piel dentro de la
# camiseta (lo que se ve al ampliar). Se buscan dentro de las caras de camiseta y se pintan con el color de camiseta sano más
# cercano (sin tocar la línea dorada). Y MARGEN EN LAS COSTURAS: alrededor de cada trozo de pintura, 8 píxeles con su color
# del borde, para que al verla de lejos no se cuele el color de fuera (las rayas finas en las costuras)
from scipy import ndimage
def rasteriza(lista):
    mk = np.zeros((H, W), bool)
    for uvs in lista:
        xs, ys = uvs[:, 0] * W, uvs[:, 1] * H
        x0, x1 = int(max(0, np.floor(xs.min()))), int(min(W - 1, np.ceil(xs.max()))); y0, y1 = int(max(0, np.floor(ys.min()))), int(min(H - 1, np.ceil(ys.max())))
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); (ax, ay), (bx, by), (cx, cy) = zip(xs, ys)
        d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(d) < 1e-12: continue
        l1 = ((by - cy) * (gx - cx) + (cx - bx) * (gy - cy)) / d; l2 = ((cy - ay) * (gx - cx) + (ax - cx) * (gy - cy)) / d
        mk[y0:y1 + 1, x0:x1 + 1] |= (l1 >= -0.01) & (l2 >= -0.01) & (1 - l1 - l2 >= -0.01)
    return mk
cm_ = es_cam(col)
tri_cam, tri_tod = [], []
for p in caras:
    vs = list(p.vertices); uvs = np.array([uvl[li].uv[:] for li in p.loop_indices])
    for k in range(1, len(uvs) - 1):
        tri_tod.append(uvs[[0, k, k + 1]])
        if cm_[vs].all(): tri_cam.append(uvs[[0, k, k + 1]])
camiseta_m = rasteriza(tri_cam) | cubierto; cubre = rasteriza(tri_tod)
C = px[..., :3]; r_, g_, b_ = C[..., 0], C[..., 1], C[..., 2]
oro = (r_ > 1.4 * b_) & (g_ > 1.2 * b_)
# (la paleta del camuflaje: los tres azules más repetidos de la camiseta, por k-medias)
mu = C[camiseta_m & ~oro]; rng = np.random.default_rng(0); mu = mu[rng.choice(len(mu), min(200000, len(mu)), replace=False)]
lm = mu @ np.array([0.2126, 0.7152, 0.0722]); cen = np.array([mu[lm <= np.percentile(lm, q)].mean(0) if q < 100 else mu.mean(0) for q in (20, 50, 90)])
for _ in range(15):
    lab_ = np.argmin(((mu[:, None, :] - cen[None]) ** 2).sum(-1), 1); cen = np.array([mu[lab_ == k].mean(0) if (lab_ == k).any() else cen[k] for k in range(3)])
dpal = np.sqrt(((C[..., None, :] - cen[None, None]) ** 2).sum(-1)).min(-1) if False else None
dpal = np.full((H, W), 9.0)
for k in range(3): dpal = np.minimum(dpal, np.linalg.norm(C - cen[k], axis=-1))
dd_ = np.linalg.norm(mu[:, None, :] - cen[None], axis=-1).min(1); umbral = max(0.06, float(np.percentile(dd_, 99.5)) * 1.3)
print('paleta del camuflaje', np.round(cen, 3).tolist(), 'umbral', round(umbral, 3))
malo = camiseta_m & ~oro & (dpal > umbral)
verdoso = malo & (g_ >= 0.9 * b_); claro = malo & (r_ + g_ + b_ > cen.sum(1).max() * 1.3); pielm = malo & (np.linalg.norm(C - carne, axis=-1) < np.linalg.norm(C - cam, axis=-1))
malo = ndimage.binary_dilation(malo, iterations=1) & camiseta_m & ~oro
sano = camiseta_m & ~malo
if malo.any():
    _, (iy, ix) = ndimage.distance_transform_edt(~sano, return_indices=True)
    yy, xx = np.where(malo); px[yy, xx, :3] = px[iy[yy, xx], ix[yy, xx], :3]
print(f'limpieza: {int(malo.sum())} píxeles (verdosos {int((camiseta_m & verdoso).sum())}, claros {int((camiseta_m & claro).sum())}, piel {int((camiseta_m & pielm).sum())})')
dist, (iy, ix) = ndimage.distance_transform_edt(~cubre, return_indices=True)
marg = (~cubre) & (dist <= 8); yy, xx = np.where(marg); px[yy, xx, :3] = px[iy[yy, xx], ix[yy, xx], :3]
print(f'margen en las costuras: {int(marg.sum())} píxeles')
ref.pixels.foreach_set(px.ravel()); ref.update(); ref.pack()
print('píxeles pintados', n)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True, export_extras=True, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
