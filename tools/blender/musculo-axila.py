# EL MÚSCULO DEL HOMBRO A LA AXILA (1 dic 2026). El autor: «falta musculatura que va del hombro a la axila». Con el brazo
# levantado, el pectoral (por delante) y el dorsal con el redondo mayor (por detrás) forman los dos pliegues de la axila, dos
# cordones gruesos del pecho y de la espalda al brazo; en el pelotari esa zona quedaba plana. Aquí, una forma de corrección
# por lado («axila_musculo_L» / «_R»): un relieve a lo largo de cada pliegue, de hasta 1,4 cm (delante) y 1,1 cm (detrás),
# hacia fuera de la piel. El juego la sube según se levanta el brazo (nada por debajo de 50°, entera a 140°): de reposo no
# cambia nada.
# Uso: python tools/blender/musculo-axila.py -- entrada.glb salida.glb
import bpy, sys
import numpy as np
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; ENT, SAL = a[0], a[1]
import os; DELTOIDES = float(os.environ.get('DELTOIDES', '0.015'))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); AW = arm.matrix_world
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.data.bones) else ''
ob = max((o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)), key=lambda o: len(o.data.vertices))
me = ob.data; MW = ob.matrix_world; iMW = MW.inverted().to_3x3()
P = np.array([list(MW @ v.co) for v in me.vertices]); N = np.array([list((MW.to_3x3() @ v.normal).normalized()) for v in me.vertices])
if not me.shape_keys: ob.shape_key_add(name='Basis', from_mix=False)
E_ = np.array([e.vertices[:] for e in me.edges]); deg_ = np.bincount(E_.ravel(), minlength=len(P))
def seg_dist(X, p0, p1):
    d = p1 - p0; t = np.clip(((X - p0) @ d) / (d @ d), 0, 1); return np.linalg.norm(X - (p0 + np.outer(t, d)), axis=1), t
for L, s in (('Left', 1), ('Right', -1)):
    gh = np.array(AW @ arm.data.bones[pre + L + 'Arm'].head_local); el = np.array(AW @ arm.data.bones[pre + L + 'ForeArm'].head_local)
    u = (el - gh) / np.linalg.norm(el - gh)
    fuera = np.array([s, 0.0, 0.0]); delante = np.array([0.0, -1.0, 0.0])
    # (los pliegues, en reposo —brazo colgando—: del pecho o de la espalda, junto a la axila, a su inserción en el húmero)
    pec0 = gh - fuera * 0.065 + delante * 0.055 - np.array([0, 0, 0.075]); pec1 = gh + u * 0.075 + delante * 0.03
    dor0 = gh - fuera * 0.055 - delante * 0.065 - np.array([0, 0, 0.10]); dor1 = gh + u * 0.065 - delante * 0.03
    dsp = np.zeros_like(P)
    for p0, p1, A, sig in ((pec0, pec1, 0.014, 0.024), (dor0, dor1, 0.011, 0.024)):
        d, t = seg_dist(P, p0, p1); w = A * np.exp(-(d / sig) ** 2) * np.sin(np.pi * np.clip(t, 0, 1)) ** 0.6
        w[np.linalg.norm(P - (p0 + p1) / 2, axis=1) > 0.16] = 0
        dsp += N * w[:, None]
    # (suavizado sobre la propia piel, ocho veces: un cordón continuo, sin bultos sueltos)
    mag = np.linalg.norm(dsp, axis=1)
    for _ in range(8):
        S_ = np.zeros(len(mag)); np.add.at(S_, E_[:, 0], mag[E_[:, 1]]); np.add.at(S_, E_[:, 1], mag[E_[:, 0]]); mag = 0.5 * mag + 0.5 * S_ / np.maximum(deg_, 1)
    dsp = N * (mag * 0.75)[:, None]
    sk = ob.shape_key_add(name=f'axila_musculo_{L[0]}', from_mix=False)
    for i in np.where(np.linalg.norm(dsp, axis=1) > 1e-5)[0]:
        sk.data[i].co = me.vertices[i].co + iMW @ Vector(dsp[i].tolist())
    print(f'{L}: relieve de la axila en {int((np.linalg.norm(dsp, axis=1) > 1e-4).sum())} puntos, hasta {np.linalg.norm(dsp, axis=1).max() * 100:.1f} cm')
    # EL DELTOIDES CONTRAÍDO: al levantar el brazo el deltoides se recoge y se redondea; un abultamiento por fuera, por
    # delante y por detrás de la bola (de 3 a 11 cm de ella, por encima de la axila), hasta 1,1 cm en lo más grueso
    d_ = P - gh; r_ = np.linalg.norm(d_, axis=1); lat = (d_ @ fuera) / (r_ + 1e-9)
    t_ = d_ @ u; perfil = np.exp(-((r_ - 0.07) / 0.03) ** 2) * np.clip((lat + 0.2) / 0.6, 0, 1) * np.clip((t_ + 0.02) / 0.04, 0, 1) * np.clip((0.12 - t_) / 0.04, 0, 1)
    # (fijo: el bloque del hombro es así en todo el movimiento; suavizado sobre la piel para que la forma sea redonda)
    for _ in range(6):
        S_ = np.zeros(len(perfil)); np.add.at(S_, E_[:, 0], perfil[E_[:, 1]]); np.add.at(S_, E_[:, 1], perfil[E_[:, 0]]); perfil = 0.5 * perfil + 0.5 * S_ / np.maximum(deg_, 1)
    perfil /= max(perfil.max(), 1e-9)
    dsp = N * (DELTOIDES * perfil)[:, None]
    for kb in me.shape_keys.key_blocks:
        for i in np.where(np.linalg.norm(dsp, axis=1) > 1e-5)[0]: kb.data[i].co = kb.data[i].co + iMW @ Vector(dsp[i].tolist())
    for i in np.where(np.linalg.norm(dsp, axis=1) > 1e-5)[0]: me.vertices[i].co = me.vertices[i].co + iMW @ Vector(dsp[i].tolist())
    print(f'{L}: deltoides más grueso (fijo) en {int((np.linalg.norm(dsp, axis=1) > 1e-4).sum())} puntos, hasta {np.linalg.norm(dsp, axis=1).max() * 100:.1f} cm')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True, export_extras=True, export_morph=True, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
