// La sombra suave de las uniones del frontón: donde la pared toca el suelo, detrás de la grada, bajo los aleros, entre los
// bancos y al pie de cada casa. Se calcula UNA VEZ, al montar la cancha, y vale para todas las calidades: en el móvil no hay
// sombras del sol ni efectos, y sin ella las paredes, el suelo y las casas parecen recortes puestos uno encima de otro
// (29 dic 2026, el autor: «añadir más texturas y realismo a los frontones y a lo que lo rodea»).
//
// Cómo va: lo quieto de la cancha se apunta en una rejilla de cubos; en cada cubo libre que toca una superficie se mira, en
// NDIR direcciones, qué tapa la luz y a qué distancia; y lo que sale es una textura de tres dimensiones que cada material
// lee en su sitio (superficie.js, una lectura por píxel). Al estar en el sitio y no en el dibujo de cada pared, no hay que pintarla
// superficie a superficie ni se queda vieja cuando cambia un frontón.

const NDIR = 46, ALCANCE = 5, HONDA = 1.6;   // (direcciones por cubo, metros hasta donde algo tapa y lo honda que es la sombra: con 2,1, detrás de la última fila quedaban manchas negras en la pared)
export const FUERA = /^(monte|pajaros|ball|sombra|estela|trail|nubes|cielo|bruma|humo|raya|marca)/i;
const RAMAS = 20;   // (de 255, lo que tapa la madera de una copa: ramas más finas que un cubo, con el cielo por medio. Contadas como macizas, un árbol sin hojas daba la sombra de un muro)
const DELGADO = /^(barandillas|menudo|matas)/;   // (barrotes, macetas y canalones: más finos que una celda. Contados, dejaban en el muro un cerco negro, como de humo)

/** Escondido de verdad: lo que solo espera a que llegue su textura (lugar.js, espera: casas, árboles, suelos) ya cuenta */
const escondido = (o) => !o.visible && !o.userData.espera;
/** ¿Tapa la luz? 1, lo macizo; 0,45, las hojas; 0, los cristales, las redes, lo que brilla y lo pintado encima */
function tapa(m) {
  if (!m || escondido(m)) return 0;
  if (m.userData?.calado) return 0.25;   // (una red o una barandilla: casi todo es hueco)
  if (m.transparent && !(m.alphaTest > 0.3)) return m.opacity > 0.95 && !m.alphaTest ? 1 : 0;
  return m.alphaTest > 0 ? 0.45 : 1;
}
/** Las direcciones, repartidas por igual en la esfera, cada una con los cubos que atraviesa y lo que tapa cada uno */
function rayos(NX, NXY, celda) {
  const dirs = [], pasos = Math.round(ALCANCE / celda), aurea = Math.PI * (3 - Math.sqrt(5));
  for (let k = 0; k < NDIR; k++) { const y = 1 - 2 * (k + 0.5) / NDIR, s = Math.sqrt(1 - y * y), a = k * aurea, D = [Math.cos(a) * s, y, Math.sin(a) * s], off = [], w = [], abajo = []; let ant = 0;
    for (let i = 1; i <= pasos; i++) { const dx = Math.round(D[0] * i), dy = Math.round(D[1] * i), dz = Math.round(D[2] * i), o = dx + dy * NX + dz * NXY; if (!o || o === ant) continue; ant = o; off.push(o); const t = i / pasos; w.push((1 - t) * (1 - t * 0.35)); abajo.push(dy); }
    dirs.push({ off, w, abajo }); }
  return dirs;
}

