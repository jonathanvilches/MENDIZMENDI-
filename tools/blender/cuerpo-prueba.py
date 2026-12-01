# PRUEBA DEL CUERPO ENTERO (1 dic 2026): cada articulación por su recorrido humano, de una en una, para ver la piel —el
# codo, la muñeca, los dedos (puño y mano abierta), el tronco (giro e inclinación), el cuello, la cadera y las rodillas
# (sentadilla) y el tobillo—. Graba de frente, de lado y de cerca de la parte que se mueve.
# Uso: python tools/blender/cuerpo-prueba.py -- modelo.glb carpeta [ancho]   (MUESTRAS=6, PASO=3, SOLO=índices)
import bpy, sys, os, math
from mathutils import Vector, Quaternion, Matrix
a = sys.argv[sys.argv.index('--') + 1:]
ENT, OUT = a[0], a[1]; RW = int(a[2]) if len(a) > 2 else 420
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ENT)
for o in list(bpy.data.objects):
    if o.type in ('CAMERA', 'LIGHT'): bpy.data.objects.remove(o)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
for o in bpy.data.objects:
    for m in getattr(o, 'modifiers', []):
        if m.type == 'ARMATURE': m.use_deform_preserve_volume = os.environ.get('VOL', '0') == '1'   # (VOL=1: volumen conservado; el juego usa la mezcla de siempre para este cuerpo)
if os.environ.get('GRIS'):
    # (GRIS=1: todo gris y con la luz de la propia forma: para ver la malla de verdad)
    g_ = bpy.data.materials.new('gris'); g_.use_nodes = True; g_.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.6, 0.6, 0.6, 1)
    for o in bpy.data.objects:
        if o.type != 'MESH': continue
        for k in range(len(o.data.materials)): o.data.materials[k] = g_
        bpy.context.view_layer.objects.active = o
        try: bpy.ops.mesh.customdata_custom_splitnormals_clear()
        except Exception: pass
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.pose.bones) else ''
# (el deltoides gira la mitad que el brazo: tools/blender/huesos-extra.py)
for _l in ('Left', 'Right'):
    _d = arm.pose.bones.get(pre + _l + 'Deltoid')
    if _d and not any(c.type == 'COPY_ROTATION' for c in _d.constraints):
        _c = _d.constraints.new('COPY_ROTATION'); _c.target = arm; _c.subtarget = pre + _l + 'Arm'; _c.target_space = 'LOCAL'; _c.owner_space = 'LOCAL'; _c.influence = 0.5
P = arm.pose.bones
for pb in P: pb.rotation_mode = 'QUATERNION'
upd = lambda: bpy.context.view_layer.update()
def reposo():
    for pb in P: pb.rotation_quaternion = Quaternion(); pb.location = Vector(); pb.scale = Vector((1, 1, 1))   # (y la escala: al girar con la matriz se colaba y se iba sumando de un fotograma a otro)
    upd()
def girar(n, eje, grados):
    # (gira el hueso en el espacio del esqueleto, sobre su cabeza, alrededor de un eje del cuerpo)
    pb = P.get(pre + n)
    if pb is None: return
    M = pb.matrix.copy(); h = M.to_translation()
    pb.matrix = Matrix.Translation(h) @ Quaternion(Vector(eje).normalized(), math.radians(grados)).to_matrix().to_4x4() @ Matrix.Translation(-h) @ M; upd()
def eje_hueso(n):
    pb = P[pre + n]; return (pb.tail - pb.head).normalized()
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
DEL = Vector((0, -1, 0))
def flex_codo(lado, g):
    # (el codo se dobla hacia delante del brazo: eje perpendicular al brazo y a delante)
    e = eje_hueso(lado + 'Arm').cross(DEL); girar(lado + 'ForeArm', e, g if lado == 'Right' else -g)
