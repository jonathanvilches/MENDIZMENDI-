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
NR = int(__import__('os').environ.get('ROTULAS', '7'))   # (rótulas: giran k/(NR+1) de la dirección del brazo)
FR = tuple((k + 1) / (NR + 1) for k in range(NR))
GAMMA = float(__import__('os').environ.get('GAMMA', '2.5'))
BLOQUE = __import__('os').environ.get('BLOQUE', '0') == '1'; T_BLOQUE = float(__import__('os').environ.get('T_BLOQUE', '0.03'))
DOBLADILLO = float(__import__('os').environ.get('DOBLADILLO', '0.095'))   # (el final de la manga, desde la cabeza del húmero)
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
F0 = {}   # (por malla y lado: cuánto seguía cada punto al brazo en la piel original)
for ob_ in [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)]:
    nom_ = {g.index: g.name for g in ob_.vertex_groups}
    for L_ in ('Left', 'Right'):
        f0 = np.zeros(len(ob_.data.vertices))
        for v in ob_.data.vertices:
            ws_ = {nom_[g.group]: g.weight for g in v.groups}
            a_ = ws_.get(f'{pre}{L_}Arm', 0) + ws_.get(f'{pre}{L_}ArmTwist', 0)
            t_ = sum(w for n, w in ws_.items() if re.search(r'(Spine|Spine1|Spine2|Neck)$', n) or n == f'{pre}{L_}Shoulder')
            f0[v.index] = a_ / (a_ + t_) if a_ + t_ > 1e-6 else 0.0
        F0[(ob_.name, L_)] = f0
