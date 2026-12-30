// EL MONTE de detrás de un frontón: la ladera que se ve por encima de las casas. Antes era una lámina de cinco filas con un dibujo de 1.024 puntos dado de sí
// en kilómetro y medio de monte: las copas salían como óvalos tumbados y los setos como rayas, y las crestas eran picos rectos (30 dic 2026, de la lista de
// imagen del autor: «añadir más texturas y realismo a los frontones y a lo que lo rodea»). Ahora la ladera tiene lomas y vaguadas, y lo que lleva encima va
// en metros de verdad: las copas del bosque, una a una y con su hojarasca (lisas parecían cantos rodados); los prados, cada uno de su verde, con sus setos; y la peña de arriba. Una textura pequeña que se
// repite, girada y a otro tamaño para que no se note, y una sola para todos los montes de todos los frontones. Lo de lejos se aclara y tira a azul.
//   p: { desde, hasta } en grados alrededor de la cancha (0, detrás del frontis) · dist, alto, fondo · tipo: bosque | prado | roca | seco | lejos ·
//      color y color2, el de abajo y el de arriba; bosque, el de los árboles · niebla: la nube posada en la cumbre (cuánto baja) · suave: una loma sin picos
import { ruido as ruido2, textura } from './relieve.js';

const azar = (seed) => { let s = (Math.abs(Math.round(seed)) * 7919 + 13) % 233280; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
const onda = (seed) => { const r = azar(seed), v = Array.from({ length: 64 }, () => r()); return (t) => { const x = ((t % 1) + 1) % 1 * 63, i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return v[i] * (1 - s) + v[i + 1] * s; }; };
const COL = { bosque: ['#3f6a3a', '#2f5a30'], prado: ['#7aa84a', '#5f9440'], roca: ['#5a7a48', '#8a8c84'], seco: ['#9a9a62', '#8a8452'], lejos: ['#8fa6b8', '#7f98ae'] };
const BOSQUE = 96, PRADOS = 560;   // (los metros que cubre la textura: con las copas y con los prados)

let TEJIDO = null;
/** La textura de todos los montes: en rojo, las copas de los árboles vistas desde fuera, con su lado al sol y su sombra; en verde, un grano suave; en azul,
 *  el tono de cada prado; y en alfa, lo cerca que está el seto que lo cierra */
function tejido(T) {
  if (TEJIDO) return TEJIDO;
  const N = 512, r = azar(77), px = new Uint8Array(N * N * 4), copa = new Float32Array(N * N).fill(0.16), grano = ruido2(N, N, 9, 4, 23), hoja = ruido2(N, N, 74, 2, 61);
  // (las copas: en una rejilla movida, de las de atrás a las de delante, que unas tapen a otras)
  const L = 22, paso = N / L; for (let j = L - 1; j >= 0; j--) for (let i = 0; i < L; i++) { const cx = (i + 0.5 + (r() - 0.5) * 0.9) * paso, cy = (j + 0.5 + (r() - 0.5) * 0.9) * paso, R = paso * (0.5 + r() * 0.34), k = 0.78 + r() * 0.34;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) { const u = (x - cx) / R, v = (y - cy) / R, d = u * u + v * v, an = Math.atan2(v, u), n = ((y + N) % N) * N + (x + N) % N, b = 1 + 0.14 * Math.sin(an * 5 + i * 3 + j) + 0.10 * Math.sin(an * 11 + i * 5 + j * 2) + 0.7 * (hoja[n] - 0.5); if (d > b * 0.94) continue;
      copa[n] = k * Math.max(0.2, 0.62 + 0.30 * (v * 0.8 - u * 0.35) - 0.24 * d * d + 0.95 * (hoja[n] - 0.5)); } }
  // (los prados: cada punto es del centro que le queda más cerca, y el seto va donde dos centros quedan igual de lejos)
  const G = 6, cel = Array.from({ length: G * G }, () => [r(), r(), r()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const gx = x / N * G, gy = y / N * G, ix = Math.floor(gx), iy = Math.floor(gy); let d1 = 9, d2 = 9, t = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = cel[((iy + b + G) % G) * G + (ix + a + G) % G], d = Math.hypot(ix + a + 0.15 + q[0] * 0.7 - gx, iy + b + 0.15 + q[1] * 0.7 - gy); if (d < d1) { d2 = d1; d1 = d; t = q[2]; } else if (d < d2) d2 = d; }
    const n = y * N + x; px[n * 4] = Math.min(255, copa[n] * 255); px[n * 4 + 1] = grano[n] * 255; px[n * 4 + 2] = 40 + t * 175; px[n * 4 + 3] = Math.max(0, 1 - (d2 - d1) * 3.2) * 255; }
  return (TEJIDO = textura(T, px, N, N));
}

