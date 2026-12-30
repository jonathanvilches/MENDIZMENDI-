// LA LUZ QUE DA EL CIELO (29 dic 2026; el autor, con su lista de imagen: «Cielo HDRI»). El cielo del juego era un dibujo: se
// veía, pero no alumbraba. La luz de relleno salía de dos colores fijos, uno de arriba y otro de abajo, así que una pared que
// miraba al poniente y otra que miraba al monte tenían la misma, y nada reflejaba lo que tenía delante. Aquí se le hace al cielo
// de esa hora —el del propio juego, sky.js, con sus nubes y su horizonte— una foto redonda con todo su margen de luz, y con ella
// se alumbra la cancha: cada pared coge el color del trozo de cielo que ve, y lo pulido lo refleja. Es lo que se hace con las
// fotos de cielo HDRI, pero con el nuestro: va con la hora y con el tiempo, y no es de nadie más.
//  · En el ordenador, la foto entera (luz y reflejos). A cubierto no: allí alumbran los focos y las paredes van con el color de sus fotos.
//  · En el móvil, solo su luz, resumida en nueve números: no gasta memoria ni textura.
// La cantidad de luz es la misma de siempre: lo que da el cielo se le quita al relleno de dos colores (PARTE).
import * as THREE from 'three';

const PARTE = 0.5;   // (cuánto del relleno pasa a darlo el cielo)
const LADO = 64;     // (la foto, de 64 puntos por cara: la luz es suave y no hace falta más)
const DIRS = (() => { const L = [], N = 220; for (let i = 0; i < N; i++) { const y = 1 - (i + 0.5) / N * 2, r = Math.sqrt(1 - y * y), a = i * 2.399963; L.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); } return L; })();
const _a = new THREE.Color(), _b = new THREE.Color(), _s = new THREE.Color(), _t = new THREE.Color(), BASE = new Array(9).fill(0);
const luz = (c) => c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** El color del cielo hacia d, con la misma cuenta que lo pinta (sky.js), sin el dibujo de cada nube: su media */
function cielo(sky, d, out) {
  const U = sky.uniforms, noche = U.uNight.value, tor = U.uStorm.value;
  if (d.y < 0) return out.copy(sky.hemi.groundColor).lerp(U.uHor.value, 0.25 * (1 - Math.min(1, -d.y * 4)));
  out.copy(U.uHor.value).lerp(U.uZen.value, Math.pow(d.y, 0.55));
  const sd = Math.max(0, d.dot(U.uSunDir.value)), s = (Math.pow(sd, 8) * 0.25 + Math.pow(sd, 90) * 0.6) * (1 - noche * 0.7);
  out.r += U.uSunCol.value.r * s; out.g += U.uSunCol.value.g * s; out.b += U.uSunCol.value.b * s;
  const nube = Math.min(1, U.uCloud.value * 0.8) * suave(0, 0.18, d.y), claro = (0.86 * (1 - 0.65 * noche)) * (1 - tor) + 0.13 * tor;
  return out.lerp(_b.setRGB(claro, claro, claro), nube);
}

