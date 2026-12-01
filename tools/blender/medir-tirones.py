# Uso: blender -b --python tools/blender/medir-tirones.py -- movimientos.glb
# Por golpe: el mayor cambio de velocidad de un fotograma al siguiente en brazo, antebrazo y mano (en el mundo), y los
# frenazos (un fotograma casi quieto entre dos rápidos)
import bpy, sys, math
a = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=a[0])
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); P = arm.pose.bones; sc = bpy.context.scene; pre = 'mixamorig:'
ad = arm.animation_data
for t in ad.nla_tracks: t.mute = True
for ac in sorted(bpy.data.actions, key=lambda x: x.name):
    if not ac.name.startswith('Real_'): continue
    ad.action = ac; f0, f1 = [int(x) for x in ac.frame_range]; Q = []
    for f in range(f0, f1 + 1):
        sc.frame_set(f); Q.append({l + n: P[pre + l + n].matrix.to_quaternion() for l in ('Left', 'Right') for n in ('Arm', 'ForeArm', 'Hand')})
    peor = (0, ''); fren = 0; vmax = 0
    for n in Q[0]:
        V = [(lambda d: min(d, 360 - d))(math.degrees(Q[i][n].rotation_difference(Q[i - 1][n]).angle)) for i in range(1, len(Q))]
        vmax = max(vmax, max(V))
        for i in range(1, len(V)):
            if abs(V[i] - V[i - 1]) > peor[0]: peor = (abs(V[i] - V[i - 1]), f'{n} f{i + f0 + 1}')
        for i in range(1, len(V) - 1):
            if V[i] < 0.35 * min(V[i - 1], V[i + 1]) and min(V[i - 1], V[i + 1]) > 15: fren += 1
    print(f'{ac.name}: giro máx {vmax:.0f}°/fot · mayor tirón {peor[0]:.0f}° ({peor[1]}) · frenazos {fren}')
