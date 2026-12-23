// MODELOS SIN LO QUE NO SE USA (23 dic 2026; el autor: «va súper lento todo»). Hasta empezar un partido, el iPhone se bajaba 44 MB; parte era de más:
//  · los párpados —Eyelid_Closed y Eyelid_Half—: el juego los quita al cargar desde el 21 dic («Quita los párpados») y seguían dentro de cada archivo
//    —medio mega largo en los pelotaris, tres cuartos en los jueces—;
//  · dos botilleros enteros, de 2,5 MB cada uno, solo para copiarles el andar: ahora, un archivo con su esqueleto y esos movimientos (src/assets/meshy/pasos).
// No se vuelve a comprimir nada: se copian tal cual los trozos que se quedan y se quitan los demás; lo que se ve es exactamente lo mismo.
// Uso: node tools/aligera-glb.mjs parpados archivo.glb [más…]        (los reescribe en su sitio)
//      node tools/aligera-glb.mjs movimientos origen.glb destino.glb Walk,Idle3   (solo el esqueleto y esos movimientos)
//      node tools/aligera-glb.mjs comprueba [archivo.glb…]           (dice si alguno lleva aún párpados; sin archivos, todos los de la web; en errores-fijos)
import fs from 'node:fs'; import path from 'node:path';
const lee = (f) => { const b = fs.readFileSync(f), n = b.readUInt32LE(12), J = JSON.parse(b.subarray(20, 20 + n)); let o = 20 + n; const bin = o < b.length ? b.subarray(o + 8, o + 8 + b.readUInt32LE(o)) : Buffer.alloc(0); return { J, bin }; };
const PARP = /^Eyelid_(Closed|Half)$/;
/** Quita del JSON lo que ya nadie nombra y copia del binario solo los trozos que quedan. */
function recorta(J, bin) {
  // (los nodos que se quedan: los que cuelgan de la escena, y los huesos)
  const pon = (l, usados) => { const M = new Map(); const r = []; (l || []).forEach((x, i) => { if (usados.has(i)) { M.set(i, r.length); r.push(x); } }); return [r, M]; };
  const nodos = new Set(); const baja = (i) => { if (nodos.has(i)) return; nodos.add(i); for (const h of J.nodes[i].children || []) baja(h); };
  for (const s of J.scenes || []) for (const i of s.nodes || []) baja(i);
  const [N, mN] = pon(J.nodes, nodos); J.nodes = N; for (const n of N) if (n.children) { n.children = n.children.filter(i => mN.has(i)).map(i => mN.get(i)); if (!n.children.length) delete n.children; }
  for (const s of J.scenes || []) s.nodes = (s.nodes || []).filter(i => mN.has(i)).map(i => mN.get(i));
  for (const s of J.skins || []) { s.joints = s.joints.map(i => mN.get(i)); if (s.joints.some(i => i == null)) throw new Error('hueso perdido'); if (s.skeleton != null) s.skeleton = mN.get(s.skeleton); if (s.skeleton == null) delete s.skeleton; }
  for (const a of J.animations || []) { a.channels = a.channels.filter(c => mN.has(c.target.node)); for (const c of a.channels) c.target.node = mN.get(c.target.node);
    const [S, mS] = pon(a.samplers, new Set(a.channels.map(c => c.sampler))); a.samplers = S; for (const c of a.channels) c.sampler = mS.get(c.sampler); }
  const [ME, mM] = pon(J.meshes, new Set(N.map(n => n.mesh).filter(i => i != null))); J.meshes = ME; for (const n of N) if (n.mesh != null) n.mesh = mM.get(n.mesh);
  const [MA, mA] = pon(J.materials, new Set(ME.flatMap(m => m.primitives.map(p => p.material)).filter(i => i != null))); J.materials = MA; for (const m of ME) for (const p of m.primitives) if (p.material != null) p.material = mA.get(p.material);
  // (las texturas que nombra cada material, estén donde estén: también en las extensiones)
  const tex = []; const busca = (o, k) => { if (!o || typeof o !== 'object') return; if (/Texture$/.test(k) && typeof o.index === 'number') tex.push(o); for (const [q, v] of Object.entries(o)) busca(v, q); }; for (const m of MA) busca(m, '');
  const [TX, mT] = pon(J.textures, new Set(tex.map(t => t.index))); J.textures = TX; for (const t of tex) t.index = mT.get(t.index);
  const fuentes = TX.flatMap(t => [[t, 'source'], ...Object.values(t.extensions || {}).map(e => [e, 'source'])]).filter(([o]) => o.source != null);
  const [IM, mI] = pon(J.images, new Set(fuentes.map(([o]) => o.source))); J.images = IM; for (const [o] of fuentes) o.source = mI.get(o.source);
  const [SA, mSA] = pon(J.samplers, new Set(TX.map(t => t.sampler).filter(i => i != null))); J.samplers = SA; for (const t of TX) if (t.sampler != null) t.sampler = mSA.get(t.sampler);
  // (los datos que nombra alguien)
  const ref = []; for (const m of ME) for (const p of m.primitives) { for (const k of Object.keys(p.attributes)) ref.push([p.attributes, k]); if (p.indices != null) ref.push([p, 'indices']); for (const t of p.targets || []) for (const k of Object.keys(t)) ref.push([t, k]); if (p.extensions?.KHR_draco_mesh_compression) throw new Error('draco'); }
  for (const s of J.skins || []) if (s.inverseBindMatrices != null) ref.push([s, 'inverseBindMatrices']); for (const a of J.animations || []) for (const s of a.samplers) ref.push([s, 'input'], [s, 'output']);
  const [AC, mAC] = pon(J.accessors, new Set(ref.map(([o, k]) => o[k]))); J.accessors = AC; for (const [o, k] of ref) o[k] = mAC.get(o[k]);
  const rv = []; for (const a of AC) { if (a.bufferView != null) rv.push([a, 'bufferView']); if (a.sparse) rv.push([a.sparse.indices, 'bufferView'], [a.sparse.values, 'bufferView']); } for (const i of IM) if (i.bufferView != null) rv.push([i, 'bufferView']);
  const [BV, mB] = pon(J.bufferViews, new Set(rv.map(([o, k]) => o[k]))); J.bufferViews = BV; for (const [o, k] of rv) o[k] = mB.get(o[k]);
  const trozos = []; let o = 0; const copia = (r) => { const t = bin.subarray(r.byteOffset || 0, (r.byteOffset || 0) + r.byteLength), h = (8 - o % 8) % 8; if (h) { trozos.push(Buffer.alloc(h)); o += h; } r.byteOffset = o; trozos.push(t); o += t.length; };
  let hueco = 0; for (const v of BV) { const c = v.extensions?.EXT_meshopt_compression; if (c) { if ((c.buffer || 0) !== 0) throw new Error('otro buffer'); copia(c); if (v.buffer !== 0) { hueco += (8 - hueco % 8) % 8; v.byteOffset = hueco; hueco += v.byteLength; } } else { if ((v.buffer || 0) !== 0) throw new Error('otro buffer'); copia(v); } }
  J.buffers[0].byteLength = o; if (J.buffers[1]) J.buffers[1].byteLength = hueco;
  for (const k of ['meshes', 'materials', 'textures', 'images', 'samplers', 'animations', 'skins']) if (J[k] && !J[k].length) delete J[k];
  if (!J.meshes) for (const e of ['EXT_texture_webp', 'KHR_mesh_quantization']) for (const q of ['extensionsUsed', 'extensionsRequired']) if (J[q]) J[q] = J[q].filter(x => x !== e);
  return Buffer.concat(trozos);
}
/** Los datos de cada movimiento, cada uno en su trozo: en el archivo de Meshy van todos en un bloque comprimido, y con un solo movimiento se iba el bloque entero. */
async function separa(J, bin) {
  const { MeshoptDecoder: D, MeshoptEncoder: E } = await import('meshoptimizer'); await D.ready; await E.ready;
  const abiertos = new Map(), abre = (i) => { if (abiertos.has(i)) return abiertos.get(i); const v = J.bufferViews[i], c = v.extensions?.EXT_meshopt_compression; let r;
    if (c) { r = new Uint8Array(c.count * c.byteStride); D.decodeGltfBuffer(r, c.count, c.byteStride, bin.subarray(c.byteOffset || 0, (c.byteOffset || 0) + c.byteLength), c.mode, c.filter); } else r = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
    abiertos.set(i, { d: r, paso: v.byteStride || c?.byteStride }); return abiertos.get(i); };
  const TC = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, vistas = [], partes = []; let o = 0, hueco = 0;
  for (const a of J.accessors) { if (a.bufferView == null) continue; const { d, paso } = abre(a.bufferView), t = TC[a.componentType] * NC[a.type], p = Math.max(paso || t, t), g = Math.ceil(t / 4) * 4, out = new Uint8Array(a.count * g);
    for (let i = 0; i < a.count; i++) { const q = (a.byteOffset || 0) + i * p; out.set(d.subarray(q, q + t), i * g); }
    // (y otra vez comprimidos, sin perder nada; versión 0 del formato, la que entiende el lector de three.js: con la 1 no se leía nada)
    const z = E.encodeVertexBufferLevel(out, a.count, g, 2, 0), v = { buffer: 1, byteOffset: hueco, byteLength: out.length, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: o, byteLength: z.length, byteStride: g, mode: 'ATTRIBUTES', count: a.count } } };
    if (g !== t) throw new Error('datos sin alinear'); a.bufferView = vistas.length; delete a.byteOffset; vistas.push(v); partes.push(Buffer.from(z)); o += z.length; const h = (8 - o % 8) % 8; partes.push(Buffer.alloc(h)); o += h; hueco += Math.ceil(out.length / 8) * 8; }
  J.bufferViews = vistas; J.buffers = [{ byteLength: o }, { byteLength: hueco, extensions: { EXT_meshopt_compression: { fallback: true } } }]; return Buffer.concat(partes);
}
function escribe(f, J, bin) { let j = Buffer.from(JSON.stringify(J)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 0x20)]); const b = Buffer.concat([bin, Buffer.alloc((4 - bin.length % 4) % 4)]), c = Buffer.alloc(20), d = Buffer.alloc(8);
  c.write('glTF', 0); c.writeUInt32LE(2, 4); c.writeUInt32LE(28 + j.length + b.length, 8); c.writeUInt32LE(j.length, 12); c.write('JSON', 16); d.writeUInt32LE(b.length, 0); d.write('BIN\0', 4, 'latin1'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.concat([c, j, d, b])); }
