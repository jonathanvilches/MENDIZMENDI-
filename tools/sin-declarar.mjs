// VARIABLES SIN DECLARAR en el código del juego (src/): las que se usan donde no se ven. Un fallo así no lo avisa ni el compilador ni
// `node --check`: solo salta cuando el juego pasa por esa línea.
// (El autor, 20 dic 2026: «Se me ha vuelto a parar». La publicación 179 llevaba `reyIds` declarada dentro de un bloque de game/fronton.js
// y usada fuera, en la limpieza del final de todos los partidos: «reyIds is not defined», y el juego no volvía al menú. Esta
// comprobación lo habría dicho en medio minuto, sin jugar.)
// Uso: node tools/sin-declarar.mjs      Acaba con «sin declarar []» si todo está bien (y sale con error si hay alguna).
// La primera vez instala ESLint en node_modules/.cache/sin-declarar (no toca package.json); después va solo.
import { execFileSync } from 'child_process'; import { existsSync, mkdirSync, writeFileSync } from 'fs'; import { resolve, relative } from 'path'; import { pathToFileURL } from 'url';
const RAIZ = resolve(new URL('..', import.meta.url).pathname), DIR = resolve(RAIZ, 'node_modules/.cache/sin-declarar');
// (lo que pone el compilador al empaquetar: vite.config.js, define)
const DEL_COMPILADOR = ['__AF__', '__VERSION__', '__WEB__', '__DEV__', '__APP__', '__HDMAP__', '__FILES__', '__SOLO_HERRIZ__', '__TIENDA__', '__COMPILADO__'];
if (!existsSync(resolve(DIR, 'node_modules/eslint/package.json'))) {
  mkdirSync(DIR, { recursive: true }); writeFileSync(resolve(DIR, 'package.json'), '{"private":true}');
  console.log('instalando el comprobador (solo la primera vez)…');
  execFileSync('npm', ['i', '--no-audit', '--no-fund', '--silent', 'eslint@9', 'globals'], { cwd: DIR, stdio: 'inherit' });
}
const imp = (m) => import(pathToFileURL(resolve(DIR, 'node_modules', m)).href);
const { ESLint } = await imp('eslint/lib/api.js'), globals = (await imp('globals/index.js')).default;
const eslint = new ESLint({ cwd: RAIZ, overrideConfigFile: true, overrideConfig: [{ files: ['src/**/*.js'],
  languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.browser, ...globals.es2024, ...globals.serviceworker, ...Object.fromEntries(DEL_COMPILADOR.map(n => [n, 'readonly'])) } },
  linterOptions: { reportUnusedDisableDirectives: 'off' }, rules: { 'no-undef': 'error' } }] });
const res = await eslint.lintFiles(['src/**/*.js']), mal = [];
for (const f of res) for (const m of f.messages) mal.push(`${relative(RAIZ, f.filePath)}:${m.line} · ${m.ruleId ? m.message : 'no se puede leer: ' + m.message}`);
console.log(`${res.length} archivos`); console.log('sin declarar', JSON.stringify(mal, null, 1));
process.exit(mal.length ? 1 : 0);
