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
// EL DISEÑO, EL DE LA CAMISETA DE JUEGO DE BAIKO DE 2025, SIN SUS MARCAS (el autor, 10 dic: «mira cómo está la camiseta y cómo son las
// camisetas y aplica el diseño… tiene que quedar igual»; las fotos de su tienda):
//  · el pecho, los hombros y la espalda alta, de la tira del cuello a la raya, con un camuflaje digital de puntos: una rejilla de puntos
//    del mismo color más oscuro, de milímetro y medio cada 2,8 mm (medidos en la foto de la tienda), que solo está en las manchas
//    —alargadas a lo ancho, cuatro veces más anchas que altas, con el borde en escalera de la propia rejilla— y llega hasta la raya. Va
//    estampado en la tela, como en la de verdad: en el panel de delante y en el de detrás, con la costura en los costados y por encima de
//    los hombros (el sitio de cada punto en la tela, _ESTAMPA), y no proyectado desde fuera, que en los costados cruzaba dos rejillas;
//  · la raya, dorada, de 1 cm, a la altura de las axilas;
//  · debajo de la raya y las mangas, lisas; el cuello, una tira de canalé lisa de 1,5 cm con su costura; las mangas y el bajo, con el
//    pespunte del dobladillo; y todo, de una malla fina de agujeritos que solo se ve muy de cerca.
// Cada detalle se dibuja a su tamaño de verdad y, cuando es más pequeño que un píxel, se funde en su tono medio, como al mirar una
// camiseta de lejos (nada de parpadeos ni de dibujos de muaré).
// Y LAS MUÑEQUERAS (el autor, 10 dic: «dale un pelín más de grosor a la muñequera, porque parece piel… un poquito más de textura y que
// se elevara un poquito más del brazo»): Meshy las pinta en la piel; aquí son de tela —canalé y rizo de toalla, el borde nítido, el canto
// redondeado y su sombrita en la piel—, y la malla, levantada 2,5 mm (_MUNECA, de tools/pelotari-camiseta.mjs).
// También en la luz propia del personaje (fillMaterial pone su textura como luz: si no, por la luz asomaría lo de debajo).
const HECHA = new WeakSet();

