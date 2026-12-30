// LAS PANTALLAS GIGANTES DE «TU FRONTÓN» (30 dic 2026; el autor: «no pintan nada esos marcadores. Como mucho puedes poner pantallas grandes, gigantes de televisión para ver las repeticiones y así.
// Pero el marcador ponlo como está en su sitio de siempre»). Ponen la repetición del tanto y nada más; el resto del tiempo, quietas, con el nombre del frontón: una imagen que se mueve
// encima de la pared distrae al que juega.
//
// Cómo va: mientras el juego enseña la repetición se va guardando en pequeño, doce fotos por segundo, copiadas de la imagen ya dibujada —el frontón no se dibuja dos veces, que en un móvil
// daría un tirón en cada foto—. Al volver al partido se pasa dos veces, fundiendo cada foto con la siguiente, y vuelve el nombre. Si es muy larga, se queda lo último, que es el golpe que decide.
const CADA = 1 / 12, PASES = 2, LADO = 8, MAX = LADO * LADO, POCAS = 12;
const PLANO = 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
export class PantallaTele {
  /** carta: el dibujo de cuando no hay repetición (un CanvasTexture); fina: con más detalle, en el ordenador */
  constructor(T, { carta, fina = false }) {
    this.T = T; this.w = fina ? 320 : 192; this.h = fina ? 180 : 108; this.n = 0; this.t = 0; this.acaba = 0; this.de = null; this.pone = false;
    // (las fotos, en una sola imagen de ocho por ocho. Los colores entran y salen tal como se ven en la pantalla, sin volver a pasarlos por la luz)
    this.fotos = new T.WebGLRenderTarget(this.w * LADO, this.h * LADO, { depthBuffer: false, generateMipmaps: false });
    this.U = { tFotos: { value: this.fotos.texture }, tCarta: { value: carta }, uA: { value: new T.Vector2() }, uB: { value: new T.Vector2() }, uK: { value: 0 }, uCarta: { value: 1 } };
    this.material = new T.ShaderMaterial({ uniforms: this.U, vertexShader: PLANO, fragmentShader: `
      varying vec2 v; uniform sampler2D tFotos, tCarta; uniform vec2 uA, uB; uniform float uK, uCarta;
      vec3 foto(vec2 c) { return texture2D(tFotos, (c + clamp(v, vec2(${(0.5 / this.w).toFixed(5)}, ${(0.5 / this.h).toFixed(5)}), vec2(${(1 - 0.5 / this.w).toFixed(5)}, ${(1 - 0.5 / this.h).toFixed(5)}))) / ${LADO}.0).rgb; }
      void main() { vec3 c = texture2D(tCarta, v).rgb; if (uCarta < 1.0) c = mix(mix(foto(uA), foto(uB), uK), c, uCarta); gl_FragColor = vec4(c, 1.0); }` });
    // (y la que hace cada foto: el centro de la imagen, de 16 por 9, reducido con nueve tomas para que no centellee)
    this.E = { tImagen: { value: null }, uCorte: { value: new T.Vector2(1, 1) }, uPaso: { value: new T.Vector2(1 / this.w / 3, 1 / this.h / 3) } };
    this.reduce = new T.ShaderMaterial({ uniforms: this.E, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `
      varying vec2 v; uniform sampler2D tImagen; uniform vec2 uCorte, uPaso;
      void main() { vec3 c = vec3(0.0); for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) c += texture2D(tImagen, (v + vec2(float(i), float(j)) * uPaso - 0.5) * uCorte + 0.5).rgb; gl_FragColor = vec4(c / 9.0, 1.0); }` });
    this.escena = new T.Scene(); this.ojo = new T.Camera(); const q = new T.Mesh(new T.PlaneGeometry(2, 2), this.reduce); q.frustumCulled = false; this.escena.add(q);
  }
  /** Una pantalla más, de ancho por alto metros: todas ponen lo mismo */
  malla(ancho, alto) { const m = new this.T.Mesh(new this.T.PlaneGeometry(ancho, alto), this.material); m.name = 'pantalla'; return m; }
  /** Después de dibujar cada imagen. rep: la repetición que se está viendo, o null */
  cuadro(r, rep, dt) {
    if (!this.lista) { this.lista = true; r.initRenderTarget(this.fotos); r.compile(this.escena, this.ojo); }   // (al llegar al frontón, no con el partido en marcha)
    if (rep) {
      if (rep !== this.de) { this.de = rep; this.n = 0; this.t = CADA; this.pone = true; }
      if ((this.t += dt) >= CADA) { this.t = Math.min(this.t - CADA, CADA); this.foto(r); const c = this.sitio(this.n - 1); this.U.uA.value.copy(c); this.U.uB.value.copy(c); this.U.uK.value = 0; }
    } else if (this.de) { this.de = null; this.t = 0; this.acaba = 0; if (this.n < POCAS) this.pone = false; }
    else if (this.pone) {
      const hay = Math.min(this.n, MAX), desde = this.n - hay, dura = (hay - 1) * CADA; this.t += dt; if (this.t > dura + 0.5) { this.t = 0; if (++this.acaba >= PASES) this.pone = false; }
      const x = Math.min(this.t, dura) / CADA, i = Math.min(hay - 2, Math.floor(x)); if (this.pone) { this.U.uA.value.copy(this.sitio(desde + i)); this.U.uB.value.copy(this.sitio(desde + i + 1)); this.U.uK.value = x - i; }
    }
    const K = this.U.uCarta, a = this.pone && this.n > 0 ? 0 : 1; K.value = Math.abs(a - K.value) < 0.01 ? a : K.value + (a - K.value) * Math.min(1, dt * 6);
  }
  sitio(n) { const i = n % MAX; return (this._s ||= new this.T.Vector2()).set(i % LADO, Math.floor(i / LADO)); }
  foto(r) {
    const T = this.T, w = r.domElement.width, h = r.domElement.height; if (!w || !h) return;
    if (!this.copia || this.copia.image.width !== w || this.copia.image.height !== h) { this.copia?.dispose(); this.copia = new T.FramebufferTexture(w, h); this.copia.minFilter = this.copia.magFilter = T.LinearFilter; this.E.tImagen.value = this.copia; }
    const a = w / h, k = 16 / 9; this.E.uCorte.value.set(Math.min(1, k / a), Math.min(1, a / k)); r.copyFramebufferToTexture(this.copia);
    const c = this.sitio(this.n++), F = this.fotos, sombra = r.shadowMap.autoUpdate, cuenta = r.info.autoReset, limpia = r.autoClear;
    F.viewport.set(c.x * this.w, c.y * this.h, this.w, this.h); F.scissor.copy(F.viewport); F.scissorTest = true; r.shadowMap.autoUpdate = r.info.autoReset = r.autoClear = false;
    try { r.setRenderTarget(F); r.render(this.escena, this.ojo); } finally { r.setRenderTarget(null); r.shadowMap.autoUpdate = sombra; r.info.autoReset = cuenta; r.autoClear = limpia; }
  }
  dispose() { this.fotos.dispose(); this.copia?.dispose(); this.U.tCarta.value?.dispose(); this.escena.children[0].geometry.dispose(); this.reduce.dispose(); this.material.dispose(); }
}
