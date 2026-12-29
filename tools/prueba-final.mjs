// Prueba del FINAL de los partidos de pelota: que un partido se acabe, que «Volver al menú» vuelva al menú y que después se pueda
// empezar otro. Tres casos, en el móvil tumbado (844×390): un partido libre con su final de verdad (el apretón de manos y el
// resultado), una partida de «El rey de la pista» entera (con sus cambios de rival) y un partido que se deja a medias desde
// la pausa («Salir» › «Sí»).
// (El autor, 20 dic 2026: «Se me ha vuelto a parar». Con la publicación 179, la limpieza del final de TODOS los partidos daba un error
// —«reyIds is not defined», game/fronton.js— y el juego no volvía al menú; las pruebas de entonces —carga-otro, juez-cerca-web y
// prueba-botones— no acababan ningún partido y no lo vieron. Desde ese día se pasa también esta antes de cada publicación.)
// Uso: node tools/prueba-final.mjs [carpeta de fotos]   URL=http://127.0.0.1:5190 (la web compilada, por defecto); SOLO=libre|rey|salir.
//      Acaba con «mal [...]» (lo que no ha ido) y «errores [...]» (de la página): las dos listas tienen que salir vacías.
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const OUT = process.argv[2] || '/tmp/prueba-final', BASE = process.env.URL || 'http://127.0.0.1:5190';
mkdirSync(OUT, { recursive: true });
const CASOS = [{ n: 'libre', a: 'libre', real: true }, { n: 'rey', a: 'rey' }, { n: 'salir', a: 'libre', salir: true }].filter(c => !process.env.SOLO || c.n === process.env.SOLO);
const mal = [], errores = [];
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

