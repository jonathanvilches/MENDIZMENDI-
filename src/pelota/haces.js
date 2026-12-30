// LA LUZ QUE SE VE EN EL AIRE (29 dic 2026; el autor, con su lista de imagen: «Luz volumétrica»). Dos: el sol que entra por lo
// alto en los cubiertos que lo tienen en su foto (su dibujo en la pared, salas.js solSala, ya estaba; faltaba el rayo que lo
// trae) y, de noche, el cono de cada foco. Cada haz es una cinta de cara a la cámara, blanda por los lados, que se pierde al
// llegar; todos juntos, un solo dibujo. No alumbran nada: la luz de la cancha es la de siempre. Si la cámara se mete en uno, se
// apaga, y nunca lavan la pantalla.
const VERT = `attribute vec3 rumbo; attribute vec4 dato; uniform float uT, uK; varying vec3 vD;
void main() { vec4 v = modelViewMatrix * vec4(position, 1.0); vec3 d = mat3(modelViewMatrix) * rumbo, s = cross(d, v.xyz); float l = length(s);
  v.xyz += (l > 1e-4 ? s / l : vec3(1.0, 0.0, 0.0)) * dato.x * dato.z; vD = vec3(dato.x, dato.y, uK * (0.82 + 0.18 * sin(uT * 0.35 + dato.w)) * smoothstep(2.0, 7.0, -v.z)); gl_Position = projectionMatrix * v; }`;
const FRAG = `uniform vec3 uColor; uniform float uNoche; varying vec3 vD;
void main() { float b = 1.0 - vD.x * vD.x, a = b * b * smoothstep(0.0, mix(0.12, 0.02, uNoche), vD.y) * mix(1.0 - 0.75 * vD.y, (1.0 - vD.y) * (1.0 - vD.y), uNoche) * smoothstep(1.0, 0.8, vD.y) * vD.z; if (a < 0.002) discard; gl_FragColor = vec4(uColor * a, 1.0); }`;   // (se suma al color ya acabado de la pantalla)
/** lista: [{ a: [x,y,z] de donde sale, b: adonde llega, w0, w1: medio ancho en cada punta }] */
export function haces(T, lista, { color = '#fff1d2', k = 0.05, noche = false } = {}) {
  const TR = 6, pos = [], rum = [], dat = [], idx = [];
  lista.forEach((H, h) => { const d = [0, 1, 2].map(i => H.b[i] - H.a[i]), l = Math.hypot(...d), b0 = pos.length / 3;
    for (let i = 0; i <= TR; i++) for (const s of [-1, 1]) { const t = i / TR; pos.push(H.a[0] + d[0] * t, H.a[1] + d[1] * t, H.a[2] + d[2] * t); rum.push(d[0] / l, d[1] / l, d[2] / l); dat.push(s, t, H.w0 + (H.w1 - H.w0) * t, h * 1.9); }
    for (let i = 0; i < TR; i++) { const q = b0 + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('rumbo', new T.Float32BufferAttribute(rum, 3)); g.setAttribute('dato', new T.Float32BufferAttribute(dat, 4)); g.setIndex(idx);
  const quieto = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches, U = { uT: { value: 0 }, uK: { value: k }, uColor: { value: new T.Color(color).convertLinearToSRGB() }, uNoche: { value: noche ? 1 : 0 } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false, fog: false }));
  m.name = noche ? 'haces-focos' : 'haces-sol'; m.frustumCulled = false; m.renderOrder = 4; m.onBeforeRender = () => { if (!quieto) U.uT.value = performance.now() / 1000; };
  m.userData.k = k; return m;
}
/** Los del sol en un cubierto: desde lo alto de donde entra hasta donde su dibujo dice que da (salas.js, look.sol) */
export function hacesDeSol(T, sol, { W, CONTRA, EXT, alto }) {
  const L = [], quita = (o) => [].concat(o || []).find(q => /haces|bandas|ventanas/.test(q.tipo)), P = quita(sol.pared), F = quita(sol.frontis), y0 = alto * 0.9;
  if (P) { const s = Math.tan((P.angulo ?? 25) * Math.PI / 180) * 3; for (let z = 5; z < EXT - 2; z += 5.4) L.push({ a: [W / 2 + CONTRA - 0.6, y0, z - s], b: [-W / 2 + 0.2, 2.2, z], w0: 0.5, w1: 1.15 }); }
  else if (F) { const s = Math.tan((F.angulo ?? -25) * Math.PI / 180) * 5; for (const x of [-3.2, 0.4, 4]) L.push({ a: [x + s, y0, Math.min(EXT, 26)], b: [x, 4, 0.3], w0: 0.5, w1: 1.1 }); }
  return L.length ? haces(T, L, { color: sol.color || '#fff1d2', k: 0.075 }) : null;
}
/** Los de los focos, de noche: de cada cara encendida hacia el centro de la cancha */
export function hacesDeFocos(T, court) {
  const L = [], g = court.group; g.updateMatrixWorld(true); const inv = new T.Matrix4().copy(g.matrixWorld).invert(), v = new T.Vector3();
  for (const s of court.floodSprites || []) { s.updateWorldMatrix(true, false); v.setFromMatrixPosition(s.matrixWorld).applyMatrix4(inv); const c = [0.6, 0.5, v.z], d = [c[0] - v.x, c[1] - v.y, c[2] - v.z], l = Math.hypot(...d) || 1, n = Math.min(l, 8.5); L.push({ a: [v.x, v.y, v.z], b: [v.x + d[0] / l * n, v.y + d[1] / l * n, v.z + d[2] / l * n], w0: 0.4, w1: 2.4 }); }
  return L.length ? haces(T, L, { color: '#fff3d8', k: 0.09, noche: true }) : null;
}
