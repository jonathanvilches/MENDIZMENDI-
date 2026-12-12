// UN PELOTARI NUEVO = EL CUERPO DEL DE RIZOS CON OTRA CABEZA (10 dic 2026). El autor: «Si ves que el cuerpo femenino se te complica, ponemos el
// personaje que tenemos ahora, esa misma corpulencia para hombres y para mujeres, y lo único que cambie que sea la cara y ya está, la
// cabeza y ya está». Con el cuerpo de Meshy de la chica, al cruzar el brazo por delante (la derecha, el gancho, el saque) el húmero se
// metía en el pecho, y Meshy le había puesto los huesos de la columna y los pesos del tronco a su manera. Con el cuerpo del de rizos todo
// es lo ya aprobado: su esqueleto, todos sus golpes y movimientos, su camiseta azul y colorada (la dibuja el juego), sus tacos.
// Aquí: del de rizos se quita la cabeza (lo que hay por encima del cuello de la camiseta y los rizos de la nuca) y se pone la de Meshy
// del nuevo —con sus párpados y su boca (tools/blender/parpados.py y boca.py)—:
//   · del mismo tamaño que en su lámina respecto a su altura (CABEZA_ESC, 1,04: el de rizos mide 1,81 y la chica 1,74; los dos tienen
//     los ojos a 8,2 cm), con los ojos donde los tiene el de rizos;
//   · cortada a la altura del cuello de la camiseta del de rizos; en los 3,5 cm de encima (CUELLO_FUNDE) su cuello pasa a tener el
//     grosor, el centro y los pesos del del de rizos, y una tira de triángulos cose los dos bordes;
//   · la piel del cuerpo (brazos, manos, cuello) del tono de la de su cara (PIEL=0: no se toca).
// Uso: node tools/pelotari-cabeza.mjs <de-rizos.glb> <cabeza.glb> <salida.glb> [PX]
//      (de-rizos: src/assets/meshy/pelotari_nuevo.glb o _rojo, o los de lod/; cabeza: el de Meshy ya con párpados y boca)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize, dedup, prune, reorder, meshopt, textureCompress } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import sharp from 'sharp'; import * as THREE from 'three';
import { perfilCuello } from './pelotari-cuello-malla.mjs';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const [,, RIZOS, CAB, SAL, PXa] = process.argv; const PX = +(PXa || 2048);
const ESC = +(process.env.CABEZA_ESC || 1.04), FUNDE = +(process.env.CUELLO_FUNDE || 0.035), NB = 72;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const nom = (n) => n.getName().replace(/^mixamorig:?/, '');
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d > 1e-6) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx]; };
const matK = (skin) => { const J = skin.listJoints(), ib = skin.getInverseBindMatrices().getArray(); return new THREE.Matrix4().fromArray(J[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ib.slice(0, 16)))); };
function modelo(doc) {
  const R = doc.getRoot(), node = R.listNodes().find((n) => n.getMesh() && n.getSkin() && n.getName() === 'cuerpo'), skin = node.getSkin(), J = skin.listJoints(), NJ = J.map(nom), K = matK(skin);
  const JP = {}; J.forEach((j, i) => { JP[NJ[i]] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(j.getWorldMatrix())); });
  const parp = R.listNodes().filter((n) => /^Eyelid_(Closed|Half|Open)$/.test(n.getName()) && n.getMesh());
  return { R, node, skin, J, NJ, K, JP, parp };
}
const leer = (acc, i, out = []) => acc.getElement(i, out);
// (los ojos: el centro de los párpados cerrados, en el espacio del mundo)
function ojos(M) { const c = new THREE.Vector3(); let n = 0;
  for (const nd of M.parp.filter((x) => /Closed/.test(x.getName()))) { const K = matK(nd.getSkin()); for (const p of nd.getMesh().listPrimitives()) { const P = p.getAttribute('POSITION'), v = []; for (const i of new Set(p.getIndices().getArray())) { leer(P, i, v); c.add(new THREE.Vector3(...v).applyMatrix4(K)); n++; } } }
  return c.divideScalar(n); }

const B = await io.read(RIZOS), H = await io.read(CAB); await B.transform(dequantize()); await H.transform(dequantize());
const MB = modelo(B), MH = modelo(H), EB = ojos(MB), EH = ojos(MH);
let BAJA = 0; const T = (p) => { const r = p.clone().sub(EH).multiplyScalar(ESC).add(EB); r.y -= BAJA; return r; };
const KBi = MB.K.clone().invert(), buf = B.getRoot().listBuffers()[0];
console.log(`ojos: de rizos a ${EB.y.toFixed(3)} m, la cabeza nueva a ${EH.y.toFixed(3)}; escala ${ESC}`);

// ---- 1. EL DE RIZOS SIN CABEZA. Se queda todo lo que es camiseta (y los triángulos que cruzan su borde, que el juego dibuja ahí el cuello
// de la camiseta) y lo que está por debajo del corte —lo más alto de la camiseta en el cuello—; se van la cabeza, el cuello de encima y
// los rizos de la nuca (lo que va con la cabeza más de 0,6, aunque cuelgue más abajo)
const iHead = MB.NJ.indexOf('Head'), iNeck = MB.NJ.indexOf('Neck');
const cuelloN = MB.JP.Neck;
// (EL CORTE SIGUE EL CUELLO DE LA CAMISETA, ÁNGULO A ÁNGULO. A una sola altura, los triángulos que cruzan el borde de la camiseta —se quedan,
// que el juego dibuja ahí su cuello— subían por encima del corte en unos sitios y no en otros, y asomaban entre el cuello nuevo como un
// collar de jirones de piel y de camiseta. Ahora, a cada ángulo alrededor del cuello, el corte va justo por encima de lo más alto de esos
// triángulos: lo que queda del de rizos es la camiseta y la primera fila de piel sobre ella, y la cabeza nueva empieza ahí)
// (EL CORTE, A MEDIA ALTURA DEL CUELLO Y EN PIEL. El 10 dic se cortaba siguiendo el cuello de la camiseta y la costura quedaba encima de
// él: un collar de jirones de piel y de camiseta. Ahora, recto, CORTE_BAJO (1,5 cm) por debajo de lo más estrecho del cuello del de rizos
// —medido en su malla: tools/pelotari-cuello-malla.mjs—, a unos 3 cm por encima del cuello de la camiseta por los lados y a 1,5 por detrás,
// y por debajo de la mandíbula: la unión va en piel lisa, lejos de la tela y de la cara)
const trisB = []; for (const p of MB.node.getMesh().listPrimitives()) { const P = p.getAttribute('POSITION'), I = p.getIndices().getArray(), v = [], W = [];
  for (let i = 0; i < P.getCount(); i++) { leer(P, i, v); W.push(new THREE.Vector3(...v).applyMatrix4(MB.K).toArray()); } for (let t = 0; t < I.length; t += 3) trisB.push([W[I[t]], W[I[t + 1]], W[I[t + 2]]]); }
const perfil = perfilCuello(trisB, Object.fromEntries(Object.entries(MB.JP).map(([k, v]) => [k, v.toArray()])));
const yCorte = perfil.y0 - +(process.env.CORTE_BAJO || 0.015), yCorteEn = () => yCorte, CC = new THREE.Vector2(perfil.c[0], perfil.c[1]);
console.log(`corte: recto a ${(yCorte * 100).toFixed(1)} cm del suelo, ${(+(process.env.CORTE_BAJO || 0.015) * 100).toFixed(1)} bajo lo más estrecho del cuello (${(perfil.y0 * 100).toFixed(1)}; radio ${(perfil.r0 * 100).toFixed(1)} cm)`);
const bordeB = []; let quitados = 0, cicloB = null;
function compacta(prim, keep) {
  // (se queda con los triángulos de keep y solo con los puntos que usan)
  const I = prim.getIndices().getArray(), used = new Int32Array(prim.getAttribute('POSITION').getCount()).fill(-1); let n = 0; const NI = [];
  for (let t = 0; t < I.length; t += 3) { if (!keep[t / 3]) continue; for (let k = 0; k < 3; k++) { const i = I[t + k]; if (used[i] < 0) used[i] = n++; NI.push(used[i]); } }
  for (const s of prim.listSemantics()) { const a = prim.getAttribute(s), e = a.getElementSize(), src = a.getArray(), dst = new src.constructor(n * e);
    for (let i = 0; i < used.length; i++) if (used[i] >= 0) for (let k = 0; k < e; k++) dst[used[i] * e + k] = src[i * e + k];
    prim.setAttribute(s, B.createAccessor().setArray(dst).setType(a.getType()).setBuffer(buf).setNormalized(a.getNormalized())); }
  prim.setIndices(B.createAccessor().setArray(n > 65535 ? new Uint32Array(NI) : new Uint16Array(NI)).setType('SCALAR').setBuffer(buf)); return used;
}
// (EL CORTE, POR EL PLANO Y NO POR TRIÁNGULOS ENTEROS. Quedándose con los triángulos enteros de un lado, el borde salía en dientes de sierra,
// y al juntar los dos bordes se doblaban triángulos y asomaban trozos de textura. Aquí los triángulos que cruzan el plano se parten por él:
// los puntos nuevos, justo en el plano, llevan todo mezclado de los dos de su arista —sitio, normal, textura, pesos y los datos de la
// camiseta—, y el borde es una línea limpia. Devuelve los puntos del borde)
function cortaPorPlano(doc, prim, Kw, yC, arriba) { return cortaPorCampo(doc, prim, (D, i) => { const y = new THREE.Vector3(...D.POSITION[i]).applyMatrix4(Kw).y; return arriba ? yC - y : y - yC; }); }
// (lo mismo con cualquier corte: campo(D, i) da, de cada punto, a qué lado queda —se queda lo que da 0 o menos— y por dónde pasa el corte, 0)
function cortaPorCampo(doc, prim, campo) {
  const sem = prim.listSemantics(), A = Object.fromEntries(sem.map((x) => [x, prim.getAttribute(x)])), n0 = A.POSITION.getCount(), I = prim.getIndices().getArray(), bf = doc.getRoot().listBuffers()[0];
  const D = Object.fromEntries(sem.map((x) => [x, Array.from({ length: n0 }, (_, i) => A[x].getElement(i, []))])), Y = D.POSITION.map((_, i) => campo(D, i)), yC = 0;
  const dentro = (i) => Y[i] <= 0, cache = new Map(), borde = new Set();
  const corte = (a, b) => { const key = a < b ? `${a},${b}` : `${b},${a}`; if (cache.has(key)) return cache.get(key); const t = (yC - Y[a]) / (Y[b] - Y[a]), k = Y.length;
    for (const x of sem) { if (x === 'JOINTS_0') continue; if (x === 'WEIGHTS_0') { const acc = new Map(); for (const [i, f] of [[a, 1 - t], [b, t]]) for (let c = 0; c < 4; c++) if (D.WEIGHTS_0[i][c] > 0) acc.set(D.JOINTS_0[i][c], (acc.get(D.JOINTS_0[i][c]) || 0) + D.WEIGHTS_0[i][c] * f);
        const L = [...acc.entries()].sort((u, v) => v[1] - u[1]).slice(0, 4), sw = L.reduce((u, v) => u + v[1], 0); const jj = [0, 0, 0, 0], ww = [0, 0, 0, 0]; L.forEach(([j2, w2], c) => { jj[c] = j2; ww[c] = w2 / sw; }); D.JOINTS_0.push(jj); D.WEIGHTS_0.push(ww); continue; }
      const va = D[x][a], vb = D[x][b]; let v = va.map((u, e) => u + (vb[e] - u) * t);
      // (si la arista cruza una costura de la textura —sus dos puntos en trozos distintos de ella—, mezclar daría un color de otro sitio:
      // el punto nuevo coge el del punto que se queda)
      if (/^TEXCOORD/.test(x) && Math.hypot(...vb.map((u, e) => u - va[e])) > 0.02) v = (dentro(a) ? va : vb).slice();
      if (x === 'NORMAL') { const l = Math.hypot(...v) || 1; v.forEach((u, e) => { v[e] = u / l; }); } D[x].push(v); }
    Y.push(yC); cache.set(key, k); borde.add(k); return k; };
  const tris = [];
  for (let t = 0; t < I.length; t += 3) { const T3 = [I[t], I[t + 1], I[t + 2]], d = T3.map(dentro), nd = d.filter(Boolean).length;
    if (nd === 3) { tris.push(...T3); continue; } if (nd === 0) continue;
    // (girado para que el que se queda solo —dentro o fuera— vaya primero, sin cambiar el sentido)
    const solo = nd === 1 ? d.indexOf(true) : d.indexOf(false), [p0, p1, p2] = [T3[solo], T3[(solo + 1) % 3], T3[(solo + 2) % 3]], e1 = corte(p0, p1), e2 = corte(p0, p2);
    if (nd === 1) tris.push(p0, e1, e2); else tris.push(e1, p1, p2, e1, p2, e2); }
  for (const i of Y.keys()) if (Math.abs(Y[i] - yC) < 1e-7) borde.add(i);
  const used = new Int32Array(Y.length).fill(-1); let n = 0; const NI = tris.map((i) => (used[i] < 0 ? (used[i] = n++) : used[i]));
  for (const x of sem) { const a = A[x], e = a.getElementSize(), dst = new (a.getArray().constructor)(n * e); for (let i = 0; i < Y.length; i++) if (used[i] >= 0) for (let c = 0; c < e; c++) dst[used[i] * e + c] = D[x][i][c];
    prim.setAttribute(x, doc.createAccessor().setArray(dst).setType(a.getType()).setBuffer(bf).setNormalized(a.getNormalized())); }
  prim.setIndices(doc.createAccessor().setArray(n > 65535 ? new Uint32Array(NI) : new Uint16Array(NI)).setType('SCALAR').setBuffer(bf));
  return new Set([...borde].filter((i) => used[i] >= 0).map((i) => used[i]));
}
// (EL CORTE, POR EL BORDE DEL CUELLO DE LA CAMISETA DEL DE RIZOS —el autor, 10 dic 2026: «puedes cortar también el cuello justo donde la
// camiseta, para que el pliegue de la camiseta tape el recorte»—. Cada punto de su malla sabe a cuánto está del borde de la camiseta
// (_CAMISETA; dentro, positivo): cerca del cuello, se queda la camiseta y se va la piel de encima, partiendo los triángulos justo por el borde.
// La cabeza nueva empieza ahí mismo: la costura es el borde de la tela)
// (MARGEN: el corte va CUELLO_MARGEN —6 mm— por encima del borde de la tela, en la piel del cuello justo sobre el ribete. Justo en el borde, la
// cabeza se unía a lo de más fuera del ribete y su cuello se abría hasta allí, tapándolo como una gorguera de piel)
// (desde el 10 dic, más noche: 0 —justo en el borde de la tela—. Con la cabeza cortada PUENTE más arriba y la franja, ya no hay gorguera, y la
// tira de piel del cuerpo que dejaba el margen salía de otro tono: una línea clara sobre el ribete)
const MARGEN = +(process.env.CUELLO_MARGEN ?? 0) * 10;   // (en decímetros, como _CAMISETA)
const bordesB = new Map();
for (const p of MB.node.getMesh().listPrimitives()) bordesB.set(p, cortaPorCampo(B, p, (D, i) => { const w = new THREE.Vector3(...D.POSITION[i]).applyMatrix4(MB.K);
  if (Math.hypot(w.x - CC.x, w.z - CC.y) > 0.16 || w.y < perfil.y0 - 0.16) return -1; return D._CAMISETA ? -(D._CAMISETA[i][0] + MARGEN) : 1; }));
