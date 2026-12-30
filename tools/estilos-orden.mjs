// LAS HOJAS DE ESTILO, POR UN SOLO SITIO Y SIEMPRE EN EL MISMO ORDEN (30 dic 2026). Cada pantalla ponía la suya por su cuenta al final de la cabecera y, cuando dos reglas
// pesan igual, manda la que va después: Ajustes salía con una separación entrando desde la portada y con otra tras pasar por el menú. Ahora las pone todas src/ui/estilo.js.
//  · nadie más crea una hoja de estilo en la página (la del dibujo de la anatomía va en otro documento, el suyo);
//  · se abran las pantallas en el orden que se abran, las hojas quedan colocadas igual: las comunes antes que las de cada pantalla;
//  · y las comunes que nombra la lista existen de verdad.
// Uso: node tools/estilos-orden.mjs · acaba con «orden de estilos []»
import { readFileSync, readdirSync } from 'node:fs';
const SRC = new URL('../src/', import.meta.url), mal = [], todo = [];
const mira = (d) => { for (const f of readdirSync(new URL(d, SRC), { withFileTypes: true })) if (f.isDirectory()) { if (f.name !== 'assets') mira(`${d}${f.name}/`); } else if (f.name.endsWith('.js')) todo.push([d + f.name, readFileSync(new URL(d + f.name, SRC), 'utf8')]); };
mira('');
const puestas = new Set();
for (const [f, s] of todo) { if (f === 'ui/estilo.js') continue; for (const m of s.matchAll(/ponEstilo\('([\w-]+)'/g)) puestas.add(m[1]);
  for (const m of s.matchAll(/(\w+)\.createElement\(['"`]style['"`]\)/g)) if (!(f === 'ui/anatomia.js' && m[1] === 'd')) mal.push(`${f}: pone una hoja de estilo por su cuenta (se pone con ponEstilo, de ui/estilo.js)`); }
const comunes = [.../COMUNES = \[([^\]]+)\]/.exec(readFileSync(new URL('ui/estilo.js', SRC), 'utf8'))[1].matchAll(/'([\w-]+)'/g)].map(m => m[1]);
for (const c of comunes) if (!puestas.has(c)) mal.push(`la hoja común «${c}» de la lista no la pone nadie`);
// (una cabecera de mentira, con lo justo, y las hojas llegando en órdenes distintos)
const cabecera = () => { const L = []; return { L, querySelectorAll: () => L.slice(), insertBefore: (e, r) => { L.splice(r ? L.indexOf(r) : L.length, 0, e); } }; };
const { ponEstilo } = await import(new URL('ui/estilo.js', SRC)), todas = [...comunes, 'aj-css'], ordenes = [todas, todas.slice().reverse(), ['aj-css', 'lg-css', 'pt-css', ...todas]];
for (const o of ordenes) { const h = cabecera(); globalThis.document = { head: h, createElement: () => ({ dataset: {} }), getElementById: (id) => h.L.find(e => e.id === id) || null };
  for (const id of o) ponEstilo(id, ''); const sale = h.L.map(e => e.id).join(' '); if (sale !== todas.join(' ')) mal.push(`llegando así: ${o.slice(0, 4).join(', ')}…, quedan colocadas: ${sale}`); }
console.log(`${puestas.size} hojas de estilo`); console.log('orden de estilos', JSON.stringify(mal)); process.exit(mal.length ? 1 : 0);
