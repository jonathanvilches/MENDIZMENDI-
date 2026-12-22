// LA CARGA DE HERRI PILOTA, COMO EN EL MÓVIL (sustituye a las dos pruebas de carga que se pasaban desde la carpeta de pruebas temporales):
//  · C1: la web publicada, por su dirección de Herri Pilota (/herri-pilota/), en el ordenador (1280×720) y en el móvil tumbado (844×390):
//    del inicio al menú y a un partido libre, sin errores en la página
//  · C2: del menú de pelota al frontón de otro pueblo, sin que asome nunca la pantalla de carga de Herriz Herri (el autor, 14 dic 2026: «la
//    pantalla de carga del otro juego»; volvió a pasar después y se arregló dos veces más)
//  · C3: el móvil que hace de mando nunca enseña nada de Herriz Herri —«En el pueblo», la mochila, el mapa, el perro, el encierro—: en la portada, en
//    los menús, mientras se prepara el partido y jugando (el autor, 22 dic 2026: «Aún sale esto. Hay que desvincular un juego de otro»)
//  · C4: los dos juegos en el mismo navegador, cada uno con lo suyo: Herri Pilota se queda con la partida que había y, al jugar, no toca nada de
//    lo de Herriz Herri ni lo nombra en sus menús; y Herriz Herri no ve lo de Herri Pilota (el autor, 22 dic 2026: «separa los dos juegos»)
//  · C5: tu perfil se abre tocando tu nombre, con sus tres pestañas y tus partidos, y se vuelve al menú (el autor, 22 dic 2026: «debemos tener
//    también un perfil para ver datos de cómo vamos»)
// Uso: node tools/prueba-carga.mjs [carpeta]   URL=http://127.0.0.1:5190 (la web compilada). Acaba con «mal [...]» y «errores [...]» vacías.
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const OUT = process.argv[2] || '/tmp/prueba-carga', BASE = process.env.URL || 'http://127.0.0.1:5190';
mkdirSync(OUT, { recursive: true });
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const prepara = async (W, H, n) => { const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', e => errores.push(`${n}: ${e.message.slice(0, 200)}`));
  await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0');
    // (C3: lo que ve el móvil, cada 50 ms, desde que se abre la página)
    window.__ctxs = {}; setInterval(() => { try { const c = window.__mando?.ctx; if (c) window.__ctxs[c.m + ' «' + (c.tit || '') + '»'] = 1; } catch (e) { /* cargando */ } }, 50); }); return p; };
const mando = async (p, n) => { const l = Object.keys(await p.evaluate(() => window.__ctxs)), m = l.filter(x => !/^(menu|ventana|pelota|pasaka|panel) /.test(x) || /pueblo|Herriz Herri/i.test(x)); console.log(n, 'mando:', l.join(', ')); if (!l.length) M(`${n}: el móvil no recibe nada`); if (m.length) M(`${n} C3: el móvil enseña lo del otro juego: ${m.join(', ')}`); };
const alMenu = async (p) => { await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.hp-jugar')?.click()); await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); };
// C1
for (const [W, H] of [[1280, 720], [844, 390]]) {
  const n = `C1 ${W}×${H}`, p = await prepara(W, H, n);
  await p.goto(BASE + '/herri-pilota/', { timeout: 300000 }); await alMenu(p);
  await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
  let juego = false; for (let i = 0; i < 300; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s), Ma = window.__game?.pelotaMatch; if (Ma?.game && q('[data-pel-go]')) { q('[data-pel-go]').click(); return 'J'; } if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); return ''; }); if (e === 'J') { juego = true; break; } await p.waitForTimeout(500); }
  if (!juego) M(`${n}: no llega al partido`); await p.waitForTimeout(4000); await p.screenshot({ path: `${OUT}/c1-${W}.jpg`, type: 'jpeg', quality: 70 });
  console.log(n, juego ? 'partido en marcha' : 'SIN PARTIDO'); await mando(p, n); await p.close();
}
// C2
{ const n = 'C2 otro pueblo', p = await prepara(844, 390, n);
  await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await alMenu(p);
  await p.evaluate((id) => window.__exit(null, { pelota: id }), process.env.ID || 'leitza');
  let asoma = 0, llega = false; for (let k = 0; k < 90; k++) {
    const s = await p.evaluate(() => { const L = document.getElementById('loading'), vis = (e) => !!e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.02;
      // (lo que se ve de verdad: la pantalla de carga de Herriz Herri puede estar debajo de la portada de Herri Pilota, tapada; asoma si en
      // el centro o en las esquinas de la pantalla lo de encima es ella)
      const encima = [[0.5, 0.5], [0.1, 0.1], [0.9, 0.9], [0.1, 0.9], [0.9, 0.1]].some(([x, y]) => { const e = document.elementFromPoint(innerWidth * x, innerHeight * y); return !!e && !!L && L.contains(e); });
      return { load: vis(L) && !L.classList.contains('hidden') && encima, menu: !!document.querySelector('.pm-pant'), pueblo: window.__game?.def?.id }; });
    if (s.load) { asoma++; if (asoma === 1) await p.screenshot({ path: `${OUT}/c2-asoma.jpg`, type: 'jpeg', quality: 70 }); }
    if (s.menu && s.pueblo && k > 3) { llega = true; break; } await p.waitForTimeout(400); }
  if (asoma) M(`${n}: asoma la pantalla de carga de Herriz Herri (${asoma} veces)`); if (!llega) M(`${n}: no llega al menú del otro pueblo`);
  console.log(n, llega ? 'llega' : 'NO LLEGA', 'pantalla de carga vista', asoma); await mando(p, n); await p.close(); }
