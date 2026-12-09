# PASAR LOS MOVIMIENTOS A OTRO ESQUELETO (1 dic 2026). Los movimientos del pelotari del juego (los golpes reales sacados de
# vídeo, la carrera, el andar...) están hechos sobre su esqueleto, con su postura de reposo. Otro esqueleto con los mismos
# nombres de huesos (los de Mixamo) pero con otra postura de reposo —el del cuerpo nuevo: sus huesos apuntan algo distinto
# y tiene dedos y huesos de giro— no puede usar esos giros tal cual: el brazo acabaría torcido. Aquí, fotograma a fotograma
# y hueso a hueso desde la cadera, cada hueso del nuevo hace el mismo giro en el mundo, respecto a su reposo, que el del
# viejo; y la cadera se mueve lo mismo, escalado a la altura de la cadera del nuevo. Los huesos que el viejo no tiene se
# quedan en reposo, salvo los dedos: el viejo no tenía y en reposo están estirados, rígidos; van algo doblados, como una
# mano relajada (el autor: «el movimiento de la mano»).
# Uso: [NOMBRES=viejo=nuevo,...] [CONSERVAR=1] python tools/blender/pasar-animaciones.py -- origen.glb (con animaciones, sin meshopt) destino.glb salida.glb [clips]
import bpy, sys, os, math
from mathutils import Matrix, Quaternion, Vector
a = sys.argv[sys.argv.index('--') + 1:]
ORIG, DEST, SAL = a[0], a[1], a[2]; SOLO = a[3].split(',') if len(a) > 3 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ORIG)
S = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); S.name = 'origen'
for o in [o for o in bpy.data.objects if o.type == 'MESH']: bpy.data.objects.remove(o, do_unlink=True)
acciones = [ac for ac in bpy.data.actions if SOLO is None or ac.name in SOLO]
for ac in acciones: ac.name = 'orig_' + ac.name
antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=DEST)
T = next(o for o in bpy.data.objects if o not in antes and o.type == 'ARMATURE')
CONSERVAR = os.environ.get('CONSERVAR') == '1'
for ac in list(bpy.data.actions):
    if not ac.name.startswith('orig_') and not CONSERVAR: bpy.data.actions.remove(ac)
if CONSERVAR:
    T.animation_data_create()
    for tr in list(T.animation_data.nla_tracks): T.animation_data.nla_tracks.remove(tr)
    guardar = [ac for ac in bpy.data.actions if not ac.name.startswith('orig_')]
    print('clips que ya tenía:', len(guardar))
nombre = lambda n: n.split(':')[-1]
# (el esqueleto de Meshy sin pasar a Mixamo: su espalda Spine02 > Spine01 > Spine es la Spine > Spine1 > Spine2 de Mixamo,
# y neck es Neck. Así se pasan tal cual las animaciones que hace Meshy —beber, sentarse, celebrar...—)
MESHY = {'Spine02': 'Spine', 'Spine01': 'Spine1', 'Spine': 'Spine2', 'neck': 'Neck', 'head_end': 'HeadTop_End', 'headfront': 'HeadFront'}
es_meshy = any(nombre(b.name) == 'Spine02' for b in S.pose.bones)
SB = {(MESHY.get(nombre(b.name), nombre(b.name)) if es_meshy else nombre(b.name)): b for b in S.pose.bones}
if es_meshy: print('origen con el esqueleto de Meshy: nombres pasados a los de Mixamo')
# (los movimientos de Meshy —beber, aplaudir, secarse el sudor...— llevan la mano a un sitio concreto del cuerpo: ahí el
# brazo y el antebrazo apuntan además adonde apuntan en el origen. DIRECCION=0 lo quita)
DIRECCION = set() if os.environ.get('DIRECCION') == '0' or not es_meshy else {l + p for l in ('Left', 'Right') for p in ('Arm', 'ForeArm')}
# (NOMBRES=viejo=nuevo,...: el nombre que lleva cada clip en el juego. CONSERVAR=1: los clips que ya tiene el destino se
# quedan, para ir añadiendo clips de varios archivos)
REN = dict(x.split('=') for x in os.environ.get('NOMBRES', '').split(',') if '=' in x)
for pb in T.pose.bones: pb.rotation_mode = 'QUATERNION'
for pb in S.pose.bones: pb.rotation_mode = 'QUATERNION'
Sw = S.matrix_world.to_quaternion(); Tw = T.matrix_world.to_quaternion()
# (el orden: cada hueso después de su padre)
orden = []
def baja(b):
    orden.append(b)
    for c in b.children: baja(c)