/** Calcula la rejilla de lo que hay en raiz (en sus propias coordenadas) y devuelve { tex, caja, celda, NX, NY, NZ, ms } */
export function calculaOclusion(T, raiz, caja) { const va = cuentaOclusion(T, raiz, caja); let p; do p = va.next(); while (!p.done); return p.value; }
/** Lo mismo, a trozos: se para entre pieza y pieza, dentro de una pieza larga cada 3 ms, y entre capa y capa, para quien tenga que seguir dibujando mientras (superficie.js, a la vista) */
export function* cuentaOclusion(T, raiz, { x0, x1, y0 = -0.5, y1, z0, z1, celda = 0.5, conSol = false }) {
  const t0 = performance.now(), P = 2;   // (P: cubos de margen, siempre abiertos)
  const NX = Math.ceil((x1 - x0) / celda) + 2 * P, NY = Math.ceil((y1 - y0) / celda) + 2 * P, NZ = Math.ceil((z1 - z0) / celda) + 2 * P, NXY = NX * NY, N = NXY * NZ, ox = x0 - P * celda, oy = y0 - P * celda, oz = z0 - P * celda, inv = 1 / celda;
  const occ = new Uint8Array(N), marca = (x, y, z, v) => { const i = ((x - ox) * inv) | 0, j = ((y - oy) * inv) | 0, k = ((z - oz) * inv) | 0; if (i < 1 || j < 1 || k < 1 || i >= NX - 1 || j >= NY - 1 || k >= NZ - 1 || x < ox || y < oy || z < oz) return; const q = i + j * NX + k * NXY; if (occ[q] < v) occ[q] = v; };
  // --- lo quieto, a la rejilla: cada triángulo, a puntos, metido un poco hacia dentro de la pieza (el cubo de delante queda libre)
  raiz.updateMatrixWorld(true);
  const aqui = new T.Matrix4().copy(raiz.matrixWorld).invert(), m4 = new T.Matrix4(), mi = new T.Matrix4(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3(), n = new T.Vector3();
  const paso = celda * 0.75, dentro = celda * 0.3, X1 = ox + NX * celda, Y1 = oy + NY * celda, Z1 = oz + NZ * celda;
  // (tramo: de la recta p + d·t, deja en [ta, tb] lo que cae entre m y M; false si no queda nada)
  let ta = 0, tb = 0; const tramo = (p, d, m, M) => { if (Math.abs(d) < 1e-9) return p >= m && p <= M; const q0 = (m - p) / d, q1 = (M - p) / d; if (q0 < q1) { if (q0 > ta) ta = q0; if (q1 < tb) tb = q1; } else { if (q1 > ta) ta = q1; if (q0 < tb) tb = q0; } return ta <= tb; };
  // (toca: ¿lleva ya 3 ms seguidos? Se mira el reloj cada dieciséis triángulos)
  let cuenta = 0, desde = performance.now(); const toca = () => (++cuenta & 15) === 0 && performance.now() - desde > 3;
  const triangulo = (val) => { u.subVectors(b, a); v.subVectors(c, a); n.crossVectors(u, v); const ar = n.length(); if (ar < 1e-7) return; n.multiplyScalar(-dentro / ar);
    const lu = u.length(), lv = v.length(), lw = b.distanceTo(c), S = Math.min(600, Math.ceil(Math.max(lu, lv, lw) / paso)) || 1;
    if (S === 1) { marca((a.x + b.x + c.x) / 3 + n.x, (a.y + b.y + c.y) / 3 + n.y, (a.z + b.z + c.z) / 3 + n.z, val); return; }
    const A = Math.max(1, Math.ceil(lu / paso)), B = Math.max(1, Math.ceil(lv / paso));
    // (DE CADA FILA, SOLO EL TRAMO QUE CAE EN LA REJILLA —2 ene 2027; el autor, en «Tu frontón»: «tarda mucho en cargar»—. El llano de alrededor son triángulos de cientos de metros y la rejilla, el
    // frontón y dieciséis metros más: se recorrían enteros, punto a punto, para tirar casi todos. Una sola pieza, un segundo con la imagen parada. Sale lo mismo: lo de fuera, marca() lo tiraba. tools/oclusion-llano.mjs)
    for (let i = 0; i <= A; i++) { const s = i / A; ta = 0; tb = 1.0001 - s;
      if (!tramo(a.x + u.x * s + n.x, v.x, ox, X1) || !tramo(a.y + u.y * s + n.y, v.y, oy, Y1) || !tramo(a.z + u.z * s + n.z, v.z, oz, Z1)) continue;
      for (let j = Math.max(0, Math.floor(ta * B)), J = Math.min(B, Math.ceil(tb * B)); j <= J; j++) { const t = j / B; if (s + t > 1.0001) break; marca(a.x + u.x * s + v.x * t + n.x, a.y + u.y * s + v.y * t + n.y, a.z + u.z * s + v.z * t + n.z, val); } } };
  const mallas = [], junta = (o) => { if (escondido(o) || FUERA.test(o.name || '') || DELGADO.test(o.name || '')) return; mallas.push(o); for (const h of o.children) junta(h); };
  const mira = function* (o) {
    if (o.isMesh && o.geometry?.attributes?.position && !o.isSkinnedMesh) { const G = o.geometry, pos = G.attributes.position, ix = G.index, mats = [].concat(o.material), V = mats.map(q => Math.round(tapa(q) * 255));
      if (V.some(q => q)) { m4.multiplyMatrices(aqui, o.matrixWorld);
        if (o.isInstancedMesh) {   // (lo repetido —butacas, bancos—: cada pieza, por su caja)
          if (!G.boundingBox) G.computeBoundingBox(); const bb = G.boundingBox, val = Math.max(...V);
          for (let k = 0; k < o.count; k++) { if (toca()) { yield; desde = performance.now(); } o.getMatrixAt(k, mi); mi.premultiply(m4); const A = Math.max(1, Math.ceil((bb.max.x - bb.min.x) / paso)), B = Math.max(1, Math.ceil((bb.max.y - bb.min.y) / paso)), D = Math.max(1, Math.ceil((bb.max.z - bb.min.z) / paso)); if (A * B * D > 4000) continue;
            for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) for (let l = 0; l < D; l++) { a.set(bb.min.x + (bb.max.x - bb.min.x) * (i + 0.5) / A, bb.min.y + (bb.max.y - bb.min.y) * (j + 0.5) / B, bb.min.z + (bb.max.z - bb.min.z) * (l + 0.5) / D).applyMatrix4(mi); marca(a.x, a.y, a.z, val); } } }
        else { const tot = ix ? ix.count : pos.count, gr = G.groups.length && Array.isArray(o.material) ? G.groups : [{ start: 0, count: tot, materialIndex: 0 }];
          const A = o.userData.arbol, copa = A ? o.position.y + A.alto * 0.3 : Infinity;
          for (const q of gr) { const val = V[q.materialIndex ?? 0], alta = A && !q.materialIndex ? RAMAS : val; if (!val) continue; const fin = Math.min(tot, q.start + q.count);
            for (let i = q.start; i + 2 < fin; i += 3) { if (toca()) { yield; desde = performance.now(); } a.fromBufferAttribute(pos, ix ? ix.getX(i) : i).applyMatrix4(m4); b.fromBufferAttribute(pos, ix ? ix.getX(i + 1) : i + 1).applyMatrix4(m4); c.fromBufferAttribute(pos, ix ? ix.getX(i + 2) : i + 2).applyMatrix4(m4);
              if (Math.max(a.x, b.x, c.x) < ox || Math.min(a.x, b.x, c.x) > ox + NX * celda || Math.max(a.z, b.z, c.z) < oz || Math.min(a.z, b.z, c.z) > oz + NZ * celda) continue; triangulo(a.y > copa ? alta : val); } } } } } };
  junta(raiz); for (const o of mallas) { yield* mira(o); yield; desde = performance.now(); }
  // --- lo que tapa cada cubo libre pegado a algo
  const R = rayos(NX, NXY, celda), sal = new Uint8Array(N).fill(255), veo = new Uint8Array(N), dentroDe = (i, j, k) => i > 0 && j > 0 && k > 0 && i < NX - 1 && j < NY - 1 && k < NZ - 1;
  // (lo que tapa un suelo llano visto a un cubo: con eso, una superficie abierta queda en su color, sin oscurecer)
  let llano = 0; for (const d of R) for (let s = 0; s < d.off.length; s++) if (d.abajo[s] <= -1) { llano += d.w[s]; break; } llano /= NDIR;
  for (let q = 0; q < N; q++) if (occ[q]) { const k = (q / NXY) | 0, r = q - k * NXY, j = (r / NX) | 0, i = r - j * NX; if (!dentroDe(i, j, k)) continue; for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) veo[q + dx + dy * NX + dz * NXY] = 1; }
  const cerca = veo.slice(); for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1, q = i + j * NX + k * NXY; i < NX - 1; i++, q++) if (!veo[q] && (veo[q - 1] || veo[q + 1] || veo[q - NX] || veo[q + NX] || veo[q - NXY] || veo[q + NXY])) cerca[q] = 1;
  let mirados = 0; yield;
  for (let k = 1; k < NZ - 1; k++, yield) for (let j = 1; j < NY - 1; j++) for (let i = 1, q = i + j * NX + k * NXY; i < NX - 1; i++, q++) { if (!cerca[q] || occ[q] === 255) continue; mirados++; let t = 0;
    for (let d = 0; d < NDIR; d++) { const { off, w } = R[d]; let deja = 1; for (let s = 0, S = off.length; s < S; s++) { const p = q + off[s]; if (p < 0 || p >= N) break; const o = occ[p]; if (o) { t += w[s] * deja * (o / 255); if (o === 255) break; deja *= 1 - o / 255; } } }
    t = (t / NDIR - llano) / (1 - llano); sal[q] = Math.round(255 * Math.pow(1 - Math.max(0, Math.min(1, t)), HONDA)); }
  // (los cubos macizos, con la media de los libres de al lado: si no, la pared se comería la luz de sus dos caras)
  for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1, q = i + j * NX + k * NXY; i < NX - 1; i++, q++) { if (occ[q] !== 255) continue; let s = 0, m = 0; for (const o of [-1, 1, -NX, NX, -NXY, NXY]) if (occ[q + o] !== 255) { s += sal[q + o]; m++; } sal[q] = m ? s / m : 90; }
  // (con el sol —el móvil, que no tiene sombras del sol en vivo—: dos cifras por cubo, la de las uniones y la del sol, que pone SombraSol)
  let dat = sal; if (conSol) { dat = new Uint8Array(N * 2); for (let q = 0; q < N; q++) { dat[q * 2] = sal[q]; dat[q * 2 + 1] = 255; } }
  const tex = new T.Data3DTexture(dat, NX, NY, NZ); tex.format = conSol ? T.RGFormat : T.RedFormat; tex.type = T.UnsignedByteType; tex.minFilter = tex.magFilter = T.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
  return { tex, celda, NX, NY, NZ, ox, oy, oz, llano, mirados, ms: Math.round(performance.now() - t0), rejilla: conSol ? { occ, cerca } : null };
}