for (const p of MB.node.getMesh().listPrimitives()) {
  const P = p.getAttribute('POSITION'), C = p.getAttribute('_CAMISETA'), JO = p.getAttribute('JOINTS_0'), WE = p.getAttribute('WEIGHTS_0'), nv = P.getCount(), I = p.getIndices().getArray();
  const Y = new Float32Array(nv), cam = new Uint8Array(nv), cab = new Uint8Array(nv), W = []; const v = [], c = [], j = [], w = [];
  for (let i = 0; i < nv; i++) { leer(P, i, v); const q = new THREE.Vector3(...v).applyMatrix4(MB.K); W.push(q); Y[i] = q.y; if (C) { leer(C, i, c); cam[i] = c[0] > 0 ? 1 : 0; }
    leer(JO, i, j); leer(WE, i, w); let hw = 0; for (let k = 0; k < 4; k++) if (j[k] === iHead) hw += w[k]; cab[i] = hw > 0.6 && q.y > cuelloN.y - 0.06 ? 1 : 0; }
  const keep = new Uint8Array(I.length / 3);
  for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], d = I[t + 2]; const enCam = cam[a] || cam[b] || cam[d]; const fuera = false;
    keep[t / 3] = enCam || !fuera ? 1 : 0; if (!keep[t / 3]) quitados++; }
  // (el borde que queda: las aristas de un solo triángulo de los que se quedan, cerca del cuello)
  const cnt = new Map(), ek = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a);
  for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const a = I[t + k], b = I[t + (k + 1) % 3], key = ek(a, b); const e = cnt.get(key) || [0, 0]; if (keep[t / 3]) e[0]++; else e[1]++; cnt.set(key, e); }
  const enPlano = (i) => bordesB.get(p).has(i);
  const LZ = lazoDeFuera(I, enPlano, (i) => W[i], CC), enBorde = LZ.fuera; if (LZ.fuera.size && LZ.ciclo) cicloB = LZ.ciclo; if (enBorde.size) console.log(`de rizos: ${LZ.n} lazo(s) de borde en el corte; se cose el de fuera (${enBorde.size} puntos)`);
  const used = compacta(p, keep), P2 = p.getAttribute('POSITION'), N2 = p.getAttribute('NORMAL'), J2 = p.getAttribute('JOINTS_0'), W2 = p.getAttribute('WEIGHTS_0'), U2 = p.getAttribute('TEXCOORD_0');
  // (el borde, justo en el plano del corte: se suben sus puntos lo que les falte —menos que un lado de triángulo—; así los dos bordes, el
  // del de rizos y el de la cabeza, quedan en la misma línea y la costura no tiene tira que se vea)
  for (const i of enBorde) { if (used[i] < 0) continue; const k = used[i]; bordeB.push({ q: W[i], n: new THREE.Vector3(...leer(N2, k)), j: leer(J2, k).slice(), w: leer(W2, k).slice(), uv: U2 ? leer(U2, k).slice() : null, mat: p.getMaterial() }); }
}
console.log(`de rizos: ${quitados} triángulos de la cabeza quitados; borde del cuello de ${bordeB.length} puntos`);
// (EL BORDE DE FUERA. Una malla de Meshy puede tener en el cuello más de una capa —la piel y otra por dentro—; cortada, deja un lazo de borde
// por cada una. Solo el de fuera se cose: estirar hacia él el de dentro levantaba una pestaña de triángulos del revés. De los puntos del
// borde, los lazos que forman sus aristas de borde; se queda el de más radio medio)
function lazoDeFuera(I, esBorde, pos, C) {
  // (los puntos repetidos en las costuras de la textura —el mismo sitio, dos puntos— cuentan como uno: si no, cada trozo de textura daba su
  // propio pedazo de borde)
  const clave = new Map(), kd = (i) => { if (!clave.has(i)) { const q = pos(i); clave.set(i, `${Math.round(q.x * 1e5)},${Math.round(q.y * 1e5)},${Math.round(q.z * 1e5)}`); } return clave.get(i); };
  const cnt = new Map();
  for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const a = I[t + k], b = I[t + (k + 1) % 3]; if (!esBorde(a) || !esBorde(b)) continue; const ka = kd(a), kb = kd(b); if (ka === kb) continue; const key = ka < kb ? ka + '|' + kb : kb + '|' + ka; cnt.set(key, (cnt.get(key) || 0) + 1); }
  const vec = new Map(); for (const [key, n] of cnt) { if (n !== 1) continue; const [a, b] = key.split('|'); (vec.get(a) || vec.set(a, []).get(a)).push(b); (vec.get(b) || vec.set(b, []).get(b)).push(a); }
  const visto = new Set(), lazos = [];
  for (const v0 of vec.keys()) { if (visto.has(v0)) continue; const L = [], pila = [v0]; visto.add(v0); while (pila.length) { const v = pila.pop(); L.push(v); for (const w of vec.get(v) || []) if (!visto.has(w)) { visto.add(w); pila.push(w); } } lazos.push(new Set(L)); }
  const deClave = new Map(); for (const [i, k] of clave) (deClave.get(k) || deClave.set(k, []).get(k)).push(i);
  const radio = (L) => { let s2 = 0, n = 0; for (const k of L) { const q = pos(deClave.get(k)[0]); s2 += Math.hypot(q.x - C.x, q.z - C.y); n++; } return s2 / n; };
  // (el del cuello da la vuelta entera al centro: un lazo que solo ocupa un lado —el de una coleta o una barbilla cortadas— no lo es)
  const vuelta = (L) => { const B = new Set(); for (const k of L) { const q = pos(deClave.get(k)[0]); B.add(Math.floor((Math.atan2(q.x - C.x, q.z - C.y) + Math.PI) / (2 * Math.PI) * 24) % 24); } return B.size >= 20 ? 1 : 0; };
  lazos.sort((a, b) => (vuelta(b) - vuelta(a)) || (radio(b) * Math.sqrt(b.size) - radio(a) * Math.sqrt(a.size)));
  if (process.env.DIAG) for (const L of lazos) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9; for (const k of L) { const q = pos(deClave.get(k)[0]); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } console.log(`  lazo de ${L.size} puntos: radio medio ${(radio(L) * 100).toFixed(1)} cm; x ${(x0 * 100).toFixed(1)}..${(x1 * 100).toFixed(1)}, z ${(z0 * 100).toFixed(1)}..${(z1 * 100).toFixed(1)}, y ${(y0 * 100).toFixed(1)}..${(y1 * 100).toFixed(1)}; centro del corte ${(C.x * 100).toFixed(1)}, ${(C.y * 100).toFixed(1)}`); }
  const fuera = new Set(); for (const k of lazos[0] || []) for (const i of deClave.get(k)) fuera.add(i);
  // (y sus puntos en el orden en que van por el borde, si es un lazo limpio —cada punto con dos vecinos—)
  let ciclo = null; const L0 = lazos[0]; if (L0 && [...L0].every((k) => (vec.get(k) || []).filter((w) => L0.has(w)).length === 2)) {
    const k0 = L0.values().next().value; ciclo = [k0]; let prev = null, cur = k0;
    while (true) { const nx = vec.get(cur).filter((w) => L0.has(w) && w !== prev)[0]; if (nx === undefined || nx === k0) break; ciclo.push(nx); prev = cur; cur = nx; if (ciclo.length > L0.size) { ciclo = null; break; } }
    if (ciclo && ciclo.length !== L0.size) ciclo = null; }
  return { fuera, n: lazos.length, ciclo };
}
// (el centro del borde: el círculo que mejor pasa por él)
const circulo = (L) => { let cx = 0, cz = 0; for (const q of L) { cx += q.x; cz += q.z; } cx /= L.length; cz /= L.length;
  for (let it = 0; it < 20; it++) { let r = 0; for (const q of L) r += Math.hypot(q.x - cx, q.z - cz); r /= L.length; let gx = 0, gz = 0; for (const q of L) { const d = Math.hypot(q.x - cx, q.z - cz) || 1e-6; gx += (q.x - cx) / d * (d - r); gz += (q.z - cz) / d * (d - r); } cx += gx / L.length; cz += gz / L.length; }
  return new THREE.Vector2(cx, cz); };
