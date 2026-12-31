// EL UNO CONTRA UNO (27 dic 2026). El autor, 24 dic: «que puedan jugar uno contra otro con el mando móvil, o sea, que puedas conectar varios mandos móviles y
// poder jugar uno contra otro, un usuario contra otro usuario»; y el 27, con la primera sala delante: «la de 1 contra 1, eso hay que intentar hacerlo un poco
// más atractivo». Con la web compilada en el 5190, en el ordenador (1280 × 720, con ratón) y en el móvil tumbado (844 × 390, con el dedo), con dos perfiles
// en el dispositivo (Jon, que juega, y Ane):
//  D1 · el menú de jugar lleva la carta «Uno contra uno» y abre la sala;
//  D2 · la sala es un «versus»: el que juega a un lado (su nombre y su figura, de azul) y el segundo al otro (de colorado); el segundo se elige entre los otros
//       perfiles y un invitado, y al cambiarlo cambian su nombre y su figura; «Jugar» está apagado hasta que el segundo tiene su mando;
//  D3 · la sala cabe, se lee y se toca: cada botón se pulsa con un toque de verdad en su centro (nada lo tapa) y «Conectar un móvil» abre el panel del código; ningún
//       nombre sale partido en dos líneas;
//       además: nada se sale de lado ni hace falta bajar (de cada figura cuenta lo que se ve, no el margen transparente de su imagen), cada botón mide 44 px o más, los dos nombres con su letra de titular —la del juego— y
//       ningún texto dice «aparato» (el autor, 27 dic: «no quiero que utilices nombres como aparato, puedes utilizar nombres como dispositivo»);
//  D4 · con el segundo mando conectado (aquí, simulado: mando/mando.js, __mando2), «Jugar» se enciende y el partido empieza de uno contra uno: al segundo no lo
//       lleva la máquina, sale con el nombre y el modelo del perfil elegido, de colorado;
//  D5 · sin tocar el segundo mando, el segundo se queda donde está (la máquina no juega por él); con su palanca a un lado, se mueve hacia ese lado;
//  D6 · jugando los dos —el primero con lo suyo y el segundo con su mando—, los dos sacan y los dos pegan, sin errores (saca quien gana el tanto: la prueba le da el primer
//       saque al segundo y, con tres golpes de cada uno, el tanto al primero, que saca el siguiente);
//  D8 · el cuerpo del segundo enseña lo que pulsa quien lo lleva, no lo que haría la máquina: si no pulsa, se coloca pero no pega solo; y si mantiene CORTADA, arma la
//       cortada (se movía como el de la máquina: armaba un golpe inventado y lo soltaba al llegar la pelota, sin pulsar nada).
//  D9 · mientras se espera un saque se ve a los dos, saque quien saque: contra la máquina, la cámara le hace un primer plano al rival que saca, que tarda dos segundos;
//       una persona tarda lo que quiera, y sacaba viéndose de frente, sin ver el frontis (28 dic 2026);
//  D7 · en la app de las tiendas no hay carta (allí no hay móvil de mando: regla 8); se mira en el código, que es donde se decide.
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5195 (el juego sin compilar) · FOTOS=carpeta (guarda capturas) · SIN_PARTIDO=1 (solo las pantallas)
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const URL = process.env.URL || 'http://127.0.0.1:5190', FOTOS = process.env.FOTOS || '', mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const M = (t) => { mal.push(t); console.log('  MAL', t); };

// D7: la carta solo sale en la web (con el móvil como mando)
{ const s = fs.readFileSync(new globalThis.URL('../src/game/torneo.js', import.meta.url), 'utf8'), l = s.split('\n').find(x => x.includes("a: 'dos'")) || '';
  if (!l) M('D7 el menú (game/torneo.js) no tiene la carta del uno contra uno'); else if (!/PILOTA\s*&&\s*!\(typeof __TIENDA__ !== 'undefined' && __TIENDA__\)/.test(l)) M('D7 la carta del uno contra uno no está apartada de la app de las tiendas (__TIENDA__)'); }

