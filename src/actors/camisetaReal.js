// LA CAMISETA DIBUJADA PÍXEL A PÍXEL (10 dic 2026). El autor: «tenemos que ir a pixel perfect, o sea, tiene que estar perfecto, no me
// vale que lo amplíes y se pixele, o sea, tiene que ser como si fuera una camiseta real». Pintada en la textura, el borde de la camiseta
// nunca podía ser más fino que un píxel de ella: en la espalda del rival, con la textura reducida del móvil (512 px), cerca de un
// centímetro de cuerpo por píxel, y el bajo salía en escalones (los «picos» de la colorada que veía el autor).
// En el pelotari nuevo la camiseta ya no está en la textura (debajo hay la piel, el pantalón o el cuello): cada punto de su cuerpo trae
// a cuánto está del borde de la camiseta y de la raya, cuánta raya lleva, si es tronco o manga y de qué borde es (los datos _CAMISETA y
// _CAMISETA2, de tools/pelotari-camiseta.mjs), y sus colores vienen en su material. La tarjeta gráfica reparte esas distancias en cada
// píxel de la pantalla: donde la del borde pasa por cero está el borde, suavizado lo justo para un píxel. El bajo, las mangas, el cuello
// y la raya salen nítidos de cerca y de lejos, con la textura grande o la reducida, en el móvil y en el ordenador.
//
// EL DISEÑO, PROPIO DE HERRI PILOTA (21 dic 2026; el autor: «Sí, cambia el camuflaje por un diseño propio»). Hasta ese día era el de
// la camiseta de juego de Baiko de 2025 sin sus marcas (camuflaje digital de puntos y raya dorada a la altura de las axilas); para vender
// el juego (tiendas/, legal/tiendas-herri-pilota.md) no puede parecerse a la de nadie. Ahora:
//  · el fondo, liso, del color del equipo;
//  · una franja horizontal de 8 cm en el pecho, del mismo color más oscuro, con un filo blanco de 3 mm arriba y abajo, que da la vuelta
//    a todo el tronco (el autor, 21 dic: «Quiero una franja en el pecho horizontal»; antes de esa, una banda en diagonal, que no le
//    gustó). Va estampada en la tela (_ESTAMPA): su altura se mide sobre la tela, así que por delante y por detrás va a la misma;
//  · el cuello, una tira de canalé de 1,5 cm del color de la franja, con su costura; las mangas y el bajo, con el pespunte del dobladillo;
//    y todo, de una malla fina de agujeritos que solo se ve muy de cerca.
// Cada detalle se dibuja a su tamaño de verdad y, cuando es más pequeño que un píxel, se funde en su tono medio, como al mirar una
// camiseta de lejos (nada de parpadeos ni de dibujos de muaré).
// Y LAS MUÑEQUERAS (el autor, 10 dic: «dale un pelín más de grosor a la muñequera, porque parece piel… un poquito más de textura y que
// se elevara un poquito más del brazo»): Meshy las pinta en la piel; aquí son de tela —canalé y rizo de toalla, el borde nítido, el canto
// redondeado y su sombrita en la piel—, y la malla, levantada 2,5 mm (_MUNECA, de tools/pelotari-camiseta.mjs).
// También en la luz propia del personaje (fillMaterial pone su textura como luz: si no, por la luz asomaría lo de debajo).
const HECHA = new WeakSet();

