# PRUEBA DEL ESQUELETO DEL HOMBRO (solo huesos): la clavícula, el omóplato, el húmero y la caja torácica dibujados sobre
# el esqueleto de tools/blender/hombro-huesos.py, en siete posturas del brazo derecho con el ritmo de
# tools/blender/ritmo_hombro.py, vistos de frente, por detrás y de lado. Escribe también, para cada postura, cuánto pone
# cada articulación y cuánto se mueven la cabeza del húmero y la punta del omóplato.
# Uso: python tools/blender/ver-huesos-hombro.py -- esqueleto.glb carpeta
import bpy, sys, os, math, json
import numpy as np
from mathutils import Vector, Quaternion, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from ritmo_hombro import ritmo
a = sys.argv[sys.argv.index('--') + 1:]
ENT, OUT = a[0], a[1]; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); AW = arm.matrix_world; P = arm.pose.bones
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.data.bones) else ''
for o in list(bpy.data.objects):
    if o.type == 'MESH': o.hide_render = True
for pb in P: pb.rotation_mode = 'QUATERNION'
upd = lambda: bpy.context.view_layer.update()
B = arm.data.bones; Wp = lambda n: AW @ B[pre + n].head_local
M = json.loads(arm['marcas_hombro'])['Right'] if 'marcas_hombro' in arm else None
lado = 'Right'; SC, AC, GH = Wp(lado + 'Shoulder'), Wp(lado + 'Scapula'), Wp(lado + 'Arm'); EL = Wp(lado + 'ForeArm')
if M: SUP, INF, RAIZ, ACR = Vector(M['angulo_sup']), Vector(M['angulo_inf']), Vector(M['raiz_espina']), Vector(M['acromion'])
else: SUP, INF, RAIZ, ACR = AC + Vector((0.09, 0.08, -0.01)), AC + Vector((0.07, 0.08, -0.17)), AC + Vector((0.095, 0.08, -0.045)), AC + Vector((-0.02, 0, 0.005))
mat = {}
def material(nom, rgb, alfa=1.0):
    if nom in mat: return mat[nom]
    m = bpy.data.materials.new(nom); m.use_nodes = True; bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = (*rgb, 1); bs.inputs['Roughness'].default_value = 0.6
    if alfa < 1: bs.inputs['Alpha'].default_value = alfa; m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
    mat[nom] = m; return m
def pegar(o, hueso):
    o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = pre + hueso
    upd(); pb = P[pre + hueso]; Mb = AW @ pb.matrix @ Matrix.Translation((0, pb.bone.length, 0))
    o.matrix_parent_inverse = Mb.inverted()
def cilindro(p0, p1, r, nom, m, hueso):
    d = p1 - p0; bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(p0 + p1) / 2, vertices=20)
    o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d); o.name = nom; o.data.materials.append(m); pegar(o, hueso); return o
def esfera(c, r, nom, m, hueso, esc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=c, segments=24, ring_count=16); o = bpy.context.object; o.scale = esc; o.name = nom; o.data.materials.append(m); pegar(o, hueso); return o
def placa(pts, nom, m, hueso, grosor=0.006):
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(p) for p in pts], [], [list(range(len(pts)))]); me.update()
    o = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    so = o.modifiers.new('g', 'SOLIDIFY'); so.thickness = grosor; pegar(o, hueso); return o
HUESO = material('hueso', (0.93, 0.89, 0.80)); ROJO = material('humero', (0.85, 0.55, 0.45)); AZUL = material('omoplato', (0.45, 0.62, 0.85))
VERDE = material('clavicula', (0.50, 0.78, 0.55)); GRIS = material('costillas', (0.80, 0.80, 0.82))
# húmero: cabeza (2,4 cm) y diáfisis; clavícula; omóplato (paleta, espina y acromion); caja torácica y columna
esfera(GH, 0.024, 'cabeza', ROJO, lado + 'Arm'); cilindro(GH, EL, 0.012, 'humero', ROJO, lado + 'Arm'); esfera(EL, 0.018, 'codo', ROJO, lado + 'Arm')
cilindro(SC, AC, 0.009, 'clavicula', VERDE, lado + 'Shoulder')
GLEN = GH + (SUP - GH).normalized() * 0.0 + (RAIZ - GH).normalized() * 0.03
placa([SUP, INF, GLEN + Vector((0, 0, -0.03)), GLEN + Vector((0, 0, 0.02))], 'paleta', AZUL, lado + 'Scapula')
cilindro(RAIZ, ACR, 0.007, 'espina', AZUL, lado + 'Scapula'); esfera(ACR, 0.012, 'acromion', AZUL, lado + 'Scapula', (1.6, 1.0, 0.6))
sp1, nk, hip = Wp('Spine1'), Wp('Neck'), Wp('Hips')
esfera((sp1 + Wp('Spine2')) / 2 + Vector((0, 0.005, 0.03)), 1.0, 'torax', GRIS, 'Spine2', (0.135, 0.105, 0.17))
cilindro(hip, nk, 0.012, 'columna', HUESO, 'Spine1')
# posturas (brazo derecho): dirección del húmero
fuera = Vector((-1, 0, 0)); dl = Vector((0, -1, 0)); ab_ = Vector((0, 0, -1))
def dirv(elev, plano):   # elevación desde colgando; plano: 0 de lado, 90 por delante, 130 cruzando, -45 atrás
    e, p = math.radians(elev), math.radians(plano); h = fuera * math.cos(p) + dl * math.sin(p); return (h * math.sin(e) + ab_ * math.cos(e)).normalized()