for b in T.data.bones:
    if b.parent is None: baja(b)
# (la altura de la cadera de cada uno, para escalar su recorrido)
hS = (S.matrix_world @ S.data.bones[next(n for n in S.data.bones.keys() if nombre(n) == 'Hips')].head_local).z
hT = (T.matrix_world @ T.data.bones[next(n for n in T.data.bones.keys() if nombre(n) == 'Hips')].head_local).z
k_alto = hT / hS
print(f'cadera: origen {hS:.3f} m, destino {hT:.3f} m; escala {k_alto:.3f}')
# (la mano relajada: cada falange doblada hacia la palma, sobre el eje que va del meñique al índice, y el pulgar algo
# hacia dentro. El ángulo de cada una, en su propio espacio de hueso)
RELAJADA = {1: 18.0, 2: 24.0, 3: 14.0}; PULGAR = {1: 6.0, 2: 10.0, 3: 8.0}
# (EL SENTIDO: hacia la palma. Se mide en la propia mano —la piel que va con el hueso de la mano, su plano, y la palma es el
# lado del pulgar— y cada falange gira hacia ese lado. Antes iba con un signo fijo por lado y los dedos se doblaban hacia
# el dorso, al revés: el autor, 1 dic: «en vez de hacer pinza, los dedos se tuercen al revés»)
import numpy as np
def palma_de(lado, mano, t1):
    Mi = T.matrix_world.inverted(); pts = []
    for o in bpy.data.objects:
        if o.type != 'MESH' or o.parent != T and not any(m.type == 'ARMATURE' and m.object == T for m in o.modifiers): continue
        g = o.vertex_groups.get(mano.name)
        if not g: continue
        Mo = Mi @ o.matrix_world
        pts += [list(Mo @ v.co) for v in o.data.vertices if any(x.group == g.index and x.weight > 0.6 for x in v.groups)]
    if len(pts) < 20: return None
    P_ = np.array(pts); c_ = P_.mean(0); n_ = Vector(np.linalg.svd(P_ - c_)[2][2])
    return n_ if n_.dot(t1.head_local - Vector(c_)) > 0 else -n_
dedo_rot = {}
for lado in ('Left', 'Right'):
    i1 = next((b for b in T.data.bones if nombre(b.name) == lado + 'HandIndex1'), None); p1 = next((b for b in T.data.bones if nombre(b.name) == lado + 'HandPinky1'), None)
    mano = next((b for b in T.data.bones if nombre(b.name) == lado + 'Hand'), None); t1 = next((b for b in T.data.bones if nombre(b.name) == lado + 'HandThumb1'), None)
    if not (i1 and p1 and mano and t1): continue
    pal = (i1.head_local - p1.head_local).normalized(); nP = palma_de(lado, mano, t1)
    if nP is None: print('sin palma medida en', lado); continue
    for b in T.data.bones:
        n = nombre(b.name)
        if not n.startswith(lado + 'Hand') or n == lado + 'Hand' or not n[-1].isdigit(): continue
        k = int(n[-1])
        if 'Thumb' in n: ang = PULGAR.get(k, 0); eje = (mano.tail_local - mano.head_local).normalized()
        else: ang = RELAJADA.get(k, 0); eje = pal
        f = (b.tail_local - b.head_local).normalized(); sg = 1 if eje.cross(f).dot(nP) > 0 else -1
        if ang: dedo_rot[b.name] = Quaternion(b.matrix_local.to_quaternion().inverted() @ eje, math.radians(ang * sg))