const DECL_V = '\nattribute vec4 _camiseta;\nattribute vec4 _camiseta2;\nattribute vec4 _estampa;\nattribute vec4 _muneca;\nvarying vec4 vMzMu;\nvarying vec4 vMzCam;\nvarying vec4 vMzCam2;\nvarying vec4 vMzE;\n';
const DECL_F = `
varying vec4 vMzCam;
varying vec4 vMzCam2;
varying vec4 vMzE;
varying vec4 vMzMu;
uniform vec3 uMzCam;
uniform vec3 uMzPuntos;
uniform vec3 uMzRaya;
uniform float uMzAncho;
vec3 mzCamCol;
float mzCamMask;
float mzAtras;
float mzSombra;
float mzHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float mzRuido(vec2 x) {
  vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mzHash(i), mzHash(i + vec2(1.0, 0.0)), f.x), mix(mzHash(i + vec2(0.0, 1.0)), mzHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// (las manchas del camuflaje, sobre la tela —u a lo ancho, v a lo alto, en metros—: ruido de tres escalas, cuatro veces más fino en alto
// que en ancho —manchas alargadas, de 4 a 10 cm por 1 a 2, de borde irregular, como las de la camiseta—; la espalda, con otras manchas)
float mzCamo(vec2 p) { vec2 q = p * vec2(14.0, 62.0) + vec2(0.0, 7.31 * mzAtras); return 0.6 * mzRuido(q) + 0.28 * mzRuido(q * 2.1 + 7.1) + 0.12 * mzRuido(q * 4.3 + 3.7); }
// (los puntos de la rejilla, uno cada PASO: un punto si el centro de su celda cae en una mancha; de lejos, la media: la mancha suave y la
// parte de la celda que cubre el punto)
const float PASO = 0.0028;
float mzRejilla(vec2 p, float umbral) {
  vec2 g = p / PASO, f = fract(g) - 0.5; float aw = 0.5 * (fwidth(g.x) + fwidth(g.y));
  float d = max(abs(f.x), abs(f.y)) * 0.55 + length(f) * 0.45;
  float punto = 1.0 - smoothstep(0.27 - aw, 0.27 + aw, d);
  float hay = step(umbral, mzCamo((floor(g) + 0.5) * PASO));
  float media = smoothstep(umbral - 0.04, umbral + 0.04, mzCamo(p)) * 0.29;
  return mix(hay * punto, media, smoothstep(0.3, 0.8, aw));
}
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
  float mzD = vMzCam.y * 0.1, mzFd = max(fwidth(mzD), 1e-5), mzA = uMzAncho * 0.5;
  float mzR = (1.0 - smoothstep(mzA - 0.7 * mzFd - 0.0002, mzA + 0.7 * mzFd + 0.0002, abs(mzD))) * clamp(vMzCam.z, 0.0, 1.0);
  // (el sitio en la tela: cada panel con lo suyo, y la costura, recta, entre los dos)
  mzAtras = step(vMzE.w, 0.0); vec2 mzUV = vec2(mix(vMzE.x, vMzE.y, mzAtras), vMzE.z);
  // (el camuflaje: en el tronco —hasta la costura de la manga, nítida—, de la raya para arriba y fuera de la tira del cuello; la raya,
  // también hasta la costura)
  float mzTira = vMzCam2.y * (1.0 - smoothstep(0.0145, 0.0155 + mzFs, mzS));
  float mzSobre = smoothstep(mzA + 0.0025, mzA + 0.0045, mzD);
  float mzFt = max(fwidth(vMzCam2.x), 1e-4), mzTronco = smoothstep(0.5 - 0.7 * mzFt, 0.5 + 0.7 * mzFt, vMzCam2.x);
  float mzPts = mzRejilla(mzUV, 0.47) * mzTronco * mzSobre * (1.0 - mzTira);
  mzR *= mzTronco;
  vec3 mzC = mix(uMzCam, uMzPuntos, mzPts);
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
  mzCamCol = mix(mzC, uMzRaya, mzR);
  // (LA MUÑEQUERA: vMzMu, x, a cuánto del borde —dentro, positivo—; y, a lo largo del brazo; z, alrededor; w, 0 si hay dato. Blanca, de
  // canalé —rayitas a lo largo del brazo, cada 1,6 mm— y con el rizo de la toalla; el canto, redondeado, algo más oscuro; y en la piel,
  // pegada a ella, la sombrita de sus milímetros de grosor. De lejos, su blanco medio, sin parpadeos)
  float mzMs = vMzMu.x * 0.1, mzFm = max(fwidth(mzMs), 1e-5), mzHay = 1.0 - step(0.5, vMzMu.w);
  float mzMm = smoothstep(-0.7 * mzFm - 0.0002, 0.7 * mzFm + 0.0002, mzMs) * mzHay;
  float mzGa = vMzMu.z * 0.1 / 0.0016, mzCan = (0.5 + 0.5 * cos(mzGa * 6.2831853)) * (1.0 - smoothstep(0.25, 0.5, fwidth(mzGa)));
  vec2 mzQ = vec2(vMzMu.z, vMzMu.y) * 0.1 / 0.0006; float mzRizo = (mzRuido(mzQ) - 0.5) * (1.0 - smoothstep(0.3, 0.7, 0.5 * (fwidth(mzQ.x) + fwidth(mzQ.y))));
  vec3 mzBl = vec3(0.9, 0.9, 0.88) * (1.0 - 0.1 * mzCan + 0.14 * mzRizo) * (1.0 - 0.16 * (1.0 - smoothstep(0.0, 0.002, mzMs)));
  mzSombra = 1.0 - 0.22 * mzHay * (1.0 - smoothstep(0.0, 0.003, -mzMs)) * (1.0 - mzMm);
  mzCamCol = mix(mzCamCol, mzBl, mzMm); mzCamMask = max(mzCamMask, mzMm);
  // (y la sombra de la camiseta, que cae suelta, en el pantalón bajo el bajo —2,2 cm— y en el brazo bajo la manga —1,2 cm—)
  mzSombra *= 1.0 - (0.28 * vMzCam2.w * (1.0 - smoothstep(0.0, 0.022, -mzS)) + 0.2 * vMzCam2.z * (1.0 - smoothstep(0.0, 0.012, -mzS))) * step(mzS, 0.0) * (1.0 - step(0.5, vMzCam.w));
  diffuseColor.rgb *= mzSombra;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * mzCamCol, mzCamMask);
}
`;
const LUZ = `
#ifdef USE_EMISSIVEMAP
  totalEmissiveRadiance = emissive * mix(emissiveColor.rgb * mzSombra, mzCamCol, mzCamMask);
#endif
`;

/** La camiseta del material m (de un cuerpo con el dato _camiseta y extras.camiseta en su material). Antes de sharpMap y fillMaterial. */
export function camisetaReal(m, THREE) {
  const c = m.userData?.camiseta; if (!c || HECHA.has(m) || globalThis.__sinCamiseta) return false; HECHA.add(m);
  const C = (a, d) => new THREE.Color().setRGB(...(a || d), THREE.SRGBColorSpace);
  const col = C(c.color, [0, 0.53, 0.92]), puntos = C(c.puntos, c.color || [0, 0.3, 0.7]), raya = C(c.raya, [0.96, 0.96, 0.96]);
  const U = { uMzCam: { value: col }, uMzPuntos: { value: puntos }, uMzRaya: { value: raya }, uMzAncho: { value: c.ancho || 0.011 } };
  m.userData.camisetaU = U;
  const antes = m.onBeforeCompile, clave = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = function (sh, r) {
    antes?.call(this, sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = DECL_V + sh.vertexShader.replace('void main() {', 'void main() {\n\tvMzCam = _camiseta; vMzCam2 = _camiseta2; vMzE = vec4(_estampa.xyz * 0.6, _estampa.w); vMzMu = _muneca;');
    sh.fragmentShader = DECL_F + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>' + MAPA).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>' + LUZ);
  };
  m.customProgramCacheKey = () => (clave ? clave() : '') + '|camiseta6';
  m.needsUpdate = true;
  return true;
}
