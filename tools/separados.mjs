// LOS DOS JUEGOS, CADA UNO CON LO SUYO (sin navegador). El autor, 22 dic 2026: «Hay que desvincular un juego de otro», «recuerda separa los dos
// juegos». Los dos se abren desde la misma dirección y el navegador les da el mismo cajón para guardar: con la misma marca delante, uno leía
// y cambiaba lo del otro. Vigila que todo lo que se guarda pase por clave() (src/util/clave.js), que pone la marca de cada juego:
//  · ninguna clave del navegador (localStorage, sessionStorage) escrita a mano con la marca de un juego, en src/ y en index.html
//  · index.html pone la marca antes que nada y le da a Herri Pilota la partida que ya había
// Lo que se ve —cada juego con su partida, y Herri Pilota sin nombrar al otro— lo prueba prueba-carga (C4).
// Uso: node tools/separados.mjs        Acaba con «separados: todo correcto» o con las líneas «FALLO …».
import { readFileSync, readdirSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'); let mal = 0, n = 0; const fallo = (t) => { mal++; console.log('FALLO ' + t); };
// (las que son de los dos a propósito: la marca, el código para pasar la partida de un móvil a otro, el aviso de quién es el móvil que hace de
// mando —senal.js, y llamada.js y movil.js, que son la página del móvil: una sola app para los dos juegos, con el móvil apuntado una vez— y la caja de imágenes ya descargadas)
const LIBRES = /src\/(util\/(clave|traspaso|store)|web\/(sw|todo)|mando\/(senal|llamada|movil))\.js$/;
const sinNotas = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[\s;{}(,])\/\/.*$/gm, '$1');
for (const f of readdirSync(join(R, 'src'), { recursive: true }).filter(f => /\.js$/.test(f)).map(f => 'src/' + String(f).replace(/\\/g, '/'))) { const t = sinNotas(readFileSync(join(R, f), 'utf8')); n += (t.match(/\bclave\(/g) || []).length;
  if (LIBRES.test(f)) continue;
  t.split('\n').forEach((l, i) => {
    if (/(local|session)Storage\s*\??\.?\s*(\??\.(get|set|remove)Item\(|\[)\s*['"`]/.test(l)) fallo(`${f}:${i + 1}: guarda en el navegador sin clave()`);
    // (y tampoco con el nombre a secas guardado antes en una constante —27 dic 2026: las tres de pelota/estiloPelotari.js, K, KC y KT, eran así y se le
    // escapaban a la línea de arriba: las mismas para los dos juegos y para todos los perfiles—)
    for (const m of l.matchAll(/(?:local|session)Storage\s*\??\.(?:get|set|remove)Item\(\s*([A-Za-z_$][\w$]*)\s*[,)]/g)) if (new RegExp('(?:\\b(?:const|let|var)\\s+|,\\s*)' + m[1].replace(/\$/g, '\\$') + '\\s*=\\s*[\'"`][a-z][a-z0-9-]{2,}[\'"`]').test(t)) fallo(`${f}:${i + 1}: guarda en el navegador con «${m[1]}», un nombre a secas, sin clave()`);
    for (const m of l.matchAll(/['"`](herrizherri|herripilota)-([a-z0-9-]*)['"`]?/g)) { if (/^(voz|cubre|web|trinquete)$/.test(m[2])) continue; fallo(`${f}:${i + 1}: «${m[1]}-${m[2]}» a mano, sin clave()`); } }); }
if (n < 90) fallo(`solo ${n} claves pasan por clave(): se han vuelto a escribir a mano`);
// (28 dic 2026: antes de «partida-propia» va, a propósito, «almacen» —si el navegador no deja guardar, pone uno de mentira, y «partida-propia» ya lo necesita—. No lee nada
// de ninguna partida: solo prueba si se puede, con getItem('x'). Eso es lo que se mira; los comentarios no cuentan)
const h0 = readFileSync(join(R, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, ''), alm = h0.match(/<script id="almacen">([\s\S]*?)<\/script>/), h = alm ? h0.replace(alm[0], '') : h0, pp = h.indexOf('id="partida-propia"'), prim = h.search(/localStorage/);
if (!alm) fallo('index.html ya no lleva «almacen»: con el guardado bloqueado por el navegador, el juego no se abre');
else { if (h0.indexOf(alm[0]) > h0.indexOf('id="partida-propia"')) fallo('«almacen» va después de «partida-propia»: con el guardado bloqueado, «partida-propia» falla'); const lee = [...alm[1].matchAll(/\.(?:getItem|setItem|removeItem)\(([^)]*)\)/g)].map(m => m[1]); if (lee.some(k => k !== "'x'") || /herripilota-|herrizherri-/.test(alm[1])) fallo(`«almacen» toca lo guardado (${lee.join(', ')}): solo puede probar si se puede guardar`); }
if (pp < 0) fallo('index.html ya no lleva «partida-propia»'); else if (prim >= 0 && prim < pp) fallo('index.html lee lo guardado antes de «partida-propia»');
h.split('\n').forEach((l, i) => { if (/(local|session)Storage\.(get|set|remove)Item\(\s*'herri(zherri|pilota)-/.test(l)) fallo(`index.html:${i + 1}: clave a mano, sin __MARCA__`); });
console.log(mal ? `separados: FALLOS: ${mal}` : `separados: todo correcto (${n} usos de clave())`); process.exit(mal ? 1 : 0);