print('dedos relajados:', len(dedo_rot))
# LA MANO DONDE TOCA (9 dic). Los brazos de cada esqueleto miden distinto —el nuestro, 7 cm más—, y aun apuntando igual la
# mano no acaba donde en el origen: al beber, la botella se queda junto a la oreja y no en la boca. En los fotogramas en
# que, en el origen, la mano está junto a la cabeza (beber, secarse el sudor) o junto a la otra mano (aplaudir, secarse
# las manos), se lleva la mano del nuevo a ese mismo sitio —respecto a su cabeza, o entre sus dos manos— doblando el codo
# lo justo (con el codo hacia donde ya iba), y la mano conserva su giro. Entra y sale poco a poco según la distancia.
# CONTACTO=1: en todos los clips de este archivo; CONTACTO=clip1,clip2: solo en esos; sin poner: en ninguno
TB = {nombre(b.name): b for b in T.data.bones}
_c = os.environ.get('CONTACTO', '')
CONTACTO = set() if not _c or not all(k in SB for k in ('Head', 'LeftHand', 'RightHand')) else ({ac.name[5:] for ac in acciones} if _c == '1' else set(_c.split(',')))
Tq = Tw.inverted()
def suave(a, b, x):
    u = min(1.0, max(0.0, (x - a) / (b - a))); return u * u * (3 - 2 * u)
def ik(l, G, M):
    bA, bB, bC = TB[l + 'Arm'], TB[l + 'ForeArm'], TB[l + 'Hand']
    A = M[bA.name].to_translation(); B = M[bB.name].to_translation(); C = M[bC.name].to_translation()
    l1 = (B - A).length; l2 = (C - B).length; v = G - A
    d = min(max(v.length, abs(l1 - l2) + 1e-3), l1 + l2 - 1e-3); u = v.normalized()
    x = (l1 * l1 + d * d - l2 * l2) / (2 * d); h = math.sqrt(max(0.0, l1 * l1 - x * x))
    p = (B - A) - u * (B - A).dot(u)
    if p.length < 1e-6: p = u.orthogonal()
    p.normalize()
    B2 = A + u * x + p * h; G2 = A + u * d
    qA = (B - A).rotation_difference(B2 - A)
    C1 = B2 + qA @ (C - B); qB = (C1 - B2).rotation_difference(G2 - B2)
    return {bA.name: qA @ M[bA.name].to_quaternion(), bB.name: qB @ qA @ M[bB.name].to_quaternion(), bC.name: M[bC.name].to_quaternion()}
def contacto(M):
    pS = lambda n: S.matrix_world @ SB[n].head
    pT = lambda n: M[TB[n].name].to_translation()
    hS = pS('Head'); mS = {l: pS(l + 'Hand') for l in ('Left', 'Right')}; hT = pT('Head')
    meta = {l: pT(l + 'Hand') for l in mS}; ini = dict(meta)
    for l in meta:
        w = suave(0.34, 0.24, (mS[l] - hS).length)
        if w > 0: meta[l] = meta[l].lerp(hT + Tq @ (mS[l] - hS), w)
    w = suave(0.26, 0.14, (mS['Right'] - mS['Left']).length)
    if w > 0:
        mid = (meta['Left'] + meta['Right']) / 2; med = Tq @ (mS['Right'] - mS['Left']) / 2
        meta['Right'] = meta['Right'].lerp(mid + med, w); meta['Left'] = meta['Left'].lerp(mid - med, w)
    giros = {}
    for l, G in meta.items():
        if (G - ini[l]).length > 1e-4: giros.update(ik(l, G, M))
    return giros
