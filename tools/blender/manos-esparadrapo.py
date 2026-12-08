# LAS MANOS CON TACOS, COMO EN LA LÁMINA APROBADA (v12, 8 dic 2026). Va después de tools/blender/pelotari-hibrido.py, cuando
# la mano ya es la anatómica del cuerpo base (ajustar-cuerpo.py con MANO_BASE=1): cinco dedos separados, cada uno con sus
# huesos, para que se puedan doblar. El autor: «que los dedos no estén juntos para poder doblarlos». El horneado del
# híbrido le pinta a esa mano lo que Meshy tenía en el mismo sitio —una manopla, con los dedos juntos—, así que la mano se
# pinta aquí desde su propia forma, punto a punto, con el diseño de la lámina:
#   - la PALMA, entera de esparadrapo color caramelo desde la muñequera hasta los dedos, con el almohadillado: ancho y grueso
#     junto a los nudillos (la parte de los dedos) y más plano hacia la muñeca, partido por un surco a lo largo que separa
#     el lado del pulgar del del meñique. El almohadillado tiene volumen de verdad: la malla sale hacia fuera;
#   - los DEDOS, con tiras de esparadrapo planas que dan la vuelta entera (se ven también por detrás), con el borde de cada
#     tira y un pliegue en cada articulación, y las yemas al aire (la última falange, con su uña). El pulgar, igual: su
#     falange de abajo con tira, y la punta al aire;
#   - el DORSO, piel, sin tacos: solo asoma un poco el esparadrapo de la palma por los cantos;
#   - la MUÑEQUERA no es de la mano: está en el antebrazo y no se toca.
# Los colores salen de la lámina (el caramelo de la palma y de las tiras) y de la piel del propio antebrazo del pelotari.
# Uso: python tools/blender/manos-esparadrapo.py -- hibrido.glb (lee su .blend) salida.glb
import bpy, sys, os, math
import numpy as np
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ENT, SAL = argv[:2]
bpy.ops.wm.open_mainfile(filepath=os.path.splitext(ENT)[0] + '.blend')
A = bpy.data.objects['esqueleto']; B = bpy.data.objects['cuerpo']; me = B.data
A.data.pose_position = 'REST'
P_ = 'mixamorig:'
mw = B.matrix_world
def J(n, cola=False):
    b = A.data.bones[P_ + n]; return np.array(A.matrix_world @ (b.tail_local if cola else b.head_local))
