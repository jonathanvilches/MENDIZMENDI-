# FORMAS DE CORRECCIÓN DEL HOMBRO (1 dic 2026). Con piel suave, al llevar el brazo a sus posturas extremas la mezcla de los
# huesos pliega la tela de la axila y aplasta el hombro (en una persona la piel y la camiseta se estiran). Los juegos de
# deporte lo resuelven con formas de corrección: para cada postura extrema se guarda cómo debe quedar la piel, y el juego
# la aplica en la medida en que el brazo se acerca a esa postura.
# Aquí, para cada brazo y cada postura clave (arriba de lado a 90° y 150°, arriba por delante a 90° y 160°, atrás a 45° y
# cruzado por delante), con el omóplato acompañando y los huesos de giro:
#   1. la piel tal como la deja el esqueleto (cuaterniones duales, como en el juego);
#   2. la misma piel alisada por Blender con «Corrective Smooth» (alisado que conserva el detalle de reposo) solo en la
#      zona del hombro y la axila, con un paso suave hacia fuera: sin pliegues ni hundidos;
#   3. la diferencia, llevada al reposo con el giro de los huesos de cada punto, como forma de corrección («ShapeKey»).
# Sale el GLB con las formas («corr_R_ab150»...), que el juego mezcla según la dirección del brazo (actors/glbChar.js).
# Uso: python tools/blender/correcciones-hombro.py -- entrada.glb salida.glb
import bpy, sys, os, math
import numpy as np
from mathutils import Vector, Quaternion, Matrix
a = sys.argv[sys.argv.index('--') + 1:]
ENT, SAL = a[0], a[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ENT, merge_vertices=True)   # (los puntos repetidos en las costuras de la textura, unidos: el alisado los separaba y las formas abrían grietas)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
me_ob = next(o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers))
amod = next(m for m in me_ob.modifiers if m.type == 'ARMATURE'); amod.use_deform_preserve_volume = True
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.pose.bones) else ''
P_ = arm.pose.bones
for pb in P_: pb.rotation_mode = 'QUATERNION'
upd = lambda: bpy.context.view_layer.update()
arriba = Vector((0, 0, 1)); delante = Vector((0, -1, 0))
if (arm.matrix_world.to_3x3() @ delante).y > 0: delante = -delante
def reposo():
    for pb in P_: pb.rotation_quaternion = Quaternion(); pb.location = Vector(); pb.scale = Vector((1, 1, 1))
    upd()
def girar(pb, q):
    M = pb.matrix.copy(); h = M.to_translation()
    pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ M; upd()
def dir_(pb): return (pb.tail - pb.head).normalized()
def pose(lado, d1, codo=0.0):
    ARM, FORE, SHO = P_[pre + lado + 'Arm'], P_[pre + lado + 'ForeArm'], P_[pre + lado + 'Shoulder']
    # (el omóplato acompaña al brazo hacia donde vaya: un cuarto del giro que pasa de 15°, como en tools/blender/hombro-prueba.py)
    d1 = d1.normalized(); d0 = dir_(ARM); esc = max(0.0, math.degrees(d0.angle(d1)) - 15.0) / 4.0
    eje = d0.cross(d1)
    if eje.length > 1e-6 and esc > 0: girar(SHO, Quaternion(eje.normalized(), math.radians(esc)))
    girar(ARM, dir_(ARM).rotation_difference(d1))
    if codo:
        dA = dir_(ARM); ref = delante if abs(dA.dot(delante)) < 0.9 else arriba; n = dA.cross(ref).normalized()
        girar(FORE, Quaternion(n, math.radians(codo)))
def fuera_de(lado):
    A0 = arm.data.bones[pre + lado + 'Arm'].head_local; return Vector((A0.x, 0, 0)).normalized()
def ab(lado, e): f = fuera_de(lado); r = math.radians(e); return f * math.sin(r) + Vector((0, 0, -math.cos(r)))
def fl(lado, g): f = fuera_de(lado); r = math.radians(g); return delante * math.sin(r) + Vector((0, 0, -math.cos(r))) + f * 0.12
def hz(lado, h): f = fuera_de(lado); r = math.radians(h); return f * math.cos(r) + delante * math.sin(r)
CLAVES = [('ab90', lambda l: ab(l, 90)), ('ab150', lambda l: ab(l, 150)), ('fl90', lambda l: fl(l, 90)), ('fl160', lambda l: fl(l, 160)),
          ('ext45', lambda l: fl(l, -45)), ('cruz', lambda l: hz(l, 100))]
