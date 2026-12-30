// LOS DATOS DE LOS FRONTONES, SIN NAVEGADOR (unos segundos). Cada réplica es una lista de colores, letras, escudos, postes y edificios escrita a mano: si una
// palabra está mal —una letra que no existe, un escudo sin dibujar, un suelo de un tipo que no hay—, el juego no avisa: sale la letra del sistema, un hueco o un
// llano gris, y no se ve hasta jugar en ese frontón. (28 dic 2026; el autor: «Es muy importante que sean exactamente igual para que la gente de esos pueblos se
// identifique».) Mira:
//   D1 todos los frontones de la lista tienen su modelo;  D2 las letras de cada rótulo existen (court.js LETRAS) y su archivo está en ui/fonts.css;
//   D3 los escudos y dibujos existen (salas.js ESCUDOS_FOTO);  D4 las piezas de alrededor son de un tipo que el juego sabe hacer (lugar.js);
//   D7 el cubierto de cada pueblo no lleva escrito lo de otro y su nombre se lee en la pared;  D5 los colores son colores;  D6 en Herriz Herri no cambia nada: sin PILOTA, los frontones son los de antes (los de la rama publicada, o los que diga ANTES=)
// node tools/frontones-datos.mjs   → «datos: todo correcto»
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const mal = [], M = (q) => mal.push(q), ARCH = ['frontonArq.js', 'frontonLugar.js', 'frontones.js', 'frontonesMiticos.js', 'frontonReal.js'];
const lee = (f, ref) => { try { return ref ? execFileSync('git', ['show', `${ref}:${f}`], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }) : fs.readFileSync(f, 'utf8'); } catch (e) { return null; } };
async function carga(pilota, ref) { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'frontones-'));
  fs.writeFileSync(d + '/package.json', '{"type":"module"}');
  for (const f of ARCH) { const t = lee('src/data/' + f, ref); if (t == null) continue; fs.writeFileSync(`${d}/${f}`, t.replace(/import \{ PILOTA \} from '[^']+';/, `const PILOTA = ${pilota};`).replace(/import TODOS from '\.\/frontones-pueblos\.json';/, () => `const TODOS = ${lee('src/data/frontones-pueblos.json', ref)};`)); }
  const o = {}; for (const f of ARCH) if (fs.existsSync(`${d}/${f}`)) o[f] = await import(`${d}/${f}`); fs.rmSync(d, { recursive: true, force: true }); return o; }
const A = await carga(true), court = lee('src/pelota/court.js'), salas = lee('src/pelota/salas.js'), lugar = lee('src/pelota/lugar.js'), css = lee('src/ui/fonts.css');
const { MODELOS } = A['frontonArq.js'], { DESTACADOS } = A['frontones.js'], { MITICOS } = A['frontonesMiticos.js'], { LUGAR } = A['frontonLugar.js'];
const linea = court.slice(court.indexOf('export const LETRAS'), court.indexOf('if (typeof document', court.indexOf('export const LETRAS'))), letras = new Map([...linea.matchAll(/(\w+): \['"([^"]+)"/g)].map(m => [m[1], m[2]]));
const dib = new Set([...salas.slice(salas.indexOf('export const ESCUDOS_FOTO')).split('};')[0].matchAll(/['"]?([\w-]+)['"]?\s*:\s*\w+/g)].map(m => m[1]));
const TIPOS = new Set(lugar.match(/const PIEZA = \{([^}]+)\}/)[1].split(',').map(x => x.trim().split(':')[0])), SUELOS = new Set(['hierba', 'asfalto', 'adoquin', 'hormigon', 'tierra', 'caucho']), VIEJAS = new Set(['serif', 'cond', 'sans']);
for (const [k, f] of letras) if (!css.includes(`font-family: '${f}'`)) M(`D2 la letra ${k} («${f}») no tiene archivo en ui/fonts.css`);
const COLOR = /^(#([0-9a-f]{3}|[0-9a-f]{6})|rgba?\([\d., ]+\))$/i, CLAVES_COLOR = /^(color|frontis|wall|floor|contra|line|mark|numeros|marco|marcoIzq|rayaIzq|rayaFrontis|chapa|cap|seat|seat2|stone|stoneLlaga|stoneFilo|alto|sobre|claro|fondo|cercha|cubierta|pilar|bancos|gradaColor|gradaCanto|numColor|tinta|muro|copa|cielo|suelo|sol|arriba|izqColor|izqArriba|textoColor)$/;
function mira(id, o, donde) { if (Array.isArray(o)) { o.forEach((x, i) => mira(id, x, `${donde}[${i}]`)); return; } if (!o || typeof o !== 'object') return;
  for (const [k, v] of Object.entries(o)) { const q = `${id}: ${donde}.${k}`;
    if ((k === 'fuente' || k === 'letra') && typeof v === 'string' && !letras.has(v) && !VIEJAS.has(v)) M(`D2 ${q}: no existe la letra «${v}»`);
    if (k === 'dibujo' && typeof v === 'string' && !dib.has(v)) M(`D3 ${q}: no existe el dibujo «${v}»`);
    if (typeof v === 'string' && CLAVES_COLOR.test(k) && v.startsWith('#') && !COLOR.test(v)) M(`D5 ${q}: «${v}» no es un color`);
    if (v && typeof v === 'object') mira(id, v, `${donde}.${k}`); } }
const piezas = (id, L) => { for (const [i, p] of (L || []).entries()) { if (!p?.t) continue; if (!TIPOS.has(p.t)) M(`D4 ${id}: la pieza ${i} es de un tipo que no existe («${p.t}»)`); if (p.t === 'suelo' && p.tipo && !SUELOS.has(p.tipo)) M(`D4 ${id}: el suelo ${i} es «${p.tipo}», que no existe`); } };
let n = 0; for (const F of DESTACADOS) { const m = MODELOS[F.foto] || MODELOS[F.id]; if (!m && F.tipo !== 'trinquete' && !['labrit'].includes(F.id)) M(`D1 ${F.id}: sin modelo`); mira(F.id, { look: F.look, arqX: F.arqX }, 'ficha'); n++; }
for (const [k, m] of Object.entries(MODELOS)) { mira(k, m, 'modelo'); piezas(k, m?.x?.fuera || m?.fuera || m?.arqX?.fuera); }
for (const F of MITICOS) { mira(F.id, { look: F.look, arqX: F.arqX, sala: F.sala }, 'mítico'); n++; }
for (const [k, L] of Object.entries(LUGAR)) piezas(k, Array.isArray(L) ? L : L?.piezas);
// D7: el cubierto de cada pueblo toma la forma de otro frontón, pero no lo que lleva escrito (29 dic 2026: el de Etxalar decía «EDERRENA PILOTALEKUA»), y su nombre se lee en su pared
// (y en Herriz Herri también: el autor, el mismo día, «corrige todo, sí»)
const H = await carga(false);
for (const [juego, X0] of [['Herri Pilota', A], ['Herriz Herri', H]]) { const { MODELO_TOWN, lookPueblo, arqXPueblo, contrasteDe, LETRA_CLARA } = X0['frontonArq.js'];
  if (!lookPueblo) M('D7 falta lookPueblo (data/frontonArq.js): el cubierto de un pueblo lleva los rótulos de otro'); else for (const [t, k] of Object.entries(MODELO_TOWN)) { if (t.startsWith(k) || k === 'navarra-arena') continue;
    const L = lookPueblo({ id: t }, k), X = arqXPueblo({ id: t }, k), T = L.letrero || {}; if (T.piezas || T.dibujo || T.pie || L.rotulos?.length || X?.adornos?.some(a => a.dibujo)) M(`D7 ${juego}, ${t}: lleva escrito lo del frontón de ${k}`);
    const c = contrasteDe(T.color || LETRA_CLARA, L.wall || L.frontis); if (c < 2.5) M(`D7 ${juego}, ${t}: su nombre no se lee en la pared (contraste ${c.toFixed(1)})`); } }
// D6
const ref = process.env.ANTES || 'origin/main', V = await carga(false, ref), RAYAS = new Set(['soloSaque', 'rayaK', 'rayaSaque', 'rayaLado', 'rayasSuelo', 'cuadrosCortos']), llano = (a) => JSON.stringify(a, (k, v) => RAYAS.has(k) ? undefined : typeof v === 'function' ? String(v) : v), igual = (a, b) => llano(a) === llano(b); let vistos = 0;
// (RAYAS: las líneas del suelo que cada frontón pintaba por su cuenta; desde la 249 las pone el partido, según el reglamento, y ya no están en los datos)
for (const [f, k] of [['frontonArq.js', 'MODELOS'], ['frontones.js', 'DESTACADOS'], ['frontonesMiticos.js', 'MITICOS'], ['frontonLugar.js', 'LUGAR']]) { if (!V[f]?.[k]) continue; vistos++; if (!igual(H[f][k], V[f][k])) M(`D6 Herriz Herri: ${k} (${f}) ya no es como el publicado`); }
console.log(`${n} frontones, ${letras.size} letras, ${dib.size} dibujos; Herriz Herri comparado con ${ref} en ${vistos} listas`);
for (const m of mal) console.log('  MAL', m); console.log(mal.length ? `datos: ${mal.length} fallos` : 'datos: todo correcto'); process.exit(mal.length ? 1 : 0);
