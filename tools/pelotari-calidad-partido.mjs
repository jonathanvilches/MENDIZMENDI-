// LA CALIDAD DEL MOVIMIENTO EN UN PARTIDO DE VERDAD (7 dic 2026; el autor: «Perfecciona los movimientos al máximo. Hasta que no
// puedas más»). Un partido de Herri Pilota con los dos pelotaris nuevos, en piloto automático, a 30 imágenes por segundo; en cada
// imagen, para los dos, lo que delata un movimiento que no es de persona:
//  · tirones: en cada hueso grande, cuánto cambia de una imagen a otra su velocidad de giro (grados por imagen², la segunda
//    diferencia del giro). Más de 40 se nota; más de 80, salta a la vista;
//  · saltos del cuerpo: lo que cambia de golpe la velocidad de la cadera arriba y abajo (cm por imagen²): un cuerpo con peso no
//    sube ni baja a trompicones;
//  · pie que resbala: con el pie apoyado y plano —punta y tobillo abajo—, lo que se mueve por el suelo de una imagen a la
//    siguiente (cm), en el frontón: un pie apoyado no patina;
//  · suelo y paredes: la suela más baja fuera del suelo (glbChar.js, _alturaPies) y la mano, la cabeza o el pie más allá de la
//    pared izquierda o del frontis, como tools/pelotari-paredes-partido.mjs.
// Dice el resumen de cada cosa y los peores momentos, con el pelotari, la fase y el movimiento.
// Uso: node tools/pelotari-calidad-partido.mjs [segundos] [carpeta para un json con todo]   (servidor en 5173; URL=… si no)
//      SEED=7 (mismo peloteo en cada prueba) · SIN=__sinCabeza,__sinAparta… (apaga ajustes) · ESTIRADA=1 (se tira en cuanto puede)
import { chromium } from 'playwright-core';
import { writeFileSync } from 'fs';
const SEG = +(process.argv[2] || 40), OUT = process.argv[3] || null, URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })).newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message));
if (process.env.SINPISAR) await p.addInitScript(() => { globalThis.__sinPisar = true; });
// (SIN=__sinAparta,__sinSueloManos…: apaga esos ajustes del juego, para buscar de dónde sale un tirón)
// (SEED=n: el azar del partido, siempre el mismo —el mismo peloteo—, para comparar un cambio con otro)
if (process.env.SEED) await p.addInitScript((n) => { let a = n >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, +process.env.SEED);
if (process.env.SIN) await p.addInitScript((l) => { for (const k of l.split(',')) globalThis[k] = true; }, process.env.SIN);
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
const N = Math.round(SEG * 30), filas = [];
for (let k = 0; k < N; k++) {
  const r = await p.evaluate((EST) => { const m = window.__game.pelotaMatch, g = m.game, T = window.__THREE; if (!m.active) return null;
    // (ESTIRADA=1: en cuanto le toca a tu pelotari en el peloteo, se tira, para medir la estirada, que en 40 s no siempre sale)
    if (EST && !window.__tirado && g.phase === 'rally' && g.rally?.turn === g.side('you') && !g.players.you.est) { window.__tirado = true; g.tirate('you', { ux: 0.8, uz: 0.6, k: 0.6 }); }
    if (m.hud.panelEl) m.hud.closePanel?.(); if (m.replay) m.endReplay?.();
    (window.__game.pelotaTick || ((d) => m.update(d)))(1 / 30);
    const G = m.court.group, out = [], S = (window.__cal ||= {});
    const RE = /(Hips|Spine|Spine1|Spine2|Neck|Head|(Left|Right)(Shoulder|Arm|ForeArm|Hand|UpLeg|Leg|Foot))$/;
    const rot = (a, c) => { const d = a.clone().invert().multiply(c); if (d.w < 0) d.set(-d.x, -d.y, -d.z, -d.w); const s = Math.sqrt(Math.max(0, 1 - d.w * d.w)), ang = 2 * Math.acos(Math.min(1, d.w)) * 180 / Math.PI; return s < 1e-6 ? [0, 0, 0] : [d.x / s * ang, d.y / s * ang, d.z / s * ang]; };
    for (const who of ['you', 'rival']) { const ch = m.o[who]?.rig?.char; if (!ch) continue;
      const E = (S[who] ||= { q: null, w: null, hy: [], pies: {} });
      const B = (E.B ||= (() => { const l = []; ch.root.traverse(o => { if (o.isBone && RE.test(o.name)) l.push(o); }); return l; })());
      // (tirones)
      const q = B.map(o => o.quaternion.clone()); let peor = 0, hueso = '';
      if (E.q) { const w = q.map((x, i) => rot(E.q[i], x)); if (E.w) w.forEach((v, i) => { const u = E.w[i], j = Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]); if (j > peor) { peor = j; hueso = B[i].name.replace(/^mixamorig:?/, ''); } }); E.w = w; }
      E.q = q;
      // (saltos de la cadera, en el frontón)
      const H = B.find(o => /Hips$/.test(o.name)), hy = G.worldToLocal(H.getWorldPosition(new T.Vector3())).y; E.hy.push(hy); if (E.hy.length > 3) E.hy.shift();
      const salto = E.hy.length === 3 ? Math.abs(E.hy[2] - 2 * E.hy[1] + E.hy[0]) * 100 : 0;
      // (pie que resbala: punta a menos de 5 cm y tobillo a menos de 14, en el frontón, de una imagen a la siguiente)
      let resbala = 0, pieR = '';
      for (const s of ['Left', 'Right']) { const t = B.find(o => o.name.endsWith(s + 'Foot')); const toe = (E['toe' + s] ||= (() => { let r = null; ch.root.traverse(o => { if (!r && o.isBone && o.name.endsWith(s + 'ToeBase')) r = o; }); return r; })()); if (!t || !toe) continue;
        const pt = G.worldToLocal(toe.getWorldPosition(new T.Vector3())), pa = G.worldToLocal(t.getWorldPosition(new T.Vector3())), plano = pt.y < 0.05 && pa.y < 0.14, P = E.pies[s];
        if (P && plano && P.plano) { const d = Math.hypot(pt.x - P.x, pt.z - P.z) * 100; if (d > resbala) { resbala = d; pieR = s[0]; } }
        E.pies[s] = { x: pt.x, z: pt.z, plano }; }
      // (suelo y paredes)
      const pie = ch._alturaPies ? ch._alturaPies() : null, vu = ch._vuela ? ch._vuela() : { c: 0, a: 0 };
      let pared = 0; ch.root.traverse(o => { if (!o.isBone || !/(Hand|HandMiddle4|Head|ForeArm|Foot|ToeBase)$/.test(o.name)) return; const v = G.worldToLocal(o.getWorldPosition(new T.Vector3())), rr = /Head$/.test(o.name) ? 0.1 : 0.02; pared = Math.max(pared, -5 - (v.x - rr), -(v.z - rr)); });
      const ge = ch._ge ? ch._ge.n + ':' + ch._ge.fase : (ch.currentName || '');
      out.push({ who, j: +peor.toFixed(1), hueso, salto: +salto.toFixed(2), resbala: +resbala.toFixed(1), pieR, pie: pie == null ? null : +(pie * 100).toFixed(1), c: +vu.c.toFixed(2), a: +vu.a.toFixed(2), pared: +(pared * 100).toFixed(1), crudo: ch._pisaInfo ? +(ch._pisaInfo.alto * 100).toFixed(1) : null, meta: ch._pisaInfo?.meta != null ? +(ch._pisaInfo.meta * 100).toFixed(1) : null, ik: ch._pisaInfo?.ik ? ch._pisaInfo.ik.map(x => +(x * 100).toFixed(1)) : null, ge, v: +(m.game.players?.[who]?.speed || 0).toFixed(1) }); }
    return { fase: g.phase, out }; }, !!process.env.ESTIRADA);
  if (!r) break;
  for (const x of r.out) filas.push({ k, fase: r.fase, ...x });
}
const cuenta = (f) => filas.filter(f).length, top = (key, n = 8) => filas.slice().sort((a, b) => b[key] - a[key]).slice(0, n);
const vuela = (x) => x.c > 0.5 || x.a > 0.5;
console.log('imágenes', Math.round(filas.length / 2), errs.length ? 'errores ' + errs.slice(0, 3).join(' | ') : 'sin errores');
console.log('tirones: media', (filas.reduce((s, x) => s + x.j, 0) / Math.max(1, filas.length)).toFixed(2), '· más de 40:', cuenta(x => x.j > 40), '· más de 80:', cuenta(x => x.j > 80));
console.log('saltos del cuerpo: más de 1 cm/img²:', cuenta(x => x.salto > 1), '· más de 2:', cuenta(x => x.salto > 2), '· peor', Math.max(...filas.map(x => x.salto)).toFixed(2));
console.log('pie que resbala apoyado: más de 2 cm:', cuenta(x => x.resbala > 2), '· más de 4:', cuenta(x => x.resbala > 4), '· peor', Math.max(...filas.map(x => x.resbala)).toFixed(1));
console.log('suelo: dentro', cuenta(x => x.pie != null && x.pie < -0.5), '· en el aire (sin contar carrera ni estirada)', cuenta(x => x.pie != null && x.pie > 1 && !vuela(x)), '· paredes', cuenta(x => x.pared > 0.5));
const linea = (x, extra) => `  ${String(x.k).padStart(5)} ${(x.k / 30).toFixed(2)} s ${x.who.padEnd(5)} ${x.fase.padEnd(10)} ${String(x.ge).padEnd(18)} v ${x.v} ${extra}`;
console.log('peores tirones:'); for (const x of top('j')) console.log(linea(x, `${x.j} ${x.hueso}`));
console.log('peores saltos del cuerpo:'); for (const x of top('salto')) console.log(linea(x, `${x.salto} cm/img²`));
console.log('peores resbalones:'); for (const x of top('resbala')) console.log(linea(x, `${x.resbala} cm ${x.pieR}`));
if (OUT) writeFileSync(OUT, JSON.stringify(filas));
await b.close();