const CB = circulo(bordeB.map((b) => b.q)), ang = (q, C) => Math.atan2(q.x - C.x, q.z - C.y), bin = (a) => ((Math.floor((a + Math.PI) / (2 * Math.PI) * NB) % NB) + NB) % NB;
const porAng = (L, C, f) => { const s = new Float64Array(NB), n = new Float64Array(NB); for (const x of L) { const b = bin(ang(x.q, C)); s[b] += f(x); n[b]++; }
  const v = Array.from(s, (x, b) => (n[b] ? x / n[b] : NaN)); for (let b = 0; b < NB; b++) if (Number.isNaN(v[b])) { let k = 1; while (k < NB && Number.isNaN(v[(b + k) % NB]) && Number.isNaN(v[(b - k + NB) % NB])) k++; v[b] = Number.isNaN(v[(b + k) % NB]) ? v[(b - k + NB) % NB] : v[(b + k) % NB]; } return v; };
const enAng = (v, a) => { const f = (a + Math.PI) / (2 * Math.PI) * NB - 0.5, b0 = Math.floor(f), t = f - b0; return v[((b0 % NB) + NB) % NB] * (1 - t) + v[(((b0 + 1) % NB) + NB) % NB] * t; };
const RB = porAng(bordeB, CB, (x) => Math.hypot(x.q.x - CB.x, x.q.z - CB.y));
// (la altura del borde del cuello de la camiseta a cada ángulo: por ahí se corta también la cabeza)
const HB = porAng(bordeB, CB, (x) => x.q.y), hEn = (a) => enAng(HB, a);
console.log(`borde del cuello de la camiseta: delante a ${(hEn(0) * 100).toFixed(1)} cm del suelo, a los lados ${(hEn(Math.PI / 2) * 100).toFixed(1)} y ${(hEn(-Math.PI / 2) * 100).toFixed(1)}, detrás ${(hEn(Math.PI) * 100).toFixed(1)}`);

// (EL LARGO DEL CUELLO, COMO EL DEL DE RIZOS —el autor, 10 dic 2026: «que no se quede muy alto el cuello… que tenga la distancia que tendría
// un ser humano normal»—. Puesta por los ojos, una cabeza de cara más corta deja la barbilla más alta y el cuello más largo. Se mide, en el
// perfil de delante —el corte de la malla por el plano del medio—, a qué altura se va hacia delante la barbilla, en el de rizos y en la
// cabeza nueva ya puesta, y la cabeza nueva se baja lo que sobra: del cuello de la camiseta a la barbilla, lo mismo que el de rizos)
function perfilDelante(tris, cx, cz) { const M = new Map();
  // (cada triángulo que cruza el plano deja un tramo; se recorre entero, de 0,5 en 0,5 mm, para que ninguna altura se quede sin dato)
  for (const P of tris) { const X = []; for (let k = 0; k < 3; k++) { const p = P[k], q = P[(k + 1) % 3], dp = p[0] - cx, dq = q[0] - cx; if ((dp <= 0) === (dq <= 0)) continue; const t = dp / (dp - dq); X.push([p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t - cz]); }
    if (X.length < 2) continue; const [A, B2] = X, n = Math.max(1, Math.ceil(Math.abs(B2[0] - A[0]) / 0.0005));
    for (let i = 0; i <= n; i++) { const y = A[0] + (B2[0] - A[0]) * i / n, z = A[1] + (B2[1] - A[1]) * i / n, kb = Math.floor(y / 0.002); if (z > (M.get(kb) ?? -9)) M.set(kb, z); } }
  return (y) => M.get(Math.floor(y / 0.002)) ?? NaN; }
function barbilla(tris) { const zf = perfilDelante(tris, CB.x, CB.y), y0 = hEn(0) + PUENTE0, cu = [];
  for (let y = y0; y < y0 + 0.015; y += 0.002) if (!isNaN(zf(y))) cu.push(zf(y)); cu.sort((a, b) => a - b); const zN = cu[cu.length >> 1]; let zC = -9;
  for (let y = y0; y < EB.y - 0.05; y += 0.002) if (zf(y) > zC) zC = zf(y);
  if (process.env.DIAG) console.log('  perfil delante', zN.toFixed(3), zC.toFixed(3), Array.from({ length: 40 }, (_, k) => y0 + k * 0.004).map((y) => `${(y * 100).toFixed(1)}:${(zf(y) * 100).toFixed(1)}`).join(' '));
  for (let y = y0; y < EB.y - 0.05; y += 0.002) if (zf(y) > zN + 0.5 * (zC - zN)) return y; return NaN; }
const PUENTE0 = +(process.env.CUELLO_PUENTE || 0.025);
{ const trisH = []; for (const p of MH.node.getMesh().listPrimitives()) { if (/boca/i.test(p.getMaterial()?.getName() || '')) continue; const P = p.getAttribute('POSITION'), I = p.getIndices().getArray(), v = [], W = [];
    for (let i = 0; i < P.getCount(); i++) { leer(P, i, v); W.push(T(new THREE.Vector3(...v).applyMatrix4(MH.K)).toArray()); } for (let t = 0; t < I.length; t += 3) trisH.push([W[I[t]], W[I[t + 1]], W[I[t + 2]]]); }
  const bB = barbilla(trisB), bH = barbilla(trisH); BAJA = process.env.CUELLO_BAJA !== undefined ? +process.env.CUELLO_BAJA : Math.max(0, Math.min(0.03, (bH - bB) || 0));
  console.log(`cuello: de la camiseta (delante, ${(hEn(0) * 100).toFixed(1)} cm) a la barbilla, el de rizos ${((bB - hEn(0)) * 100).toFixed(1)} cm y la cabeza nueva ${((bH - hEn(0)) * 100).toFixed(1)}; se baja la cabeza ${(BAJA * 100).toFixed(1)} cm`); }

// ---- 2. LA CABEZA NUEVA: sus huesos que el de rizos no tiene (la mandíbula y los de la boca), colgados de la cabeza del de rizos
const idx = new Map(MB.NJ.map((n, i) => [n, i])); const nuevos = [];
const IBM = MB.skin.getInverseBindMatrices(); let IB = Array.from(IBM.getArray());
for (let i = 0; i < MH.J.length; i++) { const n = MH.NJ[i]; if (idx.has(n)) continue;
  // (solo los que cuelgan de la cabeza)
  let p = MH.J[i].getParentNode(), deCab = false; while (p) { if (nom(p) === 'Head') { deCab = true; break; } p = p.getParentNode(); } if (!deCab) continue;
  const Wh = new THREE.Matrix4().fromArray(MH.J[i].getWorldMatrix()), pos = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); Wh.decompose(pos, q, s);
  const Wn = new THREE.Matrix4().compose(T(pos), q, new THREE.Vector3(1, 1, 1));
  const par = nom(MH.J[i].getParentNode()), padre = idx.has(par) ? MB.J[idx.get(par)] : nuevos.find((x) => x.n === par)?.node; if (!padre) continue;
  const Wp = padre.__W || new THREE.Matrix4().fromArray(padre.getWorldMatrix()), L = Wp.clone().invert().multiply(Wn), lp = new THREE.Vector3(), lq = new THREE.Quaternion(), ls = new THREE.Vector3(); L.decompose(lp, lq, ls);
  const node = B.createNode(MH.J[i].getName()).setTranslation(lp.toArray()).setRotation(lq.toArray()).setScale(ls.toArray()); node.__W = Wn; padre.addChild(node);
  MB.skin.addJoint(node); IB = IB.concat(Wn.clone().invert().multiply(MB.K).elements); idx.set(n, MB.J.length + nuevos.length); nuevos.push({ n, node }); }
IBM.setArray(new Float32Array(IB)); console.log(`huesos nuevos en la cabeza: ${nuevos.map((x) => x.n).join(', ') || 'ninguno'}`);
const mapaJ = (jj) => MH.NJ[jj] && idx.has(MH.NJ[jj]) ? idx.get(MH.NJ[jj]) : idx.get('Head');
// (los huesos que son la cabeza o cuelgan de ella, por su número en el de rizos)
const J_CAB = idx.get('Head'), _deCab = new Map(), deCabeza = (J2) => { if (!_deCab.has(J2)) { let n = J2 < MB.J.length ? MB.J[J2] : nuevos[J2 - MB.J.length]?.node, ok = false; while (n) { if (nom(n) === 'Head') { ok = true; break; } n = n.getParentNode(); } _deCab.set(J2, ok); } return _deCab.get(J2); };
let pesoACab = 0, nACab = 0;

// (la textura de la cabeza: la de Meshy recortada a lo que usa la cabeza)
async function texturaRecortada(mat, U, uvs) { const img = Buffer.from(mat.getBaseColorTexture().getImage()), meta = await sharp(img).metadata();
  let u0 = 1, v0 = 1, u1 = 0, v1 = 0; for (let i = 0; i < uvs.length; i += 2) { u0 = Math.min(u0, uvs[i]); u1 = Math.max(u1, uvs[i]); v0 = Math.min(v0, uvs[i + 1]); v1 = Math.max(v1, uvs[i + 1]); }
  const m = 4 / meta.width; u0 = Math.max(0, u0 - m); v0 = Math.max(0, v0 - m); u1 = Math.min(1, u1 + m); v1 = Math.min(1, v1 + m);
  const x = Math.floor(u0 * meta.width), y = Math.floor(v0 * meta.height), w = Math.ceil(u1 * meta.width) - x, h = Math.ceil(v1 * meta.height) - y;
  const png = await sharp(img).extract({ left: x, top: y, width: w, height: h }).png().toBuffer();
  for (let i = 0; i < uvs.length; i += 2) { uvs[i] = (uvs[i] * meta.width - x) / w; uvs[i + 1] = (uvs[i + 1] * meta.height - y) / h; }
  return { png, w, h, frac: (w * h) / (meta.width * meta.height) }; }
const material = (nombre, src, png) => { const t = B.createTexture(nombre).setImage(png).setMimeType('image/png');
  return B.createMaterial(nombre).setBaseColorTexture(t).setBaseColorFactor(src.getBaseColorFactor()).setMetallicFactor(src.getMetallicFactor()).setRoughnessFactor(src.getRoughnessFactor()).setDoubleSided(src.getDoubleSided()).setAlphaMode(src.getAlphaMode()); };

// (la tira de la franja: los colores por columna, los huecos rellenos con el vecino más cercano y suavizados con los de al lado —la última
// columna es la primera repetida—; y pintada: a lo ancho, entre columna y columna; de abajo arriba, del color de abajo al de arriba)
function rellenaSuaviza(L, def) { const n = L.length - 1, A = L.slice(0, n); if (A.every((x) => !x)) return L.map(() => def.slice());
  const R = A.map((x, i) => { if (x) return x; for (let d = 1; d < n; d++) { const a = A[(i + d) % n], b = A[(i - d + n) % n]; if (a || b) return a || b; } return def; });
  const S = R.map((_, i) => [0, 1, 2].map((e) => { let s2 = 0, w = 0; for (let d = -3; d <= 3; d++) { const f = 4 - Math.abs(d); s2 += R[(i + d + n) % n][e] * f; w += f; } return s2 / w; })); return [...S, S[0]]; }
