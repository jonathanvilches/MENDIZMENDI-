# LA TELA DE DEBAJO DEL BRAZO, LIMPIA (1 dic 2026). En reposo el brazo tapa el costado y la axila, y la textura de Meshy ahí
# trae lo que pudo: la línea dorada que se ensancha y se dobla hacia arriba, restos dorados y grises, cuadros del relleno y
# el camuflaje estirado en rayas oscuras. Al levantar el brazo esa piel se estira y se ve todo. Aquí:
#   1. se mide cuánto se estira cada punto de la piel al subir cada brazo de lado y por delante (150° y 170°), con los pesos
#      definitivos y la mezcla de siempre (la del juego);
#   2. en la textura, donde la piel se estira (de 1,25 a 1,8 veces su superficie, con paso suave), lo dorado se borra al azul
#      de la camiseta y el color se cambia por el de alrededor muy difuminado: el tono de la camiseta en ese sitio, sin
#      rayas, ni cuadros, ni manchas. La línea dorada se apaga al entrar en el costado estirado, donde el brazo la tapa en
#      reposo.
# Uso: python tools/blender/textura-axila.py -- entrada.glb salida.glb [carpeta para ver la máscara]
import bpy, sys, os, math
import numpy as np
from mathutils import Vector, Quaternion, Matrix
a = sys.argv[sys.argv.index('--') + 1:]
ENT, SAL = a[0], a[1]; VER = a[2] if len(a) > 2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
ob = max((o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)), key=lambda o: len(o.data.vertices))
for m in ob.modifiers:
    if m.type == 'ARMATURE': m.use_deform_preserve_volume = False
me = ob.data; P = arm.pose.bones; pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.data.bones) else ''
# (el deltoides gira la mitad que el brazo: tools/blender/huesos-extra.py)
for _l in ('Left', 'Right'):
    _d = arm.pose.bones.get(pre + _l + 'Deltoid')
    if _d and not any(c.type == 'COPY_ROTATION' for c in _d.constraints):
        _c = _d.constraints.new('COPY_ROTATION'); _c.target = arm; _c.subtarget = pre + _l + 'Arm'; _c.target_space = 'LOCAL'; _c.owner_space = 'LOCAL'; _c.influence = 0.5
for pb in P: pb.rotation_mode = 'QUATERNION'
upd = lambda: bpy.context.view_layer.update()
def reposo():
    for pb in P: pb.rotation_quaternion = Quaternion(); pb.location = Vector(); pb.scale = Vector((1, 1, 1))
    upd()
def girar(pb, q):
    M = pb.matrix.copy(); h = M.to_translation(); pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ M; upd()
def dir_(pb): return (pb.tail - pb.head).normalized()
def coords():
    dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg); m = ev.to_mesh()
    co = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', co); ev.to_mesh_clear(); return co.reshape(-1, 3)
NV = len(me.vertices)
tri = np.array([t.vertices[:] for t in me.loop_triangles] if me.loop_triangles else [], dtype=np.int64)
if not len(tri): me.calc_loop_triangles(); tri = np.array([t.vertices[:] for t in me.loop_triangles], dtype=np.int64)
def area_v(co):
    # (la superficie de los triángulos de alrededor de cada punto)
    ar = 0.5 * np.linalg.norm(np.cross(co[tri[:, 1]] - co[tri[:, 0]], co[tri[:, 2]] - co[tri[:, 0]]), axis=1)
    out = np.zeros(NV); np.add.at(out, tri.ravel(), np.repeat(ar, 3)); return out
