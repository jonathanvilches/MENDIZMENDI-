// CON QUÉ SE JUEGA (31 dic 2026). El autor: «Y puedo conectar un mando para jugar?», «Revisa y soluciona esto» y «Y que detecte si es mando de consola, mando móvil, teclado y móvil».
// Con un mando de consola simulado (la Gamepad API) y con la web compilada en el 5190:
//  menus · K1 de la portada al menú con A, y B vuelve; al conectar o al despertarlo no se pulsa nada solo; el primer toque solo enseña qué está señalado, y sale su luz;
//          K2 en cada pantalla se llega a todo lo que se puede pulsar, y A pulsa lo señalado, no otra cosa; K3 los botones de arriba cambian de pestaña y la luz va a lo que enseña (a las que abren otra pantalla se va con A);
//          K4 en Ajustes, A cambia un interruptor y la palanca sube el volumen; y la hoja «Mando de consola» se abre
//  partido · K5 de «Partido libre» al primer saque sin tocar otra cosa; K6 golpe, dejada, cortada y esprint llegan al partido, y la palanca y la cruceta mueven al pelotari;
//          K7 la pausa se abre con su botón, se recorre y B la cierra; K8 si el mando se apaga, el partido espera en pausa; K9 un eje siempre a tope no echa a correr a nadie
//  control · K10 el juego sabe con qué se juega —consola, móvil de mando, teclado o dedo— y lo dice con lo último que se ha usado; los botones, el joystick, las teclas y los dibujos de
//          «Cómo se golpea» son los de ese control y de ningún otro; y los botones del mando, con los dibujos de su clase
// Acaba con «mal []» y «errores []».   SOLO=menus|partido|control · TAM=1280x720,844x390,390x844 · FOTOS=carpeta · URL=http://127.0.0.1:5197 (sin compilar)
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const URL = process.env.URL || 'http://127.0.0.1:5190', FOTOS = process.env.FOTOS || '', SOLO = process.env.SOLO || '', TAMS = (process.env.TAM || '1280x720,844x390').split(','), mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const MANDO = { '1280x720': ['Xbox Wireless Controller', 'xbox'], '844x390': ['DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', 'ps'], '390x844': ['Pro Controller (Vendor: 057e Product: 2009)', 'switch'] };

