// LOS DATOS DE LA PELOTA QUE CUENTAN LOS COMENTARISTAS, BIEN PUESTOS (29 dic 2026; el autor: «datos sobre la pelota, sobre sus orígenes, datos técnicos, datos populares» y «quiero que lo
// digan los comentaristas»). Sin navegador:
//  · D1 cada dato lleva su fuente (tools/cultura-fuentes.mjs) y se dice en un suspiro: 120 letras como mucho;
//  · D2 ninguno está dos veces, y ninguno habla de cómo se maneja el juego: en un partido no se explica nada de eso;
//  · D3 lo que ya está en el guion (src/pelota/guionVoz.js) está grabado, con la voz que toca, y dice lo mismo que aquí; y no hay dato en el guion sin su fuente;
//  · D4 cada frontón con nombre propio en el guion tiene grabada su historia;
//  · D5 el juego de pelota no escribe ninguno en la pantalla: ni un «¿Sabías que…?» en su código (los de los pueblos son de Herriz Herri).
//  · D6 los que cuentan con la pared izquierda («…de pared izquierda, como este») no se dicen en una plaza ni en un trinquete, y sí en un frontón que la tiene.
// Uso: node tools/cultura-datos.mjs   Acaba con «mal []».
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { DATOS, FUENTES } from './cultura-fuentes.mjs';
import { GUION } from '../src/pelota/guionVoz.js';
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const { Comentarios } = await import('../src/pelota/comenta.js');
const mal = [], M = (q) => { mal.push(q); console.log('  MAL', q); }, R = new URL('../src/', import.meta.url).pathname, voz = (k, q) => existsSync(`${R}assets/voz/${q === 'M' ? 'hombre' : 'mujer'}/es/${k}.mp3`);
const JUEGO = /bot[oó]n(es)?\b|palanca|joystick|pantalla|pulsa|toca (el|la)\b/i, vistos = new Set(); let grabados = 0;
for (const [k, q, f, t] of DATOS) {
  if (!FUENTES[f]) M(`D1 «${k}»: sin fuente`); if (t.length < 20 || t.length > 120) M(`D1 «${k}»: ${t.length} letras`); if (!/^[ME]$/.test(q)) M(`D1 «${k}»: sin quien lo cuente`);
  if (vistos.has(k) || vistos.has(t)) M(`D2 «${k}»: repetido`); vistos.add(k).add(t); if (JUEGO.test(t)) M(`D2 «${k}»: habla de cómo se maneja el juego`);
  if (GUION[k]) { grabados++; if (GUION[k][0] !== q || GUION[k][1] !== t) M(`D3 «${k}»: el guion no dice lo mismo`); }
}
for (const [k, [q]] of Object.entries(GUION)) { if (!/^(h-\d+|d-historia-.+|f-.+-\d+)$/.test(k)) continue; if (!voz(k, q)) M(`D3 «${k}»: sin grabar`); if (/^h-/.test(k) && +k.slice(2) > 12 && !vistos.has(k)) M(`D3 «${k}»: en el guion y sin fuente`); }
const sedes = Object.keys(GUION).filter(k => /^f-.+-k$/.test(k) && k !== 'f-fuera-k').map(k => k.slice(2, -2)), sin = sedes.filter(s => !GUION[`f-${s}-1`]); if (sin.length) M(`D4 frontones sin historia grabada: ${sin.join(', ')}`);
const anda = (d) => readdirSync(d, { withFileTypes: true }).flatMap(x => x.name === 'assets' ? [] : x.isDirectory() ? anda(d + x.name + '/') : /\.js$/.test(x.name) ? [d + x.name] : []);
for (const f of [...anda(R + 'pelota/'), ...['townDeportes', 'introDron', 'llegadas', 'fronton', 'torneo', 'circuito'].map(x => `${R}game/${x}.js`)]) { const s = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, ''); if (/sab[ií]as que…?\?/i.test(s.replace(/"d-[^\n]*/g, ''))) M(`D5 ${f.slice(R.length)} escribe un «¿Sabías que…?»`); }
const dichos = (cancha) => { const D = new Set(); for (let i = 0; i < 40; i++) { const c = new Comentarios('es', 'duo'); c.ctx = { cancha }; for (let f; (f = c.frase('h', true));) D.add(f.id); } return D; };
for (const cancha of ['izquierda', 'plaza', 'trinquete']) { const D = dichos(cancha), pared = ['h-2', 'h-30'].filter(k => GUION[k]); if (cancha === 'izquierda' ? pared.some(k => !D.has(k)) : pared.some(k => D.has(k))) M(`D6 en ${cancha}: ${pared.filter(k => D.has(k)).join(', ') || 'no se dicen los de la pared izquierda'}`); if (D.size < 40) M(`D6 en ${cancha} solo salen ${D.size} datos`); }
console.log(`${DATOS.length} datos con fuente, ${grabados} grabados · ${sedes.length} frontones con su historia`); console.log('mal', JSON.stringify(mal)); process.exit(mal.length ? 1 : 0);
