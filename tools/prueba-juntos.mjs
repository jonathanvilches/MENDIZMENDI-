// EN HERRIZ HERRI, UNA SOLA PELOTA: HERRI PILOTA (29 dic 2026; el autor: «quiero que en Herriz Herri pongas el juego en torneos, pelota, que pongas Herri Pilota. Que quites el
// antiguo porque los dos no pueden convivir. Hay una mezcla rara»). src/web/desdeHerriz.js:
//  · J1 en Torneos, la carta de la pelota es Herri Pilota, sin el «Elige frontón» de la antigua, y no se corta nada; en el ordenador, el móvil tumbado y de pie;
//  · J2 su botón abre Herri Pilota entero —su portada y su menú—, dentro de la zona de Herriz Herri (la app instalada no salta al navegador), sin «Instalar», y con el mismo mando;
//  · J3 la partida que se llevara en Herriz Herri pasa a Herri Pilota, y la de Herriz Herri queda como estaba;
//  · J4 el botón «Herriz Herri» de la portada vuelve a Torneos, con lo que lleves en Herri Pilota; y «atrás», también;
//  · J5 el pelotari de un pueblo invita a Herri Pilota y, al salir, se vuelve a la puerta de su frontón;
//  · J6 Kike, en Otsagabia: su misión se cumple con un partido jugado en Herri Pilota, y no antes;
//  · J7 de la pelota antigua no queda ninguna entrada en el código;
//  · J8 abierto por su dirección, Herri Pilota sigue igual: con «Instalar» y sin el botón de volver.
// Uso: node tools/prueba-juntos.mjs [carpeta de fotos]   URL=http://127.0.0.1:5190 (la web compilada). Acaba con «mal []» y «errores []».
import { chromium } from 'playwright-core'; import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
const OUT = process.argv[2] || '/tmp/prueba-juntos', BASE = process.env.URL || 'http://127.0.0.1:5190', t0 = Date.now(); mkdirSync(OUT, { recursive: true });
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
// J7
{ const mira = (d) => { for (const f of readdirSync(new URL(d, import.meta.url), { withFileTypes: true })) { if (f.isDirectory()) mira(`${d}${f.name}/`); else if (/\.js$/.test(f.name)) { const s = readFileSync(new URL(d + f.name, import.meta.url), 'utf8');
    for (const x of ['freePelota', 'invitaCampeonato', 'data-frpick', 'frontonPicker', 'startPelota']) if (s.includes(x)) M(`J7 ${d.slice(3)}${f.name}: queda «${x}», de la pelota antigua de Herriz Herri`); } } }; mira('../src/'); }
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const abre = async (n, W, H, movil, perfil = null) => { const cx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: movil, isMobile: movil, serviceWorkers: 'block' }), p = await cx.newPage(); p.on('pageerror', e => errores.push(`${n}: ${e.message.slice(0, 200)}`));
  await p.addInitScript((P) => { for (const m of ['herrizherri-', 'herripilota-']) for (const [k, v] of Object.entries({ lang: 'es', 'mando-noofrecer': '1', 'pelota-repe': '0' })) if (localStorage.getItem(m + k) == null) localStorage.setItem(m + k, v);
    if (P && !localStorage.getItem('herrizherri-perfil-v1')) localStorage.setItem('herrizherri-perfil-v1', JSON.stringify(P)); }, perfil); return p; };
