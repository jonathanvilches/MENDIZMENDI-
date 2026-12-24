// EL VERDE DE HERRI PILOTA (24 dic 2026; el autor, 23 dic: «la pelota y el frontón se asocia mucho a colores como el verde… creo que habría que
// cambiar la identidad global por un verde como predominante»; de las tres paletas que se le enseñaron, la A, «Verde frontón»).
// El juego está escrito en morados y rosas (unos 550 colores distintos, 2.600 apariciones, en más de 100 archivos) y lo comparten Herri Pilota y
// Herriz Herri. Aquí está la regla que convierte cada uno en su verde:
//   · los morados (fondos, paneles, botones) → verdes del frontón, con su misma luz
//   · los lilas (textos secundarios) → un gris verdoso claro
//   · los rosas y fucsias (lo que destaca) → el verde vivo del acento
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
export const esColorado = (r, g, b) => { const [h, s, l] = hsl(r, g, b); return h >= 327 && h < 346 && s > 0.45 && l > 0.12 && l < 0.9; };
/** El color de un morado, un rosa o un colorado en la identidad verde: [r, g, b]. Lo que no es de esas gamas se devuelve igual. */
export function verde(r, g, b) {
  const [h, s, l] = hsl(r, g, b);
  if (esColorado(r, g, b)) return rgb(354, s * 0.92, l);
  if (!esMorado(r, g, b)) return [r, g, b];
  let H, S, L;
  if (h >= 297) {   // (del violeta rojizo al fucsia: lo que destaca)
    if (l > 0.52) { H = 151; S = s * 0.62; L = mezcla(l * 0.86, l, (l - 0.6) / 0.3); }                    // (rosa vivo de rótulos, filos y brillos: verde vivo; los claros, menta)
    else { H = 152; S = Math.min(0.7, s * 0.78); L = l * 0.8; }                                             // (fucsia de fondo de botón: verde de botón, que aguante la letra blanca)
  } else if (l >= 0.68 || (l >= 0.5 && s < 0.6)) { H = 150; S = s * 0.32; L = l; }                           // (lilas de texto: gris verdoso claro)
  else if (l >= 0.3) { H = 152; S = s * 0.7; L = l * mezcla(0.95, 0.64, (l - 0.3) / 0.25); }                // (violetas de botón y de panel vivo: verde de botón)
  else { H = 158; S = Math.min(0.62, s * 0.78); L = l * mezcla(1.08, 0.95, (l - 0.08) / 0.22); }             // (fondos y paneles: verde oscuro del frontón)
  return rgb(H, Math.max(0, Math.min(1, S)), Math.max(0, Math.min(1, L)));
}
/** Lo que la regla no alcanza: morados que caen en la gama del azul de equipo (por debajo de 252°) y no se pueden cambiar en todas partes. Va detrás
 *  de las variables, en la misma hoja (tools/tema-vite.mjs, temaCss). Las cartas por categoría (ui/sport.css): la de bronce, un verde apagado; la de
 *  plata, verde claro; la de oro y la especial salen de la regla. En el cara a cara mandan el azul y el colorado de la camiseta (su regla pesa más). */
export const EXTRA_VERDE = 'html.verde .gx-card.t-bronce{--c2:#223b31}html.verde .gx-card.t-plata{--c1:#4bb580;--c2:#1c5a3e}';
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