const FRAG = `#include <color_fragment>
{ vec4 cerca = texture2D(uTejido, vMonte.xy * ${(1 / BOSQUE).toFixed(6)}), otra = texture2D(uTejido, mat2(0.8, 0.6, -0.6, 0.8) * vMonte.xy * ${(1 / (BOSQUE * 2.7)).toFixed(6)});
  vec4 campo = texture2D(uTejido, (vMonte.xy + (otra.gr - 0.5) * 16.0) * ${(1 / PRADOS).toFixed(6)});
  float arbol = smoothstep(0.44, 0.56, max(vCubre.x + (otra.g - 0.5) * 0.7, campo.a * uSetos * (0.45 + 1.1 * otra.g) * (1.0 - vMonte.z * vMonte.z) + (cerca.g - 0.5) * 0.4)), pena = smoothstep(0.34, 0.74, vCubre.y + (otra.g - 0.5) * 0.8 + (cerca.g - 0.5) * 0.2);
  vec3 q = mix(uBajo, uAlto, vMonte.z) * (0.80 + 0.40 * campo.b) * (0.86 + 0.28 * cerca.g);
  q = mix(q, uArbol * mix(vec3(1.06, 1.0, 0.94), vec3(0.86, 1.10, 0.84), smoothstep(0.25, 0.75, otra.b)) * (0.34 + 1.18 * cerca.r) * (0.80 + 0.40 * otra.g), arbol); q = mix(q, uPena * (0.55 + 0.9 * cerca.g) * (0.75 + 0.5 * otra.g), pena);
  diffuseColor.rgb *= mix(mix(q, vec3(0.44, 0.52, 0.60), vCubre.z), vec3(0.76, 0.79, 0.81), vNube); }`;

