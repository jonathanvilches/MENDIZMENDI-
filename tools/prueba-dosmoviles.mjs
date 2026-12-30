// UNO CONTRA UNO CON DOS MÓVILES DE VERDAD (27 dic 2026). El autor, 24 dic: «que puedas conectar varios mandos móviles y poder jugar uno contra otro». tools/prueba-dos.mjs
// mira la sala y el partido con el segundo mando simulado por dentro; aquí se conectan DOS PÁGINAS DEL MANDO de verdad (public/mando), con la dirección que lleva el
// código QR del ordenador, cada una con su conexión directa (WebRTC) o por el relevo. Lo único de mentira es el servidor que los presenta (PeerJS): lo hace esta prueba
// por dentro (routeWebSocket), porque aquí no hay red para ellos. Con la web compilada en el 5190:
//  M1 · con «Este dispositivo» y un solo móvil: al leer el código, la sala lo da por el del segundo jugador y «Jugar» se enciende;
//  M2 · con «Su móvil» (el primero también con móvil): hacen falta los dos. Con uno, la sala dice cuál falta y «Jugar» sigue apagado; con los dos, se enciende;
//  M3 · en el partido, cada móvil lleva a su jugador: la palanca del primero mueve al primero y no al segundo, y la del segundo, al segundo y no al primero;
//  M4 · y el botón de golpe de cada móvil arma el golpe de su jugador y no el del otro;
//  M5 · si el segundo móvil se va en mitad del partido, el partido no se rompe; al volver a leer el código, sigue siendo el segundo jugador.
//  M6 · en el partido, nada tapa el mando: ni sus botones ni la zona de la palanca (el aviso «Instala la app Mando» se quedaba encima, sobre CORTADA y la palanca, hasta
//       que se cerraba a mano).
//  M7 · cada móvil dice qué jugador es («Jugador 2 · Ane», de colorado) y el consejo del saque nombra al que saca («Saca Ane…»), que «te toca» no dice a quién.
//  M8 · los botones de arriba de cada móvil son los de su jugador: «Descanso» pide el suyo (con los que le quedan a él) y «Pelota» solo sale cuando saca él y cambia la
//       suya. En el segundo móvil se veían los del primero y no hacían nada.
//  M9 · si el segundo móvil se corta en pleno partido, el partido se para, dice de quién es el móvil que falta y enseña el código; al volver, sigue solo (con M5).
//  M10 · el final habla de dos personas: gana quien gana, por su nombre (nunca «¡Casi! Otra vez será»), sin experiencia ni «Seguir con el torneo»; con «Revancha» y «Volver
//       al menú», y los dos móviles pueden tocarlos.
//  M11 · fuera del uno contra uno, el segundo móvil no enseña botones de un partido que no juega, y el panel del código ya no pide «el segundo».
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5195 (el juego sin compilar) · FOTOS=carpeta (guarda capturas)
import { chromium } from 'playwright-core'; import fs from 'node:fs';
import { TAPADOS } from './tapados-pagina.mjs';
const BASE = process.env.URL || 'http://127.0.0.1:5190', FOTOS = process.env.FOTOS || '', mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
const M = (t) => { mal.push(t); console.log('  MAL', t); };
const espera = async (f, ms, cada = 200) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await new Promise(r => setTimeout(r, cada)); } return false; };

// el servidor que presenta al móvil y al ordenador, por dentro: como el de PeerJS, pasa cada mensaje al que va dirigido (y lo guarda un rato si aún no ha llegado)
const gente = new Map(), cola = new Map();
const presenta = async (ctx) => ctx.routeWebSocket(/0\.peerjs\.com/, (ws) => {
  const id = new URL(ws.url()).searchParams.get('id'); gente.set(id, ws); ws.send(JSON.stringify({ type: 'OPEN' })); for (const m of cola.get(id) || []) ws.send(m); cola.delete(id);
  ws.onMessage((t) => { let m; try { m = JSON.parse(t); } catch (e) { return; } if (!m.dst) return; const s = JSON.stringify({ type: m.type, src: id, dst: m.dst, payload: m.payload }), d = gente.get(m.dst); if (d) d.send(s); else cola.set(m.dst, [...(cola.get(m.dst) || []), s].slice(-20)); });
  ws.onClose(() => { if (gente.get(id) === ws) gente.delete(id); });
});