POSES = [('reposo', None), ('de lado 90', dirv(90, 0)), ('de lado 170', dirv(170, 0)), ('delante 90', dirv(90, 90)), ('delante 170', dirv(170, 90)), ('cruzado', dirv(90, 135)), ('atrás 45', dirv(45, -90))]
def reposo():
    for pb in P: pb.rotation_quaternion = Quaternion(); pb.location = Vector()
    upd()
def girar(pb, q):
    Mm = pb.matrix.copy(); h = Mm.to_translation(); pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ Mm; upd()
def poner(d1):
    reposo()
    if d1 is None: return None
    qc, qs, th, c = ritmo(d1, SC, AC, -1); girar(P[pre + lado + 'Shoulder'], qc); girar(P[pre + lado + 'Scapula'], qs)
    pa = P[pre + lado + 'Arm']; girar(pa, (pa.tail - pa.head).normalized().rotation_difference(AW.inverted().to_3x3() @ d1)); return th, c
# medidas
gh0 = Vector(GH); inf0 = Vector(INF)
print(f'{"postura":12s} {"brazo":>6s} {"glenoh.":>8s} {"omóplato":>9s} {"clav. elev":>10s} {"clav. adel":>10s} {"bascul.":>8s} | cabeza del húmero (cm: fuera, delante, arriba) | punta del omóplato hacia fuera')
for nom, d1 in POSES:
    r = poner(d1)
    sc = P[pre + lado + 'Scapula']; Ms = AW @ sc.matrix @ sc.bone.matrix_local.inverted() @ AW.inverted()
    gh = AW @ P[pre + lado + 'Arm'].head; inf = Ms @ inf0; dg = (gh - gh0) * 100; di = (inf - inf0) * 100
    if r:
        th, c = r; st = c['arriba_ac'] + c['elev_sc']
        print(f'{nom:12s} {th:6.0f} {th - st:8.0f} {st:9.0f} {c["elev_sc"]:10.0f} {c["horiz_sc"]:10.0f} {c["basc"]:8.0f} | {-dg.x:+5.1f} {-dg.y:+5.1f} {dg.z:+5.1f} | {-di.x:+5.1f}')
# render
sc_ = bpy.context.scene; sc_.render.engine = 'CYCLES'; sc_.cycles.device = 'CPU'; sc_.cycles.samples = 12; sc_.cycles.use_denoising = True
sc_.render.resolution_x = 340; sc_.render.resolution_y = 400; sc_.render.film_transparent = False
wd = bpy.data.worlds.new('w'); sc_.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = 1.0
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(40), math.radians(10), math.radians(-30))); bpy.context.object.data.energy = 3
cen = (GH + Wp('Spine2')) / 2 + Vector((0, 0, 0.0))
VISTAS = {'frente': Vector((0, -1, 0)), 'detras': Vector((0, 1, 0)), 'lado': Vector((-1, 0, 0))}
bpy.ops.object.camera_add(); cam = bpy.context.object; cam.data.type = 'ORTHO'; cam.data.ortho_scale = 0.62; sc_.camera = cam
for i, (nom, d1) in enumerate(POSES):
    poner(d1)
    for k, v in VISTAS.items():
        c0 = cen + Vector((-0.06, 0, 0.02)) if k != 'lado' else cen + Vector((0, 0.02, 0.02))
        cam.location = c0 + v * 2; cam.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler()
        sc_.render.filepath = f'{OUT}/{i}_{k}.png'; bpy.ops.render.render(write_still=True)
print('hecho', OUT)
