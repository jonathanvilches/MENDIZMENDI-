// HERRI PILOTA, SIN LOS MAPAS DE HERRIZ HERRI. El autor, 29 dic 2026: «Creo que aún quedan rastros de OpenStreetMap». Los pueblos de Herriz Herri están hechos con sus datos, y su
// licencia obliga a nombrarlo. En Herri Pilota no salía escrito, pero por detrás del menú y de los partidos se levantaba el pueblo de verdad, que nadie veía, y la app llevaba los 28.
//  M1 ni al abrir, ni en un partido en un pueblo de los que tienen mapa (Leitza), se baja ninguno
//  M2 en las pantallas del jugador —portada, partido, «Privacidad y créditos»— no se nombra; el Instituto Geográfico, de donde salen los alrededores de los frontones, sí
//  M3 el registro de licencias entero no va dentro del juego: solo las fotos que se nombran, y todas
// (La app de las tiendas lo comprueba al prepararse: tiendas/preparar-web.mjs, «rastros»)
// Uso: node tools/prueba-mapas.mjs [URL=http://127.0.0.1:5190/herri-pilota/]     Medio minuto. Acaba con «mal []» y «errores []»
import { chromium } from 'playwright-core'; import { readFileSync } from 'node:fs';
const URL0 = process.env.URL || 'http://127.0.0.1:5190/herri-pilota/', mal = [], errores = [], bajados = [], ok = (c, t) => { if (!c) mal.push(t); console.log(`${c ? 'OK   ' : 'FALLO'} ${t}`); };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 844, height: 390 } }); p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
// (los archivos de mapas llevan su licencia dentro. El código común de los dos juegos —index— y el diccionario de Herriz Herri —eu— solo la nombran para él)
let mirando = []; p.on('response', r => { const n = r.url().split('/').pop().split('?')[0]; if (/\.js(on)?$/.test(n) && !/^(index|eu)-/.test(n)) mirando.push(r.text().then(t => { if (/OpenStreetMap|\bODbL\b/i.test(t)) bajados.push(n); if (/pilotaLegal/.test(n)) legal = t; }).catch(() => { })); });
let legal = ''; const nombra = () => p.evaluate(() => /openstreetmap|overture|odbl/i.test(document.body.innerText)), dicho = [];
await p.addInitScript(() => { for (const [k, v] of Object.entries({ lang: 'es', 'mando-noofrecer': '1', comentarios: 'no' })) localStorage.setItem('herripilota-' + k, v); });
await p.goto(URL0); await p.waitForFunction(() => document.querySelector('.hp-jugar') && !document.querySelector('#hp-inicio.hp-carga'), null, { timeout: 60000 }); await p.waitForTimeout(2500); if (await nombra()) dicho.push('portada');
await p.waitForFunction(() => { if (document.querySelector('.lgl-medio')) return true; (document.querySelector('[data-aj=legal]') || document.querySelector('[data-t=ayuda],[data-ajt=ayuda]') || document.querySelector('[data-a=ajustes]'))?.click(); return false; }, null, { timeout: 20000, polling: 500 }).catch(() => mal.push('M2 no se abre «Privacidad y créditos»'));
const cred = await p.evaluate(() => ({ t: document.querySelector('.lgl-medio')?.textContent || '', fotos: document.querySelectorAll('.lgl-fotos li').length })); if (/openstreetmap|overture|odbl/i.test(cred.t)) dicho.push('créditos'); ok(/Instituto Geográfico Nacional/.test(cred.t), 'M2 los créditos nombran al Instituto Geográfico Nacional');
const filas = readFileSync('legal/registro-licencias.csv', 'utf8').split('\n').filter(l => /^(Foto de frontón|Tarjeta de campeonato):/.test(l)).filter(l => !/^\s*(foto\s+)?CC0/i.test(l.split(';')[4] || '')).length; ok(cred.fotos === filas && filas > 10, `M3 las ${cred.fotos} fotos con autor, nombradas (en el registro, ${filas})`);
await p.goto(URL0); await p.waitForFunction(() => document.querySelector('.hp-jugar') && !document.querySelector('#hp-inicio.hp-carga'), null, { timeout: 60000 });
await p.waitForFunction((id) => { const c = document.querySelector(`.frg-c[data-f="${id}"]`); if (c?.classList.contains('sel')) return true; (c || ['[data-a=frontones]', '.hp-jugar'].map(s => document.querySelector(s)).find(Boolean))?.click(); return false; }, 'leitza', { timeout: 40000, polling: 600 });
await p.waitForFunction(() => { const M = window.__game?.pelotaMatch; if (M?.game && M.o?.you?.rig?.char?.golpes) return true; const q = (s) => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).pop(); (q('.lg-root:not(.out) .c3-jugar') || q('[data-mat-go]') || q('[data-pel-go]') || q('[data-a=ok]'))?.click(); return false; }, null, { timeout: 60000, polling: 300 });
const sitio = await p.evaluate(() => [window.__game.pelotaMatch.o.realId, window.__game.def?.id]); if (await nombra()) dicho.push('partido'); await Promise.all(mirando);
ok(sitio[0] === 'leitza' && !bajados.length, `M1 abierto y jugando en ${sitio[0]}, mapas bajados: ${JSON.stringify([...new Set(bajados)])}`);
ok(!dicho.length, `M2 pantallas que lo nombran: ${JSON.stringify(dicho)}`);
ok(legal && !/registro|Trazado de los pueblos|Cimas del mapa/.test(legal), `M3 el módulo de créditos, sin el registro entero (${legal.length} letras)`);
console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify([...new Set(errores)])); await b.close(); process.exit(mal.length || errores.length ? 1 : 0);
