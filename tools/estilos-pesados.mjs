// ESTILOS QUE HACEN REPASAR LA PÁGINA ENTERA (28 dic 2026). Al acabar cada tanto, la imagen se paraba de 8 a 20 ms: no era el juego, era el navegador. Una regla
// de estilo con «:has(…)» que acaba apuntando a cualquier cosa —«> *», «> :last-child», «> :not(.x)», «> span»— le obliga a repasar la página entera, con sus
// siete mil reglas, cada vez que se pone o se quita una pieza en cualquier sitio: el tanteo, un rótulo, un aviso. Había cuatro; dos, de un diseño que ya no está.
// La forma buena: una clase puesta desde el código («.pel-root.con-toss > …»), o que lo de la derecha tenga su clase. En la propia pieza («label:has(input)») no pesa.
// Sin gráficos: recorre los estilos de src/ —los .css y los que van dentro del código— y public/mando. La medida en pleno partido, en tools/prueba-fluido.mjs, U7.
// Uso: node tools/estilos-pesados.mjs [carpeta]        Acaba con «estilos pesados: []» o con la lista.
import { readdirSync, readFileSync, statSync, existsSync } from 'fs'; import { join } from 'path';
const R = process.argv[2] || '.', archivos = (d, out = []) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) archivos(p, out); else if (/\.(css|js|html)$/.test(n)) out.push(p); } return out; };
// (por comas o por huecos, pero solo los de fuera de los paréntesis)
const corta = (s, es) => { const out = []; let d = 0, c = ''; for (const x of s) { if (x === '(' || x === '[') d++; if (x === ')' || x === ']') d--; if (d === 0 && es(x)) { out.push(c); c = ''; } else c += x; } out.push(c); return out; };
// (lo que no dice a qué pieza apunta: sin clase, sin nombre y sin atributo, o una etiqueta de las que hay por todas partes)
const SUELTA = /^(\*|span|small|i|b|em|p|div|a|button|li|svg|img|path|s|u|strong)?$/, sinFiltros = (k) => { let a; do { a = k; k = k.replace(/::?[\w-]+\((?:[^()]|\([^()]*\))*\)/g, (m) => (/^:(is|where)\(/.test(m) && /[.#[]/.test(m) ? '.x' : '')); } while (k !== a); return k.replace(/::?[\w-]+/g, ''); };
const mal = [];
for (const f of [...archivos(join(R, 'src')), ...(existsSync(join(R, 'public/mando')) ? archivos(join(R, 'public/mando')) : [])]) { const T = readFileSync(f, 'utf8'); if (!T.includes(':has(')) continue;
  const s = T.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  for (const m of s.matchAll(/([^{}`;]*:has\([^{}`;]*)\{/g)) for (const q of corta(m[1], (x) => x === ',')) { if (!q.includes(':has(')) continue;
    const P = corta(q.trim(), (x) => /[\s>+~]/.test(x)).filter(Boolean), k = P[P.length - 1]; if (k.includes(':has(') || !SUELTA.test(sinFiltros(k))) continue;
    mal.push(`${f}:${s.slice(0, m.index + m[1].indexOf(q.trim())).split('\n').length}  ${q.trim().replace(/\s+/g, ' ').slice(0, 150)}`); } }
console.log('estilos pesados:', JSON.stringify(mal, null, 1)); process.exit(mal.length ? 1 : 0);
