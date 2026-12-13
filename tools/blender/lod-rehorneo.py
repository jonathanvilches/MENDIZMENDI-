# Versión ligera de un personaje de Meshy con la textura horneada de nuevo (tools/meshy-lod-rehorneo.mjs la llama).
# Los de Meshy traen la textura en cientos de islas: el 91 % de los vértices está en una costura y, sin romper la textura,
# la malla no baja de ~18.000 triángulos. Aquí la malla se simplifica sin mirar la textura, se desenvuelve de nuevo y se
# hornea el color del modelo de cerca sobre ella. Solo sale la malla quieta (vértices en el espacio del glTF, normales,
# coordenadas de textura y triángulos) y la imagen: el esqueleto, los pesos y las animaciones los pone el script de Node,
# del original, para no tocar los huesos (los gestos y el agarre del juego cuentan con sus ejes).
# Uso: blender -b -P lod-rehorneo.py -- entrada.glb salida_prefijo triangulos px
import bpy, sys, struct, json, os
a = sys.argv[sys.argv.index('--') + 1:]
ENT, SAL, TRIS, PX = a[0], a[1], int(a[2]), int(a[3])
LIGERA = a[4] if len(a) > 4 else ''   # (la malla ligera ya simplificada: tools/meshy-lod-rehorneo.mjs con MO=1)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ENT)
sc = bpy.context.scene
for o in sc.objects:
    if o.type == 'ARMATURE': o.data.pose_position = 'REST'
ms = [o for o in sc.objects if o.type == 'MESH']
hi = max(ms, key=lambda o: len(o.data.polygons))
# (el de cerca, sin su esqueleto, como la ligera: los dos en la postura de unión. Con el esqueleto en reposo, la postura de reposo
# de Blender no era del todo la de unión y, donde la ligera es igual que la de cerca —la cara—, el rayo caía en otra pieza: el cuello
# de la camisa o el pelo, y la abuela salía con manchas en la barbilla y la frente)
if not os.environ.get('CON_ESQUELETO_CERCA'):   # (CON_ESQUELETO_CERCA=1: como antes)
    for m in list(hi.modifiers):
        if m.type == 'ARMATURE': hi.modifiers.remove(m)
for o in ms:
    if o is not hi: o.hide_render = True
# la copia que se simplifica, sin el esqueleto (o la ya simplificada, que llega en el mismo espacio que el de cerca)
if LIGERA:
    antes = set(sc.objects); bpy.ops.import_scene.gltf(filepath=LIGERA)
    for o in sc.objects:
        if o.type == 'ARMATURE': o.data.pose_position = 'REST'
    nuevos = [o for o in sc.objects if o not in antes and o.type == 'MESH']; lo = max(nuevos, key=lambda o: len(o.data.polygons)); lo.name = 'ligera'
    for o in nuevos:
        if o is not lo: o.hide_render = True
else:
    lo = hi.copy(); lo.data = hi.data.copy(); lo.name = 'ligera'; sc.collection.objects.link(lo)
for m in list(lo.modifiers): lo.modifiers.remove(m)
bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = lo; lo.select_set(True)
# (el importador deja los vértices de cada costura de la textura separados: el 91 % en estos modelos. Sin fundirlos, la
# malla se simplificaba a trozos sueltos y el desenvolvido daba una isla por triángulo)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=max(lo.dimensions) * 1e-5); bpy.ops.object.mode_set(mode='OBJECT')
n0 = sum(len(p.vertices) - 2 for p in lo.data.polygons)
d = lo.modifiers.new('simplifica', 'DECIMATE'); d.ratio = 1.0 if LIGERA else min(1.0, TRIS / n0); d.use_collapse_triangulate = True
bpy.ops.object.modifier_apply(modifier=d.name)
# textura nueva: se quitan las coordenadas viejas y se desenvuelve
while lo.data.uv_layers: lo.data.uv_layers.remove(lo.data.uv_layers[0])
lo.data.uv_layers.new(name='UV')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
# (MARGEN: lo que se separan los trozos de la textura. Con 0,004, a 512 px quedaban 2 px entre trozo y trozo y, al reducir la textura,
# el color del pelo o del cuello de la camisa se colaba en la cara: a la abuela le salían manchas blancas en la barbilla)
MARGEN = float(os.environ.get('MARGEN', 0.004))
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=MARGEN, area_weight=0.0)
# (CARA_UV=n: los trozos de la cabeza, n veces más grandes en la textura antes de empaquetar. Repartida por igual, a la cara
# le tocaban unos 30 px de la textura de 512 y salía borrosa y sin sonrisa; la ropa, de un color, no lo necesita)
if float(os.environ.get('CARA_UV', 0)) > 0:
    import bmesh
    bm = bmesh.from_edit_mesh(lo.data); capa = bm.loops.layers.uv.active; f_ = float(os.environ['CARA_UV'])
    zf = [(lo.matrix_world @ f.calc_center_median()).z for f in bm.faces]; zc0, zc1 = min(zf), max(zf); zc = zc0 + 0.84 * (zc1 - zc0)
    for f, z in zip(bm.faces, zf):
        if z >= zc:
            for l in f.loops: l[capa].uv *= f_
    bmesh.update_edit_mesh(lo.data)