for (const TAM of TAMS) {
  const [w, h] = TAM.split('x').map(Number), dedo = w < 1000, [ID, CLASE] = MANDO[TAM] || MANDO['1280x720'];
  const M = (t) => { mal.push(`${TAM} ${t}`); console.log(`  MAL ${TAM}`, t); }, D = (t) => console.log(`${String(Math.round((Date.now() - t0) / 1000)).padStart(4)} s ${TAM} ${t}`);
  const abre = async (ini = () => { }) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: dedo, isMobile: dedo, locale: 'es-ES' }), p = await c.newPage();
    p.on('pageerror', e => { const t = String(e.message || e).slice(0, 300); if (!errores.includes(t)) errores.push(t); });
    await p.addInitScript((ID) => {
      const m = 'herripilota-'; for (const [k, v] of [['mando-noofrecer', '1'], ['pelota-repe', '0'], ['comentarios', 'no']]) if (localStorage.getItem(m + k) === null) localStorage.setItem(m + k, v);
      const g = { id: ID, index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) }; let on = false;
      const di = (t) => { const e = new Event(t); e.gamepad = g; dispatchEvent(e); };
      navigator.getGamepads = () => (on ? [g, null, null, null] : [null, null, null, null]); window.__avisos = ''; setInterval(() => { const a = document.querySelector('.con-avisa'); if (a && !a._v) { a._v = 1; window.__avisos += a.textContent + '|'; } }, 60); window.__teclas = []; addEventListener('keydown', e => { if (!e.isTrusted && !e.repeat) window.__teclas.push(e.key); }, true);
      window.__pad = { conecta() { on = true; di('gamepadconnected'); }, quita() { on = false; di('gamepaddisconnected'); }, bt(i, d) { g.buttons[i].pressed = !!d; g.buttons[i].value = d ? 1 : 0; }, ej(x, y) { g.axes[0] = x; g.axes[1] = y; } };
    }, ID);
    await p.addInitScript(ini);
    const t = (ms) => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
    const cuadros = () => ev(() => Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), new Promise(r => setTimeout(r, 4000))]));
    const o = { p, c, t, ev, cuadros,
      bt: async (i, d = 220) => { await ev(i => window.__pad.bt(i, 1), i); await cuadros(); await ev(i => window.__pad.bt(i, 0), i); await cuadros(); await t(d); },
      foto: async (n) => { if (FOTOS) await p.screenshot({ path: `${FOTOS}/${TAM}-${n}.jpg`, type: 'jpeg', quality: 84 }); },
      espera: async (f, ms = 20000, a) => { const h = Date.now() + ms; while (Date.now() < h) { if (await ev(f, a)) return true; await t(150); } return false; },
      luz: () => ev(() => (document.querySelector('.con-luz.on') ? window.__consola.luz : '')), control: () => ev(() => document.documentElement.dataset.control),
      toca: async (x, y) => { if (dedo) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await t(200); } };
    await p.goto(URL + '/?app=pilota&q=low', { timeout: 120000 }); await p.waitForSelector('.hp-jugar', { timeout: 120000 }); await p.waitForFunction(() => window.__consola && !document.querySelector('#hp-inicio.hp-carga'), null, { timeout: 120000 }); await t(900);
    return o;
  };
  const menu = () => { const c = document.querySelector('.pm-pant [data-tab=jugar]'); return !!c?.getClientRects().length && !document.querySelector('#hp-inicio') && document.querySelectorAll('.lg-root:not(.out)').length <= 1; };
  const senala = (sel) => { const e = [...document.querySelectorAll(sel)].filter(x => x.getClientRects().length).at(-1); return e ? (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim() : null; };

  if (!SOLO || SOLO === 'menus') {
    const o = await abre(), { p, t, ev, bt, espera, luz } = o;
    await ev(() => { window.__pad.bt(0, 1); window.__pad.conecta(); }); await o.cuadros(); await o.cuadros(); await ev(() => window.__pad.bt(0, 0)); await t(500);
    if (!(await ev(() => !!document.querySelector('#hp-inicio .hp-jugar')))) M('K1: al despertar el mando con A, la portada se abre sola');
    if (!(await espera(() => /consola conectado/.test(window.__avisos), 4000))) M('K1: al conectar el mando, no se dice');
    if (!(await luz())) M('K1: en la portada no se ve qué está señalado'); await o.foto('1-portada');
    await bt(0); if (!(await espera(menu, 60000))) { M('K1: A en la portada no abre el menú'); await o.c.close(); continue; } await t(1400); await o.foto('2-menu');
    // (a una pantalla se va con A sobre su botón: se señala andando con la cruceta, y si está lejos se deja señalado con el foco de la prueba)
    const sin = async (q) => { const S = await ev(() => window.__consola.caminos().filter(x => !x[2]).map(x => x[1])); if (S.length) M(`K2: en «${q}», no se llega con la palanca a: ${S.slice(0, 4).join(' · ')}`); if (!(await luz())) M(`K2: en «${q}» no se ve qué está señalado`); };
    await sin('Jugar');
    // K3
    const pes = () => ev(() => document.querySelector('.pm-tab.on, .pm-tab[aria-selected=true]')?.textContent.trim() || ''); { const P = new Set([await pes()]); const n = await ev(() => [...document.querySelectorAll('.pm-tab:not([aria-haspopup])')].filter(e => e.getClientRects().length).length);
      for (let i = 0; i < n - 1; i++) { await bt(5, 900); const q = await pes(); P.add(q); await sin(q); if (await ev(() => !!window.__consola.el?.closest('.pm-tab'))) M(`K3: al pasar a «${q}» la luz se queda en las pestañas`); } if (P.size !== n) M(`K3: con el botón de arriba se pasa por ${P.size} de ${n} pestañas`); D(`pestañas: ${[...P].join(' · ')}`);
      for (let i = 0; i < n - 1; i++) await bt(4, 500); }
    // K2: cada pantalla, con A sobre su botón y B para volver
    // (el camino lo dice el propio juego y se recorre pulsando la cruceta: si un paso no lleva adonde tiene que llevar, no se llega)
    const paso = (sel) => ev((sel) => { const e = [...document.querySelectorAll(sel)].filter(x => (x.closest('label') || x).getClientRects().length).at(-1); if (!e) return 'no'; const P = window.__consola.caminos().find(x => x[0] === e || e.contains(x[0]))?.[2]; return !P ? 'no' : P[0] || 'ya'; }, sel);
    const ve = async (sel) => { for (let n = 0; n < 40; n++) { const d = await paso(sel); if (d === 'ya') return true; if (d === 'no' && n > 20) return false; await bt({ der: 15, izq: 14, aba: 13 }[d] || 12, 260); } return false; };   // (con una lista a medio bajar, lo de arriba no se ve desde ella: se sube)
    for (const [q, sel] of [['El Circuito', '[data-a=circuito]'], ['Partido libre', '[data-a=libre]'], ['El rey de la pista', '[data-a=rey]'], ['Retos', '[data-a=retos]'], ['Entrenamiento', '[data-a=entrenar]'], ['Frontones', '[data-tab=frontones]'], ['Leyendas', '[data-tab=leyendas]'], ['Tu frontón', '[data-a=miFronton]'], ['Colección', '[data-a=pelotaris]'], ['Tu pelotari', '[data-a=mio]'], ['Ajustes', '[data-a=ajustes]']]) {
      if ((await ev(senala, '.pm-pant ' + sel)) === null) continue; const antes = await ev(() => document.querySelectorAll('.lg-root:not(.out)').length);
      if (!(await ve('.pm-pant ' + sel))) { M(`K2: en el menú, la palanca no lleva a «${q}»`); await ev(s => document.querySelector(s)?.click(), '.pm-pant ' + sel); } else await bt(0, 300);
      if (!(await espera(n => document.querySelectorAll('.lg-root:not(.out)').length > n || !document.querySelector('.pm-pant')?.getClientRects().length, 15000, antes))) { M(`K2: A sobre «${q}» no abre nada`); continue; }
      await t(1500); await sin(q); await o.foto('m-' + q.replace(/\s+/g, '-'));
      if (q === 'Ajustes') {
        const aj = () => ev(() => document.querySelector('.ajh-pes[aria-selected=true]')?.textContent.trim() || ''), n = await ev(() => document.querySelectorAll('.ajh-pes').length);
        for (let i = 0; i < n; i++) { const a = await aj(); await sin(`Ajustes, ${a}`); 
          if (await ve('.lg-root:not(.out) [data-aj=consola]')) { await bt(0, 700); if (!(await ev(() => !!document.querySelector('.ajh-con')))) M('K4: la hoja «Mando de consola» no se abre'); await o.foto('hoja'); await bt(1, 700); if (await ev(() => !!document.querySelector('.ajh-con'))) M('K4: B no cierra la hoja «Mando de consola»'); if ((await aj()) !== a) M('K4: al cerrar la hoja, Ajustes no se queda donde estaba'); }
          const it = '.lg-root:not(.out) input[type=checkbox]'; if (!o.it && await ev(s => !!document.querySelector(s)?.closest('label')?.getClientRects().length, it) && await ve(it)) { o.it = true; const v = () => ev(s => document.querySelector(s).checked, it), x = await v(); await bt(0, 300); if ((await v()) === x) M('K4: A no cambia un interruptor'); await bt(0, 300); }
          const ra = '.lg-root:not(.out) input[type=range]'; if (!o.ra && await ev(s => !!document.querySelector(s)?.getClientRects().length, ra) && await ve(ra)) { o.ra = true; const v = () => ev(s => +document.querySelector(s).value, ra), x = await v(); await bt(14, 200); const y = await v(); await bt(15, 200); if (!(y < x)) M(`K4: la palanca a la izquierda no baja el volumen (${x} → ${y})`); }
          await bt(5, 800); if (n > 1 && (await aj()) === a) M(`K3: en Ajustes, el botón de arriba no cambia de «${a}»`); }
        if (!o.it || !o.ra) M(`K4: sin probar ${o.it ? 'el volumen' : 'un interruptor'}`);
      }
      let v = false, n = 0; for (; n < 3 && !v; n++) { await bt(1, 700); v = await espera(menu, 6000); } if (!v) { M(`K2: de «${q}» no se vuelve con B`); break; } await t(500);
      const s = await ev(sel => { const f = window.__consola.el, e = document.querySelector(sel); return !!f && !!e && (f === e || e.contains(f)); }, '.pm-pant ' + sel); if (!s) M(`K2: al volver de «${q}», la luz no está donde se dejó («${await luz()}»)`);
      D(`${q}: ida y vuelta`);
    }
    await o.c.close();
  }

  if (!SOLO || SOLO === 'partido') {
    // (el vuelo, la presentación y la entrada los mira prueba-salto; aquí, sin ellos, para llegar antes al saque)
    const o = await abre(() => { window.__vs = window.__introDron = window.__entrada = window.__manos = true; const st = window.setTimeout.bind(window); window.setTimeout = (f, ms, ...a) => st(f, ms === 4200 ? 90000 : ms, ...a); }), { t, ev, bt, espera, luz } = o;
    await ev(() => window.__pad.conecta()); await t(300); await bt(0); await bt(0); await espera(menu, 60000); await t(1200);
    for (let n = 0; n < 12 && !/Partido libre/i.test(await luz()); n++) await bt([13, 15, 15, 15, 13, 14, 14, 14][n % 8], 80);
    if (!/Partido libre/i.test(await luz())) M('K5: la cruceta no llega a «Partido libre»'); await bt(0, 600);
    const saca = () => { const m = window.__game?.pelotaMatch; return !!m && window.__consola.m === 'pelota' && /serve/.test(m.game?.phase || ''); }, hasta = Date.now() + 150000; let ya = false, chapa = false;
    while (Date.now() < hasta && !(ya = await ev(saca))) { if (await ev(() => window.__consola.m === 'saltar') || await luz()) { if (!chapa && await ev(() => !!document.querySelector('.pel-toss')?.getClientRects().length)) { chapa = true; await o.foto('3-chapa'); } await bt(0, 500); } else await t(300); }
    if (!ya) { M('K5: solo con el mando no se llega al primer saque'); await o.foto('atasco'); await o.c.close(); continue; } await t(900); await o.foto('4-saque'); D('en el saque');
    if (await ev(() => [...document.querySelectorAll('.pel-btns, .pel-stick, .pel-stickhint')].some(e => e.getClientRects().length))) M('K10: jugando con el mando de consola salen los botones de la pantalla');
    { const Q = await ev(() => { const v = (s) => [...document.querySelectorAll('.pel-root ' + s)].filter(e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > 0.5), C = [...v('.pr-b, .pr-x > button'), ...v('.pel-tip.on'), ...v('.pel-teclas.on span'), ...v('.pel-side')].map(e => [e.className + ' ' + (e.innerText || '').slice(0, 16).replace(/\s+/g, ' '), e.getBoundingClientRect()]), L = [];
      C.forEach(([a, A], i) => { if (A.left < -1 || A.right > innerWidth + 1 || A.bottom > innerHeight + 1) L.push(a + ' se sale'); C.slice(i + 1).forEach(([b, B]) => { if (Math.min(A.right, B.right) - Math.max(A.left, B.left) > 1 && Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top) > 1) L.push(a + ' pisa ' + b); }); }); return [C.length, L]; });
      if (Q[0] < 8) M(`K10: en el saque solo se ven ${Q[0]} rótulos`); if (Q[1].length) M(`K10: en el saque, ${Q[1].slice(0, 4).join(' · ')}`); }
    if (!FOTOS) await ev(() => { window.__rt.renderer.render = () => {}; });   // (desde aquí no se mira la imagen: sin tarjeta gráfica, dibujar es lo que tarda)
    // K6
    await ev(() => { window.__teclas.length = 0; }); for (const i of [0, 1, 2, 7]) await bt(i, 120); const T = await ev(() => window.__teclas.join(',')); if (T.split(',').filter(Boolean).length < 4) M(`K6: de golpe, dejada, cortada y esprint solo llega «${T}»`); D(`botones: ${T}`);
    // (saca el otro, que el que saca espera en su sitio; y los pasos se los damos nosotros, que aquí, sin tarjeta gráfica, van a trompicones)
    const anda = () => ev(() => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, P = g.players.you; rt.active = false; if (g.server !== 'rival' || g.phase !== 'serveWait') { g.server = 'rival'; g.toServe(); } const x = P.x; let lejos = 0; for (let n = 0; n < 60; n++) { if (Ma.hud?.panelEl) Ma.hud.closePanel?.(); if (Ma.replay) Ma.endReplay?.(); rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); if (Math.abs(P.x - x) > Math.abs(lejos)) lejos = P.x - x; } rt.active = true; return +lejos.toFixed(2); });
    const mueve = async (que, pon, quita, lado) => { await ev(pon); await o.cuadros(); const m = await anda(); await ev(quita); await o.cuadros(); D(`${que}: ${m} m`); if (m * lado < 0.4) M(`K6: ${que} no mueve al pelotari (${m} m)`); };
    await mueve('la palanca a la derecha', () => window.__pad.ej(1, 0), () => window.__pad.ej(0, 0), 1); await mueve('la cruceta a la izquierda', () => window.__pad.bt(14, 1), () => window.__pad.bt(14, 0), -1);
    await o.foto('5-juego');
    // K7
    const pausa = () => ev(() => !!document.querySelector('.pel-menu.on')); for (let n = 0; n < 6 && !(await pausa()); n++) await bt(9, 900); if (!(await pausa())) M('K7: el botón de menú no abre la pausa'); else { const S = await ev(() => window.__consola.caminos().filter(x => !x[2]).map(x => x[1])); if (S.length) M(`K7: en la pausa no se llega a ${S.join(' · ')}`); await bt(13); await bt(13); await o.foto('6-pausa'); if (!(await luz())) M('K7: en la pausa no se ve qué está señalado'); await bt(1, 900); if (await pausa()) M('K7: B no cierra la pausa'); }
    // K8
    await espera(() => window.__consola.m === 'pelota', 20000); await ev(() => window.__pad.quita()); await t(900); if (!(await pausa())) M('K8: el mando se apaga y el partido sigue solo'); if (!(await espera(() => /consola desconectado/.test(window.__avisos), 4000))) M('K8: al apagarse el mando, no se dice'); await o.foto('7-sin-mando');
    // K9
    await ev(() => { window.__pad.ej(1, 1); window.__pad.conecta(); }); await t(300); const x0 = await ev(() => window.__consola.luz); await t(900); if ((await ev(() => window.__consola.luz)) !== x0) M('K9: un eje siempre a tope mueve la luz sola'); await ev(() => window.__pad.ej(0, 0));
    D('partido visto'); await o.c.close();
  }

  if (!SOLO || SOLO === 'control') {
    const o = await abre(), { p, t, ev, bt, espera } = o, BASE = dedo ? 'dedo' : 'teclado', va = async (que, cual) => { const c = await o.control(); if (c !== cual) M(`K10: ${que}, y el juego cree que se juega con «${c}» en vez de con «${cual}»`); };
    await va('recién abierto', BASE); await ev(() => window.__pad.conecta()); await t(200); await va('con el mando de consola recién conectado', 'consola'); await bt(12); await va('tocando el mando de consola', 'consola');   // (el navegador solo lo enseña cuando se pulsa un botón suyo)
    if ((await ev(() => document.documentElement.dataset.consola)) !== CLASE) M(`K10: «${ID.slice(0, 24)}» no se reconoce como ${CLASE}`);
    await o.toca(w / 2, 6); await va(dedo ? 'tocando la pantalla' : 'con el ratón', BASE); await bt(12); await va('otra vez el mando', 'consola'); await p.keyboard.press('ArrowRight'); await va('con el teclado', 'teclado'); await bt(12); await ev(() => window.__pad.quita()); await t(200); await va('al apagarse el mando', BASE);
    if (!dedo) { await ev(() => window.__pad.conecta()); await bt(12); await p.mouse.move(300, 300); await p.mouse.move(420, 360); await va('moviendo el ratón', 'teclado'); await ev(() => window.__pad.quita()); }
    // el móvil de mando, sin móvil (mando.js: __mando.prueba)
    await o.toca(w / 2, 6); const mov = !dedo && await espera(() => !!window.__mando?.prueba, 15000); if (!dedo && !mov) M('K10: en el ordenador no hay móvil de mando');
    if (mov) { await ev(() => window.__mando.prueba(true)); await va('al conectarse el móvil de mando', 'mando'); await p.keyboard.press('ArrowRight'); await va('con el móvil puesto y tocando el teclado', 'teclado'); await ev(() => window.__mando.prueba({ t: 'ej', x: 0.5, y: 0 })); await va('moviendo la palanca del móvil', 'mando'); await ev(() => window.__mando.prueba({ t: 'ej', x: 0, y: 0 })); await p.mouse.move(200, 200); await p.mouse.move(420, 260); await va('con el móvil puesto y moviendo el ratón', 'mando'); }
    // «Cómo se golpea»: se ve lo del control de ahora y nada de los otros
    await ev(() => document.querySelector('.hp-jugar').click()); await espera(menu, 60000); await t(900); await ev(() => document.querySelector('[data-a=ajustes]').click()); await t(1300); await ev(() => [...document.querySelectorAll('.ajh-pes')].at(-1).click()); await t(500); await ev(() => document.querySelector('[data-aj=guia]').click()); await t(900);
    const guia = () => ev(() => Object.fromEntries(['bot', 'tec', 'con'].map(k => [k, [...document.querySelectorAll('.gg-c .de-' + k)].filter(e => e.getClientRects().length).length]))), dice = async (que, k) => { const G = await guia(); for (const q of ['bot', 'tec', 'con']) if ((G[q] === 10) !== (q === k) || (q !== k && G[q])) M(`K10: ${que}, «Cómo se golpea» enseña ${JSON.stringify(G)}`); };
    await dice('de primeras', 'bot'); await o.foto('g-' + (dedo ? 'dedo' : 'mando')); await ev(() => window.__pad.conecta()); await bt(12); await dice('con el mando de consola', 'con'); await o.foto('g-consola'); await p.keyboard.press('Shift'); await dice('con el teclado', 'tec'); if (mov) { await ev(() => window.__mando.prueba(false)); await va('al irse el móvil, con el teclado', 'teclado'); }
    D('control visto'); await o.c.close();
  }
}
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(mal.length || errores.length ? 1 : 0);