const DECL_V = '\nattribute vec4 _camiseta;\nattribute vec4 _camiseta2;\nattribute vec4 _estampa;\nattribute vec4 _muneca;\nattribute vec2 _zapa;\nvarying vec2 vMzZapa;\nvarying vec4 vMzMu;\nvarying vec4 vMzCam;\nvarying vec4 vMzCam2;\nvarying vec4 vMzE;\n';
const DECL_F = `
varying vec4 vMzCam;
varying vec4 vMzCam2;
varying vec4 vMzE;
varying vec4 vMzMu;
varying vec2 vMzZapa;
uniform vec3 uMzCam;
uniform vec3 uMzPuntos;
uniform vec3 uMzMuneca;
uniform vec4 uMzZapa;
uniform vec4 uMzSuela;
// (LAS ZAPATILLAS, DEL COLOR QUE ELIJA CADA UNO —27 dic 2026, «Crea tu pelotari»—: vMzZapa.x dice, en los puntos del pie, cuánto quedan por debajo de
// donde acaba el pantalón —positivo, zapatilla; glbChar.js, zapaDato—, y vMzZapa.y, a qué altura de la suela —1, su canto—. El cuerpo toma el color elegido, y la suela y la
// puntera —en la textura, azuladas—, el suyo (uMzSuela; «Que se pueda cambiar la suela», 28 dic), un punto más oscuro para que se distinga aunque sea el mismo. Las rayas de los lados de la textura, fuera en todas:
// las de dentro estaban rotas y recordaban a las de una marca de verdad —28 dic 2026—. Con w a 0: blancas, con su suela celeste. El borde, nítido)
const vec3 MZ_ZAPA_BLANCA = vec3(0.88, 0.84, 0.82);
vec3 mzZapaTinte(vec3 c) {
  float fw = max(fwidth(vMzZapa.x), 1e-5);
  // (en el dobladillo del pantalón, 1,2 cm: las puntas de las rayas de la textura, que asomaban por encima del borde, fuera)
  float mx = max(c.r, max(c.g, c.b)), azul = (c.b - c.r) / max(mx, 0.01);
  if (vMzZapa.x <= 0.0) return vMzZapa.x > -0.012 ? mix(c, MZ_ZAPA_BLANCA * 0.95, max(1.0 - smoothstep(0.2, 0.45, mx), smoothstep(0.03, 0.1, azul))) : c;
  float m = smoothstep(0.0, 1.4 * fw, vMzZapa.x);
  float suela = smoothstep(0.12, 0.3, azul) * smoothstep(0.25, 0.4, mx) * (1.0 - smoothstep(1.0, 1.06, vMzZapa.y));
  float cuerpo = mix(0.97, clamp(mx / 0.86, 0.88, 1.03), smoothstep(0.55, 0.82, mx));
  vec3 z = mix(mix(MZ_ZAPA_BLANCA, uMzZapa.rgb, uMzZapa.w) * cuerpo, mix(c, uMzSuela.rgb * 0.68 * clamp(mx / 0.62, 0.7, 1.15), uMzSuela.w), suela);
  return mix(c, z, m);
}
vec3 mzCamCol;
float mzCamMask;
float mzAtras;
float mzSombra;
float mzHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float mzRuido(vec2 x) {
  vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mzHash(i), mzHash(i + vec2(1.0, 0.0)), f.x), mix(mzHash(i + vec2(0.0, 1.0)), mzHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// (la franja: su centro, a la altura B_V sobre la tela —a lo alto, en metros desde la línea de las axilas, hacia arriba positivo—; la
// mitad de su ancho, B_MEDIA, y el filo blanco de cada lado, B_FILO. A una altura fija sobre la tela, la de delante y la de detrás casan
// en los costados)
const float B_V = -0.05, B_MEDIA = 0.04, B_FILO = 0.003;
// (la malla del tejido: agujeritos cada 1,3 mm al tresbolillo; de lejos, nada)
float mzMalla(vec2 g) {
  vec2 h = vec2(g.x + 0.5 * mod(floor(g.y), 2.0), g.y); vec2 f = fract(h) - 0.5; float aw = 0.5 * (fwidth(g.x) + fwidth(g.y));
  return (1.0 - smoothstep(0.22 - aw, 0.22 + aw, length(f))) * (1.0 - smoothstep(0.2, 0.45, aw));
}
`;
// (s: la distancia al borde en metros, dentro positiva; d: a la raya; vMzCam.z: cuánta raya; vMzCam.w vale 0 en los cuerpos que traen el
// dato, y 1 —lo que da la tarjeta si falta— en los que no: allí, nada de camiseta. vMzCam2: x, cuánto es tronco —no manga—; y, z, w: si
// es del cuello, de la manga o del bajo. vMzE: el sitio en la tela, en metros —x, a lo ancho desde el centro del pecho; y, desde el de
// la espalda; z, a lo alto— y w, de qué lado —delante positivo, detrás negativo; la costura, donde pasa por cero—. El borde, entre 0,7
// píxeles a cada lado y un mínimo de 0,2 mm)
const MAPA = `
{
  float mzS = vMzCam.x * 0.1, mzFs = max(fwidth(mzS), 1e-5);
  mzCamMask = smoothstep(-0.7 * mzFs - 0.0002, 0.7 * mzFs + 0.0002, mzS) * (1.0 - step(0.5, vMzCam.w));
  // (el sitio en la tela: cada panel con lo suyo, y la costura, recta, entre los dos)
  mzAtras = step(vMzE.w, 0.0); vec2 mzUV = vec2(mix(vMzE.x, vMzE.y, mzAtras), vMzE.z);
  // (la banda y sus filos: en el tronco —hasta la costura de la manga, nítida— y fuera de la tira del cuello. La distancia a su centro,
  // de lado, en la tela; el borde, entre 0,7 píxeles a cada lado; de lejos, cada filo se funde en su tono medio)
  float mzTira = vMzCam2.y * (1.0 - smoothstep(0.0145, 0.0155 + mzFs, mzS));
  float mzFt = max(fwidth(vMzCam2.x), 1e-4), mzTronco = smoothstep(0.5 - 0.7 * mzFt, 0.5 + 0.7 * mzFt, vMzCam2.x);
  float mzDb = abs(vMzE.z - B_V), mzFb = max(fwidth(mzDb), 1e-5);
  float mzBanda = 1.0 - smoothstep(B_MEDIA - 0.7 * mzFb - 0.0002, B_MEDIA + 0.7 * mzFb + 0.0002, mzDb);
  float mzFilo = 1.0 - smoothstep(B_MEDIA + B_FILO - 0.7 * mzFb - 0.0002, B_MEDIA + B_FILO + 0.7 * mzFb + 0.0002, mzDb) - mzBanda;
  float mzEn = mzTronco * (1.0 - mzTira);
  vec3 mzC = mix(mix(uMzCam, uMzPuntos, mzBanda * mzEn), vec3(0.93, 0.93, 0.91), mzFilo * mzEn);
  mzC = mix(mzC, uMzPuntos, mzTira);
  // (la tira del cuello: canalé —rayitas de 1,2 mm a lo largo del cuello, apenas— y su costura; el pespunte de mangas y bajo, a 1,8 y 2 cm)
  float mzGr = mzUV.x / 0.0012, mzRaw = 0.5 * fwidth(mzGr);
  float mzCanale = (0.5 + 0.5 * cos(mzGr * 6.2831853)) * (1.0 - smoothstep(0.2, 0.45, mzRaw));
  mzC *= mix(1.0, 0.955 + 0.03 * mzCanale, mzTira);
  float mzCost = vMzCam2.y * (1.0 - smoothstep(0.0004, 0.0004 + mzFs, abs(mzS - 0.0155)));
  float mzPesp = vMzCam2.z * (1.0 - smoothstep(0.0004, 0.0004 + mzFs, abs(mzS - 0.018))) + vMzCam2.w * (1.0 - smoothstep(0.0004, 0.0004 + mzFs, abs(mzS - 0.02)));
  mzC *= 1.0 - 0.13 * clamp(mzCost + mzPesp, 0.0, 1.0) * (1.0 - smoothstep(0.0008, 0.002, mzFs));
  // (la costura de los costados y de encima de los hombros, en el tronco: una rayita de 1 mm, apenas; y la malla fina del tejido, por todas partes)
  float mzFw = max(fwidth(vMzE.w), 1e-5);
  mzC *= 1.0 - 0.08 * mzTronco * (1.0 - smoothstep(0.003, 0.003 + mzFw, abs(vMzE.w))) * (1.0 - smoothstep(0.006, 0.02, mzFw));
  mzC *= 1.0 - 0.06 * mzMalla(mzUV / 0.0013);
  mzCamCol = mzC;
  // (LA MUÑEQUERA: vMzMu, x, a cuánto del borde —dentro, positivo—; y, a lo largo del brazo; z, alrededor; w, 0 si hay dato. Blanca, de
  // canalé —rayitas a lo largo del brazo, cada 1,6 mm— y con el rizo de la toalla; el canto, redondeado, algo más oscuro; y en la piel,
  // pegada a ella, la sombrita de sus milímetros de grosor. De lejos, su blanco medio, sin parpadeos)
  float mzMs = vMzMu.x * 0.1, mzFm = max(fwidth(mzMs), 1e-5), mzHay = 1.0 - step(0.5, vMzMu.w);
  float mzMm = smoothstep(-0.7 * mzFm - 0.0002, 0.7 * mzFm + 0.0002, mzMs) * mzHay;
  float mzGa = vMzMu.z * 0.1 / 0.0016, mzCan = (0.5 + 0.5 * cos(mzGa * 6.2831853)) * (1.0 - smoothstep(0.25, 0.5, fwidth(mzGa)));
  vec2 mzQ = vec2(vMzMu.z, vMzMu.y) * 0.1 / 0.0006; float mzRizo = (mzRuido(mzQ) - 0.5) * (1.0 - smoothstep(0.3, 0.7, 0.5 * (fwidth(mzQ.x) + fwidth(mzQ.y))));
  vec3 mzBl = uMzMuneca * (1.0 - 0.1 * mzCan + 0.14 * mzRizo) * (1.0 - 0.16 * (1.0 - smoothstep(0.0, 0.002, mzMs)));
  mzSombra = 1.0 - 0.22 * mzHay * (1.0 - smoothstep(0.0, 0.003, -mzMs)) * (1.0 - mzMm);
  mzCamCol = mix(mzCamCol, mzBl, mzMm); mzCamMask = max(mzCamMask, mzMm);
  // (y la sombra de la camiseta, que cae suelta, en el pantalón bajo el bajo —2,2 cm— y en el brazo bajo la manga —1,2 cm—)
  mzSombra *= 1.0 - (0.28 * vMzCam2.w * (1.0 - smoothstep(0.0, 0.022, -mzS)) + 0.2 * vMzCam2.z * (1.0 - smoothstep(0.0, 0.012, -mzS))) * step(mzS, 0.0) * (1.0 - step(0.5, vMzCam.w));
  diffuseColor.rgb *= mzSombra;
  diffuseColor.rgb = mzZapaTinte(diffuseColor.rgb);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * mzCamCol, mzCamMask);
}
`;
const LUZ = `
#ifdef USE_EMISSIVEMAP
  totalEmissiveRadiance = emissive * mix(mzZapaTinte(emissiveColor.rgb * mzSombra), mzCamCol, mzCamMask);
#endif
`;