bpy.ops.uv.pack_islands(margin=MARGEN)
bpy.ops.object.mode_set(mode='OBJECT')
img = bpy.data.images.new('horneada', PX, PX, alpha=False)
mat = bpy.data.materials.new('horneada'); mat.use_nodes = True
nt = mat.node_tree; tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img; nt.nodes.active = tex
lo.data.materials.clear(); lo.data.materials.append(mat)
# el de cerca, sin metal (el color difuso sale entero)
for s in hi.material_slots:
    if s.material and s.material.use_nodes:
        for n in s.material.node_tree.nodes:
            if n.type == 'BSDF_PRINCIPLED': n.inputs['Metallic'].default_value = 0.0
            if n.type == 'TEX_IMAGE' and os.environ.get('TEX_CERCANA'): n.interpolation = 'Closest'
# y una copia suya toda blanca y emisiva: horneada, dice dónde ha acertado el rayo (blanco) y dónde no (negro)
blanco = bpy.data.materials.new('acierto'); blanco.use_nodes = True; bn = blanco.node_tree
for n in list(bn.nodes): bn.nodes.remove(n)
em = bn.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 1.0; em.inputs['Color'].default_value = (1, 1, 1, 1)
out = bn.nodes.new('ShaderNodeOutputMaterial'); bn.links.new(em.outputs[0], out.inputs[0])
propios = [s.material for s in hi.material_slots]
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 4
bk = sc.render.bake; bk.use_selected_to_active = True; bk.use_pass_direct = False; bk.use_pass_indirect = False; bk.use_pass_color = True; bk.margin = 0
# (las distancias del horneado, en metros del mundo: el esqueleto de Meshy va a escala 0,01 y las medidas del objeto
# salían cien veces mayores; los rayos salían de lejos, chocaban con los brazos y dejaban manchas negras)
from mathutils import Vector
import numpy as np
zs = [(hi.matrix_world @ Vector(c)).z for c in hi.bound_box]; h = max(zs) - min(zs)
# (las distancias, en las medidas del propio objeto (RAYO_MUNDO=1, como antes) —Blender alarga el rayo en su espacio, no en el del mundo—: con
# los de Meshy a escala 0,01, el rayo de «1,2 cm» medía 0,2 mm y, donde la ligera es igual que la de cerca, fallaba la mitad de las
# veces; lo que quedaba sin pintar se rellenaba con el color de al lado: las manchas de la cara de la abuela)
if not os.environ.get('RAYO_MUNDO'): h = h / max(1e-9, hi.matrix_world.to_scale().z)
bpy.ops.object.select_all(action='DESELECT'); hi.hide_render = False; hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active = lo
def hornea(tipo, extr):
    bk.cage_extrusion = h * extr; bk.max_ray_distance = h * extr * 2.2
    if tipo == 'EMIT': bpy.ops.object.bake(type='EMIT')
    else: bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'})
    a = np.empty(PX * PX * 4, dtype=np.float32); img.pixels.foreach_get(a); return a.reshape(PX, PX, 4)[:, :, :3].copy()
