# EL CUERPO BASE DE LOS PELOTARIS (1 dic 2026). El autor: «haz todo lo que esté en tu mano para conseguir ese movimiento».
# Los modelos de Meshy son estatuas: piel y ropa en una sola capa de triángulos sin orden, sin ojos ni boca de verdad; al
# subir el brazo por encima del hombro siempre salen pliegues. Los juegos de deporte usan un cuerpo base hecho para moverse
# (anillos de malla alrededor del hombro, la axila, el codo, las rodillas y la boca; ojos con párpados; boca con dientes;
# esqueleto con sus pesos) y cada jugador es ese cuerpo con otra forma y otra pintura.
# Este es el de MakeHuman (MPFB, recursos CC0: libres también para juegos comerciales; descargados de
# github.com/makehumancommunity/mpfb2 en la carpeta de trabajo, no en el repositorio):
#   - la malla base (hm08: 13.380 puntos de cuerpo, en cuadriláteros) con las ayudas de los ojos, dientes y lengua;
#   - la forma de hombre joven y musculado (objetivos «macrodetails»: universal y caucásico, músculo 0,75);
#   - el esqueleto Mixamo de MakeHuman (los mismos nombres de huesos que usa el juego), con sus cabezas y colas en el
#     centro de los cubos de articulación de la malla (o en la media de dos puntos, según diga su definición), y sus
#     pesos profesionales.
# Sale un GLB con el cuerpo, sus ayudas y su esqueleto, en la postura de la malla base (los brazos en cruz).
# Uso: python tools/blender/cuerpo-base.py -- carpeta_data_de_mpfb salida.glb [MUSCULO=0.75]
import bpy, sys, os, json, gzip
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
DATA, SAL = argv[0], argv[1]
MUS = float(os.environ.get('MUSCULO', '0.75'))
bpy.ops.wm.read_factory_settings(use_empty=True)
# ---- la malla base (unidades de MakeHuman: decímetros, Y arriba) ----
V, VT, F, FT, FG = [], [], [], [], []
grupo = None
for l in open(f'{DATA}/3dobjs/base.obj'):
    if l.startswith('v '): x, y, z = map(float, l.split()[1:4]); V.append([x, y, z])
    elif l.startswith('vt '): u, v = map(float, l.split()[1:3]); VT.append((u, v))
    elif l.startswith('g '): grupo = l.split()[1].strip()
    elif l.startswith('f '):
        cs = [c.split('/') for c in l.split()[1:]]
        F.append([int(c[0]) - 1 for c in cs]); FT.append([int(c[1]) - 1 if len(c) > 1 and c[1] else -1 for c in cs]); FG.append(grupo)
print('malla base:', len(V), 'puntos,', len(F), 'caras,', len(set(FG)), 'grupos')
# ---- la forma: objetivos de hombre joven, músculo MUS (entre el medio y el máximo), peso medio ----
def objetivo(nombre, w):
    if w <= 0: return
    with gzip.open(f'{DATA}/targets/macrodetails/{nombre}.target.gz', 'rt') as f:
        for l in f:
            p = l.split()
            if len(p) == 4 and not l.startswith('#'):
                i = int(p[0]); V[i][0] += w * float(p[1]); V[i][1] += w * float(p[2]); V[i][2] += w * float(p[3])
m = max(0.0, min(1.0, (MUS - 0.5) * 2))
objetivo('universal-male-young-averagemuscle-averageweight', 1 - m)
objetivo('universal-male-young-maxmuscle-averageweight', m)
objetivo('caucasian-male-young', 1.0)
objetivo('proportions/male-young-averagemuscle-averageweight-idealproportions', 1 - m)
objetivo('proportions/male-young-maxmuscle-averageweight-idealproportions', m)
# (a Blender: metros y Z arriba)
P = [Vector((x * 0.1, -z * 0.1, y * 0.1)) for x, y, z in V]
# (los pies en el suelo: la malla de MakeHuman tiene el origen en la cadera)
z0 = min(P[i].z for i in range(13380)); P = [p - Vector((0, 0, z0)) for p in P]
# ---- grupos de puntos: cuerpo, ayudas y cubos de articulación ----
gv = {}
for f, g in zip(F, FG):
    for i in f: gv.setdefault(g, set()).add(i)
