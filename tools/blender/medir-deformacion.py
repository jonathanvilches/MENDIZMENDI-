# CUÁNTO SE DEFORMA LA PIEL EN CADA MOVIMIENTO (1 dic 2026). El autor: «no es necesario que se deforme tanto el cuerpo».
# Para cada movimiento (las acciones del GLB, o las que se pidan), en cada fotograma, con la piel como en el juego
# (cuaterniones duales: «Preserve Volume»), se compara cada arista de la malla con su largo en reposo: cuánto se estira o se
# encoge. Por zonas (cuello, hombro y axila de cada lado, cintura, codo, cadera y rodilla: los puntos que no van enteros con
# un solo hueso, alrededor de esa articulación) da el peor fotograma: el porcentaje de aristas que cambian más de un 20 % y
# el cambio del 1 % peor. Sirve para comparar un movimiento nuevo con los que ya tiene el juego.
# Uso: python tools/blender/medir-deformacion.py -- personaje.glb [acción1,acción2,...]
import bpy, sys, re
import numpy as np
a = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=a[0])
QUE = a[1].split(',') if len(a) > 1 else None
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); sc = bpy.context.scene
ob = max((o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)), key=lambda o: len(o.data.vertices))
for m in ob.modifiers:
    if m.type == 'ARMATURE': m.use_deform_preserve_volume = True
me = ob.data; NV = len(me.vertices)
E = np.array([e.vertices[:] for e in me.edges])
# zona de cada punto: la articulación entre sus dos huesos de más peso, si el segundo pesa algo (franja de mezcla)
nombres = {g.index: g.name.split(':')[-1] for g in ob.vertex_groups}
def parte(n):
    for p, z in ((r'Neck|Head', 'cuello'), (r'Spine2|Spine1|Spine$', 'tronco'), (r'Hips', 'pelvis'), (r'(Left|Right)Shoulder', r'\1tronco'),
                 (r'(Left|Right)Arm', r'\1brazo'), (r'(Left|Right)ForeArm', r'\1antebrazo'), (r'(Left|Right)Hand', r'\1mano'),
                 (r'(Left|Right)UpLeg', r'\1muslo'), (r'(Left|Right)Leg', r'\1pierna'), (r'(Left|Right)(Foot|ToeBase)', r'\1pie')):
        if re.match(p, n): return re.sub(p, z, n) if '\\1' in z else z
    return n
ZONA = {('brazo', 'tronco'): 'hombro/axila', ('antebrazo', 'brazo'): 'codo', ('mano', 'antebrazo'): 'muñeca', ('cuello', 'tronco'): 'cuello',
        ('pelvis', 'tronco'): 'cintura', ('muslo', 'pelvis'): 'cadera', ('muslo', 'pierna'): 'rodilla', ('pie', 'pierna'): 'tobillo'}
zona = np.array(['-'] * NV, dtype=object)
for v in me.vertices:
    ws = sorted(((g.weight, parte(nombres[g.group])) for g in v.groups if g.weight > 0.01), reverse=True)
    if len(ws) < 2 or ws[1][0] < 0.05: continue
    p1, p2 = ws[0][1], ws[1][1]
    if p1 == p2: continue
    lado = 'izq ' if 'Left' in p1 + p2 else 'dcha ' if 'Right' in p1 + p2 else ''
    k = tuple(sorted((p1.replace('Left', '').replace('Right', ''), p2.replace('Left', '').replace('Right', ''))))
    z = ZONA.get(k) or ZONA.get(k[::-1])
    if z: zona[v.index] = (lado + z) if z not in ('cuello', 'cintura') else z
ez = np.where(zona[E[:, 0]] != '-', zona[E[:, 0]], zona[E[:, 1]])
def coords():
    dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg); m_ = ev.to_mesh()
    P = np.empty(len(m_.vertices) * 3); m_.vertices.foreach_get('co', P); ev.to_mesh_clear(); return P.reshape(-1, 3)
ad = arm.animation_data or arm.animation_data_create()
for t in ad.nla_tracks: t.mute = True
ad.action = None
for pb in arm.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
sc.frame_set(0); P0 = coords(); L0 = np.linalg.norm(P0[E[:, 0]] - P0[E[:, 1]], axis=1) + 1e-9
R_ = np.array([v.co[:] for v in me.vertices]); print('reposo de los huesos frente a la malla: %.4f (máx.)' % np.abs(P0 - R_).max())
# (las aristas diminutas —menos de un 0,5 % de la altura— no cuentan: su cambio relativo no dice nada)
alto = float(np.ptp(P0, axis=0).max())
ok = L0 > 0.005 * alto; E = E[ok]; L0 = L0[ok]; ez = ez[ok]
zonas = sorted(set(ez) - {'-'})
for ac in sorted(bpy.data.actions, key=lambda x: x.name):
    if QUE and ac.name not in QUE: continue
    if not QUE and not ac.name.startswith('Real_'): continue
    ad.action = ac; f0, f1 = [int(round(x)) for x in ac.frame_range]
    peor = {z: (0.0, 0.0, 0) for z in zonas}
    for f in range(f0, f1 + 1):
        sc.frame_set(f); P = coords(); L = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1); r = np.abs(L / L0 - 1)
        for z in zonas:
            rz = r[ez == z]; frac = float((rz > 0.2).mean() * 100); p99 = float(np.percentile(rz, 99) * 100)
            if frac + p99 / 10 > peor[z][0] + peor[z][1] / 10: peor[z] = (frac, p99, f)
    tot = sum(v[0] for v in peor.values())
    print(f'{ac.name:16s} total {tot:5.1f} | ' + ' · '.join(f'{z} {v[0]:.1f}% ({v[1]:.0f}%, f{v[2]})' for z, v in peor.items() if v[0] >= 0.5))