export function monte(T, M, g, p, seed) {
  const r0 = onda(seed + 1), r1 = onda(seed + 2), r2 = onda(seed + 3), R = p.dist || 240, alto = p.alto || 60, aA = (p.desde ?? -60) * Math.PI / 180, aB = (p.hasta ?? 60) * Math.PI / 180, fondo = p.fondo || alto * 2.2, tipo = COL[p.tipo] ? p.tipo : 'bosque', entero = aB - aA >= Math.PI * 1.99;
  // (el que no da la vuelta entera se alarga un poco por los dos lados: ahí baja hasta el suelo, montado con el siguiente, que entre los dos no quede un corte por el que se ve el cielo)
  const mas = entero || p.suave ? 0 : 0.16, a0 = aA - mas, a1 = aB + mas;
  const largo = (a1 - a0) * (R + fondo / 2), N = Math.max(40, Math.min(150, Math.round(largo / 11))), FIL = tipo === 'lejos' ? 5 : 9, lisa = p.suave ? 0.35 : 1;
  // (la cresta: la de siempre de cada frontón; dando la vuelta entera, el final casa con el principio)
  const cresta = (t) => alto * (0.5 + 0.5 * r0(t * (p.suave ? 0.16 : 0.37) + 0.1) + (p.suave ? 0.06 : 0.22) * (r1(t * 1.7) - 0.5));
  const perfil = (t) => { const borde = entero ? 1 : Math.min(1, Math.min(t, 1 - t) * (p.caida ?? 5)), s = entero ? Math.max(0, (t - 0.9) / 0.1) : 0, c = s * s * (3 - 2 * s); return (cresta(t) * (1 - c) + cresta(0) * c) * (entero ? 1 : borde * (2 - borde)); };
  const pos = [], uv = [], cub = [], nub = [], idx = [], lomas = largo / 63 / 95, bruma = (rr) => Math.max(0, Math.min(0.26, (rr - 110) / 1500));
  const top = p.niebla === true ? 0.75 : p.niebla, nube = (k) => { if (!top) return 0; const t = (1 - k) / top; return t >= 1 ? 0 : t < 0.6 ? 1 - 0.25 * t / 0.6 : 0.75 * (1 - (t - 0.6) / 0.4); };
  for (let i = 0; i <= N; i++) { const t = i / N, a = a0 + (a1 - a0) * t, sx = Math.sin(a), sz = -Math.cos(a), h = perfil(t), te = entero && i === N ? 0 : t;
    for (let j = 0; j <= FIL; j++) { const k = j / FIL, rr = R + fondo * k, panza = Math.sin(Math.PI * k);
      // (las lomas y las vaguadas que bajan de la cresta, cada una un poco torcida, y el quebrado de la cresta misma)
      const y = h * (Math.pow(k, 0.75) + lisa * (0.20 * (r1(te * lomas + k * 0.012) - 0.5) * panza + 0.10 * (r2(te * lomas * 2.3 + k * 0.02 + 0.3) - 0.5) * (0.4 + 0.6 * k) * Math.min(1, k * 4)));
      pos.push(sx * rr, (p.base ?? -1.5) + y, 15 + sz * rr); uv.push(largo * t, y * 1.35 + fondo * k * 0.3, k);   // (el dibujo sube con la altura, no con el fondo: la ladera se mira de frente y así las copas salen redondas también en la cresta, que va casi llana)
      const masa = tipo === 'bosque' ? 1 : 0.16 + 0.62 * r0(t * 0.31 + k * 0.05 + 0.5) + 0.12 * k;
      cub.push(tipo === 'bosque' ? 1.2 : masa, tipo === 'roca' ? 0.05 + 0.62 * Math.max(0, k - 0.35) / 0.65 : 0, Math.min(0.5, bruma(rr) + 0.16 * Math.max(0, 1 - k * 2.5) * Math.min(1, R / 120))); nub.push(nube(k)); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < FIL; j++) { const a = i * (FIL + 1) + j, b = a + FIL + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new T.BufferGeometry(), at = (n, v, k) => geo.setAttribute(n, new T.Float32BufferAttribute(v, k)), C = (c) => new T.Color(c); at('position', pos, 3); geo.setIndex(idx);
  const bajo = C(p.color || COL[tipo][0]), arriba = C(p.color2 || COL[tipo][1]); let mat;
  if (tipo === 'lejos') {   // (la sierra del fondo: su silueta, con el color del aire y más clara por abajo)
    const col = [], q = new T.Color(), aire = C('#dfe8ee'); for (let i = 0; i < uv.length; i += 3) { q.copy(bajo).lerp(arriba, uv[i + 2]).lerp(aire, 0.34 * Math.max(0, 1 - uv[i + 2] * 1.6)); col.push(q.r, q.g, q.b); }
    at('color', col, 3); mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false });
  } else {
    at('aMonte', uv, 3); at('aCubre', cub, 3); at('aNube', nub, 1); geo.computeVertexNormals();
    const U = { uTejido: { value: tejido(T) }, uBajo: { value: bajo }, uAlto: { value: arriba }, uArbol: { value: C(p.bosque || (tipo === 'bosque' ? p.color || '#3a6a34' : '#3f6a36')) }, uPena: { value: C('#94948c') }, uSetos: { value: tipo === 'prado' ? 0.72 : tipo === 'seco' ? 0.6 : 0.4 } };
    mat = M({ roughness: 1 }); mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMonte, aCubre; attribute float aNube; varying highp vec3 vMonte; varying vec3 vCubre; varying float vNube;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vMonte = aMonte; vCubre = aCubre; vNube = aNube;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying highp vec3 vMonte; varying vec3 vCubre; varying float vNube; uniform sampler2D uTejido; uniform vec3 uBajo, uAlto, uArbol, uPena; uniform float uSetos;').replace('#include <color_fragment>', FRAG); };
    mat.customProgramCacheKey = () => 'monte';
  }
  const m = new T.Mesh(geo, mat); m.name = 'monte'; m.receiveShadow = false; g.add(m); return m;
}
