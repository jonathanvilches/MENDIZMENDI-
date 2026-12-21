// Una versión nueva de la app, para subirla a las tiendas (tiendas/LEEME.md, «Actualizar la app»). Sube el número de
// compilación (las tiendas no aceptan dos subidas con el mismo) y, si se le da, cambia la versión que ve la gente; lo pone
// igual en Android (android/app/build.gradle lo lee de version.json) y en iOS (el proyecto de Xcode), y deja preparado
// el texto de «Novedades» de esa versión en fichas/novedades/, en castellano, euskera e inglés, para rellenarlo.
// Uso, desde tiendas/:
//   node nueva-version.mjs            → misma versión, compilación +1 (otra subida de la misma versión, p. ej. tras un rechazo)
//   node nueva-version.mjs 1.1.0      → versión 1.1.0, compilación +1 (una versión con cosas nuevas)
//   node nueva-version.mjs --ver      → solo dice cuál es la de ahora
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url)), VJ = join(D, 'version.json'), PBX = join(D, 'ios/App/App.xcodeproj/project.pbxproj');
const v = JSON.parse(readFileSync(VJ, 'utf8'));
if (process.argv.includes('--ver')) { console.log(`Versión ${v.version} (compilación ${v.build})`); process.exit(0); }
const nueva = process.argv.slice(2).find(a => /^\d+\.\d+\.\d+$/.test(a));
if (process.argv.slice(2).some(a => !a.startsWith('--') && !/^\d+\.\d+\.\d+$/.test(a))) { console.error('La versión va como 1.2.0 (tres números)'); process.exit(1); }
if (nueva) v.version = nueva;
v.build += 1;
writeFileSync(VJ, JSON.stringify(v, null, 2) + '\n');
if (existsSync(PBX)) {
  const p = readFileSync(PBX, 'utf8').replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${v.version};`).replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${v.build};`);
  writeFileSync(PBX, p);
}
const N = join(D, 'fichas/novedades'), f = join(N, `${v.version}.md`), PEND = join(N, 'pendientes.md');
mkdirSync(N, { recursive: true });
// (lo que se ha ido apuntando al publicar la web desde la última versión, fichas/novedades/pendientes.md: pasa a esta versión
// como borrador y la lista se vacía)
const pend = existsSync(PEND) ? readFileSync(PEND, 'utf8') : '', corte = pend.indexOf('## Líneas');
const lineas = corte < 0 ? [] : pend.slice(corte).split('\n').filter(l => /^\s*-\s*\S/.test(l)).map(l => l.trim());
const borrador = lineas.length ? `\nApuntado al publicar la web desde la versión anterior (borrador: júntalo en pocas frases y tradúcelo):\n${lineas.join('\n')}\n` : '';
if (!existsSync(f)) writeFileSync(f, `# Novedades de la versión ${v.version}

Lo que se pega en «Novedades de esta versión» (App Store Connect) y en «Notas de la versión» (Google Play Console).
Como mucho 500 caracteres en Google Play. Frases cortas, lo que nota el jugador; sin nombres de personas reales ni marcas.
${borrador}
## es-ES
-

## eu
-

## en-US
-
`);
else if (lineas.length) writeFileSync(f, readFileSync(f, 'utf8') + borrador);
if (lineas.length) writeFileSync(PEND, pend.slice(0, corte) + '## Líneas\n\n');
console.log(`Versión ${v.version} (compilación ${v.build}). Escribe las novedades en fichas/novedades/${v.version}.md${lineas.length ? ` (lleva ${lineas.length} líneas apuntadas al publicar la web)` : ''}`);