import numpy as np
_PALMA = {}
def palma(lado):
    # (hacia dónde mira la palma, medido en la mano en reposo: el plano de la piel que va con el hueso de la mano, del lado
    # del pulgar. Los dedos se doblan hacia ahí; con un signo fijo por lado se doblaban hacia el dorso)
    if lado not in _PALMA:
        Mi = arm.matrix_world.inverted(); pts = []
        for o in bpy.data.objects:
            g = o.vertex_groups.get(pre + lado + 'Hand') if o.type == 'MESH' else None
            if not g: continue
            Mo = Mi @ o.matrix_world; pts += [list(Mo @ v.co) for v in o.data.vertices if any(x.group == g.index and x.weight > 0.6 for x in v.groups)]
        P_ = np.array(pts); c_ = P_.mean(0); n_ = Vector(np.linalg.svd(P_ - c_)[2][2])
        _PALMA[lado] = n_ if n_.dot(arm.data.bones[pre + lado + 'HandThumb1'].head_local - Vector(c_)) > 0 else -n_
    return _PALMA[lado]
def hacia_palma(lado, n, eje):
    f = eje_hueso(n); return 1 if Vector(eje).cross(f).dot(palma(lado)) > 0 else -1
def dedos(lado, g, pulgar=None):
    for d in ('Index', 'Middle', 'Ring', 'Pinky'):
        for k in (1, 2, 3):
            n = f'{lado}Hand{d}{k}'
            if P.get(pre + n) is None: continue
            pal = (P[pre + lado + 'HandIndex1'].head - P[pre + lado + 'HandPinky1'].head).normalized()
            girar(n, pal, g * (1.0 if k == 1 else 1.1 if k == 2 else 0.8) * hacia_palma(lado, n, pal))
    if pulgar is not None:
        # (el pulgar cierra por encima de los dedos, como en el vídeo del autor: hacia la palma y hacia el meñique)
        pal = (P[pre + lado + 'HandIndex1'].head - P[pre + lado + 'HandPinky1'].head).normalized()
        for k in (1, 2, 3):
            n = f'{lado}HandThumb{k}'
            if P.get(pre + n) is None: continue
            f_ = eje_hueso(n); obj_ = (palma(lado) + (-pal) * 0.8).normalized(); e_ = f_.cross(obj_)
            if e_.length > 1e-6: girar(n, e_.normalized(), pulgar * (0.6 if k == 1 else 0.9 if k == 2 else 1.0))
def suave(x): return x * x * (3 - 2 * x)
SEC = []
def tramo(nombre, n, f): SEC.extend((nombre, f, suave(i / (n - 1))) for i in range(n))
# brazos abajo (de la postura A a los costados) para ver codo y muñeca de frente
def brazos_abajo():
    for lado, s in (('Left', 1), ('Right', -1)): girar(lado + 'Arm', (0, 1, 0), s * -35)
# (cada ejercicio empieza donde acaba el anterior y arranca y para suave: sin saltos ni trompicones)
sube_baja = lambda t: 145 * suave(min(1.0, t / 0.6)) - 55 * suave(max(0.0, (t - 0.6) / 0.4))
tramo('codo', 40, lambda t: (brazos_abajo(), flex_codo('Right', sube_baja(t)), flex_codo('Left', sube_baja(t))))
tramo('muneca', 30, lambda t: (brazos_abajo(), flex_codo('Right', 90), flex_codo('Left', 90), girar('RightHand', eje_hueso('RightHand').cross(DEL), 70 * math.sin(suave(t) * 2 * math.pi))))
tramo('puno', 36, lambda t: (brazos_abajo(), flex_codo('Right', 90), flex_codo('Left', 90), dedos('Right', 95 * math.sin(suave(t) * math.pi), pulgar=55 * math.sin(suave(t) * math.pi))))
tramo('codo', 20, lambda t: (brazos_abajo(), flex_codo('Right', 90 * (1 - suave(t))), flex_codo('Left', 90 * (1 - suave(t)))))
tramo('tronco', 36, lambda t: (brazos_abajo(), girar('Spine', Z, 25 * math.sin(suave(t) * 2 * math.pi)), girar('Spine1', Z, 15 * math.sin(suave(t) * 2 * math.pi)), girar('Spine2', Z, 10 * math.sin(suave(t) * 2 * math.pi))))
tramo('inclina', 30, lambda t: (brazos_abajo(), girar('Spine', X, 25 * math.sin(suave(t) * math.pi)), girar('Spine1', X, 15 * math.sin(suave(t) * math.pi))))
tramo('cuello', 36, lambda t: (brazos_abajo(), girar('Neck', Z, 30 * math.sin(suave(t) * 2 * math.pi)), girar('Head', Z, 30 * math.sin(suave(t) * 2 * math.pi))))
def f_(g):
    for lado in ('Left', 'Right'):
        girar(lado + 'UpLeg', X, -g); girar(lado + 'Leg', X, g * 1.25); girar(lado + 'Foot', X, -g * 0.35)
