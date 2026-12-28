// EL PRIMER DÍA DE UN JUGADOR NUEVO (27 dic 2026). El autor: «Tienes que hacer una revisión a fondo, auditar todo, imaginándote que saliera este juego online
// para que todo funcionara perfectamente, que todo tuviera un sentido, un flujo correcto». Lo que salió al recorrer el juego con los ojos de quien lo abre por
// primera vez, sin nada guardado. Con la web compilada en el 5190, en el ordenador (1280 × 720, con ratón) y en el móvil tumbado (844 × 390, con el dedo):
//  E1 · al abrir, la portada tiene «Jugar» y con un toque de verdad se llega al menú —también si el toque llega con la pregunta «¿Juegas con el móvil de mando?»
//       recién salida encima, en el ordenador: antes se lo comía el velo—; sin errores ni archivos que falten;
//  E2 · en el menú, la carta grande no le dice «Continuar» a quien no ha jugado nunca (dice «Empieza aquí»); con algún partido jugado, sí «Continuar»;
//  E3 · «Partido libre» se llama igual de principio a fin: en la carta del menú, al elegir pelotari y antes de jugar (antes, «Amistoso», «Partido libre» y
//       «Partido de exhibición» para lo mismo);
//  E4 · en su primer partido, mientras el juego espera el saque, se le dice quién saca y cómo (antes solo salía el consejo del súper golpe); con dos partidos ya
//       empezados, no: en el partido no se explica nada más, como quiere el autor;
//  E6 · tu pelotari tiene la misma cara en todas partes: en «Tu perfil», en «Elige tu pelotari» —donde tu carta es la primera y la marcada—, antes de jugar y en
//       el partido, su modelo (antes, a quien no había elegido nada le tocaba en el partido el de rizos de las cartas de prueba, y en el menú, Iñigo);
//  E7 · y la misma media: la de su carta al elegirlo es la de la pantalla del partido (antes, 71 y 73: cada pantalla la calculaba a su manera);
//  E8 · en «Elige tu pelotari» no queda ninguna carta de prueba, y quien había elegido una (28 dic 2026: ya no salen) abre el juego con su pelotari, de azul y con su
//       carta marcada: ni la cara del de rizos ni la camiseta roja se le quedan puestas sin poder cambiarlas (el veterano de esta prueba las trae guardadas);
//       (y con una leyenda, igual: la de su carta es la de la pantalla del partido; antes, 99 y 93, y tres caras distintas —28 dic—);
//  E5 · cada pantalla del camino se puede tocar: ningún botón a la vista con otra cosa encima de su centro (tools/tapados-pagina.mjs).
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5195 (el juego sin compilar) · FOTOS=carpeta (guarda capturas) · SOLO=ordenador, ordenador-veterano, ordenador-leyenda o movil (una de las cuatro partes, para pasarlas a la vez)
import { chromium } from 'playwright-core'; import fs from 'node:fs';
import { TAPADOS } from './tapados-pagina.mjs';
const URL = process.env.URL || 'http://127.0.0.1:5190', FOTOS = process.env.FOTOS || '', mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const LEY = { id: 'arrizabal', name: 'Arrizabal' };   // (data/leyendas.js; su base, Xabier)
const M = (t) => { mal.push(t); console.log('  MAL', t); };
const SERVIDORES = /mqtt|peerjs|ntfy|shiftr|emqx|hivemq|mosquitto|eclipse/i;   // (los del móvil como mando: aquí no hay red para ellos)