// (el blanco de la muñequera de siempre —en lineal, lo que el sombreador ya usaba: 0,9 · 0,9 · 0,88—)
const MUNECA_BLANCA = { r: 0.9, g: 0.9, b: 0.88 };
/** CREA TU PELOTARI: el color de las muñequeras y de las zapatillas de un pelotari nuevo (root: su figura). D: { muneca, zapa, suela } en '#rrggbb'; sin
 *  color, como vienen —blancas—. Los materiales del modelo se comparten entre partidos: cada pelotari se viste al entrar, el tuyo con lo tuyo y los
 *  demás de blanco (game/fronton.js) */
export function ponDetalles(root, D) {
  root?.traverse?.(o => { for (const m of [].concat(o.material || [])) { const U = m?.userData?.camisetaU; if (!U?.uMzMuneca) continue;
    if (D?.muneca) U.uMzMuneca.value.set(D.muneca); else U.uMzMuneca.value.copy(MUNECA_BLANCA);
    if (D?.zapa) { const c = U.uMzMuneca.value.clone().set(D.zapa); U.uMzZapa.value.set(c.r, c.g, c.b, 1); } else U.uMzZapa.value.set(1, 1, 1, 0);
    if (D?.suela) { const c = U.uMzMuneca.value.clone().set(D.suela); U.uMzSuela.value.set(c.r, c.g, c.b, 1); } else U.uMzSuela.value.set(1, 1, 1, 0); } });
}