QUEDA = ('body', 'helper-l-eye', 'helper-r-eye', 'helper-upper-teeth', 'helper-lower-teeth', 'helper-tongue')
caras = [(f, ft, g) for f, ft, g in zip(F, FT, FG) if g in QUEDA]
usados = sorted({i for f, _, _ in caras for i in f}); nuevo = {i: k for k, i in enumerate(usados)}
me = bpy.data.meshes.new('cuerpo'); me.from_pydata([P[i] for i in usados], [], [[nuevo[i] for i in f] for f, _, _ in caras])
uv = me.uv_layers.new(name='UVMap')
for poly, (f, ft, g) in zip(me.polygons, caras):
    for li, t in zip(poly.loop_indices, ft):
        if t >= 0: uv.data[li].uv = VT[t]
me.update()
ob = bpy.data.objects.new('cuerpo', me); bpy.context.scene.collection.objects.link(ob)
for g in QUEDA:
    vg = ob.vertex_groups.new(name=g); vg.add([nuevo[i] for i in gv.get(g, ()) if i in nuevo], 1.0, 'REPLACE')
for poly in me.polygons: poly.use_smooth = True
# ---- el esqueleto: cada hueso de cubo a cubo ----
rig = json.load(open(f'{DATA}/rigs/standard/rig.mixamo.json'))['bones']
def centro(cubo):
    vs = gv.get(cubo)
    if not vs: return None
    c = Vector(); [c.__iadd__(P[i]) for i in vs]; return c / len(vs)
ad = bpy.data.armatures.new('esqueleto'); arm = bpy.data.objects.new('esqueleto', ad); bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
for n, b in rig.items():
    eb = ad.edit_bones.new(n)
    def punto(d):
        if d.get('strategy') == 'CUBE': return centro(d.get('cube_name'))
        if d.get('strategy') == 'MEAN' and d.get('vertex_indices'): return sum((P[i] for i in d['vertex_indices']), Vector()) / len(d['vertex_indices'])
        return None
    h, t = punto(b['head']), punto(b['tail'])
    eb.head = h if h is not None else Vector(b['head']['default_position']); eb.tail = t if t is not None else Vector(b['tail']['default_position'])
    if (eb.tail - eb.head).length < 1e-4: eb.tail = eb.head + Vector((0, 0, 0.02))
    eb.roll = b.get('roll', 0.0)
for n, b in rig.items():
    if b.get('parent'): ad.edit_bones[n].parent = ad.edit_bones[b['parent']]; ad.edit_bones[n].use_connect = bool(b.get('use_connect'))
bpy.ops.object.mode_set(mode='OBJECT')
# ---- los pesos ----
W = json.load(open(f'{DATA}/rigs/standard/weights.mixamo.json'))['weights']
for n, lst in W.items():
    vg = ob.vertex_groups.get(n) or ob.vertex_groups.new(name=n)
    for i, w in lst:
        if i in nuevo: vg.add([nuevo[i]], float(w), 'REPLACE')
# (los pesos del archivo no suman 1 en cada punto: MakeHuman los normaliza al cargarlos; aquí también, solo entre huesos)
huesos_g = {ob.vertex_groups[n].index for n in W if ob.vertex_groups.get(n)}
for v in me.vertices:
    gs = [g for g in v.groups if g.group in huesos_g and g.weight > 0]; t = sum(g.weight for g in gs)
    if t > 0:
        for g in gs: g.weight = g.weight / t
# (los ojos, dientes y lengua van con la cabeza)
cab = ob.vertex_groups.get('mixamorig:Head')
for g in QUEDA[1:]:
    cab.add([nuevo[i] for i in gv.get(g, ()) if i in nuevo], 1.0, 'REPLACE')
ob.parent = arm; md = ob.modifiers.new('esqueleto', 'ARMATURE'); md.object = arm
zs = [v.co.z for v in me.vertices]
print('alto:', round(max(zs) - min(zs), 3), 'm; huesos:', len(ad.bones), '; grupos con peso:', len(W))
# (y un .blend al lado: guarda los grupos del cuerpo y de las ayudas y la malla sin cortar por las costuras de la textura)
bpy.ops.wm.save_as_mainfile(filepath=os.path.splitext(SAL)[0] + '.blend')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=False)
print('exportado', SAL)
