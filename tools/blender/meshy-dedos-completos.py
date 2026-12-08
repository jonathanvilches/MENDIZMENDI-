# LOS CINCO DEDOS EN EL ESQUELETO DE MESHY (8 dic 2026). El esqueleto que pone Meshy con «include_fingers» a un pelotari con
# tacos solo encuentra tres dedos por mano (pulgar, corazón y meñique): con el esparadrapo, los dedos parecen una sola pieza.
# Para el cuerpo base (tools/blender/ajustar-cuerpo.py) hacen falta los cinco, con cuatro articulaciones cada uno, y los
# nombres de Mixamo. Aquí:
#   - los huesos con los nombres de Mixamo (mixamorig:Hips…; la espalda de Meshy, Spine02 > Spine01 > Spine, es Spine >
#     Spine1 > Spine2; neck, Neck; head_end, HeadTop_End; la punta del corazón, <lado>Hand_End, es <lado>HandMiddle4);
#   - el anular, a medio camino entre el corazón y el meñique, articulación por articulación; y el índice, al otro lado del
#     corazón, a la misma distancia que el anular (el corazón menos lo que se separa el anular);
#   - los pesos de la piel no se tocan (el anular y el índice nuevos no mueven piel aquí: el cuerpo base trae los suyos).
# Si Meshy no encuentra ni un dedo (los tacos de la lámina v12), los cinco se sacan de la forma de la mano (más abajo): solo
# marcan cómo está girada; con MANO_BASE=1, ajustar-cuerpo.py pone la mano anatómica del cuerpo base en esa postura.
# Después: tools/blender/dedos-anatomicos.py (los nudillos y las falanges a su medida de verdad), o con MANO_BASE, nada.
# Uso: python tools/blender/meshy-dedos-completos.py -- meshy-con-dedos.glb salida.glb
import bpy, sys
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; ENT, SAL = a[0], a[1]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
P = 'mixamorig:'
FIJO = {'Hips': 'Hips', 'Spine02': 'Spine', 'Spine01': 'Spine1', 'Spine': 'Spine2', 'neck': 'Neck', 'Head': 'Head', 'head_end': 'HeadTop_End', 'headfront': 'HeadFront'}
for s in ('Left', 'Right'):
    for p in ('Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase'): FIJO[s + p] = s + p
    FIJO[s + 'Hand_End'] = s + 'HandMiddle4'
    for f in ('Thumb', 'Middle', 'Pinky', 'Index', 'Ring'):
        for k in (1, 2, 3, 4): FIJO[s + 'Hand' + f + str(k)] = s + 'Hand' + f + str(k)
# (primero a un nombre provisional: Spine02 > Spine y Spine > Spine2 se pisarían)
for b in arm.data.bones:
    n = b.name[len(P):] if b.name.startswith(P) else b.name
    if n in FIJO: b.name = '__' + FIJO[n]
for b in arm.data.bones:
    if b.name.startswith('__'): b.name = P + b.name[2:]
bpy.context.view_layer.objects.active = arm; arm.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); eb = arm.data.edit_bones
for s in ('Left', 'Right'):
    mano = eb.get(P + s + 'Hand')
    M = [eb.get(P + s + 'HandMiddle' + str(k)) for k in (1, 2, 3, 4)]
    K = [eb.get(P + s + 'HandPinky' + str(k)) for k in (1, 2, 3, 4)]
    if not mano or None in M or None in K: print(s, 'sin corazón o meñique: no se añaden'); continue
    for f, frac in (('Ring', 0.5), ('Index', -0.5)):
        if eb.get(P + s + 'Hand' + f + '1'): continue
        padre = mano
        for k in range(4):
            h = M[k].head.lerp(K[k].head, frac); t = M[k].tail.lerp(K[k].tail, frac)
            b = eb.new(P + s + 'Hand' + f + str(k + 1)); b.head = h; b.tail = t; b.roll = M[k].roll; b.parent = padre
            b.use_connect = k > 0; b.use_deform = True; padre = b
        print(s, f, 'añadido')
