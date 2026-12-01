# PRUEBA DEL HOMBRO (1 dic 2026; el autor: «tienes que tener muy en cuenta el movimiento del hombro, que es el más
# complicado: cómo se estira la camiseta, la axila, el movimiento de la mano»). Mueve el brazo derecho por todo su recorrido
# humano, como en los vídeos de anatomía que mandó el autor, y lo graba de cerca desde tres sitios (delante, detrás y por
# debajo de la axila):
#   1. abducción: del costado a arriba del todo (170°) por el lado;
#   2. flexión: por delante hasta arriba (170°) y extensión hacia atrás (50°);
#   3. con el brazo en cruz y el codo a 90°: rotación externa (90°, la mano arriba) e interna (70°, la mano abajo);
#   4. el brazo cruzando por delante del pecho (aducción horizontal, el final de un golpe).
# Más allá de 15° el omóplato acompaña (ritmo escapulohumeral: de cada 4° que se mueve el brazo, 1° es del
# omóplato, aquí el hueso Shoulder) y el hueso de giro del brazo (ArmTwist) gira al revés la mitad de lo que rota el brazo
# sobre su eje; el del antebrazo, la mitad de lo que gira la mano.
# Uso: python tools/blender/hombro-prueba.py -- modelo.glb carpeta [ancho] [CAMS=a,b,c] [MUESTRAS=6] [PASO=1]
import bpy, sys, os, math
from mathutils import Vector, Quaternion, Matrix
a = sys.argv[sys.argv.index('--') + 1:]
ENT, OUT = a[0], a[1]; RW = int(a[2]) if len(a) > 2 else 480
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ENT, merge_vertices=True)   # (los puntos repetidos en las costuras de la textura, unidos: si no, el alisado los abre)
for o in list(bpy.data.objects):
    if o.type in ('CAMERA', 'LIGHT') or (o.type == 'MESH' and o.name.lower().startswith(('icosphere', 'cube'))): bpy.data.objects.remove(o)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
for o in bpy.data.objects:
    for m in getattr(o, 'modifiers', []):
        if m.type == 'ARMATURE': m.use_deform_preserve_volume = os.environ.get('VOL', '1') == '1'
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.pose.bones) else ''
# (el deltoides gira la mitad que el brazo: tools/blender/huesos-extra.py)
for _l in ('Left', 'Right'):
    _d = arm.pose.bones.get(pre + _l + 'Deltoid')
    if _d and not any(c.type == 'COPY_ROTATION' for c in _d.constraints):
        _c = _d.constraints.new('COPY_ROTATION'); _c.target = arm; _c.subtarget = pre + _l + 'Arm'; _c.target_space = 'LOCAL'; _c.owner_space = 'LOCAL'; _c.influence = 0.5
# (PESOS=1: la piel pintada por pesos del brazo derecho: rojo el brazo y su giro, verde la clavícula, azul el torso)
if os.environ.get('MUSH'):
    # (MUSH=fuerza,vueltas,radio: prueba del alisado que conserva el detalle —Corrective Smooth— aplicado en vivo alrededor de
    # los dos hombros, para ver hasta dónde quita los pliegues antes de guardarlo como formas de corrección)
    f_m, it_m, r_m = [float(x) for x in os.environ['MUSH'].split(',')]
    arm_m = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    for o in bpy.data.objects:
        if o.type != 'MESH' or not any(m.type == 'ARMATURE' for m in o.modifiers): continue
        vg = o.vertex_groups.new(name='mush'); mw_m = o.matrix_world
        Hs = [arm_m.matrix_world @ b.head_local for b in arm_m.data.bones if b.name.endswith(('LeftArm', 'RightArm'))]
        for v in o.data.vertices:
            d_ = min((mw_m @ v.co - h_).length for h_ in Hs); k_ = 1.0 if d_ < r_m * 0.65 else max(0.0, 1 - (d_ - r_m * 0.65) / (r_m * 0.35))
            if k_ > 0: vg.add([v.index], k_, 'REPLACE')
        cs = o.modifiers.new('mush', 'CORRECTIVE_SMOOTH'); cs.vertex_group = 'mush'; cs.factor = f_m; cs.iterations = int(it_m)
        cs.smooth_type = 'LENGTH_WEIGHTED'; cs.rest_source = 'ORCO'; cs.use_only_smooth = False; cs.use_pin_boundary = False
if os.environ.get('GRIS'):
    # (GRIS=1: todo gris y con la luz calculada de la propia forma, sin las normales guardadas: para ver la malla de verdad)
    g_ = bpy.data.materials.new('gris'); g_.use_nodes = True; g_.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.6, 0.6, 0.6, 1)
    for o in bpy.data.objects:
        if o.type != 'MESH': continue
        for k in range(len(o.data.materials)): o.data.materials[k] = g_
        bpy.context.view_layer.objects.active = o
        try: bpy.ops.mesh.customdata_custom_splitnormals_clear()
        except Exception: pass
