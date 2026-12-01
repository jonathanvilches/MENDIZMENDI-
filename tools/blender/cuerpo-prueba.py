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
        if m.type == 'ARMATURE': m.use_deform_preserve_volume = True
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.pose.bones) else ''
P = arm.pose.bones
for pb in P: pb.rotation_mode = 'QUATERNION'
upd = lambda: bpy.context.view_layer.update()
def reposo():
    for pb in P: pb.rotation_quaternion = Quaternion(); pb.location = Vector()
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
def dedos(lado, g, pulgar=None):
    for d in ('Index', 'Middle', 'Ring', 'Pinky'):
        for k in (1, 2, 3):
            n = f'{lado}Hand{d}{k}'
            if P.get(pre + n) is None: continue
            pal = (P[pre + lado + 'HandIndex1'].head - P[pre + lado + 'HandPinky1'].head).normalized()
            girar(n, pal, -g * (1.0 if k == 1 else 1.1 if k == 2 else 0.8) * (1 if lado == 'Right' else -1))
    if pulgar is not None:
        for k in (1, 2, 3):
            n = f'{lado}HandThumb{k}'
            if P.get(pre + n) is None: continue
            girar(n, eje_hueso(lado + 'Hand'), pulgar * (0.5 if k == 1 else 0.8) * (1 if lado == 'Right' else -1))
def suave(x): return x * x * (3 - 2 * x)
SEC = []
def tramo(nombre, n, f): SEC.extend((nombre, f, suave(i / (n - 1))) for i in range(n))
# brazos abajo (de la postura A a los costados) para ver codo y muñeca de frente
def brazos_abajo():
    for lado, s in (('Left', 1), ('Right', -1)): girar(lado + 'Arm', (0, 1, 0), s * -35)
tramo('codo', 30, lambda t: (brazos_abajo(), flex_codo('Right', 145 * t), flex_codo('Left', 145 * t)))
tramo('muneca', 30, lambda t: (brazos_abajo(), flex_codo('Right', 90), girar('RightHand', eje_hueso('RightHand').cross(DEL), 70 * math.sin(t * 2 * math.pi))))
tramo('puno', 30, lambda t: (brazos_abajo(), flex_codo('Right', 90), dedos('Right', 95 * math.sin(t * math.pi), pulgar=40 * math.sin(t * math.pi))))
tramo('tronco', 30, lambda t: (girar('Spine', Z, 25 * math.sin(t * 2 * math.pi)), girar('Spine1', Z, 15 * math.sin(t * 2 * math.pi)), girar('Spine2', Z, 10 * math.sin(t * 2 * math.pi))))
tramo('inclina', 30, lambda t: (girar('Spine', X, 25 * math.sin(t * math.pi)), girar('Spine1', X, 15 * math.sin(t * math.pi))))
tramo('cuello', 30, lambda t: (girar('Neck', Z, 30 * math.sin(t * 2 * math.pi)), girar('Head', Z, 30 * math.sin(t * 2 * math.pi))))
def sentadilla(t):
    g = 95 * t
    for lado in ('Left', 'Right'):
        girar(lado + 'UpLeg', X, -g); girar(lado + 'Leg', X, g * 1.25); girar(lado + 'Foot', X, -g * 0.35)
    hips = P[pre + 'Hips']; hips.location = hips.location + Vector((0, 0, 0)); upd()
tramo('sentadilla', 30, sentadilla)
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