# (MANOS SIN NINGÚN DEDO. Con los tacos de la lámina v12, Meshy no encontró ni un dedo: su mano es un solo hueso de la muñeca
# a la punta. Los cinco dedos se sacan de la forma de la propia mano: la palma es lo más plano de la mano —su normal, la
# dirección en que la mano es más delgada, hacia delante, que es adonde miran las palmas en la lámina—; el eje, la dirección
# en que la mano es más larga; y el lado del índice, el que toca según la mano sea izquierda o derecha (con la palma delante
# y los dedos abajo, el pulgar queda hacia fuera). Los nudillos van a lo ancho de la mano a su altura. Solo marcan cómo está
# girada la mano: con MANO_BASE, ajustar-cuerpo pone la mano anatómica del cuerpo base, con los cinco dedos separados y sus
# huesos, en esa postura)
ob = next((o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)), None)
fr = eb.get(P + 'HeadFront'); cb = eb.get(P + 'Head')
delante = (fr.head - cb.head) if fr and cb else Vector((0, -1, 0)); delante.z = 0; delante.normalize()
for s in ('Left', 'Right'):
    mano = eb.get(P + s + 'Hand'); ante = eb.get(P + s + 'ForeArm')
    if ob is None or not mano or not ante or eb.get(P + s + 'HandMiddle1') or eb.get(P + s + 'HandIndex1'): continue
    import numpy as np
    def bajo(b):
        out = [b]
        for c in b.children: out += bajo(c)
        return out
    grupos = {x.name for x in bajo(mano)} | {c.name for c in ante.children if c is not mano for c in bajo(c)}
    grupos |= {x[len(P):] for x in grupos if x.startswith(P)}   # (los grupos de la piel pueden seguir con el nombre de Meshy)
    ig = {g.index for g in ob.vertex_groups if g.name in grupos}
    h = arm.matrix_world @ mano.head; dF = (arm.matrix_world.to_3x3() @ (ante.tail - ante.head)).normalized()
    V = []
    for v in ob.data.vertices:
        w = sum(g.weight for g in v.groups if g.group in ig)
        p = ob.matrix_world @ v.co
        if w > 0.5 and (p - h).dot(dF) > 0.01: V.append(list(p))
    V = np.array(V); c = V.mean(0); _, _, Wt = np.linalg.svd(V - c, full_matrices=False)
    n = Vector(Wt[2]); n = n if n.dot(delante) > 0 else -n
    e1 = Vector(Wt[0]); e1 = (e1 - n * e1.dot(n)).normalized(); e1 = e1 if (Vector(c) - h).dot(e1) > 0 else -e1
    lat = n.cross(e1) if s == 'Left' else e1.cross(n)
    rel = V - np.array(h); a_ = rel @ np.array(e1); l_ = rel @ np.array(lat); L = a_.max()
    zona = (a_ > 0.42 * L) & (a_ < 0.58 * L); lo, hi = np.percentile(l_[zona], 3), np.percentile(l_[zona], 97); Wd = hi - lo
    print(f'{s}: mano sin dedos; {len(V)} puntos, largo {L * 100:.1f} cm, ancho en los nudillos {Wd * 100:.1f} cm, '
          f'palma hacia {tuple(round(x, 2) for x in n)}, dedos hacia {tuple(round(x, 2) for x in e1)}, índice hacia {tuple(round(x, 2) for x in lat)}')
    inv = arm.matrix_world.inverted()
    # (cada dedo: nudillo a lo ancho y tres falanges; largos en proporción del largo de la mano)
    DED = {'Index': (0.80, 0.53, (0.22, 0.13, 0.10)), 'Middle': (0.60, 0.55, (0.24, 0.15, 0.11)),
           'Ring': (0.40, 0.53, (0.22, 0.14, 0.10)), 'Pinky': (0.20, 0.49, (0.17, 0.11, 0.09))}
    for f, (u, k0, ls) in DED.items():
        pts = [h + e1 * (k0 * L) + lat * (lo + u * Wd)]
        for x in ls: pts.append(pts[-1] + e1 * (x * L))
        padre = mano
        for k in range(4):
            b = eb.new(P + s + 'Hand' + f + str(k + 1)); b.head = inv @ pts[k]
            b.tail = inv @ (pts[k + 1] if k < 3 else pts[k] + e1 * 0.01); b.parent = padre; b.use_connect = 0 < k
            b.align_roll(inv.to_3x3() @ n); b.use_deform = k < 3; padre = b
    # (el pulgar: sale de la base de la palma, del lado del índice, y va hacia fuera y hacia la punta)
    dP = (e1 * 0.75 + lat * 0.66).normalized(); pts = [h + e1 * (0.10 * L) + lat * (hi - 0.30 * Wd) - n * 0.01]
    for x in (0.17, 0.15, 0.12): pts.append(pts[-1] + dP * (x * L))
    padre = mano
    for k in range(4):
        b = eb.new(P + s + 'HandThumb' + str(k + 1)); b.head = inv @ pts[k]
        b.tail = inv @ (pts[k + 1] if k < 3 else pts[k] + dP * 0.01); b.parent = padre; b.use_connect = 0 < k
        b.align_roll(inv.to_3x3() @ n); b.use_deform = k < 3; padre = b
    # (la mano, de la muñeca al nudillo del corazón)
    mano.tail = inv @ (h + e1 * (0.55 * L)); mano.align_roll(inv.to_3x3() @ n)
    print(s, 'cinco dedos sacados de la forma de la mano')
bpy.ops.object.mode_set(mode='OBJECT')
print('huesos:', len(arm.data.bones), ' '.join(sorted(b.name[len(P):] for b in arm.data.bones if b.name.startswith(P)))[:600])
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', export_animations=False, export_skins=True, export_yup=True)
print('guardado', SAL)
