// LA GENTE, SEGÚN LA GRADA DE CADA FRONTÓN (29 dic 2026), en partidos de verdad de Herri Pilota:
//  · G1 en el trinquete, la galería va bajo el tejadillo y de pie no se cabe: allí nadie se levanta ni se va andando; se anima sentado. (El que se levantaba a celebrar
//    lo atravesaba con la cabeza y con el puño.)
//  · G2 donde no hay asientos ni bancadas, la gente está DE PIE Y ANIMANDO, también entre tanto y tanto (el autor, 28 dic 2026: «En los frontones en los que no haya asientos
//    o bancadas, el público estará de pie animando»).
// node tools/prueba-gradas.mjs [id…]   (URL=…, por defecto la web compilada en el 5190; lekunberri, elizondo-trinquete e igantzi)   → «mal []» y «errores []»
import { chromium } from 'playwright-core';
const U = process.env.URL || 'http://127.0.0.1:5190', ids = process.argv.slice(2).length ? process.argv.slice(2) : ['lekunberri', 'elizondo-trinquete', 'igantzi'], mal = [], errores = [];
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const id of ids) { const t0 = Date.now(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => errores.push(`${id}: ${e.message.slice(0, 200)}`));
  try {
    await p.addInitScript((id) => { for (const m of ['herrizherri-', 'herripilota-']) for (const [k, v] of [['lang', 'es'], ['fronton-carta', id], ['mando-noofrecer', '1'], ['comentarios', 'no'], ['pelota-repe', '0']]) localStorage.setItem(m + k, v); window.__introDron = window.__entrada = window.__vs = window.__manos = true; }, id);
    await p.goto(U + '/?app=pilota&q=low', { timeout: 90000 }); await p.waitForSelector('.hp-jugar', { timeout: 90000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.hp-jugar').click());
    await p.waitForSelector('.pm-pant', { timeout: 90000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('[data-a="frontones"]').click()); await p.waitForFunction((id) => document.querySelector(`.frg-pant .frg-c.sel[data-f="${id}"]`), id, { timeout: 60000 }); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('.frg-pant [data-a="ok"]').click());
    await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '.pel-toss-go']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.court && !!window.__grada?.celebra; }, null, { timeout: 200000, polling: 300 });
    const r = await p.evaluate(async () => { const rt = window.__rt, G = window.__game, M = G.pelotaMatch, C = M.court, Gr = window.__grada; await Promise.race([Gr.listo, new Promise(r => setTimeout(r, 60000))]);
      // (y sentados: en el móvil, el público no sale hasta que sus texturas están en la tarjeta, y eso va con el reloj de la página. Con la máquina cargada, la cuenta de abajo —que no lo deja correr— empezaba antes)
      for (let i = 0; i < 600 && Gr.userData.espera; i++) await new Promise(r => setTimeout(r, 100)); if (Gr.userData.espera) throw new Error('el público no llega a salir');
      rt.active = false; const pasa = (n) => { for (let i = 0; i < n; i++) { rt.elapsed += 1 / 30; rt.step(1 / 30, G, rt.input); } };
      for (let i = 0; i < 1500 && M.cere; i++) { const go = document.querySelector('.pel-toss-go'); if (go && !go.disabled) go.click(); pasa(1); } M.cere = null; M.hud?.closePanel?.();
      const o = { tipo: C.tipo, dePie: !!C.dePie, sentada: !!C.seated, n: 0, pie: 0, sent: 0, techo: 0, justos: 0, entre: 0 };
      // (los de la galería: a la izquierda y a ras de cancha, bajo el tejadillo)
      const q = new M.T.Vector3(), alli = (s) => { C.group.worldToLocal(q.set(s[0], s[1], s[2])); return q.x < -5 && q.y < 1; }, gal = (l) => C.tipo === 'trinquete' ? l.filter(alli).length : 0, sitios = Gr.diag().spots; o.justos = gal(sitios);
      // (entre tantos, sin que nadie marque: quién anima por su cuenta)
      for (let k = 0; k < 16; k++) { pasa(15); o.entre = Math.max(o.entre, Gr.celebra().pie); }
      // (y celebrando a lo grande, seis veces, lo que más levanta a la gente; y uno que se quiera ir)
      for (let k = 0; k < 6; k++) { Gr.pasea('rato'); pasa(6); o.techo = Math.max(o.techo, gal(Gr.paseos().map(x => x.sitio))); Gr.cheer(true, k % 2 ? 'azul' : 'rojo', 6, true); pasa(30); const c = Gr.celebra(); o.n = c.n; o.pie = Math.max(o.pie, c.pie); o.sent = Math.max(o.sent, c.sent); o.techo = Math.max(o.techo, gal(c.enPie.map(i => sitios[i]))); pasa(200); }
      return o; });
    console.log(id, JSON.stringify(r), Math.round((Date.now() - t0) / 1000) + ' s');
    if (!r.n) mal.push(`${id}: no se ha podido contar la grada`);
    else if (r.tipo === 'trinquete') { if (!(r.justos > 0)) mal.push(`G1 ${id}: no se encuentra a nadie en la galería`); else if (r.techo) mal.push(`G1 ${id}: bajo el tejadillo, donde no se cabe, se ponen en pie ${r.techo} de ${r.justos}`); if (r.sent < r.n * 0.3) mal.push(`G1 ${id}: solo aplauden sentados ${r.sent} de ${r.n}`); }
    else if (!r.sentada) { if (!r.dePie) mal.push(`G2 ${id}: no hay asientos y la gente no está de pie animando`); else if (!r.entre) mal.push(`G2 ${id}: entre tanto y tanto no anima nadie`); if (r.pie < r.n * 0.3) mal.push(`G2 ${id}: en el tanto del partido solo celebran ${r.pie} de ${r.n}`); }
  } catch (e) { mal.push(`${id}: ${String(e.message || e).split('\n')[0].slice(0, 200)}`); }
  await p.close(); }
await b.close(); console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); process.exit(mal.length || errores.length ? 1 : 0);
