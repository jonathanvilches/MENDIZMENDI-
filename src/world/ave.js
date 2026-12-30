// UN PÁJARO: su cuerpo, su aleteo y las especies que hay. Lo usan los pueblos (pajarillos.js) y los frontones (pelota/pajaros.js).
// Cada especie es una sola malla repetida (InstancedMesh: una llamada de dibujo), y el aleteo y las alas plegadas se hacen en
// el sombreador. No sabe nada de dónde está: quien la usa dice dónde va cada uno.
import * as THREE from 'three';

// ---------- el cuerpo: cuerpo, cabeza, pico, cola y dos alas (aAla: -1 la izquierda, 1 la derecha, 0 lo demás) ----------
// L: largo del cuerpo; o: { lomo, pecho, cabeza, pico, ala, envergadura, cuerda, cola (largo), horquilla }
function cuerpoPajaro(L, o) {
  const parts = [], col = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), cc = new THREE.Color(c); for (let i = 0; i < n; i++) cc.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const ala = (g, s) => { const n = g.attributes.position.count; g.setAttribute('aAla', new THREE.BufferAttribute(new Float32Array(n).fill(s), 1)); return g; };
  // (el cuerpo: un huevo con el lomo de un color y el pecho de otro)
  const b = new THREE.SphereGeometry(1, 8, 6); b.scale(0.36 * L, 0.34 * L, 0.62 * L);
  { const p = b.attributes.position, a = new Float32Array(p.count * 3), up = new THREE.Color(o.lomo), dn = new THREE.Color(o.pecho), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { c.copy(dn).lerp(up, THREE.MathUtils.smoothstep(p.getY(i) / (0.34 * L), -0.3, 0.5)); c.toArray(a, i * 3); }
    b.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
  parts.push(ala(b, 0));
  // (la cabeza, por defecto la de un pájaro pequeño; la gallina la lleva más alta, adelantada y pequeña, con el cuello)
  const hy = (o.cabezaY ?? 0.26) * L, hz = (o.cabezaZ ?? 0.5) * L, hr = (o.cabezaR ?? 0.24) * L;
  const h = new THREE.SphereGeometry(hr, 7, 5); h.translate(0, hy, hz); parts.push(ala(col(h, o.cabeza), 0));
  if (o.cuello) { const c = new THREE.CylinderGeometry(hr * 0.75, 0.2 * L, hy - 0.05 * L, 6); c.rotateX(-0.35); c.translate(0, hy / 2, hz - 0.08 * L); parts.push(ala(col(c, o.cuello), 0)); }
  const pk = new THREE.ConeGeometry(0.055 * L, 0.2 * L, 4); pk.rotateX(Math.PI / 2); pk.translate(0, hy - 0.03 * L, hz + hr + 0.06 * L); parts.push(ala(col(pk, o.pico), 0));
  // (la gallina: la cresta roja encima de la cabeza, la barbilla bajo el pico y las dos patas amarillas)
  if (o.cresta) {
    const cr = new THREE.SphereGeometry(0.1 * L, 6, 4); cr.scale(0.35, 1, 1.5); cr.translate(0, hy + hr * 0.95, hz); parts.push(ala(col(cr, o.cresta), 0));
    const bb = new THREE.SphereGeometry(0.06 * L, 5, 4); bb.scale(0.5, 1.3, 0.7); bb.translate(0, hy - hr * 0.95, hz + hr * 0.75); parts.push(ala(col(bb, o.cresta), 0));
  }
  if (o.patas) for (const sx of [-1, 1]) { const pt = new THREE.CylinderGeometry(0.022 * L, 0.022 * L, o.patas.l * L, 4); pt.translate(sx * 0.1 * L, -0.3 * L - o.patas.l * L / 2, 0.04 * L); parts.push(ala(col(pt, o.patas.c), 0)); }
  // (la cola: plana, algo levantada; en horquilla, la de los vencejos)
  const cl = new THREE.BufferGeometry(), cw = 0.16 * L, cz = -0.5 * L, ce = cz - o.cola * L, hq = (o.horquilla || 0) * L, cy = (o.colaY || 0) * L;   // (colaY: la punta de la cola, levantada)
  cl.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.04 * L, cz + 0.12 * L, -cw, 0.07 * L + cy, ce - hq, 0, 0.06 * L + cy, ce + hq * 0.6, 0, 0.04 * L, cz + 0.12 * L, 0, 0.06 * L + cy, ce + hq * 0.6, cw, 0.07 * L + cy, ce - hq], 3));
  if (o.colaV) {   // (la gallina: la cola en abanico de pie, hacia arriba y atrás, que se ve de lado; no plana como la de los pájaros)
    const zb = cz + 0.1 * L, yb = 0.05 * L;
    cl.setAttribute('position', new THREE.Float32BufferAttribute([0, yb, zb, 0, yb + 0.5 * L, zb - 0.22 * L, 0, yb + 0.12 * L, ce, 0, yb + 0.5 * L, zb - 0.22 * L, 0, yb + 0.36 * L, ce - 0.04 * L, 0, yb + 0.12 * L, ce], 3));
  }
  cl.computeVertexNormals(); parts.push(ala(col(cl, o.lomo), 0));
  // (las alas: un trapecio desde el hombro, con la punta hacia atrás; de pie se pliegan en el sombreador)
  for (const s of [-1, 1]) {
    const W = o.envergadura * L, C = o.cuerda * L, g = new THREE.BufferGeometry(), x0 = 0.16 * L * s, y0 = 0.12 * L, z0 = 0.18 * L;
    const P = [[x0, y0, z0], [x0, y0, z0 - C], [x0 + s * W, y0 + 0.02 * L, z0 - C * 1.25], [x0 + s * W * 0.55, y0 + 0.01 * L, z0 + 0.02 * L]];
    g.setAttribute('position', new THREE.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3));
    g.computeVertexNormals(); parts.push(ala(col(g, o.ala), s));
  }
  const all = parts.map(g => (g.index ? g.toNonIndexed() : g));
  for (const g of all) for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'aAla'].includes(k)) g.deleteAttribute(k);
  const n = all.reduce((a, g) => a + g.attributes.position.count, 0), out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color', 'aAla']) {
    const sz = all[0].attributes[k].itemSize, arr = new Float32Array(n * sz); let off = 0;
    for (const g of all) { arr.set(g.attributes[k].array, off); off += g.attributes[k].array.length; }
    out.setAttribute(k, new THREE.BufferAttribute(arr, sz));
  }
  parts.forEach(g => g.dispose());
  return out;
}

