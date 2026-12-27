// PALABRAS QUE EL AUTOR NO QUIERE EN LOS TEXTOS DEL JUEGO (27 dic 2026: «no quiero que utilices nombres como aparato, puedes utilizar nombres como dispositivo»).
// Y las que salieron en la auditoría de ese día: «highlights», en inglés, en el final del partido.
// Mira los TEXTOS que ve el jugador —las cadenas de los .js, el texto de los .html, las cadenas de los .css, los .json y las fichas de las tiendas—, no los
// comentarios ni los nombres del código, y falla si encuentra una palabra vetada. Sin navegador; va dentro de tools/errores-fijos.mjs. Acaba con
// «textos: todo correcto».   node tools/textos-fijos.mjs [palabra] [carpetas…]  → con una palabra, solo busca y lista (para repasar a mano)
import { readFileSync, readdirSync, statSync } from 'node:fs'; import { join } from 'node:path';
export const archivos = (d, out = []) => { let s; try { s = statSync(d); } catch { return out; } if (!s.isDirectory()) { out.push(d); return out; }
  for (const n of readdirSync(d)) { if (/^(node_modules|\.git|docs|www|assets)$/.test(n)) continue; archivos(join(d, n), out); } return out; };
// (las cadenas de un JS, con su línea: fuera comentarios, expresiones regulares y código)
export function cadenasJS(src) {
  const out = []; let i = 0, linea = 1; const n = src.length; let ult = '';
  const pila = [];   // (plantillas abiertas: dentro de ${ … } vuelve a ser código hasta su } )
  let llaves = 0;
  const cadena = (q) => { const l0 = linea; let t = ''; i++; while (i < n) { const c = src[i]; if (c === '\\') { t += src[i + 1] ?? ''; if (src[i + 1] === '\n') linea++; i += 2; continue; } if (c === '\n') linea++; if (c === q) { i++; break; } t += c; i++; } out.push([l0, t]); ult = 'x'; };
  const plantilla = () => { const l0 = linea; let t = ''; while (i < n) { const c = src[i]; if (c === '\\') { t += src[i + 1] ?? ''; i += 2; continue; } if (c === '\n') linea++; if (c === '`') { i++; out.push([l0, t]); ult = 'x'; return; } if (c === '$' && src[i + 1] === '{') { i += 2; out.push([l0, t]); pila.push(llaves); llaves = 0; return; } t += c; i++; } out.push([l0, t]); };
  while (i < n) { const c = src[i], d = src[i + 1];
    if (c === '\n') { linea++; i++; continue; }
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') linea++; i++; } i += 2; continue; }
    if (c === '"' || c === "'") { cadena(c); continue; }
    if (c === '`') { i++; plantilla(); continue; }
    if (c === '{') { llaves++; ult = c; i++; continue; }
    if (c === '}') { if (llaves === 0 && pila.length) { llaves = pila.pop(); i++; plantilla(); continue; } llaves--; ult = c; i++; continue; }
    if (c === '/' && (ult === '' || /[(,=:[!&|?{};+\-*%<>~^]/.test(ult) || /\b(return|typeof|case|in|of|do|else|void)$/.test(src.slice(Math.max(0, i - 8), i).trimEnd()))) {
      i++; let clase = false; while (i < n && src[i] !== '\n') { const x = src[i]; if (x === '\\') { i += 2; continue; } if (x === '[') clase = true; else if (x === ']') clase = false; else if (x === '/' && !clase) { i++; break; } i++; } ult = 'x'; continue; }
    if (!/\s/.test(c)) ult = c; i++; }
  return out;
}
export function textosDe(p) {
  const src = readFileSync(p, 'utf8'), out = [];
  const lineaDe = (pos, s = src) => s.slice(0, pos).split('\n').length;
  if (/\.(js|mjs)$/.test(p)) return cadenasJS(src);
  if (/\.html?$/.test(p)) { let s = src.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
    s = s.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (m, js, pos) => { const l0 = lineaDe(pos, s); for (const [l, t] of cadenasJS(js)) out.push([l0 + l - 1, t]); return m.replace(/[^\n]/g, ' '); });
    s = s.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, (m) => m.replace(/[^\n]/g, ' '));
    s.split('\n').forEach((t, k) => { if (t.trim()) out.push([k + 1, t]); }); return out; }
  if (/\.css$/.test(p)) { const s = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')); for (const m of s.matchAll(/(["'])((?:\\.|(?!\1).)*)\1/g)) out.push([lineaDe(m.index, s), m[2]]); return out; }
  src.split('\n').forEach((t, k) => { if (t.trim()) out.push([k + 1, t]); }); return out;
}
// (cada veto: la palabra que no y la que sí)
export const VETADAS = [[/\baparatos?\b/i, '«dispositivo»'], [/(?<![-\w])highlights?(?![-\w])/i, '«lo mejor» (el juego habla en castellano y en euskera, no en inglés)']];
const DONDE = ['src', 'public', 'index.html', 'tiendas/fichas', 'tiendas/privacidad', 'tiendas/LEEME.md'], VALE = /\.(js|mjs|html?|css|json|md|txt|webmanifest)$/;
if (process.argv[1].endsWith('textos-fijos.mjs')) {
  const suelta = process.argv[2] ? [[new RegExp(process.argv[2], 'i'), '']] : null, carpetas = process.argv.slice(3).length ? process.argv.slice(3) : DONDE; let n = 0;
  for (const d of carpetas) for (const p of archivos(d)) { if (!VALE.test(p)) continue; for (const [l, t] of textosDe(p)) for (const [re, mejor] of suelta || VETADAS) if (re.test(t)) { n++; const k = t.search(re);
    console.log(`${suelta ? '' : 'FALLO '}${p}:${l}: …${t.slice(Math.max(0, k - 70), k + 60).replace(/\s+/g, ' ')}…${mejor ? ' → ' + mejor : ''}`); } }
  if (suelta) console.log('total', n); else { console.log(n ? `textos: ${n} con una palabra vetada` : 'textos: todo correcto'); process.exit(n ? 1 : 0); }
}
