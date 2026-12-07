// NI LEVITAR NI ATRAVESAR (7 dic 2026; el autor: «los pies tienen que apoyar firmemente en el suelo… En ningún momento se
// puede ni levitar ni traspasar ninguna de las paredes ni del suelo del frontón»). Un partido de Herri Pilota con los dos
// pelotaris nuevos, en piloto automático, a 30 imágenes por segundo; en cada imagen, para los dos:
//  · el suelo: lo más bajo de la suela de los dos pies respecto al suelo (glbChar.js, _alturaPies), en cm. En el aire de más
//    de 1 cm, o dentro del suelo, es fallo, menos en lo que vuela de verdad (la carrera entre zancadas, la estirada, el salto
//    de celebrar y el de rodillas: PIES_AIRE), que se cuenta aparte;
//  · las paredes: los huesos de manos y dedos, cabeza, codos y pies, más allá de la pared izquierda (x = -5) o del frontis
//    (z = 0), en cm (la cabeza, con su radio).
// Dice cuántas imágenes fallan y las peores, con la fase y el movimiento. Uso: node tools/pelotari-paredes-partido.mjs [segundos]
// (servidor en 5173; URL=… si no)
import { chromium } from 'playwright-core';
const SEG = +(process.argv[2] || 60), URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })).newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0'); localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', seen: { heroBenat: true, dog: true } })); });
await p.goto(`${URL}/?app=pilota`, { timeout: 300000 });
await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(2000);
await p.click('.pm-pant [data-tab=jugar]').catch(() => {}); await p.waitForTimeout(300); await p.click('[data-a=libre]');
for (let i = 0; i < 300; i++) {
  const e = await p.evaluate(() => { const q = (s) => document.querySelector(s), M = window.__game?.pelotaMatch;
    if (M?.game) return 'JUEGO'; if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); else if (q('.pel-panel [data-pel-go]')) q('.pel-panel [data-pel-go]').click(); return ''; });
  if (e === 'JUEGO') break; await p.waitForTimeout(500);
}
await p.waitForTimeout(4000);
await p.evaluate(() => { const m = window.__game.pelotaMatch, g = m.game; if (g.phase === 'intro') g.start(); window.__rt && (window.__rt.active = false); g.autoplay = true; g.target = 99; g.toServe(); });
const N = Math.round(SEG * 30), malas = [], cuenta = { imagenes: 0, aire: 0, dentro: 0, vuela: 0, pared: 0, frontis: 0 }, zan = {};
for (let k = 0; k < N; k++) {
  const r = await p.evaluate(() => { const m = window.__game.pelotaMatch, g = m.game, T = window.__THREE; if (!m.active) return null;
    if (m.hud.panelEl) m.hud.closePanel?.(); if (m.replay) m.endReplay?.();
    (window.__game.pelotaTick || ((d) => m.update(d)))(1 / 30);
    const G = m.court.group, out = [];
    for (const who of ['you', 'rival']) { const ch = m.o[who]?.rig?.char; if (!ch) continue;
      const pie = ch._alturaPies ? ch._alturaPies() : null, vu = ch._vuela ? ch._vuela() : { c: 0, a: 0 };
      // (las paredes: lo que más se mete de cada hueso que puede llegar a ellas, en el frontón)
      let px = 0, pz = 0, hx = '', hz = '';
      ch.root.traverse(o => { if (!o.isBone || !/(Hand|HandMiddle4|HandIndex4|Head|ForeArm|Foot|ToeBase)$/.test(o.name)) return;
        const v = G.worldToLocal(o.getWorldPosition(new T.Vector3())), rr = /Head$/.test(o.name) ? 0.1 : 0.02, dx = -5 - (v.x - rr), dz = -(v.z - rr);
        if (dx > px) { px = dx; hx = o.name.replace(/^mixamorig:?/, ''); } if (dz > pz) { pz = dz; hz = o.name.replace(/^mixamorig:?/, ''); } });
      const ge = ch._ge ? ch._ge.n + ':' + ch._ge.fase : (ch.currentName || '');
      out.push({ who, pie: pie == null ? null : +(pie * 100).toFixed(1), c: +vu.c.toFixed(2), a: +vu.a.toFixed(2), px: +(px * 100).toFixed(1), hx, pz: +(pz * 100).toFixed(1), hz, ge }); }
    return { fase: g.phase, out }; });
  if (!r) break; cuenta.imagenes++;
  for (const x of r.out) {
    // (corriendo, lo más bajo de las últimas doce imágenes —cuatro décimas, una zancada— tiene que pisar; apoyado en otra cosa
    // —estirada, de rodillas, el salto—, solo cuenta lo que se mete; en lo demás, el pie justo en el suelo)
    const H = (zan[x.who] ||= []); H.push(x.pie ?? 0); if (H.length > 24) H.shift();
    const corre = x.c > 0.5, otro = x.a > 0.5, minZ = Math.min(...H);
    const aire = x.pie != null && !otro && (corre ? H.length >= 24 && minZ > 1 : x.pie > 1), dentro = x.pie != null && x.pie < -0.5;
    if (corre || otro) cuenta.vuela++;
    if (corre && aire) x.pie = +minZ.toFixed(1);
    if (aire) cuenta.aire++; if (dentro) cuenta.dentro++; if (x.px > 0.5) cuenta.pared++; if (x.pz > 0.5) cuenta.frontis++;
    if (aire || dentro || x.px > 0.5 || x.pz > 0.5) malas.push({ k, fase: r.fase, ...x });
  }
}
console.log('imágenes', cuenta.imagenes, '·', JSON.stringify(cuenta), errs.length ? 'errores ' + errs.slice(0, 3).join(' | ') : 'sin errores');
console.log('suelo (pie en el aire o dentro, cm), peores:'); for (const x of malas.filter(x => x.pie != null && (x.pie > 1 || x.pie < -0.5)).sort((a, b) => Math.abs(b.pie) - Math.abs(a.pie)).slice(0, 10)) console.log(' ', x.k, (x.k / 30).toFixed(2) + ' s', x.who, x.fase, x.ge, 'pie', x.pie);
console.log('paredes (cm dentro), peores:'); for (const x of malas.filter(x => x.px > 0.5 || x.pz > 0.5).sort((a, b) => Math.max(b.px, b.pz) - Math.max(a.px, a.pz)).slice(0, 10)) console.log(' ', x.k, (x.k / 30).toFixed(2) + ' s', x.who, x.fase, x.ge, 'izquierda', x.px, x.hx, 'frontis', x.pz, x.hz);
await b.close();
