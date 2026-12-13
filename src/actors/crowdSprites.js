// Público de las gradas (El Sadar, la plaza de toros, balcones): miles de espectadores no caben como personajes 3D
// animados, así que se dibujan una vez los personajes nuevos (los de Meshy, versión ligera: con la camiseta de Osasuna,
// de blanco y rojo de San Fermín, el pastor…), quietos y celebrando, de frente y de espaldas, en una lámina; cada
// espectador es un plano que muestra uno de ellos (de espaldas cuando la cámara lo ve por detrás). Todo el público es
// una sola llamada de dibujo.
import * as THREE from 'three';
import { GlbChar, loadMeshy, MESHY_GAIT } from './glbChar.js';
import { offscreen, offscreenCanvas } from '../util/offscreen.js';
import { QUALITY } from '../util/quality.js';

const CW = 96, CH = 144;   // proporción de cada dibujo en la lámina
// (y su tamaño de verdad según la calidad: en la media y la alta, más grande; a 96 × 144 el público de cerca se veía borroso)
const TAM = { low: [96, 144], mid: [120, 180], high: [144, 216] };
// conjuntos de público: qué personaje es cada figura
const SETS = {
  futbol: ['osasuna', 'osasuna', 'sanfermin', 'osasuna', 'pastor', 'osasuna', 'pelotari', 'osasuna_fuera'],
  // (en el frontón, vecinos: de fiesta, del pueblo y de calle; sin pelotaris en la grada, que se confundían con los que juegan)
  pelota: ['sanfermin', 'pastor', 'osasuna', 'sanfermin', 'osasuna_fuera', 'pastor', 'sanfermin', 'osasuna'],
  toros: ['sanfermin', 'sanfermin', 'pastor', 'sanfermin', 'sanfermin', 'pastor', 'sanfermin', 'pelotari'],
  // (la afición de los partidos de pelota: chicos y chicas con el polo de su bando, colorado o azul, y pantalón oscuro,
  // para no confundirse con los pelotaris, que van de blanco. La azul es la misma figura con el polo pasado a azul:
  // crowd3d.js, camisetaAzul. Las chicas, el chico del polo con la cabeza y la coleta de chicas.js)
  // (desde el rediseño de noviembre de 2026, el chico y la chica propios de la afición, con la camiseta colorada; la
  // azul, la misma figura con la camiseta pasada a azul)
  // (y, desde el 18 de noviembre de 2026, cuatro vecinos más con su ropa de calle, del estilo de los pelotaris de siempre:
  // el de la txapela, la del pañuelo, el abuelo y la abuela. tools/pelotaris10.mjs)
  // (18 de noviembre de 2026, el autor: «elimina los antiguos espectadores y jueces. Hay que unificar todos los
  // personajes»: la afición es solo la del estilo de los pelotaris de siempre —el de la txapela, la del pañuelo, el
  // abuelo y la abuela—, con su ropa de calle. tools/pelotaris10.mjs)
  // (y cinco más el mismo día, para que la grada no sea toda txapelas: el chico de la sudadera, la chica de la coleta,
  // el de las gafas, la rubia y un niño)
  aficion: [{ meshy: 'aficion_hombre' }, { meshy: 'aficion_mujer' }, { meshy: 'aficion_abuelo' }, { meshy: 'aficion_abuela' },
    { meshy: 'aficion_joven' }, { meshy: 'aficion_chica' }, { meshy: 'aficion_gafas' }, { meshy: 'aficion_rubia' }, { meshy: 'aficion_nino' }],
  // EL PÚBLICO DE HERRI PILOTA (13 dic 2026; el autor: «Los cuerpos de los pelotaris solo los tienen los pelotaris, nadie más» y «Sí, adelante
  // con el público nuevo»): ocho vecinos diseñados enteros en Meshy, cada uno con su cuerpo, su ropa de calle y su altura de verdad
  // (investigacion/gente-fronton/LEEME.md, «Los diez tipos de cuerpo»; las mujeres, con cuerpo de mujer): una niña y un niño, una chica y un
  // chico de quince años, una mujer y un hombre de unos cincuenta, una abuela y un abuelo. Sentarse, levantarse, celebrar y aplaudir los
  // calcula crowdAnim.js sobre su esqueleto, como con los de antes; el andar, el suyo de Meshy
  // (joven: los que van en las cuadrillas con la camiseta de los pelotaris —peso, cuánto salen en ellas—; calle: cuánto salen entre
  // la gente suelta, con su ropa de siempre: más mayores que jóvenes, que los jóvenes van casi todos con su cuadrilla)
  aficionPilota: [['nina', 0.7, 0.6], ['nino', 0.7, 0.6], ['chica15', 2, 0.7], ['chico15', 2, 0.7], ['mujer50', 0, 1.3], ['hombre50', 0, 1.3], ['abuela', 0, 1.1], ['abuelo', 0, 1.3]]
    .map(([k, joven, calle]) => ({ meshy: 'publico_' + k, joven, calle })),
};
const cache = new Map();
// sentado en la grada: los muslos hacia delante y las espinillas hacia abajo, con la cadera bajada lo que mide el muslo
// (los ejes son los del personaje: se pasan al espacio de cada hueso con la pose del momento)
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _ax = new THREE.Vector3(), _X = new THREE.Vector3(1, 0, 0);
function bend(root, bone, angle) {
  _qa.identity(); for (let b = bone; b && b !== root; b = b.parent) _qa.premultiply(b.quaternion);
  bone.quaternion.multiply(_qb.setFromAxisAngle(_ax.copy(_X).applyQuaternion(_qa.invert()), angle));
}
export function sitPose(root, { brazosArriba = false } = {}) {
  // huesos KayKit (upperleg.l…) o de Mixamo (los personajes nuevos: LeftUpLeg…)
  const B = {}; root.traverse(o => { if (o.isBone) B[o.name.replace(/[.:]/g, '').replace(/^mixamorig/, '')] = o; });
  const S = { l: 'Left', r: 'Right' }, up = (s) => B['upperleg' + s] || B[S[s] + 'UpLeg'], lo = (s) => B['lowerleg' + s] || B[S[s] + 'Leg'], arm = (s) => B['upperarm' + s] || B[S[s] + 'Arm'];
  root.updateMatrixWorld(true);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), thigh = up('l') && lo('l') ? up('l').getWorldPosition(a).distanceTo(lo('l').getWorldPosition(b)) : 0.2;
  for (const sd of ['l', 'r']) {
    if (up(sd)) bend(root, up(sd), -Math.PI / 2 + (sd === 'l' ? 0.06 : -0.04));
    if (lo(sd)) bend(root, lo(sd), Math.PI / 2 - 0.08);
  }
  // la cadera baja lo que mide el muslo (en el mundo, y se pasa al espacio de su padre)
  const hips = B.hips || B.Hips;
  if (hips) { hips.getWorldPosition(a); a.y -= thigh * 0.95; hips.position.copy(hips.parent.worldToLocal(a)); }
  // brazos sobre las piernas; o, celebrando el tanto sin levantarse, en alto (algo abiertos y los codos doblados)
  const fore = (s) => B['lowerarm' + s] || B[S[s] + 'ForeArm'];
  for (const sd of ['l', 'r']) if (arm(sd)) {
    if (!brazosArriba) { bend(root, arm(sd), -0.35); continue; }
    bend(root, arm(sd), -2.55); if (fore(sd)) bend(root, fore(sd), -0.45);
  }
  root.updateMatrixWorld(true);
}
export const FIGS = 8;
// LAS CUADRILLAS (13 dic 2026; el autor: «en los partidos de pelota suele haber aficionados, grupos de gente, chicos y chicas con
// camisetas azules y grupos de chicas y chicos con camisetas rojas, apoyando a sus respectivos pelotaris, distribuidos en diferentes
// partes del frontón» y «quiero que simplemente haya grupos de jóvenes… con camisetas rojas y camisetas azules. La gente mayor… con
// prendas normales»). La grada, en trozos (de 3,6 m de ancho y tres filas en Herri Pilota); cada trozo, una cuadrilla colorada, una azul o gente suelta,
// el mismo para el público animado (crowdAnim.js) y para los retratos del resto de la grada (crowd3d.js), que así siguen la misma
// cuadrilla de una parte a otra. Cada partido, otras (nuevasCuadrillas)
let semillaC = Math.random();
export const nuevasCuadrillas = () => { semillaC = Math.random(); };
export const CAMI_COL = [null, '#d0302c', '#0087ea'];   // (la camiseta de juego de los pelotaris: tools/pelotari-camiseta.mjs)
const hashC = (a, b, c) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + semillaC * 1000) * 43758.5453; return x - Math.floor(x); };
/** De qué cuadrilla es el sitio [x, y, z]: 0 ninguna, 1 colorada, 2 azul (parte: cuántos trozos son de cuadrilla). */
// (ancho: el lado del trozo en metros; alto: cuántos metros de grada sube —unas tres filas—. Las de Herri Pilota, grupos grandes de
// quince o veinte, que se vean de lejos: trozos de 3,6 m y tres filas)
export const cuadrillaDe = (s, parte = 0.34, ancho = 2.4, alto = 0.95) => { const r = hashC(Math.floor(s[0] / ancho), Math.floor(s[2] / ancho), Math.floor(s[1] / alto)); return r < parte / 2 ? 1 : r < parte ? 2 : 0; };
export const CUADRILLA_PILOTA = [0.36, 3.6, 1.4];
/** Los jóvenes de un conjunto (los que llevan la camiseta en las cuadrillas), por su número. */
export const jovenes = (set) => (SETS[set] || []).map((f, i) => (typeof f === 'object' && f.joven ? i : -1)).filter(i => i >= 0);
const sorteo = (L, peso) => { let t = 0; for (const i of L) t += peso(i); let r = Math.random() * t; for (const i of L) { r -= peso(i); if (r <= 0) return i; } return L[L.length - 1]; };
/** Quién se sienta: con camiseta (eq 1 o 2), uno de los jóvenes; si no, cualquiera, más los mayores (en los conjuntos sin jóvenes, al azar). */
export function eligeFigura(set, eq = 0) {
  const L = SETS[set] || SETS.futbol, J = jovenes(set);
  if (!J.length) return Math.floor(Math.random() * L.length);
  return eq ? sorteo(J, i => L[i].joven) : sorteo(L.map((_, i) => i), i => L[i].calle ?? 1);
}
/** El número de la figura en los retratos (crowd3d.js, bakeSet): tras las del conjunto, cada joven con la colorada y con la azul. */
export const indiceCamiseta = (set, f, eq) => { const J = jovenes(set), k = J.indexOf(f); return eq && k >= 0 ? nFigs(set) + k * 2 + eq - 1 : f; };
// (la camiseta de juego en la tarjeta gráfica, la misma para el público animado y para sus retratos: la base del color de su bando,
// el camuflaje del mismo color más oscuro del pecho a la raya, la raya dorada a la altura de las axilas y las mangas lisas; la tela,
// con las arrugas y las sombras de la prenda de debajo. vRest: el punto en la malla de reposo; uRopa*: de tools/ropa-publico.mjs)
export const CAMI_GLSL = `varying vec3 vRest; uniform float uRopaRef, uRopaY0, uRopaH, uRopaRaya, uRopaX;
float afHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float afRuido(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(afHash(i), afHash(i + vec2(1.0, 0.0)), f.x), mix(afHash(i + vec2(0.0, 1.0)), afHash(i + vec2(1.0, 1.0)), f.x), f.y); }
vec3 camisetaAf(vec3 eq, float sombra) {
  float m = 1.6 / uRopaH, yN = (vRest.y - uRopaY0) / uRopaH;   // (en metros, para una persona de 1,6 m)
  vec2 p = vec2(vRest.x, vRest.y) * m; float atras = step(vRest.z, 0.0);
  vec2 q = p * vec2(14.0, 62.0) + vec2(0.0, 7.31 * atras);
  float camo = 0.6 * afRuido(q) + 0.28 * afRuido(q * 2.1 + 7.1) + 0.12 * afRuido(q * 4.3 + 3.7);
  float tronco = 1.0 - smoothstep(0.85, 0.95, abs(vRest.x) / uRopaX);
  float d = (yN - uRopaRaya) * 1.6, fw = max(fwidth(d), 1e-5);
  float raya = (1.0 - smoothstep(0.0075 - 0.7 * fw, 0.0075 + 0.7 * fw, abs(d))) * tronco;
  float sobre = smoothstep(0.0095, 0.0125, d) * tronco;
  bool rojo = eq.r > eq.b;
  vec3 pts = eq * (rojo ? vec3(0.706, 0.54, 0.6) : vec3(1.0, 0.315, 0.57));
  vec3 c = mix(eq, pts, smoothstep(0.43, 0.51, camo) * 0.29 * sobre);
  c = mix(c, vec3(0.565, 0.223, 0.0368), raya);
  return c * clamp(sombra / uRopaRef, 0.55, 1.35) * 0.9;
}`;
export const camiUniforms = (ropa) => ({ uRopaRef: { value: ropa.ref }, uRopaY0: { value: ropa.y0 }, uRopaH: { value: ropa.h }, uRopaRaya: { value: ropa.raya }, uRopaX: { value: ropa.x } });
/** Cuántas figuras distintas tiene un conjunto de público. */
export const nFigs = (set) => (SETS[set] || SETS.futbol).length;
/** Personaje (Meshy) de la figura i de un conjunto de público: { meshy, chica?, camiseta? }. */
export const figure = (set, i) => { const outs = SETS[set] || SETS.futbol, o = outs[i % outs.length]; return typeof o === 'string' ? { meshy: o } : o; };

