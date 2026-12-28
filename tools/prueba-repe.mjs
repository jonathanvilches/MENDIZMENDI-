// LA REPETICIÓN ENSEÑA LO QUE PASÓ (22 dic 2026; el autor: «en las repeticiones no se ven exactamente los movimientos reales y el golpeo real»). Con la web
// compilada servida en el puerto 5190 (o URL=…): un partido llevado por la máquina; jugando, se apunta dónde tiene cada pelotari las manos, los
// antebrazos, los pies y la cabeza en cada imagen que se graba; y al llegar la repetición se pone cada imagen grabada y se mide a cuánto quedan de
// donde estuvieron. Antes —volviendo a animar con lo que se le pedía a cada uno— quedaban hasta a un metro; con la postura grabada hueso a hueso
// (src/pelota/match.js, grabaPose y ponPose), a menos de un milímetro. Tiene que acabar con `mal []` y `errores []`.
// VIEJA=1: como antes, para comprobar que la prueba lo distingue (tiene que fallar).
// Y EL GOLPE ES UN GOLPE (23 dic 2026; el autor: «es como si a veces golpeara contra el suelo o no fuera golpe, sino que se agarrara a la pelota»): en cada
// golpe, avanzando la repetición de 4 en 4 milésimas, la pelota toca la mano que pegó, no se queda pegada a ella —ni media décima del tanto—, no baja al salir
// si de verdad subía, y no va mucho más deprisa de lo que fue (match.js, preparaRepe; IMAN=1, como antes: tiene que fallar).
// Y LA REPETICIÓN, SOLO EN LOS TANTOS MUY BUENOS Y CON CORTINILLA (23 dic 2026; el autor: «Si el tanto es muy bueno hay una repetición con animación de
// entrada y salida»): qué tantos lo son (match.js, tantoMuyBueno: ni el saque que no vuelve ni un fallo a los pocos golpes); al empezar la repetición
// está la cortinilla de entrada; y al saltarla —o al acabar— sale la de salida y se vuelve al partido en unas tres décimas, no de golpe.
// Y EL GOLPE SE VE (28 dic 2026; el autor: «en las repeticiones la pelota no golpea bien la mano»): todo lo de arriba mira la repetición de 4 en 4 milésimas, y la pantalla no: pinta
// una imagen cada 17 y caía donde caía. La pelota estaba en la palma un instante y no se veía casi nunca —de siete golpes, en seis, ni una imagen; pasaba a 1-4 cm—. Ahora la
// repetición pasa entera como en la pantalla (stepReplay, a 60 imágenes por segundo) y, en cada golpe, la pelota se ve en la mano cuatro imágenes seguidas o más —sin que la
// mano se mueva con ella: eso sería agarrarla—, y hasta dos centésimas antes no va arrimada a la palma (el saque iba a 3 cm). SINTOQUE=1, como antes: tiene que fallar.
import { chromium } from 'playwright-core';
const BASE = process.env.URL || 'http://127.0.0.1:5190', VIEJA = process.env.VIEJA === '1', CUANTAS = +(process.env.N || 2), t0 = Date.now();
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
await p.addInitScript(([V, I, S]) => { window.__repe = true; window.__repeVieja = V; if (I) window.__repeImanVieja = 1; if (S) window.__repeSinToque = 1; localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-comentarios', 'no'); localStorage.setItem('herrizherri-pelota-repe', '1');
  localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } })); }, [VIEJA, process.env.IMAN === '1', process.env.SINTOQUE === '1']);
