// EL SUELO PULIDO REFLEJA LO QUE TIENE ENCIMA (29 dic 2026; el autor, con su lista de imagen: «Reflejo planar»). En los
// cubiertos de suelo encerado, el brillo era el de una sala inventada: no salían ni el frontis, ni los pelotaris, ni la pelota.
// Aquí se dibuja lo que hay encima del suelo desde debajo de él, en una imagen pequeña, y el suelo la enseña borrosa —está
// encerado, no es un espejo— y más cuanto más de lado se le mira. Solo lo que se nota: las paredes de la cancha, los focos, los
// pelotaris y la pelota; la grada y el techo se quedan con el brillo de siempre. Solo en el ordenador, y se quita solo, con el
// resto del acabado, si el juego no va fluido (runtime.js, bajaPeldano): en el móvil serían dos dibujos por imagen.
const CAPA = 1, _p = {}, SIN = /publico|grada|asientos|butacas|bancos|palcos|suelo|estela|polvo|haces|marca|sombra|aim|ring/i;
export class Reflejo {
  constructor(T, court, suelo) {
    this.T = T; this.court = court; this.suelo = suelo; this.on = false; this.cam = new T.PerspectiveCamera(); this.cam.layers.set(CAPA); this.M = new T.Matrix4();
    this.rt = new T.WebGLRenderTarget(512, 288, { type: T.UnsignedByteType, colorSpace: T.SRGBColorSpace, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter });
    this.rt.isXRRenderTarget = true; this.rt.texture.internalFormat = 'RGBA8';   // (con los mismos sombreadores que la pantalla, como en engine/post.js)
    this.U = { tEspejo: { value: this.rt.texture }, uEspejoM: { value: this.M }, uEspejoK: { value: 0 } };
    for (const k of ['n', 'q', 'v', 'mira', 'cuello']) _p[k] ||= new T.Vector3(); _p.plano ||= new T.Plane();
    const m = suelo.material, antes = m.onBeforeCompile, U = this.U, clave = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
    m.onBeforeCompile = function (sh, r) { antes?.call(this, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uEspejoM; varying vec4 vEspejo;').replace('#include <project_vertex>', '#include <project_vertex>\nvEspejo = uEspejoM * modelMatrix * vec4(transformed, 1.0);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tEspejo; uniform float uEspejoK; varying vec4 vEspejo;')
        .replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
if (uEspejoK > 0.0) { vec2 e = vEspejo.xy / vEspejo.w + (normal - normalize(vNormal)).xy * 0.05; float lado = 1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), f = (0.08 + 0.92 * pow(lado, 3.0)) * uEspejoK;
  vec4 r = textureLod(tEspejo, e, 2.2) * 0.5 + textureLod(tEspejo, e + vec2(0.0, 0.012), 3.4) * 0.5; f *= r.a * (1.0 - 0.6 * roughnessFactor); gl_FragColor.rgb = mix(gl_FragColor.rgb, r.rgb, clamp(f, 0.0, 0.6)); }`); };
    m.customProgramCacheKey = function () { return (clave ? clave.call(this) : '') + '|espejo'; }; m.needsUpdate = true;
  }
  /** Lo que sale en el reflejo. Se repasa de vez en cuando: los pelotaris llegan después que la cancha */
  marca(scene) {
    const T = this.T, ver = (o) => { o.traverse(q => { if (q.isMesh || q.isSprite || q.isPoints) q.layers.enable(CAPA); }); };
    scene.traverse(o => { if (o.isLight || o.isLightProbe) o.layers.enable(CAPA); });
    for (const o of this.court.group.children) if (!SIN.test(o.name || '') && !(o.isMesh && o.material?.transparent && !o.name)) ver(o);
    for (const o of this.quien?.() || []) if (o) ver(o);
    this.suelo.layers.disable(CAPA);
  }
  /** Dibuja el reflejo para esta cámara (antes de la imagen buena). false: hoy no hay */
  pinta(renderer, scene, camera, alto) {
    if (!this.on || !this.suelo.visible) { this.U.uEspejoK.value = 0; return false; }
    const T = this.T, V = this.cam, y0 = _p.q.setFromMatrixPosition(this.suelo.matrixWorld).y, c = _p.v.setFromMatrixPosition(camera.matrixWorld); if (c.y <= y0 + 0.05) { this.U.uEspejoK.value = 0; return false; }
    if ((this.vez = (this.vez || 0) - 1) < 0) { this.marca(scene); this.vez = 90; }
    const mira = _p.mira.set(0, 0, -1).transformDirection(camera.matrixWorld).add(c), arriba = _p.cuello.set(0, 1, 0).transformDirection(camera.matrixWorld);
    V.position.set(c.x, 2 * y0 - c.y, c.z); V.up.set(arriba.x, -arriba.y, arriba.z); mira.y = 2 * y0 - mira.y; V.lookAt(mira); V.near = camera.near; V.far = 90; V.fov = camera.fov; V.aspect = camera.aspect; V.projectionMatrix.copy(camera.projectionMatrix); V.projectionMatrixInverse.copy(camera.projectionMatrixInverse); V.updateMatrixWorld();
    this.M.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(V.projectionMatrix).multiply(V.matrixWorldInverse);
    this.recorta(V, y0);
    const h = Math.max(144, Math.min(540, Math.round(alto / 2))), w = Math.round(h * camera.aspect); if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    const s = renderer.shadowMap.autoUpdate, a = renderer.info.autoReset, t = renderer.getRenderTarget(), niebla = scene.fog, fondo = scene.background; renderer.shadowMap.autoUpdate = false; scene.background = null; const ca = renderer.getClearAlpha(); renderer.setClearAlpha(0); this.U.uEspejoK.value = 0;
    try { renderer.setRenderTarget(this.rt); renderer.render(scene, V); } finally { renderer.setRenderTarget(t); renderer.shadowMap.autoUpdate = s; renderer.info.autoReset = a; scene.background = fondo; renderer.setClearAlpha(ca); }
    this.U.uEspejoK.value = 1; return true;
  }
  /** Lo que hay por debajo del suelo —la losa, el terreno— no sale: el plano de cerca de esta cámara es el propio suelo (Lengyel, «Oblique view frustum») */
  recorta(V, y0) {
    const P = _p.plano, e = V.projectionMatrix.elements; P.normal.set(0, 1, 0); P.constant = -(y0 + 0.004); P.applyMatrix4(V.matrixWorldInverse); const n = P.normal, d = P.constant;
    const k = 2 / (n.x * (Math.sign(n.x) + e[8]) / e[0] + n.y * (Math.sign(n.y) + e[9]) / e[5] - n.z + d * (1 + e[10]) / e[14]);
    e[2] = n.x * k; e[6] = n.y * k; e[10] = n.z * k + 1; e[14] = d * k;
  }
  dispose() { this.rt.dispose(); }
}