const PERFIL = { v: 1, name: 'Ane', avatar: 'explorador', age: 'mayor', last: 'lesaka', txapelas: 2, coins: 77, cards: [], badges: [], peaks: [], species: [], seen: { heroBenat: true, dog: true }, pelotari: { xp: 260, partidos: 5, ganados: 3, pts: {} } };
const foto = (p, n) => p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 78 }), visto = (p, s) => p.waitForFunction((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, s, { timeout: 90000 });
const donde = (p) => new URL(p.url()).pathname.replace(/^.*?(?=\/herri)/, '');
// (lista: sin la pantalla de arranque ni la de carga delante)
const lista = (p) => p.waitForFunction(() => { const tapa = (s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.02; }; return !tapa('#arranque') && !tapa('#portada-app') && !tapa('.m3-show') && !tapa('#loading:not(.hidden)') && !document.querySelector('#hp-inicio.hp-carga'); }, null, { timeout: 90000 });
const torneos = async (p, n) => { await visto(p, '#hub .s2-pelota'); await lista(p); await p.waitForTimeout(900);
  const r = await p.evaluate(() => { const c = document.querySelector('#hub .s2-pelota'), corta = [...c.querySelectorAll('h3, small, b, .sp-chips span')].filter(e => e.getClientRects().length && (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline')).map(e => e.textContent.trim()), R = c.getBoundingClientRect(), g = c.querySelector('.gx-go').getBoundingClientRect(), t = [...c.querySelectorAll('.gx-go span')].find(e => e.getClientRects().length).getBoundingClientRect(); if (t.left < g.left || t.right > g.right || t.height > g.height) corta.push('el botón');   // (el texto del botón, no su caja: la luz que lo cruza se sale por la derecha y va recortada)
    return { tit: c.querySelector('h3').textContent.trim(), stat: c.querySelector('.sp-stat').textContent.trim(), elige: !!document.querySelector('.sp-pick, [data-frpick]'), corta, img: [...c.querySelectorAll('img')].filter(i => i.complete && !i.naturalWidth).length, fuera: g.right > R.right + 1 || g.bottom > R.bottom + 1, texto: c.innerText }; });
  if (r.tit !== 'Herri Pilota') M(`J1 ${n}: la carta de la pelota se llama «${r.tit}»`); if (r.elige) M(`J1 ${n}: sigue el «Elige frontón»`); if (r.corta.length) M(`J1 ${n}: textos cortados: ${r.corta.join(' · ')}`); if (r.img) M(`J1 ${n}: ${r.img} imágenes sin cargar`); if (r.fuera) M(`J1 ${n}: el botón se sale de la carta`); return r; };
try {
  for (const [n, W, H, movil] of [['ordenador', 1280, 720, false], ['tumbado', 844, 390, true], ['de pie', 390, 844, true]]) {
    const p = await abre(n, W, H, movil, PERFIL); await p.goto(`${BASE}/herriz-herri/?screen=sports`, { timeout: 90000 });
    const c = await torneos(p, n); await foto(p, `torneos-${n.replace(' ', '-')}`); if (!/^2\b/.test(c.stat)) M(`J1 ${n}: las txapelas ponen «${c.stat}» y llevaba 2`);
    const antes = await p.evaluate(() => localStorage.getItem('herrizherri-perfil-v1'));
    await p.evaluate(() => localStorage.setItem('herrizherri-mando-v2', JSON.stringify({ casa: 'casadeprueba0123456789', moviles: [{ id: 'movilprueba0', clave: 'llavedeprueba012345678', n: 3, visto: Date.now() }] })));
    await p.locator('#hub .s2-pelota .gx-go').click(); await p.waitForURL(/\/herriz-herri\/pilota\//, { timeout: 60000 }).catch(() => M(`J2 ${n}: el botón lleva a ${donde(p)}`)); await visto(p, '.hp-jugar'); await lista(p); await p.waitForTimeout(3000); await foto(p, `portada-${n.replace(' ', '-')}`);
    const q = await p.evaluate(() => { const v = (s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, caja = (s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? [r.left, r.top, r.right, r.bottom] : null; }, C = caja('.hp-casa'), T = caja('.hp-cab h1'), D = caja('.hp-der'), cruza = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
      let P = {}; try { P = JSON.parse(localStorage.getItem('herripilota-perfil-v1')); } catch (e) { /* vacío */ }
      return { pilota: !!window.__PILOTA__, casa: v('.hp-casa'), inst: [...document.querySelectorAll('.hp-inst:not(.hp-mando)')].some(e => e.getClientRects().length), man: document.querySelector('link[rel=manifest]')?.getAttribute('href'), pisa: cruza(C, T) || cruza(C, D), alto: C ? C[3] - C[1] : 0, dentro: C ? C[0] >= 0 && C[1] >= 0 : false, nombre: P?.name, tx: P?.txapelas, partidos: P?.pelotari?.partidos }; });
    if (!q.pilota) M(`J2 ${n}: lo que se abre no es Herri Pilota`); if (!q.casa) M(`J2 ${n}: en la portada no está el botón para volver`); if (q.inst) M(`J2 ${n}: ofrece instalar desde dentro de Herriz Herri`); if (q.man !== './herriz-herri/manifest.webmanifest') M(`J2 ${n}: el manifiesto es ${q.man}`);
    if (q.pisa) M(`J2 ${n}: el botón de volver pisa el título o los de la derecha`); if (q.casa && (q.alto < 44 || !q.dentro)) M(`J2 ${n}: el botón de volver mide ${q.alto} px de alto o se sale`);
    if (q.nombre !== 'Ane' || q.tx !== 2 || q.partidos !== 5) M(`J3 ${n}: a Herri Pilota le llega ${JSON.stringify([q.nombre, q.tx, q.partidos])} y llevaba Ane, 2 y 5`);
    if (n === 'ordenador') { await p.evaluate(() => document.querySelector('.hp-mando')?.click()); await p.waitForTimeout(1500); const suyo = await p.evaluate(() => ({ id: JSON.parse(localStorage.getItem('herrizherri-mando-v2') || '{}').moviles?.[0]?.id, sale: /olvidar/i.test(document.querySelector('.mnd-ov')?.innerText || '') })); if (suyo.id !== 'movilprueba0' || !suyo.sale) M(`J2 ${n}: el móvil emparejado en Herriz Herri no vale en Herri Pilota (${JSON.stringify(suyo)})`); await p.keyboard.press('Escape'); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('.mnd-ov')?.remove()); }
    if (n === 'tumbado') { await p.locator('.hp-jugar').tap(); await visto(p, '.pm-pant'); await p.waitForTimeout(700); await foto(p, 'menu-tumbado'); await p.goBack().catch(() => {}); await visto(p, '#hp-inicio .hp-casa').catch(() => M(`J4 ${n}: «atrás» en el menú no vuelve a la portada (${donde(p)})`)); await p.waitForTimeout(900); }
    if (n === 'tumbado') { await p.goBack().catch(() => {}); } else await p.evaluate(() => document.querySelector('.hp-casa').click());
    await p.waitForURL(/\/herriz-herri\/$/, { timeout: 60000 }).catch(() => M(`J4 ${n}: se vuelve a ${donde(p)}`)); await visto(p, '#hub .s2-pelota').catch(() => M(`J4 ${n}: no se vuelve a Torneos`));
    // (una txapela más en Herri Pilota, apuntada ya fuera de él —él guarda al cerrarse—: Torneos la cuenta)
    await p.evaluate(() => { const P = JSON.parse(localStorage.getItem('herripilota-perfil-v1')); P.txapelas = 3; localStorage.setItem('herripilota-perfil-v1', JSON.stringify(P)); }); await p.goto(`${BASE}/herriz-herri/?screen=sports`, { timeout: 90000 }); const d = await torneos(p, `${n}, de vuelta`);
    if (!/^3\b/.test(d.stat)) M(`J4 ${n}: de vuelta, las txapelas ponen «${d.stat}» y en Herri Pilota hay 3`);
    const despues = await p.evaluate(() => localStorage.getItem('herrizherri-perfil-v1')), limpio = (x) => { const o = JSON.parse(x); return JSON.stringify([o.name, o.txapelas, o.coins, o.pelotari?.partidos]); }; if (limpio(antes) !== limpio(despues)) M(`J3 ${n}: la partida de Herriz Herri ha cambiado: ${limpio(antes)} → ${limpio(despues)}`);
    await p.context().close(); console.log(`${n}: ${Math.round((Date.now() - t0) / 1000)} s`);
  }
  // J5 y J6
  const toca = (p) => p.evaluate(() => document.querySelector('#dialog')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  const habla = async (p, elige) => { for (let i = 0; i < 40; i++) { const e = await p.evaluate((elige) => { const d = document.querySelector('#dialog'); if (!d) return 'nada'; const L = [...d.querySelectorAll('.choices button')].filter(b => b.getClientRects().length); if (L.length) { const b = L.find(x => x.textContent.includes(elige)); if (b) { b.click(); return 'elegido'; } return 'otras: ' + L.map(x => x.textContent).join('|'); } d.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return 'sigue'; }, elige).catch(() => 'nada'); if (e === 'elegido') return true; if (e.startsWith('otras')) { M('J5 ' + e); return false; } await p.waitForTimeout(350); } return false; };
  for (const [pueblo, n] of [['lesaka', 'J5 Lesaka'], ['otsagabia-ochagavia', 'J6 Otsagabia']]) {
    const p = await abre(n, 844, 390, true, PERFIL); await p.goto(`${BASE}/herriz-herri/?town=${pueblo}&q=low&weather=clear&skipintro=1&t=12`, { timeout: 90000 });
    const listo = async () => { await p.waitForFunction(() => window.__game?.mode === 'play', null, { timeout: 90000 }); await lista(p); }; await listo(); await p.waitForTimeout(1500);
    const kike = pueblo === 'otsagabia-ochagavia', va = async () => { await p.evaluate((k) => { const G = window.__game; G.interact({ kind: 'npc', a: k ? G.npcs.kike : G.pelotari }); }, kike); await p.waitForTimeout(500); };
    await va(); await foto(p, `dialogo-${pueblo}`); if (!await habla(p, 'Vamos')) M(`${n}: no invita a Herri Pilota`);
    await p.waitForURL(/\/herriz-herri\/pilota\//, { timeout: 60000 }).catch(() => M(`${n}: no se abre Herri Pilota (${donde(p)})`)); await visto(p, '.hp-casa'); await lista(p); await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelector('.hp-casa').click()); await p.waitForURL(/\/herriz-herri\/$/, { timeout: 60000 }); await listo().catch(() => M(`${n}: no se vuelve al pueblo`)); await p.waitForTimeout(1200);
    const L = await p.evaluate(() => { const G = window.__game, e = G.fronton?.entry; return { d: e ? Math.hypot(G.player.pos.x - e.x, G.player.pos.z - e.z) : 99, hub: !!document.querySelector('#hub')?.getClientRects().length }; }); if (L.d > 5) M(`${n}: se vuelve a ${L.d.toFixed(1)} m de la puerta del frontón`); await foto(p, `vuelta-${pueblo}`);
    if (kike) { const mision = () => p.evaluate(() => { const q = window.__game.q('pelota'); return `${q.state} ${q.step}`; });
      if (await mision() !== 'active 1') M(`${n}: tras hablar con Kike, la misión está ${await mision()}`); await va(); await p.waitForTimeout(500); if (!await habla(p, 'Ahora no')) M(`${n}: sin haber jugado, Kike no vuelve a invitar`); for (let i = 0; i < 8; i++) { await toca(p); await p.waitForTimeout(350); }
      if (await mision() !== 'active 1') M(`${n}: la misión se cumple sin haber jugado (${await mision()})`);
      await p.evaluate(() => { const P = JSON.parse(localStorage.getItem('herripilota-perfil-v1')); P.pelotari = { ...(P.pelotari || {}), partidos: (P.pelotari?.partidos || 0) + 1 }; localStorage.setItem('herripilota-perfil-v1', JSON.stringify(P)); });
      await va(); for (let i = 0; i < 40 && !(await mision()).startsWith('done'); i++) { await toca(p); await p.waitForTimeout(400); } if (!(await mision()).startsWith('done')) M(`${n}: con un partido jugado, la misión sigue ${await mision()}`); await foto(p, 'kike-cinta'); }
    await p.context().close(); console.log(`${n}: ${Math.round((Date.now() - t0) / 1000)} s`);
  }
  // J8
  { const p = await abre('J8', 844, 390, true); await p.goto(`${BASE}/herri-pilota/`, { timeout: 90000 }); await visto(p, '.hp-jugar'); await p.waitForTimeout(1500); const r = await p.evaluate(() => ({ casa: !!document.querySelector('.hp-casa'), inst: !!document.querySelector('.hp-inst:not(.hp-mando)') })); if (r.casa) M('J8 en su dirección, Herri Pilota enseña el botón de Herriz Herri'); if (!r.inst) M('J8 en su dirección, Herri Pilota ya no ofrece instalar'); await p.context().close(); }
} catch (e) { M(String(e.message).split('\n')[0].slice(0, 220)); }
await b.close(); console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify([...new Set(errores)])); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(mal.length || errores.length ? 1 : 0);
