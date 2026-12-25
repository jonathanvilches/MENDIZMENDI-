// RAYOS CONTRA MALLAS QUIETAS SIN RECORRER TODOS SUS TRIÁNGULOS (25 dic 2026; el autor: «Mejora rendimiento y fluidez en los golpes y movimientos»).
// Medido en un partido: cada vez que un espectador miraba si podía salir de su fila —crowdAnim.js, hueco: tres rayos a lo largo de la fila y uno hacia
// el suelo cada medio metro, para hasta seis espectadores—, la imagen se paraba 400 ms en un ordenador (en un móvil, más de un segundo), dos veces por
// minuto: el rayo de three prueba, uno por uno, todos los triángulos de cada malla que toca —el suelo, 36.000; cada bloque de asientos, 5.800—.
// Aquí, de cada malla se guardan una vez las cajas de sus triángulos, de 48 en 48 (los triángulos seguidos están juntos: son de la misma pieza), y el
// rayo solo prueba los de las cajas que cruza. El resultado es el mismo que Raycaster.intersectObjects(L, false)[0]; el trabajo, cientos de veces menor.
// Lo vigila tools/prueba-fijos.mjs, F13 (los triángulos que se prueban en una imagen). __rayoLento: como antes.
import * as THREE from 'three';

const TROZO = 48, hechos = new WeakMap();
const _inv = new THREE.Matrix4(), _ray = new THREE.Ray(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _p = new THREE.Vector3(), _fin = new THREE.Vector3();
const _caja = new THREE.Box3(), _seg = new THREE.Box3(), _col = new THREE.Vector3();
/** Lo probado desde la última vez que se puso a cero (lo lee la prueba): triángulos y rayos. */
export const cuentaRayos = { tri: 0, rayos: 0 };
if (typeof window !== 'undefined') window.__rayos = cuentaRayos;

function trozos(g) {
  const I = g.index, P = g.attributes.position; let t = hechos.get(g);
  if (t && t.I === I && t.P === P && t.vI === (I ? I.version : 0) && t.vP === P.version && t.d0 === g.drawRange.start && t.d1 === g.drawRange.count) return t;
  const total = I ? I.count : P.count, ini = Math.max(0, g.drawRange.start), fin = Math.min(total, g.drawRange.count === Infinity ? Infinity : g.drawRange.start + g.drawRange.count);
  const n = Math.max(0, Math.ceil((fin - ini) / 3 / TROZO)), B = new Float32Array(n * 6);
  for (let k = 0; k < n; k++) { let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity; const e = Math.min(fin, ini + (k + 1) * TROZO * 3);
    for (let j = ini + k * TROZO * 3; j < e; j++) { const v = I ? I.getX(j) : j, x = P.getX(v), y = P.getY(v), z = P.getZ(v); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    B[k * 6] = x0; B[k * 6 + 1] = y0; B[k * 6 + 2] = z0; B[k * 6 + 3] = x1; B[k * 6 + 4] = y1; B[k * 6 + 5] = z1; }
  t = { B, n, ini, fin, I, P, vI: I ? I.version : 0, vP: P.version, d0: g.drawRange.start, d1: g.drawRange.count }; hechos.set(g, t); return t;
}

/** El primer choque de un rayo —origen o y dirección d en el mundo, hasta far metros— con las mallas de L (sin sus hijas): { distance, point, object }
 *  o null. rc: un Raycaster, para las mallas que no son corrientes —con instancias, o con materiales que se miran por caras distintas—, que van con el rayo de three. */
export function primerChoque(L, o, d, far, rc) {
  let mejor = null; cuentaRayos.rayos++;
  for (const m of L) {
    const g = m.geometry, mat = m.material, hasta = mejor ? mejor.distance : far;
    // (con varios materiales, si todos se miran por la misma cara —lo corriente—, como uno solo)
    const lado = Array.isArray(mat) ? (mat.length && mat.every(x => x && x.side === mat[0].side) ? mat[0].side : null) : mat ? mat.side : undefined;
    if (m.isInstancedMesh || lado === null || !g?.attributes?.position || g.morphAttributes?.position?.length || globalThis.__rayoLento) {
      cuentaRayos.tri += ((g?.index ? g.index.count : g?.attributes?.position?.count || 0) / 3) * (m.isInstancedMesh ? m.count : 1);
      rc.set(o, d); rc.far = hasta; const h = rc.intersectObject(m, false)[0]; if (h && h.distance < hasta) mejor = h; continue; }
    if (lado === undefined) continue;
    const T = trozos(g), B = T.B, I = T.I, P = T.P;
    _inv.copy(m.matrixWorld).invert(); _ray.origin.copy(o); _ray.direction.copy(d); _ray.applyMatrix4(_inv);
    // (el tramo del rayo, en las medidas de la malla, con un milímetro de holgura)
    const esc = Math.max(_col.setFromMatrixColumn(_inv, 0).length(), _col.setFromMatrixColumn(_inv, 1).length(), _col.setFromMatrixColumn(_inv, 2).length());
    _fin.copy(o).addScaledVector(d, hasta).applyMatrix4(_inv); _seg.makeEmpty().expandByPoint(_ray.origin).expandByPoint(_fin).expandByScalar(0.001 * esc);
    const a = _seg.min, z = _seg.max; let dist = hasta;
    for (let k = 0; k < T.n; k++) { const q = k * 6;
      if (B[q] > z.x || B[q + 3] < a.x || B[q + 1] > z.y || B[q + 4] < a.y || B[q + 2] > z.z || B[q + 5] < a.z) continue;
      _caja.min.set(B[q], B[q + 1], B[q + 2]); _caja.max.set(B[q + 3], B[q + 4], B[q + 5]); if (!_ray.intersectsBox(_caja)) continue;
      const e = Math.min(T.fin, T.ini + (k + 1) * TROZO * 3);
      for (let j = T.ini + k * TROZO * 3; j + 2 < e; j += 3) { cuentaRayos.tri++;
        _a.fromBufferAttribute(P, I ? I.getX(j) : j); _b.fromBufferAttribute(P, I ? I.getX(j + 1) : j + 1); _c.fromBufferAttribute(P, I ? I.getX(j + 2) : j + 2);
        const h = lado === THREE.BackSide ? _ray.intersectTriangle(_c, _b, _a, true, _p) : _ray.intersectTriangle(_a, _b, _c, lado === THREE.FrontSide, _p);
        if (!h) continue; _p.applyMatrix4(m.matrixWorld); const D = o.distanceTo(_p);
        if (D < dist) { dist = D; mejor = { distance: D, point: _p.clone(), object: m }; } } }
  }
  return mejor;
}