me = me_ob.data; NV = len(me.vertices); MW = me_ob.matrix_world; MWi = MW.inverted()
REST = np.array([list(v.co) for v in me.vertices])
if not me.shape_keys: me_ob.shape_key_add(name='Basis', from_mix=False)
gnom = {g.index: g.name for g in me_ob.vertex_groups}
W = [[(gnom[g.group], g.weight) for g in v.groups if g.weight > 1e-4 and gnom[g.group] in arm.data.bones] for v in me.vertices]
def deformada():
    dg = bpy.context.evaluated_depsgraph_get(); ev = me_ob.evaluated_get(dg); m = ev.to_mesh()
    out = np.array([list(MW @ v.co) for v in m.vertices]); ev.to_mesh_clear(); return out
# (la cabeza y el cuello de la camiseta son la pieza de Meshy —otra pintura—: no se alisan, que su malla es irregular y se
# arrugaba; el alisado se apaga a 4 cm de ella)
from mathutils import kdtree as _kd
pieza_v = {i for poly in me.polygons if me.materials[poly.material_index] and me.materials[poly.material_index].name != 'cuerpo' for i in poly.vertices}
KDP = _kd.KDTree(max(1, len(pieza_v)))
for i in pieza_v: KDP.insert(MW @ me.vertices[i].co, i)
KDP.balance()
def lejos_pieza(P):
    if not pieza_v: return 1.0
    _, _, d = KDP.find(P); return min(1.0, d / 0.04)
print('puntos de la pieza de Meshy, fuera del alisado:', len(pieza_v))
for lado in ('Right', 'Left'):
    A = arm.matrix_world @ arm.data.bones[pre + lado + 'Arm'].head_local
    # (la zona: a menos de 22 cm del hombro, con un paso suave entre 14 y 22 cm; la mano y la cabeza, fuera)
    zona = me_ob.vertex_groups.get('corr_' + lado) or me_ob.vertex_groups.new(name='corr_' + lado)
    for i, v in enumerate(me.vertices):
        d = (MW @ v.co - A).length; k = 1.0 if d < 0.16 else max(0.0, 1 - (d - 0.16) / 0.09)
        if k > 0: k *= lejos_pieza(MW @ v.co)
        if k > 0: zona.add([i], k, 'REPLACE')
    for nombre, f in CLAVES:
        reposo(); pose(lado, f(lado), codo=25 if nombre == 'cruz' else 0)
        Pd = deformada()
        cs = me_ob.modifiers.new('alisar', 'CORRECTIVE_SMOOTH'); cs.vertex_group = zona.name; cs.factor = 1.0; cs.iterations = 40
        cs.smooth_type = 'LENGTH_WEIGHTED'; cs.rest_source = 'ORCO'; cs.use_only_smooth = False; cs.use_pin_boundary = False
        Pc = deformada(); me_ob.modifiers.remove(cs)
        D = Pc - Pd
        # (al reposo: con el giro de los huesos de cada punto, mezclado con sus pesos)
        mats = {pb.name: (arm.matrix_world @ pb.matrix @ pb.bone.matrix_local.inverted() @ arm.matrix_world.inverted()).to_3x3() for pb in P_}
        sk = me_ob.shape_key_add(name=f'corr_{lado[0]}_{nombre}', from_mix=False); n = 0; mx = 0.0
        for i in range(NV):
            if np.abs(D[i]).max() < 1e-6: continue
            M3 = Matrix(((0, 0, 0), (0, 0, 0), (0, 0, 0))); tot = 0.0
            for bn, w in W[i]: M3 = M3 + mats[bn] * w; tot += w
            if tot <= 0: continue
            M3 = M3 * (1.0 / tot)
            try: dr = M3.inverted() @ Vector(D[i])
            except ValueError: continue
            dl = MWi.to_3x3() @ dr
            sk.data[i].co = Vector(REST[i]) + dl; n += 1; mx = max(mx, dl.length)
        print(f'{sk.name}: {n} puntos, corrección máxima {mx * 1000:.1f} mm')
    reposo()
reposo()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=False, export_morph=True, export_morph_normal=False, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
