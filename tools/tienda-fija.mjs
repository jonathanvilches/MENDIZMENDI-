// LA VERSIÓN DE LAS TIENDAS, A LA PAR DE LA WEB (el autor, 21 dic 2026: «La idea es ir actualizando el juego mientras decido
// sacarlo a la venta. Para que lo tengan en cuenta y vayas actualizando a la par»). Sin navegador, va en errores-fijos.mjs y
// vigila lo que se rompería en la app de tiendas/ (tiendas/LEEME.md) al cambiar el juego para la web:
//  · cada leyenda de verdad tiene su inventada en la misma fila, con el mismo pelotari base, puesto, rareza, cualidades, bonus
//    y golpe (si alguien añade o cambia una leyenda en la web, la app se quedaría sin ella o con otra distinta), y ninguna
//    inventada lleva nombre ni figura de una de verdad;
//  · la versión de Android (version.json) y la de iOS (el proyecto de Xcode) son la misma;
//  · el identificador de la app no cambia nunca (com.herripilota.app: con otro, las tiendas la tomarían por otra app y nadie
//    recibiría las actualizaciones), y Android apunta a la versión del sistema que pide Google Play (36 o más);
//  · existe la lista de novedades pendientes (tiendas/fichas/novedades/pendientes.md).
// Lo que solo se ve con la app compilada (archivos que faltan, que arranque y se juegue) lo prueba tiendas/probar-web.mjs.
// Uso: node tools/tienda-fija.mjs        Acaba con «Todo correcto» o con las líneas «FALLO …».
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'), T = join(R, 'tiendas');
const mal = [], fallo = (m) => { mal.push(m); console.log('FALLO ' + m); };

// (las dos listas, cargando el archivo como lo compila la web y como lo compila la app)
const url = pathToFileURL(join(R, 'src/data/leyendas.js')).href;
globalThis.__TIENDA__ = false; const reales = (await import(url + '?web')).LEYENDAS;
globalThis.__TIENDA__ = true; const inventadas = (await import(url + '?tienda')).LEYENDAS;
delete globalThis.__TIENDA__;
if (reales === inventadas) fallo('las leyendas de la app son las mismas que las de la web');
if (reales.length !== inventadas.length) fallo(`leyendas: ${reales.length} de verdad y ${inventadas.length} inventadas (src/data/leyendas.js, INVENTADAS: una por cada una de REALES, en la misma fila)`);
const IGUAL = ['base', 'puesto', 'rareza', 'bonus', 'golpe', 'corona'];
const nombresReales = new Set(reales.flatMap(l => [l.name, l.nombre, ...String(l.name).split(/\s+/)].filter(s => s && s.length > 3 && !/^(I|II|III|IV|V|VI|VII|VIII|IX|X)$/.test(s))));
const figuras = existsSync(join(R, 'src/assets/pelotaris/leyendas')) ? readdirSync(join(R, 'src/assets/pelotaris/leyendas')).map(f => f.replace(/[.-].*$/, '')) : [];
const ids = new Set();
reales.forEach((r, i) => {
  const t = inventadas[i]; if (!t) return;
  for (const k of IGUAL) if (JSON.stringify(r[k]) !== JSON.stringify(t[k])) fallo(`leyenda ${i + 1} (${r.id} → ${t.id}): «${k}» distinto (${JSON.stringify(r[k])} y ${JSON.stringify(t[k])})`);
  if (JSON.stringify(r.stats) !== JSON.stringify(t.stats)) fallo(`leyenda ${i + 1} (${r.id} → ${t.id}): cualidades distintas`);
  if (reales.some(x => x.id === t.id)) fallo(`la inventada ${t.id} tiene el id de una leyenda de verdad`);
  if (figuras.includes(t.id)) fallo(`la inventada ${t.id} usaría la figura de una de verdad (src/assets/pelotaris/leyendas)`);
  if (ids.has(t.id)) fallo(`dos inventadas con el id ${t.id}`); ids.add(t.id);
  for (const n of [t.name, t.nombre]) for (const real of nombresReales) if (n && new RegExp(`\\b${real.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(n)) fallo(`la inventada ${t.id} lleva el nombre de un pelotari de verdad («${real}»)`);
});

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

// (la lista de novedades de la próxima versión)
if (!existsSync(join(T, 'fichas/novedades/pendientes.md'))) fallo('falta tiendas/fichas/novedades/pendientes.md');

console.log(mal.length ? `MAL: ${mal.length}` : `Todo correcto (${reales.length} leyendas con su inventada; versión ${v.version}, compilación ${v.build}; Android ${tsdk})`);
process.exit(mal.length ? 1 : 0);