function pintaTira(NI, { W, H, HS, MT, NC, top, bot }) {
  if (process.env.TIRA_VERDE) { top = top.map(() => [0, 1, 0]); bot = bot.map(() => [0, 0.4, 1]); }
  for (let r = 0; r < HS; r++) { const t = Math.min(1, Math.max(0, (r + 0.5 - MT) / (HS - 2 * MT)));
    for (let x = 0; x < W; x++) { const f = Math.min(NC - 1, Math.max(0, (x + 0.5) / W * NC - 0.5)), c0 = Math.floor(f), c1 = Math.min(NC - 1, c0 + 1), u = f - c0, o = ((H + r) * W + x) * 4;
      for (let e = 0; e < 3; e++) { const b = bot[c0][e] * (1 - u) + bot[c1][e] * u, a = top[c0][e] * (1 - u) + top[c1][e] * u; NI[o + e] = Math.round(Math.min(255, (b + (a - b) * t) * 255)); } NI[o + 3] = 255; } } }

// ---- 3. la cabeza: de la malla del nuevo, lo que queda por encima del corte una vez puesta en su sitio
const mallaB = MB.node.getMesh(); let pielCara = null, pielCuelloH = null, franja = null, perfilCuelloT = null;
const yCorteH = (yCorte - EB.y) / ESC + EH.y;
// (LA CABEZA, CORTADA PUENTE —2,5 cm— MÁS ARRIBA, Y UNA FRANJA DE PIEL NUEVA HASTA EL CUELLO DEL DE RIZOS. Cortada justo en la línea, la cabeza
// de Meshy traía por debajo trozos de sus propios hombros —su trapecio—, que al coserlos se abrían como una falda y tapaban el ribete de la
// camiseta. Ahora de la cabeza solo queda su cuello por encima de PUENTE, y entre su borde y el del de rizos se hace una franja nueva: a cada
// punto del borde del de rizos, el del borde de la cabeza a su mismo ángulo; entre los dos, filas con la altura repartida y el grosor pasando
// del uno al otro con una curva suave; la piel, la del borde de la cabeza; los pesos, de los de un borde a los del otro. Sin geometría de
// Meshy que no sea cuello, sin escalones ni pestañas)
const PUENTE = +(process.env.CUELLO_PUENTE || 0.025), FILAS = 8;   // (el plano del corte, en el sitio de la cabeza antes de ponerla en el cuerpo)
for (const p of MH.node.getMesh().listPrimitives()) {
  // (LO QUE CUELGA DE LA CABEZA SE QUEDA —12 dic 2026: a Garazi el corte le dejaba la coleta cortada a ras del cuello, y a Iñigo le quitaba la
  // punta de la barbilla; además, el borde de ese trozo se tomaba por el del cuello y la cabeza se cosía a él: un escalón alrededor del
  // cuello—. De lo que el corte quitaría, el pedazo grande es el cuerpo; los demás —el final de una coleta que baja por detrás del cuello, una
  // barbilla más baja que lo más estrecho del cuello— no tocan el cuerpo, cuelgan de la cabeza: se conservan enteros)
  const cuelga = new Set();
  if (!/boca/i.test(p.getMaterial()?.getName() || '')) { const P0 = p.getAttribute('POSITION'), I0 = p.getIndices().getArray(), v0 = [], Q0 = []; for (let i = 0; i < P0.getCount(); i++) { leer(P0, i, v0); Q0.push(T(new THREE.Vector3(...v0).applyMatrix4(MH.K))); }
    const campo0 = (q) => (Math.hypot(q.x - CB.x, q.z - CB.y) > 0.14 && q.y < perfil.y0) ? 1 : hEn(ang(q, CB)) + PUENTE - q.y, fuera0 = Q0.map((q) => campo0(q) > 0);
    const kq = Q0.map((q) => `${Math.round(q.x * 1e5)},${Math.round(q.y * 1e5)},${Math.round(q.z * 1e5)}`), rep = new Map(), id = kq.map((k, i) => { if (!rep.has(k)) rep.set(k, i); return rep.get(k); });
    const pad = id.slice(), raiz = (x) => { while (pad[x] !== x) { pad[x] = pad[pad[x]]; x = pad[x]; } return x; };
    for (let t = 0; t < I0.length; t += 3) for (let k = 0; k < 3; k++) { const a = I0[t + k], b = I0[t + (k + 1) % 3]; if (fuera0[a] && fuera0[b]) { const ra = raiz(id[a]), rb = raiz(id[b]); if (ra !== rb) pad[rb] = ra; } }
    const G = new Map(); for (let i = 0; i < Q0.length; i++) { if (!fuera0[i]) continue; const r = raiz(id[i]), g = G.get(r) || { n: 0, y0: 9, y1: -9, L: [] }; g.n++; g.y0 = Math.min(g.y0, Q0[i].y); g.y1 = Math.max(g.y1, Q0[i].y); g.L.push(i); G.set(r, g); }
    const ps = [...G.values()].sort((a, b) => b.n - a.n);
    for (const g of ps.slice(1)) { for (const i of g.L) cuelga.add(i); console.log(`cabeza: un pedazo que cuelga de ella (${g.n} puntos, de ${(g.y0 * 100).toFixed(1)} a ${(g.y1 * 100).toFixed(1)} cm del suelo) se conserva entero`); } }
  const bordeCorte = /boca/i.test(p.getMaterial()?.getName() || '') ? new Set() : cortaPorCampo(H, p, (D, i) => { if (cuelga.has(i)) return -1; const q = T(new THREE.Vector3(...D.POSITION[i]).applyMatrix4(MH.K));
    if (Math.hypot(q.x - CB.x, q.z - CB.y) > 0.14 && q.y < perfil.y0) return 1; return hEn(ang(q, CB)) + PUENTE - q.y; });
  const esBoca = /boca/i.test(p.getMaterial()?.getName() || ''); const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), UV = p.getAttribute('TEXCOORD_0'), JO = p.getAttribute('JOINTS_0'), WE = p.getAttribute('WEIGHTS_0'), I = p.getIndices().getArray(), nv = P.getCount();
  const Q = [], v = []; for (let i = 0; i < nv; i++) { leer(P, i, v); Q.push(T(new THREE.Vector3(...v).applyMatrix4(MH.K))); }
  const keep = []; for (let t = 0; t < I.length; t += 3) { const ok = esBoca || true; if (ok) keep.push(I[t], I[t + 1], I[t + 2]); }
  if (!keep.length) continue;
  // (los trocitos sueltos que deja el corte junto al cuello —una punta de pelo o de oreja, partida—: pedazos pequeños, separados del resto, que
  // no suben por encima de lo más estrecho del cuello. Fuera)
  if (!esBoca) { const kq = (i) => `${Math.round(Q[i].x * 1e5)},${Math.round(Q[i].y * 1e5)},${Math.round(Q[i].z * 1e5)}`, padre = new Map(), raiz = (x) => { while (padre.get(x) !== x) { padre.set(x, padre.get(padre.get(x))); x = padre.get(x); } return x; };
    for (const i of keep) { const k = kq(i); if (!padre.has(k)) padre.set(k, k); }
    for (let t = 0; t < keep.length; t += 3) { const a = raiz(kq(keep[t])); for (const i of [keep[t + 1], keep[t + 2]]) { const b = raiz(kq(i)); if (a !== b) padre.set(b, a); } }
    const tam = new Map(), alto = new Map(); for (const i of new Set(keep)) { const r = raiz(kq(i)); tam.set(r, (tam.get(r) || 0) + 1); alto.set(r, Math.max(alto.get(r) ?? -9, Q[i].y)); }
    const total = [...tam.values()].reduce((a, b) => a + b, 0), fuera = new Set([...tam.keys()].filter((r) => tam.get(r) < total * 0.02 && alto.get(r) < perfil.y0));
    if (fuera.size) { const K2 = []; for (let t = 0; t < keep.length; t += 3) if (!fuera.has(raiz(kq(keep[t])))) K2.push(keep[t], keep[t + 1], keep[t + 2]); console.log(`cabeza: ${fuera.size} trocitos sueltos junto al corte, fuera (${(keep.length - K2.length) / 3} triángulos)`); keep.length = 0; keep.push(...K2); } }
  // (EL CUELLO, DE UNA SOLA CURVA —el autor, 10 dic 2026: «aún hay escalones, hay que suavizar todo el perfil»—. Del borde de la camiseta a
  // un poco por encima del corte de la cabeza —1,5 cm delante, 2,5 detrás, siempre por debajo de la mandíbula y del pelo—, a cada ángulo, el
  // grosor sigue una curva suave: sale del grosor del cuello del de rizos junto al ribete y llega al de la cabeza nueva con su misma
  // inclinación, sin quiebros. La franja va entera por esa curva, y la piel de la cabeza en ese tramo se lleva a ella poco a poco —del todo
  // en el corte, nada arriba—: se van los bultos de su cuello de Meshy —el ribete de su camiseta, que dejaba un escalón— y el estrechamiento
  // de golpe sobre la camiseta)
  const zonaH = new Map();
  if (!esBoca && process.env.ALISA !== '0') { const yb = (a) => hEn(a) + PUENTE, NY = 24, DY = 0.0025;   // (de yb a yb + 6 cm, de 2,5 en 2,5 mm)
    // (el grosor de la cabeza, medido en su superficie —puntos repartidos por cada triángulo, que el cuello de Meshy tiene pocos vértices—:
    // a cada ángulo y altura, el del 30 % más de dentro —la piel, no las orejas ni los mechones—)
    const C = Array.from({ length: NB * NY }, () => []), mete = (q) => { const a = ang(q, CB), r = Math.hypot(q.x - CB.x, q.z - CB.y); if (r > 0.11) return; const k = Math.floor((q.y - yb(a)) / DY); if (k < 0 || k >= NY) return; C[bin(a) * NY + k].push(r); };
    for (let t = 0; t < keep.length; t += 3) { const A = Q[keep[t]], B1 = Q[keep[t + 1]], C1 = Q[keep[t + 2]], h0 = yb(ang(A, CB)); if (Math.max(A.y, B1.y, C1.y) < h0 - 0.005 || Math.min(A.y, B1.y, C1.y) > h0 + NY * DY + 0.005) continue;
      for (let i = 0; i <= 6; i++) for (let j = 0; i + j <= 6; j++) mete(new THREE.Vector3().addScaledVector(A, i / 6).addScaledVector(B1, j / 6).addScaledVector(C1, (6 - i - j) / 6)); }
    // (una coleta que cuelga por detrás del cuello, a unos centímetros de la nuca, tiene muchos más puntos que la nuca y se llevaba la medida:
    // si entre los de dentro y los de fuera hay un hueco de más de 1,5 cm, solo cuentan los de dentro —la piel—)
    const rC = (b, k) => { let L = [...C[((b - 1 + NB) % NB) * NY + k], ...C[b * NY + k], ...C[((b + 1) % NB) * NY + k]].sort((x, y) => x - y);
      for (let i = 5; i < L.length - 1; i++) if (L[i + 1] - L[i] > 0.015) { L = L.slice(0, i + 1); break; }
      return L.length >= 6 ? L[Math.floor(L.length * 0.3)] : NaN; };
    // (HASTA DÓNDE ES CUELLO: a cada ángulo, subiendo desde el corte, hasta donde el grosor empieza a abrirse —la mandíbula, la nuca con el
    // pelo, la oreja—, 2,5 mm antes; entre 1,5 y 5 cm por encima del corte)
    const Y1 = new Array(NB).fill(NaN), R1 = new Array(NB).fill(NaN), SL = new Array(NB).fill(NaN);
    for (let b = 0; b < NB; b++) { const r = Array.from({ length: NY }, (_, k) => rC(b, k)); let kmin = -1; for (let k = 0; k < NY - 4; k++) if (!Number.isNaN(r[k]) && (kmin < 0 || r[k] < r[kmin])) kmin = k; if (kmin < 0) continue;
      let kt = NY - 1; for (let k = kmin + 1; k < NY - 1; k++) if (!(r[k] <= r[kmin] + 0.006) && !(r[k + 1] <= r[kmin] + 0.006)) { kt = k - 1; break; }   // (dos alturas seguidas abiertas, o sin piel: ahí acaba)
      Y1[b] = Math.min(0.05, Math.max(0.015, kt * DY)); if (process.env.DIAG && b % 9 === 0) console.log(`  ángulo ${((b + 0.5) / NB * 360 - 180).toFixed(0)}°: ${r.map((x) => Number.isNaN(x) ? '·' : (x * 100).toFixed(1)).join(' ')} → hasta ${(Y1[b] * 100).toFixed(1)} cm`); }
    const rellenaC = (v) => { if (v.every((x) => Number.isNaN(x))) return false; for (let b = 0; b < NB; b++) if (Number.isNaN(v[b])) { let k = 1; while (Number.isNaN(v[(b + k) % NB]) && Number.isNaN(v[(b - k + NB) % NB])) k++; v[b] = Number.isNaN(v[(b + k) % NB]) ? v[(b - k + NB) % NB] : v[(b + k) % NB]; } return true; };
    const suavizaC = (v, w) => { const o = v.slice(); for (let b = 0; b < NB; b++) { let s2 = 0, n = 0; for (let d = -w; d <= w; d++) { const f = w + 1 - Math.abs(d); s2 += o[(b + d + NB) % NB] * f; n += f; } v[b] = s2 / n; } };
    if (rellenaC(Y1)) { if (process.env.DIAG) console.log('  hasta (cm):', Y1.map((x) => (x * 100).toFixed(1)).join(' '));
      { const o = Y1.slice(); for (let b = 0; b < NB; b++) { const L = [-3, -2, -1, 0, 1, 2, 3].map((d) => o[(b + d + NB) % NB]).sort((x, y) => x - y); Y1[b] = L[2]; } } suavizaC(Y1, 3);   // (de los siete vecinos, el tercero más bajo —sin dejarse llevar por uno suelto—: que no se meta en la mandíbula ni en el pelo)
      const Lz = (a) => enAng(Y1, a), y1 = (a) => yb(a) + Lz(a);
      // (arriba del todo, el grosor y la inclinación del cuello de la cabeza, en su último centímetro y medio)
      for (let b = 0; b < NB; b++) { const pts = []; for (let k = 0; k < NY; k++) { const yk = (k + 0.5) * DY; if (yk < Y1[b] - 0.015 || yk > Y1[b]) continue; const r = rC(b, k); if (!Number.isNaN(r)) pts.push([yk, r]); }
        if (pts.length < 2) continue; const my = pts.reduce((s2, x) => s2 + x[0], 0) / pts.length, mr = pts.reduce((s2, x) => s2 + x[1], 0) / pts.length; let sxy = 0, sxx = 0; for (const [y, r] of pts) { sxy += (y - my) * (r - mr); sxx += (y - my) ** 2; }
        SL[b] = Math.max(-1.2, Math.min(1.2, sxx > 1e-10 ? sxy / sxx : 0)); R1[b] = mr + SL[b] * (Y1[b] - my); }
      if (rellenaC(R1) && rellenaC(SL)) { suavizaC(R1, 3); suavizaC(SL, 4);
        const rt = (a, y) => { const y0 = hEn(a), h = y1(a) - y0, t = Math.min(1, Math.max(0, (y - y0) / h)), p0 = enAng(RB, a), p1 = enAng(R1, a), m1 = enAng(SL, a), m0 = (p1 - p0) / h;
          return (2 * t ** 3 - 3 * t ** 2 + 1) * p0 + (t ** 3 - 2 * t ** 2 + t) * h * m0 + (-2 * t ** 3 + 3 * t ** 2) * p1 + (t ** 3 - t ** 2) * h * m1; };
        // (los puntos de la piel del cuello, a la curva: del todo hasta el 60 % del tramo —ni arrugas ni el ribete de Meshy—, y de ahí arriba,
        // poco a poco, hasta quedarse como estaban)
        let mov = 0, dmax = 0; for (const i of new Set(keep)) { const q = Q[i], a = ang(q, CB), r = Math.hypot(q.x - CB.x, q.z - CB.y), u = (q.y - yb(a)) / Lz(a); if (u < -0.05 || u > 1) continue;   // (los del borde del corte caen a veces una décima de milímetro por debajo: también)
          if (r > rt(a, q.y) + 0.02) continue;   // (orejas, mandíbula o mechones, más fuera que el cuello: no)
          const uu = Math.min(1, Math.max(0, (u - 0.6) / 0.4)), w = 1 - uu * uu * (3 - 2 * uu), rn = r + (rt(a, q.y) - r) * w, ux = (q.x - CB.x) / (r || 1), uz = (q.z - CB.y) / (r || 1);
          Q[i] = new THREE.Vector3(CB.x + ux * rn, q.y, CB.y + uz * rn); dmax = Math.max(dmax, Math.abs(rn - r)); zonaH.set(i, w); mov++; }
        perfilCuelloT = rt; const cm = (v, a) => (enAng(v, a) * 100).toFixed(1), A4 = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
        console.log(`cuello alisado: hasta ${A4.map((a) => cm(Y1, a)).join(' / ')} cm sobre el corte (delante / lado / detrás / lado); ${mov} puntos de la cabeza llevados a la curva (lo que más, ${(dmax * 1000).toFixed(1)} mm); grosor arriba ${A4.map((a) => cm(R1, a)).join(' / ')} cm`); } } }
  const usados = [...new Set(keep)], nuevo = new Map(usados.map((i, k) => [i, k]));
  // (su borde de abajo: las aristas de un solo triángulo cerca del corte)
  const cnt = new Map(), ek = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a); for (let t = 0; t < keep.length; t += 3) for (let k = 0; k < 3; k++) { const key = ek(keep[t + k], keep[t + (k + 1) % 3]); cnt.set(key, (cnt.get(key) || 0) + 1); }
  // (su borde de abajo: los puntos que el corte dejó justo en el plano, cerca del cuello)
  let bordeH = new Set(), cicloH = null; if (!esBoca) { const LZ = lazoDeFuera(keep, (i) => bordeCorte.has(i), (i) => Q[i], CB); bordeH = LZ.fuera; cicloH = LZ.ciclo; console.log(`cabeza: ${LZ.n} lazo(s) de borde en el corte; se cose el de fuera (${bordeH.size} puntos)`); }
  // (el cuello, fundido con el del de rizos en sus FUNDE de abajo: el centro, el grosor por ángulos y los pesos)
  let CH = null, RH = null; if (bordeH.size > 20) { const L = [...bordeH].map((i) => ({ q: Q[i] })); CH = circulo(L.map((x) => x.q)); RH = porAng(L, CH, (x) => Math.hypot(x.q.x - CH.x, x.q.z - CH.y)); }
  const pos = new Float32Array(usados.length * 3), nor = new Float32Array(usados.length * 3), uv = new Float32Array(usados.length * 2), jo = new Uint16Array(usados.length * 4), we = new Float32Array(usados.length * 4);
  const fundir = (q, f) => { if (!CH || f <= 0) return q; const a = ang(q, CH), r = Math.hypot(q.x - CH.x, q.z - CH.y), rr = r * (1 + f * (enAng(RB, a) / enAng(RH, a) - 1)), cx = CH.x + (CB.x - CH.x) * f, cz = CH.y + (CB.y - CH.y) * f;
    return new THREE.Vector3(cx + Math.sin(a) * rr, q.y, cz + Math.cos(a) * rr); };
  const cercanoB = (q) => { let best = null, bd = 1e9; for (const b of bordeB) { const d = b.q.distanceToSquared(q); if (d < bd) { bd = d; best = b; } } return best; };
  const sm = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
  // (los puntos del borde de la cabeza, encima de la línea del borde del de rizos: a su mismo ángulo alrededor del cuello, el punto de esa
  // línea —entre sus dos puntos vecinos—)
  const LBo = bordeB.map((b) => ({ q: b.q, a: ang(b.q, CB) })).sort((x, y) => x.a - y.a);
  const enLinea = (a) => { let i0 = LBo.length - 1; for (let k2 = 0; k2 < LBo.length; k2++) if (LBo[k2].a <= a) i0 = k2; const A = LBo[i0], Bq = LBo[(i0 + 1) % LBo.length];
    let da = Bq.a - A.a; if (da <= 0) da += 2 * Math.PI; let ta = a - A.a; if (ta < 0) ta += 2 * Math.PI; return A.q.clone().lerp(Bq.q, Math.min(1, ta / da)); };
  usados.forEach((i, k) => { const f = 0; const q = Q[i]; const m = q.clone().applyMatrix4(KBi); pos.set(m.toArray(), k * 3);
    const n = new THREE.Vector3(...leer(N, i)).transformDirection(MH.K).transformDirection(KBi); nor.set(n.toArray(), k * 3); uv.set(leer(UV, i), k * 2);
    const j = leer(JO, i), w = leer(WE, i), acc = new Map(); for (let c = 0; c < 4; c++) if (w[c] > 0) { const J2 = mapaJ(j[c]); acc.set(J2, (acc.get(J2) || 0) + w[c] * (1 - f)); }
    // (EL PELO Y LA CARA, CON LA CABEZA —12 dic 2026—. El final de una coleta que cuelga junto a la espalda traía de Meshy parte del peso en
    // el cuello y la columna: al girar la cabeza se quedaba atrás y la coleta se retorcía. Lo que cuelga por debajo del corte, y por detrás
    // —de 100° a cada lado hacia la nuca— lo que no es piel del cuello —más de 1,5 cm fuera de su curva—, pasa ese peso al hueso de la
    // cabeza, poco a poco entre 1,5 y 3,5 cm. La cara y los lados se quedan como venían)
    if (!esBoca) { const a = ang(q, CB), r = Math.hypot(q.x - CB.x, q.z - CB.y), bajo = q.y < hEn(a) + PUENTE - 0.002, g = bajo ? 1 : perfilCuelloT ? sm((r - perfilCuelloT(a, q.y) - 0.015) / 0.02) * sm((Math.abs(a) * 180 / Math.PI - 100) / 20) : 0;
      if (g > 0) { let s0 = 0; for (const [J2, ww] of [...acc]) if (!deCabeza(J2)) { s0 += ww * g; acc.set(J2, ww * (1 - g)); } if (s0 > 0) { acc.set(J_CAB, (acc.get(J_CAB) || 0) + s0); pesoACab += s0; if (s0 > 0.02) nACab++; } } }
    if (f > 0) { const b = cercanoB(q); for (let c = 0; c < 4; c++) if (b.w[c] > 0) acc.set(b.j[c], (acc.get(b.j[c]) || 0) + b.w[c] * f); }
    const L = [...acc.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4), s = L.reduce((x, y) => x + y[1], 0); L.forEach(([jj, ww], c) => { jo[k * 4 + c] = jj; we[k * 4 + c] = ww / s; }); });
  if (!esBoca && nACab) console.log(`cabeza: ${nACab} puntos de pelo o de cara con peso en el cuello o la espalda, pasados al hueso de la cabeza`);
  let idxs = keep.map((i) => nuevo.get(i)); const idxsCab = idxs;
  // (la costura: los puntos del borde del de rizos, repetidos aquí, y una tira de triángulos entre los dos bordes, por ángulos)
  // (con el corte por el plano, los dos bordes ya van uno encima del otro: la tira de costura sobra —sus triángulos, finísimos, cogían textura
  // de otro sitio y asomaban como astillas claras—. TIRA=1 la vuelve a poner)
  let extra = 0;
  if (!esBoca && bordeH.size > 20) {
    // (los dos bordes, ordenados por su ángulo alrededor del cuello; de la cabeza, uno por sitio —en las costuras de su textura hay dos—)
    const visto = new Set(), LHb = [];
    for (const i of bordeH) { const kq = `${Math.round(Q[i].x * 1e5)},${Math.round(Q[i].y * 1e5)},${Math.round(Q[i].z * 1e5)}`; if (visto.has(kq)) continue; visto.add(kq); const k = nuevo.get(i); LHb.push({ q: Q[i], a: ang(Q[i], CB), uv: [uv[k * 2], uv[k * 2 + 1]], n: new THREE.Vector3(nor[k * 3], nor[k * 3 + 1], nor[k * 3 + 2]), j: Array.from(jo.slice(k * 4, k * 4 + 4)), w: Array.from(we.slice(k * 4, k * 4 + 4)) }); }
    const visB = new Set(), LBb = []; for (const b of bordeB) { const kq = `${Math.round(b.q.x * 1e5)},${Math.round(b.q.y * 1e5)},${Math.round(b.q.z * 1e5)}`; if (visB.has(kq)) continue; visB.add(kq); LBb.push({ ...b, a: ang(b.q, CB) }); }
    // (EN EL ORDEN DEL BORDE, NO POR ÁNGULO: los dos bordes, cada uno en el orden en que van sus aristas —ordenados por ángulo, donde el borde
    // se dobla un poco, dos puntos se cruzaban—; los dos girando hacia el mismo lado y empezando por el de menor ángulo. Los ángulos, seguidos
    // —sin el salto de π a -π— para ir cosiendo)
    const kq3 = (q) => `${Math.round(q.x * 1e5)},${Math.round(q.y * 1e5)},${Math.round(q.z * 1e5)}`;
    const ordena = (L, ciclo) => { if (ciclo) { const pos2 = new Map(ciclo.map((k, i) => [k, i])); if (L.every((x) => pos2.has(kq3(x.q)))) L.sort((x, y) => pos2.get(kq3(x.q)) - pos2.get(kq3(y.q))); else L.sort((x, y) => x.a - y.a); } else L.sort((x, y) => x.a - y.a);
      let giro = 0; for (let i = 0; i < L.length; i++) { let d = L[(i + 1) % L.length].a - L[i].a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; giro += d; } if (giro < 0) L.reverse();
      let i0 = 0; for (let i = 1; i < L.length; i++) if (L[i].a < L[i0].a) i0 = i; const R = L.slice(i0).concat(L.slice(0, i0)); let acc = R[0].a; R.forEach((x, i) => { if (i) { let d = x.a - R[i - 1].a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; acc += d; } x.au = acc; }); return R; };
    { const R = ordena(LBb, cicloB); LBb.length = 0; LBb.push(...R); } { const R = ordena(LHb, cicloH); LHb.length = 0; LHb.push(...R); }
    console.log(`franja: bordes en el orden de sus aristas (de rizos ${cicloB ? 'sí' : 'por ángulo'}, cabeza ${cicloH ? 'sí' : 'por ángulo'})`);
    // (el borde de la cabeza a un ángulo cualquiera —seguido—: entre sus dos puntos vecinos)
    const nh = LHb.length, enCab = (au) => { let a = au; while (a < LHb[0].au) a += 2 * Math.PI; while (a >= LHb[0].au + 2 * Math.PI) a -= 2 * Math.PI;
      let i0 = 0; for (let k = 0; k < nh; k++) if (LHb[k].au <= a) i0 = k; const A = LHb[i0], Bq = LHb[(i0 + 1) % nh], Bau = i0 + 1 < nh ? Bq.au : Bq.au + 2 * Math.PI, t = Math.min(1, Math.max(0, (a - A.au) / Math.max(1e-9, Bau - A.au)));
      const acc = new Map(); for (const [P2, f2] of [[A, 1 - t], [Bq, t]]) for (let c = 0; c < 4; c++) if (P2.w[c] > 0) acc.set(P2.j[c], (acc.get(P2.j[c]) || 0) + P2.w[c] * f2);
      return { q: A.q.clone().lerp(Bq.q, t), n: A.n.clone().lerp(Bq.n, t).normalize(), acc }; };
    // (FILAS filas por columna, de la línea del de rizos —la fila 0, sus mismos puntos— hacia el borde de la cabeza; la de arriba del todo son
    // los propios puntos del borde de la cabeza —sus sitios y sus pesos—, cosidos a la última fila como una cremallera: así ningún punto de la
    // franja cae a mitad de una arista de la cabeza, que al moverse abría rendijas finísimas como una línea de puntos)
    // (una columna más al final, la primera repetida: así la vuelta se cierra sin que la textura salte de un extremo de la tira al otro)
    const base = usados.length, P3 = [], N3 = [], U3 = [], J3 = [], W3 = [], nc = LBb.length, tri = [], cols = [...LBb, { ...LBb[0], au: LBb[0].au + 2 * Math.PI }], tiraUV = [];
    const pon = (w3, n3, acc, f, k) => { P3.push(...w3.clone().applyMatrix4(KBi).toArray()); N3.push(...n3.toArray()); U3.push(0, 0); tiraUV.push([f, k]);
      const L = [...acc.entries()].sort((x, y2) => y2[1] - x[1]).slice(0, 4), sw = L.reduce((x, y2) => x + y2[1], 0); for (let c = 0; c < 4; c++) { J3.push(L[c] ? L[c][0] : 0); W3.push(L[c] ? L[c][1] / sw : 0); } };
    cols.forEach((B0, c) => { const T0 = enCab(B0.au), rB = Math.hypot(B0.q.x - CB.x, B0.q.z - CB.y), rT = Math.hypot(T0.q.x - CB.x, T0.q.z - CB.y), sa = Math.sin(B0.a), ca = Math.cos(B0.a);
      const nB = B0.n.clone().transformDirection(KBi);
      const offB = perfilCuelloT ? rB - perfilCuelloT(B0.a, B0.q.y) : 0;   // (lo que el punto de abajo se sale de la curva —la media por ángulos—, repartido hasta nada arriba)
      for (let k = 0; k < FILAS; k++) { const t = k / FILAS, sv = t * t * (3 - 2 * t), y = B0.q.y + (T0.q.y - B0.q.y) * t, r = perfilCuelloT ? perfilCuelloT(B0.a, y) + offB * (1 - sv) : rB + (rT - rB) * sv;
        const w3 = k === 0 ? B0.q.clone() : new THREE.Vector3(CB.x + r * sa, y, CB.y + r * ca);
        const acc = new Map(); for (let e = 0; e < 4; e++) if (B0.w[e] > 0) acc.set(B0.j[e], (acc.get(B0.j[e]) || 0) + B0.w[e] * (1 - t)); for (const [jj, ww] of T0.acc) acc.set(jj, (acc.get(jj) || 0) + ww * t);
        pon(w3, nB.clone().lerp(T0.n, t).normalize(), acc, c, k); } });
    // (arriba: el borde de la cabeza, empezando a la altura —en ángulo— de la primera columna y dando la vuelta entera, con el primero repetido)
    const a0 = cols[0].au, TOP = LHb.map((x) => { let au = x.au; while (au < a0) au += 2 * Math.PI; while (au >= a0 + 2 * Math.PI) au -= 2 * Math.PI; return { ...x, au }; });
    { let i0 = 0; for (let i = 1; i < nh; i++) if (TOP[i].au < TOP[i0].au) i0 = i; const R = TOP.slice(i0).concat(TOP.slice(0, i0)); TOP.length = 0; TOP.push(...R, { ...R[0], au: R[0].au + 2 * Math.PI }); }
    const colDe = (au) => { let c = 0; while (c < nc - 1 && cols[c + 1].au <= au) c++; return c + Math.min(1, Math.max(0, (au - cols[c].au) / Math.max(1e-9, cols[c + 1].au - cols[c].au))); };
    const baseTop = base + cols.length * FILAS;
    for (const X of TOP) { const acc = new Map(); for (let e = 0; e < 4; e++) if (X.w[e] > 0) acc.set(X.j[e], (acc.get(X.j[e]) || 0) + X.w[e]); pon(X.q, X.n.clone(), acc, colDe(X.au), FILAS); }
    const id = (c, k) => base + c * FILAS + k; franja = { base, cols, tiraUV };
    for (let c = 0; c < nc; c++) for (let k = 0; k < FILAS - 1; k++) tri.push(id(c, k), id(c + 1, k), id(c + 1, k + 1), id(c, k), id(c + 1, k + 1), id(c, k + 1));
    // (la cremallera: se avanza por el lado cuyo siguiente punto va antes en ángulo; pero si así el triángulo saldría vuelto hacia dentro —donde
    // el borde de la cabeza da un pequeño quiebro— y avanzando por el otro lado no, por el otro)
    const pv = (k) => new THREE.Vector3(P3[(k - base) * 3], P3[(k - base) * 3 + 1], P3[(k - base) * 3 + 2]); let fuera = 0; const cM = new THREE.Vector3(CB.x, hEn(0) + PUENTE / 2, CB.y).applyMatrix4(KBi);
    const sgn = (i0, i1, i2) => { const a = pv(i0), b = pv(i1), c = pv(i2), n = b.clone().sub(a).cross(c.clone().sub(a)); return n.dot(a.clone().sub(new THREE.Vector3(cM.x, a.y, cM.z))); };
    { let fq = 0; for (let t = 0; t < tri.length; t += 3) fq += sgn(tri[t], tri[t + 1], tri[t + 2]) > 0 ? 1 : -1; const dir = fq >= 0 ? 1 : -1; let i = 0, j = 0, cambios = 0; const kT = FILAS - 1, nT = TOP.length - 1;
      while (i < nc || j < nT) { const tA = [id(i, kT), id(i + 1, kT), baseTop + j], tB = [id(i, kT), baseTop + j + 1, baseTop + j];
        let A = i < nc && (j >= nT || cols[i + 1].au <= TOP[j + 1].au); const okA = i < nc && sgn(...tA) * dir > 0, okB = j < nT && sgn(...tB) * dir > 0;
        if (A && !okA && okB) { A = false; cambios++; } else if (!A && !okB && okA) { A = true; cambios++; }
        if (A) { tri.push(...tA); i++; } else { tri.push(...tB); j++; } }
      if (cambios) console.log(`franja: cremallera, ${cambios} paso(s) por el otro lado para no volver un triángulo`); }
    // (el sentido de los triángulos, hacia fuera)
    for (let t = 0; t < tri.length; t += 3) { const a = pv(tri[t]), b = pv(tri[t + 1]), c = pv(tri[t + 2]), n = b.clone().sub(a).cross(c.clone().sub(a)); const cc = new THREE.Vector3(cM.x, a.y, cM.z); fuera += n.dot(a.clone().sub(cc)) > 0 ? 1 : -1; }
    if (fuera < 0) for (let t = 0; t < tri.length; t += 3) { const x = tri[t + 1]; tri[t + 1] = tri[t + 2]; tri[t + 2] = x; }
    if (process.env.DIAG) { let mal = 0; for (let t = 0; t < tri.length; t += 3) { const a = pv(tri[t]), b = pv(tri[t + 1]), c = pv(tri[t + 2]), n = b.clone().sub(a).cross(c.clone().sub(a)); const cc = new THREE.Vector3(cM.x, a.y, cM.z), d = n.dot(a.clone().sub(cc)), ar = n.length() / 2;
      if (d <= 0 || ar < 1e-9) { mal++; const w = a.clone().applyMatrix4(MB.K); console.log(`  triángulo raro ${t / 3}${t / 3 >= (nc * (FILAS - 1)) * 2 ? ' (cremallera)' : ''}: ángulo ${(ang(w, CB) * 180 / Math.PI).toFixed(1)}°, y ${(w.y * 100).toFixed(2)} cm, área ${(ar * 1e6).toFixed(3)} mm²`); } } console.log(`franja: ${mal} triángulos hacia dentro o planos`); }
    idxs = idxs.concat(tri); extra = P3.length / 3;
    const cat = (a, b) => { const o = new a.constructor(a.length + b.length); o.set(a); o.set(b, a.length); return o; };
    var POS = cat(pos, new Float32Array(P3)), NOR = cat(nor, new Float32Array(N3)), UVS = cat(uv, new Float32Array(U3)), JOS = cat(jo, new Uint16Array(J3)), WES = cat(we, new Float32Array(W3));
    // (LAS NORMALES DE LA FRANJA Y DEL TRAMO ALISADO, DE LA CURVA. Sacadas de los triángulos, el cuello de Meshy —de pocos vértices— salía a
    // facetas y con una raya de luz en la unión; sin tocarlas, la luz seguía la forma vieja. Ahora salen de la propia curva del cuello —la
    // superficie que da el grosor a cada ángulo y altura—, que es lisa: en la franja, las suyas; en el tramo alisado de la cabeza, mezcladas
    // con las de Meshy tanto como se movió cada punto. La fila de abajo se queda con la del cuerpo, para que no se note la unión con él)
    if (perfilCuelloT && process.env.NORMALES !== '0') { const rt = perfilCuelloT, ea = 1e-3, ey = 5e-4;
      const nCurva = (q) => { const a = ang(q, CB), y = q.y, r = rt(a, y), ra = (rt(a + ea, y) - rt(a - ea, y)) / (2 * ea), ry = (rt(a, y + ey) - rt(a, y - ey)) / (2 * ey), sa = Math.sin(a), ca = Math.cos(a);
        const dA = new THREE.Vector3(ra * sa + r * ca, 0, ra * ca - r * sa), dY = new THREE.Vector3(ry * sa, 1, ry * ca), n = dY.clone().cross(dA).normalize(); if (n.x * sa + n.z * ca < 0) n.negate(); return n.transformDirection(KBi); };
      const posW = (v) => new THREE.Vector3(POS[v * 3], POS[v * 3 + 1], POS[v * 3 + 2]).applyMatrix4(MB.K);
      franja.tiraUV.forEach(([, k], i) => { if (k < 1) return; const v = base + i; nCurva(posW(v)).toArray(NOR, v * 3); });
      if (process.env.DIAG) { const fuera2 = [...bordeH].filter((i) => !zonaH.has(i)); console.log(`  borde de la cabeza fuera del tramo alisado: ${fuera2.length} de ${bordeH.size}`, fuera2.slice(0, 5).map((i) => { const q = Q[i], a = ang(q, CB); return `${(a * 180 / Math.PI).toFixed(0)}° y ${((q.y - hEn(a) - PUENTE) * 1000).toFixed(2)} mm r ${(Math.hypot(q.x - CB.x, q.z - CB.y) * 100).toFixed(2)} rt ${(perfilCuelloT(a, q.y) * 100).toFixed(2)}`; }).join(' | ')); }
      for (const [i, w] of zonaH) { const k = nuevo.get(i); if (k === undefined || w <= 0) continue; const n0 = new THREE.Vector3(NOR[k * 3], NOR[k * 3 + 1], NOR[k * 3 + 2]); n0.lerp(nCurva(posW(k)), w).normalize().toArray(NOR, k * 3); } }
    console.log(`franja del cuello: ${nc} columnas × ${FILAS} filas, de la línea del de rizos (${LBb.length} puntos) cosida punto por punto al borde de la cabeza (${LHb.length})`);
  } else { POS = pos; NOR = nor; UVS = uv; JOS = jo; WES = we; }
  // (la piel de la cara, para igualar la del cuerpo: medida en la textura, en los puntos de la cara que van con la cabeza)
  const tx = await texturaRecortada(p.getMaterial(), null, UVS);
  if (!esBoca && !pielCara) { const { data, info } = await sharp(tx.png).raw().toBuffer({ resolveWithObject: true }); const L = [];
    for (let k = 0; k < usados.length; k += 7) { const x = Math.min(info.width - 1, Math.floor(UVS[k * 2] * info.width)), y = Math.min(info.height - 1, Math.floor(UVS[k * 2 + 1] * info.height)), o = (y * info.width + x) * info.channels, c = [data[o] / 255, data[o + 1] / 255, data[o + 2] / 255], [hh, ss, vv] = hsv(...c);
      // (solo la cara de delante, de los ojos a la barbilla: 12 dic 2026, el pelo castaño claro de Maialen tiene el tono de la piel y oscurecía
      // la media —salió con los brazos marrones—)
      const q = Q[usados[k]]; if (q && !(q.y < EB.y - 0.005 && q.y > EB.y - 0.11 && q.z - CB.y > 0.04)) continue;
      if (POS[k * 3 + 1] !== undefined && hh > 8 && hh < 30 && ss > 0.22 && ss < 0.65 && vv > 0.35) L.push(c); }
    if (L.length > 50) pielCara = [0, 1, 2].map((e) => { const s = L.map((c) => c[e]).sort((a, b) => a - b); return s[s.length >> 1]; }); }
  // (LO BAJO DEL CUELLO, DE PIEL. Meshy pinta su camiseta en el cuello de la chica más arriba de donde ahora va el cuello de la camiseta del
  // de rizos: en lo bajo del cuello nuevo asomaban trozos azules. En la textura, en los triángulos de sus 5 cm de abajo, lo que no es piel
  // pasa a ser del color de la piel de su cuello, con un poco de su luz)
  if (!esBoca && pielCara) { const { data, info } = await sharp(tx.png).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); let n = 0;
    // (solo lo que es camiseta pintada —azul o roja y viva—: con el corte a media altura del cuello, los 5 cm de encima llegan a la barbilla, y
    // pasar a piel todo lo que no lo es borraba los labios y el pelo de la nuca)
    const esPiel = (r, g, b) => { const [h, s2, v] = hsv(r, g, b); const azul = h > 170 && h < 260 && s2 > 0.07 && v > 0.38, roja = (h < 10 || h > 345) && s2 > 0.6 && v > 0.4, blanca = s2 < 0.12 && v > 0.62; return !(azul || roja || blanca); };   // (también el azul grisáceo del borde de la camiseta de Meshy; no el pelo negro, que tira a azul pero oscuro)
    const posQ = (k) => new THREE.Vector3(POS[k * 3], POS[k * 3 + 1], POS[k * 3 + 2]).applyMatrix4(MB.K);
    for (let t = 0; t < idxsCab.length; t += 3) { const ks = [idxsCab[t], idxsCab[t + 1], idxsCab[t + 2]], qs = ks.map(posQ); if (!qs.every((q) => q.y < hEn(ang(q, CB)) + PUENTE + 0.02)) continue;
      const X = ks.map((k) => UVS[k * 2] * info.width - 0.5), Yy = ks.map((k) => UVS[k * 2 + 1] * info.height - 0.5), den = (Yy[1] - Yy[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Yy[0] - Yy[2]); if (Math.abs(den) < 1e-9) continue;
      for (let yy = Math.max(0, Math.floor(Math.min(...Yy)) - 1); yy <= Math.min(info.height - 1, Math.ceil(Math.max(...Yy)) + 1); yy++) for (let xx = Math.max(0, Math.floor(Math.min(...X)) - 1); xx <= Math.min(info.width - 1, Math.ceil(Math.max(...X)) + 1); xx++) {
        const l0 = ((Yy[1] - Yy[2]) * (xx - X[2]) + (X[2] - X[1]) * (yy - Yy[2])) / den, l1 = ((Yy[2] - Yy[0]) * (xx - X[2]) + (X[0] - X[2]) * (yy - Yy[2])) / den; if (l0 < -0.05 || l1 < -0.05 || 1 - l0 - l1 < -0.05) continue;
        const o = (yy * info.width + xx) * 4, r = data[o] / 255, g = data[o + 1] / 255, b = data[o + 2] / 255; if (esPiel(r, g, b)) continue; const lum = Math.min(1.15, Math.max(0.8, (0.3 * r + 0.59 * g + 0.11 * b) / 0.62));
        for (let e = 0; e < 3; e++) data[o + e] = Math.round(Math.min(255, pielCara[e] * 255 * lum)); n++; } }
    tx.png = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer(); console.log(`lo bajo del cuello: ${n} píxeles de camiseta pintada, ya de piel`); }
  // (y la piel del cuello justo encima del corte, por delante —ahí no hay pelo—: con ella se iguala el cuerpo en la costura; con la de la
  // cara, el cuello del cuerpo salía de otro tono y se veía la línea)
  if (!esBoca && !pielCuelloH) { const { data, info } = await sharp(tx.png).raw().toBuffer({ resolveWithObject: true }); const L = [];
    for (let k = 0; k < usados.length; k++) { const q = Q[usados[k]]; const hq = hEn(ang(q, CB)); if (q.y < hq + 0.008 || q.y > hq + 0.035 || q.z - CB.y < Math.abs(q.x - CB.x) * 0.6) continue;
      const x = Math.min(info.width - 1, Math.floor(UVS[k * 2] * info.width)), y = Math.min(info.height - 1, Math.floor(UVS[k * 2 + 1] * info.height)), o = (y * info.width + x) * info.channels, c = [data[o] / 255, data[o + 1] / 255, data[o + 2] / 255], [hh, ss] = hsv(...c); if ((hh > 190 && hh < 250 && ss > 0.3) || ss < 0.12) continue; L.push(c); }
    if (L.length > 20) pielCuelloH = [0, 1, 2].map((e) => { const s2 = L.map((c) => c[e]).sort((a, b) => a - b); return s2[s2.length >> 1]; }); }
  // (LA PIEL DE LA FRANJA, EN UNA TIRA PROPIA. Con la textura de la cabeza, cada columna de la franja cogía el píxel de su punto del borde, y
  // donde ahí quedaba algo de la camiseta pintada por Meshy, o el borde de un trozo de la textura, salía una raya clara de arriba abajo. Ahora
  // la textura lleva debajo una tira de HS píxeles solo para la franja: cada columna, de abajo arriba, del tono de la piel del cuello del
  // cuerpo junto al ribete al de la piel de la cabeza justo encima de su borde)
  if (!esBoca && franja && franja.prim === undefined) { const { data, info } = await sharp(tx.png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const W = info.width, H = info.height, HS = 64, MT = 10, NC = franja.cols.length, h0 = (a) => hEn(a) + PUENTE;
    const mediana = (L) => [0, 1, 2].map((e) => { const s2 = L.map((c) => c[e]).sort((a, b) => a - b); return s2[s2.length >> 1]; });
    const esPielT = (c) => { const [hh, ss, vv] = hsv(...c); return hh > 4 && hh < 36 && ss > 0.12 && ss < 0.75 && vv > 0.25; };
    // (arriba: la piel de la cabeza entre 2 mm y 2 cm por encima de su borde, a ese ángulo)
    let top = franja.cols.map((B0) => { const L = []; for (let k = 0; k < usados.length; k++) { const q = Q[usados[k]]; let da = Math.abs(ang(q, CB) - B0.a); if (da > Math.PI) da = 2 * Math.PI - da; if (da > 0.09) continue;
        if (q.y < h0(B0.a) + 0.002 || q.y > h0(B0.a) + 0.02) continue;
        // (solo la piel del cuello: una coleta castaña que cuelga por detrás, a ese mismo ángulo y altura, pasaba por piel —su tono cae en el
        // de la piel— y la franja salía con un parche del color del pelo en la nuca; 12 dic 2026, Garazi)
        if (perfilCuelloT && Math.hypot(q.x - CB.x, q.z - CB.y) > perfilCuelloT(ang(q, CB), q.y) + 0.012) continue;
        const x = Math.min(W - 1, Math.floor(UVS[k * 2] * W)), y = Math.min(H - 1, Math.floor(UVS[k * 2 + 1] * H)), o = (y * W + x) * 4, c = [data[o] / 255, data[o + 1] / 255, data[o + 2] / 255]; if (esPielT(c)) L.push(c); }
      return L.length >= 3 ? mediana(L) : null; });
    top = rellenaSuaviza(top, pielCuelloH || pielCara);
    const NI = new Uint8Array(W * (H + HS) * 4); NI.set(data);
    franja.prim = { W, H, HS, MT, NC, top, bot: top.map(() => (pielCara || top[0]).slice()) }; pintaTira(NI, franja.prim);
    tx.png = await sharp(Buffer.from(NI.buffer), { raw: { width: W, height: H + HS, channels: 4 } }).png().toBuffer(); tx.h = H + HS;
    for (let k = 0; k < UVS.length / 2; k++) UVS[k * 2 + 1] = UVS[k * 2 + 1] * H / (H + HS);
    franja.tiraUV.forEach(([f, k], i) => { const v = franja.base + i; UVS[v * 2] = (f + 0.5) / NC; UVS[v * 2 + 1] = (H + MT + (k / FILAS) * (HS - 2 * MT)) / (H + HS); });
    console.log(`franja: tira propia de ${W}×${HS} píxeles debajo de la textura de la cabeza`); }
  const mat = material(esBoca ? 'boca_dentro' : 'cabeza', p.getMaterial(), tx.png); if (!esBoca && franja?.prim && !franja.mat) franja.mat = mat;
  const prim = B.createPrimitive().setMaterial(mat)
    .setAttribute('POSITION', B.createAccessor().setArray(POS).setType('VEC3').setBuffer(buf)).setAttribute('NORMAL', B.createAccessor().setArray(NOR).setType('VEC3').setBuffer(buf))
    .setAttribute('TEXCOORD_0', B.createAccessor().setArray(UVS).setType('VEC2').setBuffer(buf)).setAttribute('JOINTS_0', B.createAccessor().setArray(JOS).setType('VEC4').setBuffer(buf))
    .setAttribute('WEIGHTS_0', B.createAccessor().setArray(WES).setType('VEC4').setBuffer(buf))
    .setIndices(B.createAccessor().setArray(POS.length / 3 > 65535 ? new Uint32Array(idxs) : new Uint16Array(idxs)).setType('SCALAR').setBuffer(buf));
  mallaB.addPrimitive(prim); console.log(`${esBoca ? 'boca' : 'cabeza'}: ${usados.length + extra} puntos, ${idxs.length / 3} triángulos; textura ${tx.w}×${tx.h} (${(tx.frac * 100).toFixed(0)} % de la de Meshy)`);
}

