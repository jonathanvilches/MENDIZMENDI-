// EL VERDE, EN EL COMPILADOR (24 dic 2026). El código del juego está escrito en morados y rosas y lo comparten Herri Pilota y Herriz Herri. Para que
// Herri Pilota salga en verde sin tocar Herriz Herri, al compilar (y en el servidor de pruebas) cada morado, rosa o colorado que está en un sitio
// de estilo —un archivo .css, o un texto de estilo dentro de un .js: «color:#7b2ff7», style="background:…"— se cambia por una variable con el
// color de siempre de reserva:
//      #12052a               →  var(--tv-12052a,#12052a)
//      rgba(20, 9, 44, .92)  →  rgb(var(--tvc-14092c,20 9 44)/.92)
// Sin la clase «verde» en <html> (Herriz Herri) esas variables no existen y sale el color de reserva: todo igual que antes, píxel a píxel. Con ella
// (Herri Pilota: index.html la pone antes de pintar nada), temaCss() les da su verde (tools/tema-verde.mjs, la regla).
// Lo que NO se toca: los colores sueltos de un .js que no están en un texto de estilo ('#7b2ff7' a secas: pueden ir a un lienzo o a la escena 3D, que
// no entienden variables) ni los atributos de un SVG (fill="#…"). Lo que quede morado en pantalla lo busca tools/prueba-verde.mjs.
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { verde, esMorado, esColorado, esDeBoton, esRosa, hex, EXTRA_VERDE } from '../src/ui/temaVerde.js';

// EL INTERRUPTOR —24 dic 2026—. Herri Pilota estuvo en verde un día (publicación 213) y el autor volvió al morado: «Creo que el verde me gusta porque me
// recuerda al frontón, pero no sé si termina de gustarme cómo queda con el azul y el rojo… Creo que volvería a lo que teníamos antes, al diseño que teníamos
// ya de base». Todo lo del verde se queda aquí, apagado: con false, el compilador no toca ni un color, la hoja de variables sale vacía y la página no lleva
// la clase «verde»; el juego compila como antes del verde. Para encenderlo otra vez: true aquí, y devolver a su versión verde la portada, los iconos y los
// colores de arranque de las tiendas (git show 9fd39366 4aac498a).
export const VERDE_ACTIVO = false;
const toca = (r, g, b) => esMorado(r, g, b) || esColorado(r, g, b);
const h2 = (v) => v.toString(16).padStart(2, '0'), clave = (r, g, b) => h2(r) + h2(g) + h2(b);
// (un color escrito: #rgb, #rgba, #rrggbb, #rrggbbaa, rgb(…) o rgba(…), con comas o con espacios)
const COLOR = /#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])|rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*(?:[,/]\s*([\d.]+%?)\s*)?\)/g;
const lee = (m) => { if (m[1]) { let x = m[1]; if (x.length <= 4) x = [...x].map(c => c + c).join(''); const a = x.length === 8 ? Math.round(parseInt(x.slice(6), 16) / 255 * 1000) / 1000 : null;
    return { r: parseInt(x.slice(0, 2), 16), g: parseInt(x.slice(2, 4), 16), b: parseInt(x.slice(4, 6), 16), a, hexa: x.length === 6 }; }
  return { r: +m[2], g: +m[3], b: +m[4], a: m[5] ?? null, hexa: false }; };
// (g: el rosa de un degradado de botón —enBoton—, y f: el de un fondo liso: llevan otra variable, --tvg- o --tvf-, que no vale el amarillo de la tinta —como—)
const pone = (c, usados, g = '') => { const k = clave(c.r, c.g, c.b); usados?.add(g + k); const a = c.a == null ? '' : String(c.a).replace(/^0\./, '.');
  return c.hexa ? `var(--tv${g}-${k},#${k})` : `rgb(var(--tv${g}c-${k},${c.r} ${c.g} ${c.b})${a === '' ? '' : '/' + a})`; };
