// LOS AJUSTES (28 dic 2026; el autor: «La página de ajustes del juego no me gusta nada»). Una lista larga de casillas iguales, que había que bajar, pasó a cinco
// pestañas con tu pelotari al lado. Con la web compilada, tocando de verdad en el centro de cada cosa, en el ordenador (1280 × 720, con ratón) y en el móvil,
// tumbado (844 × 390) y de pie (390 × 844), con el dedo; en castellano, en euskera y con «Alto contraste» y «Textos grandes», que alargan la letra:
//  J1 · cada pestaña cabe entera, sin bajar, y nada se sale de la pantalla ni se corta: ni una palabra de los botones, ni un control;
//  J2 · todo lo que se toca —pestañas, opciones, casillas y botones— mide al menos 44 píxeles de alto, y las opciones de una misma línea, lo mismo de ancho;
//  J3 · cada cosa que se cambia se guarda: al volver a abrir el juego, sale como se dejó;
//  J4 · las pestañas van también con las flechas del teclado, y al volver a entrar se abre la última;
//  J5 · tu cara y tu nombre están a la izquierda, y al elegir otra cara en «Tu pelotari» cambia la de aquí;
//  J6 · lo que se abre desde aquí —Tu pelotari, Perfiles y Ayuda— se cierra y se vuelve a los ajustes, y no a otro sitio; desde la portada y desde el menú;
//  J7 · las hojas «Mando de consola» y «Jugar en la tele» se ven enteras, con todos sus botones y sin una palabra cortada, y en el ordenador, con la letra grande.
//  J8 · «Jugar en la tele» dice los pasos de cada dispositivo —un iPhone, un Android y un Mac—, enteros y sin cortar, también en euskera.
//  J9 · «Ayuda» cabe entera con la nota del último cierre, también con las barras de Safari y en los móviles más pequeños (1 ene 2027).
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5195 (el juego sin compilar) · FOTOS=carpeta · SOLO=ordenador|tumbado|pie|tele
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../package.json', import.meta.url))('playwright');
const URL0 = process.env.URL || 'http://127.0.0.1:5190', FOTOS = process.env.FOTOS || '', PAG = URL0 + '/?app=pilota', mal = [], errores = [], t0 = Date.now();
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const TAMS = [['ordenador', 1280, 720, false, 'ordenador'], ['móvil', 844, 390, true, 'tumbado'], ['móvil de pie', 390, 844, true, 'pie']].filter(t => !process.env.SOLO || process.env.SOLO === t[4]);
for (const [nom, vw, vh, dedo] of TAMS) {
  const falla = (t) => mal.push(`${nom}: ${t}`);
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: dedo, isMobile: dedo }), p = await ctx.newPage(); p.setDefaultTimeout(60000);
  // (con los márgenes de un iPhone, que es donde juega el autor)
  const cdp = await ctx.newCDPSession(p), margen = (w, h) => cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: !dedo ? {} : w > h ? { left: 59, right: 59, bottom: 21 } : { top: 59, bottom: 34 } }); await margen(vw, vh);
  p.on('pageerror', e => errores.push(`${nom}: ${e.message.slice(0, 160)}`));
  await p.addInitScript(() => { if (!localStorage.getItem('herripilota-lang')) localStorage.setItem('herripilota-lang', 'es'); localStorage.setItem('herripilota-mando-noofrecer', '1');
    // (y como lo tenía el autor el 1 ene 2027: con un cierre inesperado y una recarga sola que contar. Con las dos notas, la lista de «Ayuda» no cabía y su primera línea salía cortada bajo las pestañas)
    localStorage.setItem('herripilota-cortes', JSON.stringify([{ id: 'x', lugar: 'puente-la-reina · contra un amigo', t: 1263, memoria: 412, cuando: Date.now() }])); localStorage.setItem('herripilota-recargas', JSON.stringify([{ motivo: 'falta una parte del juego', cuando: Date.now() }])); });
  const toca = async (sel) => { await p.waitForSelector(sel, { state: 'visible' }); const c = await p.evaluate((s) => { const e = [...document.querySelectorAll(s)].filter(x => x.getClientRects().length).at(-1), r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, d = document.elementFromPoint(x, y); return { x, y, bien: !!d && (e.contains(d) || d.contains(e)) }; }, sel);
    if (!c.bien) falla(`${sel}: tapado, o fuera de la pantalla`); if (dedo) await p.touchscreen.tap(c.x, c.y); else await p.mouse.click(c.x, c.y); };
  const abre = async () => { await p.goto(PAG, { timeout: 120000 }); await p.waitForSelector('.hp-jugar'); await p.waitForFunction(() => !document.querySelector('#hp-inicio.hp-carga')); await p.waitForTimeout(500); await toca('.hp-aj'); await p.waitForSelector('.aj-hp .ajh-pes'); await p.waitForTimeout(500); };
  const hojas = () => p.evaluate(() => [...document.querySelectorAll('.aj-hp [data-ajp]')].map(x => x.dataset.ajp));
  const abierta = () => p.evaluate(() => document.querySelector('.aj-hp [data-ajp][aria-selected=true]')?.dataset.ajp || '');
  // J1 y J2
  const mira = async (como) => { for (const h of await hojas()) { await toca(`.aj-hp [data-ajp=${h}]`); await p.waitForTimeout(120);
    const L = await p.evaluate((h) => { const M = [], q = document.querySelector('#ajh-' + h), ver = (e) => e.getClientRects().length, tx = (e) => (e.textContent.trim() || e.id || e.getAttribute('aria-label') || e.className).replace(/\s+/g, ' ').slice(0, 34);
      if (q.hidden || document.querySelectorAll('.aj-hp .ajh-hoja:not([hidden])').length !== 1) M.push('no se ve ella sola'); if (!q.textContent.trim()) M.push('vacía');
      for (const e of [q, document.querySelector('.aj-hp .pt-medio'), document.querySelector('.aj-hp')]) if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll|hidden/.test(getComputedStyle(e).overflowY)) M.push(`hay que bajar: ${e.scrollHeight} de ${e.clientHeight} px`);
      const R = q.getBoundingClientRect();
      for (const e of document.querySelectorAll('.aj-hp :is(button,.ajh-n,.ajh-n small,.ajh-seg label,.ajh-sw,.ajh-vol,.ajh-pes span,.ajh-yo b,p,li)')) { if (!ver(e)) continue; const r = e.getBoundingClientRect(); if (r.left < -0.5 || r.right > innerWidth + 0.5 || r.top < -0.5 || r.bottom > innerHeight + 0.5) M.push(`«${tx(e)}» se sale de la pantalla`);
        if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && !e.matches('input')) M.push(`«${tx(e)}» no cabe en su sitio (${e.scrollWidth} de ${e.clientWidth} px)`); }
      // (en cada línea, el nombre y su control no se pisan)
      for (const f of q.querySelectorAll('.ajh-fila')) { const K = [...f.children].filter(ver).map(e => e.getBoundingClientRect()); for (let i = 1; i < K.length; i++) if (K[i].left < K[i - 1].right - 1 && K[i].top < K[i - 1].bottom - 1) M.push(`«${tx(f)}»: el nombre y el control se pisan`); if (f.getBoundingClientRect().bottom > R.bottom + 1) M.push(`«${tx(f)}» queda por debajo del panel`); }
      for (const e of document.querySelectorAll('.aj-hp :is(button,.ajh-seg label,label.ajh-fila)')) if (ver(e) && e.getBoundingClientRect().height < 43.5) M.push(`«${tx(e)}» mide ${Math.round(e.getBoundingClientRect().height)} px de alto`);
      for (const g of q.querySelectorAll('.ajh-seg')) { const A = [...g.querySelectorAll('label')].map(e => e.getBoundingClientRect().width); if (Math.max(...A) - Math.min(...A) > 1.5) M.push(`${g.id}: las opciones no miden lo mismo (${A.map(Math.round)})`); if (Math.min(...A) < 43.5) M.push(`${g.id}: opciones de ${Math.round(Math.min(...A))} px de ancho`); }
      return [...new Set(M)]; }, h);
    for (const m of L.slice(0, 5)) falla(`${/mide|opciones/.test(m) ? 'J2' : 'J1'} (${como}, ${h}): ${m}`); if (FOTOS) await p.screenshot({ path: `${FOTOS}/ajustes-${nom}-${como}-${h}.png` }); }
    // J7: la hoja del mando de consola y la de jugar en la tele, enteras y sin nada cortado; y en el ordenador, con la letra a su medida (31 dic 2026)
    for (const k of ['consola', 'tele']) {
    for (const h of await hojas()) { await toca(`.aj-hp [data-ajp=${h}]`); if (await p.evaluate((k) => !!document.querySelector(`.aj-hp .ajh-hoja:not([hidden]) [data-aj=${k}]`), k)) break; }
    await toca(`.aj-hp [data-aj=${k}]`); await p.waitForSelector(k === 'tele' ? '.ajh-tele' : '.ajh-con .ajh-map'); await p.waitForTimeout(700);
    const H = await p.evaluate((baja) => { const M = [], q = document.querySelector('.ajh-con'), tx = (e) => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 30), T = document.createRange();
      for (const e of q.querySelectorAll('li, p, b, small')) { T.selectNodeContents(e); const r = T.getBoundingClientRect(), c = e.closest('li, p').getBoundingClientRect(); if (r.right > Math.min(c.right, innerWidth) + 1 || r.left < c.left - 1) M.push(`«${tx(e)}» no cabe a lo ancho`); }
      for (const e of q.querySelectorAll('.ajh-map kbd, .ajh-map .gg-joy')) { const r = e.getBoundingClientRect(); if (r.height < 34 || r.width < r.height - 1) M.push(`el botón de «${tx(e.parentElement)}» mide ${Math.round(r.width)} × ${Math.round(r.height)} px`); }
      for (let c = q; c && c !== document.body; c = c.parentElement) if (!baja && c.scrollHeight > c.clientHeight + 1 && /auto|scroll|hidden/.test(getComputedStyle(c).overflowY)) { M.push(`hay que bajar: ${c.scrollHeight} de ${c.clientHeight} px`); break; }
      if (innerWidth >= 1000) for (const e of q.querySelectorAll('.ajh-map li, .ajh-pasos b')) if (parseFloat(getComputedStyle(e).fontSize) < 20) M.push(`«${tx(e)}», demasiado pequeño para el ordenador`); return [...new Set(M)]; }, /grandes/.test(como));
    for (const m of H.slice(0, 4)) falla(`J7 (${como}, ${k}): ${m}`); if (FOTOS) await p.screenshot({ path: `${FOTOS}/ajustes-${nom}-${como}-${k}.png` });
    await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('.ajh-con')); await p.waitForTimeout(300); } };
  await abre(); { const H = await hojas(), T = (dedo ? '' : 'mando,') + 'juego,sonido,imagen,ayuda'; if (H.join() !== T) falla(`J1: las pestañas son ${H} y se esperaban ${T}`); }
  await mira('castellano');
  // J9: «Ayuda», con su nota, entera también en Safari, que con sus barras deja menos alto, y en los móviles más pequeños
  if (dedo) { await toca('.aj-hp [data-ajp=ayuda]'); for (const [w, h] of vw > vh ? [[844, 340], [667, 331]] : [[390, 664], [360, 640]]) { await p.setViewportSize({ width: w, height: h }); if (h > w) await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: {} }); await p.waitForTimeout(500);   // (de pie, en Safari, los márgenes los ponen sus barras)
    const J = await p.evaluate(() => { const q = document.querySelector('#ajh-ayuda'), R = q.getBoundingClientRect(), K = [...q.children].map(e => e.getBoundingClientRect()); return { alto: q.scrollHeight - q.clientHeight, fuera: K.some(r => r.top < R.top - 1 || r.bottom > R.bottom + 1), nota: q.querySelectorAll('.ajh-nota').length, n: K.length, pisa: [...document.querySelectorAll('.aj-hp .ajh-pes')].some((e, i, A) => i && [...e.children].filter(x => x.getClientRects().length)[0].getBoundingClientRect().left < A[i - 1].querySelector('span').getBoundingClientRect().right + 3) }; });
    if (J.pisa) falla(`J9 (a ${w} × ${h}): las pestañas se pisan`); if (J.alto > 1 || J.fuera || J.nota !== 1) falla(`J9 («Ayuda» a ${w} × ${h}): ${J.nota} notas, ${J.n} líneas, faltan ${J.alto} px`); if (FOTOS) await p.screenshot({ path: `${FOTOS}/ayuda-${w}x${h}.png` }); }
    await p.setViewportSize({ width: vw, height: vh }); await margen(vw, vh); await p.waitForTimeout(500); }
  // J4: las flechas
  { const H = await hojas(); await toca(`.aj-hp [data-ajp=${H[0]}]`); await p.focus(`.aj-hp [data-ajp=${H[0]}]`); const V = [await abierta()]; for (const k of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'End', 'ArrowRight', 'ArrowLeft', 'Home']) { await p.keyboard.press(k); V.push(await abierta()); }
    const Q = [H[0], H[1], H[2], H[1], H.at(-1), H[0], H.at(-1), H[0]]; if (V.join() !== Q.join()) falla(`J4: con las flechas va a ${V} y no a ${Q}`); if (!(await p.evaluate(() => document.activeElement?.matches('.ajh-pes[aria-selected=true]')))) falla('J4: el teclado no se queda en la pestaña abierta'); }
  // J3: se cambia todo y, al volver a abrir el juego, sigue así
  const estado = () => p.evaluate(() => { const o = {}; for (const e of document.querySelectorAll('.aj-hp .ajh-sw')) o[e.id] = e.checked; for (const g of document.querySelectorAll('.aj-hp .ajh-seg')) o[g.id] = g.querySelector(':checked')?.value; o.ajVol = document.querySelector('#ajVol').value; return o; });
  const antes = await estado();
  for (const h of ['juego', 'sonido', 'imagen']) { await toca(`.aj-hp [data-ajp=${h}]`); for (const id of await p.evaluate((h) => [...document.querySelectorAll(`#ajh-${h} :is(.ajh-sw,.ajh-seg)`)].map(e => e.id).filter(x => x !== 'ajLang'), h)) {
    if (await p.evaluate((i) => document.getElementById(i).matches('.ajh-sw'), id)) await toca('#' + id); else { const v = await p.evaluate((i) => [...document.querySelectorAll(`#${i} input`)].find(e => !e.checked).value, id); await toca(`#${id} label:has([value="${v}"])`); } } }
  await toca('.aj-hp [data-ajp=sonido]'); { const r = await p.evaluate(() => { const q = document.querySelector('#ajVol').getBoundingClientRect(); return { x: q.x + q.width * 0.4, y: q.y + q.height / 2 }; }); if (dedo) await p.touchscreen.tap(r.x, r.y); else await p.mouse.click(r.x, r.y); await p.waitForTimeout(150); }
  const puesto = await estado(); for (const k in antes) if (k !== 'ajLang' && antes[k] === puesto[k]) falla(`J3: al tocarlo, ${k} no cambia (${puesto[k]})`);
  { const [o, v] = await p.evaluate(() => [document.querySelector('.ajh-vol output').textContent, Math.round(100 * document.querySelector('#ajVol').value)]); if (+o !== v) falla(`J3: el volumen va por ${v} y pone ${o}`); }
  await p.waitForTimeout(400); await abre(); { const D = await estado(); for (const k in puesto) if (D[k] !== puesto[k]) falla(`J3: ${k} no se ha guardado: se dejó en ${puesto[k]} y sale ${D[k]}`); if (!D.ajCo || !D.ajGr) falla('J3: el alto contraste y los textos grandes deberían estar puestos'); }
  await mira('contraste y textos grandes');
  // J5 y J6
  const cara = () => p.evaluate(() => { const e = document.querySelector('.aj-hp .ajh-busto'), r = e.getBoundingClientRect(); return { f: e.style.backgroundImage, alto: Math.round(r.height), n: document.querySelector('.aj-hp .ajh-yo b').textContent.trim() }; });
  // (la que se ve en el centro de la pantalla: por detrás de la portada está ya montado el menú, y no cuenta)
  const encima = (sel) => p.evaluate((s) => { const e = document.elementFromPoint(innerWidth / 2, innerHeight * 0.93)?.closest('.lg-root'); return !!e && !!e.querySelector(s); }, sel), solo = () => encima('.ajh-pes');
  { const c = await cara(); if (!/url\(/.test(c.f) || c.alto < 70 || !c.n) falla(`J5: tu cara y tu nombre no salen (${JSON.stringify(c).slice(0, 140)})`);
    await toca('.ajh-yo-b [data-aj=pelotari]'); await toca('.tp [data-cara=mikel]'); await p.waitForTimeout(300); await toca('.tp [data-a=cerrar]'); await p.waitForTimeout(600); if (!(await solo())) falla('J6: al cerrar «Tu pelotari» no se vuelve a los ajustes'); const d = await cara(); if (d.f === c.f) falla('J5: se elige otra cara y la de los ajustes no cambia'); if (d.n === c.n) falla(`J5: sin nombre puesto, sale el de la cara elegida, y sigue «${d.n}»`); }
  await toca('.ajh-yo-b [data-aj=perfiles]'); await p.waitForSelector('.pfh'); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.waitForTimeout(600); if (!(await solo())) falla('J6: al cerrar «Perfiles» no se vuelve a los ajustes');
  await toca('.aj-hp [data-ajp=ayuda]'); for (const k of ['guia', 'legal']) { await toca(`.aj-hp [data-aj=${k}]`); await p.waitForTimeout(900); if (await solo()) falla(`J6: «${k}» no se abre`); await p.keyboard.press('Escape'); await p.waitForTimeout(600); if (!(await solo())) falla(`J6: al cerrar «${k}» no se vuelve a los ajustes`); }
  await toca('.aj-hp [data-a=cerrar]'); await p.waitForTimeout(600); if (await p.evaluate(() => !!document.querySelector('.lg-root:not(.out) .ajh-pes'))) falla('J6: la flecha de volver no los cierra');
  // (desde el menú, en la pestaña en la que se quedó; y de vuelta, el menú)
  await toca('.hp-jugar'); await p.waitForSelector('.pm-pant'); await p.waitForTimeout(700); await toca('.pm-pant [data-a=ajustes]'); await p.waitForSelector('.aj-hp .ajh-pes'); await p.waitForTimeout(500); if (await abierta() !== 'ayuda') falla(`J4: al volver a entrar se abre «${await abierta()}» y se quedó en «ayuda»`);
  await p.keyboard.press('Escape'); await p.waitForTimeout(600); if (await solo() || !(await encima('.pm-tab'))) falla('J6: abiertos desde el menú, al cerrarlos no se vuelve al menú');
  // J1 en euskera: se elige aquí mismo, y el juego se vuelve a abrir en euskera
  await toca('.pm-pant [data-a=ajustes]'); await toca('.aj-hp [data-ajp=juego]'); await p.waitForTimeout(200); await Promise.all([p.waitForNavigation({ timeout: 120000 }), toca('#ajLang label:has([value=eu])')]); await abre(); if ((await p.evaluate(() => document.querySelector('#ajLang :checked')?.value)) !== 'eu') falla('J3: el euskera no se guarda'); await mira('euskera');
  await ctx.close();
}
// J8: jugar en la tele, con los pasos del dispositivo que se tiene en la mano
if (!process.env.SOLO || process.env.SOLO === 'tele') { const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', AND = 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
  for (const [nom, UA, w, h, dice, no] of [['iPhone', IOS, 844, 390, /Duplicar pantalla.*AirPlay/s, /Enviar pantalla|barra de menús/], ['iPhone', IOS, 390, 844, /Duplicar pantalla.*AirPlay/s, /Enviar pantalla/], ['Android', AND, 360, 640, /Enviar pantalla/, /AirPlay|Apple/], ['Android', AND, 640, 340, /Enviar pantalla/, /AirPlay|Apple/], ['Mac', MAC, 1280, 720, /Duplicar pantalla.*HDMI/s, /Enviar pantalla/]]) for (const l of ['es', 'eu']) {
    const dedo = nom !== 'Mac', como = `${nom} ${w}×${h}, ${l}`, ctx = await b.newContext({ userAgent: UA, viewport: { width: w, height: h }, hasTouch: dedo, isMobile: dedo }), p = await ctx.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', e => errores.push(`${como}: ${e.message.slice(0, 160)}`));
    await p.addInitScript((l) => { localStorage.setItem('herripilota-lang', l); localStorage.setItem('herripilota-mando-noofrecer', '1'); }, l);
    await p.goto(PAG, { timeout: 120000 }); await p.waitForSelector('.hp-jugar'); await p.waitForFunction(() => !document.querySelector('#hp-inicio.hp-carga')); await p.waitForTimeout(500);
    for (const q of ['.hp-aj', '.aj-hp [data-ajp=imagen]', '.aj-hp [data-aj=tele]']) { await p.waitForSelector(q, { state: 'visible' }); await (dedo ? p.tap(q) : p.click(q)); await p.waitForTimeout(500); }
    await p.waitForSelector('.ajh-tele'); await p.waitForTimeout(500);
    const R = await p.evaluate(() => { const M = [], q = document.querySelector('.ajh-tele'), T = document.createRange(), D = q.querySelector('.ajh-dib').getBoundingClientRect(), L = [];
      for (const e of q.querySelectorAll('b, small, p')) { T.selectNodeContents(e); const r = T.getBoundingClientRect(); L.push([e.textContent.slice(0, 26), r]); if (r.right > innerWidth - 8 || r.left < 8 || r.bottom > innerHeight - 4) M.push(`«${e.textContent.slice(0, 26)}» se sale`); }
      /* (el dibujo: o se ve bien, o no está; solo falta en un móvil con poca altura, que lleva además los dos caminos para dejar la tele sin botones) */ if (D.height) L.push(['el dibujo', D]); if (D.height ? D.height < 60 : innerHeight > 700 || !q.querySelector('.ajt-sin')) M.push(`el dibujo mide ${Math.round(D.height)} px`);
      for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length; k++) { const a = L[i][1], c = L[k][1]; if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 2 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 2) M.push(`${L[i][0]} y ${L[k][0]} se pisan`); }
      if (q.scrollHeight > q.clientHeight + 1) M.push(`hay que bajar: ${q.scrollHeight} de ${q.clientHeight} px`); return { M, t: q.textContent }; });
    for (const m of R.M.slice(0, 4)) mal.push(`J8 (${como}): ${m}`); if (!dice.test(R.t) || no.test(R.t)) mal.push(`J8 (${como}): los pasos no son los de este dispositivo: ${R.t.slice(0, 120)}`);
    if (FOTOS) await p.screenshot({ path: `${FOTOS}/tele-${nom}-${w}x${h}-${l}.png` }); await ctx.close(); } }
await b.close();
console.log('mal ' + (mal.length ? JSON.stringify(mal, null, 1) : '[]')); console.log('errores ' + (errores.length ? JSON.stringify(errores.slice(0, 6), null, 1) : '[]')); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(mal.length || errores.length ? 1 : 0);