// ---- 4. los párpados del nuevo, en el sitio de los del de rizos (el juego los busca por el nombre: Eyelid_Closed, Eyelid_Half)
for (const ndB of MB.parp) { const ndH = MH.parp.find((n) => n.getName() === ndB.getName()); if (!ndH) continue; const KH = matK(ndH.getSkin()), JH = ndH.getSkin().listJoints().map(nom), malla = B.createMesh(ndB.getName());
  for (const p of ndH.getMesh().listPrimitives()) { const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), UV = p.getAttribute('TEXCOORD_0'), JO = p.getAttribute('JOINTS_0'), WE = p.getAttribute('WEIGHTS_0'), I = p.getIndices().getArray();
    const usados = [...new Set(I)], nuevo = new Map(usados.map((i, k) => [i, k])), n = usados.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), jo = new Uint16Array(n * 4), we = new Float32Array(n * 4);
    usados.forEach((i, k) => { pos.set(T(new THREE.Vector3(...leer(P, i)).applyMatrix4(KH)).applyMatrix4(KBi).toArray(), k * 3); nor.set(new THREE.Vector3(...leer(N, i)).transformDirection(KH).transformDirection(KBi).toArray(), k * 3); uv.set(leer(UV, i), k * 2);
      const j = leer(JO, i), w = leer(WE, i); for (let c = 0; c < 4; c++) { jo[k * 4 + c] = idx.has(JH[j[c]]) ? idx.get(JH[j[c]]) : iHead; we[k * 4 + c] = w[c]; } });
    const png = await sharp(Buffer.from(p.getMaterial().getBaseColorTexture().getImage())).png().toBuffer();
    malla.addPrimitive(B.createPrimitive().setMaterial(material(p.getMaterial().getName(), p.getMaterial(), png))
      .setAttribute('POSITION', B.createAccessor().setArray(pos).setType('VEC3').setBuffer(buf)).setAttribute('NORMAL', B.createAccessor().setArray(nor).setType('VEC3').setBuffer(buf))
      .setAttribute('TEXCOORD_0', B.createAccessor().setArray(uv).setType('VEC2').setBuffer(buf)).setAttribute('JOINTS_0', B.createAccessor().setArray(jo).setType('VEC4').setBuffer(buf))
      .setAttribute('WEIGHTS_0', B.createAccessor().setArray(we).setType('VEC4').setBuffer(buf)).setIndices(B.createAccessor().setArray(new Uint32Array(I.map((i) => nuevo.get(i)))).setType('SCALAR').setBuffer(buf))); }
  ndB.setMesh(malla).setSkin(MB.skin); }
