# EL ESQUELETO DEL HOMBRO, COLOCADO SEGÚN LA ANATOMÍA (1 dic 2026; el autor: «fijándote primero en la biomecánica
# articular de los huesos y luego ya pasas a todo el tema de los músculos»). Primer paso del hombro nuevo: solo huesos.
#
# Las marcas se miden en la figura:
#  - ESCOTADURA DEL ESTERNÓN: en el centro, donde el perfil de delante deja de ser pecho y empieza el cuello (la piel se
#    ha retirado 4 cm respecto al pecho a la altura de los hombros). La articulación esternoclavicular (SC) está a 2,5 cm del
#    centro y 3 cm por detrás de la piel. (La clavícula de Meshy salía de detrás del cuello.)
#  - ACROMION: en el contorno de arriba del hombro, visto de frente, donde acaba la cuesta del trapecio y empieza la curva
#    del hombro (la pendiente pasa de 40°); el hueso, 1,5 cm por debajo de la piel. La acromioclavicular (AC), 2 cm hacia
#    dentro de su punta.
#  - CABEZA DEL HÚMERO (GH): 4 cm por debajo de lo alto del acromion y 1,5 cm hacia dentro de su punta, a media
#    profundidad del hombro (en una persona, la glena queda bajo el acromion). El giro de Meshy estaba 4 cm más abajo.
#  - OMÓPLATO: la paleta sobre las costillas, 2,5 cm por debajo de la piel de la espalda: ángulo de arriba a la altura de
#    la AC, punta de abajo 17 cm más abajo, borde de dentro a 7 cm de la columna; la espina sube del borde de dentro al
#    acromion.
#
# Huesos: Shoulder (la clavícula) de SC a AC; Scapula (nuevo) de AC a GH, hijo de la clavícula; Arm (el húmero) cuelga del
# omóplato y nace en GH, igual que su hueso de giro. Las marcas se guardan en el esqueleto ('marcas_hombro') para los
# pasos siguientes (músculos y piel). La piel no se toca aquí.
# Uso: python tools/blender/hombro-huesos.py -- entrada.glb salida.glb
import bpy, sys, os, math, json
import numpy as np
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
ENT, SAL = a[0], a[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); AW = arm.matrix_world; AWi = AW.inverted()
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.data.bones) else ''
ob = max((o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)), key=lambda o: len(o.data.vertices))
X = np.array([list(ob.matrix_world @ v.co) for v in ob.data.vertices])
CU = np.zeros(len(X), bool)
for p in ob.data.polygons:
    m_ = ob.data.materials[p.material_index]
    if m_ and m_.name == 'cuerpo': CU[list(p.vertices)] = True
DEL = np.array([0, -1.0, 0])
if (AW.to_3x3() @ Vector((0, -1, 0))).y > 0: DEL = -DEL
B = arm.data.bones
J = lambda n: np.array(AW @ B[pre + n].head_local)
sp2 = J('Spine2'); zA = (J('LeftArm')[2] + J('RightArm')[2]) / 2
# escotadura del esternón
perfil = []
for z in np.arange(zA - 0.02, zA + 0.16, 0.005):
    m = (np.abs(X[:, 0] - sp2[0]) < 0.012) & (np.abs(X[:, 2] - z) < 0.004) & CU
    if m.any(): perfil.append((z, (X[m] @ DEL).max()))
