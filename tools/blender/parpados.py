# LOS PÁRPADOS DEL PELOTARI NUEVO (1 dic 2026; el autor: «sería ideal si también pudiera mover la cara»). Sus ojos están
# pintados en la textura de la cabeza, sobre pocos triángulos: para parpadear, el juego enciende un momento unas mallas de
# párpado (actors/glbChar.js: las de grupo «lid», «Eyelid_Half» y «Eyelid_Closed», como los pelotaris de siempre). Aquí se
# hacen esas mallas para cada ojo:
#   1. se mira la cara de frente con rayos, en una rejilla de 0,25 mm: qué punto de la cabeza hay y de qué color es;
#   2. la abertura del ojo es lo blanco, el iris y la pupila; se rellena hacia abajo con la piel de justo encima del ojo
#      (columna a columna: es la piel del párpado, que baja);
#   3. el párpado es una rejilla pegada a la cara (0,4 mm por fuera), con esa piel y la línea de las pestañas: cerrado, la
#      línea abajo, siguiendo el borde de abajo del ojo; a medias, el párpado tapa la mitad de arriba y lo de abajo se ve;
#   4. van enteros con el hueso de la cabeza.
# Uso: python tools/blender/parpados.py -- entrada.glb salida.glb [carpeta para ver las texturas]
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
a = sys.argv[sys.argv.index('--') + 1:]
ENT, SAL = a[0], a[1]; VER = a[2] if len(a) > 2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ENT)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
ob = next(o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers))
me = ob.data; mw = ob.matrix_world
cab_m = next(k for k, m in enumerate(me.materials) if m and m.name != 'cuerpo')
img = next(n.image for n in me.materials[cab_m].node_tree.nodes if n.type == 'TEX_IMAGE' and n.image)
TW, TH = img.size; TX = np.empty(TW * TH * 4, dtype=np.float32); img.pixels.foreach_get(TX); TX = TX.reshape(TH, TW, 4)[:, :, :3]
# (los triángulos de la cabeza, con sus coordenadas de textura, para el árbol de rayos)
vs = [mw @ v.co for v in me.vertices]; tris, tuv, tnor = [], [], []
uvl = me.uv_layers.active.data; cn_ = me.corner_normals; rot_ = mw.to_3x3()
for poly in me.polygons:
    if poly.material_index != cab_m: continue
    li = list(poly.loop_indices)
    for k in range(1, len(li) - 1):
        ids = (li[0], li[k], li[k + 1]); tris.append(tuple(me.loops[i].vertex_index for i in ids)); tuv.append([tuple(uvl[i].uv) for i in ids])
        tnor.append([(rot_ @ Vector(cn_[i].vector)).normalized() for i in ids])
