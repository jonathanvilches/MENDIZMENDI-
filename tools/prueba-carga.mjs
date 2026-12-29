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
//  · C6: cada juego se puede instalar aparte (el autor, 22 dic 2026: «no me sale la opción de instalar», «eso es importante»): Herri Pilota, Herriz Herri y
//    el Mando, cada uno con su identidad y su zona, sin tocarse; con sus iconos, y con el botón de instalar a la vista en la portada
//  · C7: en un monitor grande, donde la interfaz va ampliada, el ratón es la flecha de siempre y pulsa lo que señala: Ajustes abre Ajustes (el autor,
//    22 dic 2026: «el botón de ajustes me lleva a frontones», «leyendas me lleva a retos», «quita el cursor de pelota» —se dibujaba a 537 píxeles de
//    donde apuntaba—)
//  · C8: en Herri Pilota no queda nada del explorador de Herriz Herri (el autor, 23 dic 2026: «Sigo viendo al explorador. No debe quedar nada de el otro
//    juego» —se bajaba su modelo y estaba de pie en la cancha, escondido, y salió en una captura—): del inicio al partido no se pide ningún archivo
//    suyo, ni lo hay en la página, y el cuerpo del jugador es el pelotari nuevo; también con un perfil que viene de Herriz Herri con el explorador elegido
//  · C9: al mandar el enlace de un juego o el de la página de descarga, sale su tarjeta: nombre, una frase y una imagen que está publicada (28 dic 2026)
// Uso: node tools/prueba-carga.mjs [carpeta]   URL=http://127.0.0.1:5190 (la web compilada). Acaba con «mal [...]» y «errores [...]» vacías.
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const OUT = process.argv[2] || '/tmp/prueba-carga', BASE = process.env.URL || 'http://127.0.0.1:5190';
mkdirSync(OUT, { recursive: true });
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const prepara = async (W, H, n) => { const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', e => errores.push(`${n}: ${e.message.slice(0, 200)}`));
  p.__expl = []; p.on('request', r => { const u = r.url().split('/').pop(); if (/explorador/i.test(u)) p.__expl.push(u.split('?')[0]); });   // (C8)
  await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0');
    // (C3: lo que ve el móvil, cada 50 ms, desde que se abre la página)
    window.__ctxs = {}; setInterval(() => { try { const c = window.__mando?.ctx; if (c) window.__ctxs[c.m + ' «' + (c.tit || '') + '»'] = 1; } catch (e) { /* cargando */ } }, 50); }); return p; };
