// Prueba de LOS RETOS DEL FRONTÓN —peloteo, diana y dejadas— (28 dic 2026, la auditoría «como si saliera online»): cada uno, del menú al final y de vuelta, en el móvil tumbado:
//  · E1 su ventana, con su dibujo y las tres metas en una fila, entera en el móvil tumbado, en uno bajo, en el ordenador, en un iPad y de pie;
//  · E2 jugando, el consejo no tapa el aro de la diana ni habla de colores que no son («Ve al círculo verde», con el aro rosa);
//  · E3 se acaba, dice cuántas llevas y «Volver a los retos» vuelve a ellos;
//  · E4 y allí su carta dice tu marca una sola vez («2 seguidas») y, sin ninguna, «Aún sin marca» (decía «Sin jugar» a quien acababa de jugarlo).
//  · E5 y «Entreno», que juega esos mismos retos: acaba con «Entreno hecho» y «Seguir» —decía «Reto sin superar» y «Volver a los retos»— y enseña lo que has subido.
// Uso: node tools/prueba-retos.mjs [carpeta de fotos]   URL=http://127.0.0.1:5190 (la web compilada); QUE=diana o QUE=entreno (solo eso). Acaba con «mal []» y «errores []».
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const OUT = process.argv[2] || '/tmp/prueba-retos', BASE = process.env.URL || 'http://127.0.0.1:5190', PAG = BASE + (/:5190/.test(BASE) ? '/herri-pilota/?q=low' : '/?app=pilota&q=low'), t0 = Date.now(); mkdirSync(OUT, { recursive: true });
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); p.on('pageerror', e => errores.push(String(e.message).slice(0, 200)));
await p.addInitScript(() => { for (const m of ['herripilota-', 'herrizherri-']) { localStorage.setItem(m + 'lang', 'es'); localStorage.setItem(m + 'mando-noofrecer', '1'); localStorage.setItem(m + 'comentarios', 'no'); localStorage.setItem(m + 'pelota-repe', '0'); localStorage.setItem(m + 'pelota-duracion', 'rapido'); } });
const foto = (n) => p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 70 }).catch(() => { });
const est = () => p.evaluate(() => { const Ma = window.__game?.pelotaMatch, g = Ma?.game; return { partido: !!g, fase: g?.phase || '', salida: !!Ma?.cere || !!Ma?.hud?.root?.classList.contains('sale'), resumen: !!document.querySelector('[data-pel-cont]') }; });
// (el tiempo del partido, sin esperar al reloj)
const corre = (seg) => p.evaluate((seg) => { const rt = window.__rt, G = rt?.game; if (!rt || !G) return; for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '.pel-toss-go']) { const e = document.querySelector(x); if (e && getComputedStyle(e).opacity !== '0') { e.click(); break; } }
  rt.active = false; try { for (let i = 0; i < seg * 30; i++) rt.step(1 / 30, G, rt.input); } finally { rt.active = true; } }, seg);
