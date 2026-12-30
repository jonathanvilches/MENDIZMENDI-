// LO QUE SOBRA (el autor, 29 dic 2026: «una revisión de limpieza de códigos… que esté limpio, ordenado»). Busca en src, sin navegador:
//  · módulos a los que no llega ninguna página · exportaciones que no usa nadie · interruptores globalThis.__algo que nadie enciende · clases de estilo que no nombra ninguna pantalla
// Uso: node tools/sin-usar.mjs · acaba con «sin usar []». Lo que se use de una manera que esta cuenta no ve se apunta en VALE, con su porqué.
import { parseAst } from 'vite'; import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'; import { join, dirname, resolve, relative } from 'node:path';
const R = resolve(import.meta.dirname, '..'), lee = (f) => readFileSync(f, 'utf8'), rel = (f) => relative(R, f), mal = [];
const baja = (d, re, L = []) => { for (const e of readdirSync(d, { withFileTypes: true })) { const f = join(d, e.name); if (e.isDirectory()) { if (!/node_modules|^docs$|^www$|^_tmp/.test(e.name)) baja(f, re, L); } else if (re.test(e.name)) L.push(f); } return L; };
const VALE = {
  // (se abren para mirar, no para jugar)
  '__circuitoLibre': 'abre todos los torneos, para verlos en pantalla sin ganarlos',
  '__dron': 'la vista desde arriba de un frontón, para mirarlo', '__lugarLigero': 'el frontón sin sus alrededores, para medir lo que cuestan', '__pasakaGames': 'a cuántos juegos se gana la pasaka, para acabar pronto una partida de prueba',
  '__paseo': 'el mapa de Herriz Herri con su paseo de cámara también en un navegador de pruebas', '__sinVideoIsla': 'para sacar los fotogramas de los vídeos de las islas', '__sinVistaAlta': 'para sacar los fotogramas de los vídeos de las islas',
  'ROLE_NAME': 'va con las demás tablas que cambian juntas al elegir fútbol 11 o sala (futbol/rules.js, ponFormato)',
};
const src = baja(join(R, 'src'), /\.(js|mjs)$/), txt = new Map(src.map(f => [f, lee(f)]));
const util = [...baja(join(R, 'tools'), /\.(mjs|js|html|cjs)$/).filter(f => !/_tmp-/.test(f)), ...['tiendas', 'lab', 'servidor'].filter(d => existsSync(join(R, d))).flatMap(d => baja(join(R, d), /\.(mjs|js|html)$/)), ...['vite.config.js', 'index.html'].map(f => join(R, f)), ...baja(join(R, 'public'), /\.(html|js|mjs)$/)].filter(f => f !== import.meta.filename), T = util.map(lee).join('\n');
// ---- quién trae a quién
const anda = (n, f) => { if (!n || typeof n.type !== 'string') return; f(n); for (const k in n) { const c = n[k]; if (Array.isArray(c)) c.forEach(x => anda(x, f)); else if (c && typeof c === 'object') anda(c, f); } };
const llega = (de, a) => { if (!/^[./]/.test(a)) return null; a = a.replace(/[?#].*$/, ''); const b = a.startsWith('/') ? join(R, a) : resolve(dirname(de), a); return [b, b + '.js', join(b, 'index.js')].find(x => txt.has(x)) || null; };
const usa = new Map(src.map(f => [f, new Set()])), exporta = new Map(), trae = new Map();   // (usa: nombres que otros piden de ese módulo; '*' = todos)
for (const [f, t] of txt) { const E = new Map(), I = new Set(); exporta.set(f, E); trae.set(f, I); let a; try { a = parseAst(t); } catch (e) { mal.push(`${rel(f)} no se entiende: ${e.message.slice(0, 80)}`); continue; }
  const pide = (s, ...n) => { const q = llega(f, s); if (!q) return; I.add(q); n.forEach(x => usa.get(q).add(x)); };
  for (const n of a.body) {
    if (n.type === 'ImportDeclaration') pide(n.source.value, ...n.specifiers.flatMap(s => s.type === 'ImportSpecifier' ? s.imported.name : s.type === 'ImportDefaultSpecifier' ? 'default' : [...t.matchAll(new RegExp(`\\b${s.local.name}\\.(\\w+)`, 'g'))].map(m => m[1]).concat(new RegExp(`[(,=:[]\\s*${s.local.name}\\s*[),;\\]}]|\\b${s.local.name}\\[`).test(t) ? '*' : [])));
    if (n.type === 'ExportAllDeclaration') pide(n.source.value, '*');
    if (n.type === 'ExportNamedDeclaration') { if (n.source) pide(n.source.value, ...n.specifiers.map(s => s.local.name)); for (const s of n.specifiers) E.set(s.exported.name, 1); const d = n.declaration; if (d?.id) E.set(d.id.name, 1); for (const v of d?.declarations || []) anda(v.id, x => { if (x.type === 'Identifier') E.set(x.name, 1); }); }
  }
  anda(a, n => { if (n.type === 'ImportExpression' && n.source.type === 'Literal') { const q = llega(f, n.source.value); if (q) { I.add(q); const nom = [...t.matchAll(/\b\w+\b/g)].map(m => m[0]); const S = new Set(nom); usa.get(q).add('?' + f); for (const x of S) usa.get(q).add(x); } }
    if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.property.name === 'glob' && n.callee.object.type === 'MetaProperty') for (const lit of (n.arguments[0].elements || [n.arguments[0]])) { if (typeof lit.value !== 'string' || !/\.js/.test(lit.value)) continue; const re = new RegExp('^' + (lit.value.startsWith('/') ? join(R, lit.value) : resolve(dirname(f), lit.value)).replace(/[.+]/g, '\\$&').replace(/\*\*\//g, '(.*/)?').replace(/\*/g, '[^/]*').replace(/\{([^}]*)\}/g, (_, x) => `(${x.replace(/,/g, '|')})`) + '$'); for (const q of src) if (re.test(q)) { I.add(q); usa.get(q).add('*'); } } });
}
// ---- desde las páginas y desde lo que nombran las herramientas
const vivos = new Set(), entra = (f) => { if (!f || vivos.has(f)) return; vivos.add(f); for (const q of trae.get(f)) entra(q); };
for (const f of src) { const r = rel(f); if (T.includes(r) || T.includes(r.replace(/^src\//, './src/')) || T.includes('/' + r)) entra(f); }
for (const f of src) if (!vivos.has(f)) mal.push(`${rel(f)}: no llega ninguna página`);
const nomT = new Set(T.match(/\b[A-Za-z_$][\w$]*\b/g));
for (const [f, E] of exporta) { if (!vivos.has(f)) continue; const U = usa.get(f); if (U.has('*')) continue; for (const n of E.keys()) if (!U.has(n) && !nomT.has(n) && !VALE[n]) mal.push(`${rel(f)}: ${n} se exporta y no lo usa nadie`); }
// ---- interruptores: los que se leen y nadie enciende
const todo = [...txt.values()].join('\n'), pone = new Set([...todo.matchAll(/(?:globalThis|window|self)\.(__[A-Za-z]\w*)\s*(?:\|\||&&|\?\?|[-+*/])?=(?![=>])/g)].map(m => m[1])), comi = new Set([...todo.matchAll(/['"`](__[A-Za-z]\w*)['"`]/g)].map(m => m[1])), visto = new Set();
for (const [f, t] of txt) for (const m of t.matchAll(/(?:globalThis|window|self)\.(__[A-Za-z]\w*)/g)) { const n = m[1]; if (visto.has(n) || pone.has(n) || comi.has(n) || nomT.has(n) || VALE[n]) continue; visto.add(n); mal.push(`${rel(f)}: ${n} se mira y nadie lo enciende`); }
// ---- estilos
const pal = new Set((todo + T).match(/[A-Za-z][\w-]*/g)), pre = new Set([...(todo + T).matchAll(/([A-Za-z][\w-]*-)(?:\$\{|['"`]\s*\+)/g), ...(todo + T).matchAll(/([A-Za-z]\w*)\$\{/g), ...(todo + T).matchAll(/['"`\s]([A-Za-z][\w-]*)['"`]\s*\+/g)].map(m => m[1]).filter(p => p.length > (p.endsWith('-') ? 1 : 2)));
for (const f of baja(join(R, 'src'), /\.css$/)) { const t = lee(f).replace(/\/\*[\s\S]*?\*\//g, ''), C = new Set([...t.replace(/\{[^{}]*\}/g, '{}').matchAll(/\.([A-Za-z][\w-]*)/g)].map(m => m[1])), no = [...C].filter(c => !pal.has(c) && ![...pre].some(p => c.startsWith(p)) && !VALE[c]); if (no.length) mal.push(`${rel(f)}: clases que no nombra ninguna pantalla: ${no.join(' ')}`); }
if (process.env.LISTA) console.log(mal.join('\n'));
console.log('sin usar', mal.length ? JSON.stringify(mal.map(x => x.slice(0, 200)).slice(0, 12)) + (mal.length > 12 ? ` y ${mal.length - 12} más` : '') : '[]'); process.exit(mal.length ? 1 : 0);
