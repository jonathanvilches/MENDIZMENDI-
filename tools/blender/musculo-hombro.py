# EL MÚSCULO DEL HOMBRO (1 dic 2026; el autor: «es como si no hubieras hecho un hombro como tal... debe tener más músculo en
# el hombro»). El cuerpo base, ajustado a la figura de Meshy, tiene el hombro plano: el brazo sale del tronco como un tubo,
# sin el deltoides. Aquí se le da: la piel del hombro se empuja hacia fuera, por su normal, con la forma del músculo —una
# capa que envuelve lo alto del hombro y baja estrechándose hasta media altura del brazo; más gruesa por fuera, algo menos
# por delante y por detrás, y nada del lado de la axila—. El empuje se suaviza entre vecinos para que no quede ningún
# escalón, y las normales de lo movido se recalculan con la forma nueva.
# Uso: python tools/blender/musculo-hombro.py -- entrada.glb salida.glb   (GROSOR=0.011 m en lo más grueso: un poco más de músculo, sin pasarse)
import bpy, sys, os, math
import numpy as np
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
ENT, SAL = a[0], a[1]; GROSOR = float(os.environ.get('GROSOR', '0.011'))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
ob = max((o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)), key=lambda o: len(o.data.vertices))
me = ob.data; pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.data.bones) else ''
MW = ob.matrix_world; MWi = MW.inverted(); N3 = MW.to_3x3()
NV = len(me.vertices)
co = np.array([list(MW @ v.co) for v in me.vertices])
# (solo el cuerpo: la pieza de Meshy —cabeza y cuello de la camiseta— no se toca)
cuerpo_v = np.zeros(NV, dtype=bool)
for p in me.polygons:
    m_ = me.materials[p.material_index]
    if m_ and m_.name == 'cuerpo': cuerpo_v[list(p.vertices)] = True
# las normales suaves de la forma actual (por punto, sumando las caras de alrededor; los puntos repetidos en las costuras de
# la textura, juntos)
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
N0 = normales(co)
sm = lambda a_, b_, x: np.clip((x - a_) / (b_ - a_), 0, 1) ** 2 * (3 - 2 * np.clip((x - a_) / (b_ - a_), 0, 1))
d = np.zeros(NV)
for lado in ('Left', 'Right'):
    c = np.array(arm.matrix_world @ arm.data.bones[pre + lado + 'Arm'].head_local); e = np.array(arm.matrix_world @ arm.data.bones[pre + lado + 'ForeArm'].head_local)
    ax = (e - c) / np.linalg.norm(e - c); fuera = np.array([np.sign(c[0]), 0, 0])
    L = fuera - (fuera @ ax) * ax; L /= np.linalg.norm(L)
    q = co - c; t = q @ ax; rad = q - t[:, None] * ax; rn = np.linalg.norm(rad, axis=1)
    cosphi = (rad @ L) / np.maximum(rn, 1e-9)                    # 1 por fuera, 0 delante y detrás, -1 del lado de la axila
    # a lo largo del brazo: desde lo alto del hombro (7 cm por encima del centro) hasta la inserción, a 12 cm por debajo; lo
    # más grueso, de 1 a 4 cm por debajo del centro
    g_t = sm(-0.075, -0.01, t) * (1 - sm(0.04, 0.125, t))
    # alrededor: entero por fuera, algo menos delante y detrás, nada del lado de la axila
    g_p = np.clip(0.6 + 0.4 * cosphi, 0, 1) * sm(-0.25, 0.2, cosphi)   # (se acaba antes de llegar a la axila: al subir el brazo por delante, el músculo de ese lado se plegaba en una línea oscura)
    # y solo cerca del brazo: el pecho y la espalda, más allá de 9 cm del eje, no
    g_r = 1 - sm(0.075, 0.11, rn)
    d = np.maximum(d, GROSOR * g_t * g_p * g_r)
d[~cuerpo_v] = 0
# (suavizado del empuje entre vecinos: sin escalones; y los puntos repetidos de las costuras, con el mismo empuje)
ed = np.array([e_.vertices[:] for e_ in me.edges])
for _ in range(25):
    acc = np.zeros(NV); cnt = np.zeros(NV)
    np.add.at(acc, ed[:, 0], d[ed[:, 1]]); np.add.at(acc, ed[:, 1], d[ed[:, 0]]); np.add.at(cnt, ed[:, 0], 1); np.add.at(cnt, ed[:, 1], 1)
    d = np.where(cnt > 0, 0.5 * d + 0.5 * acc / np.maximum(cnt, 1), d); d[~cuerpo_v] = 0
nuevo = co + N0 * d[:, None]
for i in np.nonzero(d > 1e-6)[0]: me.vertices[i].co = MWi @ Vector(nuevo[i])
print(f'músculo del hombro: {int((d > 1e-4).sum())} puntos movidos, hasta {d.max() * 1000:.1f} mm')
# las normales guardadas: las de lo movido, recalculadas con la forma nueva; las demás, como estaban
N1 = normales(nuevo); Ni = np.array([list((N3.inverted() @ Vector(n)).normalized()) for n in N1])
try:
    viejas = np.zeros((NV, 3)); cn = me.corner_normals
    for l in me.loops: viejas[l.vertex_index] += cn[l.index].vector
    viejas /= np.maximum(np.linalg.norm(viejas, axis=1, keepdims=True), 1e-12)
    peso = np.clip(d / 0.002, 0, 1)[:, None]
    final = viejas * (1 - peso) + Ni * peso; final /= np.maximum(np.linalg.norm(final, axis=1, keepdims=True), 1e-12)
    me.normals_split_custom_set_from_vertices([tuple(x) for x in final])
except Exception as ex: print('normales: sin normales guardadas', ex)
me.update()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=False, export_extras=True, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