const mando = async (p, n) => { const l = Object.keys(await p.evaluate(() => window.__ctxs)), m = l.filter(x => !/^(menu|ventana|pelota|pasaka|panel) /.test(x) || /pueblo|Herriz Herri/i.test(x)); console.log(n, 'mando:', l.join(', ')); if (!l.length) M(`${n}: el móvil no recibe nada`); if (m.length) M(`${n} C3: el móvil enseña lo del otro juego: ${m.join(', ')}`); };
const alMenu = async (p) => { await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.hp-jugar')?.click()); await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); };
// C1
for (const [W, H, viejo] of [[1280, 720], [844, 390], [844, 390, true]]) {
  const n = `C1 ${W}×${H}${viejo ? ' con un perfil de Herriz Herri' : ''}`, p = await prepara(W, H, n);
  // (C8: quien viene de Herriz Herri con el explorador elegido; el perfil es el mismo en los dos juegos)
  if (viejo) await p.addInitScript(() => { if (!localStorage.getItem('herrizherri-perfil-v1')) localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'explorador', seen: { heroBenat: true, dog: true } })); });
  await p.goto(BASE + '/herri-pilota/', { timeout: 300000 }); await alMenu(p);
  await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
  let juego = false; for (let i = 0; i < 300; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s), Ma = window.__game?.pelotaMatch; if (Ma?.game && q('[data-pel-go]')) { q('[data-pel-go]').click(); return 'J'; } if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); return ''; }); if (e === 'J') { juego = true; break; } await p.waitForTimeout(500); }
  if (!juego) M(`${n}: no llega al partido`); await p.waitForTimeout(4000); await p.screenshot({ path: `${OUT}/c1-${W}.jpg`, type: 'jpeg', quality: 70 });
  // C8: nada del explorador, ni pedido ni en la página, y el cuerpo del jugador, el pelotari nuevo
  { const v = await p.evaluate(() => ({ cuerpo: window.__game?.player?.rig?.id || window.__game?.pelotaMatch?.o?.you?.rig?.id || '', img: [...document.querySelectorAll('img, source, video')].map(e => e.currentSrc || e.src || '').filter(u => /explorador/i.test(u)).map(u => u.split('/').pop()).slice(0, 4), fondo: [...document.querySelectorAll('*')].filter(e => /explorador/i.test(getComputedStyle(e).backgroundImage)).length }));
    if (p.__expl.length) M(`${n} C8: Herri Pilota pide archivos del explorador: ${[...new Set(p.__expl)].join(', ')}`);
    if (v.img.length || v.fondo) M(`${n} C8: en la página hay imágenes del explorador: ${v.img.join(', ')} y ${v.fondo} de fondo`);
    if (juego && /explorador/i.test(v.cuerpo)) M(`${n} C8: el cuerpo del jugador es el ${v.cuerpo}`); console.log(n, 'C8: pedidos del explorador', p.__expl.length, '· cuerpo del jugador:', v.cuerpo); }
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
  await p0.evaluate(() => { const S = (k, v) => localStorage.setItem(k, v); S('herrizherri-lang', 'es'); S('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Iñigo', avatar: 'pelotari', coins: 777, settings: { music: false }, pelotari: { xp: 300, partidos: 4, ganados: 3, rachaMax: 2, pts: {}, hist: [{ r: 'Maialen', f: 'Lesaka', y: 10, v: 6, g: 1, d: Date.now() }] } })); S('herrizherri-mando-v2', JSON.stringify({ casa: 'casadeprueba0123456789', moviles: [{ id: 'movilprueba0', clave: 'llavedeprueba012345678', n: 3, visto: Date.now() }] })); S('herri-pilota-pueblo', 'altsasu'); S('herrizherri-pelota-repe', '0'); S('herrizherri-mando-noofrecer', '1'); }); const antes = await lee(p0, 'herrizherri-');
  const p = await c.newPage(); p.on('pageerror', e => errores.push(`${n}: ${e.message.slice(0, 200)}`)); await p.goto(BASE + '/herri-pilota/', { timeout: 300000 }); await alMenu(p);
  const mio = await lee(p, 'herripilota-'), perfil = JSON.parse(mio['herripilota-perfil-v1'] || '{}'); if (perfil.coins !== 777 || perfil.name !== 'Iñigo') M(`${n}: Herri Pilota no se ha quedado con la partida que había`);
  if (/movilprueba0/.test(mio['herripilota-mando-v2'] || '')) M(`${n}: Herri Pilota se lleva el móvil emparejado con Herriz Herri`);
  // C5 (lo primero, con el menú recién abierto: pasar por Frontones o Retos lo cierra)
  await p.evaluate(() => document.querySelector('.pm-yo')?.click()); await p.waitForSelector('.lg-root:not(.out) [data-pf="0"]', { timeout: 20000 }).catch(() => null); await p.evaluate(() => document.querySelector('.lg-root:not(.out) [data-pf="0"]')?.click()); if (!await p.waitForSelector('.pf-pant', { timeout: 20000 }).catch(() => null)) M('C5: tu pelotari, arriba a la derecha, y «Cómo vas» no abren tu perfil');
  else { for (const [i, q, que] of [[0, /75\s*%/, 'los partidos ganados'], [1, /Gancho/i, 'los golpes'], [2, /Maialen[\s\S]*10 – 6/, 'los partidos']]) { await p.evaluate((i) => document.querySelector(`[data-pf="${i}"]`)?.click(), i); await p.waitForTimeout(300); const x = await p.evaluate(() => [...document.querySelectorAll('.pf-pane')].filter(e => !e.hidden).map(e => e.innerText).join(' ')); if (i !== 1 && !q.test(x)) M(`C5: en tu perfil no salen ${que}: ${x.slice(0, 80)}`); }
    await p.screenshot({ path: `${OUT}/c5-perfil.jpg`, type: 'jpeg', quality: 70 }); await p.evaluate(() => document.querySelector('.pf-pant [data-a=exit]')?.click()); await p.waitForTimeout(700); if (await p.$('.pf-pant') || !await p.$('.pm-pant')) M('C5: del perfil no se vuelve al menú'); }
  for (const t of ['jugar', 'camps', 'frontones', 'retos', 'leyendas']) { await p.evaluate((t) => document.querySelector(`.pm-pant [data-tab=${t}]`)?.click(), t); await p.waitForTimeout(400); const x = await p.evaluate(() => document.body.innerText.match(/.{0,30}herriz\s*herri.{0,20}/i)?.[0]); if (x) M(`${n}: el menú «${t}» nombra al otro juego: ${x}`); }
  const luego = await lee(p, 'herrizherri-'); for (const k of new Set([...Object.keys(antes), ...Object.keys(luego)])) if (antes[k] !== luego[k]) M(`${n}: Herri Pilota ha tocado ${k}, de Herriz Herri`); await p.close(); await p0.waitForTimeout(800); const deP = JSON.stringify(await lee(p0, 'herripilota-'));   // (ya cerrada: al cerrarse, Herri Pilota guarda lo suyo)
  if (process.env.TIENDA) await p.close().catch(() => {}); else {   // (en la app de las tiendas solo está Herri Pilota: no hay otro juego que abrir)
  const h = await c.newPage(); h.on('pageerror', e => errores.push(`${n}: ${e.message.slice(0, 200)}`)); await h.goto(BASE + '/herriz-herri/', { timeout: 300000 }); await h.waitForFunction(() => window.__hub, null, { timeout: 300000 }); await h.waitForTimeout(3000);
  const luegoP = await lee(h, 'herripilota-'), deP0 = JSON.parse(deP), toca = [...new Set([...Object.keys(deP0), ...Object.keys(luegoP)])].filter(k => deP0[k] !== luegoP[k]); if (toca.length) M(`${n}: Herriz Herri ha tocado ${toca.join(', ')}, de Herri Pilota`); const hp = JSON.parse((await lee(h, 'herrizherri-'))['herrizherri-perfil-v1'] || '{}'); if (hp.coins !== 777) M(`${n}: Herriz Herri ha perdido su partida`); }
  console.log(n, `Herri Pilota guarda ${Object.keys(mio).length} cosas suyas`); await c.close(); }
