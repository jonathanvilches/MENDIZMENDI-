// El suelo de alrededor de un frontón, de cerca. Las fotos aéreas y los lienzos con que se pinta dan un punto cada palmo o cada dos:
// a la altura de los ojos, la hierba era una mancha verde de bordes borrosos y la tierra, un color liso. Aquí cada suelo lleva encima
// lo que le toca, por metros y sin repintarlo: donde es verde, briznas y matas; donde no, su grava y su polvo; y el borde entre los
// dos, roto, como crece la hierba. Una textura pequeña para todos y ninguna pieza más
// (30 dic 2026; el autor: «añadir más texturas y realismo a los frontones y a lo que lo rodea»).
import { ruido, textura } from './relieve.js';

const LOSA = 2.6, MATAS = 11.3;   // (metros que cubre la textura: de cerca y, girada, para las matas y los rodales)
let TIERRA = null;
/** En rojo, las briznas, cada una con su luz y tapando a las de detrás; en verde, la grava, con su lado al sol; en azul, un ruido
 *  suave, con el que se rompen los bordes. Cada una, con su media en el centro, para que ningún suelo se aclare ni se oscurezca */
function dibujo(T) {
  if (TIERRA) return TIERRA;
  const N = 512, px = new Uint8Array(N * N * 4).fill(255), rnd = ruido(N, N, 64, 2, 91), borde = ruido(N, N, 7, 4, 53), hierba = new Float32Array(N * N).fill(0.2), grava = new Float32Array(N * N);
  let s = 12345; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, pon = (x, y, v) => { hierba[(((y | 0) % N + N) % N) * N + (((x | 0) % N + N) % N)] = v; };
  for (let i = 0; i < 15000; i++) { const x = r() * N, y = r() * N, L = 7 + r() * 13, dx = (r() - 0.5) * 0.9, k = 0.35 + r() * 0.65; for (let t = 0; t < L; t += 0.8) { const u = t / L; pon(x + dx * t + (r() < 0.5 ? 0 : 0.6), y - t, k * (0.45 + 0.75 * u)); } }
  for (let i = 0; i < N * N; i++) grava[i] = 0.45 + (rnd[i] - 0.5) * 0.5;
  for (let i = 0; i < 5200; i++) { const cx = r() * N, cy = r() * N, R = 0.9 + r() * r() * 3.4, k = 0.5 + r() * 0.5; for (let y = -Math.ceil(R); y <= R; y++) for (let x = -Math.ceil(R); x <= R; x++) { const d = (x * x + y * y) / (R * R); if (d > 1) continue; grava[((Math.round(cy + y) + N) % N) * N + (Math.round(cx + x) + N) % N] = k * (0.75 + 0.3 * (y - x) / R * 0.7) - 0.12 * d; } }
  const lleno = (R, a) => { let m = 0; for (const v of R) m += v; m /= R.length; let d = 0; for (const v of R) d += (v - m) ** 2; d = Math.sqrt(d / R.length); return (v) => Math.max(0, Math.min(255, 128 + (v - m) / d * a)); };
  const A = lleno(hierba, 48), B = lleno(grava, 40), C = lleno(borde, 46);
  for (let i = 0; i < N * N; i++) { px[i * 4] = A(hierba[i]); px[i * 4 + 1] = B(grava[i]); px[i * 4 + 2] = C(borde[i]); }
  return (TIERRA = textura(T, px, N, N));
}

const FRAG = `
#ifdef USE_MAP
{ vec4 qC = texture2D(uTierra, vTierra * ${(1 / LOSA).toFixed(5)}), qL = texture2D(uTierra, mat2(0.8, 0.6, -0.6, 0.8) * vTierra * ${(1 / MATAS).toFixed(5)});
  vec3 c = texture2D(map, vMapUv + (vec2(qL.b, qC.b) + vec2(qC.b, qL.r) * 0.4 - 0.7) * uRoto).rgb;
  float v = smoothstep(0.06, 0.24, (c.g - max(c.r, c.b)) / (c.g + 0.02) + (qL.b + qC.b - 1.0) * 0.22);
  float h = (0.62 + 0.76 * qC.r) * (0.80 + 0.40 * qL.r), t = (0.80 + 0.40 * qC.g) * (0.88 + 0.24 * qL.b);
  diffuseColor.rgb *= c * mix(vec3(t), h * mix(vec3(0.94, 1.0, 0.90), vec3(1.14, 1.04, 0.82), smoothstep(0.42, 0.72, qL.b)), v); }
#endif`;
/** Pone en un material de suelo su hierba y su grava. roto: cuánto se rompe el borde entre manchas, en medidas de su propia textura (0 = nada) */
export function conTierra(T, m, roto = 0) {
  const antes = m.onBeforeCompile, clave = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null, uRoto = { value: roto };
  m.onBeforeCompile = function (sh, r) { antes?.call(this, sh, r); sh.uniforms.uTierra = { value: dibujo(T) }; sh.uniforms.uRoto = uRoto;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying highp vec2 vTierra;').replace('#include <project_vertex>', '#include <project_vertex>\nvTierra = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying highp vec2 vTierra; uniform sampler2D uTierra; uniform float uRoto;').replace('#include <map_fragment>', FRAG); };
  m.customProgramCacheKey = function () { return (clave ? clave.call(this) : '') + '|tierra'; };
  return m;
}