TRONCO = re.compile(r'(Spine|Spine1|Spine2|Neck|{L}Shoulder)$')
for ob in [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)]:
    VG = ob.vertex_groups; MW = ob.matrix_world
    nombre = {g.index: g.name for g in VG}
    for L in ('Left', 'Right'):
        gh = AW @ arm.data.bones[pre + L + 'Arm'].head_local
        nombre = {g.index: g.name for g in VG}
        g_r = [VG.get(f'{pre}{L}Rotula{k}') or VG.new(name=f'{pre}{L}Rotula{k}') for k in range(1, NR + 1)]; nombre = {g.index: g.name for g in VG}
        es_brazo = lambda n: n in (f'{pre}{L}Arm', f'{pre}{L}ArmTwist')
        sm_ = lambda x0, x1, x: min(1.0, max(0.0, (x - x0) / (x1 - x0))) ** 2 * (3 - 2 * min(1.0, max(0.0, (x - x0) / (x1 - x0))))
        ax_b = (AW @ arm.data.bones[pre + L + 'ForeArm'].head_local) - gh; ax_b.normalize()
        es_tronco = lambda n: re.search(r'(Spine|Spine1|Spine2|Neck)$', n) is not None or n == f'{pre}{L}Shoulder'
        cambiados = 0
        for v in ob.data.vertices:
            if ((MW @ v.co) - gh).length > 0.22: continue
            ws = {nombre[g.group]: g.weight for g in v.groups if g.weight > 0}
            br = {n: w for n, w in ws.items() if es_brazo(n)}; tr = {n: w for n, w in ws.items() if es_tronco(n)}
            sa, st = sum(br.values()), sum(tr.values())
            if sa < 0.01: continue
            dv0 = (MW @ v.co) - gh; tv = dv0.dot(ax_b)
            if st < 0.01 and not (BLOQUE and tv < DOBLADILLO and dv0.length < 0.16): continue
            m = sa + st; f = sa / m
            # (el hombro firme: el casquete sigue al brazo bastante menos de lo que decía el reparto —f elevado a GAMMA—; junto a
            # donde nace el brazo, casi entero. El autor: «esa parte del hombro, en este tipo de movimientos, no se debería
            # deformar»; «una esfera a la que está adherido el brazo y esa esfera va al torso»)
            if BLOQUE:
                # EL BLOQUE DEL HOMBRO, FIJO (el autor: «el bloque del hombro, manténlo igual, mucho más musculado y
                # redondeado, en todo el movimiento; lo único que se modifica es internamente, lo que hace girar el
                # hombro»): el casquete —hasta 3 cm por debajo de la bola— va entero con la cintura del hombro; de ahí al
                # dobladillo, la manga gira poco a poco alrededor de la bola, de nada a entera. La axila sigue como estaba.
                lat0 = dv0.x * (1 if gh.x > 0 else -1)
                ax0 = sm_(0.0, 0.035, -dv0.z) * (1 - sm_(0.0, 0.05, lat0))
                fb = sm_(T_BLOQUE, DOBLADILLO, tv)
                f = ax0 * f + (1 - ax0) * fb
            else: f = f ** GAMMA
            # (reparto en sombrero sobre 0, ¼, ½, ¾ y 1: tronco, rótulas y brazo)
            pos = f * (NR + 1); i0 = int(min(NR, pos)); u = pos - i0
            cuota = [0.0] * (NR + 2); cuota[i0] = 1 - u; cuota[i0 + 1] = u
            nuevo = {n: w for n, w in ws.items() if not es_brazo(n) and not es_tronco(n)}
            if st > 1e-6:
                for n, w in tr.items(): nuevo[n] = nuevo.get(n, 0) + m * cuota[0] * w / st
            elif cuota[0] > 0: nuevo[f'{pre}{L}Shoulder'] = nuevo.get(f'{pre}{L}Shoulder', 0) + m * cuota[0]
            for k in range(NR):
                if cuota[k + 1] > 0: nuevo[g_r[k].name] = m * cuota[k + 1]
            for n, w in br.items(): nuevo[n] = nuevo.get(n, 0) + m * cuota[NR + 1] * w / sa
            # (solo el casquete del hombro, hasta unos 10 cm de la bola, por fuera, por delante, por detrás y por arriba; la
            # espalda más lejos y la axila —por dentro y por debajo de la bola— siguen como estaban: si giraran alrededor de la
            # bola se saldrían. Sin cortar por la altura de la bola: el deltoides baja por fuera del brazo, y cortarlo ahí dejaba
            # un escalón en el contorno del hombro)
            dv = (MW @ v.co) - gh; r_ = dv.length
            sm_ = lambda x0, x1, x: min(1.0, max(0.0, (x - x0) / (x1 - x0))) ** 2 * (3 - 2 * min(1.0, max(0.0, (x - x0) / (x1 - x0))))
            lat_ = dv.x * (1 if gh.x > 0 else -1)          # (hacia fuera del cuerpo)
            axila = sm_(0.0, 0.035, -dv.z) * (1 - sm_(0.0, 0.05, lat_))   # (por debajo de la bola, salvo por fuera del brazo —el deltoides—: la axila y sus pliegues de delante y de detrás)
            rho = (1 - sm_(0.09, 0.13, r_)) * (1 - axila)
            if BLOQUE: rho = 1.0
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
    # SUAVIZADO DE LOS PESOS DEL HOMBRO (sobre la malla soldada: los puntos duplicados en el mismo sitio —costuras de la
    # pintura y de las piezas— cuentan como uno y acaban con los mismos pesos; si no, se separan y se ve una grieta). Cada
    # punto, seis veces, se acerca a la media de sus vecinos: los pasos entre rótulas se reparten sin anillos
    import numpy as np
    me_ = ob.data; nv_ = len(me_.vertices)
    if nv_ < 1000: continue
    Pm = np.array([list(MW @ v.co) for v in me_.vertices])
    # (a medio milímetro: los gemelos de cada costura, aunque no coincidan del todo)
    q_ = np.round(Pm * 2e3).astype(np.int64); _, uid_, inv_ = np.unique(q_, axis=0, return_index=True, return_inverse=True); inv_ = inv_.ravel(); nu_ = len(uid_)
    ghs = [np.array(AW @ arm.data.bones[pre + L + 'Arm'].head_local) for L in ('Left', 'Right')]
    region = np.min([np.linalg.norm(Pm - g, axis=1) for g in ghs], axis=0) < 0.24
    gnames = [g.name for g in VG]; G_ = len(gnames)
    Wm = np.zeros((nv_, G_))
    for v in me_.vertices:
        for g in v.groups: Wm[v.index, g.group] = g.weight
    Wu = np.zeros((nu_, G_)); np.add.at(Wu, inv_, Wm); cnt_ = np.bincount(inv_, minlength=nu_)[:, None]; Wu /= np.maximum(cnt_, 1)
    E_ = np.array([e.vertices[:] for e in me_.edges]); Eu = inv_[E_]; Eu = Eu[Eu[:, 0] != Eu[:, 1]]
    reg_u = np.zeros(nu_, bool); np.logical_or.at(reg_u, inv_, region)
    deg = np.bincount(Eu.ravel(), minlength=nu_)[:, None]
    def suaviza_(Wu, reg, veces):
        for _ in range(veces):
            S_ = np.zeros_like(Wu); np.add.at(S_, Eu[:, 0], Wu[Eu[:, 1]]); np.add.at(S_, Eu[:, 1], Wu[Eu[:, 0]])
            Wu = np.where(reg[:, None], 0.5 * Wu + 0.5 * S_ / np.maximum(deg, 1), Wu)
        return Wu
    Wu = suaviza_(Wu, reg_u, 6)
    # (y la espalda y el vientre: el paso entre las vértebras del pecho y las de la cintura, repartido en una franja más
    # ancha; si no, al doblar o girar el tronco queda una raya que cruza la camiseta, como si fuera de dos piezas)
    zH = (AW @ arm.data.bones[pre + 'Hips'].head_local).z; zS2 = (AW @ arm.data.bones[pre + 'Spine2'].head_local).z
    torso = (Pm[:, 2] > zH - 0.02) & (Pm[:, 2] < zS2 + 0.03) & (np.abs(Pm[:, 0]) < 0.17)
    tor_u = np.zeros(nu_, bool); np.logical_or.at(tor_u, inv_, torso)
    Wu = suaviza_(Wu, tor_u, 12); region = region | torso
    Wm2 = Wu[inv_]
    # EL FINAL DE LA MANGA, RÍGIDO (el autor: «el final de la manga de la camiseta es recta; ese tejido no se deforma»): los
    # puntos del anillo del dobladillo —de 1,5 cm por encima a 2 cm por debajo— van solo con el brazo y sus huesos de giro,
    # todos los del anillo igual (lo que toca a su distancia del hombro): el anillo gira entero con el brazo y sigue recto
    gi = {n: i for i, n in enumerate(gnames)}
    for L in ('Left', 'Right'):
        gh_ = np.array(AW @ arm.data.bones[pre + L + 'Arm'].head_local); el_ = np.array(AW @ arm.data.bones[pre + L + 'ForeArm'].head_local)
        ax_ = el_ - gh_; Lb_ = np.linalg.norm(ax_); ax_ /= Lb_
        tt = (Pm - gh_) @ ax_; rr = np.linalg.norm(Pm - gh_ - np.outer(tt, ax_), axis=1)
        anillo = (tt > DOBLADILLO - 0.03) & (tt < DOBLADILLO + 0.035) & (rr < 0.075)
        dest = [gi.get(f'{pre}{L}ArmTwist')] + [gi.get(f'{pre}{L}BrazoGiro{k}') for k in (1, 2, 3)] + [gi.get(f'{pre}{L}Arm')]
        if any(d is None for d in dest): continue
        f0 = F0[(ob.name, L)]; f0u = np.zeros(nu_); np.add.at(f0u, inv_, f0); f0 = (f0u / np.maximum(np.bincount(inv_, minlength=nu_), 1))[inv_]   # (el mismo para los gemelos)
        for i in np.where(anillo)[0]:
            # (solo donde la piel ya era del brazo; hacia la axila, poco a poco: si no, la cara interna del brazo, pegada al
            # costado, giraba entera con él y la piel se rasgaba)
            k_ = min(1.0, max(0.0, (f0[i] - 0.5) / 0.35)); k_ = k_ * k_ * (3 - 2 * k_)
            # (del todo rígido en el dobladillo; 3 cm por encima y por debajo pasa poco a poco: un borde brusco dejaba un pliegue
            # fino como una grieta)
            dt_ = abs(tt[i] - DOBLADILLO); kt = min(1.0, max(0.0, 1 - (dt_ - 0.005) / 0.025)); k_ *= kt * kt * (3 - 2 * kt)
            if k_ <= 0: continue
            u_ = min(1.0, max(0.0, (tt[i] / Lb_ - 0.15) / 0.8)); gfr = u_ * u_ * (3 - 2 * u_)
            pos = gfr * 4; i0 = int(min(3, pos)); uu = pos - i0
            w = np.zeros(G_); w[dest[i0]] = 1 - uu; w[dest[i0 + 1]] += uu; Wm2[i] = k_ * w + (1 - k_) * Wm2[i]
        region = region | anillo
        print(f'{ob.name} {L}: anillo del dobladillo rígido con el brazo, {int(anillo.sum())} puntos')
    cambiados_ = 0
    for v in me_.vertices:
        if not region[v.index]: continue
        w = Wm2[v.index]; top = np.argsort(-w)[:4]; s_ = w[top].sum()
        for g in list(v.groups): VG[g.group].remove([v.index])
        for k in top:
            if w[k] / s_ > 1e-4: VG[gnames[k]].add([v.index], float(w[k] / s_), 'REPLACE')
        cambiados_ += 1
    print(f'{ob.name}: pesos del hombro suavizados en {cambiados_} puntos ({nv_ - nu_} duplicados unidos en toda la malla)')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True, export_extras=True, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
