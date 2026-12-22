// LA VERSIÓN DE LAS TIENDAS, A LA PAR DE LA WEB (el autor, 21 dic 2026: «La idea es ir actualizando el juego mientras decido
// sacarlo a la venta. Para que lo tengan en cuenta y vayas actualizando a la par»). Sin navegador, va en errores-fijos.mjs y
// vigila que la web y la app sigan siendo el mismo juego (el autor, 21 dic 2026: «Tiene que ser todo igual en todas las
// versiones») y lo que se rompería en la app de tiendas/ (tiendas/LEEME.md) al cambiar el juego para la web:
//  · las leyendas, inventadas y las mismas en las dos, ninguna con nombre, id ni figura de los pelotaris de verdad de antes;
//    sin las figuras con cara de aquellos, una sola portada y ningún «¿Sabías que…?» que nombre a uno;
//  · la versión de Android (version.json) y la de iOS (el proyecto de Xcode) son la misma;
//  · el identificador de la app no cambia nunca (com.herripilota.app: con otro, las tiendas la tomarían por otra app y nadie
//    recibiría las actualizaciones), y Android apunta a la versión del sistema que pide Google Play (36 o más);
//  · la camiseta es de diseño propio (el autor, 21 dic 2026: «Sí, cambia el camuflaje por un diseño propio», «Quiero una franja en el
//    pecho horizontal»): ni el camuflaje ni la raya dorada del diseño de Baiko vuelven al 3D ni a los jóvenes del público;
//  · los plugins de tiendas/package.json (compartir, vibrar…) están también en los proyectos de Android y de iOS;
//  · existe la lista de novedades pendientes (tiendas/fichas/novedades/pendientes.md).
// Lo que solo se ve con la app compilada (archivos que faltan, que arranque y se juegue) lo prueba tiendas/probar-web.mjs.
// Uso: node tools/tienda-fija.mjs        Acaba con «Todo correcto» o con las líneas «FALLO …».
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'), T = join(R, 'tiendas');
const mal = [], fallo = (m) => { mal.push(m); console.log('FALLO ' + m); };

// (las leyendas: inventadas y las mismas en la web y en la app; ninguna con nombre, id ni figura de las de verdad de antes)
const url = pathToFileURL(join(R, 'src/data/leyendas.js')).href;
globalThis.__TIENDA__ = false; const web = await import(url + '?web');
globalThis.__TIENDA__ = true; const app = await import(url + '?tienda');
delete globalThis.__TIENDA__;
const leyendas = web.LEYENDAS, viejas = web.NOMBRES_ANTES || [];
if (JSON.stringify(leyendas) !== JSON.stringify(app.LEYENDAS)) fallo('las leyendas de la web y las de la app no son las mismas (src/data/leyendas.js)');
if (!viejas.length) fallo('falta NOMBRES_ANTES en src/data/leyendas.js (las de verdad de antes, para pasar lo guardado)');
const ids = new Set(), idsViejos = new Set(Object.keys(web.ANTES || {}).filter(k => !k.includes(' ')));
const palabras = new Set(viejas.flatMap(n => [n, ...n.split(/\s+/)]).filter(w => w.length > 3 && !/^(I|II|III|IV|V|VI|VII|VIII|IX|X)$/.test(w)));
const figuras = existsSync(join(R, 'src/assets/pelotaris/leyendas')) ? readdirSync(join(R, 'src/assets/pelotaris/leyendas'), { recursive: true }).map(f => String(f).split('/').pop().replace(/[.-].*$/, '')) : [];
for (const L of leyendas) {
  if (ids.has(L.id)) fallo(`dos leyendas con el id ${L.id}`); ids.add(L.id);
  if (idsViejos.has(L.id)) fallo(`la leyenda ${L.id} tiene el id de una de verdad de antes`);
  if (figuras.includes(L.id)) fallo(`la leyenda ${L.id} usaría una figura con cara de las de verdad (src/assets/pelotaris/leyendas)`);
  for (const n of [L.name, L.nombre]) for (const w of palabras) if (n && new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(n)) fallo(`la leyenda ${L.id} lleva el nombre de un pelotari de verdad («${w}»)`);
}
if (viejas.length && leyendas.length < viejas.length) fallo(`hay ${leyendas.length} leyendas y antes había ${viejas.length}: a cada una de antes le toca la de su fila`);
// (y lo que se ve: sin las figuras con cara de los de verdad, una sola portada y sin datos curiosos que nombren a uno)
const fig = readFileSync(join(R, 'src/ui/pelotariFig.js'), 'utf8'), pil = readFileSync(join(R, 'src/web/pilota.js'), 'utf8'), mai = readFileSync(join(R, 'src/main.js'), 'utf8');
if (/assets\/pelotaris\/leyendas/.test(fig.replace(/\/\/.*$/gm, ''))) fallo('ui/pelotariFig.js vuelve a cargar las figuras con cara de los pelotaris de verdad');
if (/__TIENDA__/.test(pil.split('\n').filter(l => /fondo/i.test(l)).join('\n')) || /leyendas-tienda/.test(pil.replace(/\/\/.*$/gm, ''))) fallo('src/web/pilota.js: la portada vuelve a ser distinta en la web y en la app');
const datos = (mai.match(/const DATOS_PELOTA = \{[\s\S]*?\n\};/) || [''])[0];
for (const w of palabras) if (new RegExp(`\\b${w}\\b`).test(datos)) fallo(`un dato de «¿Sabías que…?» nombra a un pelotari de verdad («${w}», src/main.js)`);

