// Vigila que «cuál es la ventana de encima» se decida en un solo sitio, src/ui/encima.js (28 dic 2026, ERRORES-FIJOS 151): cada pantalla lo miraba por su cuenta
// —la última .lg-root de la página— y con el menú preparándose por detrás de la portada ni «atrás» ni Escape cerraban Ajustes. Uso: node tools/encima-fija.mjs
import { readFileSync, readdirSync } from 'fs';
const L = (d) => readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === 'assets' ? [] : e.isDirectory() ? L(`${d}/${e.name}`) : /\.js$/.test(e.name) ? [`${d}/${e.name}`] : []), mal = [];
for (const f of L('src')) { if (f.endsWith('ui/encima.js')) continue; readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (/querySelectorAll\([^)]*\.lg-root[^)]*\)\]?\)?\s*(\.at\(-1\)|\.pop\(\)|\.slice\(-1\))/.test(l)) mal.push(`${f}:${i + 1}: mira por su cuenta qué ventana está encima (ventanaEncima, src/ui/encima.js)`); }); }
if (!/ventanaEncima/.test(readFileSync('src/web/atras.js', 'utf8'))) mal.push('src/web/atras.js: no usa ventanaEncima');
if (!/montadaDebajo\(\)/.test(readFileSync('src/main.js', 'utf8'))) mal.push('src/main.js: el menú se da por listo con cualquier ventana (montadaDebajo)');
console.log('encima', JSON.stringify(mal)); process.exit(mal.length ? 1 : 0);