if os.environ.get('PESOS'):
    for o in bpy.data.objects:
        if o.type != 'MESH' or not o.vertex_groups: continue
        nom = {g.index: g.name.split(':')[-1] for g in o.vertex_groups}
        ca = o.data.color_attributes.new('peso', 'FLOAT_COLOR', 'POINT')
        for v in o.data.vertices:
            w = {nom[g.group]: g.weight for g in v.groups}
            ca.data[v.index].color = (w.get('RightArm', 0) + w.get('RightArmTwist', 0), w.get('RightShoulder', 0), w.get('Spine2', 0) + w.get('Spine1', 0) + w.get('Spine', 0), 1)
        m = bpy.data.materials.new('peso'); m.use_nodes = True; nt = m.node_tree; bs = nt.nodes['Principled BSDF']
        at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'peso'; nt.links.new(at.outputs['Color'], bs.inputs['Base Color'])
        o.data.materials.clear(); o.data.materials.append(m)
P = arm.pose.bones
for pb in P: pb.rotation_mode = 'QUATERNION'
Mw = arm.matrix_world
lado = 'Right'
ARM, FORE, SHO, HAND = P[pre + lado + 'Arm'], P[pre + lado + 'ForeArm'], P[pre + lado + 'Shoulder'], P[pre + lado + 'Hand']
ATW, FTW = P.get(pre + lado + 'ArmTwist'), P.get(pre + lado + 'ForeArmTwist')
upd = lambda: bpy.context.view_layer.update()
# los ejes del cuerpo (en el espacio del esqueleto): delante, arriba y hacia el lado del brazo
hips = P[pre + 'Hips']; A0 = ARM.bone.head_local; E0 = FORE.bone.head_local; W0 = HAND.bone.head_local
arriba = Vector((0, 0, 1)); delante = Vector((0, -1, 0))
if (Mw.to_3x3() @ delante).y > 0: delante = -delante
fuera = Vector((A0.x, 0, 0)).normalized()
print('brazo', lado, 'hombro en', tuple(round(x, 3) for x in A0), 'fuera', tuple(fuera))
def reposo():
    for pb in P: pb.rotation_quaternion = Quaternion(); pb.location = Vector(); pb.scale = Vector((1, 1, 1))   # (y la escala: al girar con la matriz se colaba y se iba sumando de un fotograma a otro)
    upd()
def girar_mundo(pb, q):
    # (gira el hueso q en el espacio del esqueleto, sobre su cabeza, conservando lo demás)
    M = pb.matrix.copy(); h = M.to_translation()
    pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ M; upd()
def dir_hueso(pb): return (pb.tail - pb.head).normalized()
def pose(elev_dir, giro=0.0, codo=0.0):
    # elev_dir: hacia dónde apunta el brazo (vector en el cuerpo); giro: rotación del húmero sobre su eje (+ externa);
    # codo: flexión del codo (grados)
    reposo()
    d0 = (E0 - A0).normalized(); d1 = elev_dir.normalized()
    ang = math.degrees(d0.angle(Vector((0, 0, -1))))
    elev = math.degrees(Vector((0, 0, -1)).angle(d1))
    # el omóplato y la clavícula acompañan al brazo hacia donde vaya —arriba, por delante cruzando el pecho o hacia atrás—:
    # un cuarto del giro que pasa de 15°, sobre el mismo eje que lleva el brazo de su postura de reposo a la pedida. (Antes
    # solo al subirlo, y un tercio: el hueso Shoulder sube todo el hombro y con un tercio, a 170°, lo subía 12 cm; y con el
    # brazo cruzado por delante el hombro se hinchaba como un globo, porque el omóplato no se adelantaba)
    esc = max(0.0, math.degrees(d0.angle(d1)) - 15.0) / 4.0 * float(os.environ.get("ESC", "1"))   # (ESC=0: la clavícula quieta)
    eje = d0.cross(d1)
    if eje.length > 1e-6 and esc > 0: girar_mundo(SHO, Quaternion(eje.normalized(), math.radians(esc)))
    # el brazo: de su dirección actual a la pedida
    dA = dir_hueso(ARM); q = dA.rotation_difference(d1); girar_mundo(ARM, q)
    # el codo, doblado hacia delante del brazo (en cruz: la mano hacia delante)
    if codo:
        dA = dir_hueso(ARM); ref = delante if abs(dA.dot(delante)) < 0.9 else arriba
        n = dA.cross(ref).normalized()
        for sg in (1, -1):
            M0 = FORE.matrix.copy(); girar_mundo(FORE, Quaternion(n * sg, math.radians(codo)))
            if dir_hueso(FORE).dot(ref) > 0.3 or codo < 20: break
            FORE.matrix = M0; upd()
    correcciones()
    # la rotación del húmero sobre su eje, y el hueso de giro del brazo la mitad al revés
    if giro:
        dA = dir_hueso(ARM); girar_mundo(ARM, Quaternion(dA, math.radians(-giro if lado == 'Right' else giro)))
        if ATW: girar_mundo(ATW, Quaternion(dir_hueso(ARM), math.radians((giro if lado == 'Right' else -giro) * 0.5)))
    correcciones()