for (const [nom, vw, vh, tactil] of [['ordenador', 1280, 720, false], ['movil', 844, 390, true]]) {
  // (tres jugadores: el que abre el juego por primera vez, el que ya ha empezado dos partidos y —28 dic 2026— el que juega con una leyenda, «Arrizabal», que lleva la cara y la media de su carta)
  for (const quien of ['nuevo', 'veterano', 'leyenda']) { const veterano = quien !== 'nuevo', ley = quien === 'leyenda';
    if (veterano && nom !== 'ordenador') continue; if (process.env.SOLO && process.env.SOLO !== nom + (veterano ? '-' + quien : '')) continue;
    console.log(`— ${nom} (${vw} × ${vh}) · ${ley ? 'con una leyenda' : veterano ? 'con dos partidos empezados' : 'jugador nuevo, sin nada guardado'}`);
    const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: tactil, isMobile: tactil, locale: 'es-ES' }); const p = await ctx.newPage();
    p.on('pageerror', e => { const t = String(e.message || e).slice(0, 300); if (!errores.includes(t)) errores.push(t); });
    const faltan = []; p.on('response', r => { if (r.status() >= 400 && !SERVIDORES.test(r.url())) faltan.push(`${r.status()} ${r.url().slice(-80)}`); });
    // (el nuevo, sin nada: ni idioma elegido —es-ES el del navegador—; al otro, lo que deja haber jugado: los consejos ya gastados y un partido en su cuenta)
    if (veterano) await p.addInitScript((mas) => { localStorage.setItem('herripilota-pelotaris-nuevo-tuyo', 'rizos'); localStorage.setItem('herripilota-pelotaris-nuevo-color', 'rojo'); localStorage.setItem('herripilota-pelota-consejos', '2'); localStorage.setItem('herripilota-perfil-v1', JSON.stringify({ v: 1, name: 'Jon', avatar: 'pelotari', pelotari: { partidos: 3, xp: 120 }, seen: { heroBenat: true, dog: true }, settings: { quality: 'low' }, ...mas })); }, ley ? { leyendas: { [LEY.id]: 1 }, pelotaYo: LEY.name } : {});
    const toca = async (sel) => { const c = await p.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find(x => x.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel); if (!c) return false; if (tactil) await p.touchscreen.tap(c[0], c[1]); else await p.mouse.click(c[0], c[1]); return true; };
    const tapados = async (donde) => { const Q = await p.evaluate(TAPADOS); if (Q.length) M(`E5 ${nom}, ${donde}: botón(es) tapado(s): ${Q.slice(0, 3).join(' · ')}`); };
    // (la cara, por el nombre de su figura o de su modelo: «chico9», «chica1»… o «rizos», la del de las cartas de prueba, que ya no están)
    const cara = (t) => { const m = /(chico|chica)\d+/.exec(String(t || '')); return m ? m[0] : /pelotari[_-]nuev|figura-pelotari/.test(String(t || '')) ? 'rizos' : ''; }, caras = {};
    const mira = async (donde, sel) => { caras[donde] = cara(await p.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find(x => x.getClientRects().length); return e?.currentSrc || e?.src || ''; }, sel)); };
    const medias = {}, media = (sel) => p.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find(x => x.getClientRects().length); return +(/\d{2}/.exec(e?.textContent || '')?.[0] || 0); }, sel);
    const foto = async (n) => { if (FOTOS) await p.screenshot({ path: `${FOTOS}/estreno-${nom}${veterano ? '-' + quien : ''}-${n}.png` }); };

    // E1
    await p.goto(URL + '/?app=pilota', { timeout: 300000 });
    try { await p.waitForSelector('.hp-jugar', { timeout: 300000 }); } catch (e) { M(`E1 ${nom}: la portada no enseña «Jugar»`); await ctx.close(); continue; }
    await p.waitForTimeout(2200); await foto('1-portada'); await tapados('la portada');
    // (en el ordenador, a quien entra por primera vez se le pregunta a los pocos segundos si quiere jugar con el móvil de mando, y la pregunta sale encima de la
    // portada. Se toca «Jugar» con ella delante —lo que le pasa a quien iba a pulsarlo justo entonces—: el toque no se puede perder)
    if (!tactil && !veterano) { try { await p.waitForSelector('.mnd-ov.mnd-of', { timeout: 15000 }); await p.waitForTimeout(500); await foto('1b-pregunta'); console.log('  «Jugar», tocado con la pregunta del mando delante'); } catch (e) { console.log('  (la pregunta del mando no ha salido)'); } }
    await toca('.hp-jugar');
    // (en el menú de verdad: la portada, fuera, y la carta del partido libre, a la vista y sin nada encima. El menú se monta detrás de la portada: que exista no basta)
    try { await p.waitForFunction(() => { const c = document.querySelector('.pm-pant [data-a=libre]'); if (!c || document.querySelector('#hp-inicio')) return false; const r = c.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && c.contains(t); }, null, { timeout: 60000, polling: 200 }); }
    catch (e) { await foto('2-no-llega'); M(`E1 ${nom}: tocar «Jugar» en la portada no lleva al menú${!tactil && !veterano ? ' (con la pregunta del móvil de mando delante, el toque se pierde)' : ''}`); await ctx.close(); continue; }
    await p.waitForTimeout(1800); await foto('2-menu'); await tapados('el menú');

    // E2
    const menu = await p.evaluate(() => ({ grande: (document.querySelector('.pm-dest .pm-kick')?.textContent || '').trim(), libre: (document.querySelector('[data-a=libre] b, [data-a=libre] .cp-name')?.textContent || document.querySelector('[data-a=libre]')?.textContent || '').trim() }));
    if (!veterano && /continuar/i.test(menu.grande)) M(`E2 ${nom}: a quien no ha jugado nunca, la carta grande le dice «${menu.grande}»`);
    if (!veterano && !menu.grande) M(`E2 ${nom}: la carta grande del menú no lleva su rótulo`);
    if (veterano && !/continuar|nueva/i.test(menu.grande)) M(`E2 ${nom}: con partidos jugados, la carta grande dice «${menu.grande}» (se esperaba «Continuar»)`);
    console.log(`  menú: la carta grande dice «${menu.grande}»`);

    // (las cartas del menú son fotos ilustradas, cada una con un pelotari; donde el menú te enseña a ti es en «Tu perfil»)
    if (await p.evaluate(() => { const e = document.querySelector('.pm-pant [data-a=mio]'); e?.click(); return !!e; })) { await p.waitForSelector('.lg-root:not(.out) [data-pf="0"]', { timeout: 20000 }).catch(() => { }); await p.evaluate(() => document.querySelector('.lg-root:not(.out) [data-pf="0"]')?.click()); await p.waitForTimeout(1800); if (!ley) await mira('tu perfil', '.pf-pant img, .lg-root:not(.out) .pf img'); await foto('2b-perfil'); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('.lg-root:not(.out) .pf-pant'), null, { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(900); }
    // E3: el partido libre, con su nombre, hasta la pantalla de antes de jugar
    if (!/partido libre/i.test(menu.libre)) M(`E3 ${nom}: en el menú no hay carta «Partido libre» («${menu.libre.slice(0, 40)}»)`);
    await toca('.pm-pant [data-a=libre]');
    try { await p.waitForSelector('.lg-root:not(.out) [data-a=ok]', { timeout: 60000 }); } catch (e) { const hay = await p.evaluate(() => [...document.querySelectorAll('.lg-root:not(.out), .mnd-ov, [role=dialog], .pel-panel')].map(x => (x.className + ': ' + (x.innerText || '').replace(/\s+/g, ' ').slice(0, 70)))); M(`E3 ${nom}: «Partido libre» no abre la elección de pelotari (a la vista: ${JSON.stringify(hay).slice(0, 300)})`); await foto('3-no-abre'); await ctx.close(); continue; }
    await p.waitForTimeout(1500); await foto('3-elige'); await tapados('«Elige tu pelotari»');
    { const c = await p.evaluate((ley) => { const L = [...document.querySelectorAll('.lg-root:not(.out) .ep2-mini')], i = L.findIndex(x => x.classList.contains('on')); return { primera: !!L[0]?.classList.contains('mia'), marcada: ley ? (L[i]?.getAttribute('aria-label') || '').startsWith(ley) : !!L[i]?.classList.contains('mia'), src: L[ley ? i : 0]?.querySelector('img')?.currentSrc || '',
        prueba: L.filter(x => /prueba|proba\b|en prueba|^nuevo\b|berria/i.test(`${x.innerText} ${x.getAttribute('aria-label')}`)).map(x => x.innerText.replace(/\s+/g, ' ').trim()) }; }, ley ? LEY.name : '');
      if (c.prueba.length) M(`E8 ${nom}: en «Elige tu pelotari» quedan cartas de prueba: ${c.prueba.join(' · ')}`);
      caras['tu carta'] = cara(c.src); medias['al elegirlo'] = await media(`.lg-root:not(.out) .ep2-mini.${ley ? 'on' : 'mia'}`); if (!c.primera) M(`E6 ${nom}: en «Elige tu pelotari», tu carta no es la primera`); if (!c.marcada) M(`E6 ${nom}: ${ley ? 'a quien jugó la última vez con una leyenda' : veterano ? 'a quien había elegido una carta de prueba' : 'a quien juega por primera vez'} no se le marca su pelotari, sino otra carta`); }
    const elige = await p.evaluate(() => (document.querySelector('.lg-root:not(.out)')?.innerText || '').replace(/\s+/g, ' '));
    if (!/partido libre/i.test(elige)) M(`E3 ${nom}: al elegir pelotari no pone «Partido libre»`);
    await toca('.lg-root:not(.out) [data-a=ok]');
    try { await p.waitForFunction(() => !!window.__game?.pelotaMatch && !!document.querySelector('.pel-go:not(.alt)'), null, { timeout: 300000, polling: 300 }); } catch (e) { M(`E3 ${nom}: el partido libre no llega a la pantalla de antes de jugar (${String(e.message || e).split('\n')[0].slice(0, 120)})`); await foto('4-no-llega'); await ctx.close(); continue; }
    await p.waitForTimeout(1500); await foto('4-antes'); await tapados('antes de jugar');
    const antes = await p.evaluate(() => (document.querySelector('.pel-root')?.innerText || document.body.innerText || '').replace(/\s+/g, ' '));
    if (/exhibici/i.test(antes)) M(`E3 ${nom}: antes de jugar, al partido libre se le llama «de exhibición»`);
    if (!/partido libre/i.test(antes)) M(`E3 ${nom}: antes de jugar no pone «Partido libre»`);

    await mira('antes de jugar', '.pel-root .gx-card.azul img'); medias['antes de jugar'] = await media('.pel-root .gx-card.azul'); console.log(`  tu media: ${JSON.stringify(medias)}`);
    if (Object.values(medias).some(x => !x) || new Set(Object.values(medias)).size > 1) M(`E7 ${nom}: tu media no es la misma en todas partes: ${JSON.stringify(medias)}`);
    // E4: el primer saque
    await toca('.pel-go:not(.alt)');
    try { await p.waitForFunction(() => { const g = window.__game?.pelotaMatch?.game; return !!g && g.phase === 'serveWait' && !document.querySelector('.pel-go:not(.alt)'); }, null, { timeout: 120000, polling: 300 }); } catch (e) { M(`E4 ${nom}: tras «¡A jugar!» el partido no se pone a esperar el saque`); await ctx.close(); continue; }
    // (unos pasos del juego, por si el ordenador de la prueba va lento: el consejo se pone en cada paso)
    const saque = await p.evaluate(() => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game; Ma.cere = null; for (let i = 0; i < 20 && g.phase === 'serveWait'; i++) { rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); }
      return { modelo: Ma.o.you.rig.id, rojo: /_rojo$/.test(Ma.o.you.rig.id), fase: g.phase, saca: g.serverP(), consejo: (document.querySelector('.pel-tip')?.textContent || '').trim(), marcador: g.score.you + g.score.rival }; });
    await foto('5-saque'); await tapados('el primer saque');
    console.log(`  primer saque: saca ${saque.saca} · consejo «${saque.consejo}»`);
    caras['en el partido'] = cara(saque.modelo); console.log(`  tu cara: ${JSON.stringify(caras)}`);
    if (Object.values(caras).some(c => !c)) M(`E6 ${nom}: no se ha podido leer tu cara en todas partes: ${JSON.stringify(caras)}`); else if (new Set(Object.values(caras)).size > 1) M(`E6 ${nom}: tu pelotari no tiene la misma cara en todas partes: ${JSON.stringify(caras)}`);
    if (saque.rojo) M(`E8 ${nom}: en el partido sale de colorado, la camiseta de una carta de prueba que ya no está (${saque.modelo})`);
    if (saque.fase !== 'serveWait') M(`E4 ${nom}: no se ha podido mirar el primer saque (fase ${saque.fase})`);
    else if (!veterano && !/sac/i.test(saque.consejo)) M(`E4 ${nom}: en su primer partido, mientras se espera el saque no se le dice quién saca ni cómo: «${saque.consejo}»`);
    else if (veterano && /te toca sacar|saca el rival/i.test(saque.consejo)) M(`E4 ${nom}: con dos partidos ya empezados sigue saliendo el consejo del saque: «${saque.consejo}»`);
    if (faltan.length) M(`E1 ${nom}: archivos que no llegan: ${[...new Set(faltan)].slice(0, 4).join(' · ')}`);
    await ctx.close();
  }
}
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(mal.length || errores.length ? 1 : 0);
