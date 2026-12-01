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
import os; EXTRA = float(os.environ.get('EXTRA', '0.05'))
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
pintar = np.zeros(nv, bool); tonos = {}; BRAZO = {}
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
    zona = tiene & (t > -0.06) & (t < th_f - 0.005 + EXTRA * k_in) & (rn < R) & ~es_cam(col)
    pintar |= zona; BRAZO[s] = (A, u, R, th_f, sg)
    print(f'{s}: dobladillo por fuera {th_f * 100:.0f} cm, por dentro {"-" if th_d is None else f"{th_d * 100:.0f}"} cm del hombro; {zona.sum()} puntos de piel dentro de la manga')
# --- pintar en la imagen, píxel a píxel: la posición de cada píxel en el cuerpo (dentro de su triángulo) decide si queda
# dentro de la manga; así el dobladillo sale como una línea limpia y no con los dientes de los triángulos ---
cubierto = np.zeros((H, W), bool)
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
    zona = dentro_tri & (t > -0.06) & (t < th_f - 0.005 + EXTRA * k_in) & (rn < R)
    blk = px[y0:y1 + 1, x0:x1 + 1, :3]; piel_ = np.linalg.norm(blk - carne, axis=-1) < np.linalg.norm(blk - cam, axis=-1)
    m = zona & piel_; blk[m] = tono; px[y0:y1 + 1, x0:x1 + 1, :3] = blk; cubierto[y0:y1 + 1, x0:x1 + 1] |= m; return int(m.sum())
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
# (las costuras de la pintura: 3 píxeles de margen alrededor de lo pintado, solo donde había piel)
borde = cubierto.copy()
for _ in range(3):
    b2 = borde.copy(); b2[1:] |= borde[:-1]; b2[:-1] |= borde[1:]; b2[:, 1:] |= borde[:, :-1]; b2[:, :-1] |= borde[:, 1:]; borde = b2
nuevo_ = borde & ~cubierto
if nuevo_.any():
    ys_, xs_ = np.where(nuevo_); cc = px[ys_, xs_, :3]; es_p = np.linalg.norm(cc - carne, axis=-1) < np.linalg.norm(cc - cam, axis=-1)
    tono_m = np.mean(list(tonos.values()), axis=0); px[ys_[es_p], xs_[es_p], :3] = tono_m; n += int(es_p.sum())
ref.pixels.foreach_set(px.ravel()); ref.update(); ref.pack()
print('píxeles pintados', n)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True, export_extras=True, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