# (las formas de corrección del hombro, si el modelo las trae: cada una pesa según lo cerca que esté el brazo de su postura
# —el coseno entre la dirección del brazo y la de la postura, de 40° a 0°—; así las mezcla también el juego)
MALLAS = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys]
def correcciones():
    if not MALLAS or os.environ.get('SIN_CORR'): return
    d = dir_hueso(ARM); c0 = math.cos(math.radians(40))
    claves = {'ab90': ab(90), 'ab150': ab(150), 'fl90': fl(90), 'fl160': fl(160), 'ext45': fl(-45), 'cruz': hz(100)}
    ws = {k: max(0.0, (d.dot(v.normalized()) - c0) / (1 - c0)) for k, v in claves.items()}
    t = sum(ws.values())
    if t > 1: ws = {k: w / t for k, w in ws.items()}
    for o in MALLAS:
        for kb in o.data.shape_keys.key_blocks:
            if kb.name.startswith('corr_' + lado[0] + '_'): kb.value = ws.get(kb.name.split('_', 2)[2], 0.0)
            elif kb.name.startswith('corr_'): kb.value = 0.0
    upd()
def ab(e): r = math.radians(e); return fuera * math.sin(r) + Vector((0, 0, -math.cos(r)))
def fl(f): r = math.radians(f); return delante * math.sin(r) + Vector((0, 0, -math.cos(r))) + fuera * 0.12
def hz(h):  # en cruz a la altura del hombro, de fuera (0) a cruzar el pecho (h=130)
    r = math.radians(h); return fuera * math.cos(r) + delante * math.sin(r)
def suave(x): return x * x * (3 - 2 * x)
# (al cruzar, el húmero girado hacia fuera como lo cruza una persona —subirlo de lado y barrerlo en horizontal—, por HZN: 0,5
# por defecto, lo que gira en los golpes del juego; el arco más corto desde el reposo, HZN=0, lo dejaba girado hacia dentro)
HZN = float(os.environ.get('HZN', '0.5'))
def giro_natural(h):
    d0 = (E0 - A0).normalized(); vab = fuera.copy(); d1 = hz(h).normalized()
    qab = d0.rotation_difference(vab); hd = Vector((d1.x, d1.y, 0)).normalized()
    qsw = Quaternion((0, 0, 1), math.atan2(vab.cross(hd).z, vab.dot(hd)))
    r = d0.rotation_difference(d1).inverted() @ (qsw @ qab)
    tw = math.degrees(2 * math.atan2(Vector(r[1:]).dot(d0), r[0])); tw = (tw + 180) % 360 - 180
    return -tw if lado == 'Right' else tw
# EL MOVIMIENTO, SIN PARONES NI TROMPICONES (el autor, 1 dic: «todos los movimientos tienen que ser superfluidos»). Antes
# eran tramos sueltos, cada uno arrancando y frenando del todo, y alguno empezaba en otra postura que donde acababa el
# anterior. Ahora el brazo pasa por unas posturas clave en una sola curva suave (Catmull-Rom, con la velocidad continua),
# y solo arranca al principio y para al final, en reposo
CLAVES = [(0, ab(10), 0, 0), (30, ab(170), 0, 0), (54, ab(12), 0, 0), (84, fl(170), 0, 0), (96, fl(60), 0, 0), (108, fl(-50), 0, 0), (128, fl(10), 0, 0),
          (146, ab(90), 0, 90), (170, ab(90), 90, 90), (206, ab(90), -70, 90), (226, ab(90), 0, 0),
          (256, hz(130), giro_natural(130) * HZN, 25), (276, ab(90), 0, 0), (300, ab(10), 0, 0)]