/** LA SOMBRA DEL SOL EN EL MÓVIL (29 dic 2026, el autor: «shadow map», «iluminación global»). El ordenador la hace en vivo; en el
 *  móvil no se puede (dibuja la escena dos veces y el iPhone se quedaba en 15-25 imágenes por segundo), así que las paredes no
 *  daban sombra a nada. Aquí sale de la misma rejilla: desde cada cubo pegado a algo se mira hacia el sol, y lo que hay por medio
 *  lo tapa. Va en la segunda cifra de la misma textura que ya se lee, así que dibujar no cuesta más. El sol de un partido casi
 *  no se mueve: se calcula al empezar y, si cambia de sitio, otra vez, a trocitos (avanza). */
// (nueve rayos, abiertos en abanico hacia el sol y repartidos dentro del cubo: cerca de lo que da la sombra van juntos y el borde es estrecho; lejos se separan y se abre poco a poco.
// El autor, 31 dic 2026: «Todas las sombras que sean suaves y graduales». Lo mismo que hace en el ordenador engine/sombraBlanda.js)
const ABANICO = 0.06, VARIOS = Array.from({ length: 9 }, (_, i) => { const r = Math.sqrt((i + 0.5) / 9), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a)]; });
export class SombraSol {
  constructor(r) { this.r = r; this.dir = null; this.k = 0; this.hecha = false; this.va = null; }
  /** ¿Hay que rehacerla? dir: hacia el sol, en las coordenadas de la cancha. Solo con el sol ya parado (al empezar el partido gira hacia los focos) */
  pide(dir) {
    const quieto = this.ant && this.ant.dot(dir) > 0.999999; (this.ant ||= dir.clone()).copy(dir);
    if (!quieto || this.va || (this.dir && this.dir.dot(dir) > 0.9986)) return;   // (3 grados)
    const { NX, NY, NZ } = this.r, L = this.dir = dir.clone(), U = dir.clone().set(0, 0, 1).cross(L).normalize(), V = L.clone().cross(U), R = L.clone();
    this.va = { k: 1, kLisa: 1, kPone: 1, sal: new Uint8Array(NX * NY * NZ).fill(255), rayos: VARIOS.map(([u, v]) => { const a = (U.x * u + V.x * v) * 0.45, b = (U.y * u + V.y * v) * 0.45, c = (U.z * u + V.z * v) * 0.45, m = R.copy(L).addScaledVector(U, u * ABANICO).addScaledVector(V, v * ABANICO).toArray().reduce((x, y) => Math.max(x, Math.abs(y)), 0), px = R.x / m, py = R.y / m, pz = R.z / m, P = []; for (let s = 1.4; s < 220; s++) { const x = Math.round(a + px * s), y = Math.round(b + py * s), z = Math.round(c + pz * s); if (Math.abs(x) > NX || y > NY || Math.abs(z) > NZ) break; P.push(x, y, z); } return Int16Array.from(P); }) };
  }
  /** Sigue con la cuenta, como mucho ms milisegundos */
  avanza(ms) {
    const v = this.va; if (!v) return;
    const { NX, NY, NZ, tex, rejilla: { occ, cerca } } = this.r, NXY = NX * NY, fin = performance.now() + ms, nr = v.rayos.length;
    for (; v.k < NZ - 1; v.k++) { if (performance.now() > fin) return;
      const k = v.k; for (let j = 1; j < NY - 1; j++) for (let i = 1, q = i + j * NX + k * NXY; i < NX - 1; i++, q++) { if (!cerca[q] || occ[q] === 255) continue; let t = 0;
        for (let n = 0; n < nr; n++) { const P = v.rayos[n]; let pasa = 1; for (let s = 0; s < P.length; s += 3) { const x = i + P[s], y = j + P[s + 1], z = k + P[s + 2]; if (x < 0 || x >= NX || y >= NY || y < 0 || z < 0 || z >= NZ) break; const o = occ[x + y * NX + z * NXY]; if (o) { if (o === 255) { pasa = 0; break; } pasa *= 1 - o / 255 * 0.55; if (pasa < 0.05) break; } } t += pasa; }
        v.sal[q] = Math.round(255 * t / nr); } }
    // (cada cubo libre, con sus vecinos: la cuenta de rayos va a saltos de un noveno, y así no se notan)
    const LADOS = [-1, 1, -NX, NX, -NXY, NXY], c = v.sal, d = v.lisa ||= new Uint8Array(NX * NY * NZ).fill(255), dat = tex.image.data;
    for (; v.kLisa < NZ - 1; v.kLisa++) { if (performance.now() > fin) return;
      const k = v.kLisa; for (let j = 1; j < NY - 1; j++) for (let i = 1, q = i + j * NX + k * NXY; i < NX - 1; i++, q++) { if (!cerca[q] || occ[q] === 255) continue; let t = c[q] * 2, n = 2; for (const o of LADOS) if (cerca[q + o] && occ[q + o] !== 255) { t += c[q + o]; n++; } d[q] = t / n; } }
    // (los cubos macizos, con el más claro de los libres de al lado: la cara que da al sol; a la otra no le llega de todas formas)
    for (; v.kPone < NZ - 1; v.kPone++) { if (performance.now() > fin) return;
      const k = v.kPone; for (let j = 1; j < NY - 1; j++) for (let i = 1, q = i + j * NX + k * NXY; i < NX - 1; i++, q++) { let x = d[q]; if (occ[q] === 255) { x = 0; for (const o of LADOS) if (occ[q + o] !== 255 && cerca[q + o] && d[q + o] > x) x = d[q + o]; } dat[q * 2 + 1] = x; } }
    tex.needsUpdate = true; this.va = null; this.hecha = true;
  }
}