const pulsa = (q) => p.evaluate((q) => { const e = [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).pop(); e?.click(); return !!e; }, q);
const espera = async (f, ms, arg) => p.waitForFunction(f, arg, { timeout: ms, polling: 250 }).then(() => true, () => false);
const entra = async () => { await p.goto(PAG, { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForFunction(() => !document.querySelector('#hp-inicio.hp-carga'), null, { timeout: 120000 }); await p.waitForTimeout(1200); await pulsa('.hp-jugar'); await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); };
const carta = (k) => p.evaluate((k) => { const c = document.querySelector(`[data-reto=${k}]`), t = (s) => (c?.querySelector(s)?.innerText || '').trim(); return c ? { fase: t('.cp-fase'), contra: t('.cp-contra') } : null; }, k);
const TAM = [[844, 390], [667, 330], [1280, 720], [1024, 768], [390, 844], [375, 620]];
try {
  await entra();
  for (const k of (process.env.QUE || 'peloteo,diana,dejada').split(',').filter(k => k !== 'entreno')) {
    if (!(await pulsa('.pm-pant [data-a=retos]'))) { M(`${k}: el menú no tiene «Retos»`); break; } await espera(() => !!document.querySelector('[data-pest=retos]'), 20000); await pulsa('[data-pest=retos]'); await p.waitForTimeout(400); await pulsa(`[data-reto=${k}]`);
    if (!(await espera(() => [...document.querySelectorAll('[data-pel-go]')].some(e => e.getClientRects().length), 240000))) { M(`${k}: no sale su ventana`); break; } await p.waitForTimeout(1200);
    // E1
    for (const [w, h] of k === 'diana' || process.env.QUE ? TAM : [TAM[0]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(900); await foto(`${k}-${w}x${h}`);
      const v = await p.evaluate(() => { const c = document.querySelector('.pel-panel .fp'), r = (e) => e?.getBoundingClientRect(), g = r(document.querySelector('[data-pel-go]')), a = r(document.querySelector('.ini-arte svg')), m = [...document.querySelectorAll('.ini-meta')].map(r), lv = [...document.querySelectorAll('[data-pel-lv]')].map(r), W = innerWidth, H = innerHeight, d = (q) => !!q && q.width > 30 && q.left >= -1 && q.right <= W + 1 && q.top >= -1 && q.bottom <= H + 1;
        return { go: d(g), dibujo: d(a) && a.height > 60, metas: m.length === 3 && m.every(d) && m.every(q => Math.abs(q.top - m[0].top) < 2), niveles: lv.length === 5 && lv.every(d), ancho: c.scrollWidth - c.clientWidth, alto: c.scrollHeight - c.clientHeight }; });
      if (!v.go || !v.dibujo || !v.metas || !v.niveles || v.ancho > 1 || v.alto > 2) M(`E1 ${k} ${w}×${h}: ${JSON.stringify(v)}`); }
    await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(500);
    // E2 y E3 (la máquina juega por ti y, a ratos, falla)
    await pulsa('[data-pel-go]'); await p.waitForTimeout(600); await p.evaluate(() => { window.__game.pelotaMatch.game.autoplay = true; }); const dichos = new Set(); let tapa = 0, fin = false;
    for (let i = 0; i < 700 && !fin; i++) { const s = await est(); if (s.resumen) { fin = true; break; } if (!s.partido) break; await corre(i < 60 ? 0.5 : 3);
      if (i < 60) { const v = await p.evaluate(() => { const Ma = window.__game.pelotaMatch, t = document.querySelector('.pel-tip'), on = t?.classList.contains('on') && getComputedStyle(t).visibility !== 'hidden'; if (!on) return null; const r = t.getBoundingClientRect(), D = Ma.diana; let sobre = false; if (D?.visible) { const q = D.getWorldPosition(D.position.clone()).project(Ma.cam), x = (q.x + 1) / 2 * innerWidth, y = (1 - q.y) / 2 * innerHeight; sobre = x > r.left - 14 && x < r.right + 14 && y > r.top - 14 && y < r.bottom + 14; } return { t: t.textContent, sobre }; }); if (v) { dichos.add(v.t); if (v.sobre) tapa++; } }
      else await p.evaluate(() => { const g = window.__game.pelotaMatch?.game; if (g?.rally && Math.random() < 0.3) g.autoplay = !g.autoplay; }); await p.waitForTimeout(30); }
    if (tapa) M(`E2 ${k}: el consejo tapa el aro de la diana (${tapa} veces)`); for (const t of dichos) if (/verde|berde/i.test(t)) M(`E2 ${k}: «${t}», y el aro es rosa`); console.log(k, 'consejos:', [...dichos].join(' | '));
    if (!fin) { M(`E3 ${k}: no se acaba (${JSON.stringify(await est())})`); break; } await p.waitForTimeout(1000); await foto(`${k}-final`); const R = await p.evaluate(() => { const c = document.querySelector('.fp'); return { n: +(c?.querySelector('.fp-reto > b')?.firstChild?.textContent ?? NaN), bt: document.querySelector('[data-pel-cont]')?.innerText.trim() }; });
    if (!(R.n >= 0)) M(`E3 ${k}: el final no dice cuántas: ${JSON.stringify(R)}`); if (!/retos/i.test(R.bt || '')) M(`E3 ${k}: el botón dice «${R.bt}»`); await pulsa('[data-pel-cont]');
    // E4
    if (!(await espera((k) => !!document.querySelector(`[data-reto=${k}]`)?.getClientRects().length, 60000, k))) { M(`E4 ${k}: no vuelve a los retos`); await entra(); continue; } await p.waitForTimeout(700); await foto(`${k}-vuelta`); const c = await carta(k), igual = (a, b) => a.toLowerCase() === b.toLowerCase();
    if (R.n > 0 ? !igual(c.fase, 'Tu mejor marca') || !new RegExp(`^${R.n} \\S`).test(c.contra) || /marca/i.test(c.contra) : !igual(c.fase, 'Aún sin marca')) M(`E4 ${k}: con ${R.n}, su carta dice «${c.fase}» «${c.contra}»`); console.log(k, R.n, JSON.stringify(c));
    await pulsa('.lg-root:not(.out) [data-a=exit]'); await espera(() => !!document.querySelector('.pm-pant [data-a=retos]')?.getClientRects().length, 20000); await p.waitForTimeout(600); }
  // E5
  if (!process.env.QUE || process.env.QUE === 'entreno') { if (!(await pulsa('.pm-pant [data-a=entrenar]'))) M('E5: el menú no tiene «Entreno»'); await espera(() => !!document.querySelector('[data-q=velocidad]'), 20000); await p.waitForTimeout(500); await pulsa('[data-q=velocidad]');
    if (!(await espera(() => [...document.querySelectorAll('[data-pel-go]')].some(e => e.getClientRects().length), 240000))) M('E5: no sale la ventana del entreno'); else { await p.waitForTimeout(800); await pulsa('[data-pel-go]'); await p.evaluate(() => { window.__game.pelotaMatch.game.autoplay = true; });
      let fin = false; for (let i = 0; i < 500 && !fin; i++) { const s = await est(); if (s.resumen) fin = true; else if (!s.partido) break; else { await corre(3); await p.evaluate(() => { const g = window.__game.pelotaMatch?.game; if (g?.rally && Math.random() < 0.3) g.autoplay = !g.autoplay; }); await p.waitForTimeout(30); } }
      await p.waitForTimeout(900); await foto('entreno-final'); const R = await p.evaluate(() => ({ t: document.querySelector('.fp-cartel h2')?.innerText.trim(), bt: document.querySelector('[data-pel-cont]')?.innerText.trim() })); if (!fin || !/^entreno hecho$/i.test(R.t || '') || /retos/i.test(R.bt || '')) M(`E5: el entreno acaba con ${JSON.stringify(R)}`);
      await pulsa('[data-pel-cont]'); if (!(await espera(() => /entrenamiento hecho/i.test([...document.querySelectorAll('.lg-root:not(.out)')].at(-1)?.innerText || ''), 60000))) M('E5: tras el entreno no se ve lo que has subido'); await p.waitForTimeout(500); await foto('entreno-vuelta'); } }
} catch (e) { M('se ha parado: ' + String(e.message || e).slice(0, 200)); await foto('parado'); }
await b.close(); console.log('mal', JSON.stringify(mal), 'errores', JSON.stringify(errores), 'tiempo', Math.round((Date.now() - t0) / 1000), 's'); process.exit(mal.length || errores.length ? 1 : 0);