/** La camiseta del material m (de un cuerpo con el dato _camiseta y extras.camiseta en su material). Antes de sharpMap y fillMaterial. */
export function camisetaReal(m, THREE) {
  const c = m.userData?.camiseta; if (!c || HECHA.has(m) || globalThis.__sinCamiseta) return false; HECHA.add(m);
  const C = (a, d) => new THREE.Color().setRGB(...(a || d), THREE.SRGBColorSpace);
  // (el color más oscuro del material —el de los puntos del camuflaje de antes— es ahora el de la banda y el cuello; la raya ya no se usa)
  // (en la colorada ese rojo apenas se distinguía del fondo: la banda, como mucho con la mitad de luz que el fondo; la azul ya tiene menos)
  const col = C(c.color, [0, 0.53, 0.92]), banda = C(c.puntos, c.color || [0, 0.3, 0.7]);
  // (la franja, a la mitad de luz que el fondo; en la colorada, a algo más de un tercio: el rojo ya es oscuro y, con la mitad, de espaldas y
  // de lejos la franja casi no se veía —21 dic 2026—)
  const luz = (k) => 0.2126 * k.r + 0.7152 * k.g + 0.0722 * k.b, lc = luz(col), obj = lc < 0.2 ? 0.36 : 0.5, r = luz(banda) / Math.max(lc, 1e-4); if (r > obj) banda.multiplyScalar(obj / r);
  const U = { uMzCam: { value: col }, uMzPuntos: { value: banda }, uMzMuneca: { value: new THREE.Color().copy(MUNECA_BLANCA) }, uMzZapa: { value: new THREE.Vector4(1, 1, 1, 0) }, uMzSuela: { value: new THREE.Vector4(1, 1, 1, 0) } };
  m.userData.camisetaU = U;
  const antes = m.onBeforeCompile, clave = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = function (sh, r) {
    antes?.call(this, sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = DECL_V + sh.vertexShader.replace('void main() {', 'void main() {\n\tvMzCam = _camiseta; vMzCam2 = _camiseta2; vMzE = vec4(_estampa.xyz * 0.6, _estampa.w); vMzMu = _muneca; vMzZapa = _zapa;');
    sh.fragmentShader = DECL_F + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>' + MAPA).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>' + LUZ);
  };
  m.customProgramCacheKey = () => (clave ? clave() : '') + '|camiseta11';
  m.needsUpdate = true;
  return true;
}