zE, fE = next(((z, f) for z, f in perfil if f < perfil[0][1] - 0.04), perfil[len(perfil) // 2])
MARCAS = {}
for lado in ('Left', 'Right'):
    A0 = J(lado + 'Arm'); s = np.sign(A0[0]); y0 = A0[1]
    # contorno de arriba en el plano frontal por el hombro: x hacia fuera -> z más alta (solo tronco: por debajo del cuello)
    cont = []
    for k in range(0, 30):
        x = sp2[0] + s * (0.10 + 0.01 * k)
        m = (np.abs(X[:, 0] - x) < 0.005) & (np.abs(X[:, 1] - y0) < 0.03) & (X[:, 2] < zE + 0.08) & (X[:, 2] > zA - 0.3) & CU
        if m.any(): cont.append((x, X[m, 2].max()))
    acr = None
    for (x1, z1), (x2, z2) in zip(cont, cont[1:]):
        if abs(x1 - sp2[0]) > abs(A0[0] - sp2[0]) - 0.02 and math.degrees(math.atan2(z1 - z2, 0.01)) > 40: acr = (x1, z1); break
    if acr is None: acr = (A0[0] - s * 0.01, A0[2] + 0.09)
    x_acr, z_piel = acr; z_acr = z_piel - 0.015
    # (profundidad media del hombro a la altura del acromion)
    m = (np.abs(X[:, 0] - (x_acr - s * 0.015)) < 0.01) & (np.abs(X[:, 2] - (z_acr - 0.04)) < 0.01) & CU
    yd, yt = X[m, 1].min(), X[m, 1].max(); y_med = (yd + yt) / 2
    GH = np.array([x_acr - s * 0.015, y_med, z_acr - 0.04])
    AC = np.array([x_acr - s * 0.02, y_med - DEL[1] * 0.005, z_acr - 0.005])
    SC = np.array([sp2[0] + s * 0.025, 0, zE]) + DEL * (fE - 0.03); SC[1] = SC[1] if DEL[1] else SC[1]
    # la paleta: 2,5 cm por debajo de la piel de la espalda
    def espalda(x, z):
        m = (np.abs(X[:, 0] - x) < 0.01) & (np.abs(X[:, 2] - z) < 0.01) & CU
        yb = (X[m] @ -DEL).max() if m.any() else (y_med * -DEL[1] + 0.08)
        return np.array([x, 0, z]) - DEL * (yb - 0.025)
    sup = espalda(sp2[0] + s * 0.075, AC[2] - 0.01); inf = espalda(sp2[0] + s * 0.095, AC[2] - 0.17)
    raiz = espalda(sp2[0] + s * 0.07, AC[2] - 0.045)
    MARCAS[lado] = dict(SC=SC.tolist(), AC=AC.tolist(), GH=GH.tolist(), acromion=[float(x_acr), float(AC[1]), float(z_acr)], angulo_sup=sup.tolist(), angulo_inf=inf.tolist(), raiz_espina=raiz.tolist(),
                        codo=J(lado + 'ForeArm').tolist())
    print(f'{lado}: SC {np.round(SC, 3)}  AC {np.round(AC, 3)}  GH {np.round(GH, 3)} (Meshy {np.round(A0, 3)})  acromion x {x_acr:.3f} z {z_acr:.3f}  clavícula {np.linalg.norm(AC - SC) * 100:.1f} cm')
bpy.context.view_layer.objects.active = arm; arm.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); eb = arm.data.edit_bones
L_ = lambda p: AWi @ Vector(p)
for lado, M in MARCAS.items():
    sh, ar_, tw = eb[pre + lado + 'Shoulder'], eb[pre + lado + 'Arm'], eb.get(pre + lado + 'ArmTwist')
    sh.use_connect = False; ar_.use_connect = False
    for ch_ in list(sh.children): ch_.use_connect = False
    sh.head = L_(M['SC']); sh.tail = L_(M['AC']); sh.roll = 0.0
    sc_ = eb.get(pre + lado + 'Scapula') or eb.new(pre + lado + 'Scapula')
    sc_.head = L_(M['AC']); sc_.tail = L_(M['GH']); sc_.roll = 0.0; sc_.parent = sh; sc_.use_deform = True; sc_.use_connect = False
    ar_.parent = sc_; ar_.head = L_(M['GH'])
    if tw: tw.head = L_(M['GH']); tw.tail = ar_.head.lerp(ar_.tail, 0.5); tw.roll = ar_.roll
bpy.ops.object.mode_set(mode='OBJECT')
arm['marcas_hombro'] = json.dumps({l: {k: [float(x) for x in v] for k, v in M.items()} for l, M in MARCAS.items()})
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=False, export_extras=True, export_morph=True, export_morph_normal=False, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
