// La imagen de la cancha del juego de los frontones de «Frontones» que no tienen foto libre (el Euskal Jai, que ya no
// existe, el Atarrabia, el Jito Alai…) y de los míticos: se abre el partido libre en ese frontón, en Herri Pilota, se espera
// al peloteo, se quita todo lo que va encima de la imagen y se guarda en src/assets/frontones-juego/fr-<id>.webp (16:10,
// 1280×800). El carrusel la enseña con el aviso «La cancha del juego» (torneo.js frontonesMenu).
// (16 dic 2026, noche; el autor, con sus capturas de la página Frontones: «En las imágenes… salen los pelotaris del otro juego,
// deberíamos actualizarlo con los pelotaris actuales». Antes se sacaban de Herriz Herri —?screen=sports— con sus pelotaris de
// estilo explorador y su público de antes; ahora de Herri Pilota —?app=pilota—, con los pelotaris, los jueces y el público de
// ahora. Y por la fila plana de frontones —.frg-c—: el anillo 3D de antes, .c3-port, ya no existe)
// Y las de «Elige tu frontón» (la cancha de cada pueblo, <pueblo>-<sede>.webp: plaza, cubierto o labrit): con «sede:<pueblo>-<sede>»,
// desde el menú de pelota de ese pueblo, su botón «Frontón», esa cancha y «Partido libre».
// (22 dic 2026; el autor, en el ordenador: «que se vea el frontón desde atrás, que se vea qué frontón es… me gusta que esté una escena de un
// partido de pelota, pero quiero que se vea más el frontón, se ve muy poco». Con la cámara del partido, pegada al pelotari, del frontón se veía el
// frontis y poco más. Ahora, con el peloteo en marcha, la imagen se saca desde atrás y en alto, en diagonal —como desde lo alto de la grada del
// fondo—: la pared izquierda entera, el frontis, el techo o el cielo y los dos pelotaris jugando. Y más grande, 1280×800, que en el ordenador se
// ve a ese tamaño. CAM='x,y,z;x,y,z;fov' cambia desde dónde y a dónde se mira, en metros de la cancha; JUEGO=1 la saca con la cámara del partido)
// (28 dic 2026: y el cubierto de los demás pueblos —Etxalar, Ituren, Lumbier…—, que en los campeonatos toca como «el de otro pueblo» y no tenía imagen: su carta salía vacía.
// Desde esos pueblos no se abre el menú: se entra por el de siempre y, al preparar el partido, se pide el cubierto del otro. Con «faltan», todos los que no la tengan)
// Uso: node tools/frontones-cancha.mjs [id… | sede:<pueblo>-<sede>…]   (sin nada, todos los fr-<id>.webp que ya hay; servidor en
// 5177 o URL=…; OUT=carpeta para dejarlas fuera del juego y mirarlas antes)
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { readdirSync, readFileSync } from 'node:fs';
const URL = process.env.URL || 'http://127.0.0.1:5177', OUT = process.env.OUT || 'src/assets/frontones-juego';
// (desde dónde se mira, a dónde y con qué apertura; en los trinquetes y en las plazas sin pared izquierda, más cerca y más centrado)
const CAMS = { izquierda: [[11.8, 7.4, 31.5], [1.8, 3.6, 6], 56], plaza: [[9.5, 6.8, 31], [5, 3.2, 4], 58], trinquete: [[2.6, 5.4, 27], [-0.6, 2.8, 4], 62] };
const CAM = process.env.CAM ? process.env.CAM.split(';').map((q, i) => i < 2 ? q.split(',').map(Number) : +q) : null;
const LEV = [...readFileSync('src/data/levels.js', 'utf8').matchAll(/^\s*\{ id: '([\w-]+)', name: '([^']+)', comarca:/gm)].map(m => ({ id: m[1], name: m[2].split(' /')[0] })), SEDES = readFileSync('src/data/levels.js', 'utf8').match(/SEDES_PELOTA = \[([^\]]+)\]/)[1].match(/[\w-]+/g);
const ids = process.argv[2] === 'faltan' ? LEV.filter(l => !readdirSync('src/assets/frontones-juego').includes(`${l.id}-cubierto.webp`)).map(l => `sede:${l.id}-cubierto`) : process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('src/assets/frontones-juego').filter(f => /^fr-.*\.webp$/.test(f)).map(f => f.slice(3, -5));
console.log('a capturar:', ids.join(', '));
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const id of ids) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const sede = id.startsWith('sede:') ? id.slice(5).match(/^(.+)-(plaza|cubierto|labrit)$/) : null, nombre = sede ? `${sede[1]}-${sede[2]}` : `fr-${id}`, otro = sede && sede[2] === 'cubierto' && !SEDES.includes(sede[1]) ? LEV.find(l => l.id === sede[1]) : null;
  // (las claves de las dos apps: Herri Pilota guarda lo suyo con su propio nombre)
  await p.addInitScript(([id, pueblo]) => { for (const m of ['herrizherri-', 'herripilota-']) { for (const [k, v] of [['lang', 'es'], ['fronton-carta', id], ['mando-noofrecer', '1'], ['comentarios', 'no'], ['pelota-repe', '0']]) localStorage.setItem(m + k, v); }
    if (pueblo) localStorage.setItem('herri-pilota-pueblo', pueblo); }, [id, otro ? '' : sede?.[1] || '']);
  const t0 = Date.now();
  try {
    await p.goto(URL + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1200);
    await p.evaluate(() => document.querySelector('.hp-jugar').click());
    await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(500);
    if (sede) {   // (el botón «Frontón» del menú, la cancha de ese pueblo y «Partido libre»)
      await p.waitForFunction(() => document.querySelector('.pm-pant .tq-sede'), null, { timeout: 60000 }); await p.evaluate(() => document.querySelector('.pm-pant .tq-sede').click());
      await p.waitForFunction((k) => document.querySelector(`.frg-pant .frg-c[data-k="${k}"]`), sede[2], { timeout: 60000 }); await p.waitForTimeout(400);
      // (la carta ya elegida, al tocarla, confirma y cierra la pantalla: solo se toca si no lo está, y «Elegir» si sigue abierta)
      await p.evaluate((k) => { const c = document.querySelector(`.frg-pant .frg-c[data-k="${k}"]`); if (!c.classList.contains('sel')) c.click(); }, sede[2]); await p.waitForTimeout(300);
      await p.evaluate(() => [...document.querySelectorAll('.frg-pant')].pop()?.querySelector('[data-a="ok"]')?.click()); await p.waitForTimeout(1200);
      if (otro) await p.evaluate((o) => { const G = window.__game, v = G.venueListo.bind(G); G.venueListo = () => v('fuera', o); }, otro);
      await p.evaluate(() => document.querySelector('[data-a="libre"]').click());
    } else {
      await p.evaluate(() => document.querySelector('[data-a="frontones"]').click());
      await p.waitForFunction((id) => document.querySelector(`.frg-pant .frg-c.sel[data-f="${id}"]`), id, { timeout: 60000 }); await p.waitForTimeout(500);
      await p.evaluate(() => document.querySelector('.frg-pant [data-a="ok"]').click());
    }
    // (lo que salga antes del partido —elegir pelotari, el panel—, con su botón; y en cuanto se juega, los dos solos)
    // (siempre el mismo momento: en pleno peloteo, con la cámara general y los dos pelotaris en la cancha)
    await p.waitForFunction(() => { const q = (s) => document.querySelector(s);
      for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '.pel-toss-go']) if (q(s)) { q(s).click(); break; }
      return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 600000, polling: 250 });
    // (con la gente ya sentada y la pantalla de «Preparando» quitada: si no, salía la grada vacía o la foto entera de morado)
    await p.evaluate(async () => { const g = window.__grada; if (g?.listo) await Promise.race([g.listo, new Promise(r => setTimeout(r, 60000))]); });
    await p.waitForFunction(() => !window.__grada?.userData?.espera && !document.querySelector('.sport-bg.prep') && window.__game.pelotaMatch.T, null, { timeout: 90000, polling: 250 });
    // (hasta el peloteo, sin dibujar: dibujando cada fotograma, en un ordenador sin gráficos se iban minutos por frontón)
    const listo = await p.evaluate(() => { const rt = window.__rt, G = window.__game, M = G.pelotaMatch, g = M.game; rt.active = false; try { const paso = () => { rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); };
      for (let i = 0; i < 3000 && M.cere; i++) { const go = document.querySelector('.pel-toss-go'); if (go && !go.disabled) go.click(); paso(); }
      M.hud?.closePanel?.(); M.paused = false; g.autoplay = true; if (g.phase === 'intro') g.start(); M.cere = null; let i = 0; for (; i < 9000 && !(g.phase === 'rally' && (g.rally?.hits || 0) >= 3); i++) paso(); return g.phase === 'rally'; } finally { rt.active = true; } });
    if (!listo) throw new Error('no ha llegado al peloteo');
    // (solo la imagen del juego: fuera el marcador, los botones y los rótulos, y las ayudas del suelo y del frontis, que
    // son para quien juega: se pasan a una capa que la cámara no dibuja)
    await p.evaluate(() => { const c = window.__game.pelotaMatch.court; for (const k of ['landRing', 'spotRing', 'serveZone', 'flash', 'aimMark', 'aimPath', 'aimLand', 'aimWall']) c?.[k]?.traverse?.(o => o.layers.set(31)); });
    await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
    // (la cámara de la foto: se pone al pintar cada imagen, con el partido en marcha; el rebote, a través si queda delante)
    if (!process.env.JUEGO) { const tipo = await p.evaluate(([CAMS, CAM]) => { const m = window.__game.pelotaMatch, C = m.court, T = m.T, R = window.__renderer, grp = C.group;
      const tipo = CAMS[C.tipo] ? C.tipo : 'izquierda', [P, L, fov] = CAM || CAMS[tipo];
      const r0 = R.render.bind(R), a = new T.Vector3(), b = new T.Vector3();
      R.render = (sc, cam) => { if (cam === m.cam) { cam.position.copy(grp.localToWorld(a.set(P[0], P[1], P[2]))); cam.up.set(0, 1, 0); cam.lookAt(grp.localToWorld(b.set(L[0], L[1], L[2]))); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(true); } return r0(sc, cam); };
      const s0 = C.reboteSeeThrough?.bind(C); if (s0) C.reboteSeeThrough = (on, dt) => s0(P[2] > 34, dt);
      return tipo; }, [CAMS, CAM]); console.log(id, 'cámara de', tipo); }
    await p.setViewportSize({ width: 1600, height: 1000 }); await p.waitForTimeout(process.env.JUEGO ? 400 : 2500);
    if (await p.evaluate(() => !!document.querySelector('.sport-bg.prep') || (window.__grada && !window.__grada.visible))) throw new Error('la grada, vacía, o la pantalla de carga delante');
    const png = await p.screenshot();
    await sharp(png).resize(1280, 800).webp({ quality: 84 }).toFile(`${OUT}/${nombre}.webp`);
    console.log(id, 'guardada', Math.round((Date.now() - t0) / 1000) + ' s', errs.length ? '· errores: ' + errs.join(' | ') : '');
  } catch (e) { console.log(id, 'FALLO', e.message.split('\n')[0], errs.join(' | ')); }
  await p.close();
}
await b.close();
