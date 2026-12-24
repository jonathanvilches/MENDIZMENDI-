// EL VERDE DE HERRI PILOTA (24 dic 2026; el autor, 23 dic: «la pelota y el frontón se asocia mucho a colores como el verde… creo que habría que
// cambiar la identidad global por un verde como predominante»; de las tres paletas que se le enseñaron, la A, «Verde frontón»).
// El juego está escrito en morados y rosas (unos 550 colores distintos, 2.600 apariciones, en más de 100 archivos) y lo comparten Herri Pilota y
// Herriz Herri. Aquí está la regla que convierte cada uno en su verde:
//   · los morados (fondos, paneles, botones) → verdes del frontón, con su misma luz
//   · los lilas (textos secundarios) → un gris verdoso claro
//   · los rosas (lo que destaca) → el amarillo de las rayas del frontón; los fucsias de fondo de botón → verde de botón
//   · el colorado tirando a fucsia del pelotari rojo → rojo de verdad
//   · el azul del pelotari azul, el dorado, el blanco y el negro no se tocan
// La usa el compilador (tools/tema-vite.mjs) para los colores escritos en textos de estilo, que pasan a ser variables: con la clase «verde» en <html>
// —la pone index.html en Herri Pilota, antes de pintar nada— valen su verde y, sin ella (Herriz Herri), el color de siempre.
// Y la usa el propio juego, con verdeDe('#7b2ff7'), para los colores que no van por estilo: un lienzo, la escena 3D, un dibujo SVG que se monta a mano.
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1)), h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
const rgb = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [r, g, b].map(v => Math.round((v + m) * 255)); };
const mezcla = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
/** ¿Es de la gama morada o rosa del juego? Del violeta de 252° al fucsia de 327°, con algo de color y sin ser casi blanco ni casi negro. Por debajo
 *  queda el azul violáceo del pelotari azul (#3f37e8, #5b4bff), que no se toca; por encima, el colorado tirando a fucsia del otro (esColorado). */