reposo(); A0 = area_v(coords()); est = np.ones(NV)
delante = Vector((0, -1, 0))
if (arm.matrix_world.to_3x3() @ delante).y > 0: delante = -delante
for lado in ('Right', 'Left'):
    fuera = Vector((arm.data.bones[pre + lado + 'Arm'].head_local.x, 0, 0)).normalized()
    for d1 in [fuera * math.sin(math.radians(e)) + Vector((0, 0, -math.cos(math.radians(e)))) for e in (150, 170)] + \
              [delante * math.sin(math.radians(e)) + Vector((0, 0, -math.cos(math.radians(e)))) + fuera * 0.12 for e in (150, 170)]:
        reposo(); ARM, SHO = P[pre + lado + 'Arm'], P[pre + lado + 'Shoulder']
        d0 = dir_(ARM); d1 = d1.normalized(); e_ = max(0.0, math.degrees(d0.angle(d1)) - 15.0) / 4.0
        if e_ > 0: girar(SHO, Quaternion(d0.cross(d1).normalized(), math.radians(e_)))
        girar(ARM, dir_(ARM).rotation_difference(d1))
        est = np.maximum(est, area_v(coords()) / np.maximum(A0, 1e-12))
reposo()
f_v = np.clip((est - 1.25) / 0.55, 0, 1); f_v = f_v * f_v * (3 - 2 * f_v)
print(f'piel que se estira al subir el brazo: {int((est > 1.25).sum())} puntos (más del doble: {int((est > 2).sum())})')
# la textura del cuerpo y la máscara, dibujada triángulo a triángulo con el valor de cada punto
mat = next(m for m in me.materials if m and m.name == 'cuerpo')
img = next(n.image for n in mat.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image)
W, H = img.size; px = np.empty(W * H * 4, dtype=np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)
rgb = px[:, :, :3].copy()
F = np.zeros((H, W), dtype=np.float32); ISLA = np.zeros((H, W), dtype=bool)
uvl = me.uv_layers.active.data; imat = {i for i, m in enumerate(me.materials) if m and m.name == 'cuerpo'}
for lt in me.loop_triangles:
    if lt.material_index not in imat: continue
    t = np.array([uvl[l].uv[:] for l in lt.loops]) * [W, H]; fv = f_v[list(lt.vertices)]
    x0, y0 = np.floor(t.min(0)).astype(int); x1, y1 = np.ceil(t.max(0)).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, W - 1), min(y1, H - 1)
    if x1 < x0 or y1 < y0: continue
    X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
    (ax, ay), (bx, by), (cx, cy) = t; den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
    if abs(den) < 1e-12: continue
    l1 = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / den; l2 = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / den; l3 = 1 - l1 - l2
    m_ = (l1 >= -0.02) & (l2 >= -0.02) & (l3 >= -0.02)
    v_ = l1 * fv[0] + l2 * fv[1] + l3 * fv[2]
    sub = F[y0:y1 + 1, x0:x1 + 1]; sub[m_] = np.maximum(sub[m_], v_[m_]); ISLA[y0:y1 + 1, x0:x1 + 1] |= m_
# (qué es cada punto: camiseta azul, piel, la línea dorada —dorado vivo— y lo demás —gris, oliva, dorado apagado—, que en
# la camiseta es un resto del horneado)
mx_ = rgb.max(axis=2); sat_ = (mx_ - rgb.min(axis=2)) / np.maximum(mx_, 1e-6)
azul = ISLA & (rgb[:, :, 2] > rgb[:, :, 0] + 0.12)
piel = ISLA & ~azul & (rgb[:, :, 0] - rgb[:, :, 1] > 0.12) & (rgb[:, :, 1] > rgb[:, :, 2] + 0.02) & (mx_ > 0.4) & (sat_ < 0.62)
# (piel de verdad, en manchas grandes: el borde suavizado de la línea dorada también tiene color de piel)
def erosiona(m, n):
    for _ in range(n): m = m & np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)
    return m
def dilata(m, n):
    for _ in range(n): m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    return m