const pcC = await b.newContext({ viewport: { width: 1280, height: 720 }, locale: 'es-ES' }); await presenta(pcC); const p = await pcC.newPage();
p.on('pageerror', e => { const t = 'ordenador: ' + String(e.message || e).slice(0, 260); if (!errores.includes(t)) errores.push(t); });
await p.addInitScript(() => { const L = localStorage; L.setItem('herripilota-lang', 'es'); L.setItem('herripilota-mando-noofrecer', '1'); L.setItem('herripilota-comentarios', 'no'); L.setItem('herripilota-propia', '1');
  if (!L.getItem('herripilota-perfiles')) L.setItem('herripilota-perfiles', JSON.stringify({ v: 1, activo: 1, lista: [{ id: 1 }, { id: 2 }] }));
  L.setItem('herripilota-perfil-v1', JSON.stringify({ v: 1, name: 'Jon', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low', pelotari10: 'unai' } }));
  L.setItem('herripilota-p2-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low', pelotari10: 'ane' } })); });
// (un móvil: lee el código —abre la dirección del QR— y se queda con su página del mando)
const movil = async (nombre, url) => { const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, locale: 'es-ES' }); await presenta(c); const m = await c.newPage();
  m.on('pageerror', e => { const t = `${nombre}: ` + String(e.message || e).slice(0, 260); if (!errores.includes(t)) errores.push(t); }); await m.goto(url, { timeout: 60000 }); return { c, m, nombre }; };
