import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, symlinkSync, rmSync, copyFileSync, cpSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';
import { splashLinks } from './src/web/splash.js';
import temaVerde, { VERDE_ACTIVO } from './tools/tema-vite.mjs';   // (Herri Pilota en verde sin tocar Herriz Herri: cada morado escrito en un estilo pasa a ser una variable)
// (los colores con los que arranca Herri Pilota —el fondo de la portada mientras carga, la barra del navegador—: los morados de siempre; en verde, si se enciende)
const INICIO = VERDE_ACTIVO ? ['#1c4f3c', '#091f17', '#030c08'] : ['#3a1556', '#12061f', '#06020c'];

// Dos compilaciones:
//  · normal (npx vite build): un solo archivo con todo dentro (dist/index.html → HERRIZHERRI-jugar.html), para ordenador
//  · web (WEB=1 npx vite build): la que se publica en docs/ para jugar desde el navegador, sobre todo en el móvil. La
//    página es pequeña y cada modelo, textura o sonido es un archivo aparte que solo se descarga cuando hace falta y
//    queda guardado (caché del navegador y de la app instalada): menos memoria, arranque rápido y juego sin conexión.
// ARTEFACTO=1 npx vite build: la web, pero para publicarla como artefacto de Claude (dist-artefacto/, tools/artefacto.mjs).
// Un artefacto admite como mucho 511 archivos y la web tiene casi 1.800 (cada imagen en dos o tres tamaños): aquí cada
// imagen grande va una sola vez (las láminas, a 2560; leyendas y cimas, a 2560) y las pequeñas y repetidas (iconos,
// escudos, sellos, la copia de 640 de cada lámina…) van dentro del código, en bloques aparte de menos de 16 MB
const AF = !!process.env.ARTEFACTO;
// TIENDA=1 npx vite build: la app de las tiendas (App Store y Google Play): la web de Herri Pilota sola, en tiendas/www, para
// empaquetarla con Capacitor (tiendas/LEEME.md y tiendas/preparar-web.mjs, que la compila y le quita lo que es de Herriz Herri).
// Con __TIENDA__: leyendas inventadas (data/leyendas.js), su portada (web/pilota.js), sin service worker ni avisos de versión
// nueva (main.js) y con la envoltura nativa (web/nativo.js: pausa al salir, botón atrás, vibración, pantalla encendida)
const TIENDA = !!process.env.TIENDA;
const WEB = !!process.env.WEB || AF || TIENDA;
// las fotos de la flora, las láminas y los animales de la fauna: grandes en la web y en el servidor de pruebas; más ligeras
// en el archivo único (los animales: 1280 px en la web y 512 en el archivo único; las miniaturas, de 256 en los dos)
// (los escudos: los de 512 en todas partes y, en la web, los de 1024 para la ficha; las casas y los oficios, de 512 en la web, de 192 en el ligero y de 96 en el archivo único,
// que no tiene sitio para más (con conexión suben a los de la web); los emblemas de los equipos, de 512 en la web y de 256 en el archivo único)
// (las leyendas: en la web, las de 768 para el libro y las de 1536 para el relato; en el archivo único, solo las de 640)
// (las cimas: en la web, las de 1024 para las tarjetas y las de 1536 para el buzón de cumbre; en el archivo único, solo las
// de 320, porque las grandes no caben en sus 30 MB)
// (los personajes de Navarra: en la web, los de 1536; en el archivo único, los de 320)
// (las tradiciones: en la web, las de 1536; en el archivo único, las de 320)
// (los iconos 3D: en la web, los de 256 px de src/assets/icons3d/256 (y los de 512 y 1024 para cuando se ven grandes); en el
// archivo único, los de 128 de icons3d/128. Los escudos del armorial:
// en la web los de 512 y 1024; en el archivo único los de 256 (la serie de octubre de 2026 a 512 pesa 2,7 MB y no cabe), que
// con conexión suben a 512 o 1024 por src/web/hd.js)
// (los pelotaris del autor: en la web, los de 512 en azul y en rojo; en el archivo único, los de 256 en rojo y la
// camiseta azul suelta, que se pone encima; en la web, además, los de 1024 para la pantalla VS; los sellos de comarca: 512
// en la web y 176 en el archivo único)
// (los jugadores de fútbol del autor: solo en la web, a 1024; en el archivo único, las camisetas dibujadas)
// (el retrato grande de los personajes para el perfil, de 512 × 768: solo en la web, en src/assets/meshy/portraits/web)
// (el relieve fino de cada comarca del mapa del inicio, src/assets/relieve/hd: solo en la web, a 28 y a 56 m; el archivo
// único lo pide a ella con conexión, y el artefacto lleva el de 28 m dentro del código, en un bloque aparte)
// (MINI=1 con el servidor de pruebas: carga lo mismo que el archivo único, para probarlo)
// (LOS CRÉDITOS DE HERRI PILOTA, CON LO SUYO Y NADA MÁS —29 dic 2026—: web/pilotaLegal.js llevaba dentro el registro entero de licencias, con los mapas de
// los pueblos de Herriz Herri y las notas de trabajo. Ahora, solo las filas que enseña: las fotos de los frontones y las tarjetas de campeonato)
const registroPilota = { name: 'registro-pilota', enforce: 'pre', load(id) { if (!id.endsWith('registro-licencias.csv?fotos')) return null;
  return 'export default ' + JSON.stringify(readFileSync(id.replace(/\?fotos$/, ''), 'utf8').split('\n').filter(l => /^(Foto de frontón|Tarjeta de campeonato):/.test(l)).join('\n')) + ';'; } };
// (LA APP DE LAS TIENDAS, SIN LOS MAPAS DE HERRIZ HERRI —29 dic 2026—: los pueblos de verdad, el mapa del inicio y sus créditos están hechos con OpenStreetMap, cuya
// licencia obliga a nombrarlo. Herri Pilota no los usa, y la app los llevaba dentro sin nombrarlos. Lo comprueba tiendas/preparar-web.mjs)
const SIN_MAPAS = [[/\/src\/hub\/mapa3d\.js$/, 'export const mapa3d = () => null;'], [/\/src\/data\/reales\/plantas\.json$/, '{}'],
  [/\/src\/data\/reales\/index\.js$/, "export const REAL_IDS = [], MAPA_IDS = [], ATRIBUCION = '', realEnabled = () => false, loadMapa = async () => null, loadReal = async () => null;"]];
