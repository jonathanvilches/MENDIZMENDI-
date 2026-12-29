// LOS CHARCOS, A LA VISTA (la cuenta, en charcos.js; el autor, 29 dic 2026). Una sola malla a ras de suelo para todos: el cemento mojado, más oscuro, y el agua encima, que refleja lo que de
// verdad tiene delante —la pared izquierda, el frontis con su chapa o el cielo—, calculado rayo a rayo contra esas dos paredes, sin dibujar la escena otra vez: cuesta lo mismo en el móvil que
// en el ordenador. Al botar la pelota, la onda y las gotas. La orilla es la misma cuenta que usa la física: donde se ve agua, resbala.
const ONDAS = 4, GOTAS = 72;
const VERT = `attribute vec2 aU; attribute vec2 aF; varying vec3 vP; varying vec2 vU; varying vec2 vF;
void main(){ vP = position; vU = aU; vF = aF; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG = `precision highp float;
uniform float uT, uAgua, uW, uIzq, uAlto, uFrente, uChapaY, uLargo; uniform vec3 uCam, uHor, uZen, uPared, uFrontis, uChapa, uSol, uSolC; uniform vec4 uOnda[${ONDAS}];
varying vec3 vP; varying vec2 vU; varying vec2 vF;
float az(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ru(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + vec2(1, 1)), f.x), f.y); }
void main(){
  float t = atan(vU.y, vU.x), o = 1.0 + 0.13 * sin(2.0 * t + vF.x) + 0.08 * sin(3.0 * t + vF.y) + 0.04 * sin(5.0 * t + vF.x * 2.0);
  float q = length(vU) / (o * (0.55 + 0.45 * uAgua)), n1 = ru(vP.xz * 2.3) * 0.75 + ru(vP.xz * 6.0) * 0.25;
  float agua = 1.0 - smoothstep(0.93, 1.0, q), mojado = 1.0 - smoothstep(0.98, 1.46, q + (n1 - 0.5) * 0.4); mojado *= mojado;
  if (agua + mojado < 0.004) discard;
  vec2 n = vec2(sin(vP.x * 7.0 + uT * 1.1) + sin(vP.z * 11.0 - uT * 1.7), sin(vP.z * 8.0 + uT * 1.3) + sin(vP.x * 13.0 + uT * 1.9)) * 0.0035;
  for (int i = 0; i < ${ONDAS}; i++) { vec4 w = uOnda[i]; float e = uT - w.z; if (w.w <= 0.0 || e > 2.2) continue; vec2 d = vP.xz - w.xy; float l = length(d), k = l - e * 1.15;
    n += d / max(l, 0.02) * sin(k * 30.0) * w.w * exp(-e * 2.1) * exp(-k * k * 14.0) * 0.16; }
  vec3 N = normalize(vec3(n.x, 1.0, n.y)), V = normalize(vP - uCam), r = reflect(V, N); r.y = abs(r.y) + 0.001;
  vec3 c = mix(uHor, uZen, pow(clamp(r.y, 0.0, 1.0), 0.55)); float abierto = 1.0, lejos = 1e5;
  if (uIzq > 0.0 && r.x < -0.001) { float s = (-uW * 0.5 - vP.x) / r.x, y = s * r.y, z = vP.z + s * r.z, d = (1.0 - smoothstep(uIzq - 0.05, uIzq + 0.05, y)) * step(0.0, z) * step(z, uLargo); if (d > 0.0) { c = mix(c, uPared * (0.86 + 0.14 * smoothstep(0.0, 2.0, y)), d); abierto *= 1.0 - d; lejos = s; } }
  if (r.z < -0.001) { float s = -vP.z / r.z, y = s * r.y, x = vP.x + s * r.x, d = (1.0 - smoothstep(uAlto - 0.05, uAlto + 0.05, y)) * step(-uW * 0.5, x) * step(x, uFrente); if (d > 0.0 && s < lejos) { c = mix(c, mix(uChapa, uFrontis, smoothstep(uChapaY - 0.04, uChapaY + 0.04, y)), d); abierto *= 1.0 - d; } }
  float F = 0.03 + 0.97 * pow(1.0 - clamp(dot(-V, N), 0.0, 1.0), 5.0); F = min(0.85, F * 1.1 + 0.04);   // (cuánto refleja: poco mirando desde arriba, mucho de lado; la del agua de verdad)
  vec3 sol = uSolC * pow(max(dot(r, uSol), 0.0), 700.0) * abierto * 3.0;
  gl_FragColor = vec4((c * F + sol) * agua, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // (el color del juego levanta un poco los negros: aquí ese poco se quita, que esto se suma a lo que ya hay; si no, el suelo mojado salía más claro que el seco)
  #ifdef TONE_MAPPING
  gl_FragColor.rgb = max(gl_FragColor.rgb - linearToOutputTexel(vec4(toneMapping(vec3(0.0)), 1.0)).rgb, 0.0);
  #endif
  gl_FragColor.a = mix(mojado * 0.34, 0.52, agua);
}`;
export class Charcos {
  /** L: la lista de charcosEn · cancha: { W, largo, izq (alto de la pared izquierda, 0 si no la hay), alto, frente (hasta qué x llega el frontis), chapaY, pared, frontis, chapa } */
  constructor(T, L, cancha, cielo = null) {
    this.L = L; this.t = 0; this.i = 0; this.base = {}; const pos = [], u = [], f = [], idx = [], M = 1.75, g = this.group = new T.Group(); g.name = 'charcos';
    for (const c of L) { const s = Math.sin(c.g), k = Math.cos(c.g), n = pos.length / 3; for (const [a, b] of [[-M, -M], [M, -M], [M, M], [-M, M]]) { const x = a * c.a, z = b * c.b; pos.push(c.x + x * k - z * s, 0.004, c.z + x * s + z * k); u.push(a, b); f.push(c.f, c.h); } idx.push(n, n + 2, n + 1, n, n + 3, n + 2); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('aU', new T.Float32BufferAttribute(u, 2)); geo.setAttribute('aF', new T.Float32BufferAttribute(f, 2)); geo.setIndex(idx);
    const v = (x) => ({ value: x }), col = (h) => new T.Color(h || '#888888'); for (const k of ['pared', 'frontis', 'chapa']) this.base[k] = col(cancha[k]);
    this.U = { uT: v(0), uAgua: v(1), uCam: v(new T.Vector3()), uHor: v(col('#c5d3dc')), uZen: v(col('#5f86ad')), uPared: v(col()), uFrontis: v(col()), uChapa: v(col()), uSol: v(new T.Vector3(0, 1, 0)), uSolC: v(new T.Color(0, 0, 0)), uOnda: v(Array.from({ length: ONDAS }, () => new T.Vector4(0, 0, -9, 0))),
      uW: v(cancha.W), uIzq: v(cancha.izq), uAlto: v(cancha.alto), uFrente: v(cancha.frente), uChapaY: v(cancha.chapaY), uLargo: v(cancha.largo) };
    const mat = this.mat = new T.ShaderMaterial({ uniforms: this.U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });   // (lo reflejado se suma y el suelo de debajo se apaga: agua, no una mancha pintada)
    const m = this.malla = new T.Mesh(geo, mat); m.name = 'charcos'; m.renderOrder = 1; m.frustumCulled = false; m.onBeforeRender = (r, esc, cam) => this.mira(m.worldToLocal(this.U.uCam.value.setFromMatrixPosition(cam.matrixWorld)), cielo); g.add(m);   // (con la cámara que de verdad lo dibuja: el dron de la llegada, el partido o la repetición)
    // (las gotas: una bolsa de puntos que se reutiliza; fuera de uso, bajo el suelo)
    this.gp = new Float32Array(GOTAS * 3).fill(-5); this.gv = new Float32Array(GOTAS * 3); this.vivas = 0; const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(this.gp, 3).setUsage(T.DynamicDrawUsage));
    const pm = this.gotaMat = new T.PointsMaterial({ color: '#dfeaf2', size: 0.045, transparent: true, opacity: 0.85, depthWrite: false }); const P = this.gotas = new T.Points(gg, pm); P.name = 'charcos-gotas'; P.frustumCulled = false; P.visible = false; g.add(P);
  }
  /** La pelota (o un pie) en el agua: fuerza, de 0 a 1 */
  salpica(x, z, fuerza = 1) {
    this.U.uOnda.value[this.i++ % ONDAS].set(x, z, this.t, 0.35 + 0.65 * fuerza); const n = Math.round(8 + 14 * fuerza), p = this.gp, v = this.gv; let k = 0;
    for (let i = 0; i < GOTAS && k < n; i++) { if (p[i * 3 + 1] > 0) continue; const a = k / n * 6.283 + Math.random() * 0.5, s = (0.7 + Math.random() * 1.3) * (0.5 + fuerza * 0.7); p[i * 3] = x; p[i * 3 + 1] = 0.02; p[i * 3 + 2] = z; v[i * 3] = Math.cos(a) * s; v[i * 3 + 1] = (1 + Math.random() * 1.7) * (0.5 + fuerza * 0.6); v[i * 3 + 2] = Math.sin(a) * s; k++; }
    this.vivas = Math.max(this.vivas, k); this.gotas.visible = true;
  }
  /** Lo que refleja ahora: los colores y el sol del cielo del juego (sky), y las paredes con la luz que tienen */
  mira(ojo, sky) {
    const U = this.U; U.uT.value = this.t;
    if (sky?.uniforms) { U.uHor.value.copy(sky.uniforms.uHor.value); U.uZen.value.copy(sky.uniforms.uZen.value); }
    // (las paredes reflejadas, con la luz que tienen ahora: la del sol y la del cielo)
    const h = sky?.hemi?.intensity ?? 1, s = sky?.sun?.intensity ?? 1, l = Math.min(1.25, h * 0.26 + s * 0.2); for (const [k, u] of [['pared', 'uPared'], ['frontis', 'uFrontis'], ['chapa', 'uChapa']]) U[u].value.copy(this.base[k]).multiplyScalar(l);
    if (sky?.sun) { U.uSol.value.copy(sky.sun.position); if (sky.sun.target) U.uSol.value.sub(sky.sun.target.position); U.uSol.value.normalize(); U.uSolC.value.copy(sky.sun.color).multiplyScalar(Math.min(1.5, s)); }
  }
  /** Cada paso: el tiempo de las ondas y las gotas que caen */
  tick(dt) {
    this.t += dt; if (!this.gotas.visible) return; const p = this.gp, v = this.gv; let alguna = false;
    for (let i = 0; i < GOTAS; i++) { const j = i * 3; if (p[j + 1] <= 0) continue; v[j + 1] -= 9.8 * dt; p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt; if (p[j + 1] <= 0) p[j + 1] = -5; else alguna = true; }
    this.gotas.geometry.attributes.position.needsUpdate = true; if (!alguna) this.gotas.visible = false;
  }
  dispose() { this.malla.geometry.dispose(); this.mat.dispose(); this.gotas.geometry.dispose(); this.gotaMat.dispose(); this.group.parent?.remove(this.group); }
}