def sentadilla(t):
    g = 95 * math.sin(suave(t) * math.pi); f_(g)   # (baja y vuelve a subir: acaba de pie, como empezó)
    # (la cadera baja lo que suben los tobillos al doblar las piernas: los pies, en el suelo)
    tob = lambda: min((arm.matrix_world @ P[pre + l + 'Foot'].head).z for l in ('Left', 'Right'))
    if not hasattr(sentadilla, 'z0'): reposo(); sentadilla.z0 = tob(); brazos_abajo(); f_(g)
    hips = P[pre + 'Hips']; dz = tob() - sentadilla.z0
    hips.matrix = Matrix.Translation((0, 0, -dz)) @ hips.matrix; upd()
tramo('sentadilla', 44, lambda t: (brazos_abajo(), sentadilla(t)))   # (los brazos, abajo en toda la prueba: sin saltar a la postura de reposo)
if os.environ.get('ANIM'):
    # (ANIM=salida.glb: en vez de dibujar, guarda la secuencia como animación del esqueleto —«Prueba», un fotograma por
    # postura— para verla en el visor del juego, con la misma piel que el juego: tools/visor-movimiento.mjs)
    ARMA = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); ARMA.animation_data_create()
    act = bpy.data.actions.new('Prueba'); ARMA.animation_data.action = act
    for j, sec_ in enumerate(SEC):
        f_sec, t_sec = sec_[-2], sec_[-1]
        reposo(); f_sec(t_sec); bpy.context.view_layer.update()
        for pb in ARMA.pose.bones:
            pb.keyframe_insert('rotation_quaternion', frame=j + 1); pb.keyframe_insert('location', frame=j + 1)
    sc_ = bpy.context.scene; sc_.frame_start = 1; sc_.frame_end = len(SEC); sc_.render.fps = 30
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=os.environ['ANIM'], export_format='GLB', use_selection=True, export_animations=True, export_frame_range=True, export_force_sampling=True, export_image_format='JPEG', export_jpeg_quality=92)
    print('animación guardada', os.environ['ANIM'], len(SEC), 'fotogramas'); sys.exit(0)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('MUESTRAS', '6')); sc.cycles.use_denoising = True
sc.render.resolution_x = sc.render.resolution_y = RW
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (0.62, 0.64, 0.68, 1)
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(50), 0, math.radians(-30))); bpy.context.object.data.energy = 2.6
bpy.ops.object.light_add(type='AREA', location=(-1.5, -2, 2.2)); bpy.context.object.data.energy = 120; bpy.context.object.data.size = 2.5
reposo()
FOCO = {'codo': 'RightForeArm', 'muneca': 'RightHand', 'puno': 'RightHand', 'tronco': 'Spine1', 'inclina': 'Spine1', 'cuello': 'Neck', 'sentadilla': 'RightLeg'}
bpy.ops.object.camera_add(); cam = bpy.context.object; cam.data.lens = 45; sc.camera = cam
os.makedirs(OUT, exist_ok=True)
PASO = int(os.environ.get('PASO', '3')); SOLO = [int(x) for x in os.environ['SOLO'].split(',')] if os.environ.get('SOLO') else None
for j, (nombre, f, t) in enumerate(SEC):
    if (SOLO is not None and j not in SOLO) or (SOLO is None and j % PASO): continue
    reposo(); f(t)
    c = arm.matrix_world @ P[pre + FOCO[nombre]].head
    for k, off in (('a', Vector((0, -1, 0.15))), ('b', Vector((-1, -0.25, 0.15)))):
        d = 0.75 if nombre in ('codo', 'muneca', 'puno', 'cuello') else 1.6
        cam.location = c + off.normalized() * d; cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = f'{OUT}/{k}_{j:04d}_{nombre}.png'; bpy.ops.render.render(write_still=True)
print('hecho', OUT, len(SEC))
