// LOS DATOS DE CULTURA DE LA PELOTA, BIEN PUESTOS (29 dic 2026; el autor: «sería muy interesante que durante el juego se dieran datos sobre la pelota, sobre sus orígenes, datos
// técnicos, datos populares, datos sobre el frontón donde se está jugando»). Sin navegador:
//  · D1 cada dato lleva su fuente, y está en las dos lenguas;
//  · D2 se leen de un vistazo: ni un dato pasa de 120 letras, ni lo que se cuenta de un frontón de 190;
//  · D3 ninguno está dos veces, y ninguno habla de cómo se maneja el juego (ni «botón» ni «palanca»): en un partido no se explica nada de eso;
//  · D4 lo del frontón es de un frontón que existe en el juego;
//  · D5 el que sale es siempre el que menos se ha visto: no se repite ninguno hasta haber salido todos, ni sale dos veces seguidas; y el que casi no se ha visto no cuenta.
// Uso: node tools/cultura-datos.mjs   Acaba con «mal []».
import { readFileSync } from 'node:fs';
const mal = [], M = (q) => { mal.push(q); console.log('  MAL', q); }, almacen = {};
globalThis.localStorage = { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; }, key: (i) => Object.keys(almacen)[i] ?? null, get length() { return Object.keys(almacen).length; } };
const { CULTURA, FUENTES, DEL_FRONTON } = await import('../src/data/cultura.js'), { datoQueToca, datoVisto, datoDelFronton } = await import('../src/pelota/cultura.js');
const JUEGO = /bot[oó]n(es)?\b|palanca|joystick|pantalla|pulsa|toca (el|la)\b|botoi|pantaila|sakatu/i, vistos = new Map();
for (const d of CULTURA) {
  if (!FUENTES[d.f]) M(`D1 «${d.id}»: sin fuente`); for (const l of ['es', 'eu']) { const t = d[l] || ''; if (t.length < 20) M(`D1 «${d.id}»: falta en ${l}`); if (t.length > 120) M(`D2 «${d.id}» en ${l}: ${t.length} letras`); if (JUEGO.test(t)) M(`D3 «${d.id}» en ${l}: habla de cómo se maneja el juego`); }
  for (const k of [d.id, d.es]) { if (vistos.has(k)) M(`D3 «${d.id}»: repetido`); vistos.set(k, 1); }
}
const F = readFileSync(new URL('../src/data/frontones.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/data/levels.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/data/frontonesMiticos.js', import.meta.url), 'utf8');
for (const [id, t] of Object.entries(DEL_FRONTON)) { if (!new RegExp(`['"\`]${id}['"\`]|\\b${id.replace(/-/g, '\\-')}:`).test(F)) M(`D4 «${id}»: no hay ningún frontón con ese nombre`); if (t.length !== 2) M(`D4 «${id}»: no está en las dos lenguas`);
  for (const x of t) { if (x.length > 190) M(`D2 el frontón «${id}»: ${x.length} letras`); if (JUEGO.test(x)) M(`D3 el frontón «${id}»: habla de cómo se maneja el juego`); } }
if (datoDelFronton('no-existe') !== '') M('D4 un frontón sin nada que contar debería dar un texto vacío');
{ const cuenta = {}; let antes = ''; for (let i = 0; i < CULTURA.length * 3; i++) { const d = datoQueToca(i % 2 ? 'es' : 'eu'); if (d.id === antes) M(`D5 «${d.id}» sale dos veces seguidas`); antes = d.id; cuenta[d.id] = (cuenta[d.id] || 0) + 1; datoVisto(d.id, 9);
    const n = Object.values(cuenta), todos = n.length === CULTURA.length; if (Math.max(...n) - (todos ? Math.min(...n) : 0) > 1) { M(`D5 en la vez ${i + 1} «${d.id}» se repite con otros sin salir`); break; } }
  const antesV = JSON.stringify(almacen), d = datoQueToca('es'); datoVisto(d.id, 1); if (JSON.stringify(almacen) !== antesV) M('D5 un dato a la vista un segundo cuenta como visto'); }
console.log(`${CULTURA.length} datos, ${Object.keys(DEL_FRONTON).length} frontones con lo suyo, ${Object.keys(FUENTES).length} fuentes`); console.log('mal', JSON.stringify(mal)); process.exit(mal.length ? 1 : 0);
