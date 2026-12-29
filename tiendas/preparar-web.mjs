// Prepara tiendas/www, la web que va dentro de la app de Herri Pilota (App Store y Google Play; LEEME.md):
//  1. compila la versión de las tiendas: TIENDA=1 npx vite build (vite.config.js), que sale en tiendas/www con las leyendas
//     inventadas, su portada y la envoltura nativa (src/web/nativo.js)
//  2. le quita lo que es solo de Herriz Herri (el juego de los pueblos), según la carpeta de src/assets de la que sale cada
//     archivo (tiendas/www/.vite/manifest.json): los montes, las láminas grandes, el mapa del inicio, el fútbol, la fauna,
//     la flora… En Herri Pilota no se piden nunca (medido con las pruebas de antes de publicar, 21 dic 2026), y en la app
//     no hay forma de llegar a ellos
//  3. quita lo de la web que no sirve dentro de una app (el service worker, la lista de descargas, el mando del móvil)
//  4. dice cuánto ocupa
// Uso, desde la carpeta tiendas/:  node preparar-web.mjs            (compila y recorta)
//                                  node preparar-web.mjs --sin-compilar   (solo recorta lo ya compilado)
// Luego: npx cap sync   (copia tiendas/www a los proyectos de Android y de iOS)
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, rmSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..'), WWW = join(RAIZ, 'tiendas/www');

// Las carpetas de src/assets que son solo de Herriz Herri. Si algún día Herri Pilota usa alguna, se quita de aquí: la
// prueba (node probar-web.mjs) avisa de cualquier archivo que el juego pida y no esté.
const FUERA = [
  'src/assets/cimas/',            // los montes y sus fotos (el buzón de cumbre)
  'src/assets/laminas/grande/',   // las láminas de 2560 px de las portadas de los pueblos
  'src/assets/laminas/pano/',     // las panorámicas de los pueblos
  'src/assets/relieve/',          // el mapa 3D del inicio: relieve y ortofotos de las comarcas
  'src/assets/tradiciones/',      // las tradiciones de los pueblos
  'src/assets/leyendas/',         // las ilustraciones de los cuentos y leyendas (no las de pelota: src/assets/pelotaris/leyendas)
  'src/assets/fauna/',            // las fotos de los animales
  'src/assets/flora/',            // las fotos de las plantas
  'src/assets/isla/',             // la isla del mapa
  'src/assets/jugadores/',        // los futbolistas
  'src/assets/voz/vecinos/',      // las voces de los vecinos de los pueblos
  'src/assets/escudos/casas/',    // los escudos de las casas (la lectura de fachadas)
  'src/assets/escudos/oficios/',  // los oficios
  'src/assets/pelotaris/leyendas/', // las figuras de las leyendas de verdad: en la app las leyendas son inventadas y no las usan
];

if (!process.argv.includes('--sin-compilar')) execSync('npx vite build', { cwd: RAIZ, stdio: 'inherit', env: { ...process.env, TIENDA: '1' } });
const MAN = join(WWW, '.vite/manifest.json');
if (!existsSync(MAN)) { console.error('Falta tiendas/www/.vite/manifest.json: compila con TIENDA=1 npx vite build'); process.exit(1); }
const man = JSON.parse(readFileSync(MAN, 'utf8'));
// (de esas carpetas, lo que Herri Pilota sí pide: la foto del frontón en grande, detrás de su pantalla de carga en un monitor o una tableta. 22 dic 2026)
const QUEDA = ['src/assets/laminas/grande/dep-fronton.webp'];
const fueraArchivo = (src) => FUERA.some(p => src.startsWith(p)) && !QUEDA.includes(src);
let n = 0, b = 0;
const enUso = new Set();
for (const e of Object.values(man)) if (e.src && !fueraArchivo(e.src)) enUso.add(e.file);   // (un archivo que salga también de una carpeta que se queda, se queda)
for (const e of Object.values(man)) {
  if (!e.src || !fueraArchivo(e.src) || enUso.has(e.file)) continue;
  const f = join(WWW, e.file); if (!existsSync(f)) continue;
  b += statSync(f).size; n++; rmSync(f);
}
for (const x of ['sw.js', 'todo.json', 'mando', '.vite']) rmSync(join(WWW, x), { recursive: true, force: true });

// (Y NINGÚN MAPA CON OBLIGACIÓN DE NOMBRAR A SU AUTOR —29 dic 2026; el autor: «Creo que aún quedan rastros de OpenStreetMap»—: los de los pueblos son de Herriz Herri.
// Si algo del código los vuelve a traer, no hay app que subir: vite.config.js, sinMapas)
const rastros = readdirSync(WWW, { recursive: true }).filter(f => /\.(js|json|html|css|csv)$/.test(f) && /openstreetmap|overture ?maps|\bODbL\b/i.test(readFileSync(join(WWW, f), 'utf8')));
if (rastros.length) { console.error('Quedan mapas de Herriz Herri en la app:', rastros.join(', ')); process.exit(1); }

const pesa = (d) => readdirSync(d, { withFileTypes: true }).reduce((s, x) => s + (x.isDirectory() ? pesa(join(d, x.name)) : statSync(join(d, x.name)).size), 0);
const mb = (x) => (x / 1e6).toFixed(0) + ' MB';
console.log(`Quitados ${n} archivos de Herriz Herri (${mb(b)}). La web de la app ocupa ${mb(pesa(WWW))} (${readdirSync(join(WWW, 'assets')).length} archivos en assets).`);