await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 });
await p.evaluate(() => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, T = window.__THREE; rt.active = false; Ma.hud?.closePanel?.(); Ma.paused = false; g.autoplay = true; g.target = 99; if (g.phase === 'intro') g.start(); Ma.cere = null; rt.renderer.render = () => {};
  const HU = /(LeftHand|RightHand|Head|LeftFoot|RightFoot|LeftForeArm|RightForeArm)$/, B = {}, V = new T.Vector3();
  const mide = () => { const r = {}; for (const w of ['you', 'rival']) { const ch = Ma.o[w].rig?.char; if (!ch) continue; B[w] ||= (() => { const L = []; ch.root.traverse(o => { if (o.isBone && HU.test(o.name)) L.push(o); }); return L; })(); Ma.o[w].obj.updateMatrixWorld(true); r[w] = B[w].map(o => { o.getWorldPosition(V); return [V.x, V.y, V.z, o.name.replace(/^mixamorig:?/, '')]; }); } return r; };
  // (lo que se ve en cada imagen que se graba: se apunta en la propia imagen)
  const rec0 = Ma.record.bind(Ma); Ma.record = (dt) => { rec0(dt); const F = Ma.rec, f = F?.[F.length - 1]; if (f && !f._v) f._v = mide(); };
  window.__rp = { mide, res: [] };
  // (qué tantos se repiten: n golpes, si acabó limpio y cómo fue el último golpe)
  const TM = (n, limpio, u) => !!Ma.tantoMuyBueno?.({ winner: 'you' }, limpio, n, u), yo = (o) => ({ who: 'you', ...o });
  window.__rp.regla = Ma.tantoMuyBueno ? [[TM(2, true, null), false, 'un saque que no vuelve'], [TM(3, true, yo({ golpazo: true })), false, 'una dejada a los tres golpes'], [TM(6, false, yo({ pelotazo: true })), false, 'un fallo a los seis golpes'],
    [TM(10, true, null), true, 'un peloteo de diez golpes que acaba en tanto'], [TM(10, false, null), false, 'diez golpes que acaban en fallo'], [TM(16, false, null), true, 'un peloteo de dieciséis golpes'],
    [TM(5, true, yo({ pelotazo: true })), true, 'un pelotazo que decide tras cinco golpes'], [TM(5, true, { who: 'rival', pelotazo: true }), false, 'el pelotazo del que pierde el tanto'], [TM(6, true, yo({ volea: true })), true, 'una volea que decide tras seis golpes'],
    [TM(3, true, yo({ super: true })), true, 'un súper golpe que gana el tanto']].filter(([sale, debe]) => sale !== debe).map(([sale, debe, que]) => `${que}: ${debe ? 'no se repite' : 'se repite'}`) : ['no está tantoMuyBueno']; });
await p.evaluate(() => { window.__enPantalla = (F) => { const Ma = window.__game.pelotaMatch, grp = Ma.court.group, dt = 1 / 60, vistos = []; if (window.__repeVieja) return vistos;
  if (Ma.replay) Ma.endReplay?.(); Ma.startReplay(F); const Q = Ma.replay; if (!Q) return vistos; Q._medido = true; const FF = Q.F, J = []; for (let j = 1; j < FF.length - 1; j++) if (FF[j].g && FF[j].ts > Q.t + 0.12 && FF[j].ts < Q.end - 0.25) J.push({ f: FF[j], h: [] });
  let k = 0; while (Ma.replay === Q && k++ < 2400) { Ma.stepReplay(dt); if (Ma.replay !== Q) break; for (const v of J) { const d = Q.t - v.f.ts; if (d < -0.05 || d > 0.03) continue; const ch = (Ma.o[v.f.g] || Ma.mateObjs?.[v.f.g])?.rig?.char; if (!ch?.pegaAMano) continue; const w = grp.localToWorld(Ma.court.ball.position.clone()); v.h.push([d, ch.pegaAMano(w, Ma.radioBola(1), v.f.gl), Q.t]); } }
  for (const v of J) { let sg = 0, mx = 0, t0 = null; for (const [, m, t] of v.h) { if (m < 0.01 && (t0 === null || t === t0)) { t0 = t; mx = Math.max(mx, ++sg); } else { sg = m < 0.01 ? 1 : 0; t0 = m < 0.01 ? t : null; } } const an = v.h.filter(q => q[0] < -0.02).map(q => q[1]); vistos.push({ gk: v.f.gk, saque: !!v.f.bd, seguidas: mx, juntas: v.h.filter(q => q[1] < 0.01).length, cerca: Math.min(...v.h.map(q => q[1])), antes: an.length ? Math.min(...an) : 1 }); }
  if (Ma.replay) Ma.endReplay?.(); return vistos; }; });