// (la camiseta, de diseño propio: la franja del pecho, sin el camuflaje ni la raya dorada del diseño de Baiko)
const cam = readFileSync(join(R, 'src/actors/camisetaReal.js'), 'utf8'), camC = cam.replace(/\/\/.*$/gm, '');
if (/mzCamo|mzRejilla|uMzRaya|uMzAncho/.test(camC)) fallo('src/actors/camisetaReal.js vuelve a dibujar el camuflaje o la raya dorada del diseño de Baiko: la camiseta es de diseño propio (franja en el pecho)');
if (!/mzBanda/.test(camC) || !/PROPIO DE HERRI PILOTA/.test(cam)) fallo('src/actors/camisetaReal.js ya no dibuja la franja del pecho del diseño propio');
{ const dir = join(R, 'src/assets/meshy/lod'), sin = [];
  for (const f of readdirSync(dir).filter(f => /^publico_joven_.*\.glb$/.test(f))) { const b = readFileSync(join(dir, f)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n).toString('utf8'));
    if (!(j.meshes || []).some(m => m.extras?.franja)) sin.push(f); }
  if (sin.length) fallo(`jóvenes del público sin la franja de la camiseta propia (node tools/publico-camiseta-franja.mjs): ${sin.join(', ')}`); }

// (la versión, la misma en Android y en iOS)
const v = JSON.parse(readFileSync(join(T, 'version.json'), 'utf8'));
const pbx = join(T, 'ios/App/App.xcodeproj/project.pbxproj');
if (existsSync(pbx)) {
  const p = readFileSync(pbx, 'utf8'), mv = [...p.matchAll(/MARKETING_VERSION = ([^;]+);/g)].map(m => m[1]), cv = [...p.matchAll(/CURRENT_PROJECT_VERSION = ([^;]+);/g)].map(m => +m[1]);
  if (!mv.length || mv.some(x => x !== v.version)) fallo(`la versión de iOS (${[...new Set(mv)]}) no es la de version.json (${v.version}): node tiendas/nueva-version.mjs`);
  if (!cv.length || cv.some(x => x !== v.build)) fallo(`la compilación de iOS (${[...new Set(cv)]}) no es la de version.json (${v.build}): node tiendas/nueva-version.mjs`);
} else fallo('falta el proyecto de iOS (tiendas/ios)');
if (!/versionApp\.version|version\.json/.test(readFileSync(join(T, 'android/app/build.gradle'), 'utf8'))) fallo('Android ya no lee la versión de tiendas/version.json');

// (el identificador de la app y el Android que pide Google Play)
const cap = JSON.parse(readFileSync(join(T, 'capacitor.config.json'), 'utf8'));
if (cap.appId !== 'com.herripilota.app') fallo(`el identificador de la app ha cambiado (${cap.appId}): tiene que ser com.herripilota.app siempre`);
const gr = readFileSync(join(T, 'android/app/build.gradle'), 'utf8') + readFileSync(join(T, 'android/variables.gradle'), 'utf8');
if (/applicationId\s+"(?!com\.herripilota\.app")/.test(gr)) fallo('el applicationId de Android no es com.herripilota.app');
const tsdk = +((gr.match(/targetSdkVersion\s*=\s*(\d+)/) || [])[1] || 0);
if (tsdk < 36) fallo(`Android apunta a la versión ${tsdk || '?'} del sistema; Google Play pide 36 o más (tiendas/android/variables.gradle)`);

// (los plugins de package.json, también en los proyectos de Android y de iOS: si falta uno, en la app ese botón no hace nada)
{ const deps = Object.keys(JSON.parse(readFileSync(join(T, 'package.json'), 'utf8')).dependencies || {}).filter(d => !/\/(android|core|ios)$/.test(d));
  const gs = readFileSync(join(T, 'android/capacitor.settings.gradle'), 'utf8'), gb = readFileSync(join(T, 'android/app/capacitor.build.gradle'), 'utf8'), sw = readFileSync(join(T, 'ios/App/CapApp-SPM/Package.swift'), 'utf8');
  for (const d of deps) { const n = ':' + d.slice(1).replace('/', '-'); if (!gs.includes(`include '${n}'`) || !gb.includes(`project('${n}')`)) fallo(`el plugin ${d} no está en el proyecto de Android (npx cap update)`); if (!sw.includes(`node_modules/${d}"`)) fallo(`el plugin ${d} no está en el proyecto de iOS (npx cap update)`); } }

// (la lista de novedades de la próxima versión)
if (!existsSync(join(T, 'fichas/novedades/pendientes.md'))) fallo('falta tiendas/fichas/novedades/pendientes.md');

console.log(mal.length ? `MAL: ${mal.length}` : `Todo correcto (${leyendas.length} leyendas inventadas, las mismas en la web y en la app; versión ${v.version}, compilación ${v.build}; Android ${tsdk})`);
process.exit(mal.length ? 1 : 0);