export class CieloLuz {
  constructor(renderer, scene, quality) {
    this.r = renderer; this.scene = scene; this.foto = quality !== 'low' && renderer.capabilities.isWebGL2; this.clave = ''; this.k = 0; this.rt = null; this.sala = false;
    if (!this.foto) { this.sonda = new THREE.LightProbe(); this.sonda.intensity = 0; scene.add(this.sonda); return; }
    // (el escenario de la foto: la cúpula del juego, con sus mismos números, y el suelo, que devuelve su luz)
    this.pm = new THREE.PMREMGenerator(renderer); this.esc = new THREE.Scene();
    this.suelo = new THREE.Mesh(new THREE.CircleGeometry(2300, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, toneMapped: false })); this.suelo.rotation.x = -Math.PI / 2; this.suelo.position.y = -20; this.esc.add(this.suelo);
    // (y un velo por delante de todo, que le pone el tono de la luz de esa comarca: tono())
    this.velo = new THREE.Mesh(new THREE.SphereGeometry(8, 16, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, blending: THREE.MultiplyBlending, premultipliedAlpha: true, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); this.velo.renderOrder = 10; this.esc.add(this.velo);
  }
  /** La cúpula del cielo de este pueblo */
  pon(sky) { this.sky = sky; if (this.foto) { const c = new THREE.Mesh(sky.dome.geometry, sky.mat); c.frustumCulled = false; this.esc.add(c); } }
  /** Hace la foto si el cielo ha cambiado lo bastante (cada cuarto de hora de juego, o si entra una tormenta).
   *  sala: a cubierto, donde no alumbra el cielo sino los focos; quieto: si ahora no se puede gastar ni un instante */
  mira(sala = false, quieto = false) {
    const s = this.sky; if (!s) return;
    const c = sala ? 'sala' : `${Math.round(s.time * 4)}|${Math.round(s.uniforms.uStorm.value * 4)}|${Math.round((s.floodCur || 0) * 4)}|${Math.round((s.nocheK || 0) * 4)}`;
    if (c === this.clave || (quieto && this.clave)) return; this.clave = c; this.sala = sala;
    if (sala) { if (this.foto) this.scene.environment = null; else this.sonda.intensity = 0; return; }
    // (cuánta luz da ese cielo, de media, a lo que mira arriba y a los lados: con eso se ajusta para que no cambie la de la cancha)
    const sh = this.sonda?.sh; sh?.zero(); let sube = 0, lados = 0, pu = 0, pl = 0; _s.setRGB(0, 0, 0);
    for (const d of DIRS) { cielo(s, d, _a); const l = luz(_a), u = Math.max(0, d.y); _s.add(_b.copy(_a).multiplyScalar(u)); const h = Math.abs(d.x) * 0.5 + Math.abs(d.z) * 0.5; sube += l * u; pu += u; lados += l * h; pl += h;
      if (sh) { THREE.SphericalHarmonics3.getBasisAt(d, BASE); for (let j = 0; j < 9; j++) { const q = sh.coefficients[j], w = BASE[j] * 4 * Math.PI / DIRS.length; q.x += _a.r * w; q.y += _a.g * w; q.z += _a.b * w; } } }
    // (el cielo pone la luz de cada lado, no el color de la cancha: los suelos y las paredes van con el de sus fotos, afinados con la luz de su comarca, y con el azul del cielo salían rosados)
    const t = _t.setRGB(s.hemi.color.r / Math.max(1e-3, _s.r), s.hemi.color.g / Math.max(1e-3, _s.g), s.hemi.color.b / Math.max(1e-3, _s.b)); t.multiplyScalar(luz(_s) / Math.max(1e-3, luz(s.hemi.color)));
    if (sh) for (const q of sh.coefficients) { q.x *= t.r; q.y *= t.g; q.z *= t.b; }
    this.media = Math.max(0.02, (sube / pu + lados / pl) / 2);
    if (!this.foto) return;
    const M = Math.max(t.r, t.g, t.b); this.media /= M; this.velo.material.color.copy(t).multiplyScalar(1 / M);
    this.suelo.material.color.copy(s.hemi.groundColor);
    const antes = this.rt; this.rt = this.pm.fromScene(this.esc, 0, 1, 5000, { size: LADO }); this.scene.environment = this.rt.texture; antes?.dispose();
  }
  /** En cada imagen, después de los focos (sky.applyFlood): reparte la luz de relleno entre los dos colores y el cielo */
  reparte() {
    const s = this.sky; if (!s || !this.clave || this.sala) return;
    const h = s.hemi, L = (luz(h.color) + (luz(h.color) + luz(h.groundColor)) / 2) / 2 * h.intensity / Math.PI, k = PARTE * L / this.media;
    h.intensity *= 1 - PARTE; if (this.foto) this.scene.environmentIntensity = k; else this.sonda.intensity = k;
  }
  dispose() { this.rt?.dispose(); this.pm?.dispose(); for (const o of [this.suelo, this.velo]) { o?.geometry.dispose(); o?.material.dispose(); } if (this.foto) this.scene.environment = null; this.sonda?.removeFromParent(); this.sky = this.rt = null; }
}