for (const [nom, vw, vh, tactil] of [['ordenador', 1280, 720, false], ['movil', 844, 390, true]]) {
  console.log(`— ${nom} (${vw} × ${vh})`);
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: tactil, isMobile: tactil }); const p = await ctx.newPage();
  p.on('pageerror', e => { const t = String(e.message || e).slice(0, 300); if (!errores.includes(t)) errores.push(t); });
  await p.addInitScript(() => { const L = localStorage; L.setItem('herripilota-lang', 'es'); L.setItem('herripilota-mando-noofrecer', '1'); L.setItem('herripilota-comentarios', 'no'); L.setItem('herripilota-propia', '1');
    L.setItem('herripilota-perfiles', JSON.stringify({ v: 1, activo: 1, lista: [{ id: 1 }, { id: 2 }] }));
    L.setItem('herripilota-perfil-v1', JSON.stringify({ v: 1, name: 'Jon', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low', pelotari10: 'unai', munecas: 'rojo', zapas: 'amarillo' } }));
    L.setItem('herripilota-p2-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low', pelotari10: 'ane', munecas: 'verde', zapas: 'rosa' } })); });
  await p.goto(URL + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
  await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(600);

  // D1
  const carta = await p.evaluate(() => { const c = document.querySelector('[data-a=dos]'); if (!c) return null; const t = c.textContent.replace(/\s+/g, ' ').trim(); c.click(); return t; });
  if (!carta) { M(`D1 ${nom}: el menú de jugar no tiene la carta del uno contra uno`); await ctx.close(); continue; }
  if (!/uno contra uno/i.test(carta)) M(`D1 ${nom}: la carta no dice «Uno contra uno»: ${carta.slice(0, 80)}`);
  try { await p.waitForSelector('.sd [data-sd=mando]', { timeout: 60000 }); } catch (e) { M(`D1 ${nom}: la carta no abre la sala`); await ctx.close(); continue; }
  await p.waitForTimeout(1100); if (FOTOS) await p.screenshot({ path: `${FOTOS}/dos-${nom}-sala-1.png` });

  // (tocar de verdad, en el centro, con el dedo o con el ratón: lo que haría el jugador)
  const toca = async (sel, i = 0) => { const c = await p.evaluate(([sel, i]) => { const e = document.querySelectorAll(sel)[i]; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [sel, i]); if (!c) return false; if (tactil) await p.touchscreen.tap(c[0], c[1]); else await p.mouse.click(c[0], c[1]); return true; };
  // D2 y D3
  const mira = () => p.evaluate(() => { const q = (s) => document.querySelector(s), R = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
    const sala = q('.sd'), txt = (s) => (q(s)?.textContent || '').trim(), medio = q('.sd-medio');
    return { uno: txt('.sd-j.uno .sd-info b'), dos: txt('.sd-j.dos .sd-info b'), fig1: q('.sd-j.uno img')?.getAttribute('src') || '', fig2: q('.sd-j.dos img')?.getAttribute('src') || '', carga1: !!q('.sd-j.uno img')?.naturalWidth, carga2: !!q('.sd-j.dos img')?.naturalWidth,
      cambia: !!q('.sd [data-quien]')?.offsetParent, manda: [...document.querySelectorAll('.sd .lg-btn.go')].filter(x => x.offsetParent).map(x => x.dataset.sd).join(), jugar: !!q('.sd [data-sd=jugar]').offsetParent, vs: !!q('.sd-vs') && R(q('.sd-vs')),
      lado1: R(q('.sd-j.uno'))[0] + R(q('.sd-j.uno'))[2] / 2, lado2: R(q('.sd-j.dos'))[0] + R(q('.sd-j.dos'))[2] / 2,
      botones: [...sala.querySelectorAll('button')].filter(x => x.offsetParent).map(x => ({ t: x.textContent.trim().slice(0, 24) || x.getAttribute('aria-label') || '', r: R(x) })),
      // (lo que hay en el centro de cada botón tiene que ser el botón: si lo tapa otra cosa, un toque de verdad no lo pulsa)
      tapados: [...sala.querySelectorAll('button')].filter(x => x.offsetParent).map(x => { const r = x.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && x.contains(t) ? null : `«${x.textContent.trim().slice(0, 24)}» (encima: ${t ? t.tagName.toLowerCase() + '.' + String(t.className?.baseVal ?? t.className).split(' ')[0] : 'nada'})`; }).filter(Boolean),
      partido2: (() => { const b = q('.sd-j.dos .sd-info b'); return b ? Math.round(b.getBoundingClientRect().height / parseFloat(getComputedStyle(b).fontSize) * 10) / 10 : 0; })(),
      ancho: document.documentElement.scrollWidth - innerWidth, baja: medio ? medio.scrollHeight - medio.clientHeight : 0, fuera: [...sala.querySelectorAll('button, b, em, .sd-est, .sd-nota, img')].filter(x => x.offsetParent).map(x => { const r = R(x); return x.tagName === 'IMG' ? [r[0] + r[2] * 0.19, r[1], r[2] * 0.63, r[3]] : r; }).filter(r => r[0] < -1 || r[0] + r[2] > innerWidth + 1 || r[1] + r[3] > innerHeight + 1).length,
      letra: getComputedStyle(q('.sd-j.uno .sd-info b')).fontFamily.split(',')[0].replace(/["']/g, '').trim(), listaLetra: document.fonts.check(getComputedStyle(q('.sd-j.uno .sd-info b')).font),
      titular: getComputedStyle(q('.sd .pt-cab h1, .sd h1, .sd h2') || q('.sd-j.uno .sd-info b')).fontFamily.split(',')[0].replace(/["']/g, '').trim(), texto: sala.innerText }; });
  const a = await mira();
  if (a.uno.toLowerCase() !== 'jon') M(`D2 ${nom}: el primero no es el perfil que juega (Jon): «${a.uno}»`);
  if (a.dos.toLowerCase() !== 'ane') M(`D2 ${nom}: el segundo, de entrada, no es el otro perfil (Ane): «${a.dos}»`);
  if (!a.cambia) M(`D2 ${nom}: con dos perfiles, falta el botón de cambiar de segundo jugador`);
  if (a.manda !== 'mando') M(`D2 ${nom}: sin el mando del segundo, abajo tiene que haber un solo botón, el de conectar: «${a.manda}»`);
  if (!a.carga1 || !a.carga2) M(`D2 ${nom}: falta la figura de algún jugador (${a.carga1}, ${a.carga2})`);
  if (!/unai|chico/i.test(a.fig1) && !a.fig1) M(`D2 ${nom}: el primero no lleva su figura`);
  if (!/rojo/.test(a.fig2)) M(`D2 ${nom}: la figura del segundo no es la de colorado: ${a.fig2.slice(-50)}`);
  if (/rojo/.test(a.fig1)) M(`D2 ${nom}: la figura del primero no es la de azul: ${a.fig1.slice(-50)}`);
  if (!a.vs) M(`D2 ${nom}: falta el «VS» entre los dos`); else if (!(a.lado1 < a.vs[0] && a.lado2 > a.vs[0] + a.vs[2])) M(`D2 ${nom}: los dos jugadores no están uno a cada lado del «VS»`);
  if (a.ancho > 1) M(`D3 ${nom}: la sala se sale de lado ${a.ancho} px`);
  if (a.baja > 2) M(`D3 ${nom}: la sala no cabe: hay que bajar ${a.baja} px`);
  if (a.fuera) M(`D3 ${nom}: ${a.fuera} cosa(s) de la sala quedan fuera de la pantalla`);
  for (const x of a.botones) if (x.r[2] < 44 || x.r[3] < 44) M(`D3 ${nom}: el botón «${x.t}» mide ${x.r[2]} × ${x.r[3]} (menos de 44)`);
  if (a.tapados.length) M(`D3 ${nom}: botones tapados por otra cosa —un toque no los pulsa—: ${a.tapados.join(' · ')}`);
  if (!/^(PL Titular|MZ Display)$/.test(a.letra) || !a.listaLetra) M(`D3 ${nom}: los nombres no van con la letra de titular del juego: ${a.letra} (cargada: ${a.listaLetra})`);
  if (/aparato/i.test(a.texto)) M(`D3 ${nom}: la sala dice «aparato» (tiene que decir «dispositivo»)`);
  console.log(`  sala: ${a.uno} contra ${a.dos} · letra ${a.letra} · ${a.botones.length} botones`);
  // (cambiar el segundo: el invitado, con otro nombre y otra figura; y volver)
  await toca('.sd [data-quien]'); await p.waitForTimeout(900);
  const inv = await mira(); if (!/invitado/i.test(inv.dos) || inv.fig2 === a.fig2) M(`D2 ${nom}: al elegir «Invitado» no cambian el nombre y la figura del segundo («${inv.dos}»)`);
  if (inv.partido2 > 1.4) M(`D3 ${nom}: el nombre «${inv.dos}» sale partido en dos líneas`); if (inv.ancho > 1 || inv.baja > 2 || inv.fuera) M(`D3 ${nom}: con «${inv.dos}», la sala no cabe (de lado ${inv.ancho}, bajar ${inv.baja}, fuera ${inv.fuera})`);
  // (y «Conectar un móvil», tocado de verdad, abre el panel del código)
  await toca('.sd [data-sd=mando]'); await p.waitForTimeout(900); if (!(await p.evaluate(() => !!document.querySelector('.mnd-ov .mnd-qr')))) M(`D3 ${nom}: tocar «Conectar un móvil» no abre el panel del código`); else { if (FOTOS) await p.screenshot({ path: `${FOTOS}/dos-${nom}-mando.png` }); await toca('.mnd-ov [data-close]'); await p.waitForTimeout(500); }
  await toca('.sd [data-quien]'); await p.waitForTimeout(900);
  const otra = await mira(); if (otra.dos.toLowerCase() !== 'ane' || otra.fig2 !== a.fig2) M(`D2 ${nom}: al volver a «Ane» no vuelven su nombre y su figura`);

  // D4: el segundo mando (simulado) enciende «Jugar»
  await p.evaluate(() => window.__mando2({ t: 'ej', x: 0, y: 0 })); await p.waitForTimeout(1100); if (FOTOS) await p.screenshot({ path: `${FOTOS}/dos-${nom}-sala-2.png` });
  const c = await mira(); if (c.manda !== 'jugar') M(`D4 ${nom}: con el segundo mando conectado, abajo tiene que haber un solo botón, «Jugar»: «${c.manda}»`);
  if (c.ancho > 1 || c.baja > 2 || c.fuera) M(`D3 ${nom}: con todo listo, la sala no cabe (de lado ${c.ancho}, bajar ${c.baja}, fuera ${c.fuera})`);
  if (nom !== 'ordenador' || process.env.SIN_PARTIDO) { await ctx.close(); continue; }

  await toca('.sd [data-sd=jugar]');
  try { await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 }); }
  catch (e) { M('D4 el partido de uno contra uno no empieza'); await ctx.close(); continue; }
  const ini = await p.evaluate(() => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game; rt.active = false; Ma.hud?.closePanel?.(); Ma.paused = false; if (g.phase === 'intro') g.start(); Ma.cere = null; g.target = 99;
    const R = g.players.rival, Y = g.players.you, I = Ma.input, E = window.__E = { golpes: { you: 0, rival: 0 }, c1: 0, c2: 0, error: null, saques: { you: 0, rival: 0 } };
    const ev0 = g.emit.bind(g); g.emit = (e) => { if (e.type === 'hit' && E.golpes[e.who] != null) E.golpes[e.who]++; if (e.type === 'serveRun') E.saques[e.who]++; return ev0(e); };
    const hacia = (P, c) => { const dx = c.x - P.x, dz = c.z - P.z, d = Math.hypot(dx, dz); return d > 0.3 ? [dx / d, -dz / d] : [0, 0]; };
    // (en tiempo real: el partido lleva su reloj. 'quieto': nadie toca el segundo mando; 'palanca': a un lado; 'juega': los dos van a por la pelota y pegan)
    window.__trozo = (ms, modo) => { const t0 = performance.now(), x0 = R.x, z0 = R.z; let n = 0;
      while (performance.now() - t0 < ms) { try {
        if (modo === 'palanca') window.__mando2({ t: 'ej', x: 1, y: 0 }); else if (modo === 'quieto') window.__mando2({ t: 'ej', x: 0, y: 0 });
        // (saca quien ganó el tanto, y jugando así de bien los peloteos no acaban: la prueba le da el primer saque al segundo —como si hubiera ganado el sorteo— y,
        // cuando los dos han pegado tres veces, da el tanto por acabado a favor del primero, que saca el siguiente)
        if (E.dale && g.phase === 'serveWait' && !g.runUp) { E.dale = false; if (g.serverP() !== 'rival') { g.server = 'rival'; g.toServe(); } }
        if (E.corta && g.phase === 'rally' && E.golpes.you >= 3 && E.golpes.rival >= 3) { E.corta = false; g.point('you', 'bote', 'tanto'); }
        const vale = modo === 'juega' || modo === 'mira' || modo === 'cortada';
        if (g.phase === 'rally' && vale) { const t = g.rally.turn, U = Ma.o.rival.rig?.char?.root?.userData?.ge, suya = t === 'rival' && g.rally.hits > (g.serverP() === 'rival' ? 1 : 0);   // (la que le viene del otro, también el saque)
          if (suya) { if (modo === 'mira' && U && !(R.swing > 0) && /baja|pasa/.test(U.fase) && U.k > 0.3) { E.solo ||= {}; E.solo[U.n + ':' + U.fase] = (E.solo[U.n + ':' + U.fase] || 0) + 1; } if (modo === 'mira') E.miro = (E.miro || 0) + 1;
            if (modo === 'cortada') { const T = E.cta ||= { turno: 0, carga: 0, ge: 0, k: 0, tc: 0 }; T.turno++; if (Ma.input2.charge?.kind === 'cut') { T.carga++; if (U) { T.ge++; T.k = Math.max(T.k, U.k); T.n = U.n + ':' + U.fase; } } }
            if (modo === 'cortada' && Ma.input2.charge?.kind === 'cut' && U && U.k > 0.3) { E.arma ||= {}; E.arma[U.n] = (E.arma[U.n] || 0) + 1; } }
          { const c = t === 'rival' ? g.interceptFor('rival', 6, 0.1) : null, m = c ? hacia(R, c) : [0, 0]; window.__mando2({ t: 'ej', x: m[0], y: m[1] });
            if (modo === 'cortada') { const m2 = suya; if (m2 && !E.k2) { window.__mando2({ t: 'bt', i: 2, d: 1 }); E.k2 = 1; } else if (E.k2 && (!m2 || g.hittable('rival'))) { window.__mando2({ t: 'bt', i: 2, d: 0 }); E.k2 = 0; } }
            else if (modo === 'mira') { /* va a por ella y no pulsa */ }
            else if (t === 'rival' && g.hittable('rival') && !E.c2) { window.__mando2({ t: 'bt', i: 0, d: 1 }); E.c2 = 5; } else if (E.c2 && --E.c2 === 0) window.__mando2({ t: 'bt', i: 0, d: 0 }); }
          { const c = t === 'you' ? g.interceptFor('you', 6, 0.1) : null, m = c ? hacia(Y, c) : [0, 0]; I.stick.x = m[0]; I.stick.y = m[1];
            if (t === 'you' && g.hittable('you') && !E.c1) { Ma.chargeStart('hit'); E.c1 = 5; } else if (E.c1 && --E.c1 === 0) Ma.chargeEnd('hit'); } }
        else if (g.phase === 'serveWait' && !g.runUp && g.phaseT > 1.2 && vale) { I.stick.x = I.stick.y = 0;
          if (g.serverP() === 'rival') { if (!E.c2) { window.__mando2({ t: 'bt', i: 0, d: 1 }); E.c2 = 8; } else if (--E.c2 === 0) window.__mando2({ t: 'bt', i: 0, d: 0 }); } else { if (!E.c1) { Ma.chargeStart('hit'); E.c1 = 8; } else if (--E.c1 === 0) Ma.chargeEnd('hit'); } }
        rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); n++;
        if (g.phase === 'serveWait' && g.phaseT > 0.6) { const q = E.cam ||= { you: [0, 0], rival: [0, 0] }, c = Ma.cam, ve = (P) => { const v = c.position.clone().set(P.x, 1, P.z); Ma.court.group.localToWorld(v); v.project(c); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1; }; c.updateMatrixWorld(); const k = q[g.serverP()]; k[0]++; if (!ve(Y) || !ve(R)) k[1]++; } if (Ma.hud?.panelEl) Ma.hud.closePanel?.(); if (Ma.replay) Ma.endReplay(); } catch (e) { E.error = String(e.stack || e).slice(0, 500); break; } }
      return { n, fase: g.phase, mueve: +Math.hypot(R.x - x0, R.z - z0).toFixed(2), dx: +(R.x - x0).toFixed(2), golpes: { ...E.golpes }, saques: { ...E.saques }, solo: E.solo, miro: E.miro || 0, arma: E.arma, cta: E.cta, cam: E.cam, error: E.error }; };
    return { dos: [!!Ma.dos, !!g.dos, !!g.hum('rival'), !!g.hum('you')], nombres: Ma.names, modelos: [Ma.o.you.rig.id, Ma.o.rival.rig.id] }; });
  console.log('  partido:', JSON.stringify(ini));
  if (!ini.dos.every(Boolean)) M(`D4 el partido no es de uno contra uno (partido, juego, segundo humano, primero humano): ${JSON.stringify(ini.dos)}`);
  if (!/ane/i.test(JSON.stringify(ini.nombres))) M(`D4 el segundo no sale con el nombre de su perfil (Ane): ${JSON.stringify(ini.nombres)}`);
  if (!/rojo/.test(String(ini.modelos[1])) || /rojo/.test(String(ini.modelos[0]))) M(`D4 los modelos no son el del primero de azul y el del segundo de colorado: ${JSON.stringify(ini.modelos)}`);
  // (y cada uno sale al partido con la cara que enseñaba la sala)
  { const cara = (t) => /(chico|chica)\d+/.exec(String(t || ''))?.[0] || 'rizos', s1 = cara(a.fig1), s2 = cara(a.fig2), m1 = cara(ini.modelos[0]), m2 = cara(ini.modelos[1]); console.log(`  caras: sala ${s1}/${s2} · partido ${m1}/${m2}`); if (s1 !== m1 || s2 !== m2) M(`D4 algún jugador no sale al partido con la cara que tenía en la sala: sala ${s1} y ${s2}, partido ${m1} y ${m2}`); }
  // D5
  const q1 = await p.evaluate(() => window.__trozo(4000, 'quieto')); if (q1.error) errores.push(q1.error);
  if (q1.mueve > 0.3) M(`D5 sin tocar su mando, el segundo se mueve ${q1.mueve} m en 4 s: lo lleva la máquina`);
  const q2 = await p.evaluate(() => window.__trozo(1500, 'palanca')); if (q2.error) errores.push(q2.error);
  if (!(Math.abs(q2.dx) > 0.5)) M(`D5 con la palanca del segundo mando a un lado, el segundo no se mueve (${q2.dx} m en 1,5 s)`);
  console.log(`  D5 quieto ${q1.mueve} m · con la palanca ${q2.dx} m`);
  // D6
  let fin = null; for (const primero of [true, false, false]) { fin = await p.evaluate((primero) => { if (primero) window.__E.dale = window.__E.corta = true; return window.__trozo(9000, 'juega'); }, primero); if (fin.error) { errores.push(fin.error); break; } if (fin.golpes.you >= 3 && fin.golpes.rival >= 3 && fin.saques.you && fin.saques.rival) break; }
  console.log('  D6', JSON.stringify(fin));
  if (!fin || fin.golpes.you < 3 || fin.golpes.rival < 3) M(`D6 jugando los dos, no pegan los dos (primero ${fin?.golpes.you}, segundo ${fin?.golpes.rival})`);
  if (!fin || !fin.saques.you || !fin.saques.rival) M(`D6 jugando los dos, no sacan los dos (primero ${fin?.saques.you}, segundo ${fin?.saques.rival})`);
  // D9
  { const K = fin?.cam || {}, y = K.you || [0, 0], r = K.rival || [0, 0]; console.log(`  D9 esperando el saque se ve a los dos: saca el primero ${y[0] - y[1]} de ${y[0]} · saca el segundo ${r[0] - r[1]} de ${r[0]}`);
    if (r[0] < 10) M(`D9 el segundo no ha llegado a esperar su saque (${r[0]} imágenes)`); for (const [k, q] of [['primero', y], ['segundo', r]]) if (q[1] > q[0] * 0.1) M(`D9 cuando saca el ${k}, la cámara no enseña a los dos (${q[1]} de ${q[0]} imágenes)`); }
  // D8
  { let m = null; for (let k = 0; k < 3; k++) { m = await p.evaluate(() => { const g = window.__game.pelotaMatch.game; if (g.phase === 'serveWait' && g.server !== 'you') { g.server = 'you'; g.toServe(); } return window.__trozo(9000, 'mira'); }); if (m.error || m.miro > 60) break; } if (m.error) errores.push(m.error);
    let c = null; for (let k = 0; k < 3; k++) { c = await p.evaluate(() => { const g = window.__game.pelotaMatch.game; if (g.phase === 'serveWait' && g.server !== 'you') { g.server = 'you'; g.toServe(); } return window.__trozo(9000, 'cortada'); }); if (c.error || Object.values(c.arma || {}).reduce((a, n) => a + n, 0) > 20) break; } if (c.error) errores.push(c.error);
    console.log(`  D8 sin pulsar (${m.miro} imágenes con la pelota viniéndole): pega solo ${JSON.stringify(m.solo || {})} · manteniendo CORTADA arma ${JSON.stringify(c.arma || {})} ${process.env.VER ? JSON.stringify(c.cta) : ''}`);
    if (m.miro < 30) M(`D8 no le ha llegado la pelota al segundo lo bastante para mirarlo (${m.miro} imágenes)`); if (m.solo) M(`D8 sin que nadie pulse, el segundo da el golpe él solo: ${JSON.stringify(m.solo)}`);
    const A = Object.entries(c.arma || {}), bien = A.filter(([n]) => /^Cortada/.test(n)).reduce((a, [, n]) => a + n, 0), todo = A.reduce((a, [, n]) => a + n, 0);   // (a la pelota alta de la izquierda no hay cortada —va siempre con la derecha—: ahí arma volea o gancho, como el primero)
    if (bien < 20 || bien < todo * 0.4) M(`D8 con CORTADA mantenida, el cuerpo del segundo no arma la cortada: ${JSON.stringify(c.arma || {})}`); }
  if (FOTOS) { await p.evaluate(() => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch; if (!Ma) return; G.scene.updateMatrixWorld(true); rt.renderer.render(G.scene, Ma.cam); }); await p.waitForTimeout(200); await p.screenshot({ path: `${FOTOS}/dos-${nom}-partido.png` }); }
  await ctx.close();
}
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(mal.length || errores.length ? 1 : 0);
