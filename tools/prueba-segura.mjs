// EL MANDO DEL MÓVIL, CON ALGUIEN QUE QUIERE COLARSE (29 dic 2026). El autor: «Sí que me gustaría mejorar la seguridad con el tema del mando, del mando móvil. Quiero que sea la
// máxima seguridad posible»; y: «me ha llegado como un aviso de alguien ha escrito el código a mano. No sé qué significa». Aquí el malo es el propio servidor que presenta al móvil
// y al ordenador —lo hace esta prueba por dentro—: ve todo lo que pasa, sabe a qué sala se apunta cada uno, puede repetir lo que ha oído y mandar lo que quiera. Y además hay quien
// tiene una foto del código QR, o el código de cinco letras. Con las páginas de verdad (el juego y public/mando). Lo que no necesita navegador, en tools/llaves-mando.mjs.
//  S1 · el código QR es nuevo cada vez que se abre el panel; con la foto de uno viejo no se entra, y el móvil lo dice;
//  S2 · con uno ya usado, tampoco, y al que juega no le pasa nada;
//  S3 · el servidor no ve nada de lo que se dicen: ni la red de cada uno, ni los botones, ni el secreto;
//  S4 · repetir todo lo grabado, mandar saludos falsos, romperlos o inundar de mensajes ni corta al que juega, ni sienta a nadie, ni para el juego;
//  S5 · con el panel cerrado el ordenador solo espera a sus móviles conocidos: ni sala del QR, ni la del código a mano, ni pregunta ninguna;
//  S6 · el código a mano: solo si se pide en el panel; sale el mismo número en las dos pantallas y sin un «sí» en el ordenador no se entra; a quien se le dice que no, no se le oye más;
//  S7 · un móvil conectado que manda cosas raras (nombres que no existen, números que no lo son, textos enormes) no rompe nada ni toca nada que no se le enseñe;
//  S8 · la página del mando abierta con la dirección de antes («#ABCDE») no hace saltar nada en el ordenador, y dice qué hacer;
//  S9 · «Olvidar»: ese móvil ya no vuelve solo, ni con su llave vieja.
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5198 (el juego sin compilar)
import { chromium } from 'playwright-core';
const BASE = process.env.URL || 'http://127.0.0.1:5190', mal = [], errores = [], t0 = Date.now(), M = (t) => { mal.push(t); console.log('  MAL', t); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
const espera = async (f, ms, cada = 100) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await new Promise(r => setTimeout(r, cada)); } return false; };
// el servidor que los presenta, con oídos: todo lo que pasa se queda grabado
const gente = new Map(), cola = new Map(), grabado = [], apuntados = new Set();
const presenta = (ctx) => ctx.routeWebSocket(/0\.peerjs\.com/, (ws) => {
  const id = new URL(ws.url()).searchParams.get('id'); gente.set(id, ws); apuntados.add(id); ws.send(JSON.stringify({ type: 'OPEN' })); for (const m of cola.get(id) || []) ws.send(m); cola.delete(id);
  ws.onMessage((t) => { let m; try { m = JSON.parse(t); } catch (e) { return; } if (!m.dst) return; const s = JSON.stringify({ type: m.type, src: id, dst: m.dst, payload: m.payload }), d = gente.get(m.dst); grabado.push({ de: id, a: m.dst, s, crudo: t }); if (d) d.send(s); else cola.set(m.dst, [...(cola.get(m.dst) || []), s].slice(-20)); });
  ws.onClose(() => { if (gente.get(id) === ws) gente.delete(id); });
});
const pagina = async (o, quien, antes) => { const c = await b.newContext({ locale: 'es-ES', ...o }); await presenta(c); const p = await c.newPage(); if (antes) await p.addInitScript(antes); p.on('pageerror', e => { const t = `${quien}: ` + String(e.message || e).slice(0, 260); if (!errores.includes(t)) errores.push(t); }); return p; };
const movil = async (quien, url, antes) => { const m = await pagina({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, quien, antes); await m.goto(url, { timeout: 60000 }); return m; };
const dentro = (m) => m.evaluate(() => !!window.__mandoMovil?.conectado), dice = (m) => m.evaluate(() => (document.querySelector('#msg')?.textContent || '').trim());

const p = await pagina({ viewport: { width: 1280, height: 720 } }, 'ordenador', () => { const L = localStorage; L.setItem('herripilota-lang', 'es'); L.setItem('herripilota-mando-noofrecer', '1'); L.setItem('herripilota-propia', '1'); });
const estado = () => p.evaluate(() => window.__mando.estado), hay = (s) => p.evaluate((s) => !!document.querySelector(s), s);
const abre = async () => { await p.evaluate(() => { if (!document.querySelector('.mnd-ov')) window.__mando.abrir(); }); await espera(() => p.evaluate(() => /^(espera|ok)$/.test(window.__mando.estado)), 20000); await p.waitForTimeout(400); return p.evaluate(() => window.__mando.url); };
const cierra = async () => { await p.evaluate(() => document.querySelector('.mnd-ov [data-close]')?.click()); await p.waitForTimeout(500); };
const SECRETO = /#[A-Za-z0-9_-]{22}$/, letrasDe = (crudo) => { const x = JSON.parse(crudo).payload?.x; return x ? Buffer.from(x, 'base64').toString('latin1') : crudo; };
const salas = () => [...gente.keys()].filter(x => /^hzh-[^-]+$/.test(x));   // (las salas en las que espera el ordenador)
try {
  await p.goto(BASE + '/?app=pilota&q=low&mqtt=&ntfy=', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); if (!(await espera(() => p.evaluate(() => !!window.__mando), 60000))) throw new Error('el juego no trae el mando');
  await p.waitForTimeout(1000); if (salas().length) M(`S5 sin ningún móvil conocido y con el panel cerrado, el ordenador espera en ${salas().length} salas`);

  // S1
  const viejo = await abre(); await cierra(); const url = await abre(); if (!SECRETO.test(url)) M(`S1 el código QR no lleva un secreto de 22 letras: ${url.replace(/#.*/, '#…')}`); if (url === viejo) M('S1 el código QR es el mismo al volver a abrir el panel');
  const foto = await movil('el de la foto', viejo);
  // el bueno entra
  const A = await movil('móvil', url); if (!(await espera(() => dentro(A), 25000))) throw new Error(`el móvil que lee el código no se conecta: «${await dice(A)}»`);
  if ((await A.evaluate(() => location.href)).includes('#')) M('S1 el secreto se queda en la dirección del móvil'); await p.waitForTimeout(2000); if (await hay('.mnd-ov')) M('con el móvil conectado, el panel no se cierra solo');
  const casa = salas(); if (casa.length > 2) M(`S5 conectado el móvil, el ordenador espera en ${casa.length} salas`);

  // S2, con el mismo código que acaba de usar el bueno, y el panel cerrado o abierto otra vez
  const B = await movil('el que llega tarde', url); await abre(); const C = await movil('el que llega más tarde', url);
  await espera(async () => (await Promise.all([foto, B, C].map(dice))).every(t => /ya no vale|no encuentro/i.test(t)), 45000, 500);
  for (const [m, regla, q] of [[foto, 'S1', 'con la foto de un código viejo'], [B, 'S2', 'con un código ya usado'], [C, 'S2', 'con un código ya usado y el panel abierto otra vez']]) { if (await dentro(m)) M(`${regla} ${q} se entra`); else if (!/ya no vale|no encuentro/i.test(await dice(m))) M(`${regla} ${q}, el móvil no dice qué pasa: «${await dice(m)}»`); }
  if (!(await dentro(A)) || await estado() !== 'ok') M('S2 los que no pueden entrar cortan al que juega'); for (const m of [foto, B, C]) await m.context().close(); await cierra(); console.log(`  S1 y S2: los tres, fuera (${Math.round((Date.now() - t0) / 1000)} s)`);

  // S3
  const oye = grabado.map(g => letrasDe(g.crudo)).join('\n'), sec = url.split('#')[1]; for (const [re, q] of [[/candidate:|a=ice-|fingerprint|"sdp"/i, 'la red de cada uno'], [/"OFFER"|"ANSWER"|"payload":\{"of"/, 'los saludos'], [/"t":"(ctx|bt|ej|hola|pareja)"/, 'lo que se dicen']]) if (re.test(oye)) M(`S3 el servidor puede leer ${q}`); if (oye.includes(sec) || grabado.some(g => g.crudo.includes(sec))) M('S3 el secreto del QR pasa por el servidor'); if (grabado.length < 2) M('S3 la prueba no ha grabado nada');

  // S4: todo lo grabado, otra vez, a todas las salas y al móvil; y luego basura, saludos cerrados con otra llave y una inundación
  const malo = (a, x, src = 'hzh-malo') => { const d = gente.get(a); if (d) d.send(JSON.stringify({ type: 'CANDIDATE', src, dst: a, payload: { x } })); return !!d; };
  const sigue = async (q) => { await p.waitForTimeout(1500); if (!(await dentro(A)) || await estado() !== 'ok') M(`S4 ${q} corta al que juega`); if (await hay('.mnd-ov')) M(`S4 ${q} abre el panel en el ordenador`); const c = await A.evaluate(() => { window.__antes = window.__mandoMovil.dicho; return 1; }); return c; };
  { let n = 0; for (const g of grabado.slice()) { for (const a of salas()) n += malo(a, JSON.parse(g.crudo).payload?.x, g.de); if (gente.has(g.a)) { gente.get(g.a).send(g.s); n++; } } if (!n) M('S4 la prueba no ha repetido nada'); await sigue('repetir lo grabado'); }
  { const azar = (n, c) => { const u = Buffer.alloc(n); for (let i = 0; i < n; i++) u[i] = Math.random() * 256; u[0] = c; return u.toString('base64'); }; for (const a of salas()) { for (const x of [null, 7, '', '%%%', {}, 'A'.repeat(200000)]) malo(a, x); for (let i = 0; i < 200; i++) malo(a, azar(40 + i * 5, 1 + i % 3)); for (const g of grabado.slice(0, 20)) { const u = Buffer.from(JSON.parse(g.crudo).payload?.x || '', 'base64'); if (u.length > 40) { u[30] ^= 255; malo(a, u.toString('base64')); } } } await sigue('mandar basura'); }
  { await p.evaluate(() => { let t = performance.now(); window.__par = 0; window.__mira = setInterval(() => { const n = performance.now(); window.__par = Math.max(window.__par, n - t); t = n; }, 20); }); await p.waitForTimeout(1500); const antes = await p.evaluate(() => { const v = window.__par; window.__par = 0; return v; }); const x = Buffer.from('\x01' + 'z'.repeat(900), 'latin1').toString('base64');
    for (let s = 0; s < 3; s++) { for (let i = 0; i < 2000; i++) for (const a of salas()) malo(a, x); await p.waitForTimeout(700); } const pico = await p.evaluate(() => { clearInterval(window.__mira); return window.__par; }); await sigue('inundar de mensajes'); if (pico > Math.max(700, antes * 3)) M(`S4 seis mil mensajes en dos segundos paran el juego ${Math.round(pico)} ms (sin ellos, ${Math.round(antes)})`); console.log(`  S4 inundación: el parón más largo, ${Math.round(pico)} ms (antes, ${Math.round(antes)})`); }

  // S5: cerrado y conectado, lo que espera el ordenador es la sala de sus conocidos y nada más
  // (tras la inundación, el ordenador cuelga ese camino y vuelve a probarlo a los 2, 4 y 8 segundos: se le espera, y lo que no puede haber en ningún momento es más de una)
  await p.waitForTimeout(600); if (salas().length > 1) M(`S5 con el panel cerrado, el ordenador espera en ${salas().length} salas`); await espera(async () => salas().length === 1, 16000); if (salas().length !== 1) M(`S5 con el panel cerrado, el ordenador espera en ${salas().length} salas y tenía que ser una, la de sus móviles`); if (await p.evaluate(() => !!(window.__mando.code || window.__mando.numero))) M('S5 con el panel cerrado hay un código a mano puesto');

  // S6
  await abre(); if (await p.evaluate(() => !!window.__mando.code)) M('S6 el código a mano sale sin pedirlo'); await p.evaluate(() => document.querySelector('.mnd-ov [data-mano]')?.click()); if (!(await espera(() => p.evaluate(() => !!window.__mando.code), 6000))) M('S6 el panel no da un código a mano');
  else { const code = await p.evaluate(() => window.__mando.code), PAG = url.split('#')[0], escribe = async (quien, c) => { const m = await movil(quien, PAG); await m.fill('#code', c); return m; };
    const D = await escribe('el que adivina el código', code); if (!(await espera(() => p.evaluate(() => !!window.__mando.numero), 20000))) M(`S6 con el código escrito no sale el número en el ordenador; en el móvil: «${await dice(D)}»`);
    await espera(() => D.evaluate(() => !!window.__mandoMovil.numero), 5000); const [n1, n2] = [await p.evaluate(() => window.__mando.numero), await D.evaluate(() => window.__mandoMovil.numero)]; if (!n1 || n1 !== n2) M(`S6 los dos números no son el mismo: ${n1} y ${n2}`); await p.waitForTimeout(1500); if (await dentro(D)) M('S6 con el código a mano se entra sin que nadie diga que sí');
    if (!(await hay('.mnd-ov [data-si]'))) M('S6 el ordenador no pregunta'); await p.evaluate(() => document.querySelector('.mnd-ov [data-no]')?.click()); await espera(async () => /no es este/i.test(await dice(D)), 8000); if (await dentro(D) || !/no es este/i.test(await dice(D))) M(`S6 dicho que no, el móvil dice «${await dice(D)}»`);
    await espera(() => p.evaluate((c) => !!window.__mando.code && window.__mando.code !== c, code), 6000); const otro = await p.evaluate(() => window.__mando.code); if (!otro || otro === code) M('S6 dicho que no, el código sigue siendo el mismo');
    // y el bueno, con el código nuevo y un sí: entra, y ocupa el sitio del que estaba (el autor, con todo ocupado: quien acaba de leerlo se queda con él)
    const E = await escribe('el del código a mano', otro); await espera(() => p.evaluate(() => !!window.__mando.numero), 20000); await p.evaluate(() => document.querySelector('.mnd-ov [data-si]')?.click()); if (!(await espera(() => dentro(E), 25000))) M(`S6 dicho que sí, el móvil no entra: «${await dice(E)}»`); await espera(async () => !(await dentro(A)), 5000); if (await dentro(A)) M('S6 hay dos móviles de mando fuera del uno contra uno');
    await D.context().close(); await p.waitForTimeout(2200); await cierra();

    // S7
    const antes = await p.evaluate(() => [location.href, Object.keys(localStorage).length, document.querySelectorAll('body *').length]);
    await E.evaluate(() => { const u = window.__mandoMovil.llamada.u, di = (m) => { try { u.dc.send(typeof m === 'string' ? m : JSON.stringify(m)); } catch (e) { /* cerrado */ } }; for (const m of ['', '{', 'null', '[]', '7', '"x"', '{"t":"__proto__"}', '{"t":"constructor"}', '{"t":"toString"}', '{"t":"suelta"}', '{"t":"sienta"}', '{"t":"olvida"}', '{"t":["ej"],"x":1,"y":1}', 'z'.repeat(90000)]) di(m);
      let s = 1e6; for (const m of [{ t: 'ej', x: 'uno', y: null }, { t: 'ej', x: 1e300, y: -1e300 }, { t: 'bt', i: 99, d: 1 }, { t: 'bt', i: -1, d: 1 }, { t: 'bt', i: 'length', d: 1 }, { t: 'esp', n: 499, d: 1, k: '<img src=x onerror=alert(1)>' }, { t: 'esp', n: 0, d: 1, k: 'no existe', g: 'nada' }, { t: 'esp', n: 0, d: 1, k: 'k'.repeat(5000) }, { t: 'seguir', i: 1e9 }, { t: 'rueda', dy: 'x' }, { t: 'eco', n: -1e18 }]) di({ ...m, s: ++s }); });
    await p.waitForTimeout(1200); const luego = await p.evaluate(() => [location.href, Object.keys(localStorage).length, document.querySelectorAll('body *').length]); if (!(await dentro(E)) || await estado() !== 'ok') M('S7 con mensajes raros se corta el mando'); if (antes[0] !== luego[0] || antes[1] !== luego[1]) M(`S7 los mensajes raros cambian algo: ${JSON.stringify([antes, luego])}`);
    const eje = await p.evaluate(() => [...navigator.getGamepads()].filter(Boolean).map(g => [...g.axes]).flat()); if (eje.some(v => !Number.isFinite(v) || Math.abs(v) > 1)) M(`S7 la palanca se sale de su sitio: ${eje}`);

    // S8
    const F = await movil('la dirección de antes', PAG + '#ABCDE'); await F.waitForTimeout(2500); if (await hay('.mnd-ov') || await p.evaluate(() => !!window.__mando.numero)) M('S8 la dirección de antes hace saltar la pregunta en el ordenador'); if (!/otra versión|vuelve a leer/i.test(await dice(F))) M(`S8 la dirección de antes no dice qué hacer: «${await dice(F)}»`); await F.context().close();

    // S9: olvidados, ni recargando ni poniéndole otra vez su llave
    const llave = await E.evaluate(() => localStorage.getItem('herrizherri-mando-casa')); if (!llave) M('S9 el móvil no ha guardado su llave'); await p.evaluate(() => window.__mando.olvida()); await espera(async () => !(await dentro(E)), 6000); if (await dentro(E)) M('S9 olvidado, el móvil sigue conectado');
    if (await E.evaluate(() => !!localStorage.getItem('herrizherri-mando-casa'))) M('S9 olvidado, el móvil guarda su llave'); await E.evaluate((k) => localStorage.setItem('herrizherri-mando-casa', k), llave); await E.reload(); await E.waitForTimeout(6000); if (await dentro(E)) M('S9 con la llave de un móvil olvidado se entra'); if (salas().length) M(`S9 sin móviles conocidos, el ordenador sigue esperando en ${salas().length} salas`); }
} catch (e) { M('la prueba no ha podido seguir: ' + String(e.message || e).split('\n')[0].slice(0, 200)); }
await b.close(); console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(mal.length || errores.length ? 1 : 0);