console.log(`párpados: ${MB.parp.map((n) => n.getName()).join(', ')}, los del nuevo`);

// ---- 5. la piel del cuerpo, del tono de la de la cara: en las texturas del cuerpo del de rizos, lo que es piel (tono de 8 a 28°, ni los
// tacos —más amarillos— ni el pelo) se multiplica por lo que va de su piel a la de la cara, con la luz y la sombra que tenía
if (process.env.PIEL !== '0' && (pielCara || pielCuelloH)) { pielCara ||= pielCuelloH;
  for (const mat of B.getRoot().listMaterials().filter((m) => m.getExtras()?.camiseta && m.getBaseColorTexture())) { const tex = mat.getBaseColorTexture();
    const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); const L = [];
    const esPiel = (r, g, b) => { const [h, s, v] = hsv(r, g, b); return h > 8 && h < 28 && s > 0.22 && s < 0.65 && v > 0.3; };
    for (let o = 0; o < data.length; o += 4 * 13) { const r = data[o] / 255, g = data[o + 1] / 255, b = data[o + 2] / 255; if (esPiel(r, g, b)) L.push([r, g, b]); }
    if (L.length < 200) continue; let pielB = [0, 1, 2].map((e) => { const s = L.map((c) => c[e]).sort((a, b) => a - b); return s[s.length >> 1]; }), meta = pielCara || pielCuelloH;   // (con la costura en el borde de la camiseta, el cuerpo va con la cara: brazos y manos del mismo tono que ella)
    // (EL COLOR DE LA CARA, CON LA LUZ DEL CUERPO: cada píxel de piel pasa a ser el tono de la cara por lo que ese píxel es más claro u oscuro
    // que la piel media del de rizos. Multiplicar canal a canal —como antes— pasaba los claros del cuello a naranja en las pieles oscuras:
    // un aro de otro color sobre la camiseta)
    const lum = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], LB = lum(pielB);
    for (let o = 0; o < data.length; o += 4) { const r = data[o] / 255, g = data[o + 1] / 255, b = data[o + 2] / 255, [h, s, v] = hsv(r, g, b); if (!(v > 0.2)) continue;
      // (borde suave: a 4° del límite del tono y a 0,06 del de la saturación, a medias)
      const k = Math.min(1, Math.max(0, (h - 8) / 4), Math.max(0, (28 - h) / 4), Math.max(0, (s - 0.22) / 0.06), Math.max(0, (0.65 - s) / 0.06)); if (k <= 0) continue;
      const f = lum([r, g, b]) / LB; for (let e = 0; e < 3; e++) { const nuevo = Math.min(1, meta[e] * f); data[o + e] = Math.round(255 * (([r, g, b][e]) * (1 - k) + nuevo * k)); } }
    tex.setImage(await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer()).setMimeType('image/png');
    console.log(`piel de ${mat.getName()}: ${pielB.map((x) => Math.round(x * 255)).join(',')} → ${meta === pielCuelloH ? 'la del cuello de la cabeza junto a la costura' : 'la de la cara'} ${meta.map((x) => Math.round(x * 255)).join(',')}`); }
}

