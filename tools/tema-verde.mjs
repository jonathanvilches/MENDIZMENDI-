// LA LISTA DE LOS MORADOS DEL CÓDIGO Y SU VERDE (la regla está en src/ui/temaVerde.js; el compilador la aplica con tools/tema-vite.mjs).
// Uso: node tools/tema-verde.mjs [cuántos] [tabla.html]   lista los colores morados, rosas y colorados del código, de más a menos usado, con su verde;
//      con un segundo argumento, además, escribe una página con las muestras para verlas.
import { verde, esMorado, esColorado, hex } from '../src/ui/temaVerde.js';
export { verde, esMorado, esColorado, hex };
if (import.meta.url === `file://${process.argv[1]}`) {
  const { readFileSync, readdirSync, statSync, writeFileSync } = await import('fs'); const cuenta = new Map();
  const anda = (d) => { for (const f of readdirSync(d)) { const p = d + '/' + f; if (/node_modules|\/assets$/.test(p)) continue; if (statSync(p).isDirectory()) anda(p); else if (/\.(js|css|html)$/.test(f)) {
    const t = readFileSync(p, 'utf8'); for (const m of t.matchAll(/#([0-9a-fA-F]{6})\b|rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/g)) { const c = m[1] ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)) : [+m[2], +m[3], +m[4]]; if (esMorado(...c) || esColorado(...c)) cuenta.set(hex(c), (cuenta.get(hex(c)) || 0) + 1); } } } };
  anda('src'); const L = [...cuenta].sort((a, b) => b[1] - a[1]);
  console.log(`${L.length} colores morados o rosas, ${L.reduce((a, x) => a + x[1], 0)} apariciones`);
  for (const [c, n] of L.slice(0, +process.argv[2] || 30)) console.log(String(n).padStart(5), c, '→', hex(verde(...[1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)))));
  if (process.argv[3]) writeFileSync(process.argv[3], `<body style="margin:0;background:#111;font:12px monospace;color:#fff"><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:10px">${L.slice(0, 120).map(([c, n]) => { const v = hex(verde(...[1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)))); return `<div style="display:grid;grid-template-columns:1fr 1fr;height:44px;border:1px solid #333"><div style="background:${c};padding:3px">${c}<br>${n}</div><div style="background:${v};padding:3px">${v}</div></div>`; }).join('')}</div></body>`);
}
