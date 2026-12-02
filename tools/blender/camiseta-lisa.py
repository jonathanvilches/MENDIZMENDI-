# LA CAMISETA DE UN SOLO COLOR (1 dic 2026). El autor: «que la camiseta sea de un color, de un solo color y ya está». Se
# repinta la textura del cuerpo: toda la camiseta (el camuflaje, la línea dorada del pecho y sus remates de los costados)
# pasa al azul liso del faldón, y el final de cada manga queda recto: junto a los brazos cada píxel se pinta según su sitio
# en 3D (lo que está a menos de DOBLADILLO del hombro a lo largo del brazo es manga; lo de más allá, piel del brazo).
# No toca la malla: solo saca la textura nueva (PNG), para el visor y para el juego.
# Uso: python tools/blender/camiseta-lisa.py -- modelo.glb salida.png
import bpy, sys, os
import numpy as np
from scipy import ndimage as ndi
a = sys.argv[sys.argv.index('--') + 1:]; ENT, SAL = a[0], a[1]
DOB = float(os.environ.get('DOBLADILLO', '0.095')); AZUL = np.array([7, 69, 140]) / 255.0
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); AW = arm.matrix_world
pre = 'mixamorig:' if any(b.name.startswith('mixamorig:') for b in arm.data.bones) else ''
ob = max((o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)), key=lambda o: len(o.data.vertices))
me = ob.data; MW = ob.matrix_world
mat_i = next(i for i, m in enumerate(me.materials) if m and m.name == 'cuerpo')
img = next(n.image for n in me.materials[mat_i].node_tree.nodes if n.type == 'TEX_IMAGE' and n.image)
W, H = img.size; px = np.zeros(W * H * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)[::-1, :, :3].copy()   # (fila 0 = arriba)
r, g, b = px[..., 0], px[..., 1], px[..., 2]
# 1. la camiseta en la textura: la mancha azul grande, con sus huecos (la línea y los remates dorados) cerrados
azul = (b > r + 0.08) & (b > g)
lab, n = ndi.label(azul); tam = ndi.sum(np.ones_like(r), lab, range(1, n + 1)); cam = lab == (1 + int(np.argmax(tam)))
cam = ndi.binary_fill_holes(cam)
oro = (r > 0.35) & ((b / (r + 1e-6)) < 0.47) & ((g / (r + 1e-6)) > 0.66) & (r > g) & ndi.binary_dilation(cam, iterations=25)
cam |= ndi.binary_dilation(oro, iterations=2) & ~((r > 0.8) & (g > 0.8) & (b > 0.8))   # (sin comerse el blanco del pantalón)
cam = ndi.binary_closing(cam, iterations=2)
out = px.copy(); out[cam] = AZUL
# 2. las mangas: rectas, según el sitio en 3D de cada píxel
V = np.array([list(MW @ v.co) for v in me.vertices]); uvl = me.uv_layers.active.data
piel_brazo = {}
def eje(s):
    gh = np.array(AW @ arm.data.bones[pre + s + 'Arm'].head_local); el = np.array(AW @ arm.data.bones[pre + s + 'ForeArm'].head_local)
    return gh, (el - gh) / np.linalg.norm(el - gh)
EJES = {s: eje(s) for s in ('Left', 'Right')}
tris = []
for p in me.polygons:
    if p.material_index != mat_i: continue
    li = list(p.loop_indices)
    for k in range(1, len(li) - 1): tris.append((li[0], li[k], li[k + 1]))
tris = np.array(tris); vid = np.array([l.vertex_index for l in me.loops]); UV = np.array([list(l.uv) for l in uvl])
BRAZO_M = None
if os.environ.get('BRAZO'):
    from scipy.spatial import cKDTree
    zb = np.load(os.environ['BRAZO']); Pt = zb['P']; Vt = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1)      # (Blender -> three.js)
    dd_, ii_ = cKDTree(Pt).query(Vt); BRAZO_M = zb['brazo'][ii_] & (dd_ < 0.003); print('máscara del brazo:', int(BRAZO_M.sum()), 'puntos (distancia máx', round(float(dd_.max()) * 1000, 2), 'mm)')