/** Lámina de público: { tex, cols, rows } con N personajes quietos (fila de arriba) y celebrando (abajo). */
function crowdAtlas(set = 'futbol', sit = false) {
  const [cw, ch] = TAM[QUALITY] || TAM.high, key = set + (sit ? ':sit' : '') + ':' + cw;
  if (cache.has(key)) return cache.get(key);
  const p = (async () => {
    const N = nFigs(set), cols = N, rows = 4;   // de frente (quieto, celebrando) y de espaldas (quieto, celebrando)
    const atlas = document.createElement('canvas'); atlas.width = cw * cols; atlas.height = ch * rows;
    const g = atlas.getContext('2d');
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#fff6e8', '#5a5060', 2.2));
    const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.position.set(1.5, 3, 4); scene.add(sun);
    const cam = new THREE.PerspectiveCamera(24, cw / ch, 0.1, 30); cam.position.set(0, 0.95, 5.2); cam.lookAt(0, 0.78, 0);
    for (let i = 0; i < N; i++) {
      const gl = await loadMeshy(figure(set, i).meshy, true);
      for (let r = 0; r < rows; r++) {
        const c = new GlbChar(gl, MESHY_GAIT), cheer = r % 2 === 1;
        c.root.scale.setScalar(gl.userData.fit || 1);
        // filas 0 y 2: quieto (sentado en la grada) mirando al campo; filas 1 y 3: celebrando (brazos arriba); las dos
        // de abajo, de espaldas (las que se ven desde detrás de la grada)
        if (cheer) c.playOnce?.('Celebrate', 1); c.update(cheer ? 0.45 : 0.3);
        if (!cheer && sit) sitPose(c.root);
        c.root.rotation.y = (i % 3 - 1) * 0.12 + (r >= 2 ? Math.PI : 0);
        scene.add(c.root);
        const R = offscreen(cw, ch, THREE.NeutralToneMapping); R.setClearColor(0x000000, 0); R.clear(); R.render(scene, cam);
        g.drawImage(offscreenCanvas(), i * cw, r * ch);
        scene.remove(c.root); c.dispose();
      }
    }
    const tex = new THREE.CanvasTexture(atlas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return { tex, cols, rows, n: N };
  })();
  cache.set(key, p); return p;
}

/**
 * Malla de público: un plano por espectador, orientado hacia `ry`. spots = [[x, y, z, ry], …] (y = pies).
 * Devuelve el InstancedMesh (vacío hasta que la lámina esté lista) con .cheer(on) para que celebren y
 * .tick(t, ánimo, zFoco) para que salten y saluden con la mano (más cuanto más cerca de zFoco, p. ej. los toros).
 */
export function crowdMesh(spots, set = 'futbol', height = 1.45, figs = null, sit = false, { lamina = true } = {}) {
  const geo = new THREE.PlaneGeometry(height * CW / CH, height); geo.translate(0, height / 2, 0);
  const cell = new Float32Array(spots.length * 2);
  const mat = new THREE.MeshBasicMaterial({ transparent: false, alphaTest: 0.5, side: THREE.DoubleSide });
  const anim = new Float32Array(spots.length * 3);   // salto (alto), fase y si saluda (agitando la mano)
  const tint = new Float32Array(spots.length * 3);
  for (let i = 0; i < spots.length; i++) { const k = 0.78 + Math.random() * 0.27, w = (Math.random() - 0.5) * 0.08; tint[i * 3] = k * (1 + w); tint[i * 3 + 1] = k; tint[i * 3 + 2] = k * (1 - w); }
  const U = { uCols: { value: 1 }, uRows: { value: 2 }, uCheer: { value: 0 }, uTime: { value: 0 }, uExcite: { value: 0 }, uFocus: { value: 0 }, uWave: { value: -99 } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    // el ánimo crece cerca del foco; quien salta sube y baja, quien saluda alterna los brazos arriba y abajo
    // por detrás (la lámina vista desde atrás) se dibuja la misma figura de espaldas, dos filas más abajo
    // (cada espectador con su tono: unos más a la sombra o con ropa más oscura, otros más claros; antes eran copias)
    sh.fragmentShader = 'uniform float uRows;\nvarying vec3 vTint;\n' + sh.fragmentShader.replace('#include <map_fragment>',
      '#ifdef USE_MAP\n  vec2 cuv = vMapUv; if (!gl_FrontFacing) cuv.y -= 2.0 / uRows;\n  diffuseColor *= texture2D(map, cuv);\n#endif\n  diffuseColor.rgb *= vTint;');
    sh.vertexShader = 'attribute vec2 aCell;\nattribute vec3 aAnim;\nattribute vec3 aTint;\nvarying vec3 vTint;\nuniform float uCols, uRows, uCheer, uTime, uExcite, uFocus, uWave;\n' + sh.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\n  vTint = aTint;\n  float ex = uExcite * (0.35 + 0.65 * exp(-abs(instanceMatrix[3].z - uFocus) / 14.0));\n  float wv = aAnim.z * step(0.15, ex) * step(0.0, sin(uTime * 7.0 + aAnim.y));\n  float ola = uWave > -50.0 ? exp(-pow(mod(atan(instanceMatrix[3].z, instanceMatrix[3].x) - uWave + 9.42478, 6.28318) - 3.14159, 2.0) / 0.05) : 0.0;\n  wv = max(wv, step(0.3, ola));\n#ifdef USE_MAP\n  float row = max(mod(aCell.y + uCheer, 2.0), wv);\n  vMapUv = vec2((uv.x + aCell.x) / uCols, (uv.y + (uRows - 1.0 - row)) / uRows);\n#endif')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.y += aAnim.x * ex * abs(sin(uTime * 5.5 + aAnim.y)) + ola * 0.5;');
  };
  mat.customProgramCacheKey = () => 'crowdSprite';
  const im = new THREE.InstancedMesh(geo, mat, spots.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  spots.forEach(([x, y, z, ry], i) => {
    const k = 0.9 + Math.random() * 0.2;
    im.setMatrixAt(i, m.compose(v.set(x, y, z), q.setFromEuler(e.set(0, ry + (Math.random() - 0.5) * 0.3, 0)), s.set(k, k, k)));
    cell[i * 2] = Math.floor(Math.random() * 12); cell[i * 2 + 1] = Math.random() < 0.15 ? 1 : 0;   // algunos ya celebran
    const r = Math.random(); anim[i * 3] = r < 0.3 ? 0.18 + Math.random() * 0.14 : 0; anim[i * 3 + 1] = Math.random() * 6.3; anim[i * 3 + 2] = r > 0.55 ? 1 : 0;
  });
  geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(cell, 2));
  geo.setAttribute('aAnim', new THREE.InstancedBufferAttribute(anim, 3));
  geo.setAttribute('aTint', new THREE.InstancedBufferAttribute(tint, 3));
  im.visible = false; im.frustumCulled = false;
  // (sin lámina, lamina false: el público que va todo en 3D, crowd3d all3d, solo usa sus datos; dibujar la lámina eran 16
  // retratos y sus texturas subidas a la tarjeta al empezar el partido, sin enseñarse nunca)
  if (lamina) crowdAtlas(set, sit).then(A => { mat.map = A.tex; U.uCols.value = A.cols; U.uRows.value = A.rows; mat.needsUpdate = true; im.visible = true; for (let i = 0; i < spots.length; i++) cell[i * 2] = figs ? figs[i] % A.n : Math.floor(Math.random() * A.n); geo.attributes.aCell.needsUpdate = true; })
    .catch(err => console.warn('público', err));
  im.cheer = (on) => { U.uCheer.value = on ? 1 : 0; };
  im.tick = (t, excite = 1, focus = 0, wave = -99) => { U.uTime.value = t; U.uExcite.value = excite; U.uFocus.value = focus; U.uWave.value = wave; };
  return im;
}
