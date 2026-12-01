# Los huesos de las manos en su sitio, con las proporciones de una mano de verdad (30 nov 2026; el autor: «es muy
# importante el movimiento de los dedos… haz un estudio de toda la morfología»). El esqueleto de Meshy con dedos traía
# los nudillos a 6 cm de la muñeca, en mitad de la palma (en una mano de 20 cm van a unos 10,5 cm), las tres falanges
# iguales, la cadena 3 cm antes de la punta, el índice empezando en mitad del dedo y el pulgar sin su base junto a la
# muñeca: los dedos se doblaban por la palma y como palos.
# Para cada dedo se toma su curva en la malla (de la muñeca, por sus huesos, hasta la punta de verdad: el punto de la mano
# más lejano siguiendo el dedo, cerca de su eje) y sobre ella, contando desde la punta:
#   - el largo del dedo (nudillo a punta): el corazón, 0,47 de la mano (muñeca a punta del corazón); índice 0,93 del
#     corazón, anular 0,95 y meñique 0,78;
#   - las falanges: proximal 48 %, media 30 %, distal 22 % (la última articulación del Mixamo, en la punta);
#   - el pulgar: de su base (carpo-metacarpiana) a la punta, 0,6 de la mano; metacarpo 45 %, proximal 30 %, distal 25 %.
# Solo se mueven las cabezas y colas de los huesos de los dedos (la mano y el resto, igual) y se guarda el GLB con los
# mismos pesos: después, tools/blender/piel-calor.py reparte la piel con los huesos nuevos.
# Uso: python tools/blender/dedos-anatomicos.py -- entrada.glb salida.glb
import bpy, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; ENT, SAL = a[0], a[1]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
me = next(o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers))
for o in [o for o in bpy.data.objects if o.type == 'MESH' and o != me and not o.modifiers]: bpy.data.objects.remove(o)   # (la esfera suelta del archivo de Meshy)
arm.data.pose_position = 'REST'; bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get(); mm = me.evaluated_get(dg).to_mesh(); W = [me.matrix_world @ v.co for v in mm.vertices]
pre = 'mixamorig:' if 'mixamorig:Hips' in arm.data.bones else ''
Mw = arm.matrix_world; Mi = Mw.inverted()
H = {b.name: Mw @ b.head_local for b in arm.data.bones}
RAT = {'Index': 0.93, 'Middle': 1.0, 'Ring': 0.95, 'Pinky': 0.78}
FAL = (0.48, 0.30, 0.22); FALP = (0.45, 0.30, 0.25)
def curva(pts):
    L = [0.0]
    for i in range(1, len(pts)): L.append(L[-1] + (pts[i] - pts[i - 1]).length)
    return L
def en(pts, L, s):   # el punto de la curva a la distancia s desde el principio
    s = max(0.0, min(L[-1], s))
    for i in range(1, len(pts)):
        if L[i] >= s: t = (s - L[i - 1]) / max(1e-9, L[i] - L[i - 1]); return pts[i - 1].lerp(pts[i], t)
    return pts[-1].copy()
nuevos = {}
for s in ('Left', 'Right'):
    mu = H[pre + s + 'Hand']; eje = (mu - H[pre + s + 'ForeArm']).normalized()
    vm = [v for v in W if (v - mu).dot(eje) > -0.01 and (v - mu).length < 0.26]
    puntas = {}
    for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
        ps = [H[pre + s + 'Hand' + f + str(k)] for k in (1, 2, 3, 4)]; d = (ps[3] - ps[1]).normalized()
        cerca = [v for v in vm if ((v - ps[3]) - (v - ps[3]).dot(d) * d).length < 0.013 and (v - ps[3]).dot(d) > -0.005]
        puntas[f] = max(cerca, key=lambda v: (v - ps[3]).dot(d)) if cerca else ps[3] + d * 0.02
    largoMano = (puntas['Middle'] - mu).length
    print(f'{s}: mano {largoMano*100:.1f} cm (muñeca a punta del corazón)')
    for f in ('Thumb', 'Middle', 'Index', 'Ring', 'Pinky'):
        ps = [H[pre + s + 'Hand' + f + str(k)] for k in (1, 2, 3, 4)]
        # (la curva: de la muñeca por los huesos de Meshy, que van por dentro del dedo, hasta la punta; sin volver atrás)
        pts = [mu] + ps + [puntas[f]]
        lim = [pts[0]]
        for p in pts[1:]:
            if (p - lim[-1]).length > 0.003: lim.append(p)
        L = curva(lim); tot = L[-1]
        if f == 'Thumb': Ld, fr = 0.6 * largoMano, FALP; Ld = min(Ld, tot - 0.015); s0 = tot - Ld
        elif f == 'Middle': Ld, fr = 0.47 * largoMano, FAL; s0 = tot - Ld; dMid = (en(lim, L, s0) - mu).length
        else:
            # (los nudillos en arco: a la distancia de la muñeca del corazón por esta proporción; el índice 0,98, el anular
            # 0,97 y el meñique 0,9; el largo del dedo sale de ahí hasta su punta)
            obj = dMid * {'Index': 0.98, 'Ring': 0.97, 'Pinky': 0.9}[f]; lo_, hi_ = 0.0, tot - 0.02
            for _ in range(40):
                m_ = (lo_ + hi_) / 2
                if (en(lim, L, m_) - mu).length < obj: lo_ = m_
                else: hi_ = m_
            s0 = (lo_ + hi_) / 2; Ld = tot - s0; fr = FAL
            # (la punta del índice o del anular se puede confundir con la del corazón, que va pegado: ningún dedo pasa de su
            # largo de verdad respecto al corazón; si pasa, la punta se queda antes en su curva)
            tope = (0.47 * largoMano) * {'Index': 0.96, 'Ring': 0.98, 'Pinky': 0.84}[f]
            if Ld > tope: tot = s0 + tope; Ld = tope
        print(f'    (largo relativo al corazón: {Ld / (0.47 * largoMano):.2f})') if f != 'Thumb' else None
        j = [en(lim, L, s0), en(lim, L, s0 + Ld * fr[0]), en(lim, L, s0 + Ld * (fr[0] + fr[1])), en(lim, L, tot - 0.003)]
        nuevos[(s, f)] = j
        print(f'  {f:6s} curva {tot*100:.1f} cm; dedo {Ld*100:.1f} cm; nudillo a {s0*100:.1f} cm de la muñeca; falanges {" ".join(f"{(j[k+1]-j[k]).length*100:.1f}" for k in range(3))} cm')
# en el modo de edición, las cabezas y colas nuevas (las articulaciones en el espacio del esqueleto)
bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = arm; arm.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); eb = arm.data.edit_bones
for (s, f), j in nuevos.items():
    for k in range(4):
        b = eb[pre + s + 'Hand' + f + str(k + 1)]; r0 = b.roll
        b.use_connect = False
        b.head = Mi @ j[k]
        b.tail = Mi @ (j[k + 1] if k < 3 else j[3] + (j[3] - j[2]).normalized() * 0.008)
        b.roll = r0
    for k in range(1, 4): eb[pre + s + 'Hand' + f + str(k + 1)].use_connect = True
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', export_animations=False, export_skins=True, export_yup=True)
print('guardado', SAL)