// ---- 6. la tira de la franja, por abajo del color que ha quedado la piel del cuello del cuerpo junto al ribete (tras igualarla con la cara)
if (franja?.prim && franja.mat) { const cache = new Map(), F = franja.prim;
  const leerTex = async (m) => { if (!cache.has(m)) { const t = m?.getBaseColorTexture(); cache.set(m, t ? await sharp(Buffer.from(t.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true }) : null); } return cache.get(m); };
  const bot = []; for (const B0 of franja.cols) { const T2 = B0.uv && await leerTex(B0.mat); if (!T2) { bot.push(null); continue; } const { data, info } = T2, L = [];
    const x0 = Math.floor(B0.uv[0] * info.width), y0 = Math.floor(B0.uv[1] * info.height);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = x0 + dx, y = y0 + dy; if (x < 0 || y < 0 || x >= info.width || y >= info.height) continue; const o = (y * info.width + x) * 4, c = [data[o] / 255, data[o + 1] / 255, data[o + 2] / 255], [hh, ss, vv] = hsv(...c); if (hh > 4 && hh < 36 && ss > 0.12 && ss < 0.75 && vv > 0.25) L.push(c); }
    bot.push(L.length >= 4 ? [0, 1, 2].map((e) => { const s2 = L.map((c) => c[e]).sort((a, b) => a - b); return s2[s2.length >> 1]; }) : null); }
  F.bot = rellenaSuaviza(bot, pielCara || F.top[0]);
  // (abajo, casi del todo el de la cabeza: el cuello del cuerpo, más claro por su luz, dejaba una línea clara sobre el ribete)
  F.bot = F.bot.map((c, i) => c.map((x, e) => x * 0.15 + F.top[i][e] * 0.85)); const tex = franja.mat.getBaseColorTexture();
  const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); const NI = new Uint8Array(data.buffer, data.byteOffset, data.length); pintaTira(NI, F);
  tex.setImage(await sharp(Buffer.from(NI), { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer());
  const m3 = (L) => L.slice(0, -1).reduce((a, c) => a.map((x, e) => x + c[e] / (L.length - 1)), [0, 0, 0]).map((x) => Math.round(x * 255)).join(',');
  console.log(`franja: de abajo ${m3(F.bot)} (cuello del cuerpo) a arriba ${m3(F.top)} (cuello de la cabeza), de media`); }

await B.transform(dedup(), prune({ keepLeaves: true }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [PX, PX], quality: 90 }), reorder({ encoder: MeshoptEncoder }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(SAL, B); console.log('hecho', SAL);