const sinMapas = { name: 'sin-mapas', enforce: 'pre', load(id) { return SIN_MAPAS.find(([re]) => re.test(id))?.[1] ?? null; },
  transform(code, id) { return /\/src\/(hub\/hub|data\/eu)\.js$/.test(id) ? code.split('\n').filter(l => !/^\s*(<li>|').*OpenStreetMap/.test(l)).join('\n') : null; } };
const FOTOS = WEB || (!process.argv.includes('build') && !process.env.MINI) ? 'web' : 'mini';
// en el archivo único (el que se abre en el móvil con Sitecase), los modelos 3D van comprimidos con gzip (casi un
// tercio menos) y los personajes de Meshy con la textura a 1024 px (tools/meshy-textura.mjs); src/util/glb.js los
// descomprime al cargarlos. La web y el servidor de pruebas siguen con los modelos tal cual y la textura de 2048 px
const MINI = FOTOS === 'mini';
// LIGERO=1 npx vite build: archivo único aún más pequeño (unos 6 MB menos) con los personajes de Meshy en su versión
// ligera (src/assets/meshy/lod: un tercio de triángulos y textura de 512 px), para visores que no abren el normal
const MESHY_FULL = MINI ? (process.env.LIGERO ? './src/assets/meshy/lod' : './src/assets/meshy-1024') : './src/assets/meshy';
// (las chicas: lo que cambia de cada modelo, a la misma resolución que el modelo de esa versión: src/actors/chicas.js)
const CHICAS = MINI ? (process.env.LIGERO ? './src/assets/chicas/lod' : './src/assets/chicas/1024') : './src/assets/chicas/web';
// (y las láminas a 1024 en vez de 640, tools/laminas-movil.mjs: en el móvil tumbado, sin conexión, la portada a todo el ancho
// se veía borrosa; con los personajes sencillos caben, y en el archivo único completo no)
const LAMINAS = MINI && process.env.LIGERO ? 'movil' : FOTOS;
// (el gzip lo hace zopfli, @gfx/zopfli: el mismo formato, pero alrededor de un 1 % más pequeño, y en el archivo único cada
// KB cuenta. Tarda, así que cada resultado se guarda por el hash de lo comprimido en node_modules/.cache/zopfli y las
// compilaciones siguientes lo reutilizan; si zopfli faltara, el gzip normal al máximo)
const ZCACHE = './node_modules/.cache/zopfli';
async function gzipMejor(buf) {
  const f = `${ZCACHE}/${createHash('sha1').update(buf).digest('hex')}.gz`;
  if (existsSync(f)) return readFileSync(f);
  let out;
  try { const { gzipAsync } = await import('@gfx/zopfli'); out = Buffer.from(await gzipAsync(buf, { numiterations: 15 })); } catch (e) { out = gzipSync(buf, { level: 9 }); }
  mkdirSync(ZCACHE, { recursive: true }); writeFileSync(f, out); return out;
}
// (también los parches de las chicas: src/util/glb.js bytesDe los descomprime igual)
const glbGzip = { name: 'glb-gzip', enforce: 'pre', async load(id) {
  if (!/\.(glb|parche)\?url$/.test(id)) return;
  return `export default ${JSON.stringify('data:application/gzip;base64,' + (await gzipMejor(readFileSync(id.replace(/\?url$/, '')))).toString('base64'))}`;
} };
// En el archivo único, además, el código del juego va comprimido con gzip (un tercio de lo que ocupa: deja sitio dentro
// de los 30 MB de Sitecase), y también la hoja de estilos. Solo el texto: las imágenes, sonidos y modelos que lleva dentro ya van comprimidos y en
// base64 no ganarían nada, así que se sacan aparte (cada «data:…» del código pasa a ser __hzD[n], y sus textos van en
// un bloque de texto). Al abrirlo, un cargador pequeño lo descomprime con el fflate de three.js (el mismo que abre los
// modelos 3D del archivo único) y lo ejecuta como el módulo que era
const jsGzip = { name: 'js-gzip', enforce: 'post', async writeBundle(out) {
  const f = join(out.dir, 'index.html'); let html = readFileSync(f, 'utf8');
  const re = /<script type="module" crossorigin>([\s\S]*?)<\/script>\n?/, m = html.match(re); if (!m) return;
  // (los «data:…» se buscan en el árbol del código: solo los textos sueltos, no los que van dentro de otro texto o de
  // una plantilla con más cosas, ni los que hacen de nombre de una propiedad)
  const src = m[1], datos = [], cortes = [], { parseAst } = await import('rolldown/parseAst');
  const walk = (n, padre) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { for (const x of n) walk(x, padre); return; }
    // (el minificador los escribe entre comillas o como plantilla sin nada dentro: `data:…`)
    const v = n.type === 'Literal' ? n.value : n.type === 'TemplateLiteral' && !n.expressions.length && padre?.type !== 'TaggedTemplateExpression' ? n.quasis[0]?.value.cooked : null;
    if (typeof v === 'string' && /^data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+$/.test(v) && !(padre?.type === 'Property' && padre.key === n && !padre.computed) && !/^(Import|Export)/.test(padre?.type || '')) { cortes.push({ start: n.start, end: n.end, value: v }); return; }
    for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') walk(n[k], n);
  };
  walk(parseAst(src), null);
  let code = '', at = 0;
  for (const n of cortes.sort((a, b) => a.start - b.start)) { code += src.slice(at, n.start) + `__hzD[${datos.length}]`; datos.push(n.value); at = n.end; }
  code += src.slice(at);
  // (la hoja de estilos, igual: sus fuentes en base64 van con los demás datos y el resto, comprimido; el cargador la pone
  // en su sitio antes de arrancar el código. Hasta entonces solo se ve la portada, que lleva su propio estilo)
  const reCss = /<style rel="stylesheet" crossorigin>([\s\S]*?)<\/style>/, mc = html.match(reCss);
  const css = mc ? mc[1].replace(/data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+/g, (d) => `@@hzD${datos.push(d) - 1}@@`) : '';
  if (mc) html = html.replace(reCss, () => '<style id="hz-estilo"></style>');
  const { rolldown } = await import('rolldown');
  const b = await rolldown({ input: 'cargador', logLevel: 'silent', plugins: [{ name: 'cargador', resolveId: (id) => (id === 'cargador' ? id : null), load: (id) => (id !== 'cargador' ? null : `
    import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';
    const el = (id) => document.getElementById(id), abre = (id) => { const z = atob(el(id).textContent), u = new Uint8Array(z.length);
      for (let i = 0; i < z.length; i++) u[i] = z.charCodeAt(i);
      el(id).remove(); return new TextDecoder().decode(gunzipSync(u)); };
    window.__hzD = el('hz-datos').textContent.split('\\n');
    if (el('hz-css')) el('hz-estilo').textContent = abre('hz-css').replace(/@@hzD(\\d+)@@/g, (_, i) => window.__hzD[i]);
    const s = document.createElement('script'); s.type = 'module'; s.textContent = abre('hz-codigo');
    el('hz-datos').remove(); document.body.appendChild(s);`) }] });
  const cargador = (await b.generate({ format: 'iife', minify: true })).output[0].code.trim();
  const gz = (await gzipMejor(Buffer.from(code))).toString('base64'), gzCss = css && (await gzipMejor(Buffer.from(css))).toString('base64');
  html = html.replace(re, () => '');
  const fin = html.lastIndexOf('</body>');
  html = html.slice(0, fin) + `<script type="text/plain" id="hz-datos">${datos.join('\n')}</script>\n${gzCss ? `<script type="text/plain" id="hz-css">${gzCss}</script>\n` : ''}<script type="text/plain" id="hz-codigo">${gz}</script>\n<script id="hz-cargador">${cargador}</script>\n` + html.slice(fin);
  writeFileSync(f, html);
  console.log(`código comprimido: ${((src.length + (mc?.[1].length || 0)) / 1e6).toFixed(2)} MB → ${((gz.length + (gzCss || '').length + datos.join('\n').length) / 1e6).toFixed(2)} MB (${datos.length} datos aparte, cargador de ${cargador.length} bytes)`);
} };
// la redirección a docs/ de index.html solo sirve sin compilar (GitHub Pages desde la raíz): fuera al compilar
const sinRedir = { name: 'sin-redireccion', transformIndexHtml: (html) => html.replace(/<!-- en GitHub Pages[\s\S]*?<script id="ir-a-docs">[\s\S]*?<\/script>\n?/, '') };
// en la web: la app se puede instalar (añadir a la pantalla de inicio) y abre a pantalla completa, con su icono y, en el
// iPhone y el iPad, su pantalla de arranque (public/splash, tools/app-iconos.mjs)
// (cuándo se compiló, en milisegundos: en la página —meta «compilado»— y en el código —__COMPILADO__—; web/update.js solo se pone al día
// con una versión publicada MÁS NUEVA que la suya. 21 dic 2026; el autor: «Se me ha recargado 2 veces al entrar»)
const COMPILADO = Date.now();
const app = {
  name: 'app-instalable',
  transformIndexHtml: (html) => html.replace('</head>', `<meta name="compilado" content="${COMPILADO}">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="apple-touch-icon" href="./icon-180.png?v=ilustracion">
${splashLinks()}
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Herrizherri">
</head>`),
  // el service worker, con el nombre de su caché sacado de los archivos de esta versión y la lista de esos archivos
  generateBundle(_, bundle) {
    const v = createHash('sha1').update(Object.keys(bundle).sort().join()).digest('hex').slice(0, 10);
    this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' });   // GitHub Pages sirve los archivos tal cual
    const files = Object.keys(bundle).filter(f => f.startsWith('assets/')).map(f => f.slice(7));
    // (el código que solo es de Herriz Herri —cada trozo hecho entero de estas carpetas—: a quien juega a Herri Pilota no se le guarda de antemano; src/web/sw.js)
    const HERRIZ = /\/src\/(futbol|hub|ui\/mini3d|data\/(polar|reales|sierras|entorno)|game\/(futbol|encierro|perro|vozVecinos)|world\/pamplona|assets\/(relieve|voz\/vecinos|cimas|isla|jugadores|laminas\/pano))/;
    const soloHerriz = Object.entries(bundle).filter(([f, b]) => f.startsWith('assets/') && b.type === 'chunk' && b.moduleIds?.length && b.moduleIds.every(m => HERRIZ.test(m) || /^\0/.test(m))).map(([f]) => f.slice(7));
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: readFileSync('src/web/sw.js', 'utf8').replace('__VERSION__', v).replace('__FILES__', JSON.stringify(files)).replace('__SOLO_HERRIZ__', JSON.stringify(soloHerriz)) });
    // (y la lista con el tamaño de cada uno, para «Descargar el juego entero»: src/web/todo.js)
    const tam = (b) => (b.type === 'chunk' ? Buffer.byteLength(b.code) : typeof b.source === 'string' ? Buffer.byteLength(b.source) : b.source.length);
    this.emitFile({ type: 'asset', fileName: 'todo.json', source: JSON.stringify({ files, bytes: files.map(f => tam(bundle['assets/' + f])) }) });
    // la lista de las imágenes grandes de esta versión, para el archivo único (src/web/hd.js): «grupo/id» → sus tamaños
    // [ancho, archivo en assets/], del más pequeño al más grande, para que elija el justo según lo que ocupe en pantalla
    const HD = [[/laminas\/web\/([^/]+)\.webp$/, 'laminas', 1280], [/laminas\/pano\/([^/]+)\.webp$/, 'pano', 2172], [/laminas\/grande\/([^/]+)\.webp$/, 'laminas', 2560], [/figuras\/web\/([^/]+)\.webp$/, 'figuras', 768], [/figuras\/ilus\/web\/([^/]+)\.webp$/, 'figuras-ilus', 1280], [/leyendas\/2560\/([^/]+)\.webp$/, 'leyendas', 2560], [/cimas\/2560\/([^/]+)\.webp$/, 'cimas', 2560], [/personajes\/2560\/([^/]+)\.webp$/, 'personajes', 2560], [/tradiciones\/2560\/([^/]+)\.webp$/, 'tradiciones', 2560], [/leyendas\/768\/([^/]+)\.webp$/, 'leyendas', 768], [/leyendas\/1536\/([^/]+)\.webp$/, 'leyendas', 1536],
      [/cimas\/1024\/([^/]+)\.webp$/, 'cimas', 1024], [/cimas\/1536\/([^/]+)\.webp$/, 'cimas', 1536], [/personajes\/1536\/([^/]+)\.webp$/, 'personajes', 1536],
      [/tradiciones\/1536\/([^/]+)\.webp$/, 'tradiciones', 1536], [/fauna\/512\/([^/]+)\.webp$/, 'fauna', 512], [/fauna\/1280\/([^/]+)\.webp$/, 'fauna', 1280],
      [/flora\/web\/([^/]+)\.webp$/, 'flora', 720], [/icons3d\/256\/([^/]+)\.webp$/, 'iconos', 256], [/icons3d\/512\/([^/]+)\.webp$/, 'iconos', 512], [/icons3d\/1024\/([^/]+)\.webp$/, 'iconos', 1024], [/escudos\/casas\/1024\/([^/]+)\.webp$/, 'escudos-casas', 1024], [/escudos\/oficios\/1024\/([^/]+)\.webp$/, 'escudos-oficios', 1024], [/heraldica\/512\/([^/]+)\.webp$/, 'escudos', 512], [/heraldica\/1024\/([^/]+)\.webp$/, 'escudos', 1024], [/escudos\/casas\/512\/([^/]+)\.webp$/, 'escudos-casas', 512], [/escudos\/oficios\/512\/([^/]+)\.webp$/, 'escudos-oficios', 512],
      [/equipos\/512\/([^/]+)\.webp$/, 'emblemas', 512], [/sellos\/web\/([^/]+)\.webp$/, 'sellos', 512],
      [/pelotaris\/web\/rojo\/([^/]+)\.webp$/, 'pelotari-rojo', 512], [/pelotaris\/web\/vs\/rojo\/([^/]+)\.webp$/, 'pelotari-rojo', 1024],
      [/pelotaris\/web\/azul\/([^/]+)\.webp$/, 'pelotari-azul', 512], [/pelotaris\/web\/vs\/azul\/([^/]+)\.webp$/, 'pelotari-azul', 1024],
      [/portraits\/web\/([^/]+)_hero\.webp$/, 'retratos', 512, (id) => id + '_full'], [/relieve\/hd\/medio\/([^/]+)\.webp$/, 'relieve', 1], [/relieve\/hd\/full\/([^/]+)\.webp$/, 'relieve', 2], [/relieve\/hd\/orto-medio\/([^/]+)\.webp$/, 'orto', 1], [/relieve\/hd\/orto\/([^/]+)\.webp$/, 'orto', 2]];
    const hd = {};
    for (const [f, a] of Object.entries(bundle)) for (const o of a.originalFileNames || []) for (const [re, k, w, as] of HD) {
      const m = o.match(re); if (!m || (k === 'laminas' && m[1].endsWith('-s'))) continue;
      // (el retrato grande de la web, «hero», ocupa el sitio del de cuerpo entero del archivo único)
      const e = hd[k + '/' + (as ? as(m[1]) : m[1])] ||= []; if (!e.some(x => x[1] === f)) e.push([w, f]);
    }
    for (const e of Object.values(hd)) e.sort((x, y) => x[0] - y[0]);
    this.emitFile({ type: 'asset', fileName: 'hd.json', source: JSON.stringify(hd) });
  },
  // Herri Pilota, el juego de pelota como app aparte (el autor, 28 nov 2026): docs/pilota.html, la misma página que
  // index.html con su nombre, su manifiesto, su icono y su portada (public/pilota y manifest-pilota.webmanifest, de
  // tools/pilota-app.mjs), y window.__PILOTA__, que hace que src/main.js arranque en la pelota y no en el mapa de los pueblos.
  // Sin las pantallas de arranque del iPhone de Herrizherri (sería su portada): arranca con el fondo y su propia portada
  writeBundle(o, bundle) {
    const dir = o.dir || 'docs', f = `${dir}/index.html`; if (!existsSync(f) || !existsSync('public/pilota/titulo.webp')) return;
    const uri = (x) => 'data:image/webp;base64,' + readFileSync(x).toString('base64');
    // (la música desde el primer toque, la de deportes, la de la pantalla de Torneos de Herrizherri, y no la del inicio; el
    // autor, 28 nov 2026: «no está la canción de deportes, de torneos, en la aplicación… está la otra, no me gusta»). El
    // <audio> del arranque, con su archivo y su nivel (src/audio/pistas.js: 0,5); el juego lo recoge al arrancar
    const mus = (n) => Object.keys(bundle || {}).find(k => new RegExp(`^assets/${n}-[^/]+\\.mp3$`).test(k));
    const mi = mus('musica-inicio'), mp = mus('musica-pelota');
    let h = readFileSync(f, 'utf8');
    // (AL PEGAR EL ENLACE en WhatsApp, Instagram, X… sale una tarjeta con la imagen y el nombre del juego —22 dic 2026; el autor: «busca la manera de
    // cómo podemos interactuar con este juego y las redes sociales»—. La dirección de la imagen tiene que ir entera. Sin nada en la app de las tiendas)
    const WEB = 'https://jonathanvilches.github.io/MENDIZMENDI-/', tarjeta = (carpeta, titulo, texto, img) => TIENDA ? '' : `<meta name="description" content="${texto}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${titulo}"><meta property="og:locale" content="es_ES">
<meta property="og:title" content="${titulo}"><meta property="og:description" content="${texto}"><meta property="og:url" content="${WEB}${carpeta}/">
<meta property="og:image" content="${WEB}${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${titulo}">
<meta name="twitter:card" content="summary_large_image">\n`;
    const conTarjeta = (x, ...d) => x.replace('</title>', `</title>\n${tarjeta(...d)}`), sinTarjeta = h;
    h = conTarjeta(h, 'herriz-herri', 'Herriz Herri', 'Recorre Navarra pueblo a pueblo: sus frontones, sus cimas y sus tradiciones, en 3D y en el navegador.', 'enlace.jpg');
    // (CADA APP, SU PROPIA IDENTIDAD —22 dic 2026; el autor: «no me sale la opción de instalar», «eso es importante»—. El «id» de un manifiesto no cuenta
    // desde su carpeta, sino desde la raíz del servidor: con "./" en todos, Herri Pilota, Herriz Herri y el Mando eran para el navegador LA MISMA app. Con
    // una instalada, las otras no se ofrecían, o la sustituían —«tenía instalado Herriz Herri y ahora apunta a Herri Pilota», 16 dic—. Sin «id», cada una
    // es su dirección de entrada. La prueba: tools/prueba-carga.mjs, C6)
    const sinId = ({ id, ...x }) => x;
    // (y la raíz ofrece instalar Herriz Herri en su carpeta. Solo la app que ya estuviera instalada desde la raíz lee el manifiesto de antes, con su mismo
    // «id», que le mueve la entrada y la zona a esa carpeta: así deja libre la de Herri Pilota, que antes caía dentro de la suya)
    const raiz = h.replace('<link rel="manifest" href="./manifest.webmanifest">', `<link rel="manifest" href="./herriz-herri/manifest.webmanifest">
<script>if (matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches) document.querySelector('link[rel=manifest]').href = './manifest.webmanifest';</script>`);
    if (!TIENDA) { if (raiz === h) throw new Error('la raíz, sin su manifiesto'); writeFileSync(f, raiz); }
    // (HERRIZ HERRI, TAMBIÉN EN SU CARPETA: docs/herriz-herri/, con su manifiesto y su zona propios, como Herri Pilota. El autor, 16 dic 2026:
    // «tenía instalado en el ordenador Herriz Herri y ahora apunta a Herri Pilota… que separes muy bien los dos juegos». En la raíz, la zona
    // de Herriz Herri (./) tenía dentro la de Herri Pilota (./herri-pilota/) y el navegador podía abrir la una en la app de la otra; ahora
    // son dos carpetas hermanas que no se tocan. La raíz sigue siendo Herriz Herri, para las apps ya instaladas desde ella)
    mkdirSync(`${dir}/herriz-herri`, { recursive: true });
    writeFileSync(`${dir}/herriz-herri/index.html`, h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../">').replace('href="./manifest.webmanifest"', 'href="./herriz-herri/manifest.webmanifest"'));
    { const mh = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')), arriba = (x) => ({ ...x, src: '../' + x.src });
      writeFileSync(`${dir}/herriz-herri/manifest.webmanifest`, JSON.stringify({ ...sinId(mh), start_url: './', scope: './', icons: mh.icons.map(arriba),
        screenshots: (mh.screenshots || []).map(arriba), shortcuts: (mh.shortcuts || []).map(x => ({ ...x, icons: (x.icons || []).map(arriba) })) }, null, 2) + '\n');
      if (!TIENDA) writeFileSync(`${dir}/manifest.webmanifest`, JSON.stringify({ ...mh, id: './', start_url: './herriz-herri/', scope: './herriz-herri/', shortcuts: (mh.shortcuts || []).map(x => ({ ...x, url: './herriz-herri/' + x.url.replace(/^\.\//, '') })) }, null, 2) + '\n'); }
    h = conTarjeta(sinTarjeta, 'herri-pilota', 'Herri Pilota', 'Pelota a mano en 3D: campeonatos, las ferias de verdad y los frontones míticos. En el móvil y en el ordenador, sin instalar nada.', 'pilota/enlace.jpg');
    if (mi && mp) h = h.replace(`src="./${mi}"`, `src="./${mp}"`).replace("S.musica = { n: 'musica-inicio'", "S.musica = { n: 'musica-pelota'").replace('g.gain.value = 0.35 * 0.32', 'g.gain.value = 0.5 * 0.32');
    else console.warn('pilota.html: sin la música de deportes', { mi, mp });
    h = h
      .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<script>window.__PILOTA__ = true;</script>')
      .replace(/<title>[^<]*<\/title>/, '<title>Herri Pilota</title>')
      .replace('<meta name="theme-color" content="#1e1830">', `<meta name="theme-color" content="${INICIO[1]}">`)
      .replace('./manifest.webmanifest', './manifest-pilota.webmanifest')
      .replace(/<link rel="apple-touch-icon" href="[^"]*">/, '<link rel="apple-touch-icon" href="./pilota/portada-180.png">')
      .replace(/<link rel="apple-touch-startup-image"[^>]*>\n?/g, '')
      .replace('content="Herrizherri">', 'content="Herri Pilota">')
      .replace(/<link rel="icon" href="[^"]*">/, '<link rel="icon" href="./pilota/portada-192.png">')
      .replace(/(<div class="pa-ico"><img src=")[^"]*"/, `$1${uri('public/pilota/icono-portada.webp')}"`)
      .replace(/(<img class="pa-tit" src=")[^"]*"/, `$1${uri('public/pilota/titulo.webp')}"`)
      // (la portada del arranque, del verde del frontón en vez del morado de Herrizherri)
      .replace('</head>', `<style>#portada-app{background:radial-gradient(120% 90% at 50% 40%,${INICIO[0]} 0%,${INICIO[1]} 45%,${INICIO[2]} 100%)!important}</style>\n</head>`);
    // (Herri Pilota, en su propia carpeta: docs/herri-pilota/, con su manifiesto y su zona —scope— propios. El autor, 2 dic
    // 2026: «el enlace… es Herri[zherri] y no lo puedo guardar independientemente del juego». En pilota.html compartía la
    // zona de Herrizherri (./): con Herrizherri instalado, el navegador la abría como Herrizherri y no la dejaba instalar
    // aparte. La página es la misma, con <base href="../"> para que todo lo demás se cargue de donde siempre)
    mkdirSync(`${dir}/herri-pilota`, { recursive: true });
    writeFileSync(`${dir}/herri-pilota/index.html`, h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../">').replace('./manifest-pilota.webmanifest', './herri-pilota/manifest.webmanifest'));
    // (Y DENTRO DE HERRIZ HERRI —29 dic 2026; src/web/desdeHerriz.js—: docs/herriz-herri/pilota/, la misma página en la zona de Herriz Herri, para abrirla desde Torneos y
    // desde los pueblos sin salir de la app instalada. Con el manifiesto, el icono y el nombre de Herriz Herri: quien la guarde desde ahí guarda Herriz Herri)
    if (!TIENDA) { const dentro = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../../">').replace('window.__PILOTA__ = true;', 'window.__PILOTA__ = window.__DESDE_HERRIZ__ = true;')
      .replace('./manifest-pilota.webmanifest', './herriz-herri/manifest.webmanifest').replace('<link rel="apple-touch-icon" href="./pilota/portada-180.png">', '<link rel="apple-touch-icon" href="./icon-180.png">').replace('content="Herri Pilota">', 'content="Herrizherri">');
      if (!dentro.includes('__DESDE_HERRIZ__ = true') || !dentro.includes('./herriz-herri/manifest.webmanifest')) throw new Error('Herri Pilota dentro de Herriz Herri: la página no sale bien');
      mkdirSync(`${dir}/herriz-herri/pilota`, { recursive: true }); writeFileSync(`${dir}/herriz-herri/pilota/index.html`, dentro); }
    const man = JSON.parse(readFileSync('public/manifest-pilota.webmanifest', 'utf8'));
    writeFileSync(`${dir}/herri-pilota/manifest.webmanifest`, JSON.stringify({ ...sinId(man), start_url: './', scope: './', icons: man.icons.map(i => ({ ...i, src: '../' + i.src })) }, null, 2) + '\n');
    // (LA PÁGINA FIJA DE DESCARGA —27 dic 2026; el autor: «una página donde se pudieran descargar el juego… Para que esa página siempre estuviera ahí»—:
    // docs/herri-pilota/descargar/, una página suelta —src/web/descarga.html— con jugar, los pasos para instalarlo y el código QR de la dirección del juego;
    // la librería del QR va dentro de la página, para que no pida nada fuera. Solo en la web: la app de las tiendas no la lleva)
    if (!TIENDA) { mkdirSync(`${dir}/herri-pilota/descargar`, { recursive: true });
      // (y con su tarjeta, como las otras dos: es la que se manda por WhatsApp para que alguien se lo instale, y salía sin imagen. 28 dic 2026)
      const des = readFileSync('src/web/descarga.html', 'utf8'), [linea, txt] = des.match(/<meta name="description" content="([^"]*)">\n/) || []; if (!linea) throw new Error('la página de descarga, sin su descripción');
      writeFileSync(`${dir}/herri-pilota/descargar/index.html`, conTarjeta(des.replace(linea, ''), 'herri-pilota/descargar', 'Herri Pilota', txt, 'pilota/enlace.jpg').replace('/*__QR__*/', () => readFileSync('node_modules/qrcode-generator/dist/qrcode.js', 'utf8'))); }
    // (LA APP DE LAS TIENDAS, TIENDA=1: su única página es la de Herri Pilota, tiendas/www/index.html, sin manifiesto ni las
    // páginas de la web; de public/, solo lo que usa: la imagen de girar el móvil, el
    // vídeo de la carga del partido y los archivos de la cámara)
    if (TIENDA) {
      writeFileSync(`${dir}/index.html`, h.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?/g, ''));
      for (const x of ['herriz-herri', 'herri-pilota', 'pilota.html']) rmSync(`${dir}/${x}`, { recursive: true, force: true });
      copyFileSync('public/girar.webp', `${dir}/girar.webp`);
      // (y la cámara de «Pelota en casa»: el detector del cuerpo, MediaPipe, con sus archivos en public/ar; funciona en el aparato)
      cpSync('public/ar', `${dir}/ar`, { recursive: true });
      // (y el vídeo de la pantalla de carga del partido, src/ui/videos.js)
      mkdirSync(`${dir}/videos`, { recursive: true });
      copyFileSync('public/videos/dep-fronton.mp4', `${dir}/videos/dep-fronton.mp4`);
      return;
    }
    // (y pilota.html, la dirección de antes, lleva a la nueva con lo que traiga detrás)
    writeFileSync(`${dir}/pilota.html`, `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Herri Pilota</title><meta http-equiv="refresh" content="0; url=./herri-pilota/">
<script>location.replace('./herri-pilota/' + location.search + location.hash);</script></head><body style="background:${INICIO[1]}"></body></html>\n`);
  },
};

// (las láminas del artefacto: <id>.webp es la de 2560 y <id>-s.webp la copia de 640, enlaces a las de siempre, así las
// dos búsquedas de src/ui/laminas.js dan con el mismo archivo y va una sola vez)
if (AF) {
  const D = './src/assets/laminas/artefacto';
  mkdirSync(D, { recursive: true });
  for (const f of readdirSync('./src/assets/laminas/grande')) if (f.endsWith('.webp') && !existsSync(`${D}/${f}`)) symlinkSync(`../grande/${f}`, `${D}/${f}`);
  for (const f of readdirSync('./src/assets/laminas/web')) if (f.endsWith('-s.webp') && !existsSync(`${D}/${f}`)) symlinkSync(`../web/${f}`, `${D}/${f}`);
  // (los personajes y las leyendas en grande: la de 2560 de cada uno y, si no la hay, la de 1536; de las leyendas, solo
  // las de 2560: las demás se ven en grande con la de 768, que va dentro del código, y así el artefacto no pasa de sus 511
  // archivos; las tradiciones, igual, con la de 768 dentro). Sin la de Induráin: es una persona viva y no sale dibujada
  // (src/ui/laminas.js)
  for (const t of ['personajes', 'leyendas']) {
    const A = `./src/assets/${t}/artefacto`; mkdirSync(A, { recursive: true });
    for (const g of t === 'leyendas' ? ['2560'] : ['2560', '1536']) for (const f of readdirSync(`./src/assets/${t}/${g}`)) if (f.endsWith('.webp') && f !== 'indurain.webp' && !existsSync(`${A}/${f}`)) symlinkSync(`../${g}/${f}`, `${A}/${f}`);
  }
}
const afDir = (d) => fileURLToPath(new URL(`./src/assets/${d}`, import.meta.url));
const afAlias = (a) => !AF ? a : { ...a,
  '@laminas': afDir('laminas/artefacto'), '@laminas-big': afDir('laminas/artefacto'), '@laminas-pano': afDir('laminas/none'),
  '@leyendas-big': afDir('leyendas/artefacto'), '@cimas-big': afDir('cimas/2560'),
  '@escudos-big': afDir('escudos/heraldica/512'), '@escudos-casas-big': afDir('escudos/casas/none'), '@escudos-oficios-big': afDir('escudos/oficios/none'),
  'three/examples/jsm/libs/meshopt_decoder.module.js': fileURLToPath(new URL('./src/web/meshopt-sin.js', import.meta.url)),
  '@icons3d-big': afDir('icons3d/none'), '@personajes': afDir('personajes/artefacto'),
  // (las cimas y las tradiciones, a 768 y dentro del código: tools/artefacto-medias.mjs)
  '@cimas': afDir('cimas/768'), '@tradiciones': afDir('tradiciones/768'),
  '@relieve-medio': afDir('relieve/none'), '@orto-medio': afDir('relieve/none'),
  // (las ortofotos finas de los pueblos no van en el archivo único: sin ellas, el núcleo se pinta como antes)
  '@orto-pueblos': afDir('relieve/none'), '@orto-pueblos-medio': afDir('relieve/none'),
  // (ni los vecinos completos, que solo se usan de cerca en las charlas: actors/vecinoCerca.js)
  '@vecinos-full': afDir('relieve/none') };
// (lo que va dentro del código en el artefacto: las imágenes pequeñas que se repiten mucho, y las fuentes)
const AF_DENTRO = /[\\/]src[\\/]assets[\\/](sonidos|relieve[\\/]hd[\\/](full|orto)|icons3d[\\/]256|escudos[\\/](heraldica|equipos|casas|oficios)[\\/]512|laminas[\\/]web[\\/][^\\/]+-s\.webp|fauna[\\/]512|leyendas[\\/]768|cimas[\\/]768|tradiciones[\\/]768|sellos[\\/]web|meshy[\\/]portraits|figuras[\\/]web|jugadores[\\/]web[\\/](busto[\\/]|duo-s[\\/]|[^\\/]+\.webp$)|pelotaris[\\/]web[\\/](azul|rojo))[\\/]?/;
const afInline = (file) => (/\.woff2$/.test(file) || AF_DENTRO.test(file) ? true : undefined);
// (cada grupo de imágenes de dentro, en su propio archivo de código: ninguno pasa de los 16 MB que admite un artefacto)
const AF_GRUPOS = [['img-laminas', /laminas[\\/]web[\\/]/], ['img-iconos', /icons3d[\\/]/],
  // (los escudos de casa, aparte y en dos: con los 192 no caben en un solo bloque)
  ['img-casas-1', /escudos[\\/]casas[\\/][^\\/]+[\\/][a-l]/], ['img-casas-2', /escudos[\\/]casas[\\/]/], ['img-escudos', /escudos[\\/]/], ['img-jugadores', /jugadores[\\/]/],
  ['img-pelotaris', /pelotaris[\\/]/],
  // (las 120 cimas, en dos, como los escudos de casa; las tradiciones, en otro)
  ['img-cimas-1', /cimas[\\/][^\\/]+[\\/][a-l]/], ['img-cimas-2', /cimas[\\/]/], ['img-tradiciones', /tradiciones[\\/]/], ['img-varias', /(fauna|leyendas|cimas|sellos|portraits|figuras)[\\/]/], ['img-relieve', /relieve[\\/]hd[\\/]/],
  // (el relieve de detalle de los 12 miradores, en un solo archivo: el artefacto no admite más de 511; y por lo mismo,
  // las músicas y los sonidos grabados, juntos en otro)
  ['relieve-miradores', /data[\\/]polar[\\/]/], ['sonidos', /assets[\\/]sonidos[\\/]/],
  // (y los trozos de código diminutos, de utilidades, en uno: al repartir el juego en más archivos se pasaba del límite)
  ['utiles', /src[\\/](util[\\/](html|math|tele|text)|web[\\/]hd)\.js$/]].map(([name, test]) => ({ name, test }));
// (en el artefacto no hay app instalable ni service worker: el visor de Claude no los deja. Tampoco se cuenta con
// WebAssembly, que el descompresor meshopt necesita: los modelos y los parches de las chicas van ya descomprimidos, y
// el descompresor es src/web/meshopt-sin.js. La cuantización de los modelos se queda: three.js la lee sin ayuda)
const parcheCrudo = (buf, dec) => {
  const b = new Uint8Array(buf), dv = new DataView(b.buffer, b.byteOffset), jl = dv.getUint32(4, true);
  const cab = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + jl))); let at = 8 + jl;
  const partes = cab.tiras.map(([len, n, s, f]) => { const out = new Uint8Array(n * s); if (n) dec.decodeVertexBuffer(out, n, s, b.subarray(at, at + len), f || undefined); at += len + ((4 - len % 4) % 4); return out; });
  const j = new TextEncoder().encode(JSON.stringify({ ...cab, crudo: true, tiras: cab.tiras.map(([, n, s]) => [n * s, n, s, 0]) }));
  const pad = (n) => (4 - n % 4) % 4, total = 8 + j.length + partes.reduce((a, x) => a + x.length + pad(x.length), 0);
  const o = new Uint8Array(total), ov = new DataView(o.buffer); ov.setUint32(0, 0x32434843, true); ov.setUint32(4, j.length, true); o.set(j, 8);
  let k = 8 + j.length; for (const x of partes) { o.set(x, k); k += x.length + pad(x.length); }
  return o;
};
const artefacto = { name: 'artefacto', async generateBundle(_, bundle) {
  const { NodeIO } = await import('@gltf-transform/core'), { ALL_EXTENSIONS } = await import('@gltf-transform/extensions'), { MeshoptDecoder } = await import('meshoptimizer');
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  let n = 0, antes = 0, despues = 0; const renombres = [];
  for (const [k, a] of Object.entries(bundle)) {
    if (a.type !== 'asset' || !/\.(glb|parche)$/.test(a.fileName)) continue;
    antes += a.source.length;
    if (a.fileName.endsWith('.parche')) a.source = parcheCrudo(a.source, MeshoptDecoder);
    else {
      const doc = await io.readBinary(new Uint8Array(a.source)); let tenia = false;
      for (const e of doc.getRoot().listExtensionsUsed()) if (e.extensionName === 'EXT_meshopt_compression') { e.dispose(); tenia = true; }
      if (tenia) a.source = await io.writeBinary(doc);
    }
    // (el visor no sirve .glb ni .parche: van como texto, el gzip en base64, y src/util/glb.js lo deshace al cargarlos)
    const viejo = a.fileName, nuevo = viejo + '.txt', texto = gzipSync(Buffer.from(a.source), { level: 9 }).toString('base64');
    delete bundle[k]; this.emitFile({ type: 'asset', fileName: nuevo, source: texto });
    renombres.push([viejo.split('/').pop(), nuevo.split('/').pop()]);
    despues += texto.length; n++;
  }
  for (const c of Object.values(bundle)) if (c.type === 'chunk') for (const [v, w] of renombres) c.code = c.code.split(v).join(w);
  console.log(`artefacto: ${n} modelos y parches sin meshopt y como texto, ${(antes / 1e6).toFixed(1)} → ${(despues / 1e6).toFixed(1)} MB`);
  this.emitFile({ type: 'asset', fileName: 'artefacto.json', source: JSON.stringify(Object.fromEntries(Object.entries(bundle).map(([f, a]) => [f, a.originalFileNames || []]))) });
} };

// LA PÁGINA DEL MANDO EN EL MÓVIL (src/mando/movil.js, con sus piezas: la conexión y las llaves son las mismas que usa el juego): entera en un solo archivo, mando/movil.js, al
// lado de su página (public/mando/index.html). Así nunca se juntan mitades de dos versiones. En desarrollo se hace en el momento
const haceMovil = async () => { const b = await rolldown({ input: 'src/mando/movil.js', platform: 'browser', transform: { target: 'es2020' } }); const { output } = await b.generate({ format: 'es', minify: true }); await b.close(); return output[0].code; };
const mandoMovil = { name: 'mando-movil',
  configureServer(server) { server.middlewares.use((req, res, next) => { if (!(req.url || '').split('?')[0].endsWith('/mando/movil.js')) return next(); haceMovil().then((js) => { res.setHeader('Content-Type', 'text/javascript; charset=utf-8'); res.setHeader('Cache-Control', 'no-cache'); res.end(js); }, next); }); },
  async generateBundle() { if (WEB && !TIENDA) this.emitFile({ type: 'asset', fileName: 'mando/movil.js', source: await haceMovil() }); } };

export default defineConfig({
  base: './',
  optimizeDeps: { entries: ['index.html'] },   // (al arrancar en desarrollo solo se mira el juego: la página del mando se junta aparte, mandoMovil)
  resolve: { alias: afAlias({ '@jugadores': fileURLToPath(new URL(`./src/assets/jugadores/${FOTOS}`, import.meta.url)), '@pelotaris': fileURLToPath(new URL(`./src/assets/pelotaris/${FOTOS}`, import.meta.url)), '@sellos': fileURLToPath(new URL(`./src/assets/sellos/${FOTOS}`, import.meta.url)), '@retratos': fileURLToPath(new URL(`./src/assets/meshy/portraits/${FOTOS}`, import.meta.url)), '@vecinos-full': fileURLToPath(new URL(FOTOS === 'web' ? './src/assets/meshy/vecinos' : './src/assets/relieve/none', import.meta.url)), '@flora-fotos': fileURLToPath(new URL(`./src/assets/flora/${FOTOS}`, import.meta.url)), '@laminas': fileURLToPath(new URL(`./src/assets/laminas/${LAMINAS}`, import.meta.url)), '@figuras': fileURLToPath(new URL(`./src/assets/figuras/${FOTOS}`, import.meta.url)), '@figuras-ilus': fileURLToPath(new URL(`./src/assets/figuras/ilus/${FOTOS}`, import.meta.url)), '@laminas-big': fileURLToPath(new URL(`./src/assets/laminas/${FOTOS === 'web' ? 'grande' : LAMINAS}`, import.meta.url)), '@laminas-pano': fileURLToPath(new URL(`./src/assets/laminas/${FOTOS === 'web' ? 'pano' : 'none'}`, import.meta.url)), '@fauna-big': fileURLToPath(new URL(`./src/assets/fauna/${FOTOS === 'web' ? 1280 : 512}`, import.meta.url)), '@fauna-small': fileURLToPath(new URL(`./src/assets/fauna/512`, import.meta.url)), '@escudos': fileURLToPath(new URL(`./src/assets/escudos/heraldica/${FOTOS === 'web' ? 512 : 256}`, import.meta.url)), '@escudos-big': fileURLToPath(new URL(`./src/assets/escudos/heraldica/${FOTOS === 'web' ? 1024 : 256}`, import.meta.url)), '@emblemas': fileURLToPath(new URL(`./src/assets/escudos/equipos/${FOTOS === 'web' ? 512 : 256}`, import.meta.url)), '@escudos-casas': fileURLToPath(new URL(`./src/assets/escudos/casas/${FOTOS === 'web' ? 512 : process.env.LIGERO ? 192 : 96}`, import.meta.url)), '@escudos-casas-big': fileURLToPath(new URL(`./src/assets/escudos/casas/${FOTOS === 'web' ? 1024 : 'none'}`, import.meta.url)), '@escudos-oficios-big': fileURLToPath(new URL(`./src/assets/escudos/oficios/${FOTOS === 'web' ? 1024 : 'none'}`, import.meta.url)), '@escudos-oficios': fileURLToPath(new URL(`./src/assets/escudos/oficios/${FOTOS === 'web' ? 512 : process.env.LIGERO ? 192 : 96}`, import.meta.url)), '@leyendas': fileURLToPath(new URL(`./src/assets/leyendas/${FOTOS === 'web' ? 768 : 640}`, import.meta.url)), '@leyendas-hd': fileURLToPath(new URL(`./src/assets/leyendas/${FOTOS === 'web' ? 2560 : 640}`, import.meta.url)), '@leyendas-big': fileURLToPath(new URL(`./src/assets/leyendas/${FOTOS === 'web' ? 1536 : 640}`, import.meta.url)), '@cimas': fileURLToPath(new URL(`./src/assets/cimas/${FOTOS === 'web' ? 1024 : 320}`, import.meta.url)), '@cimas-hd': fileURLToPath(new URL(`./src/assets/cimas/${FOTOS === 'web' ? 2560 : 320}`, import.meta.url)), '@cimas-big': fileURLToPath(new URL(`./src/assets/cimas/${FOTOS === 'web' ? 1536 : 320}`, import.meta.url)), '@personajes': fileURLToPath(new URL(`./src/assets/personajes/${FOTOS === 'web' ? 1536 : 320}`, import.meta.url)), '@personajes-hd': fileURLToPath(new URL(`./src/assets/personajes/${FOTOS === 'web' ? 2560 : 320}`, import.meta.url)), '@tradiciones': fileURLToPath(new URL(`./src/assets/tradiciones/${FOTOS === 'web' ? 1536 : 320}`, import.meta.url)), '@tradiciones-hd': fileURLToPath(new URL(`./src/assets/tradiciones/${FOTOS === 'web' ? 2560 : 320}`, import.meta.url)), '@icons3d': fileURLToPath(new URL(`./src/assets/icons3d/${FOTOS === 'web' ? 256 : 128}`, import.meta.url)), '@icons3d-big': fileURLToPath(new URL(`./src/assets/icons3d/${FOTOS === 'web' ? '512' : 'none'}`, import.meta.url)), '@icons3d-huge': fileURLToPath(new URL(`./src/assets/icons3d/${FOTOS === 'web' ? '1024' : 'none'}`, import.meta.url)), '@meshy-full': fileURLToPath(new URL(MESHY_FULL, import.meta.url)), '@chicas': fileURLToPath(new URL(CHICAS, import.meta.url)), '@relieve-full': fileURLToPath(new URL(`./src/assets/relieve/${FOTOS === 'web' ? 'hd/full' : 'none'}`, import.meta.url)), '@relieve-medio': fileURLToPath(new URL(`./src/assets/relieve/${FOTOS === 'web' ? 'hd/medio' : 'none'}`, import.meta.url)), '@orto-full': fileURLToPath(new URL(`./src/assets/relieve/${FOTOS === 'web' ? 'hd/orto' : 'none'}`, import.meta.url)), '@orto-medio': fileURLToPath(new URL(`./src/assets/relieve/${FOTOS === 'web' ? 'hd/orto-medio' : 'none'}`, import.meta.url)), '@orto-pueblos': fileURLToPath(new URL(`./src/assets/relieve/${FOTOS === 'web' ? 'hd/orto-pueblos' : 'none'}`, import.meta.url)), '@orto-pueblos-medio': fileURLToPath(new URL(`./src/assets/relieve/${FOTOS === 'web' ? 'hd/orto-pueblos-medio' : 'none'}`, import.meta.url)) }) },
  plugins: [temaVerde(), registroPilota, ...(TIENDA ? [sinMapas] : []), ...(AF ? [sinRedir, artefacto] : WEB ? [sinRedir, app, mandoMovil] : MINI ? [sinRedir, glbGzip, viteSingleFile(), jsGzip] : [sinRedir, mandoMovil, viteSingleFile()])],
  // (__HDMAP__: en los archivos únicos, la lista de imágenes grandes de la web compilada justo antes (docs/hd.json), para no
  // tener que pedirla: src/web/hd.js)
  // (__AF__: el artefacto de claude.ai, que no se puede instalar ni hablar con el servidor del mando: allí se manda a la web)
  // (__VERSION__: cuándo se compiló, para enseñarlo en el menú y saber qué versión tiene abierta cada aparato)
  define: { __COMPILADO__: JSON.stringify(COMPILADO), __VERSION__: JSON.stringify(new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })), __WEB__: JSON.stringify(WEB), __AF__: JSON.stringify(AF), __TIENDA__: JSON.stringify(TIENDA), __HDMAP__: !WEB && process.argv.includes('build') && existsSync('docs/hd.json') ? readFileSync('docs/hd.json', 'utf8') : 'null' },
  build: AF
    ? { target: 'es2020', outDir: 'dist-artefacto', emptyOutDir: true, assetsInlineLimit: afInline, chunkSizeWarningLimit: 20000, copyPublicDir: false,
      rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]/ }, ...AF_GRUPOS] } } } }
    : WEB
    ? { target: 'es2020', outDir: TIENDA ? 'tiendas/www' : 'docs', emptyOutDir: true, manifest: TIENDA, assetsInlineLimit: 2048, chunkSizeWarningLimit: 5000, copyPublicDir: !TIENDA,
      // three.js en su propio archivo: no cambia entre versiones del juego, así que el móvil lo guarda y no lo vuelve a
      // descargar en cada actualización (solo baja el código del juego, que es lo que cambia)
      rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]/ }] } } } }
    : { target: 'es2020', assetsInlineLimit: 100000000, chunkSizeWarningLimit: 5000, copyPublicDir: false },
});
