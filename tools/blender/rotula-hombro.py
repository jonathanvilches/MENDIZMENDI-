# LA RÓTULA DEL HOMBRO (1 dic 2026). El autor: «imagina una esfera a la que está adherido el brazo y esa esfera va al torso»;
# «el hombro se aplasta». Medido en personas reales (el cuerpo 3D de Meta en el vídeo de abducción del autor): el grosor del
# deltoides por fuera de la cabeza del húmero es casi el mismo con el brazo a 40° que a 160° (±6 %): el casquete del hombro
# gira alrededor de la bola. En el pelotari, la piel del hombro mezcla en línea recta la posición que le da el tronco y la
# que le da el brazo; con el brazo muy girado, la media de dos puntos de una esfera cae dentro de ella (la cuerda del arco):
# el hombro pierde hasta un 20 % de grosor y en otras posturas se abulta.
# Aquí, sin cambiar cuánto sigue cada punto al brazo (el reparto que ya tenía), se cambia cómo: tres huesos de rótula en la
# cabeza del húmero, hijos de la clavícula, giran ¼, ½ y ¾ de lo que gira el brazo respecto a la clavícula (los mueve el
# juego en cada fotograma). Un punto que seguía al brazo una fracción f pasa a ir con la rótula de esa fracción (repartido
# entre las dos más cercanas): gira alrededor de la bola y no se acerca a ella; las mezclas que quedan son entre giros que se
# llevan un cuarto, que casi no acortan.
# Uso: python tools/blender/rotula-hombro.py -- entrada.glb salida.glb
import bpy, sys, re
import numpy as np
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; ENT, SAL = a[0], a[1]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); AW = arm.matrix_world
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.data.bones) else ''
FR = (0.25, 0.5, 0.75)
# --- los huesos de rótula: en la cabeza del húmero, orientados como el brazo, hijos de la clavícula ---
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT'); EB = arm.data.edit_bones
for L in ('Left', 'Right'):
    A = EB[pre + L + 'Arm']
    for k, f in enumerate(FR, 1):
        n = f'{pre}{L}Rotula{k}'
        b = EB.get(n) or EB.new(n); b.head = A.head.copy(); b.tail = A.head + (A.tail - A.head) * 0.3; b.roll = A.roll
        b.parent = EB[pre + L + 'Shoulder']; b.use_connect = False; b.use_deform = True
    for k in (1, 2, 3):
        n = f'{pre}{L}BrazoGiro{k}'
        b = EB.get(n) or EB.new(n); b.head = A.head.copy(); b.tail = A.head + (A.tail - A.head) * 0.5; b.roll = A.roll
        b.parent = A; b.use_connect = False; b.use_deform = True