// El material: el del pueblo, con las alas que giran alrededor del hombro (z, el largo del cuerpo). aExt: lo extendidas
// (0 plegadas a los lados, 1 abiertas); aAle: lo que aletean; aFase: cada pájaro, a su ritmo
function materialPajaro(hombroX, hombroY, freq) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
  const T = { value: 0 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = T;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute float aAla; attribute float aExt; attribute float aAle; attribute float aFase; uniform float uT;
vec3 alaGira(vec3 p) {
  if (aAla == 0.0) return p;
  vec3 q = p - vec3(aAla * ${hombroX.toFixed(4)}, ${hombroY.toFixed(4)}, 0.0);
  q.x *= mix(0.32, 1.0, aExt); q.z *= mix(0.8, 1.0, aExt);
  float a = (mix(-1.25, 0.15, aExt) + sin(uT * ${freq.toFixed(2)} + aFase) * 0.95 * aAle) * aAla, c = cos(a), s = sin(a);
  q = vec3(q.x * c - q.y * s, q.x * s + q.y * c, q.z);
  return q + vec3(aAla * ${hombroX.toFixed(4)}, ${hombroY.toFixed(4)}, 0.0);
}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
if (aAla != 0.0) { float a = (mix(-1.25, 0.15, aExt) + sin(uT * ${freq.toFixed(2)} + aFase) * 0.95 * aAle) * aAla, c = cos(a), s = sin(a); objectNormal = vec3(objectNormal.x * c - objectNormal.y * s, objectNormal.x * s + objectNormal.y * c, objectNormal.z); }`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = alaGira(transformed);');
  };
  m.customProgramCacheKey = () => 'pajaro' + hombroX.toFixed(3) + freq;
  return { m, T };
}

const ESPECIES = {
  // gorrión común: pardo listado por encima, gris claro por debajo, 15 cm
  gorrion: { L: 0.15, lomo: '#7a5634', pecho: '#c9bfae', cabeza: '#8a6a4a', pico: '#3a3330', ala: '#6e4c2e', envergadura: 1.1, cuerda: 0.42, cola: 0.36, freq: 34 },
  // paloma: gris azulada, más grande y pesada
  paloma: { L: 0.3, lomo: '#8e939c', pecho: '#a3a6ad', cabeza: '#6e7582', pico: '#c9b9a8', ala: '#8a909a', envergadura: 1.25, cuerda: 0.45, cola: 0.42, freq: 18 },
  // jilguero: pardo claro, la cara roja y las alas negras con la banda amarilla (que es lo que se ve al volar), 12 cm
  jilguero: { L: 0.13, lomo: '#a3825a', pecho: '#e9dfcf', cabeza: '#c2302a', pico: '#e0cdb0', ala: '#d2ad2c', envergadura: 1.15, cuerda: 0.42, cola: 0.34, freq: 36 },
  // vencejo: casi negro, alas largas como una hoz y la cola en horquilla
  vencejo: { L: 0.17, lomo: '#2a2a2e', pecho: '#3a3a3e', cabeza: '#2a2a2e', pico: '#1a1a1a', ala: '#232327', envergadura: 2.3, cuerda: 0.32, cola: 0.5, horquilla: 0.22, freq: 26 },
  // estornino: negro con brillo morado, alas de punta y cola corta; vuela en bandadas que se estiran y se encogen, 21 cm
  estornino: { L: 0.21, lomo: '#2e2b36', pecho: '#3b3742', cabeza: '#2a2731', pico: '#d6ae3c', ala: '#27242e', envergadura: 1.75, cuerda: 0.38, cola: 0.28, freq: 30 },
  // milano real: rojizo, la cabeza gris clara, alas largas y la cola roja en horquilla; da vueltas alto, casi sin aletear
  milano: { L: 0.6, lomo: '#8c4b2a', pecho: '#a65a31', cabeza: '#cfc6ba', pico: '#d9b23a', ala: '#5b3826', envergadura: 1.9, cuerda: 0.5, cola: 0.62, horquilla: 0.24, freq: 9 },
  // gallinas de las casas (las vascas: la «gorria», rojiza, y alguna blanca), con su cresta, sus patas y la cola alta;
  // alto: del suelo al centro del cuerpo, con las patas
  gallina: { L: 0.38, lomo: '#8e4a22', pecho: '#a85c2c', cabeza: '#9a5226', cuello: '#b4692e', pico: '#e2b04a', ala: '#7a3e1c', envergadura: 0.62, cuerda: 0.5, cola: 0.34, colaY: 0.32,
    cabezaY: 0.5, cabezaZ: 0.4, cabezaR: 0.15, cresta: '#d8322a', patas: { l: 0.36, c: '#e0a43a' }, alto: 0.64, freq: 20, colaV: true },
  gallinaB: { L: 0.38, lomo: '#efe9dc', pecho: '#f6f1e6', cabeza: '#f1ebdf', cuello: '#f4efe4', pico: '#e2b04a', ala: '#e4ddcd', envergadura: 0.62, cuerda: 0.5, cola: 0.34, colaY: 0.32,
    cabezaY: 0.5, cabezaZ: 0.4, cabezaR: 0.15, cresta: '#d8322a', patas: { l: 0.36, c: '#e0a43a' }, alto: 0.64, freq: 20, colaV: true },
};

export class Especie {
  constructor(scene, id, n) {
    this.id = id;   // (su nombre: el de la fauna, para apuntarla al verla, onVisto)
    const E = ESPECIES[id], g = cuerpoPajaro(E.L, E);
    for (const k of ['aExt', 'aAle', 'aFase']) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(n), 1));
    const { m, T } = materialPajaro(0.16 * E.L, 0.12 * E.L, E.freq);
    this.mesh = new THREE.InstancedMesh(g, m, n); this.mesh.frustumCulled = false; this.mesh.castShadow = false; this.mesh.name = 'pajarillos ' + id; this.mesh.userData.blando = true;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.T = T; this.n = n; this.g = g; this.alto = (E.alto ?? 0.3) * E.L;   // (alto: del suelo al centro del cuerpo)
    for (let i = 0; i < n; i++) g.attributes.aFase.array[i] = i * 2.39;
    scene.add(this.mesh);
  }
  pon(i, x, y, z, yaw, pitch, roll, ext, ale, s = 1) {
    _q.setFromEuler(_e.set(pitch, yaw, roll, 'YXZ')); _m.compose(_p.set(x, y, z), _q, _s.set(s, s, s)); this.mesh.setMatrixAt(i, _m);
    this.g.attributes.aExt.array[i] = ext; this.g.attributes.aAle.array[i] = ale;
  }
  fin(t) { this.mesh.instanceMatrix.needsUpdate = true; this.g.attributes.aExt.needsUpdate = this.g.attributes.aAle.needsUpdate = true; this.T.value = t; }
  dispose(scene) { scene.remove(this.mesh); this.g.dispose(); this.mesh.material.dispose(); }
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