// C4
{ const n = 'C4 separados', c = await b.newContext({ viewport: { width: 1280, height: 720 } }); const lee = (p, m) => p.evaluate((m) => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(m)) o[k] = localStorage.getItem(k); } return o; }, m);
  const p0 = await c.newPage(); await p0.route('**/pagina-vacia', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>vacía</title>' })); await p0.goto(BASE + '/pagina-vacia');   // (una página vacía de la misma dirección, para preparar lo guardado)
  await p0.evaluate(() => { const S = (k, v) => localStorage.setItem(k, v); S('herrizherri-lang', 'es'); S('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Iñigo', avatar: 'pelotari', coins: 777, settings: { music: false }, pelotari: { xp: 300, partidos: 4, ganados: 3, rachaMax: 2, pts: {}, hist: [{ r: 'Maialen', f: 'Lesaka', y: 10, v: 6, g: 1, d: Date.now() }] } })); S('herrizherri-mando-v1', JSON.stringify({ code: 'ABCDE', secreto: 'x', emparejado: true })); S('herri-pilota-pueblo', 'altsasu'); S('herrizherri-pelota-repe', '0'); S('herrizherri-mando-noofrecer', '1'); }); const antes = await lee(p0, 'herrizherri-');
  const p = await c.newPage(); p.on('pageerror', e => errores.push(`${n}: ${e.message.slice(0, 200)}`)); await p.goto(BASE + '/herri-pilota/', { timeout: 300000 }); await alMenu(p);
  const mio = await lee(p, 'herripilota-'), perfil = JSON.parse(mio['herripilota-perfil-v1'] || '{}'); if (perfil.coins !== 777 || perfil.name !== 'Iñigo') M(`${n}: Herri Pilota no se ha quedado con la partida que había`);
  if (mio['herripilota-mando-v1'] && /ABCDE/.test(mio['herripilota-mando-v1'])) M(`${n}: Herri Pilota se lleva el móvil emparejado con Herriz Herri`);
  for (const t of ['jugar', 'camps', 'frontones', 'retos', 'leyendas']) { await p.evaluate((t) => document.querySelector(`.pm-pant [data-tab=${t}]`)?.click(), t); await p.waitForTimeout(400); const x = await p.evaluate(() => document.body.innerText.match(/.{0,30}herriz\s*herri.{0,20}/i)?.[0]); if (x) M(`${n}: el menú «${t}» nombra al otro juego: ${x}`); }
  // C5
  await p.evaluate(() => document.querySelector('.pm-yo')?.click()); if (!await p.waitForSelector('.pf-pant', { timeout: 20000 }).catch(() => null)) M('C5: tocar tu nombre no abre tu perfil');
  else { for (const [i, q, que] of [[0, /75\s*%/, 'los partidos ganados'], [1, /Gancho/i, 'los golpes'], [2, /Maialen[\s\S]*10 – 6/, 'los partidos']]) { await p.evaluate((i) => document.querySelector(`[data-pf="${i}"]`)?.click(), i); await p.waitForTimeout(300); const x = await p.evaluate(() => [...document.querySelectorAll('.pf-pane')].filter(e => !e.hidden).map(e => e.innerText).join(' ')); if (i !== 1 && !q.test(x)) M(`C5: en tu perfil no salen ${que}: ${x.slice(0, 80)}`); }
    await p.screenshot({ path: `${OUT}/c5-perfil.jpg`, type: 'jpeg', quality: 70 }); await p.evaluate(() => document.querySelector('.pf-pant [data-a=exit]')?.click()); await p.waitForTimeout(700); if (await p.$('.pf-pant') || !await p.$('.pm-pant')) M('C5: del perfil no se vuelve al menú'); }
  const luego = await lee(p, 'herrizherri-'); for (const k of new Set([...Object.keys(antes), ...Object.keys(luego)])) if (antes[k] !== luego[k]) M(`${n}: Herri Pilota ha tocado ${k}, de Herriz Herri`); await p.close(); await p0.waitForTimeout(800); const deP = JSON.stringify(await lee(p0, 'herripilota-'));   // (ya cerrada: al cerrarse, Herri Pilota guarda lo suyo)
  if (process.env.TIENDA) await p.close().catch(() => {}); else {   // (en la app de las tiendas solo está Herri Pilota: no hay otro juego que abrir)
  const h = await c.newPage(); h.on('pageerror', e => errores.push(`${n}: ${e.message.slice(0, 200)}`)); await h.goto(BASE + '/herriz-herri/', { timeout: 300000 }); await h.waitForFunction(() => window.__hub, null, { timeout: 300000 }); await h.waitForTimeout(3000);
  const luegoP = await lee(h, 'herripilota-'), deP0 = JSON.parse(deP), toca = [...new Set([...Object.keys(deP0), ...Object.keys(luegoP)])].filter(k => deP0[k] !== luegoP[k]); if (toca.length) M(`${n}: Herriz Herri ha tocado ${toca.join(', ')}, de Herri Pilota`); const hp = JSON.parse((await lee(h, 'herrizherri-'))['herrizherri-perfil-v1'] || '{}'); if (hp.coins !== 777) M(`${n}: Herriz Herri ha perdido su partida`); }
  console.log(n, `Herri Pilota guarda ${Object.keys(mio).length} cosas suyas`); await c.close(); }
console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify(errores.slice(0, 8)));
await b.close(); process.exit(mal.length || errores.length ? 1 : 0);
