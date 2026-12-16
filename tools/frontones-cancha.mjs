// La imagen de la cancha del juego de los frontones de «Frontones» que no tienen foto libre (el Euskal Jai, que ya no
// existe, el Atarrabia, el Jito Alai…) y de los míticos: se abre el partido libre en ese frontón, en Herri Pilota, se espera
// al peloteo, se quita todo lo que va encima de la imagen y se guarda en src/assets/frontones-juego/fr-<id>.webp (16:10,
// 960×600). El carrusel la enseña con el aviso «La cancha del juego» (torneo.js frontonesMenu).
// (16 dic 2026, noche; el autor, con sus capturas de la página Frontones: «En las imágenes… salen los pelotaris del otro juego,
// deberíamos actualizarlo con los pelotaris actuales». Antes se sacaban de Herriz Herri —?screen=sports— con sus pelotaris de
// estilo explorador y su público de antes; ahora de Herri Pilota —?app=pilota—, con los pelotaris, los jueces y el público de
// ahora. Y por la fila plana de frontones —.frg-c—: el anillo 3D de antes, .c3-port, ya no existe)
// Y las de «Elige tu frontón» (la cancha de cada pueblo, <pueblo>-<sede>.webp: plaza, cubierto o labrit): con «sede:<pueblo>-<sede>»,
// desde el menú de pelota de ese pueblo, su botón «Frontón», esa cancha y «Partido libre».
// Uso: node tools/frontones-cancha.mjs [id… | sede:<pueblo>-<sede>…]   (sin nada, todos los fr-<id>.webp que ya hay; servidor en
// 5177 o URL=…; OUT=carpeta para dejarlas fuera del juego y mirarlas antes)
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { readdirSync } from 'node:fs';
const URL = process.env.URL || 'http://127.0.0.1:5177', OUT = process.env.OUT || 'src/assets/frontones-juego';
const ids = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('src/assets/frontones-juego').filter(f => /^fr-.*\.webp$/.test(f)).map(f => f.slice(3, -5));
console.log('a capturar:', ids.join(', '));
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const id of ids) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const sede = id.startsWith('sede:') ? id.slice(5).match(/^(.+)-(plaza|cubierto|labrit)$/) : null, nombre = sede ? `${sede[1]}-${sede[2]}` : `fr-${id}`;
  await p.addInitScript(([id, pueblo]) => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-fronton-carta', id); localStorage.setItem('herrizherri-mando-noofrecer', '1');
    localStorage.setItem('herrizherri-comentarios', 'no'); localStorage.setItem('herrizherri-pelota-repe', '0'); if (pueblo) localStorage.setItem('herri-pilota-pueblo', pueblo); }, [id, sede?.[1] || '']);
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
      const g = window.__game?.pelotaMatch?.game; if (!g) return false; g.autoplay = true; return g.phase === 'rally' && (g.rally?.hits || 0) >= 3; }, null, { timeout: 600000, polling: 250 });
    // (solo la imagen del juego: fuera el marcador, los botones y los rótulos, y las ayudas del suelo y del frontis, que
    // son para quien juega: se pasan a una capa que la cámara no dibuja)
    await p.evaluate(() => { const c = window.__game.pelotaMatch.court; for (const k of ['landRing', 'spotRing', 'serveZone', 'flash', 'aimMark', 'aimPath', 'aimLand', 'aimWall']) c?.[k]?.traverse?.(o => o.layers.set(31)); });
    await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' }); await p.waitForTimeout(250);
    const png = await p.screenshot();
    await sharp(png).resize(960, 600).webp({ quality: 82 }).toFile(`${OUT}/${nombre}.webp`);
    console.log(id, 'guardada', Math.round((Date.now() - t0) / 1000) + ' s', errs.length ? '· errores: ' + errs.join(' | ') : '');
  } catch (e) { console.log(id, 'FALLO', e.message.split('\n')[0], errs.join(' | ')); }
  await p.close();
}
await b.close();