let res = null; const tope = Date.now() + 240000;
while (!res && Date.now() < tope) res = await p.evaluate((CUANTAS) => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, D = window.__rp, dt = 1 / 60;
  for (let i = 0; i < 60; i++) { rt.elapsed += dt; rt.step(dt, G, rt.input);
    if (Ma.replay && !Ma.replay._medido) { const R = Ma.replay; R._medido = true; const F = R.F, t0 = R.t, i0 = R.i, peor = {}; let n = 0, mx = 0, bytes = 0, golpes = 0; const entra = !!document.querySelector('.pel-wipe:not(.sale)');
      for (let j = i0; j < F.length; j++) { const f = F[j]; if (!f._v) continue; if (f.g) golpes++; R.t = f.ts; R.i = j; Ma.posaRep(0); const A = D.mide(); n++;
        for (const w in f._v) { if (!A[w]) continue; const ps = f.P[w]?.[5]; if (ps && j === i0) bytes += ps.q.byteLength + ps.p.byteLength;
          f._v[w].forEach((q, k) => { const a = A[w][k], d = Math.hypot(a[0] - q[0], a[1] - q[1], a[2] - q[2]); if (d > (peor[q[3]] || 0)) peor[q[3]] = d; if (d > mx) mx = d; }); } }
      // (cada golpe, como se ve)
      const toques = [], grp = Ma.court.group; for (let j = i0 + 12; j < F.length - 12; j++) { const f = F[j]; if (!f.g || f.bd || F[j - 12].bd) continue; const L = []; R.t = f.ts - 0.18; R.i = Math.max(0, F.findIndex(q => q.ts > R.t) - 1); Ma.preBola = null; R.golpe = null;
        while (R.t < f.ts + 0.16) { R.t += 0.004; Ma.posaRep(0.004); const w = Ma.palmaDe(f.g, f.gl === 'L'), B = Ma.court.ball.position; L.push([R.t - f.ts, B.x, B.y, B.z, w ? grp.worldToLocal(w.clone()).distanceTo(B) : 9]); }
        const cerca = L.filter(q => Math.abs(q[0]) < 0.03), k0 = L.findIndex(q => q[0] >= 0), sal = L.slice(k0); let v = 0, vr = 0; for (let k = 1; k < L.length; k++) v = Math.max(v, Math.hypot(L[k][1] - L[k - 1][1], L[k][2] - L[k - 1][2], L[k][3] - L[k - 1][3]) / 0.004);
        for (let k = j - 11; k < j + 11; k++) { const a = F[k].b, c = F[k + 1].b; vr = Math.max(vr, Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / F[k].dt); } const real = Math.min(...[1, 2, 3, 4, 5, 6].map(k => F[j + k].b[1] - F[j].b[1]));
        toques.push({ mano: Math.min(...cerca.map(q => q[4])), pegada: L.filter(q => q[4] < 0.14).length * 0.004, baja: sal[0][2] - Math.min(...sal.map(q => q[2])), real: Math.max(0, -real), v, vr }); }
      R.t = t0; R.i = i0; Ma.posaRep(0);
      // (la salida: al saltarla, la cortinilla; la repetición sigue mientras la tapa —unas tres décimas— y entonces se vuelve al partido)
      Ma.saleRep?.(); const sale = !!document.querySelector('.pel-wipe.sale'), sigue = !!Ma.replay; let ps = 0; while (Ma.replay && ps < 60) { rt.elapsed += dt; rt.step(dt, G, rt.input); ps++; }
      // (y otra vez, entera, como pasa por la pantalla)
      const vistos = window.__enPantalla(F);
      D.res.push({ vistos, n, golpes, mx: +(mx * 100).toFixed(2), peor: Object.fromEntries(Object.entries(peor).map(([k, v]) => [k, +(v * 100).toFixed(1)])), bytes, frames: F.length, toques, entra, sale, sigue, ps, acaba: !Ma.replay });
      if (Ma.replay) Ma.endReplay?.(); if (D.res.length >= CUANTAS && (D.res.reduce((q, r) => q + r.toques.length, 0) >= 5 || D.res.length >= 7)) return D.res; } }
  return null; }, CUANTAS);
if (!res) M('no ha llegado ninguna repetición: no vale como prueba');
// (y el saque: sale poco en las repeticiones de verdad —las de los tantos muy buenos—, así que se repite uno a propósito, medio segundo después de pegarle)
if (!VIEJA && res) { let q = null; const t1 = Date.now() + 60000; while (!q && Date.now() < t1) q = await p.evaluate(() => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, dt = 1 / 60; for (let i = 0; i < 90; i++) { if (Ma.replay) { Ma.endReplay?.(); } rt.elapsed += dt; rt.step(dt, G, rt.input);
    if (g.phase === 'rally' && g.rally?.serve && g.rally.hits === 1 && Ma.rec?.length > 60) { const j = Ma.rec.findLastIndex(f => f.g); if (j > 30 && Ma.rec[j].bd && Ma.rec.length - j > 30) { const v = window.__enPantalla(); return v.filter(x => x.saque).length ? v.filter(x => x.saque) : [{ nada: v.length }]; } } } return null; });
  if (!q || q[0].nada != null) M(`no se ha podido repetir un saque: no vale como prueba (${JSON.stringify(q)})`); else res[0].vistos.push(...q); }