bpy.ops.object.mode_set(mode='OBJECT')
# --- los pesos: en la franja entre tronco y brazo, la parte del brazo pasa a girar con la rótula de su fracción ---
TRONCO = re.compile(r'(Spine|Spine1|Spine2|Neck|{L}Shoulder)$')
for ob in [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)]:
    VG = ob.vertex_groups; MW = ob.matrix_world
    nombre = {g.index: g.name for g in VG}
    for L in ('Left', 'Right'):
        gh = AW @ arm.data.bones[pre + L + 'Arm'].head_local
        nombre = {g.index: g.name for g in VG}
        g_r = [VG.get(f'{pre}{L}Rotula{k}') or VG.new(name=f'{pre}{L}Rotula{k}') for k in (1, 2, 3)]; nombre = {g.index: g.name for g in VG}
        es_brazo = lambda n: n in (f'{pre}{L}Arm', f'{pre}{L}ArmTwist')
        es_tronco = lambda n: re.search(r'(Spine|Spine1|Spine2|Neck)$', n) is not None or n == f'{pre}{L}Shoulder'
        cambiados = 0
        for v in ob.data.vertices:
            if ((MW @ v.co) - gh).length > 0.22: continue
            ws = {nombre[g.group]: g.weight for g in v.groups if g.weight > 0}
            br = {n: w for n, w in ws.items() if es_brazo(n)}; tr = {n: w for n, w in ws.items() if es_tronco(n)}
            sa, st = sum(br.values()), sum(tr.values())
            if sa < 0.01 or st < 0.01: continue
            m = sa + st; f = sa / m
            # (reparto en sombrero sobre 0, ¼, ½, ¾ y 1: tronco, rótulas y brazo)
            pos = f * 4; i0 = int(min(3, pos)); u = pos - i0
            cuota = [0.0] * 5; cuota[i0] = 1 - u; cuota[i0 + 1] = u
            nuevo = {n: w for n, w in ws.items() if not es_brazo(n) and not es_tronco(n)}
            for n, w in tr.items(): nuevo[n] = nuevo.get(n, 0) + m * cuota[0] * w / st
            for k in range(3):
                if cuota[k + 1] > 0: nuevo[g_r[k].name] = m * cuota[k + 1]
            for n, w in br.items(): nuevo[n] = nuevo.get(n, 0) + m * cuota[4] * w / sa
            # (solo el casquete del hombro: hasta unos 10 cm de la bola y de su altura hacia arriba; la espalda más lejos y la
            # axila, por debajo, siguen como estaban: si giraran alrededor de la bola se saldrían —bulto en la espalda, muesca
            # en la axila—)
            dv = (MW @ v.co) - gh; r_ = dv.length
            sm_ = lambda x0, x1, x: min(1.0, max(0.0, (x - x0) / (x1 - x0))) ** 2 * (3 - 2 * min(1.0, max(0.0, (x - x0) / (x1 - x0))))
            rho = (1 - sm_(0.08, 0.12, r_)) * sm_(-0.05, 0.0, dv.z)
            if rho < 1:
                for n in set(nuevo) | set(ws): nuevo[n] = rho * nuevo.get(n, 0) + (1 - rho) * ws.get(n, 0)
            # (como mucho cuatro huesos por punto, como en el juego)
            top = sorted(nuevo.items(), key=lambda x: -x[1])[:4]; s = sum(w for _, w in top)
            for g in list(v.groups): VG[g.group].remove([v.index])
            for n, w in top:
                if w / s > 1e-4: VG[n].add([v.index], w / s, 'REPLACE')
            cambiados += 1
        print(f'{ob.name} {L}: {cambiados} puntos del hombro con rótula')
        # EL GIRO DEL BRAZO SOBRE SU EJE, REPARTIDO A LO LARGO DEL BRAZO (como en una persona: junto al hombro la piel no gira,
        # en el codo gira entero). El hueso de giro del hombro (ArmTwist) deshace todo el giro; los de giro del brazo dejan
        # ¼, ½ y ¾; el brazo, entero. Cada punto del brazo reparte su parte del brazo según lo lejos que está del hombro.
        el = AW @ arm.data.bones[pre + L + 'ForeArm'].head_local; ax = (el - gh); Lb = ax.length; ax.normalize()
        gg = [VG.get(f'{pre}{L}BrazoGiro{k}') or VG.new(name=f'{pre}{L}BrazoGiro{k}') for k in (1, 2, 3)]
        nA, nT = f'{pre}{L}Arm', f'{pre}{L}ArmTwist'; repartidos = 0
        for v in ob.data.vertices:
            ws = {nombre.get(g.group, VG[g.group].name): g.weight for g in v.groups if g.weight > 0}
            ma = ws.get(nA, 0) + ws.get(nT, 0)
            if ma < 1e-3: continue
            t = ((MW @ v.co) - gh).dot(ax) / Lb; u = min(1.0, max(0.0, (t - 0.15) / 0.8)); gfr = u * u * (3 - 2 * u)
            pos = gfr * 4; i0 = int(min(3, pos)); uu = pos - i0; cuota = [0.0] * 5; cuota[i0] = 1 - uu; cuota[i0 + 1] = uu
            nuevo = {n: w for n, w in ws.items() if n not in (nA, nT)}
            dest = [nT, gg[0].name, gg[1].name, gg[2].name, nA]
            for k in range(5):
                if cuota[k] > 0: nuevo[dest[k]] = nuevo.get(dest[k], 0) + ma * cuota[k]
            top = sorted(nuevo.items(), key=lambda x: -x[1])[:4]; s_ = sum(w for _, w in top)
            for g in list(v.groups): VG[g.group].remove([v.index])
            for n, w in top:
                if w / s_ > 1e-4: VG[n].add([v.index], w / s_, 'REPLACE')
            repartidos += 1
        nombre = {g.index: g.name for g in VG}
        print(f'{ob.name} {L}: {repartidos} puntos del brazo con el giro repartido')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True, export_extras=True, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