piel = piel & dilata(erosiona(piel, 4), 6)
oro = ISLA & ~azul & ~piel & (rgb[:, :, 0] > rgb[:, :, 2] + 0.25) & (rgb[:, :, 1] > rgb[:, :, 2] + 0.12) & (sat_ > 0.5)
cerca = F > 0.02
for _ in range(40): cerca = cerca | np.roll(cerca, 1, 0) | np.roll(cerca, -1, 0) | np.roll(cerca, 1, 1) | np.roll(cerca, -1, 1)
resto = cerca & ISLA & ~azul & ~piel & ~oro          # (restos: a 1 cm de lo estirado, se cambian enteros)
# (el color de alrededor muy difuminado —la tela con la tela y la piel con la piel, si no en el borde de la manga se mezclan
# en un morado—: medias ponderadas con una campana de unos 3 cm, calculadas a un cuarto de tamaño; donde no hay de qué,
# con una de 12 cm, y si tampoco, el tono medio de la zona. Ni lo dorado ni lo estirado cuentan)
q_ = 4; h4 = H // q_
def campana(z, sig):
    ky = np.fft.fftfreq(h4)[:, None]; kx = np.fft.rfftfreq(h4)[None, :]
    G = np.exp(-2 * (np.pi * sig) ** 2 * (kx ** 2 + ky ** 2))
    if z.ndim == 2: return np.fft.irfft2(np.fft.rfft2(z) * G, s=(h4, h4))
    return np.stack([np.fft.irfft2(np.fft.rfft2(z[:, :, c]) * G, s=(h4, h4)) for c in range(z.shape[2])], axis=2)
def sube(z):
    yy = (np.arange(H) + 0.5) / q_ - 0.5; y0 = np.clip(np.floor(yy).astype(int), 0, h4 - 1); y1 = np.clip(y0 + 1, 0, h4 - 1); fy = np.clip(yy - y0, 0, 1)
    if z.ndim == 2: z = z[:, :, None]
    a_ = z[y0] * (1 - fy)[:, None, None] + z[y1] * fy[:, None, None]
    return a_[:, y0] * (1 - fy)[None, :, None] + a_[:, y1] * fy[None, :, None]
def relleno(clase, media):
    w = (clase & (F < 0.5) & ~oro & ~resto).astype(np.float32); c = rgb * w[:, :, None]
    w4 = w.reshape(h4, q_, h4, q_).mean(axis=(1, 3)); c4 = c.reshape(h4, q_, h4, q_, 3).mean(axis=(1, 3))
    out = np.zeros((h4, h4, 3)); peso = np.zeros((h4, h4))
    for sig in (48 / q_, 192 / q_):
        cw = campana(c4, sig); ws = campana(w4, sig); k = np.clip(ws / 0.15, 0, 1) * (1 - peso)
        out += cw / np.maximum(ws, 1e-6)[:, :, None] * k[:, :, None]; peso += k
    out += media[None, None, :] * (1 - peso)[:, :, None]
    return sube(out)
camisa = np.median(rgb[cerca & azul], axis=0) if (cerca & azul).sum() > 100 else np.array([0.03, 0.2, 0.5])
tono_piel = np.median(rgb[cerca & piel], axis=0) if (cerca & piel).sum() > 100 else np.array([0.8, 0.55, 0.45])
grande = np.where(piel[:, :, None], relleno(piel, tono_piel), relleno(ISLA & ~piel, camisa))
# (la mezcla: lo estirado, según cuánto se estira —la línea dorada se apaga así poco a poco—; los restos, enteros)
Fm = np.maximum(F, resto.astype(np.float32))[:, :, None]
rgb2 = rgb * (1 - Fm) + grande * Fm
oro = oro & cerca
px[:, :, :3] = rgb2; img.pixels.foreach_set(px.ravel()); img.update()
print(f'textura: {int((F > 0.02).sum())} puntos de la zona estirada difuminados; restos cambiados: {int(resto.sum())}; dorado que se apaga: {int(oro.sum())}')
if VER:
    os.makedirs(VER, exist_ok=True)
    for nombre, arr in (('antes', rgb), ('despues', rgb2), ('mascara', np.repeat(F[:, :, None], 3, axis=2))):
        im2 = bpy.data.images.new(nombre, W, H); im2.pixels.foreach_set(np.concatenate([arr, np.ones((H, W, 1), np.float32)], axis=2).astype(np.float32).ravel())
        im2.filepath_raw = os.path.join(VER, nombre + '.png'); im2.file_format = 'PNG'; im2.save()
img.pack()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=False, export_extras=True, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