// C6 (en la app de las tiendas no hay nada que instalar)
if (!process.env.TIENDA) { const p = await b.newPage(), A = {}; for (const u of ['herri-pilota/', 'herriz-herri/', 'mando/', '']) { const R = await p.request.get(`${BASE}/${u}`), h = await R.text(), base = new URL((h.match(/<base href="([^"]+)"/) || [])[1] || './', `${BASE}/${u}`), l = (h.match(/<link rel="manifest" href="([^"]+)"/) || [])[1]; if (!l) { M(`C6 /${u}: sin manifiesto`); continue; }
    const mu = new URL(l, base).href, r = await p.request.get(mu); if (!r.ok()) { M(`C6 /${u}: no está ${l}`); continue; } const m = JSON.parse(await r.text()), ini = new URL(m.start_url, mu), zona = new URL(m.scope, mu).pathname, id = new URL(m.id ?? ini.href, m.id ? ini.origin : mu).href; A[u] = { id, zona, nombre: m.name };
    if (!ini.pathname.startsWith(zona)) M(`C6 /${u}: la entrada ${ini.pathname}, fuera de su zona ${zona}`); if (!(await p.request.get(ini.href)).ok()) M(`C6 /${u}: la entrada ${ini.pathname} no abre`);
    for (const ic of m.icons) if (!(await p.request.get(new URL(ic.src, mu).href)).ok()) M(`C6 /${u}: falta el icono ${ic.src}`); }
  const J = ['herri-pilota/', 'herriz-herri/', 'mando/'].filter(u => A[u]); for (const x of J) for (const y of J) if (x < y) { if (A[x].id === A[y].id) M(`C6: ${A[x].nombre} y ${A[y].nombre} son la misma app para el navegador (${A[x].id})`); if (A[x].zona.startsWith(A[y].zona) || A[y].zona.startsWith(A[x].zona)) M(`C6: la zona de ${A[x].nombre} y la de ${A[y].nombre} se tocan`); }
  if (A[''] && A['herriz-herri/'] && A[''].id !== A['herriz-herri/'].id) M('C6: la raíz no ofrece Herriz Herri en su carpeta'); console.log('C6', JSON.stringify(A)); await p.close(); }
// C9: LA TARJETA AL MANDAR EL ENLACE —WhatsApp, Instagram…—: cada dirección que se comparte, con su nombre, una sola descripción y una imagen que está publicada (28 dic 2026: la
// de la página de descarga, que es la que se manda para que alguien se lo instale, salía sin imagen ni texto)
if (!process.env.TIENDA) { const p = await b.newPage(); for (const u of ['herri-pilota/', 'herriz-herri/', 'herri-pilota/descargar/']) { const h = await (await p.request.get(`${BASE}/${u}`)).text(), de = (k) => (h.match(new RegExp(`<meta (?:property|name)="${k}" content="([^"]+)"`)) || [])[1];
    for (const k of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card']) if (!de(k)) M(`C9 /${u}: el enlace, sin ${k}`); const nd = h.split('<meta name="description"').length - 1; if (nd !== 1) M(`C9 /${u}: ${nd} descripciones`);
    const img = de('og:image'), url = de('og:url'); if (url && !url.endsWith('/' + u)) M(`C9 /${u}: la tarjeta lleva a ${url.split('/').slice(4).join('/')}`);
    if (img) { const r = await p.request.get(`${BASE}/${img.split('/').slice(4).join('/')}`); if (!r.ok() || !/image/.test(r.headers()['content-type'] || '')) M(`C9 /${u}: la imagen de la tarjeta no está publicada`); } }
  await p.close(); }
// C7
for (const [W, H] of [[1920, 1080], [2560, 1440]]) { const n = `C7 ${W}×${H}`, p = await prepara(W, H, n); await p.goto(BASE + '/herri-pilota/?q=low', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500);
  if (!process.env.TIENDA && !await p.evaluate(() => { const e = document.querySelector('.hp-inst:not(.hp-mando)'), r = e?.getBoundingClientRect(); return !!r && r.width > 40 && r.bottom < innerHeight && getComputedStyle(e).display !== 'none'; })) M(`${n}: en la portada no se ve el botón de instalar`);
  await alMenu(p); for (const [q, que] of [['.pm-tab[data-tab=leyendas]', /Leyendas/i], ['.pm-aj[data-a=ajustes]', /^\s*Ajustes/]]) { const r = await p.locator(q).boundingBox(); if (!r) { M(`${n}: no está ${q}`); continue; } const x = r.x + r.width / 2, y = r.y + r.height / 2; await p.mouse.move(x, y, { steps: 3 }); await p.waitForTimeout(250);
    const c = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return { c: getComputedStyle(e).cursor, dibujo: [...document.querySelectorAll('body > *')].filter(o => /cursor/i.test(o.className?.baseVal ?? o.className ?? '') && getComputedStyle(o).opacity !== '0').map(o => o.className).join() }; }, [x, y]); if (c.c === 'none' || c.dibujo) M(`${n}: sobre ${q}, el ratón no es la flecha del sistema (${c.c} ${c.dibujo})`);
    await p.mouse.click(x, y); await p.waitForTimeout(1500); const t = await p.evaluate(() => { const [x, y] = [innerWidth / 2, innerHeight / 2], o = document.elementFromPoint(x, y)?.closest('.lg-root, .ajh, [role=dialog]') || document.body; return [...o.querySelectorAll('h1,h2')].map(e => e.textContent.trim()).filter(Boolean).slice(0, 3); }); if (!t.some(x => que.test(x))) M(`${n}: pulsar ${q} abre «${t.join(' / ')}»`);
    await p.screenshot({ path: `${OUT}/c7-${W}-${/ley/.test(q) ? 'leyendas' : 'ajustes'}.jpg`, type: 'jpeg', quality: 70 }); await p.evaluate(() => { const v = [...document.querySelectorAll('.lg-root:not(.out) .pt-atras, .lg-root:not(.out) [data-a=exit]')].filter(e => e.offsetParent && !e.closest('.pm-pant')); v[v.length - 1]?.click(); }); await p.waitForTimeout(1200); }
  console.log(n, 'bien pulsado'); await p.close(); }
await b.close();
console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify(errores.slice(0, 8)));
process.exit(mal.length || errores.length ? 1 : 0);