for (const C of CASOS) {
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
  const p = await ctx.newPage(); p.on('pageerror', e => errores.push(`${C.n}: ${e.message.slice(0, 200)}`));
  const M = (que) => { mal.push(`${C.n}: ${que}`); console.log('  MAL', C.n, que); };
  const foto = (n) => p.screenshot({ path: `${OUT}/${C.n}-${n}.jpg`, type: 'jpeg', quality: 70 }).catch(() => { });
  await p.addInitScript((real) => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0');
    localStorage.setItem('herrizherri-pelota-duracion', 'rapido');
    // (el final de verdad, como lo ve el que juega: la mano, que las pruebas automáticas se saltan)
    if (real) window.__manos = window.__hl = true; }, !!C.real);
  // ---- ayudas ----
  const est = () => p.evaluate(() => { const G = window.__game, Ma = G?.pelotaMatch, g = Ma?.game, pm = document.querySelector('.pm-pant');
    return { partido: !!Ma, fase: g?.phase || '', sc: g ? `${g.score.you}-${g.score.rival}` : '', salida: !!Ma?.cere || !!Ma?.hud?.root?.classList.contains('sale'), resumen: !!document.querySelector('[data-pel-cont]'),
      menu: !!pm && getComputedStyle(pm).display !== 'none' && pm.getClientRects().length > 0, casillas: document.querySelectorAll('.pm-pista .pm-t, .pm-mos .pm-t').length, cargando: !!G?.pelotaLoading,
      vigia: (window.__errors || []).slice(-4).map(x => String(x).slice(0, 160)) }; });
  // (el partido en tiempo de juego, sin esperar al reloj: el ordenador de pruebas dibuja despacio. Y de paso, lo que haya que tocar para
  // seguir: la chapa, el material, una ventana con su botón)
  const corre = (seg) => p.evaluate((seg) => { const rt = window.__rt, G = rt?.game; if (!rt || !G) return;
    for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '.pel-toss-go']) { const e = document.querySelector(x); if (e && getComputedStyle(e).opacity !== '0') { e.click(); break; } }
    rt.active = false; try { for (let i = 0; i < seg * 30; i++) rt.step(1 / 30, G, rt.input); } finally { rt.active = true; } }, seg);
  // (hasta el menú de pelota y, de ahí, al partido: Jugar › la casilla del modo › al frontón › ¡A jugar!)
  const alPartido = async (donde) => {
    await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400);
    if (!(await p.evaluate((a) => { const e = document.querySelector(`[data-a=${a}]`); if (e) e.click(); return !!e; }, C.a))) { M(`${donde}: no está la casilla «${C.a}» en el menú`); return false; }
    for (let i = 0; i < 400; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s); if (window.__game?.pelotaMatch?.game) return 'J';
      if (q('[data-pel-go]')) q('[data-pel-go]').click(); else if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); return ''; });
      if (e === 'J') break; await p.waitForTimeout(500); }
    if (!(await p.evaluate(() => !!window.__game?.pelotaMatch?.game))) { M(`${donde}: el partido no empieza`); return false; }
    await p.evaluate(() => document.querySelector('[data-pel-go]')?.click());
    for (let i = 0; i < 160; i++) { const s = await est(); if (/^serve|rally/.test(s.fase) && !s.salida) return true; await corre(1); await p.waitForTimeout(60); }
    M(`${donde}: no se llega al saque (${JSON.stringify(await est()).slice(0, 200)})`); return false; };
  const alMenu = async (donde) => {
    for (let i = 0; i < 90; i++) { const s = await est(); if (s.menu && !s.partido && s.casillas >= 6) return true; await p.waitForTimeout(1000); }
    const s = await est(); M(`${donde}: no se vuelve al menú (${JSON.stringify(s).slice(0, 260)})`); await foto('no-vuelve'); return false; };

  try {
    console.log(`— ${C.n}`);
    await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelector('.hp-jugar')?.click()); await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(2000);
    if (!(await alPartido('primer partido'))) { await foto('no-empieza'); await ctx.close(); continue; }
    await foto('0-partido');
    if (C.salir) {   // ---- se deja a medias: la pausa › Salir › Sí ----
      await p.evaluate(() => document.querySelector('.pm-btn')?.click()); await p.waitForTimeout(500);
      await p.evaluate(() => document.querySelector('.pm-salir')?.click()); await p.waitForTimeout(600);
      if (!(await p.evaluate(() => { const e = document.querySelector('[data-pel-yes]'); if (e) e.click(); return !!e; }))) M('salir: no sale la pregunta de «¿Seguro?»');
    } else {   // ---- se juega hasta el final: tu pelotari gana cada tanto en cuanto hay peloteo ----
      await p.evaluate((libre) => { const g = window.__game.pelotaMatch.game; g.autoplay = true; if (libre) g.score.you = Math.max(g.score.you, g.target - 1);
        const up = g.update.bind(g); g.update = (dt, inp) => { const ev = up(dt, inp); if (g.phase === 'rally' && (g.rally?.hits || 0) >= 2) { g.point('you', 'bote'); return g.events; } return ev; }; }, C.a === 'libre');
      let fin = false, ult = '';
      for (let i = 0; i < 420 && !fin; i++) {
        // (el motor es el mismo todo el partido en el rey de la pista; en los demás, también: el arreglo de arriba se queda puesto)
        const s = await est(); const k = `${s.fase} ${s.sc}`; if (k !== ult) { ult = k; console.log('  ', i, k); }
        if (s.resumen) { fin = true; break; }
        if (!s.partido) { M('el partido se ha ido sin enseñar el resumen'); break; }
        await corre(1); await p.waitForTimeout(C.a === 'rey' ? 250 : 60);
      }
      if (!fin) { M(`no se llega al resumen (${JSON.stringify(await est()).slice(0, 220)})`); await foto('no-resumen'); }
      else { await p.waitForTimeout(800); await foto('1-resumen');
        // (LAS PESTAÑAS DEL FINAL —24 dic 2026; el autor: «esa página de los datos del final de partido tiene que estar un poco mejor estructurada»—: en el
        // móvil tumbado cabe entero sin desplazar; cada pestaña se abre, queda marcada y es la única a la vista; y los botones de abajo no se mueven)
        { const pes = await p.evaluate(async () => { const out = [], card = document.querySelector('.pel-card:has(.rsf)'); if (!card) return ['el final del partido no trae pestañas'];
            const bts = card.querySelector('.rsm-bts'), y0 = bts.getBoundingClientRect().top, a = () => new Promise(r => setTimeout(r, 150));
            if (card.scrollHeight > card.clientHeight + 2) out.push(`no cabe sin desplazar: ${card.scrollHeight} px en ${card.clientHeight}`);
            const B = [...card.querySelectorAll('[data-rsf]')]; if (B.length < 3) out.push(`solo ${B.length} pestañas`);
            for (const b of B) { b.click(); await a(); const pan = card.querySelector(`[data-rsf-p="${b.dataset.rsf}"]`), ve = !!pan && getComputedStyle(pan).visibility === 'visible' && pan.getBoundingClientRect().height > 20;
              if (!ve) out.push(`la pestaña «${b.dataset.rsf}» no se ve`); if (b.getAttribute('aria-selected') !== 'true') out.push(`la pestaña «${b.dataset.rsf}» no queda marcada`);
              if ([...card.querySelectorAll('[data-rsf-p]')].filter(x => getComputedStyle(x).visibility === 'visible').length !== 1) out.push(`con «${b.dataset.rsf}», más de una pestaña a la vista`);
              if (Math.abs(bts.getBoundingClientRect().top - y0) > 1) out.push(`al abrir «${b.dataset.rsf}» los botones se mueven`);
              if (card.scrollHeight > card.clientHeight + 2) out.push(`con «${b.dataset.rsf}» no cabe sin desplazar`); }
            B[0]?.click(); await a(); return out; });
          if (pes.length) M('las pestañas del final: ' + pes.slice(0, 4).join(' · ')); }
        // (LA FICHA ENCIMA DEL FINAL —28 dic 2026, la auditoría—: Escape, que es también el «atrás» del móvil, cierra la ficha y nada más; cerraba también el final y te llevaba al menú)
        if (await p.evaluate(() => { const b = document.querySelector('[data-pel-fichas]'); b?.click(); return !!b; })) { await p.waitForTimeout(700); if (!(await p.evaluate(() => !!document.querySelector('.pfx')))) M('las fichas de los pelotaris no se abren desde el final'); else { await p.keyboard.press('Escape'); await p.waitForTimeout(900);
          const q = await p.evaluate(() => ({ ficha: !!document.querySelector('.pfx'), final: !!document.querySelector('.pel-card [data-pel-cont]') })); if (q.ficha || !q.final) M(`con la ficha de un pelotari encima del final, Escape ${q.ficha ? 'no la cierra' : 'cierra también el final'}`); if (!q.final) { await foto('ficha-cierra-final'); throw new Error('sin el final no se puede seguir'); } } }
        // (CADA PARTIDO CUENTA UNA VEZ —29 dic 2026—: al volver de «Las mejores jugadas» se abre otra vez el resultado, y sumaba de nuevo la experiencia, los txanponak y el partido)
        { const cuenta = () => p.evaluate(() => { const k = Object.keys(localStorage).find(x => /^herri(pilota|zherri)-perfil-v1$/.test(x) && /"pelotari"/.test(localStorage.getItem(x))), P = JSON.parse(localStorage.getItem(k) || '{}'); return JSON.stringify([P.coins, P.pelotari?.xp, P.pelotari?.partidos, P.pelotari?.hist?.length]); });
          const antes = await cuenta(), boton = await p.evaluate(() => { const b = document.querySelector('[data-pel-hl]'), Ma = window.__game.pelotaMatch; if (b) b.click(); else { Ma.hud.closePanel(); Ma.endPanel(Ma.finE); } return !!b; });
          await p.waitForFunction(() => !document.querySelector('[data-pel-cont]'), null, { timeout: 4000 }).catch(() => { });   // (el de antes, ya cerrado)
          for (let i = 0; i < 120 && !(await est()).resumen; i++) { await corre(1); await p.waitForTimeout(60); }
          const tras = await cuenta(); console.log(`  una vez: ${antes} → ${tras} (${boton ? 'con las mejores jugadas' : 'abriendo otra vez el resultado'})`);
          if (!(await est()).resumen) { M('de las mejores jugadas no se vuelve al resultado'); await foto('jugadas'); } else if (antes !== tras || !/\d/.test(antes)) M(`al volver al resultado, el partido se apunta otra vez: ${antes} → ${tras}`); }
        // (EL TEXTO, CON AIRE: en los bloques del resumen, ningún texto a menos de 16 px de los lados ni de 12 de arriba o de abajo; en botones, casillas y tarjeta, de 8; ni del aro de foco que el navegador le pone a
        // la tarjeta con el teclado. El autor, 23 dic 2026, con una captura del ordenador: «La información y el texto está muy pegada a la línea que engloba
        // el bloque. Estas cosas son errores que no pueden ocurrir». En el ordenador: 1280×720)
        { const tam = p.viewportSize(); await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForTimeout(1500) /* (al cambiar de tamaño las cifras vuelven a entrar subiendo: se mide cuando ya están quietas) */; await p.evaluate(() => document.querySelector('.pel-card')?.focus?.());
          const pegado = await p.evaluate(() => { const out = [], card = document.querySelector('.pel-card:has(.rsm)'); if (!card) return ['no hay resumen'];
            // (las entradas que aún estén a medias se llevan a su final: se mide el resumen quieto, vaya como vaya de rápida la máquina)
            for (const a of card.getAnimations({ subtree: true })) { try { if (isFinite(a.effect.getComputedTiming().endTime)) a.finish(); } catch { /* sin fin: las luces que giran */ } }
            const cs0 = getComputedStyle(card); if (cs0.outlineStyle !== 'none' && parseFloat(cs0.outlineWidth) > 0 && document.activeElement === card) out.push('la tarjeta lleva aro de foco');
            const cajas = [card, ...card.querySelectorAll('.rsm-b, .rsm-chips button, .pel-go, .rsm-datos > span')];
            for (const caja of cajas) { const R = caja.getBoundingClientRect(); if (R.width < 4) continue; const w = document.createTreeWalker(caja, NodeFilter.SHOW_TEXT); let n, min = 99, cual = '', minV = 99, cualV = '';
              while ((n = w.nextNode())) { if (!n.textContent.trim() || (caja === card && n.parentElement.closest('.rsm-b, button'))) continue; const rg = document.createRange(); rg.selectNodeContents(n);
                for (const r of rg.getClientRects()) { if (r.width < 2) continue; const d = Math.min(r.left - R.left, R.right - r.right); if (d < min) { min = d; cual = n.textContent.trim().slice(0, 22); } }
                // (de arriba abajo, con la caja de su etiqueta: la del texto suelto lleva el aire de la letra y engaña)
                const pe = n.parentElement; if (pe !== caja) { const pr = pe.getBoundingClientRect(), dv = Math.min(pr.top - R.top, R.bottom - pr.bottom); if (pr.height > 2 && dv < minV) { minV = dv; cualV = n.textContent.trim().slice(0, 22); } } }
              // (los bloques grandes, con 16 px a los lados y 12 arriba y abajo; botones y casillas, con 8)
              const bloque = caja.matches('.rsm-b'), H = bloque ? 16 : 8, V = bloque ? 12 : 8;
              if (min < H) out.push(`${String(caja.className).slice(0, 24) || caja.tagName}: «${cual}» a ${Math.round(min)} px del lado`);
              if (caja !== card && minV < V) out.push(`${String(caja.className).slice(0, 24) || caja.tagName}: «${cualV}» a ${Math.round(minV)} px de arriba o de abajo`); }
            return out; });
          if (pegado.length) M('en el resumen, texto pegado al borde: ' + pegado.slice(0, 4).join(' · ')); await foto('1-resumen-pc'); await p.setViewportSize(tam); await p.waitForTimeout(300); }
        await p.evaluate(() => document.querySelector('[data-pel-cont]')?.click()); }
    }
    // ---- de vuelta al menú, y otro partido ----
    if (await alMenu(C.salir ? 'tras salir' : 'tras «Volver al menú»')) {
      await p.waitForTimeout(1500); await foto('2-menu');
      if (await alPartido('segundo partido')) await foto('3-otro');
    }
    const s = await est(); if (s.vigia.length) M(`avisos del juego: ${s.vigia.join(' | ').slice(0, 300)}`);
  } catch (e) { M(`la prueba se ha cortado: ${String(e?.message || e).slice(0, 200)}`); await foto('corte'); }
  await ctx.close();
}
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1));
process.exit(mal.length || errores.length ? 1 : 0);