/** Las variables de una lista de colores usados ('12052a', o 'gff4fc8' si es el rosa de un botón), para meter en html.verde{…} */
export const varsDe = (usados) => [...usados].sort().map(u => { const g = u.length === 7 ? u[0] : '', k = u.slice(-6), c = [0, 2, 4].map(i => parseInt(k.slice(i, i + 2), 16)), v = verde(...c, g); return `--tv${g}-${k}:${hex(v)};--tv${g}c-${k}:${v.join(' ')}`; }).join(';');
// (¿ESTÁ EN EL DEGRADADO DE UN BOTÓN? —24 dic 2026—. Un rosa vivo destaca: un rótulo, un filo, una pestaña; en Herri Pilota va en amarillo. Pero el mismo
// rosa es también la primera parada del degradado de los botones principales —de rosa a violeta, con la letra blanca encima—, y ahí en amarillo el botón
// salía mitad amarillo, mitad verde, con la letra blanca sin leerse. Se mira el degradado en el que está: si lleva algún violeta o fucsia de fondo de
// botón, el rosa es fondo y va por su otra variable)
function enBoton(t, i) {
  let p = 0, j = i - 1; const tope = Math.max(0, i - 600);
  for (; j >= tope; j--) { const ch = t[j]; if (ch === ')') p++; else if (ch === '(') { if (p > 0) p--; else if (/gradient$/.test(t.slice(Math.max(0, j - 8), j))) break; }   // (el «(» de un rgba( en el que esté se salta: no es un degradado)
    else if (p === 0 && (ch === ';' || ch === '{' || ch === '}')) return false; }
  if (j < tope) return false;
  let q = 1, k = j + 1; for (; k < t.length && k < j + 900 && q > 0; k++) { if (t[k] === '(') q++; else if (t[k] === ')') q--; }
  for (const m of t.slice(j + 1, k).matchAll(COLOR)) { const c = lee(m); if (c.r <= 255 && c.g <= 255 && c.b <= 255 && esDeBoton(c.r, c.g, c.b) && (c.a == null || parseFloat(c.a) >= 0.5)) return true; }
  return false;
}
// (la propiedad de la declaración en la que está el color de la posición i: «background», «color», «--fx»…; '' si no se sabe)
function propDe(t, i) {
  let p = 0, j = i - 1; const tope = Math.max(0, i - 1400);
  for (; j >= tope; j--) { const ch = t[j]; if (ch === ')') p++; else if (ch === '(') { if (p > 0) p--; } else if (p === 0 && (ch === ';' || ch === '{' || ch === '}' || ch === '"' || ch === "'" || ch === '`' || ch === '>')) break; }
  const m = /^\s*(--[\w-]+|[a-zA-Z][a-zA-Z-]*)\s*:/.exec(t.slice(j + 1, i)); return m ? m[1].toLowerCase() : '';
}
/** Para qué se usa un rosa: 'g', parada del degradado de un botón; 'f', fondo liso (o de otro degradado); '', tinta. Lo demás, '' */
// (un rosa de fondo medio transparente —menos de la mitad— es un velo que tiñe un panel oscuro, con letra clara encima: va al verde, como el de un botón;
// casi blanco le quitaba el contraste a esa letra —la pestaña activa del menú: blanco sobre un velo claro, 4:1—)
const como = (t, i, c) => { if (!esRosa(c.r, c.g, c.b)) return ''; if (enBoton(t, i)) return 'g'; if (!/^background(-color|-image)?$/.test(propDe(t, i))) return ''; return c.a != null && parseFloat(c.a) < 0.5 ? 'g' : 'f'; };
// (¿es ya el color de reserva de una variable del verde —var(--tv-12052a,#12052a)—? No se envuelve dos veces: así se puede pasar un texto ya pasado)
const yaPuesto = (t, i) => /var\(--tv[gf]?c?-[0-9a-f]{6},\s*$/.test(t.slice(Math.max(0, i - 24), i));
// (¿está dentro de un url(…)? Ahí puede haber un SVG entero, que no entiende variables)
const enUrl = (t, i) => { const u = t.lastIndexOf('url(', i); return u >= 0 && u > i - 4000 && t.indexOf(')', u) > i; };
// (¿ES UN SELECTOR Y NO UN COLOR? «#fade», «#bed» o «#face» son nombres de elemento que parecen un color: #fade { … }. Lo que sigue a un color de verdad
// acaba en «;» o en «}»; lo que sigue a un selector llega antes a una «{». En un .js, además, el texto puede acabar en su comilla, y «${» es de la plantilla)
export const esSelector = (t, j, js) => { for (let k = j; k < t.length && k < j + 800; k++) { const ch = t[k]; if (ch === '{') return t[k - 1] !== '$'; if (ch === ';' || ch === '}') return false;
  if (js && (ch === '"' || ch === "'" || ch === '`' || ch === '<')) return false; } return false; };
/** Un texto de estilo entero (un .css): todos sus morados, menos los de un url(…), los de un selector de atributo y los nombres de elemento que parecen un color */
export function pasaCss(t, usados) {
  return t.replace(COLOR, (s, ...r) => { const m = [s, ...r], i = m[m.length - 2], c = lee(m); if (!toca(c.r, c.g, c.b) || c.r > 255 || c.g > 255 || c.b > 255) return s;
    if (yaPuesto(t, i) || enUrl(t, i) || /=\s*["']?$/.test(t.slice(Math.max(0, i - 3), i)) || (m[1] && esSelector(t, i + s.length, false))) return s; return pone(c, usados, como(t, i, c)); });
}
// (¿el color de la posición i está en una declaración de estilo? Se mira hacia atrás, saltando paréntesis cerrados —gradientes, rgba—, hasta el
// principio de la declaración: un «;», una llave, una comilla o el «>» de una etiqueta; lo que hay desde ahí tiene que empezar por «propiedad:»)
const PROP = /^\s*(?:--[\w-]+|[a-zA-Z][a-zA-Z-]*)\s*:\s*[^;{}]*$/;
function enEstilo(t, i) {
  let p = 0, j = i - 1; const tope = Math.max(0, i - 1400);
  for (; j >= tope; j--) { const ch = t[j];
    if (ch === ')') p++; else if (ch === '(') { if (p > 0) p--; }   // (un «(» sin cerrar es la función de color en la que está: se sigue)
    else if (p === 0 && (ch === ';' || ch === '{' || ch === '}' || ch === '"' || ch === "'" || ch === '`' || ch === '>')) break; }   // (el salto de línea no corta: un fondo con varios degradados va en varias líneas)
  if (j < tope) return false;
  const tramo = t.slice(j + 1, i); if (t[j] === '{' && t[j - 1] === '$') return false;   // (dentro de un ${…}: es código, no estilo)
  if (PROP.test(tramo)) return true;
  return false;
}
// (¿es el valor entero de un atributo de color de un SVG escrito en un texto —fill="#2a1260", stroke='#b79cff', stop-color=…—? En un SVG que va a la
// página esos atributos entienden variables igual que el estilo; en uno que se use como imagen suelta, sin la variable, sale el color de reserva)
const ATRIB = /(?:^|[\s"'<])(?:fill|stroke|stop-color|flood-color|lighting-color|color)\s*=\s*\\?(["'])$/;
const enAtributo = (t, i, fin) => { const m = ATRIB.exec(t.slice(Math.max(0, i - 24), i)); return !!m && (t[fin] === m[1] || (t[fin] === '\\' && t[fin + 1] === m[1])); };
/** Un .js (o un .html): solo los morados que están en un texto de estilo o en un atributo de color de un SVG */
export function pasaJs(t, usados) {
  return t.replace(COLOR, (s, ...r) => { const m = [s, ...r], i = m[m.length - 2], c = lee(m); if (!toca(c.r, c.g, c.b) || c.r > 255 || c.g > 255 || c.b > 255) return s;
    if (yaPuesto(t, i) || enUrl(t, i) || !(enEstilo(t, i) || enAtributo(t, i, i + s.length)) || (m[1] && esSelector(t, i + s.length, true))) return s; return pone(c, usados, como(t, i, c)); });
}
/** Los morados de un .js que el compilador NO cambia (no están en un texto de estilo ni en un atributo de dibujo) y que tampoco van por verdeDe('…') ni
 *  son la otra mitad de un «EN_VERDE ? … : …» ni están en un comentario: [[color, trozo], …]. En Herri Pilota se verían morados. Lo usa tools/verde-fijo.mjs */
export function sueltosDe(t) { const L = []; for (const m of t.matchAll(COLOR)) { const c = lee(m), i = m.index; if (!toca(c.r, c.g, c.b) || c.r > 255 || c.g > 255 || c.b > 255) continue;
    const linea = t.slice(t.lastIndexOf('\n', i) + 1, i);
    if (enEstilo(t, i) || enAtributo(t, i, i + m[0].length) || /verdeDe\(\s*['"`]$/.test(linea) || /EN_VERDE\s*\?[^:;]{0,40}:\s*['"`]$/.test(linea) || /(^|[\s;{}),])\/\/|^\s*\*|\/\*/.test(linea)) continue;
    L.push([m[0], t.slice(Math.max(0, i - 50), i + m[0].length + 10).replace(/\s+/g, ' ')]); } return L; }
/** Las variables del verde, para <html class="verde">: todas las de los colores que hay en el código (se mira una vez, al arrancar) */
export function temaCss(raiz = 'src') {
  const usados = new Set(), anda = (d) => { for (const f of readdirSync(d)) { const p = d + '/' + f; if (/node_modules|\/assets$/.test(p)) continue;
    if (statSync(p).isDirectory()) anda(p); else if (/\.css$/.test(f)) pasaCss(readFileSync(p, 'utf8'), usados); else if (/\.(js|html)$/.test(f)) pasaJs(readFileSync(p, 'utf8'), usados); } };
  anda(raiz); try { pasaJs(readFileSync('index.html', 'utf8'), usados); } catch { /* sin página */ }
  return `html.verde{${varsDe(usados)}}\n${EXTRA_VERDE}\n`;
}
/** El plugin de Vite */
export default function temaVerde() {
  const VIRT = 'virtual:tema-verde.css', ID = '\0' + VIRT;
  return { name: 'tema-verde', enforce: 'pre',
    resolveId(id) { return id === VIRT ? ID : null; },
    load(id) { return id === ID ? (VERDE_ACTIVO ? temaCss() : '/* el verde de Herri Pilota, apagado: tools/tema-vite.mjs, VERDE_ACTIVO */\n') : null; },
    transform(code, id) { if (!VERDE_ACTIVO) return null; const f = id.split('?')[0]; if (!/\/src\//.test(f) || /node_modules/.test(f)) return null;
      if (/\.css$/.test(f)) { const o = pasaCss(code); return o === code ? null : { code: o, map: null }; }
      if (/\.js$/.test(f)) { const o = pasaJs(code); return o === code ? null : { code: o, map: null }; }
      return null; },
    // (EL MANDO DEL MÓVIL —public/mando, que se copia tal cual—: al acabar de compilar, su estilo pasa por la misma regla y lleva dentro sus variables;
    // movil.js pone la clase «verde» cuando el mando es de Herri Pilota)
    writeBundle(o) { if (!VERDE_ACTIVO) return; try { const f = join(o.dir || 'docs', 'mando', 'index.html'); if (!existsSync(f)) return; const h = readFileSync(f, 'utf8'), u = new Set();
        const n = h.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (_, a, css, z) => a + pasaCss(css, u) + z); if (!u.size || h.includes('id="tema-verde"')) return;
        const vars = varsDe(u);
        writeFileSync(f, n.replace(/<\/head>/i, `<style id="tema-verde">html.verde{${vars}}</style>\n</head>`)); } catch (e) { this.warn?.('tema-verde, el mando: ' + e.message); } },
    // (la página lleva dentro las variables de sus propios colores —la pantalla de carga—: salen en verde antes de que llegue el estilo del juego)
    transformIndexHtml: { order: 'pre', handler(html0) { if (!VERDE_ACTIVO) return html0; const html = html0.replace("document.documentElement.className += ' pilota';", "document.documentElement.className += ' pilota verde'; try { var tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.setAttribute('content', '#091f17'); } catch (e) { /* sin cabecera */ }"), u = new Set(), o = pasaJs(html, u); if (!u.size) return o;
      const vars = varsDe(u);
      return o.replace(/<head([^>]*)>/i, (h) => `${h}\n<style id="tema-verde">html.verde{${vars}}</style>`); } } };
}
// node tools/tema-vite.mjs [archivo]: cuántos colores se cambiarían y cuántos se quedan (sueltos) en cada archivo
if (import.meta.url === `file://${process.argv[1]}`) {
  const todo = []; const anda = (d) => { for (const f of readdirSync(d)) { const p = d + '/' + f; if (/node_modules|\/assets$/.test(p)) continue; if (statSync(p).isDirectory()) anda(p); else if (/\.(js|css)$/.test(f)) todo.push(p); } };
  if (process.argv[2]) todo.push(process.argv[2]); else anda('src');
  let si = 0, no = 0; const filas = [];
  const envuelto = (t, i) => /verdeDe\(\s*['"`]$/.test(t.slice(Math.max(0, i - 12), i));   // (ya va por verdeDe('#…'): no es un suelto)
  for (const p of todo) { const t = readFileSync(p, 'utf8'); let tot = 0; for (const m of t.matchAll(COLOR)) { const c = lee(m); if (toca(c.r, c.g, c.b) && !envuelto(t, m.index)) tot++; }
    const u = []; const o = /\.css$/.test(p) ? pasaCss(t) : pasaJs(t); const cam = (o.match(/var\(--tv[gf]?c?-/g) || []).length; si += cam; no += tot - cam; if (tot) filas.push([tot - cam, cam, p]); }
  filas.sort((a, b) => b[0] - a[0]); console.log(`se cambian ${si}; se quedan sueltos ${no}`); for (const [q, c, p] of filas.slice(0, +process.env.N || 25)) console.log(String(q).padStart(5), String(c).padStart(5), p);
  if (process.argv[2]) { const t = readFileSync(process.argv[2], 'utf8'); let n = 0; for (const m of t.matchAll(COLOR)) { const c = lee(m), i = m.index; if (toca(c.r, c.g, c.b) && !(/\.css$/.test(process.argv[2]) || enEstilo(t, i) || enAtributo(t, i, i + m[0].length) || envuelto(t, i)) && n++ < (+process.env.N || 30)) console.log('  suelto:', JSON.stringify(t.slice(Math.max(0, i - 60), i + m[0].length + 10))); } }
}