sc = bpy.context.scene
T.animation_data_create(); S.animation_data_create()
for tr in list(S.animation_data.nla_tracks): S.animation_data.nla_tracks.remove(tr)
for tr in list(T.animation_data.nla_tracks): T.animation_data.nla_tracks.remove(tr)
for ac in acciones:
    S.animation_data.action = ac
    f0, f1 = [int(round(x)) for x in ac.frame_range]
    nuevo = bpy.data.actions.new(REN.get(ac.name[5:], ac.name[5:])); T.animation_data.action = nuevo
    pistas = {}
    for f in range(f0, f1 + 1):
        sc.frame_set(f)
        M = {}   # (matrices del nuevo en el espacio de su esqueleto, ya colocadas)
        for b in orden:
            pb = T.pose.bones[b.name]; n = nombre(b.name)
            L = (b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local
            Mp = M[b.parent.name] if b.parent else Matrix.Identity(4)
            if n in SB:
                sp = SB[n]
                # (el giro del hueso viejo en el mundo, respecto a su reposo)
                D = (Sw @ sp.matrix.to_quaternion()) @ (Sw @ sp.bone.matrix_local.to_quaternion()).inverted()
                Rw = D @ (Tw @ b.matrix_local.to_quaternion())
                if DIRECCION and n in DIRECCION:
                    # (y además apunta adonde apunta el viejo: el brazo y el antebrazo de cada uno están en reposo
                    # distinto —el de Meshy, con el codo doblado hacia delante; el nuestro, casi estirado—, y con solo
                    # el mismo giro el codo del nuevo se queda corto: al beber, la mano a 32 cm de la cabeza en vez de
                    # 17 y la botella no llega a la boca. El giro sobre su propio eje sigue siendo el del viejo)
                    dS_ = (Sw @ sp.matrix.to_quaternion()) @ Vector((0, 1, 0)); dT_ = Rw @ Vector((0, 1, 0))
                    Rw = dT_.rotation_difference(dS_) @ Rw
                Ra = Tw.inverted() @ Rw
                base_rot = ((Mp @ L).to_quaternion()).inverted() @ Ra
            else:
                base_rot = dedo_rot.get(b.name, Quaternion())
            loc = Vector()
            if n == 'Hips':
                # (su sitio: el desplazamiento del viejo desde su reposo, en el mundo, escalado)
                dS = (S.matrix_world @ sp.matrix.to_translation()) - (S.matrix_world @ sp.bone.matrix_local.to_translation())
                destino_ = T.matrix_world.inverted() @ ((T.matrix_world @ b.matrix_local.to_translation()) + dS * k_alto)
                loc = b.matrix_local.to_quaternion().inverted() @ (destino_ - b.matrix_local.to_translation())
            M[b.name] = Mp @ L @ (Matrix.Translation(loc) @ base_rot.to_matrix().to_4x4())
            pistas.setdefault(b.name, []).append([base_rot.copy(), loc.copy()])
        giros = contacto(M) if ac.name[5:] in CONTACTO else None
        if giros:
            # (con el brazo ya doblado, cada hueso se vuelve a colocar desde la cadera: los giros nuevos, respecto a su padre)
            for b in orden:
                L = (b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local
                Mp = M[b.parent.name] if b.parent else Matrix.Identity(4)
                q, loc = pistas[b.name][-1]
                if b.name in giros:
                    q = ((Mp @ L).to_quaternion()).inverted() @ giros[b.name]; pistas[b.name][-1][0] = q.copy()
                M[b.name] = Mp @ L @ (Matrix.Translation(loc) @ q.to_matrix().to_4x4())
    # SIN SALTOS (el autor, 1 dic: «que todos los movimientos de golpeo sean fluidos, que no haya parones ni nada»). En
    # algunos golpes sacados de vídeo, un hueso del brazo da de golpe media vuelta sobre su propio eje —en el gancho, el brazo
    # entero, con el antebrazo y la mano, gira 177° en un solo fotograma sin apenas cambiar de dirección—: con el codo casi
    # estirado, el programa que sacó el movimiento no supo hacia qué lado iba el giro, y a veces salta y vuelve unos
    # fotogramas después. Aquí, en cada hueso del brazo y de la mano, se mide lo que gira sobre su eje de un fotograma al
    # siguiente; cada salto de 70° o más se quita desde ese fotograma (si luego vuelve, ida y vuelta se anulan y no queda
    # nada), y lo que no haya vuelto al final se devuelve poco a poco en los 8 fotogramas siguientes al último salto (unos
    # 270 ms): el golpe acaba en la misma pose y enlaza igual con el siguiente. Hacia dónde apunta el hueso no se toca
    for bn, fr in pistas.items():
        nb_ = nombre(bn)
        if not any(x in nb_ for x in ('Arm', 'Hand')) or ('Hand' in nb_ and nb_[-1].isdigit()): continue
        n_ = len(fr); corr = [0.0] * n_; hechos = []; c_ = 0.0; ult = None
        for i in range(1, n_):
            d = fr[i - 1][0].inverted() @ fr[i][0]
            if d.w < 0: d = -d
            ang = 2 * math.atan2(d.y, d.w)
            if abs(ang) >= math.radians(70): c_ += ang; ult = i; hechos.append((i, round(math.degrees(ang))))
            corr[i] = -c_
        if not hechos: continue
        N = min(8, n_ - ult)
        for k in range(ult, n_):
            u = min(1.0, (k - ult) / N); u = u * u * (3 - 2 * u); corr[k] += c_ * u
        for k in range(n_):
            if corr[k]: fr[k][0] = fr[k][0] @ Quaternion((0, 1, 0), corr[k])
        print(f'  {nuevo.name}: {nb_}, saltos quitados: {hechos}, devuelto al final: {round(math.degrees(c_))}°')
    # SIN PARONES NI TIRONES. Los golpes, sacados de vídeo, avanzan a trompicones: en el gancho el brazo gira 32° en un
    # fotograma, 5° en el siguiente y 36° en el otro —un frenazo en mitad del golpe—, y la mano da latigazos de un solo
    # fotograma. Cada pose se mezcla con la de antes y la de después (¼, ½, ¼), dos veces: la velocidad se reparte entre
    # fotogramas vecinos y el gesto sale continuo, sin perder recorrido. El primer y el último fotograma no se tocan: el
    # golpe empieza y acaba en la misma pose y enlaza igual con lo demás
    if nuevo.name.startswith('Real_'):
        for bn, fr in pistas.items():
            n_ = len(fr)
            if n_ < 5: continue
            for _ in range(2):
                qs = [x[0].copy() for x in fr]; ls = [x[1].copy() for x in fr]
                for k in range(1, n_ - 1):
                    c = qs[k]; a_ = qs[k - 1] if qs[k - 1].dot(c) >= 0 else -qs[k - 1]; b_ = qs[k + 1] if qs[k + 1].dot(c) >= 0 else -qs[k + 1]
                    m = Quaternion([(a_[j] + 2 * c[j] + b_[j]) / 4 for j in range(4)]); m.normalize()
                    fr[k][0] = m; fr[k][1] = (ls[k - 1] + 2 * ls[k] + ls[k + 1]) / 4
    for bn, fr in pistas.items():
        pb = T.pose.bones[bn]
        for k, (q, l) in enumerate(fr):
            pb.rotation_quaternion = q; pb.location = l
            pb.keyframe_insert('rotation_quaternion', frame=k + 1); pb.keyframe_insert('location', frame=k + 1)
    T.animation_data.action = None
    # (en una pista de NLA, para que el exportador la guarde como animación aparte)
    tr = T.animation_data.nla_tracks.new(); tr.name = nuevo.name; tr.strips.new(nuevo.name, 1, nuevo); tr.mute = True
    print(f'{nuevo.name}: {f1 - f0 + 1} fotogramas')
if CONSERVAR:
    for ac in guardar:
        tr = T.animation_data.nla_tracks.new(); tr.name = ac.name; st = tr.strips.new(ac.name, int(ac.frame_range[0]), ac); tr.mute = True
bpy.data.objects.remove(S, do_unlink=True)
for ac in [ac for ac in bpy.data.actions if ac.name.startswith('orig_')]: bpy.data.actions.remove(ac)
for pb in T.pose.bones: pb.rotation_quaternion = Quaternion(); pb.location = Vector()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
