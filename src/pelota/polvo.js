// EL POLVO (29 dic 2026; el autor, con su lista de imagen: «Partículas»). Lo que levanta la pelota: al botar, una nube baja del
// color del suelo; al dar en el frontis, la cal que suelta la pintura, que cae pegada a la pared; las dos, según lo fuerte que
// venga y en menos de un segundo. Y en los cubiertos, las motas que flotan donde entra el sol. Todo es una sola nube de puntos
// que se dibuja de una vez, con sitio para lo que cabe y nada más: no se crea nada con el partido en marcha.
const VERT = `attribute vec4 dato; uniform float uAlto; varying float vA; varying float vG;
#include <fog_pars_vertex>
void main() { vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition; vA = dato.y; vG = dato.z;
  float px = dato.x * projectionMatrix[1][1] * uAlto / max(0.3, -mvPosition.z); gl_PointSize = clamp(px, 1.0, 180.0); vA *= min(1.0, px);
  #include <fog_vertex>
}`;
const FRAG = `uniform vec3 uSuelo, uCal; varying float vA; varying float vG;
#include <fog_pars_fragment>
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float g = fract(vG) * 6.28, r = length(q + 0.22 * vec2(sin(g + q.y * 3.0), cos(g * 1.7 + q.x * 3.0)));
  float a = vA * smoothstep(1.0, 0.1, r); if (a < 0.004) discard; gl_FragColor = vec4(vG < 1.0 ? uSuelo : uCal, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
const azar = (a, b) => a + Math.random() * (b - a);
export class Polvo {
  /** motas: cuántas flotan (0, al aire libre). caja: { x0, x1, z0, z1, alto } */
  constructor(T, { motas = 0, caja = null, n = 140 } = {}) {
    this.n = n; this.motas = motas; this.caja = caja; this.i = 0; const m = n + motas;
    const g = this.g = new T.BufferGeometry(); this.pos = new Float32Array(m * 3); this.dato = new Float32Array(m * 4);
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('dato', new T.BufferAttribute(this.dato, 4).setUsage(T.DynamicDrawUsage));
    this.v = new Float32Array(m * 3); this.vida = new Float32Array(m); this.dura = new Float32Array(m); this.base = new Float32Array(m * 2); this.t = 0; this.vivas = 0;
    this.blanco = new T.Color('#ffffff'); const U = T.UniformsUtils.merge([T.UniformsLib.fog, { uAlto: { value: 400 }, uSuelo: { value: new T.Color() }, uCal: { value: new T.Color() } }]);
    this.mat = new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, fog: true });
    const P = this.malla = new T.Points(g, this.mat), q = new T.Vector2(); P.name = 'polvo'; P.frustumCulled = false; P.renderOrder = 3; P.visible = motas > 0;
    P.onBeforeRender = (r) => { U.uAlto.value = r.getDrawingBufferSize(q).y * 0.5; };
    for (let i = n; i < m; i++) { const k = caja; this.pos[i * 3] = azar(k.x0, k.x1); this.pos[i * 3 + 1] = azar(0.4, k.alto); this.pos[i * 3 + 2] = azar(k.z0, k.z1); this.v[i * 3] = azar(-0.05, 0.05); this.v[i * 3 + 1] = azar(-0.02, 0.03); this.v[i * 3 + 2] = azar(-0.05, 0.05);
      this.dato[i * 4] = azar(0.008, 0.02); this.dato[i * 4 + 2] = 1 + Math.random() * 0.99; this.base[i * 2] = azar(0, 6.28); this.vida[i] = 1; }
    this.quietas(); this.gasta = this.gasta.bind(this);
  }
  /** El color del polvo: el del suelo y el de la cal del frontis, aclarados */
  tinte(suelo, cal) { const U = this.mat.uniforms; U.uSuelo.value.set(suelo).lerp(this.blanco, 0.42); U.uCal.value.set(cal).lerp(this.blanco, 0.55); }
  // (cada grano: dónde nace, hacia dónde va, lo que dura, cuánto mide al nacer y lo opaco que es)
  nace(x, y, z, vx, vy, vz, dura, mide, op, cal) {
    const i = this.i++ % this.n, a = i * 3; this.pos[a] = x; this.pos[a + 1] = y; this.pos[a + 2] = z; this.v[a] = vx; this.v[a + 1] = vy; this.v[a + 2] = vz;
    this.vida[i] = this.dura[i] = dura; this.base[i * 2] = mide; this.base[i * 2 + 1] = op; this.dato[i * 4] = mide; this.dato[i * 4 + 1] = 0; this.dato[i * 4 + 2] = (cal ? 1 : 0) + Math.random() * 0.99; this.vivas = 1; this.malla.visible = true;
  }
  /** Un bote en el suelo, en x, z: k, lo fuerte que cae (0 a 1); vx, vz, hacia dónde iba la pelota */
  bote(x, z, k, vx = 0, vz = 0) {
    if (k < 0.08 || !Number.isFinite(x + z)) return; const n = 3 + Math.round(k * 7), l = Math.hypot(vx, vz) || 1;
    for (let j = 0; j < n; j++) { const a = Math.random() * 6.283, s = azar(0.25, 0.9) * (0.4 + k); this.nace(x + Math.cos(a) * 0.03, 0.03, z + Math.sin(a) * 0.03, Math.cos(a) * s + vx / l * 0.5 * k, azar(0.12, 0.5) * (0.4 + k), Math.sin(a) * s + vz / l * 0.5 * k, azar(0.35, 0.75), azar(0.05, 0.1), 0.09 + 0.17 * k, false); }
  }
  /** Un pelotazo en el frontis, en x, y */
  pared(x, y, k) {
    if (k < 0.1 || !Number.isFinite(x + y)) return; const n = 3 + Math.round(k * 7);
    for (let j = 0; j < n; j++) { const a = Math.random() * 6.283, s = azar(0.1, 0.55) * (0.4 + k), fino = j % 3 === 0; this.nace(x + Math.cos(a) * 0.04, y + Math.sin(a) * 0.04, 0.05, Math.cos(a) * s, Math.sin(a) * s * 0.6 - (fino ? 0.5 : 0.1), azar(0.15, 0.7) * (0.4 + k), fino ? azar(0.4, 0.8) : azar(0.4, 0.9), fino ? azar(0.012, 0.024) : azar(0.05, 0.1), fino ? 0.6 : 0.08 + 0.16 * k, true); }
  }
  quietas() { for (let i = this.n; i < this.n + this.motas; i++) this.dato[i * 4 + 1] = 0.34 * (0.5 + 0.5 * Math.sin(this.t * 0.7 + this.base[i * 2])); }
  gasta(dt) {
    if (!this.vivas && !this.motas) return; dt = Math.min(dt, 0.05); this.t += dt; let vivas = 0; const f = Math.exp(-3.2 * dt);
    for (let i = 0; i < this.n; i++) { if (this.vida[i] <= 0) continue; const a = i * 3, grano = this.base[i * 2] < 0.03; this.vida[i] -= dt; if (this.vida[i] <= 0) { this.dato[i * 4 + 1] = 0; continue; }
      vivas = 1; if (grano) this.v[a + 1] -= 3.2 * dt; else { this.v[a] *= f; this.v[a + 1] *= f; this.v[a + 2] *= f; }
      this.pos[a] += this.v[a] * dt; this.pos[a + 1] = Math.max(0.015, this.pos[a + 1] + this.v[a + 1] * dt); this.pos[a + 2] += this.v[a + 2] * dt;
      const k = 1 - this.vida[i] / this.dura[i]; this.dato[i * 4] = this.base[i * 2] * (grano ? 1 : 1 + 3.4 * Math.sqrt(k)); this.dato[i * 4 + 1] = this.base[i * 2 + 1] * Math.min(1, k * 14) * (1 - k); }
    const C = this.caja; for (let i = this.n; i < this.n + this.motas; i++) { const a = i * 3; for (let j = 0; j < 3; j++) this.pos[a + j] += this.v[a + j] * dt + (j === 1 ? 0 : Math.sin(this.t * 0.3 + i) * 0.02 * dt);
      if (this.pos[a + 1] > C.alto) this.pos[a + 1] = 0.4; if (this.pos[a + 1] < 0.3) this.pos[a + 1] = C.alto; if (this.pos[a] < C.x0) this.pos[a] = C.x1; if (this.pos[a] > C.x1) this.pos[a] = C.x0; if (this.pos[a + 2] < C.z0) this.pos[a + 2] = C.z1; if (this.pos[a + 2] > C.z1) this.pos[a + 2] = C.z0; }
    if (this.motas) this.quietas(); this.vivas = vivas; this.malla.visible = !!(vivas || this.motas); this.g.attributes.position.needsUpdate = this.g.attributes.dato.needsUpdate = true;
  }
}
