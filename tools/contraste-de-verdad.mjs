// LAS PRUEBAS, CON EL «ALTO CONTRASTE» DE VERDAD (30 dic 2026). El autor juega con Ajustes › Alto contraste puesto. Cuatro pruebas decían mirarlo así y no lo encendían: guardaban
// «contraste», y el juego lee «accesible» (src/util/accesible.js), con {"contraste":true} dentro. Aquí se mira que ninguna prueba vuelva a guardar el nombre que nadie lee.
// Sin navegador. Uso: node tools/contraste-de-verdad.mjs        Acaba con «contraste de verdad: []» o con la lista.
import { readdirSync, readFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url)), YO = 'contraste-de-verdad.mjs', mal = [];
const lee = readFileSync(join(AQUI, '../src/util/accesible.js'), 'utf8'); if (!/clave\('accesible'\)/.test(lee)) mal.push("src/util/accesible.js ya no guarda en clave('accesible'): pon al día esta prueba y las que lo encienden");
for (const f of readdirSync(AQUI)) { if (!/\.m?js$/.test(f) || f === YO || f.startsWith('_')) continue;
  readFileSync(join(AQUI, f), 'utf8').split('\n').forEach((l, i) => { if (/['"]?contraste['"]?\s*:\s*['"]1['"]|herripilota-contraste/.test(l)) mal.push(`tools/${f}:${i + 1} guarda «contraste», que el juego no lee: es accesible: '{"contraste":true}'`); }); }
console.log('contraste de verdad:', JSON.stringify(mal, null, 1)); process.exit(mal.length ? 1 : 0);