const foto = async (pg, n) => { if (FOTOS) await pg.screenshot({ path: `${FOTOS}/dosmoviles-${n}.png` }); };
const sala = () => p.evaluate(() => ({ jugar: !!document.querySelector('.sd [data-sd=jugar]') && !document.querySelector('.sd [data-sd=jugar]').disabled, uno: (document.querySelector('.sd-j.uno .sd-est')?.textContent || '').trim(), dos: (document.querySelector('.sd-j.dos .sd-est')?.textContent || '').trim(), nota: (document.querySelector('.sd-nota')?.textContent || '').trim() }));
const abreSala = async () => { await p.goto(BASE + '/?app=pilota&mqtt=&ntfy=', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
  await p.waitForSelector('.pm-pant [data-a=dos]', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-a=dos]').click()); await p.waitForSelector('.sd [data-sd=jugar]', { timeout: 60000 }); await p.waitForTimeout(700); };
const urlQR = async () => { await p.evaluate(() => document.querySelector('.sd [data-sd=mando]').click()); await espera(() => p.evaluate(() => window.__mando?.estado === 'espera' || window.__mando?.estado === 'ok'), 20000); return p.evaluate(() => window.__mando.url); };

try {
  await abreSala();
  // M1
  await p.evaluate(() => document.querySelector('.sd [data-uno=aqui]').click()); const url = await urlQR(); console.log('  el código QR lleva a', url.replace(/#.*/, '#…'));
  const A = await movil('móvil 1', url);
  if (!(await espera(async () => (await sala()).jugar, 25000))) M(`M1 con «Este dispositivo» y un móvil conectado, «Jugar» no se enciende: ${JSON.stringify(await sala())} · mando: ${await p.evaluate(() => window.__mando.estado)}`);
  else console.log('  M1 con un móvil, «Jugar» encendido ·', JSON.stringify(await sala()));
  await p.waitForTimeout(2200); await foto(p, '1-un-movil'); await foto(A.m, '1-movil');
  if (await p.evaluate(() => !!document.querySelector('.mnd-ov'))) M('M1 con el móvil que hacía falta ya conectado, el panel del código no se cierra solo');

  // M2
  await p.evaluate(() => { document.querySelector('.mnd-ov [data-close]')?.click(); document.querySelector('.sd [data-uno=movil]').click(); }); await p.waitForTimeout(1200);
  { const s = await sala(); if (s.jugar) M(`M2 con «Su móvil» y un solo móvil, «Jugar» está encendido: ${JSON.stringify(s)}`); if (!/conectado/i.test(s.uno) || !/falta/i.test(s.dos)) M(`M2 con un solo móvil, la sala no dice que falta el del segundo: ${JSON.stringify(s)}`); }
  const url2 = await urlQR(); if (url2 === url) M('M2 el código QR es el mismo que ya se usó: tiene que ser nuevo cada vez que se abre el panel'); await p.waitForTimeout(600); await foto(p, '2-falta-el-segundo');
  const B = await movil('móvil 2', url2);
  if (!(await espera(async () => (await sala()).jugar, 25000))) { M(`M2 con los dos móviles, «Jugar» no se enciende: ${JSON.stringify(await sala())}`); throw new Error('sin segundo móvil'); }
  await p.waitForTimeout(2200); { const s = await sala(); console.log('  M2 con los dos ·', JSON.stringify(s)); if (!/conectado/i.test(s.uno) || !/conectado/i.test(s.dos)) M(`M2 con los dos móviles, la sala no los da por conectados: ${JSON.stringify(s)}`); }
  if (await p.evaluate(() => !!document.querySelector('.mnd-ov'))) M('M2 con los dos móviles conectados, el panel del código no se cierra solo'); await foto(p, '2-los-dos');

  // el partido
  await p.evaluate(() => { document.querySelector('.mnd-ov [data-close]')?.click(); document.querySelector('.sd [data-sd=jugar]').click(); });
  await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 });
  await p.evaluate(() => { const Ma = window.__game.pelotaMatch, g = Ma.game; Ma.hud?.closePanel?.(); Ma.paused = false; if (g.phase === 'intro') g.start(); Ma.cere = null; g.target = 99; });
  // (los móviles tienen que enseñar los botones de la pelota)
  const golpe = (q) => q.m.evaluate(() => { const e = [...document.querySelectorAll('button')].filter(x => x.getClientRects().length).find(x => /golpe/i.test((x.getAttribute('aria-label') || '') + ' ' + x.textContent)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  for (const q of [A, B]) if (!(await espera(async () => !!(await golpe(q)), 30000))) M(`M4 el ${q.nombre} no enseña los botones de la pelota en el partido: ${await q.m.evaluate(() => [...document.querySelectorAll('button')].filter(x => x.getClientRects().length).map(x => x.textContent.trim()).join(' | ').slice(0, 160))}`);
  // M7: cada móvil dice qué jugador es, y el consejo del saque, a quién le toca
  for (const [q, i, n] of [[A, 1, 'Jon'], [B, 2, 'Ane']]) { let t = ''; await espera(async () => { t = await q.m.evaluate(() => (document.querySelector('#estT')?.textContent || '').trim()); return t.includes(n); }, 8000); if (!t.includes(`Jugador ${i}`) || !t.includes(n)) M(`M7 el ${q.nombre} no dice que es «Jugador ${i} · ${n}»: «${t}»`); }
  { let c = ''; await espera(async () => { c = await p.evaluate(() => { const g = window.__game.pelotaMatch.game; return (document.querySelector('.pel-tip')?.textContent || '') + '|' + g.serverP(); }); return /saca /i.test(c); }, 8000); const quien = c.endsWith('|rival') ? 'Ane' : 'Jon'; if (!c.toLowerCase().startsWith(`saca ${quien.toLowerCase()}`)) M(`M7 esperando el saque de ${quien}, el consejo no dice su nombre: «${c}»`); else console.log(`  M7 «${c.split('|')[0]}»`); }
  await foto(A.m, '3-movil-1'); await foto(B.m, '3-movil-2'); await foto(p, '3-partido');

  // M6: el mando, entero y sin nada encima: ni un botón tapado y la zona de la palanca, libre
  for (const q of [A, B]) { const T = await q.m.evaluate(TAPADOS), z = await q.m.evaluate(() => [[90, 300], [150, 220], [60, 180], [230, 320]].map(([x, y]) => { const e = document.elementFromPoint(x, y); return e && e.closest('#izq') ? '' : `${x},${y}: ${e ? e.tagName.toLowerCase() + '#' + e.id : 'nada'}`; }).filter(Boolean));
    if (T.length) M(`M6 en el ${q.nombre}, durante el partido, hay botones tapados: ${T.slice(0, 3).join(' · ')}`); if (z.length) M(`M6 en el ${q.nombre}, durante el partido, algo tapa la zona de la palanca (${z.join(' · ')})`); }
  // M3: cada palanca, con la del otro quieta: lo que le llega al partido de cada mando (lo que lee para el primero y para el segundo) y, con la palanca puesta y el juego
  // andando —aquí, sin tarjeta gráfica, se le hacen dar los pasos—, cuánto se mueve su jugador; saca el otro, que el que saca espera en su sitio
  const lee = () => p.evaluate(() => { const Ma = window.__game.pelotaMatch, f = (x) => Math.hypot(+x?.mx || 0, +x?.mz || 0); return { you: +f(Ma.readInput()).toFixed(2), rival: +f(Ma.readInput2()).toFixed(2) }; });
  const anda = (saca, quien) => p.evaluate(([saca, quien]) => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, P = g.players[quien]; rt.active = false; if (g.server !== saca || g.phase !== 'serveWait') { g.server = saca; g.toServe(); }
    const x0 = P.x, z0 = P.z, t0 = performance.now(); let lejos = 0; while (performance.now() - t0 < 1250) { if (Ma.hud?.panelEl) Ma.hud.closePanel?.(); if (Ma.replay) Ma.endReplay?.(); rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); lejos = Math.max(lejos, Math.hypot(P.x - x0, P.z - z0)); } rt.active = true; return +lejos.toFixed(2); }, [saca, quien]);
  const palanca = async (q, dx, dy = 0) => { await q.m.mouse.move(150, 220); await q.m.mouse.down(); await q.m.mouse.move(150 + dx, 220 + dy, { steps: 4 }); await p.waitForTimeout(350); };
  const suelta = async (q) => { await q.m.mouse.up(); await p.waitForTimeout(400); };
  // (lo que manda el móvil lo recoge el juego en su siguiente imagen, y aquí dibuja una o dos por segundo: se le da tiempo a llegar)
  const prueba = async (regla, q, mio, otro, quien, dx = 70) => { await palanca(q, dx); let L = null; await espera(async () => { L = await lee(); return L[mio] >= 0.5; }, 5000, 150); const mueve = await anda(otro, mio); await suelta(q); let F = null; await espera(async () => { F = await lee(); return F[mio] <= 0.05; }, 5000, 150); console.log(`  ${regla} palanca del ${q.nombre}: al ${quien} le llega ${L[mio]}, al otro ${L[otro]}; su jugador se mueve ${mueve} m; al soltarla, ${F[mio]}`);
    if (L[mio] < 0.5) M(`${regla} la palanca del ${q.nombre} no le llega al jugador ${quien} (${L[mio]})`); if (L[otro] > 0.05) M(`${regla} la palanca del ${q.nombre} le llega también al otro jugador (${L[otro]})`); if (mueve < 0.5) M(`${regla} con la palanca del ${q.nombre}, el jugador ${quien} no se mueve (${mueve} m)`); if (F[mio] > 0.05) M(`${regla} al soltar la palanca del ${q.nombre}, el jugador ${quien} sigue andando (${F[mio]})`); };
  await prueba('M3', A, 'you', 'rival', 'primero'); await prueba('M3', B, 'rival', 'you', 'segundo');
  // M4: el botón de golpe de cada móvil. (Ma.input.charge, el del primero; Ma.input2.charge, el del segundo)
  for (const [q, clave, otra, quien] of [[A, 'input', 'input2', 'primero'], [B, 'input2', 'input', 'segundo']]) {
    const c = await golpe(q); if (!c) continue; await q.m.mouse.move(c[0], c[1]); await q.m.mouse.down();
    const v = { mia: false, otra: false }; await espera(async () => { const s = await p.evaluate(([a, o]) => { const Ma = window.__game.pelotaMatch; return [!!Ma[a]?.charge, !!Ma[o]?.charge]; }, [clave, otra]); v.mia ||= s[0]; v.otra ||= s[1]; return v.mia; }, 4000, 80);
    await p.waitForTimeout(250); await q.m.mouse.up(); await p.waitForTimeout(500); console.log(`  M4 golpe del ${q.nombre}: arma el del ${quien} ${v.mia}, arma el del otro ${v.otra}`);
    if (!v.mia) M(`M4 el botón de golpe del ${q.nombre} no arma el golpe del jugador ${quien}`); if (v.otra) M(`M4 el botón de golpe del ${q.nombre} arma también el golpe del otro`);
  }
  // M8: los botones de arriba, los de cada uno
  const arriba = (q) => q.m.evaluate(() => [...document.querySelectorAll('button')].filter(x => x.getClientRects().length).map(x => ({ t: ((x.getAttribute('aria-label') || '') + ' ' + x.textContent).replace(/\s+/g, ' ').trim() })).filter(x => /descanso|pelota/i.test(x.t)).map(x => x.t));
  const toca = async (q, re) => { const c = await q.m.evaluate((re) => { const e = [...document.querySelectorAll('button')].filter(x => x.getClientRects().length).find(x => new RegExp(re, 'i').test((x.getAttribute('aria-label') || '') + ' ' + x.textContent)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, re); if (!c) return false; await q.m.touchscreen.tap(c[0], c[1]); return true; };
  const estadoP = () => p.evaluate(() => { const Ma = window.__game.pelotaMatch, g = Ma.game; return { ph: g.phase, saca: g.server, ped: { ...g.pedido }, desc: { ...g.descansos }, bola: Ma.bola?.n, aviso: (document.querySelector('.pr-aviso.on')?.textContent || '').trim() }; });
  const ponSaque = (saca) => p.evaluate((saca) => { const Ma = window.__game.pelotaMatch, g = Ma.game; Ma.hud?.closePanel?.(); if (Ma.replay) Ma.endReplay?.(); Ma.paused = false; g.descanso = null; g.pedido = { you: false, rival: false }; g.descansos.you = 4; g.descansos.rival = 2; g.server = saca; g.phase = 'serveWait'; g.phaseT = 0; g.runUp = 0; g.placeForServe(); Ma.bolaDelSaque?.(); }, saca);
  for (const [saca, mio, otro] of [['rival', B, A], ['you', A, B]]) {
    await ponSaque(saca); await p.waitForTimeout(1500); const quien = saca === 'you' ? 'primero' : 'segundo'; let a = [], o = []; await espera(async () => { a = await arriba(mio); o = await arriba(otro); return a.some(x => /pelota/i.test(x)) && !o.some(x => /pelota/i.test(x)); }, 6000);
    if (!a.some(x => /pelota/i.test(x))) M(`M8 saca el ${quien} y su móvil no enseña «Pelota»: ${JSON.stringify(a)}`); if (o.some(x => /pelota/i.test(x))) M(`M8 saca el ${quien} y el móvil del otro enseña «Pelota», que no le toca: ${JSON.stringify(o)}`);
    const cuantos = saca === 'you' ? '4' : '2'; if (!a.some(x => /descanso/i.test(x) && x.includes(cuantos))) M(`M8 el móvil del ${quien} no dice los descansos que le quedan a él (${cuantos}): ${JSON.stringify(a)}`);
    const b0 = await estadoP(); await toca(mio, '^pelota|pelota$|pelota '); let b1 = b0; await espera(async () => (b1 = await estadoP()).bola !== b0.bola, 5000); if (b1.bola === b0.bola) M(`M8 «Pelota» en el móvil del ${quien} no cambia la pelota con la que saca (nº ${b0.bola})`); else console.log(`  M8 «Pelota» del ${quien}: de la nº ${b0.bola} a la nº ${b1.bola}`);
    // (el descanso, con el saque del otro: queda pedido para cuando gane un tanto; así no empieza ya)
    await ponSaque(saca === 'you' ? 'rival' : 'you'); await p.waitForTimeout(1200); if (!(await toca(mio, 'descanso'))) { M(`M8 el móvil del ${quien} no enseña «Descanso» entre tantos`); continue; } let c = null; await espera(async () => (c = await estadoP()).ped[saca], 5000);
    if (!c.ped[saca] || c.ped[saca === 'you' ? 'rival' : 'you']) M(`M8 «Descanso» en el móvil del ${quien} no pide el suyo: ${JSON.stringify(c.ped)}`); else console.log(`  M8 «Descanso» del ${quien}: pedido · «${c.aviso}»`);
  }
  await ponSaque('you'); await foto(B.m, '4-movil-2-espera');

  // M5: el segundo se va y vuelve
  await B.c.close(); await p.waitForTimeout(3500); const vivo = await p.evaluate(() => { const Ma = window.__game?.pelotaMatch; return !!Ma && !!Ma.game && Ma.dos; }); if (!vivo) M('M5 al irse el segundo móvil, el partido se rompe o deja de ser de uno contra uno');
  let P9 = null; await espera(async () => { P9 = await p.evaluate(() => ({ parado: !!window.__game.pelotaMatch.paused, tx: (document.querySelector('.mnd-ov h2')?.textContent || '').trim(), qr: !!document.querySelector('.mnd-ov .mnd-qr svg') })); return P9.parado && P9.tx; }, 15000);
  if (!P9.parado || !/ane/i.test(P9.tx) || !P9.qr) M(`M9 se corta el móvil del segundo y el partido no se para enseñando el código y de quién es: ${JSON.stringify(P9)}`); else console.log(`  M9 «${P9.tx}», con el código a la vista`); await foto(p, '5-se-corta');
  const B2 = await movil('móvil 2 (otra vez)', await p.evaluate(() => window.__mando.url)); if (!(await espera(async () => !!(await golpe(B2)), 30000))) M(`M5 al volver a leer el código, el segundo móvil no recupera los botones de la pelota: en el móvil se lee «${await B2.m.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 260))}»; en la pantalla, ${JSON.stringify(await p.evaluate(() => { const Ma = window.__game?.pelotaMatch; return { parado: Ma?.paused, cartel: (document.querySelector('.mnd-ov')?.innerText || '').replace(/\s+/g, ' ').slice(0, 160), panel: !!Ma?.hud?.panelEl, repe: !!Ma?.replay, fase: Ma?.game?.phase }; }))}`);
  else await prueba('M5', B2, 'rival', 'you', 'segundo', -70);   // (hacia el otro lado: ya estaba contra el de antes)
  { const q = await p.evaluate(() => ({ parado: !!window.__game.pelotaMatch.paused, panel: !!document.querySelector('.mnd-ov') })); if (q.parado || q.panel) M(`M9 al volver el móvil, el partido no sigue solo: ${JSON.stringify(q)}`); }
  // M10: el final, ganando el segundo
  const acaba = () => p.evaluate(() => { const Ma = window.__game.pelotaMatch, g = Ma.game; Ma.manosHecho = true; Ma.hlTodos = null; g.score = { you: 3, rival: 5 }; g.phase = 'end'; Ma.finPl = null; Ma.finE = { type: 'end', win: false, score: { you: 3, rival: 5 }, best: 0 }; Ma.endPanel(Ma.finE); });
  await acaba(); await p.waitForTimeout(1500); await foto(p, '6-final'); const F10 = await p.evaluate(() => (document.querySelector('.pel-panel')?.innerText || '').replace(/\s+/g, ' '));
  if (!/gana ane/i.test(F10)) M(`M10 gana el segundo y el final no lo dice por su nombre: «${F10.slice(0, 160)}»`); if (/casi|torneo|experiencia|progreso/i.test(F10)) M(`M10 el final del uno contra uno habla como contra la máquina (casi / torneo / experiencia): «${F10.slice(0, 260)}»`);
  if (!/revancha/i.test(F10) || !/volver al menú/i.test(F10)) M(`M10 faltan «Revancha» o «Volver al menú»: «${F10.slice(0, 260)}»`); else console.log('  M10 final:', F10.slice(0, 120));
  let hay = false; await espera(async () => (hay = await B2.m.evaluate(() => /revancha/i.test(document.body.innerText))), 6000); await foto(B2.m, '6-final-movil-2');
  { const T = await B2.m.evaluate(() => [...document.querySelectorAll('#esp button')].filter(x => { const r = x.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), i = document.elementFromPoint(r.left + 24, r.top + r.height / 2); return !x.contains(e) || !x.contains(i); }).map(x => x.textContent.trim())); if (T.length) M(`M10 en el final, algo tapa los botones del segundo móvil: ${T.slice(0, 3).join(' · ')}`); }
  if (!hay) M('M10 en el final, el segundo móvil no enseña los botones'); else { const marca = await p.evaluate(() => (window.__partidoDe = window.__game.pelotaMatch.game, 1));
    // (y con los botones de la pantalla cambiando en el mismo instante del toque: se pulsa el que se ve en el móvil, no el que ocupa su número. El toque, en lo que el móvil enseña en ese
    // momento: midiéndolo antes, si el móvil ya había puesto la lista nueva, en ese sitio había otro botón, y pulsarlo era lo correcto. 30 dic 2026)
    const llega = await Promise.all([B2.m.evaluate(() => { const e = [...document.querySelectorAll('#esp button')].find(x => /revancha/i.test(x.textContent)), r = e?.getBoundingClientRect(), d = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button'); if (d !== e || !e) return false; for (const t of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'touch', clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); return true; }), p.evaluate(() => { const x = document.querySelector('[data-fp-ve]'); if (x) x.hidden = !x.hidden; })]); if (!llega[0]) M('M10 en el final, «Revancha» no se puede tocar en el segundo móvil');
    if (!(await espera(() => p.evaluate(() => !!window.__game.pelotaMatch?.game && window.__game.pelotaMatch.game !== window.__partidoDe), 8000))) M('M10 «Revancha» tocada en el segundo móvil no empieza otro partido'); else console.log('  M10 «Revancha» desde el segundo móvil: otro partido'); }
  await p.waitForTimeout(1200); await acaba(); await espera(async () => B2.m.evaluate(() => /volver al men/i.test(document.body.innerText)), 10000); await p.waitForTimeout(600); await toca(B2, 'volver al men'); if (!(await espera(() => p.evaluate(() => !!document.querySelector('.pm-pant [data-a=dos]') && !window.__game.pelotaMatch?.active), 60000))) M('M10 «Volver al menú» tocado en el segundo móvil no vuelve al menú');
  // M11: ya en el menú, el panel del código no pide «el segundo»; y en un partido de uno, el segundo móvil no enseña botones que no hacen nada
  else { await p.waitForTimeout(1500); await foto(p, '7-menu'); await p.evaluate(() => window.__mando.abrir()); await p.waitForTimeout(900); const t = await p.evaluate(() => ({ dos: !document.querySelector('.mnd-dos')?.hidden, est: (document.querySelector('.mnd-est')?.textContent || '').trim() })); if (t.dos || /segundo/i.test(t.est)) M(`M11 fuera del uno contra uno, el panel del mando sigue pidiendo el segundo móvil: ${JSON.stringify(t)}`); await p.evaluate(() => document.querySelector('.mnd-ov [data-close]')?.click());
    // (un partido libre de verdad, contra la máquina, con los dos móviles aún conectados)
    await p.evaluate(() => document.querySelector('.pm-pant [data-a=libre]').click());
    await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } const Ma = window.__game?.pelotaMatch; return !!Ma?.active && !Ma.dos && !!Ma.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 });
    await p.evaluate(() => { const Ma = window.__game.pelotaMatch, g = Ma.game; Ma.hud?.closePanel?.(); Ma.paused = false; if (g.phase === 'intro') g.start(); Ma.cere = null; });
    if (!(await espera(async () => !!(await golpe(A)), 20000))) M('M11 en el partido libre de después, el primer móvil no enseña sus botones');
    let t2 = '', n2 = 9; await espera(async () => { const r = await B2.m.evaluate(() => ({ t: (document.querySelector('#estT')?.textContent || '').trim(), n: [...document.querySelectorAll('button')].filter(x => x.getClientRects().length && /golpe|dejada|cortada|esprint|descanso/i.test((x.getAttribute('aria-label') || '') + x.textContent)).length })); t2 = r.t; n2 = r.n; return /no juega/i.test(t2) && !n2; }, 12000);
    await foto(B2.m, '7-movil-2-no-juega'); if (n2 || !/no juega/i.test(t2)) M(`M11 en un partido de uno, el segundo móvil enseña ${n2} botones que no hacen nada («${t2}»)`); else console.log(`  M11 el segundo móvil: «${t2}»`); }
} catch (e) { M('la prueba no ha podido seguir: ' + String(e.message || e).split('\n')[0].slice(0, 200)); await foto(p, 'x-parada'); }
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(mal.length || errores.length ? 1 : 0);