for (const r of res || []) { console.log(`repetición: ${r.n} imágenes de ${r.frames}, ${r.golpes} golpes; lo más lejos de donde estuvo, ${r.mx} cm ${JSON.stringify(r.peor)}; la postura, ${r.bytes} bytes por imagen`);
  if (r.n < 60) M(`solo ${r.n} imágenes medidas, no vale como prueba`);
  if (r.mx > 1) M(`la repetición no pone a los pelotaris donde estuvieron: hasta a ${r.mx} cm ${JSON.stringify(r.peor)}`);
  if (!r.bytes) M('la repetición no lleva la postura grabada');
  if (!VIEJA) for (const q of r.toques) { const cm = (x) => Math.round(x * 100); console.log(`  golpe: a ${cm(q.mano)} cm del centro de la palma, pegada ${q.pegada.toFixed(3)} s, baja ${cm(q.baja)} cm al salir (de verdad ${cm(q.real)}), a ${Math.round(q.v)} m/s como mucho (de verdad ${Math.round(q.vr)})`);
    if (q.mano > 0.2) M(`en la repetición la pelota no toca la mano: pasa a ${cm(q.mano)} cm`); if (q.pegada > 0.05) M(`en la repetición la pelota se queda pegada a la mano ${q.pegada.toFixed(2)} s`);
    if (q.baja > q.real + 0.1) M(`en la repetición la pelota sale hacia el suelo: baja ${cm(q.baja)} cm`); if (q.v > q.vr * 1.6 + 12) M(`en la repetición la pelota va a ${Math.round(q.v)} m/s, y fue a ${Math.round(q.vr)}`); }
  if (!VIEJA) { if (!r.vistos?.length) M('no se ha visto ningún golpe de la repetición en la pantalla: no vale como prueba');
    for (const q of r.vistos || []) { const cm = (x) => (x * 100).toFixed(1); console.log(`  en pantalla, ${q.gk || 'golpe'}${q.saque ? ' (saque)' : ''}: la pelota en la mano ${q.seguidas} imágenes seguidas (${q.juntas} en total), lo más cerca ${cm(q.cerca)} cm; dos centésimas antes, a ${cm(q.antes)} cm`);
      if (q.seguidas < 4) M(`en la repetición no se ve la pelota en la mano (${q.gk}${q.saque ? ', saque' : ''}): ${q.seguidas} imágenes seguidas, lo más cerca a ${cm(q.cerca)} cm`); if (q.juntas > 14) M(`en la repetición la mano agarra la pelota (${q.gk}): ${q.juntas} imágenes`);
      if (q.antes < 0.05) M(`en la repetición la pelota va arrimada a la mano antes de pegarle (${q.gk}${q.saque ? ', saque' : ''}): a ${cm(q.antes)} cm`); } }
  if (!VIEJA) { if (!r.entra) M('la repetición empieza sin su cortinilla de entrada'); if (!r.sale) M('al saltar la repetición no sale la cortinilla de salida');
    if (!r.sigue || !r.acaba || r.ps < 10 || r.ps > 30) M(`la repetición no sale con su cortinilla en unas tres décimas: ${r.sigue ? '' : 'se corta de golpe; '}${r.acaba ? '' : 'no acaba; '}${r.ps} imágenes`); } }
{ const regla = await p.evaluate(() => window.__rp?.regla || ['sin medir']).catch(() => ['sin página']); console.log('qué tantos se repiten:', regla.length ? regla.join(' | ') : 'bien, los diez casos'); for (const x of regla) M('tantos muy buenos: ' + x); }
// Y LAS FRANJAS DE LA CORTINILLA, DE GRANDE A PEQUEÑA (24 dic 2026; el autor: «no que todos los rectángulos aparezcan del mismo tamaño, que de grande vayan
// a pequeños, esa animación»): eran simétricas —20, 13, 22, 13, 20— y parecían iguales. Se lee la franja tal como la pinta el navegador, en la ida y en la
// vuelta: cinco colores o más, cada uno más estrecho que el que lleva delante, la mayor por delante según hacia dónde va; y, parada donde tapa, cubre las
// cuatro esquinas de la pantalla (que con tanto cambio no deje ver el corte por una punta).
{ const C = await p.evaluate(() => { const Ma = window.__game?.pelotaMatch; if (!Ma?.cortinilla) return null; const out = [];
    for (const sale of [false, true]) { const a0 = Ma.audio; Ma.audio = null; Ma.cortinilla(sale); Ma.audio = a0; const W = Ma.wipe, el = W.el, i = el.querySelector('i'); clearTimeout(W.tope);
      for (const a of el.getAnimations({ subtree: true })) a.finish();
      const cs = getComputedStyle(i), g = cs.backgroundImage, dentro = g.slice(g.indexOf('(') + 1, g.lastIndexOf(')')), partes = []; let n = 0, t = '';
      for (const ch of dentro) { if (ch === '(') n++; if (ch === ')') n--; if (ch === ',' && !n) { partes.push(t.trim()); t = ''; } else t += ch; } partes.push(t.trim());
      const ang = partes.shift(), P = [];
      for (const x of partes) { const m = x.match(/^(.*?)\s+([\d.]+)%(?:\s+([\d.]+)%)?$/); if (!m) continue; const c = m[1].trim(), op = !(c === 'transparent' || /,\s*0\)$/.test(c)); P.push({ c, op, x: +m[2] }); if (m[3] != null) P.push({ c, op, x: +m[3] }); }
      const F = []; for (let k = 1; k < P.length; k++) if (P[k].c === P[k - 1].c && P[k].op && P[k].x > P[k - 1].x) F.push(+(P[k].x - P[k - 1].x).toFixed(3));
      const fin = Math.max(0, ...P.filter(q => q.op).map(q => q.x));
      // (las esquinas de la pantalla, en la franja: se deshace su inclinación alrededor de su centro)
      const M = new DOMMatrix(cs.transform === 'none' ? '' : cs.transform).inverse(), r0 = el.getBoundingClientRect(), ox = r0.left + i.offsetLeft + i.offsetWidth / 2, oy = r0.top + i.offsetTop + i.offsetHeight / 2, fuera = [];
      for (const [x, y] of [[0, 0], [innerWidth, 0], [0, innerHeight], [innerWidth, innerHeight]]) { const q = M.transformPoint(new DOMPoint(x - ox, y - oy)), fx = (q.x + i.offsetWidth / 2) / i.offsetWidth, fy = (q.y + i.offsetHeight / 2) / i.offsetHeight, pos = (/^270deg/.test(ang) ? 1 - fx : fx) * 100;
        if (!(fy >= 0 && fy <= 1 && pos >= 0 && pos <= fin)) fuera.push(`${x},${y}`); }
      out.push({ sale, ang, F, fuera }); clearTimeout(W.tope); el.remove(); Ma.wipe = null; }
    return out; }).catch(e => ({ error: String(e).slice(0, 160) }));
  if (!Array.isArray(C)) M('la cortinilla no se ha podido medir: ' + (C?.error || 'sin partido'));
  else for (const c of C) { const cual = c.sale ? 'la de vuelta' : 'la de ida'; console.log(`cortinilla, ${cual}: ${c.ang}, franjas ${c.F.join(' · ')}`);
    if (c.ang !== (c.sale ? '90deg' : '270deg')) M(`cortinilla, ${cual}: la franja mayor no va delante (${c.ang})`);
    if (c.F.length < 5) M(`cortinilla, ${cual}: solo ${c.F.length} franjas`);
    for (let k = 1; k < c.F.length; k++) if (!(c.F[k] < c.F[k - 1])) { M(`cortinilla, ${cual}: las franjas no van de grande a pequeña (${c.F.join(', ')})`); break; }
    if (c.fuera.length) M(`cortinilla, ${cual}: tapando, deja ver la pantalla por la esquina ${c.fuera.join(' y ')}`); } }
await b.close(); console.log('mal', JSON.stringify(mal), 'errores', JSON.stringify(errores.slice(0, 6)), `${Math.round((Date.now() - t0) / 1000)} s`); process.exit(mal.length || errores.length ? 1 : 0);
