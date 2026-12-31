// LA ESTELA DE LA PELOTA (29 dic 2026; el autor, con su lista de imagen: «Motion blur»). Un pelotazo anda casi medio metro
// de una imagen a la siguiente: antes detrás iban nueve bolas sueltas, que se contaban una a una. Ahora es lo que ve una cámara:
// un solo trazo, tan ancho como la pelota donde está ella y que se afina y se apaga hacia atrás. Va siempre de cara a la cámara
// y es una sola pieza (antes, nueve).
const N = 20;   // (los sitios por donde ha pasado que se recuerdan)
const VERT = `attribute vec3 rumbo; attribute vec2 lado; uniform float uAncho; varying vec2 vL;
#include <fog_pars_vertex>
void main() { vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); vec3 d = mat3(modelViewMatrix) * rumbo, s = cross(d, mvPosition.xyz); float l = length(s);
  mvPosition.xyz += (l > 1e-5 ? s / l : vec3(1.0, 0.0, 0.0)) * lado.x * uAncho * (1.0 - 0.8 * lado.y); vL = lado; gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const FRAG = `uniform vec3 color; uniform float opacity; varying vec2 vL;
#include <fog_pars_fragment>
void main() { float a = (1.0 - vL.y); a = opacity * a * a * (1.0 - vL.x * vL.x); if (a < 0.004) discard; gl_FragColor = vec4(color, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
export class Estela {
  constructor(T, radio, color) {
    this.radio = radio;
    const g = this.g = new T.BufferGeometry(), n = N * 2, idx = [];
    this.pos = new Float32Array(n * 3); this.rum = new Float32Array(n * 3); this.lad = new Float32Array(n * 2);
    for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('rumbo', new T.BufferAttribute(this.rum, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('lado', new T.BufferAttribute(this.lad, 2).setUsage(T.DynamicDrawUsage)); g.setIndex(idx);
    const U = T.UniformsUtils.merge([T.UniformsLib.fog, { color: { value: new T.Color(color) }, opacity: { value: 0.3 }, uAncho: { value: radio } }]);
    this.mat = new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: T.DoubleSide, fog: true });
    this.malla = new T.Mesh(g, this.mat); this.malla.name = 'estela'; this.malla.frustumCulled = false; this.malla.visible = false; this.largo = 1.6; this.pts = [];
  }
  /** De qué color y lo fuerte que va (0 a 1): un toque casi no deja; un pelotazo, larga */
  pon(k, color) { this.mat.uniforms.opacity.value = 0.1 + k * 0.6; this.mat.uniforms.color.value.copy(color); this.largo = 0.5 + k * 3; }
  /** Tan ancha como la pelota: k, en veces la de verdad */
  ancho(k) { this.mat.uniforms.uAncho.value = this.radio * k; }
  /** La pelota ha llegado a p: el trazo, desde ahí hacia atrás por donde ha venido */
  sigue(p) {
    const P = this.pts; P.unshift({ x: p.x, y: p.y, z: p.z }); if (P.length > N) P.pop();
    let n = 1, d = 0; for (; n < P.length && d < this.largo; n++) { const a = P[n - 1], b = P[n]; d += Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); }
    if (n < 3 || d < 0.06) { this.malla.visible = false; return; }
    let r = 0; const tope = Math.max(d, 0.01);
    for (let i = 0; i < n; i++) { const c = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; if (i) { const q = P[i - 1]; r += Math.hypot(c.x - q.x, c.y - q.y, c.z - q.z); }
      for (let s = 0; s < 2; s++) { const k = i * 2 + s; this.pos[k * 3] = c.x; this.pos[k * 3 + 1] = c.y; this.pos[k * 3 + 2] = c.z; this.rum[k * 3] = a.x - b.x; this.rum[k * 3 + 1] = a.y - b.y; this.rum[k * 3 + 2] = a.z - b.z; this.lad[k * 2] = s ? 1 : -1; this.lad[k * 2 + 1] = Math.min(1, r / tope); } }
    for (const k of ['position', 'rumbo', 'lado']) this.g.attributes[k].needsUpdate = true;
    this.g.setDrawRange(0, (n - 1) * 6); this.malla.visible = true;
  }
  quita() { this.pts.length = 0; this.malla.visible = false; }
}
