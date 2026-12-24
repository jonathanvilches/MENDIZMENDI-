// CÓDIGO TAPADO POR UN COMENTARIO (24 dic 2026). En este código las líneas son largas y los comentarios van al final de la línea, detrás de «//». Si se
// escribe un comentario en medio de una línea, todo lo que queda detrás deja de ser código sin que nadie lo note: ni `node --check` ni el compilador avisan.
// Pasó en src/actors/glbChar.js el 23 dic: la cuenta que hace que el pie siga su sitio mientras da el paso quedó detrás de un comentario y, sin ella, el pie
// acababa lejos y daba pasos de más —uno de ellos, a tirones: tools/prueba-ritmo.mjs, R5—. Y dos veces en las pruebas, donde lo tapado era una comprobación.
// Sin gráficos: recorre src/ y las pruebas de tools/ y busca líneas con un comentario entre paréntesis seguido de algo que parece código y acaba en «;» o «}».
// Uso: node tools/comentario-tapa.mjs        Acaba con «comentario que tapa código: []» o con la lista.
import { readdirSync, readFileSync, statSync } from 'fs'; import { join } from 'path';
// (lo que se sabe y está pendiente de verlo en pantalla antes de destaparlo —llevan semanas así, del 14 y el 30 de noviembre, y destaparlas cambia lo que se
// ve en el mapa de Herriz Herri y en los frontones que se ofrecen en un torneo—: COORDINACION.md, «Peticiones»)
const PENDIENTE = new Set(['src/hub/mapa3d.js: if (c.bordeIn) c.bordeIn.opacity = 0.9 * (1 - 0.55 * c.fondo);',
  "src/hub/mapa3d.js: if (ya !== !!x._sel) { x._sel = ya; x.lab.classList.toggle('sel', ya); } if (sh !== !!x._hov) { x._hov = sh; x.lab.classList.toggle('hov', sh); }",
  "src/game/torneo.js: if (fu && !o.sedes.includes('fuera')) { o.sedes = [...o.sedes, 'fuera']; o.fuera = fu.name; o.fueraId = fu.id; }"]);
const archivos = (d, out = []) => { for (const n of readdirSync(d)) { const p = join(d, n); if (/node_modules|\.git$|^docs$/.test(n)) continue; const s = statSync(p); if (s.isDirectory()) archivos(p, out); else if (/\.(m?js)$/.test(n) && !/^_tmp/.test(n)) out.push(p); } return out; };
// (dónde empieza el comentario de la línea: el primer «//» que no está dentro de comillas ni es el de una dirección —«://»—)
const comentario = (l) => { let c = null; for (let i = 0; i < l.length - 1; i++) { const x = l[i]; if (c) { if (x === '\\') i++; else if (x === c) c = null; continue; } if (x === '"' || x === "'" || x === '`') { c = x; continue; } if (x === '/' && l[i + 1] === '/' && l[i - 1] !== ':' && l[i - 1] !== '\\') return i; } return -1; };   // («\//»: el final de una expresión regular, no un comentario)
const CODIGO = /\)\s+((?:\(|if\s*\(|for\s*\(|while\s*\(|const\s|let\s|return\b|this\.|[A-Za-z_$][\w$]*(?:\.[\w$]+|\[[^\]]*\])*\s*(?:\(|=(?!=)|\+=|-=|\*=|\|\|=|&&=|\?\?=|\+\+|--)).*[;}])\s*$/;
const mal = [], sabido = [];
// (de tools/, las pruebas y herramientas del juego: las de arriba, no las carpetas de vídeos, modelos y demás)
for (const f of [...archivos('src'), ...readdirSync('tools').filter(n => /\.mjs$/.test(n) && !/^_tmp/.test(n)).map(n => join('tools', n))]) { if (f === 'tools/comentario-tapa.mjs') continue; const L = readFileSync(f, 'utf8').split('\n');
  for (let i = 0; i < L.length; i++) { const k = comentario(L[i]); if (k < 0 || !L[i].slice(0, k).trim()) continue;   // (una línea que es toda comentario no tapa nada)
    const m = L[i].slice(k + 2).match(CODIGO); if (!m) continue; const que = `${f}: ${m[1].trim()}`;
    if (PENDIENTE.has(que)) sabido.push(`${f}:${i + 1}`); else mal.push(`${f}:${i + 1}  ${m[1].trim().slice(0, 110)}`); } }
if (sabido.length) console.log('pendiente de ver en pantalla (no cuenta):', sabido.join(', '));
console.log('comentario que tapa código:', JSON.stringify(mal, null, 1)); process.exit(mal.length ? 1 : 0);