bvh = BVHTree.FromPolygons(vs, tris)
Z_TOP = max(vs[i].z for t in tris for i in t)
def mirar(x, z):
    # (desde delante, el punto de la cabeza en (x, z): posición, normal y color)
    hit = bvh.ray_cast(Vector((x, -0.5, z)), Vector((0, 1, 0)), 1.0)
    if hit[0] is None: return None
    p, n, fi, _ = hit; t = tris[fi]
    from mathutils.geometry import barycentric_transform
    bc = barycentric_transform(p, vs[t[0]], vs[t[1]], vs[t[2]], Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
    u = sum(bc[i] * tuv[fi][i][0] for i in range(3)) % 1; v = sum(bc[i] * tuv[fi][i][1] for i in range(3)) % 1
    ns = (tnor[fi][0] * bc[0] + tnor[fi][1] * bc[1] + tnor[fi][2] * bc[2]).normalized()   # (la normal suave de la cara, la de Meshy)
    return p, ns, TX[int(v * (TH - 1)), int(u * (TW - 1))]
PASO = 0.00025
cabeza = next(b.name for b in arm.data.bones if b.name.endswith('Head'))
nuevos = []
for lado, s in (('L', 1), ('R', -1)):
    # (la ventana: alrededor del ojo, buscado como lo blanco más grande de la cara a ese lado)
    # (la altura de la ventana, desde lo más alto de la cabeza: los ojos están entre 9 y 21 cm por debajo; con la ventana
    # fija de 1,59 a 1,67 m, el pelotari base, de 1,80, los tenía justo en el borde)
    # (12 dic 2026: hasta 25 cm. Con el moño de Ane lo más alto de la cabeza sube y sus ojos quedaban a 20 cm, cortados por abajo: salían
    # unos párpados partidos y fuera de sitio)
    xs = np.arange(0.005, 0.085, PASO) * s; zs = np.arange(Z_TOP - 0.25, Z_TOP - 0.09, PASO)
    C = np.zeros((len(zs), len(xs), 3)); Pp = np.full((len(zs), len(xs), 3), np.nan); Nn = np.zeros((len(zs), len(xs), 3))
    for i, z in enumerate(zs):
        for j, x in enumerate(xs):
            r = mirar(x, z)
            if r: Pp[i, j] = r[0]; Nn[i, j] = r[1]; C[i, j] = r[2]
    mx = C.max(2); mn = C.min(2); sat = (mx - mn) / np.maximum(mx, 1e-6)
    if VER: os.makedirs(VER, exist_ok=True); np.save(os.path.join(VER, f'cara_{lado}.npy'), C)
    import scipy.ndimage as ndi
    # la abertura: todo lo que no es piel alrededor del blanco del ojo —el blanco, el iris, la pupila y las pestañas—; la
    # ceja queda aparte, separada por piel. (El blanco del lado de la nariz está pintado más sombreado y rosado: por color
    # de blanco solo salía la mitad)
    # (9 dic 2026, pelotari base: su cara tiene más sombra alrededor del ojo y lo que «no es piel» se juntaba con la ceja y
    # con la sombra de la cuenca —salía un ojo de 55 × 46 mm—. Ahora: el blanco del ojo —los dos lados del iris— y, en su
    # caja, lo oscuro del iris y la pupila; la ceja queda fuera de la caja)
    blanco = (mx > 0.55) & (sat < 0.30)
    lb, nb = ndi.label(blanco)
    if nb == 0: print('sin ojo', lado); continue
    tam = ndi.sum(blanco, lb, range(1, nb + 1)); kb = int(np.argmax(tam)) + 1
    cz, cx = ndi.center_of_mass(lb == kb)
    blancos = lb == kb
    for q in range(1, nb + 1):
        if q == kb or tam[q - 1] < 0.08 * tam[kb - 1]: continue
        qz, qx = ndi.center_of_mass(lb == q)
        if abs(qz - cz) * PASO < 0.003 and abs(qx - cx) * PASO < 0.022: blancos |= lb == q
    fz = np.nonzero(blancos.any(1))[0]; fx = np.nonzero(blancos.any(0))[0]
    caja = np.zeros_like(blancos)
    caja[max(0, fz.min() - int(0.0012 / PASO)):fz.max() + int(0.0012 / PASO) + 1, max(0, fx.min() - int(0.001 / PASO)):fx.max() + int(0.001 / PASO) + 1] = True
    oscuro = (mx < 0.5) & caja
    ojo = ndi.binary_fill_holes(ndi.binary_closing(blancos | oscuro, iterations=4)) & caja
    lab_, n_ = ndi.label(ojo)
    if n_ > 1:
        cuenta = np.bincount(lab_[blancos].ravel(), minlength=n_ + 1); cuenta[0] = 0; ojo = lab_ == int(np.argmax(cuenta))
    S_ = ojo
    lab2, n2 = ndi.label(ojo)
    if n2 > 1: ojo = lab2 == (int(np.argmax(ndi.sum(ojo, lab2, range(1, n2 + 1)))) + 1)
    filas = np.nonzero(ojo.any(1))[0]; cols = np.nonzero(ojo.any(0))[0]
    if VER: np.save(os.path.join(VER, f'ojo_{lado}.npy'), np.stack([ojo, S_, blanco]))
    print(f'ojo {lado}: {ojo.sum()} celdas, ancho {len(cols) * PASO * 1000:.1f} mm, alto {len(filas) * PASO * 1000:.1f} mm')
    # (el borde de arriba y el de abajo de la abertura, columna a columna)
    arriba = np.full(len(xs), -1); abajo = np.full(len(xs), -1)
    for j in cols:
        f = np.nonzero(ojo[:, j])[0]; abajo[j] = f.min(); arriba[j] = f.max()   # (las filas crecen hacia arriba: z)
    # el párpado cubre la abertura y 1,2 mm alrededor
    # (y por arriba 3 mm más, para tapar las pestañas pintadas: al cerrar el ojo bajan)
    cubre = ndi.binary_dilation(ojo, iterations=int(0.0013 / PASO))
    arr_ = ojo.copy()
    for _ in range(int(0.003 / PASO)): arr_ = arr_ | np.roll(arr_, 1, axis=0)
    cubre = (cubre | (arr_ & ndi.binary_dilation(ojo, iterations=int(0.0015 / PASO), structure=np.ones((1, 3))))) & ~np.isnan(Pp[..., 0])
    # (y 2,6 mm más a los lados: los rabillos tienen el blanco más rosado y no siempre entran en lo que no es piel; con 2 mm
    # asomaba un hilo blanco en el lagrimal)
    cubre = ndi.binary_dilation(cubre, iterations=int(0.0026 / PASO), structure=np.ones((1, 3))) & ndi.binary_dilation(ojo, iterations=int(0.004 / PASO)) & ~np.isnan(Pp[..., 0])
    # (y nada que esté muy por delante de la cara —un mechón o la nariz, que el rayo encuentra antes—)
    y_ojo = np.nanmedian(Pp[ojo, 1]); cubre &= ~(np.nan_to_num(Pp[..., 1], nan=1.0) < y_ojo - 0.008)
    # (el párpado se separa 0,4 mm de la cara en el centro y casi nada en su borde: sin escalón que haga sombra)
    sep_ = 0.0004 * np.clip(ndi.distance_transform_edt(cubre) * PASO / 0.0012, 0.12, 1.0)
    # su piel: la de encima del ojo (4 mm por encima del borde de arriba, pasadas las pestañas), bajando por cada columna
    # (y de arriba abajo, del color de encima del ojo al de debajo —1,5 mm por debajo del borde de abajo—: la piel de debajo
    # del ojo está algo más sombreada, y con un solo color el párpado cerrado se veía como un óvalo más claro)
    piel = np.zeros_like(C); ii_ = np.arange(len(zs))
    for j in range(len(xs)):
        jj = j if arriba[j] >= 0 else min([q for q in cols if abs(q - j) < 20] or list(cols), key=lambda q: abs(q - j))
        top = min(len(zs) - 1, arriba[jj] + int(0.0042 / PASO)); bot = max(0, abajo[jj] - int(0.0015 / PASO))
        t_ = np.clip((ii_ - abajo[jj]) / max(1, arriba[jj] - abajo[jj]), 0, 1); t_ = t_ * t_ * (3 - 2 * t_)
        piel[:, j] = C[bot, j][None, :] * (1 - t_[:, None]) + C[top, j][None, :] * t_[:, None]
    # (suavizado de lado a lado, para que no se vean rayas)
    piel = ndi.uniform_filter(piel, size=(1, 9, 1))
    # (en el borde del párpado, el color de la cara que tiene debajo, y hacia el ojo la piel que baja: así no se ve el borde)
    dist_ojo = ndi.distance_transform_edt(~ojo) * PASO; ancho_ = max(1e-4, 0.0013)
    w_ = np.clip(1 - dist_ojo / ancho_, 0, 1)[..., None]
    piel = piel * w_ + C * (1 - w_)
    for nombre, frac in (('Eyelid_Closed', 0.18), ('Eyelid_Half', 0.55)):
        # (la línea de las pestañas: a una fracción de la altura de la abertura desde abajo; lo de debajo de ella, en el
        # párpado a medias, transparente)
        # (fuera del párpado, el color de la cara, transparente: si no, al filtrar la textura salía un contorno oscuro)
        tex = np.zeros((len(zs), len(xs), 4), dtype=np.float32); tex[..., :3] = np.where(cubre[..., None], piel, C); tex[..., 3] = cubre
        lin = np.full(len(xs), np.nan)
        # (los bordes de abajo y de arriba del ojo, ajustados a un arco —una parábola— con las columnas del centro: en los
        # rabillos el borde pintado hace ganchos)
        alto_ = arriba - abajo; cen_ = [j for j in cols if alto_[j] > 0.45 * alto_[cols].max()]
        pa = np.polyfit(cen_, abajo[cen_], 2); pr = np.polyfit(cen_, arriba[cen_], 2)
        for j in cols: lin[j] = np.polyval(pa, j) + frac * (np.polyval(pr, j) - np.polyval(pa, j))
        # (la línea, suave de lado a lado: los bordes del ojo van a saltos de una celda)
        for j in range(len(xs)):
            if np.isnan(lin[j]): continue
            for i in range(len(zs)):
                d = (i - lin[j]) * PASO
                if nombre == 'Eyelid_Half' and d < -0.0003: tex[i, j, 3] = 0
                # la línea, oscura, de 0,6 mm, más gruesa hacia fuera del ojo; y un poco de sombra encima
                g = 0.00035 * (1 + 0.6 * max(0.0, (j - cols.min()) / max(1, cols.max() - cols.min()) - 0.5) * 2) if s > 0 else 0.00035 * (1 + 0.6 * max(0.0, (cols.max() - j) / max(1, cols.max() - cols.min()) - 0.5) * 2)
                # (con el borde suave, sin dientes)
                k_ = float(np.clip(1 - (abs(d) - g) / 0.0003, 0, 1))
                if 0 < d < g + 0.0012: tex[i, j, :3] *= 0.85 + 0.15 * min(1.0, max(0.0, (d - g) / 0.0012))
                if k_ > 0: tex[i, j, :3] = tex[i, j, :3] * (1 - k_) + np.array([0.20, 0.09, 0.05]) * k_
        # malla: rejilla de las celdas que cubre, 0,4 mm por fuera de la cara
        bm = bmesh.new(); idx = {}; uvs = {}
        for i in range(len(zs)):
            for j in range(len(xs)):
                if not cubre[i, j] or np.isnan(Pp[i, j, 0]): continue
                p = Vector(Pp[i, j]) + Vector(Nn[i, j]) * float(sep_[i, j]); idx[(i, j)] = bm.verts.new(p)
        bm.verts.ensure_lookup_table()
        uvlay = bm.loops.layers.uv.new('UVMap')
        for (i, j), v in list(idx.items()):
            q = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
            if all(c in idx for c in q):
                f_ = bm.faces.new([idx[c] for c in (q if s > 0 else q[::-1])])
                for l in f_.loops:
                    ii, jj = next(c for c in q if idx[c] is l.vert); l[uvlay].uv = ((jj + 0.5) / len(xs), (ii + 0.5) / len(zs))
        for f_ in bm.faces: f_.normal_update()
        bm.verts.index_update(); nor_ = {v.index: tuple(Nn[i, j]) for (i, j), v in idx.items()}
        mesh = bpy.data.meshes.new(f'{nombre}_{lado}'); bm.to_mesh(mesh); bm.free()
        mesh.normals_split_custom_set_from_vertices([tuple(nor_.get(k, (0, -1, 0))) for k in range(len(mesh.vertices))])
        o = bpy.data.objects.new(f'{nombre}_{lado}', mesh); bpy.context.scene.collection.objects.link(o)
        # la textura del párpado
        im = bpy.data.images.new(f'{nombre}_{lado}', len(xs), len(zs), alpha=True); im.pixels.foreach_set(tex.ravel()); im.pack()
        mt = bpy.data.materials.new(f'{nombre}_{lado}'); mt.use_nodes = True; nt = mt.node_tree; bs = nt.nodes['Principled BSDF']
        tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = im; nt.links.new(tn.outputs['Color'], bs.inputs['Base Color']); nt.links.new(tn.outputs['Alpha'], bs.inputs['Alpha'])
        bs.inputs['Roughness'].default_value = 0.8; mt.blend_method = 'CLIP' if hasattr(mt, 'blend_method') else None
        try: mt.surface_render_method = 'DITHERED'
        except Exception: pass
        mesh.materials.append(mt)
        nuevos.append((o, nombre))
        if VER:
            os.makedirs(VER, exist_ok=True); t8 = (np.flipud(np.clip(tex, 0, 1)) * 255).astype(np.uint8)
            import struct, zlib
            def png(path, arr):
                h, w = arr.shape[:2]; raw = b''.join(b'\x00' + arr[y].tobytes() for y in range(h))
                def ch(t, d): c = struct.pack('>I', len(d)) + t + d; return c + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
                open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw, 6)) + ch(b'IEND', b''))
            png(os.path.join(VER, f'{nombre}_{lado}.png'), (t8 ** 1).astype(np.uint8))
# (los dos ojos de cada párpado, en una sola malla; con el hueso de la cabeza y en el grupo «lid» del juego, apagados)
for nombre in ('Eyelid_Half', 'Eyelid_Closed'):
    obs = [o for o, n in nuevos if n == nombre]
    if not obs: continue
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = nombre; o.data.name = nombre
    vg = o.vertex_groups.new(name=cabeza); vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    o.parent = arm; md = o.modifiers.new('esqueleto', 'ARMATURE'); md.object = arm
    o['group'] = 'lid'; o['default'] = False
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_extras=True, export_animations=True, export_image_format='AUTO')
print('exportado', SAL)