def _curva(fr, vals):
    T = [c[0] for c in CLAVES]; n = len(T)
    k = max(0, min(n - 2, next((i for i in range(n - 1) if T[i] <= fr <= T[i + 1]), n - 2)))
    t0, t1 = T[k], T[k + 1]; u = (fr - t0) / (t1 - t0)
    def tan(i):
        if i == 0 or i == n - 1: return vals[i] * 0
        return (vals[i + 1] - vals[i - 1]) / (T[i + 1] - T[i - 1]) * (t1 - t0) * 0.85
    h00, h10, h01, h11 = 2 * u ** 3 - 3 * u ** 2 + 1, u ** 3 - 2 * u ** 2 + u, -2 * u ** 3 + 3 * u ** 2, u ** 3 - u ** 2
    return vals[k] * h00 + tan(k) * h10 + vals[k + 1] * h01 + tan(k + 1) * h11
# (la dirección del brazo va por arcos de círculo entre las posturas clave, a velocidad de giro continua: mezclar las
# direcciones como vectores hacía que, entre dos casi opuestas, el brazo pasara de 41° a 139° en tres fotogramas)
_D = [c[1].normalized() for c in CLAVES]; _ARC = [0.0]
for _i in range(1, len(_D)): _ARC.append(_ARC[-1] + _D[_i - 1].angle(_D[_i]))
def dir_en(fr):
    s_ = _curva(fr, [Vector((x, 0, 0)) for x in _ARC]).x; s_ = max(0.0, min(_ARC[-1], s_))
    i = max(0, min(len(_D) - 2, next((k for k in range(len(_D) - 1) if _ARC[k] <= s_ <= _ARC[k + 1]), len(_D) - 2)))
    u = 0.0 if _ARC[i + 1] - _ARC[i] < 1e-9 else (s_ - _ARC[i]) / (_ARC[i + 1] - _ARC[i])
    return _D[i].slerp(_D[i + 1], u) if _D[i].angle(_D[i + 1]) > 1e-6 else _D[i].copy()
def pose_en(fr):
    d = dir_en(fr)
    g = _curva(fr, [Vector((c[2], 0, 0)) for c in CLAVES]).x; cd = _curva(fr, [Vector((c[3], 0, 0)) for c in CLAVES]).x
    pose(d, giro=g, codo=max(0.0, cd))
SEC = [((lambda t, fr=fr: pose_en(fr)), 0.0) for fr in range(CLAVES[-1][0] + 1)]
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
PASO = int(os.environ.get('PASO', '1'))
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('MUESTRAS', '6')); sc.cycles.use_denoising = True
sc.render.resolution_x = sc.render.resolution_y = RW
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
wd.node_tree.nodes['Background'].inputs[0].default_value = (0.62, 0.64, 0.68, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = 0.8
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(50), 0, math.radians(-30))); bpy.context.object.data.energy = 2.6
bpy.ops.object.light_add(type='AREA', location=(-1.5, -2, 2.2)); bpy.context.object.data.energy = 120; bpy.context.object.data.size = 2.5
bpy.ops.object.light_add(type='AREA', location=(1.8, 1.8, 2.0)); bpy.context.object.data.energy = 80; bpy.context.object.data.size = 2.5
reposo(); H = Mw @ A0
VISTAS = {'a': (delante * 1.0 + fuera * 0.35 + Vector((0, 0, 0.1))), 'b': (-delante * 1.0 + fuera * 0.35 + Vector((0, 0, 0.15))), 'c': (fuera * 0.9 + delante * 0.25 + Vector((0, 0, -0.45))), 'd': (-delante * 0.35 + fuera * 0.15 + Vector((0, 0, 1.0))), 'e': (fuera * 1.0 + Vector((0, 0, 0.05))), 'f': (delante * 1.0 + fuera * 0.12 + Vector((0, 0, 0.12)))}
os.makedirs(OUT, exist_ok=True)
cams = {}
for k in os.environ.get('CAMS', 'a,b,c').split(','):
    bpy.ops.object.camera_add(); c = bpy.context.object; c.data.lens = 40
    off = Mw.to_3x3() @ VISTAS[k]; c.location = H + off * 0.85 + Vector((0, 0, -0.05))
    c.rotation_euler = ((H + Vector((0, 0, -0.08))) - c.location).to_track_quat('-Z', 'Y').to_euler(); cams[k] = c
SOLO = [int(x) for x in os.environ['SOLO'].split(',')] if os.environ.get('SOLO') else None
for j, (f, t) in enumerate(SEC):
    if (SOLO is not None and j not in SOLO) or (SOLO is None and j % PASO): continue
    f(t)
    for k, c in cams.items():
        sc.camera = c; sc.render.filepath = f'{OUT}/{k}_{j // PASO + 1:04d}.png'; bpy.ops.render.render(write_still=True)
print('hecho', OUT, len(SEC) // PASO, 'fotogramas')