P3 = V[vid[tris]]                                    # (n, 3, 3)
pint = 0
# (dos pasadas: primero el color de la piel de cada brazo, con todas sus muestras; luego se pinta. Así ningún triángulo
#  se queda sin repintar por ir antes de saber el color)
muestras = {s: [] for s in EJES}; n_raro = 0; n_tronco = 0; pintado = np.zeros((H, W), bool)
for paso in (0, 1, 2):
    # (paso 2: lo mismo que el 1, pero cada píxel solo con el triángulo que lo contiene de verdad —sin margen—: así un triángulo del
    #  brazo no deja piel en el borde de la pieza vecina de la camiseta, que se veía como una raya clara en la costura de la axila)
    if paso == 1:
        for s_, v_ in muestras.items():
            v_ = np.concatenate(v_) if v_ else np.zeros((0, 3))
            if len(v_) > 20: piel_brazo[s_] = np.median(v_, 0)
    for s, (gh, u) in EJES.items():
        d = P3.mean(1) - gh; t = d @ u; rn = np.linalg.norm(d - np.outer(t, u), axis=1)
        # radio de la manga: el de la camiseta cerca del hombro
        sel = np.where((t > -0.03) & (t < DOB + 0.06) & (rn < 0.11))[0]
        for ti in sel:
            uv = UV[tris[ti]]; xs = uv[:, 0] * W; ys = (1 - uv[:, 1]) * H
            x0, x1 = int(np.floor(xs.min())), int(np.ceil(xs.max())); y0, y1 = int(np.floor(ys.min())), int(np.ceil(ys.max()))
            if x1 - x0 > 400 or y1 - y0 > 400: continue
            gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
            T = np.array([[xs[0] - xs[2], xs[1] - xs[2]], [ys[0] - ys[2], ys[1] - ys[2]]]); det = np.linalg.det(T)
            if abs(det) < 1e-9: continue
            l0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / det
            l1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / det; l2 = 1 - l0 - l1
            tol_ = -0.02 if paso < 2 else -1e-4
            dentro = (l0 >= tol_) & (l1 >= tol_) & (l2 >= tol_)
            if not dentro.any(): continue
            Q = l0[..., None] * P3[ti, 0] + l1[..., None] * P3[ti, 1] + l2[..., None] * P3[ti, 2]
            tq = (Q - gh) @ u; rq = np.linalg.norm((Q - gh) - tq[..., None] * u, axis=-1)
            # (solo la manga y el brazo: por el lado que mira al tronco, hasta 6,8 cm del eje —el brazo no pasa de 6,7 y la axila va de 6,7 a 8—; por
            #  los demás lados, hasta 11 cm, que la manga es ancha)
            rv = (Q - gh) - tq[..., None] * u; sgx = 1.0 if s == 'Left' else -1.0
            mira_tronco = (rv[..., 0] * sgx) / (rq + 1e-9) < -0.4
            if BRAZO_M is not None:
                # (cada píxel, según el punto de su triángulo que tiene más cerca: si ese punto va con el brazo, es brazo; si no, es
                #  tronco —camiseta—. Un triángulo con dos puntos del brazo y uno del tronco ya no pinta de piel su esquina del tronco,
                #  que se veía como mota detrás de la axila)
                bv_ = BRAZO_M[vid[tris[ti]]]
                brazo_px = bv_[np.argmax(np.stack([l0, l1, l2], -1), -1)]
                if paso >= 1:
                    tr_ = dentro & ~brazo_px; yy_, xx_ = np.where(tr_); yy_ = yy_ + y0; xx_ = xx_ + x0; ok_ = (yy_ >= 0) & (yy_ < H) & (xx_ >= 0) & (xx_ < W)
                    out[yy_[ok_], xx_[ok_]] = AZUL; n_tronco += int(ok_.sum()); pintado[yy_[ok_], xx_[ok_]] = True
                dentro &= brazo_px & (rq < 0.11)
            else:
                dentro &= np.where(mira_tronco, rq < 0.068, rq < 0.11)
            yy, xx = np.where(dentro); yy = yy + y0; xx = xx + x0; ok = (yy >= 0) & (yy < H) & (xx >= 0) & (xx < W); yy, xx = yy[ok], xx[ok]
            tv = tq[dentro][ok]
            # (la boca de la manga: las caras que miran a lo largo del brazo —el reborde— son tela hasta 1,5 cm pasado el
            #  dobladillo; si no, por dentro de la manga se vería piel)
            nf = np.cross(P3[ti, 1] - P3[ti, 0], P3[ti, 2] - P3[ti, 0]); nf /= np.linalg.norm(nf) + 1e-12
            reborde = abs(nf @ u) > 0.55
            # (por debajo del brazo —lo que mira al tronco— la manga va 2 cm más larga, como las de verdad: así, con el brazo
            #  arriba, la tela del costado llega a la manga y no asoma piel entre las dos)
            # (el alargue, gradual según hacia dónde mira el punto: nada por fuera, 2 cm del todo hacia el tronco; el borde es una
            #  curva lisa, sin escalones)
            fz = ((rv[..., 0] * sgx) / (rq + 1e-9))[dentro][ok]; ext = 0.02 * np.clip((-fz - 0.1) / 0.6, 0, 1) ** 2 * (3 - 2 * np.clip((-fz - 0.1) / 0.6, 0, 1))
            if paso == 0:                                       # (primera pasada: solo el color de la piel del brazo)
                sk = (tv > DOB + 0.04) & (tv < DOB + 0.08) & ~cam[yy, xx]; muestras[s].append(px[yy[sk], xx[sk]]); continue
            manga = (tv < DOB + ext) | (reborde & (tv < DOB + 0.015)); borde = np.abs(tv - DOB) < 0.002
            out[yy[manga], xx[manga]] = AZUL; pintado[yy, xx] = True
            piel = ~manga
            if s in piel_brazo:
                pp = piel & cam[yy, xx]; out[yy[pp], xx[pp]] = piel_brazo[s]      # (lo que era camiseta pasado el dobladillo: piel)
                # (y lo que no es piel ni camiseta junto al dobladillo —el ribete blanco y dorado de la manga vieja—: piel; si no,
                #  quedan motas claras en el brazo)
                raro = piel & ~pp & (tv < DOB + 0.09) & (np.abs(px[yy, xx] - piel_brazo[s]).sum(-1) > 0.30)
                out[yy[raro], xx[raro]] = piel_brazo[s]; n_raro += int(raro.sum())
            if paso == 1: pint += int(dentro.sum())