const [que, ...R] = process.argv.slice(2), KB = (n) => (n / 1000).toFixed(0) + ' KB';
if (que === 'parpados') { let a = 0, d = 0, n = 0; for (const f of R) { const { J, bin } = lee(f), malos = new Set(J.nodes.map((x, i) => PARP.test(x.name || '') ? i : -1).filter(i => i >= 0)); if (!malos.size) continue;
  const antes = fs.statSync(f).size; for (const x of J.nodes) if (x.children) x.children = x.children.filter(i => !malos.has(i)); for (const s of J.scenes) s.nodes = s.nodes.filter(i => !malos.has(i)); const b = recorta(J, bin); escribe(f, J, b); const ya = fs.statSync(f).size; a += antes; d += ya; n++; if (R.length < 12) console.log(`${path.basename(f)}: ${KB(antes)} → ${KB(ya)}`); }
  console.log(`${n} modelos: ${(a / 1e6).toFixed(1)} MB → ${(d / 1e6).toFixed(1)} MB`); }
else if (que === 'movimientos') { const [de, a, cuales] = R, { J, bin } = lee(de), Q = cuales.split(','); J.animations = (J.animations || []).filter(x => Q.includes(x.name)); if (J.animations.length !== Q.length) throw new Error('faltan movimientos: ' + J.animations.map(x => x.name)); for (const n of J.nodes) { delete n.mesh; delete n.skin; } const b = await separa(J, recorta(J, bin)); escribe(a, J, b); console.log(`${path.basename(a)}: ${KB(fs.statSync(a).size)} (${path.basename(de)}, ${KB(fs.statSync(de).size)})`); }
else if (que === 'comprueba') { const T = R.length ? R : ['src/assets/meshy', 'src/assets/meshy/lod'].flatMap(d => fs.readdirSync(d).filter(f => /\.glb$/.test(f)).map(f => path.join(d, f))), M = T.filter(f => lee(f).J.nodes.some(x => PARP.test(x.name || ''))); console.log(M.length ? `MAL con párpados: ${M.map(f => path.basename(f)).join(', ')}` : 'modelos: sin párpados'); process.exit(M.length ? 1 : 0); }