export const esMorado = (r, g, b) => { const [h, s, l] = hsl(r, g, b); return h >= 252 && h < 327 && s > 0.18 && l > 0.03 && l < 0.97; };
/** El colorado del pelotari rojo, que en morado tiraba a fucsia (#e0147e, #ff2e88): pasa a rojo de verdad */
/** ¿Es el violeta o el fucsia de un fondo de botón? (vivo y de claridad media: #7b2ff7, #6a2ff0, #8a2be2, #d0189f). Si un degradado lleva uno, es un botón */
export const esDeBoton = (r, g, b) => { const [h, s, l] = hsl(r, g, b); return esMorado(r, g, b) && s >= 0.5 && l >= 0.3 && (h >= 297 ? l <= 0.52 : l < 0.68 && !(l >= 0.5 && s < 0.6)); };
/** ¿Es un rosa de los que destacan? (#ff7ac8, #ff2bd6, #ff4fc8) */
export const esRosa = (r, g, b) => { const [h, , l] = hsl(r, g, b); return esMorado(r, g, b) && h >= 297 && l > 0.52; };
export const esColorado = (r, g, b) => { const [h, s, l] = hsl(r, g, b); return h >= 327 && h < 346 && s > 0.45 && l > 0.12 && l < 0.9; };
// CON CONTRASTE (24 dic 2026; el autor, al ver el juego ya en verde: «tienes que tener algún contraste con el verde porque si no queda todo demasiado
// plano y cuesta muchísimo leer… la legibilidad y el contraste»). Medido en 25 pantallas (tools/contraste-pagina.mjs): 40 textos no llegaban al contraste
// que pide la norma. Tres causas, las tres de la primera regla, que pasaba cada morado a un verde «de su misma claridad»:
//   · a igual claridad, un verde da mucha más luz que un morado: los botones salían el doble de claros y la letra blanca encima bajaba de 6:1 a 3,5:1;
//     los paneles, cuatro veces más claros, y el texto secundario se perdía. Ahora botones y paneles llevan LA LUZ QUE TENÍAN en morado (la luz como
//     la mide la norma de contraste, no la claridad): cada pareja de letra y fondo conserva el contraste con el que se diseñó
//   · el rosa —lo que destacaba sobre el morado— pasaba a verde vivo: verde sobre verde, todo del mismo color. Ahora lo que destaca va en EL AMARILLO DE
//     LAS RAYAS DEL FRONTÓN, el que ya llevaban el nivel y los tantos: verde de fondo, amarillo para lo que manda, blanco para leer
//   · los degradados de los botones (de fucsia a violeta) quedaban en un verde liso. Ahora el fucsia va a un verde más amarillo y el violeta a uno más
//     azulado: el degradado se ve
const luz = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
/** El color de tono H y saturación S que da la luz Y: se busca su claridad (la luz sube con ella) */
const conLuz = (H, S, Y) => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (luz(...rgb(H, S, m)) < Y) a = m; else b = m; } return rgb(H, S, (a + b) / 2); };
/** La luz más alta de un fondo de botón: con 0,12, la letra blanca encima queda a 6,2:1 y la dorada de los premios, a 4,9:1 */
const TOPE_BOTON = 0.12;
/** El color de un morado, un rosa o un colorado en la identidad verde: [r, g, b]. Lo que no es de esas gamas se devuelve igual. */
export function verde(r, g, b, uso = '') {
  const [h, s, l] = hsl(r, g, b);
  if (esColorado(r, g, b)) return rgb(354, s * 0.92, l);
  if (!esMorado(r, g, b)) return [r, g, b];
  const Y0 = luz(r, g, b), S1 = Math.max(0, Math.min(1, s));
  if (h >= 297) {   // (del violeta rojizo al fucsia: lo que destaca)
    // (EL AMARILLO, SOLO DE TINTA —24 dic 2026; el autor, al ver el botón «Jugar» mitad amarillo: «No me gusta eso que estás haciendo con ese amarillo
    // en los botones»—. Un rosa vivo es tres cosas según dónde esté, y lo decide el compilador (tools/tema-vite.mjs, como):
    //   · uso 'g', una parada del degradado de un botón —de rosa a violeta, con la letra blanca encima—: el verde claro del botón
    //   · uso 'f', un fondo liso —una etiqueta, una barra, un velo—: casi blanco, que es lo que contrasta con el verde y deja leer la letra oscura que llevan
    //   · sin uso, tinta —una letra, un filo, un contorno, un brillo—: el amarillo de las rayas del frontón; los claros, crema
    // Ningún fondo sale amarillo)
    if (l > 0.52 && uso === 'g') return conLuz(138, Math.min(0.74, s * 0.8), 0.14);
    if (l > 0.52 && uso === 'f') return rgb(140, 0.32, mezcla(0.85, 0.94, (l - 0.52) / 0.4));
    if (l > 0.52) return rgb(44, S1, mezcla(0.6, 0.88, (l - 0.52) / 0.42));                                 // (rosa de rótulos, filos y brillos: el amarillo de las rayas; los claros, crema)
    return conLuz(146, Math.min(0.72, s * 0.8), Math.min(Y0, TOPE_BOTON));                                        // (fucsia de fondo de botón: verde de botón, con la luz que tenía —la letra blanca encima, a 4,8:1 o más—)
  }
  if (l >= 0.68 || (l >= 0.5 && s < 0.6)) return rgb(150, S1 * 0.32, l + (1 - l) * mezcla(0.3, 0.12, (l - 0.5) / 0.35));   // (lilas de texto: gris verdoso, un punto más claro que antes)
  if (l >= 0.3) return conLuz(158, Math.min(0.78, s * 0.74), Math.min(TOPE_BOTON, Y0 * mezcla(2, 1.05, (l - 0.3) / 0.2)));     // (violetas de botón y de panel vivo: verde de botón, con su luz)
  // (fondos y paneles: el verde oscuro del frontón; los más claros de ellos, con un tope de luz para que el texto secundario se siga leyendo)
  const S = Math.min(0.62, s * 0.78), c = rgb(158, S, Math.max(0, Math.min(1, l * mezcla(1.08, 0.95, (l - 0.08) / 0.22)))), tope = mezcla(0.034, 0.075, (l - 0.12) / 0.18);
  return l > 0.07 && luz(...c) > tope ? conLuz(158, S, tope) : c;
}
/** Lo que la regla no alcanza: morados que caen en la gama del azul de equipo (por debajo de 252°) y no se pueden cambiar en todas partes. Va detrás
 *  de las variables, en la misma hoja (tools/tema-vite.mjs, temaCss). Las cartas por categoría (ui/sport.css): la de bronce, un verde apagado; la de
 *  plata, verde claro; la de oro y la especial salen de la regla. En el cara a cara mandan el azul y el colorado de la camiseta (su regla pesa más). */
export const EXTRA_VERDE = 'html.verde .gx-card.t-bronce{--c2:#223b31}html.verde .gx-card.t-plata{--c1:#379466;--c2:#174d36}';   // (la de plata, un punto más oscura: la media, en blanco y grande, quedaba a 2,4:1 sobre #4bb580)
export const hex = ([r, g, b]) => '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
/** ¿Va esta página en verde? (Herri Pilota) */
export const EN_VERDE = typeof document !== 'undefined' && document.documentElement.classList.contains('verde');
const _tv = new Map();
/** El color que toca en esta página: en Herri Pilota, el verde de un morado escrito como '#rrggbb', '#rgb' o 'rgba(r, g, b, a)'; en Herriz Herri, el
 *  mismo. Lo que no es un morado, o no está escrito así, se devuelve igual. Para lo que no va por estilo: un lienzo, la escena 3D, un valor. */
export function verdeDe(c) {
  if (!EN_VERDE || typeof c !== 'string') return c;
  let v = _tv.get(c); if (v) return v;
  if (c[0] === '#') { const x = c.length === 4 ? [...c.slice(1)].map(k => k + k).join('') : c.slice(1, 7); if (!/^[0-9a-fA-F]{6}$/.test(x)) return c;
    v = hex(verde(parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16))) + c.slice(7); }
  else { const m = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(,\s*[\d.]+\s*)?\)$/.exec(c); if (!m) return c; const n = verde(+m[1], +m[2], +m[3]); v = `rgb${m[4] ? 'a' : ''}(${n.join(',')}${m[4] || ''})`; }
  _tv.set(c, v); return v;
}