print('píxeles de las mangas repintados:', pint, 'ribete viejo pasado a piel:', n_raro, 'tronco junto a la axila a azul:', n_tronco, 'piel del brazo:', {k: (v * 255).astype(int).tolist() for k, v in piel_brazo.items()})
# (manchas sueltas de otro color dentro de la camiseta —restos de los remates dorados—: al azul)
az_ = np.abs(out - AZUL).sum(-1) < 0.03; sil = ndi.binary_fill_holes(az_); islas = ndi.binary_erosion(sil, iterations=3) & ~az_
lab_, n_ = ndi.label(islas)
for k_ in range(1, n_ + 1):
    zz = lab_ == k_
    if zz.sum() < 5000 and not ndi.binary_dilation(zz, iterations=2)[~sil].any(): out[ndi.binary_dilation(zz, iterations=2) & sil] = AZUL
# (el relleno de alrededor de la camiseta, fuera de su pieza: también azul, para que al verla de lejos no se cuele el color viejo)
vacio = out.sum(-1) < 0.25
cerca = ndi.binary_dilation(np.abs(out - AZUL).sum(-1) < 0.03, iterations=12)
out[vacio & cerca] = AZUL
oro2 = (out[..., 0] > 0.35) & ((out[..., 2] / (out[..., 0] + 1e-6)) < 0.47) & ((out[..., 1] / (out[..., 0] + 1e-6)) > 0.66) & (out[..., 0] > out[..., 1]) & cerca
oro2[2600:] = False; out[oro2] = AZUL
# (las letras oscuras de la tira del cuello: también azul)
osc = (out.sum(-1) < 0.9) & (out[..., 2] >= out[..., 0]) & ndi.binary_dilation(np.abs(out - AZUL).sum(-1) < 0.03, iterations=20) & ~vacio
osc[2600:] = False; out[osc] = AZUL
# 3. el relleno de fuera de las piezas (lo que no cubre ningún triángulo): el color del píxel cubierto más cercano. Al filtrar
#    la textura (de cerca o de lejos), los bordes de cada pieza leen también los píxeles de al lado: si ahí queda el color
#    viejo, salen motas en las costuras. (Antes del borde suave: si no, el borde mezcla el azul con ese color viejo.)
from PIL import Image, ImageDraw
cub = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(cub)
for p in me.polygons:
    if p.material_index != mat_i: continue
    dr.polygon([(UV[l, 0] * W, (1 - UV[l, 1]) * H) for l in p.loop_indices], fill=255)
cub = ndi.binary_dilation(np.array(cub) > 0, iterations=1) | pintado      # (lo pintado arriba cuenta como cubierto: si no, el relleno pisaba esquinas finas)
_, (iy, ix) = ndi.distance_transform_edt(~cub, return_indices=True)
out[~cub] = out[iy[~cub], ix[~cub]]; print('relleno de bordes:', int((~cub).sum()), 'píxeles')
# 4. borde suave (1 px) entre la camiseta y lo demás
m = (np.abs(out - AZUL).sum(-1) < 1e-4).astype(float); mm = ndi.gaussian_filter(m, 0.7)[..., None]
lim = ndi.binary_dilation(m > 0.5, iterations=2) & ~ndi.binary_erosion(m > 0.5, iterations=2)
# (solo dentro de las piezas: en el borde de una pieza, el vecino de fuera es relleno —el color de la pieza de al lado, a veces
#  piel— y la mezcla se veía como una raya clara en la costura de la axila)
lim &= ndi.binary_erosion(cub, iterations=3)
suave = AZUL * mm + out * (1 - mm); out[lim] = np.clip(suave[lim], 0, 1)
out[~cub] = out[iy[~cub], ix[~cub]]                 # (y otra vez el relleno, con los colores ya suavizados)
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(SAL); print('textura', SAL, W, 'x', H)