img = next(n.image for n in B.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE' and n.image)
NT = img.size[0]
px = np.empty(NT * NT * 4, dtype=np.float32); img.pixels.foreach_get(px); px = px.reshape(NT, NT, 4)
V = np.array([list(mw @ v.co) for v in me.vertices]); NV = len(V)
NRM = np.array([list((mw.to_3x3() @ v.normal).normalized()) for v in me.vertices])
gname = {g.index: g.name for g in B.vertex_groups}
DEDOS = ('Index', 'Middle', 'Ring', 'Pinky')
def peso_lado(lado):
    w = np.zeros(NV)
    for v in me.vertices:
        for g in v.groups:
            n = gname[g.group]
            if n.startswith(P_ + lado + 'Hand'): w[v.index] += g.weight
    return w
uv = me.uv_layers.active.data
me.calc_loop_triangles()
TRI = np.array([list(t.vertices) for t in me.loop_triangles]); TRIL = np.array([list(t.loops) for t in me.loop_triangles])
UV = np.array([list(l.uv) for l in uv])
def smooth(x0, x1, x):
    t = np.clip((x - x0) / (x1 - x0), 0, 1); return t * t * (3 - 2 * t)
# (la piel: la del antebrazo del propio pelotari, a media altura entre el codo y la muñeca —ni la muñequera ni la manga—)
def muestra(idx):
    c = []
    for t in np.where(np.isin(TRI, idx).all(1))[0][:4000]:
        for l in TRIL[t]:
            x, y = UV[l]; c.append(px[min(NT - 1, int(y * NT)), min(NT - 1, int(x * NT)), :3])
    return np.array(c)
# (el caramelo de la lámina: más amarillo que la piel —menos azul—, para que palma y dedos no se confundan con ella; la
# primera prueba, con el tono medio medido tal cual, salía casi del color de la piel)
TAPE = np.array([204, 156, 100]) / 255.0
TAPE_BORDE = np.array([150, 104, 64]) / 255.0
TAPE_LUZ = np.array([228, 186, 134]) / 255.0
DESPL = np.zeros((NV, 3))
lados = {}
for lado in ('Left', 'Right'):
    h = J(lado + 'Hand'); m1 = J(lado + 'HandMiddle1'); i1 = J(lado + 'HandIndex1'); p1 = J(lado + 'HandPinky1'); r1 = J(lado + 'HandRing1')
    Lp = np.linalg.norm(m1 - h); e1 = (m1 - h) / Lp
    lat = i1 - p1; lat = lat - e1 * lat.dot(e1); lat /= np.linalg.norm(lat)
    npal = np.cross(e1, lat) * (1 if lado == 'Left' else -1)
    t4 = J(lado + 'HandThumb3')
    print(f'{lado}: palma {Lp * 100:.1f} cm de la muñeca a los nudillos; el pulgar, {"delante" if (t4 - h).dot(npal) > 0 else "detrás"} de la palma (debe ser delante)')
    w = peso_lado(lado)
    # (la mano empieza donde acaba la muñequera —ajustar-cuerpo.py guarda dónde, medido en la pintura de Meshy—: de ahí
    # para abajo todo es mano, con su esparadrapo por la palma y su piel por el dorso; la muñequera no se toca)
    e_ = J(lado + 'ForeArm'); dF = (h - e_) / np.linalg.norm(h - e_)
    borde = float(B.get('muneca_' + lado, -0.01)); arriba = float(B.get('muneca_arriba_' + lado, borde - 0.075)); sF = (V - h) @ dF
    wf = np.zeros(NV)
    for v in me.vertices:
        for g in v.groups:
            if gname[g.group].startswith(P_ + lado + 'ForeArm'): wf[v.index] += g.weight
    en = ((w > 0.5) | ((w + wf > 0.5) & (sF > borde) & (sF < 0.06))) & (sF > borde)
    wfz = (w + wf) > 0.5
    print(f'{lado}: la mano empieza a {borde * 100:+.1f} cm de la muñeca, bajo la muñequera')
    # (las cadenas de los dedos: nudillo, las dos articulaciones y la punta; en el pulgar, el metacarpo, su nudillo, la articulación y la punta)
    cad = {}
    for f in DEDOS + ('Thumb',):
        pts = [J(lado + 'Hand' + f + str(k)) for k in (1, 2, 3)] + [J(lado + 'Hand' + f + '3', True)]
        cad[f] = np.array(pts)
    # (el antebrazo, para la piel)
    dA = h - e_
    fA = (V - e_) @ dA / dA.dot(dA)
    wa = np.zeros(NV)
    for v in me.vertices:
        for g in v.groups:
            if gname[g.group].startswith(P_ + lado + 'ForeArm'): wa[v.index] += g.weight
    col = muestra(np.where((fA > 0.35) & (fA < 0.6) & (wa > 0.6))[0])
    blanco = col.min(1) > 0.8; azul = col[:, 2] > col[:, 0]
    piel = np.median(col[~blanco & ~azul], axis=0) if (~blanco & ~azul).sum() > 20 else np.array([0.85, 0.66, 0.55])
    print(f'{lado}: piel del antebrazo {tuple(int(x * 255) for x in piel)} ({(~blanco & ~azul).sum()} muestras)')
    bc = (((m1 + r1) / 2) - h).dot(lat)
    bI = (i1 - h).dot(lat) + 0.009; bP = (p1 - h).dot(lat) - 0.009
    # (el blanco de la muñequera, de su mitad)
    cb = muestra(np.where(wfz & (sF > borde - 0.05) & (sF < borde - 0.02))[0]); cb = cb[cb.min(1) > 0.75] if len(cb) else cb
    banda = np.maximum(np.median(cb, axis=0), 0.88) if len(cb) > 10 else np.array([0.93, 0.92, 0.95])
    lados[lado] = dict(h=h, e1=e1, lat=lat, npal=npal, Lp=Lp, cad=cad, piel=piel, bc=bc, bI=bI, bP=bP, en=en, dF=dF, borde=borde, arriba=arriba, wf=wfz, banda=banda)
def cojin(a, b, L):
    # (el almohadillado de la lámina: dos cojines, uno del lado del pulgar y otro del del meñique, partidos por el surco y
    # pegados a los nudillos; de lado a lado de la mano y hasta algo menos de la mitad de la palma hacia la muñeca. Alto
    # por arriba y con los cantos redondeados: 1 en lo alto, 0 en el borde)
    bc, bI, bP = L['bc'], L['bI'], L['bP']
    u = np.where(b > bc, (b - (bc + bI) / 2) / ((bI - bc) / 2), (b - (bP + bc) / 2) / ((bc - bP) / 2))
    v = (a - 0.78) / 0.22
    # (como almohadillas acolchadas: casi cuadradas, con los cantos redondeados y lo alto plano —en la lámina ocupan algo
    # menos de la mitad de la palma, junto a los dedos—. Con los cantos rectos parecía una placa; redondas del todo, no se
    # parecían a la lámina)
    r = np.abs(u) ** 4 + np.abs(v) ** 4
    return np.clip(1 - r, 0, 1) ** 0.4, u, v
def cadena(Pt, pts):
    # (el punto de la cadena más cercano: distancia, tramo —0 la falange de abajo— y fracción del tramo)
    best_d = np.full(len(Pt), 1e9); best_k = np.zeros(len(Pt), int); best_t = np.zeros(len(Pt)); best_s = np.zeros(len(Pt))
    for k in range(len(pts) - 1):
        a0, a1 = pts[k], pts[k + 1]; d = a1 - a0; L2 = d.dot(d)
        t = (Pt - a0) @ d / L2; tc = np.clip(t, 0, 1); q = a0 + np.outer(tc, d); dist = np.linalg.norm(Pt - q, axis=1)
        m = dist < best_d; best_d[m] = dist[m]; best_k[m] = k; best_t[m] = tc[m]; best_s[m] = t[m] if k == 0 else tc[m]
    return best_d, best_k, best_t, best_s
def clasificar(Pt, Nt, L):
    # (cada punto de la mano: palma/dorso, o dedo y en qué falange)
    h, e1, lat, npal, Lp = L['h'], L['e1'], L['lat'], L['npal'], L['Lp']
    a = (Pt - h) @ e1 / Lp; b = (Pt - h) @ lat; c = Nt @ npal
    dedo = np.full(len(Pt), -1); k_ = np.zeros(len(Pt), int); t_ = np.zeros(len(Pt)); dmin = np.full(len(Pt), 1e9)
    for j, f in enumerate(DEDOS + ('Thumb',)):
        d, k, t, s = cadena(Pt, L['cad'][f])
        if f == 'Thumb': ok = (k >= 1) & (d < 0.016)              # (el pulgar: del nudillo de la falange para arriba; su metacarpo es palma)
        else: ok = ((k >= 1) | (s > 0.0)) & (d < 0.014)
        m = ok & (d < dmin); dedo[m] = j; k_[m] = k[m]; t_[m] = t[m]; dmin[m] = d[m]
    return a, b, c, dedo, k_, t_
# ---- el volumen ----
for lado, L in lados.items():
    idx = np.where(L['en'])[0]; a, b, c, dedo, k, t = clasificar(V[idx], NRM[idx], L)
    palma = dedo < 0; esp = np.zeros(len(idx))
    # (la palma: el esparadrapo, de 1 mm, y encima el almohadillado: grueso junto a los nudillos —hasta 6 mm—, más plano
    # hacia la muñeca, con el surco a lo largo que separa los dos cojines)
    hn, _, _ = cojin(a, b, L)
    esp[palma] = ((0.0010 + 0.0060 * hn) * smooth(0.05, 0.45, c))[palma]
    # (las tiras de los dedos: planas, apenas medio milímetro)
    cinta = (dedo >= 0) & (((dedo < 4) & ((k == 0) | (k == 1) | ((k == 2) & (t < 0.15)))) | ((dedo == 4) & ((k == 1) | ((k == 2) & (t < 0.12)))))
    esp[cinta] = 0.0006
    DESPL[idx] = NRM[idx] * esp[:, None]
    L['n_alm'] = int((esp > 0.002).sum()); L['n_cinta'] = int(cinta.sum())
# (el desplazamiento, suavizado sobre la malla de la mano para que el almohadillado no salga a escalones)
E = np.array([list(e.vertices) for e in me.edges]); deg = np.zeros(NV); np.add.at(deg, E[:, 0], 1); np.add.at(deg, E[:, 1], 1)
mano = np.zeros(NV, bool)
for L in lados.values(): mano |= L['en']
D = DESPL.copy()
for _ in range(3):
    S = np.zeros_like(D); np.add.at(S, E[:, 0], D[E[:, 1]]); np.add.at(S, E[:, 1], D[E[:, 0]])
    D = np.where(mano[:, None], 0.5 * D + 0.5 * S / np.maximum(deg, 1)[:, None], D)
inv = mw.inverted()
for i in np.where(mano)[0]:
    me.vertices[i].co = inv @ Vector(V[i] + D[i])
me.update()
# (la luz de la mano, con la forma nueva; en el resto, la que ya tenía —las costuras del cuello y los tobillos—)
viejas = [Vector(l.vector) for l in me.corner_normals] if hasattr(me, 'corner_normals') else None
nv = [Vector(n.vector) for n in me.vertex_normals]
if viejas is not None:
    nuevas = [nv[l.vertex_index] if mano[l.vertex_index] else viejas[l.index] for l in me.loops]
    me.normals_split_custom_set(nuevas); me.update()
for lado, L in lados.items(): print(f'{lado}: almohadillado en {L["n_alm"]} puntos (hasta {D[L["en"]].__abs__().max() * 1000:.1f} mm); tiras en {L["n_cinta"]} puntos de los dedos')
# ---- la pintura ----
V2 = np.array([list(mw @ v.co) for v in me.vertices]); N2 = np.array([list(n.vector) for n in me.vertex_normals])
# (las normales alisadas, solo para decidir palma o dorso: con las de cada punto, el borde del esparadrapo en los cantos y
# en la muñeca salía en zigzag, siguiendo cada arruga de la piel)
NS = N2.copy()
for _ in range(10):
    S_ = np.zeros_like(NS); np.add.at(S_, E[:, 0], NS[E[:, 1]]); np.add.at(S_, E[:, 1], NS[E[:, 0]])
    NS = np.where(mano[:, None], 0.5 * NS + 0.5 * S_ / np.maximum(deg, 1)[:, None], NS)
    NS /= np.maximum(np.linalg.norm(NS, axis=1), 1e-9)[:, None]
def rasterizar(tris):
    # (cada triángulo en la textura: los puntos de textura que cubre, con su posición y su normal en el cuerpo)
    PXs, PYs, Ps, Ns, Ts = [], [], [], [], []
    for ti in tris:
        uvs = UV[TRIL[ti]] * NT - 0.5; x0, y0 = np.floor(uvs.min(0)).astype(int); x1, y1 = np.ceil(uvs.max(0)).astype(int)
        xs, ys = np.meshgrid(np.arange(max(0, x0), min(NT, x1 + 1)), np.arange(max(0, y0), min(NT, y1 + 1)))
        xs = xs.ravel(); ys = ys.ravel()
        if not len(xs): continue
        (ax, ay), (bx, by), (cx, cy) = uvs; den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-12: continue
        l0 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / den; l1 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / den; l2 = 1 - l0 - l1
        m = (l0 >= -0.02) & (l1 >= -0.02) & (l2 >= -0.02)
        if not m.any(): continue
        lw = np.stack([l0[m], l1[m], l2[m]], 1); vs = TRI[ti]
        PXs.append(xs[m]); PYs.append(ys[m]); Ps.append(lw @ V2[vs]); Ns.append(lw @ N2[vs]); Ts.append(lw @ NS[vs])
    return np.concatenate(PXs), np.concatenate(PYs), np.concatenate(Ps), np.concatenate(Ns), np.concatenate(Ts)
def ruido(P, esc):
    # (grano fino, fijo en el cuerpo: la trama del esparadrapo y los poros de la piel)
    q = np.floor(P / esc).astype(np.int64)
    hsh = (q[:, 0] * 73856093) ^ (q[:, 1] * 19349663) ^ (q[:, 2] * 83492791)
    return ((hsh % 1000) / 1000.0) - 0.5
pintados = np.zeros((NT, NT), bool); de_mano = set(); cajas = []
for lado, L in lados.items():
    en = L['en']; de_mano |= set(np.where(en[TRI].all(1))[0].tolist())
    # (los triángulos de la mano y los del borde de abajo de la muñequera: cada punto de textura decide por su sitio, así el
    # borde sale recto —con los triángulos enteros salía en dientes, blanco sobre la muñeca—)
    sV = (V2 - L['h']) @ L['dF']
    borde_m = L['wf'] & (sV > L['arriba'] - 0.018) & (sV < L['borde'] + 0.02)
    tris = np.where((en | borde_m)[TRI].any(1))[0]
    X, Y, Pt, Nt, Ns_ = rasterizar(tris); Nt = Nt / np.maximum(np.linalg.norm(Nt, axis=1), 1e-9)[:, None]
    Ns_ = Ns_ / np.maximum(np.linalg.norm(Ns_, axis=1), 1e-9)[:, None]
    sF = (Pt - L['h']) @ L['dF']
    # (LA MUÑEQUERA, entera: rizo blanco con sus franjas anchas a lo largo, como la del pelotari aprobado, y los dos bordes
    # vueltos, un poco en sombra. Ahora se ciñe al antebrazo, que se estrecha hacia la muñeca —ajustar-cuerpo.py—, y el
    # horneado ya no la encontraba entera)
    fr = (sF >= L['arriba']) & (sF < L['borde'])
    if fr.any():
        v_ = (sF[fr] - L['arriba']) / (L['borde'] - L['arriba']); e_ = np.minimum(sF[fr] - L['arriba'], L['borde'] - sF[fr])
        tono_b = (1 - 0.045 * (0.5 + 0.5 * np.cos(2 * np.pi * v_ * 4.5))) * (1 - 0.09 * np.exp(-e_ / 0.0022))
        tono_b *= 1 + 0.035 * ruido(Pt[fr], 0.0005) + 0.02 * ruido(Pt[fr], 0.0016)
        px[Y[fr], X[fr], :3] = np.clip(L['banda'][None, :] * tono_b[:, None], 0, 1)
        pintados[Y[fr], X[fr]] = True
    # (por encima de su borde de arriba, el blanco que se le escapaba al horneado —la muñequera de Meshy no va recta—, piel)
    pc = px[Y, X, :3]; enc = (sF >= L['arriba'] - 0.025) & (sF < L['arriba']) & (pc.min(1) > 0.58) & (pc.max(1) - pc.min(1) < 0.22)
    if enc.any():
        px[Y[enc], X[enc], :3] = np.clip(L['piel'][None, :] * (1 + 0.03 * ruido(Pt[enc], 0.0008))[:, None], 0, 1); pintados[Y[enc], X[enc]] = True
    q = sF >= L['borde']; X, Y, Pt, Nt, Ns_, sF = X[q], Y[q], Pt[q], Nt[q], Ns_[q], sF[q]
    a, b, c, dedo, k, t = clasificar(Pt, Ns_, L)
    piel = L['piel']; col = np.tile(piel, (len(X), 1))
    # (la piel del dorso: un poco más rosada en los nudillos)
    nud = np.exp(-((a - 1.0) / 0.10) ** 2) * (c < -0.2)
    col = col * (1 - 0.06 * nud[:, None]) + np.array([0.80, 0.50, 0.45]) * 0.06 * nud[:, None]
    # -- la palma: esparadrapo desde la muñeca y por los cantos; el dorso, piel --
    palma = dedo < 0
    cinta_p = palma & (c > -0.22)
    # -- los dedos: tiras en la falange de abajo y la del medio y un poco de la yema; el pulgar, su falange y un poco de la punta --
    larg = dedo < 4
    cinta_d = (dedo >= 0) & ((larg & ((k == 0) & ((c > -0.1) | (t > 0.18)) | (k == 1) | ((k == 2) & (t < 0.15)))) |
                             (~larg & ((k == 1) | ((k == 2) & (t < 0.12)))))
    cinta = cinta_p | cinta_d
    tono = 1 + 0.035 * ruido(Pt, 0.0006) + 0.02 * ruido(Pt, 0.003)
    col[cinta] = TAPE * tono[cinta, None]
    # (los bordes de las tiras —una raya más oscura con un hilo de luz al lado— y los pliegues de las articulaciones)
    u = np.where(dedo >= 0, k + t, -1.0)
    raya = np.zeros(len(X)); luz = np.zeros(len(X))
    def linea(m, dist, ancho=0.00035):
        raya[m] = np.maximum(raya[m], smooth(ancho * 1.6, ancho * 0.6, np.abs(dist[m])))
        luz[m] = np.maximum(luz[m], smooth(ancho * 3.0, ancho * 1.8, np.abs(dist[m])) * (1 - smooth(ancho * 1.8, ancho * 1.0, np.abs(dist[m]))))
    for f in range(5):
        pts = L['cad'][(DEDOS + ('Thumb',))[f]]; md = dedo == f
        largos = np.linalg.norm(np.diff(pts, axis=0), axis=1)
        # (como en la lámina: el borde de una tira a media falange, el pliegue de la articulación y el final de la tira)
        if f < 4: marcas = [(0, 0.5), (1, 0.0), (2, 0.15)]
        else: marcas = [(1, 0.0), (1, 0.5), (2, 0.12)]
        for (kk, tt) in marcas:
            m = md & (np.abs(u - (kk + tt)) < 0.25)
            linea(m, (u - (kk + tt)) * largos[kk])
        if f < 4:   # (el comienzo de la tira por detrás, pasado el nudillo)
            m = md & (k == 0) & (c <= -0.1); linea(m, (t - 0.18) * largos[0])
    # (el borde del esparadrapo de la palma en los cantos, donde empieza el dorso)
    linea(palma, (c + 0.22) * 0.012)
    # (el almohadillado: el surco entre los dos cojines y el pliegue suave de arriba, hacia la muñeca; lo alto, con un poco de luz)
    hn, uu, vv = cojin(a, b, L); rr = np.abs(uu) ** 4 + np.abs(vv) ** 4; dentro = palma & (c > 0.15) & (rr < 2.5)
    sur = dentro & (vv > -1.0); raya[sur] = np.maximum(raya[sur], 0.4 * np.exp(-((b[sur] - L['bc']) / 0.0008) ** 2))
    luz[dentro] = np.maximum(luz[dentro], 0.3 * smooth(0.75, 0.97, hn[dentro]))
    col[cinta] = col[cinta] * (1 - raya[cinta, None]) + TAPE_BORDE * raya[cinta, None]
    col[cinta] = col[cinta] * (1 - 0.5 * luz[cinta, None]) + TAPE_LUZ * 0.5 * luz[cinta, None]
    # (los cojines, con su volumen pintado: más oscuros hacia el borde, como los de la lámina)
    # (dentro, más claro en lo alto; fuera, una sombra suave alrededor que se apaga enseguida: sin recuadro)
    fac = np.where(rr < 1, 0.88 + 0.12 * np.sqrt(hn), 1 - 0.12 * np.exp(-(rr - 1) / 0.25))
    col[dentro] = col[dentro] * fac[dentro, None]
    # (la sombra de la muñequera sobre la muñeca, justo debajo de su borde)
    som = np.exp(-np.clip(sF - L['borde'], 0, None) / 0.004) * 0.22
    col = col * (1 - som[:, None])
    # -- las yemas: piel un poco más rosada, y la uña por detrás --
    yema = (dedo >= 0) & ~cinta_d
    col[yema] = col[yema] * np.array([1.01, 0.95, 0.94])
    for f in range(5):
        pts = L['cad'][(DEDOS + ('Thumb',))[f]]; m = (dedo == f) & (k == 2) & ~cinta_d
        if not m.any(): continue
        d_ = pts[3] - pts[2]; d_ = d_ / np.linalg.norm(d_)
        dor = -L['npal'] if f < 4 else np.cross(d_, L['lat']) * (1 if lado == 'Left' else -1)
        dor = dor - d_ * dor.dot(d_); dor /= np.linalg.norm(dor)
        un = m & (Nt @ dor > 0.55) & (t > 0.42) & (t < 0.96)
        col[un] = col[un] * 0.80 + np.array([0.96, 0.84, 0.80]) * 0.20
    # (el dorso, limpio como en la lámina; solo un grano de piel muy fino)
    sk = ~cinta
    col[sk] = col[sk] * (1 + 0.02 * ruido(Pt[sk], 0.0008))[:, None]
    px[Y, X, :3] = np.clip(col, 0, 1); pintados[Y, X] = True; cajas.append((X.min() - 8, X.max() + 8, Y.min() - 8, Y.max() + 8))
    print(f'{lado}: {len(X)} puntos de textura pintados: esparadrapo {int(cinta.sum())}, piel {int((~cinta).sum())}')
# (un margen de unos píxeles alrededor de lo pintado, solo donde no hay malla, para que no asome una raya en las costuras)
cubre = pintados.copy(); U3 = UV[TRIL] * NT
lo_, hi_ = U3.min(1), U3.max(1)
cerca = np.zeros(len(TRI), bool)
for (x0, x1, y0, y1) in cajas: cerca |= (hi_[:, 0] >= x0) & (lo_[:, 0] <= x1) & (hi_[:, 1] >= y0) & (lo_[:, 1] <= y1)
otros = [ti for ti in np.where(cerca)[0] if ti not in de_mano]
if otros:
    X, Y, _, _, _ = rasterizar(otros); cubre[Y, X] = True
print(f'margen: {len(otros)} triángulos de otras partes junto a las islas de la mano, respetados')
hecho = pintados.copy()
for _ in range(4):
    nuevo = np.zeros_like(hecho); suma = np.zeros((NT, NT, 3)); cuenta = np.zeros((NT, NT))
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        hs = np.roll(np.roll(hecho, dy, 0), dx, 1); cs = np.roll(np.roll(px[:, :, :3], dy, 0), dx, 1)
        suma += cs * hs[:, :, None]; cuenta += hs
    nuevo = (cuenta > 0) & ~hecho & ~cubre
    px[nuevo, :3] = suma[nuevo] / cuenta[nuevo][:, None]; hecho |= nuevo
img.pixels.foreach_set(px.ravel()); img.update()
img.filepath_raw = os.path.splitext(SAL)[0] + '-cuerpo.png'; img.file_format = 'PNG'; img.save()
print('textura:', img.filepath_raw)
A.data.pose_position = 'POSE'
bpy.ops.wm.save_as_mainfile(filepath=os.path.splitext(SAL)[0] + '.blend')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_animations=False, export_image_format='JPEG', export_jpeg_quality=92)
print('exportado', SAL)