# varias pasadas: la malla simplificada queda en algunos sitios por dentro del modelo de cerca y el rayo corto no lo
# encontraba (manchas negras en el pantalón blanco del juez). Cada pasada, con más alcance, solo rellena lo que falta;
# la corta va primero porque es la que no se equivoca de pieza (un brazo junto al cuerpo)
res = np.zeros((PX, PX, 3), np.float32); lleno = np.zeros((PX, PX), bool)
# (RAYO_CORTO=1: antes, una pasada de rayo muy corto, 4 mm por cada metro de alto: donde la ligera coincide con la de cerca —la cara,
# que se queda como estaba— el rayo de 1,2 cm llegaba a chocar con el cuello de la camisa y a la abuela le salían manchas blancas en la
# barbilla y oscuras en el cuello)
RC = os.environ.get('RAYO_CORTO'); RC = (0.004 if RC == '1' else float(RC)) if RC else 0
for extr in ((RC,) if RC else ()) + (0.012, 0.03, 0.06, 0.1):
    c = hornea('DIFFUSE', extr)
    for s, m in zip(hi.material_slots, propios): s.material = blanco
    m_ = hornea('EMIT', extr)[:, :, 0] > 0.5
    for s, m in zip(hi.material_slots, propios): s.material = m
    nuevo = m_ & ~lleno; res[nuevo] = c[nuevo]; lleno |= nuevo
    print('PASADA', extr, 'acierto', round(float(m_.mean()) * 100, 1), '% lleno', round(float(lleno.mean()) * 100, 1), '%')
if os.environ.get('MASCARA'):   # (para depurar: lo acertado en blanco y lo que se rellena en rojo)
    mk = np.zeros((PX, PX, 4), np.float32); mk[:, :, 3] = 1; mk[lleno, :3] = 1; mk[~lleno, 0] = 1
    im2 = bpy.data.images.new('mascara', PX, PX, alpha=False); im2.pixels.foreach_set(mk.ravel()); im2.filepath_raw = SAL + '-mascara.png'; im2.file_format = 'PNG'; im2.save()
# lo que quede (fuera de las piezas o algún hueco), con el color de lo más cercano ya horneado (12 vueltas, como el margen)
for _ in range(max(12, int(MARGEN * PX * 0.6) + 2)):
    if lleno.all(): break
    acc = np.zeros_like(res); n = np.zeros((PX, PX), np.float32)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
        sh = np.roll(np.roll(lleno, dy, 0), dx, 1); acc += np.roll(np.roll(res, dy, 0), dx, 1) * sh[:, :, None]; n += sh
    nuevo = ~lleno & (n > 0); res[nuevo] = acc[nuevo] / n[nuevo][:, None]; lleno |= nuevo
px = np.ones((PX, PX, 4), np.float32); px[:, :, :3] = res; img.pixels.foreach_set(px.ravel())
img.filepath_raw = SAL + '.png'; img.file_format = 'PNG'; img.save()
# la malla, por esquinas (cada esquina con su coordenada de textura), en el espacio del glTF (Y arriba)
me = lo.data; me.calc_loop_triangles()
uv = me.uv_layers.active.data; clave = {}; P = []; N = []; T = []; I = []
for tri in me.loop_triangles:
    for li, vi in zip(tri.loops, tri.vertices):
        u = uv[li].uv; k = (vi, round(u[0], 5), round(u[1], 5))
        if k not in clave:
            clave[k] = len(P) // 3; co = me.vertices[vi].co; no = me.vertices[vi].normal
            P += [co.x, co.z, -co.y]; N += [no.x, no.z, -no.y]; T += [u[0], 1 - u[1]]
        I.append(clave[k])
# (Blender pone los vértices con la postura de unión del esqueleto aplicada, no como están en el glTF, que además los
# guarda cuantizados: se escribe también la caja del de cerca, en el mismo espacio, y el script de Node la casa con la
# del original para devolver la ligera a su sitio)
hv = [(v.co.x, v.co.z, -v.co.y) for v in hi.data.vertices]
caja = [min(c[k] for c in hv) for k in range(3)] + [max(c[k] for c in hv) for k in range(3)]
with open(SAL + '.bin', 'wb') as f:
    f.write(struct.pack('<III', len(P) // 3, len(I), 0)); f.write(struct.pack('<6f', *caja)); f.write(struct.pack(f'<{len(P)}f', *P)); f.write(struct.pack(f'<{len(N)}f', *N))
    f.write(struct.pack(f'<{len(T)}f', *T)); f.write(struct.pack(f'<{len(I)}I', *I))
print('LIGERA', n0, '->', len(I) // 3, 'triángulos,', len(P) // 3, 'vértices')
