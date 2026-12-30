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
// repetición pasa entera como en la pantalla (stepReplay, a 60 imágenes por segundo) y, en cada golpe, una imagen cae justo con la pelota en la palma; en el que decide, que va a
// cámara lenta, tres o más la tienen a cinco centímetros; y hasta dos centésimas antes no va arrimada a la palma (el saque iba a 3 cm).
// Y VA SEGUIDA, SIN TIRONES (30 dic 2026; el autor: «la animación de repetición… se entrecorta», «Las repeticiones siguen yendo a tirones»): se paraba del todo en cada golpe y el
// zoom iba detrás de la pelota. Cada uno de los cinco planos, pasado a 60, 120 y 144 imágenes por segundo y a trompicones: nunca se para, no cambia de velocidad de una imagen a otra,
// hay una sola cámara lenta, ni la cámara ni el zoom dan un tirón, y los dos pelotaris están en la imagen (en el de detrás del hombro, no: es lo que ve uno de ellos).
import { chromium } from 'playwright-core';
const BASE = process.env.URL || 'http://127.0.0.1:5190', VIEJA = process.env.VIEJA === '1', CUANTAS = +(process.env.N || 2), t0 = Date.now();
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
await p.addInitScript(([V, I]) => { window.__repe = true; window.__repeVieja = V; if (I) window.__repeImanVieja = 1; localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-comentarios', 'no'); localStorage.setItem('herrizherri-pelota-repe', '1');
  localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } })); }, [VIEJA, process.env.IMAN === '1']);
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
  if (Ma.replay) Ma.endReplay?.(); Ma.startReplay(F); const Q = Ma.replay; if (!Q) return vistos; Q._medido = true; const FF = Q.F, J = [];
  // (t: cuándo se tocan en la repetición —Q.golpes, match.js preparaRepe—; con una pelota muy lenta, una imagen antes de la que lleva apuntado el golpe)
  for (let j = 1, i = 0; j < FF.length - 1; j++) if (FF[j].g && FF[j].gc) { const t = FF[Q.golpes?.[i++] ?? j].ts; if (t > Q.t + 0.12 && t < Q.end - 0.25) J.push({ f: FF[j], t, h: [] }); }
  let k = 0; while (Ma.replay === Q && k++ < 2400) { Ma.stepReplay(dt); if (Ma.replay !== Q) break; for (const v of J) { const d = Q.t - v.t; if (d < -0.05 || d > 0.03) continue; const ch = (Ma.o[v.f.g] || Ma.mateObjs?.[v.f.g])?.rig?.char; if (!ch?.pegaAMano) continue; const w = grp.localToWorld(Ma.court.ball.position.clone()); v.h.push([d, ch.pegaAMano(w, Ma.radioBola(1), v.f.gl), Q.t]); } }
  for (const v of J) { let sg = 0, mx = 0, t0 = null; for (const [, m, t] of v.h) { if (m < 0.01 && (t0 === null || t === t0)) { t0 = t; mx = Math.max(mx, ++sg); } else { sg = m < 0.01 ? 1 : 0; t0 = m < 0.01 ? t : null; } } const an = v.h.filter(q => q[0] < -0.02).map(q => q[1]); vistos.push({ gk: v.f.gk, saque: !!v.f.bd, decide: Math.abs(v.t - Q.td) < 1e-6, alLado: v.h.filter(q => q[1] < 0.05).length, seguidas: mx, juntas: v.h.filter(q => q[1] < 0.01).length, cerca: Math.min(...v.h.map(q => q[1])), antes: an.length ? Math.min(...an) : 1 }); }
  if (Ma.replay) Ma.endReplay?.(); return vistos; };
  // (la repetición de F entera, en el plano k: a hz imágenes por segundo —0, a trompicones—. La velocidad, contra el reloj; lo que gira y se abre la cámara; y quién está en la imagen)
  window.__fluida = (F, k, hz) => { const Ma = window.__game.pelotaMatch, T = window.__THREE, D = new T.Vector3(), V = new T.Vector3(); if (Ma.replay) Ma.endReplay?.(); Ma.destapa?.(); Ma.repN = 4 + k; Ma.startReplay(F); const Q = Ma.replay; if (!Q) return null; Q._medido = true;
    const L = []; let n = 0, sem = 7; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647; Q.quieta = 0;
    while (Ma.replay === Q && Q.sale == null && n++ < 4000) { const dt = hz ? 1 / hz : (0.6 + azar()) / 60, a = Q.t; Ma.stepReplay(dt); if (Ma.replay !== Q || Q.sale != null) break; const c = Ma.cam; c.updateMatrixWorld(true); c.getWorldDirection(D);
      const en = ['you', 'rival'].map(w => { V.copy(Ma.o[w].obj.position); V.y += 0.9; V.project(c); return Math.abs(V.x) < 1 && Math.abs(V.y) < 1 && V.z < 1; }); L.push([dt, (Q.t - a) / dt, D.x, D.y, D.z, c.fov, en[0], en[1]]); }
    const s = L.reduce((q, r) => q + r[0], 0), salto = (A) => { let m = 0; for (let i = 1; i < A.length; i++) m = Math.max(m, Math.abs(A[i] - A[i - 1])); return m; }, W = [], Z = []; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; W.push(Math.acos(Math.max(-1, Math.min(1, a[2] * b[2] + a[3] * b[3] + a[4] * b[4]))) * 57.3 / b[0]); Z.push((b[5] - a[5]) / b[0]); }
    // (a trompicones cada imagen dura lo suyo, y la que cae justo en el golpe se adelanta o se retrasa unas milésimas: la velocidad, de cuatro en cuatro imágenes)
    const g = hz ? 1 : 4, v = L.slice(0, L.length - g + 1).map((_, i) => { let a = 0, b = 0; for (let j = i; j < i + g; j++) { a += L[j][1] * L[j][0]; b += L[j][0]; } return a / b; });
    let vai = 0, ref = v[0], dir = 0; for (const x of v) { if (dir >= 0 && x < ref - 0.2) { vai++; dir = -1; ref = x; } else if (dir <= 0 && x > ref + 0.2) { vai++; dir = 1; ref = x; } else if (dir > 0) ref = Math.max(ref, x); else if (dir < 0) ref = Math.min(ref, x); }
    if (Ma.replay) Ma.endReplay?.(); Ma.destapa?.(); return { s, n: L.length, w: !!Q.w, min: Math.min(...v), salto: salto(v), vai, giro: salto(W), rapido: Math.max(...W), zoom: salto(Z), en: [6, 7].map(i => L.filter(r => r[i]).length / L.length) }; }; });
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
      // (antes se espera a que se quite la de entrada, la que lleva la palabra: con ella aún tapando, un toque vuelve al partido sin más; eso se mira abajo)
      let tapada = 0; while (Ma.wipe && !Ma.wipe.sale && Ma.replay === R && tapada++ < 180) { rt.elapsed += dt; rt.step(dt, G, rt.input); }
      Ma.saleRep?.(); const sale = !!document.querySelector('.pel-wipe.sale'), sigue = !!Ma.replay; let ps = 0; while (Ma.replay && ps < 60) { rt.elapsed += dt; rt.step(dt, G, rt.input); ps++; }
      // (y otra vez, entera, como pasa por la pantalla)
      const vistos = window.__enPantalla(F);
      // (y seguida: los cinco planos, en la primera que tenga dos golpes o más)
      const fluida = []; if (golpes >= 2 && !D.fluida && !window.__repeVieja) { D.fluida = true; for (let k = 0; k < 5; k++) for (const hz of k ? [60, 0] : [60, 120, 144, 0]) fluida.push({ k, hz, ...window.__fluida(F, k, hz) }); }
      // (y tocada con la palabra puesta: de vuelta al partido en el momento, y la cortinilla se va sola)
      if (Ma.replay) Ma.endReplay?.(); Ma.destapa?.(); Ma.cortinilla?.(false); Ma.startReplay(F); const habia = !!Ma.replay && !!Ma.wipe && !Ma.wipe.sale; Ma.saleRep?.(); const pronto = habia && !Ma.replay && !Ma.wipe;
      D.res.push({ pronto, habia, tapada, vistos, fluida, n, golpes, mx: +(mx * 100).toFixed(2), peor: Object.fromEntries(Object.entries(peor).map(([k, v]) => [k, +(v * 100).toFixed(1)])), bytes, frames: F.length, toques, entra, sale, sigue, ps, acaba: !Ma.replay });
      if (Ma.replay) Ma.endReplay?.(); if (D.res.length >= CUANTAS && (D.res.reduce((q, r) => q + r.toques.length, 0) >= 5 || D.res.length >= 7) && (D.fluida || window.__repeVieja || D.res.length >= 12)) return D.res; } }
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
      if (q.cerca > 0.02) M(`en la repetición no se ve la pelota en la mano (${q.gk}${q.saque ? ', saque' : ''}): lo más cerca, a ${cm(q.cerca)} cm`); if (q.juntas > 14) M(`en la repetición la mano agarra la pelota (${q.gk}): ${q.juntas} imágenes`);
      if (q.decide && q.alLado < 3) M(`en la repetición, el golpe que decide (${q.gk}) no se ve: la pelota está en la mano en ${q.alLado} imágenes`);
      if (q.antes < 0.05) M(`en la repetición la pelota va arrimada a la mano antes de pegarle (${q.gk}${q.saque ? ', saque' : ''}): a ${cm(q.antes)} cm`); } }
  for (const f of r.fluida || []) { const cual = `${['a ras de suelo, desde el frontis', 'desde la grada', 'desde detrás del rebote', 'desde lo alto del frontis', 'desde detrás del hombro'][f.k]}, ${f.hz ? 'a ' + f.hz : 'a trompicones'}`; if (f.s == null) { M(`la repetición no empieza (${cual})`); continue; }
    console.log(`  seguida, ${cual}: ${f.s.toFixed(1)} s, la velocidad cambia ${f.salto.toFixed(2)} como mucho de una imagen a otra y ${f.vai} veces en total, baja a ${f.min.toFixed(2)}; la cámara gira a ${f.rapido.toFixed(0)}°/s (salto ${f.giro.toFixed(1)}), el zoom salta ${f.zoom.toFixed(1)}; azul y colorado, en la imagen el ${f.en.map(x => Math.round(x * 100)).join(' y el ')} %`);
    if (f.min < 0.01) M(`la repetición se para (${cual})`); if (f.salto > (f.hz ? 0.1 : 0.15)) M(`la repetición va a tirones (${cual}): la velocidad salta ${f.salto.toFixed(2)} de una imagen a otra`); if (f.vai > 2) M(`la repetición frena y arranca ${f.vai} veces (${cual})`);
    if (Math.max(f.giro, f.zoom) > (f.hz ? 6 : 18)) M(`la cámara de la repetición da tirones (${cual}): el giro salta ${f.giro.toFixed(1)}°/s y el zoom ${f.zoom.toFixed(1)}°/s`); if (!f.w && Math.min(...f.en) < 0.5) M(`en la repetición no se ve a los dos pelotaris (${cual}): ${f.en.map(x => Math.round(x * 100)).join(' y ')} %`); }
  if (!VIEJA) { if (r.tapada >= 180) M('la cortinilla de entrada no se quita: tapa la repetición más de 3 s'); if (!r.pronto) M(`al tocar con la palabra puesta no se vuelve al partido en el momento (${r.habia ? 'sigue tapado o en la repetición' : 'no había cortinilla: no vale como prueba'})`); if (!r.entra) M('la repetición empieza sin su cortinilla de entrada'); if (!r.sale) M('al saltar la repetición no sale la cortinilla de salida');
    if (!r.sigue || !r.acaba || r.ps < 10 || r.ps > 30) M(`la repetición no sale con su cortinilla en unas tres décimas: ${r.sigue ? '' : 'se corta de golpe; '}${r.acaba ? '' : 'no acaba; '}${r.ps} imágenes`); } }
if (!VIEJA && res && !res.some(r => r.fluida?.length)) M('no ha salido ninguna repetición de dos golpes: no se ha mirado si va seguida');
{ const regla = await p.evaluate(() => window.__rp?.regla || ['sin medir']).catch(() => ['sin página']); console.log('qué tantos se repiten:', regla.length ? regla.join(' | ') : 'bien, los diez casos'); for (const x of regla) M('tantos muy buenos: ' + x); }
// Y LAS FRANJAS DE LA CORTINILLA, DE GRANDE A PEQUEÑA (24 dic 2026; el autor: «no que todos los rectángulos aparezcan del mismo tamaño, que de grande vayan
// a pequeños, esa animación»), y con mucho más movimiento (29 dic: «debe tener mucho más motion graphics»): cada franja es una pieza que entra detrás de la
// anterior. Se miden puestas, en la ida y en la vuelta y en tres pantallas: cinco o más, cada una más estrecha que la de delante; que para cuando el juego
// cambia de plano (CORT.tapa) tapen las cuatro esquinas, sin una rendija entre ellas; y que en la ida se lea la palabra, entera dentro de la pantalla.
{ for (const [w, h] of [[844, 390], [390, 844], [1280, 720]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
    const C = await p.evaluate(() => { const Ma = window.__game?.pelotaMatch; if (!Ma?.cortinilla) return null; const out = [];
    for (const sale of [false, true]) { const a0 = Ma.audio; Ma.audio = null; Ma.cortinilla(sale); Ma.audio = a0; const W = Ma.wipe, el = W.el; clearTimeout(W.tope);
      // (cómo está a los 0,36 s, cuando se cambia de plano)
      const A = el.getAnimations({ subtree: true }); for (const a of A) { a.pause(); a.currentTime = 360; }
      const L = [...el.querySelectorAll('.pw-f i')], q = (e) => { const f = e.parentElement, cf = getComputedStyle(f), M = new DOMMatrix(cf.transform), m = new DOMMatrix(getComputedStyle(e).transform), r0 = el.getBoundingClientRect(), z = r0.width / el.offsetWidth, ox = f.offsetLeft + f.offsetWidth / 2, oy = f.offsetTop + f.offsetHeight / 2;
        const x0 = e.offsetLeft + m.e - f.offsetWidth / 2, x1 = x0 + e.offsetWidth, corte = (y) => { const Y = y / z - oy; return [x0, x1].map(x => (M.transformPoint(new DOMPoint(x, Y)).x + ox) * z).sort((a, b) => a - b); }; return corte; };
      const K = L.map(q), huecos = []; for (const y of [0, innerHeight / 2, innerHeight]) { const S = K.map(c => c(y)).sort((a, b) => a[0] - b[0]); let x = 0; for (const [a, b] of S) { if (a > x + 1) break; x = Math.max(x, b); } if (x < innerWidth - 1) huecos.push(`${Math.round(x)},${Math.round(y)}`); }
      const d = sale ? -1 : 1, F = K.map(c => c(innerHeight / 2)), borde = F.map(f => d > 0 ? f[0] : f[1]), an = F.map((f, k) => Math.round(k ? Math.abs(borde[k] - borde[k - 1]) : f[1] - f[0])), delante = d > 0 ? Math.max(...F.map(f => f[1])) === F[0][1] : Math.min(...F.map(f => f[0])) === F[0][0];
      for (const a of A) a.currentTime = 900; const t = el.querySelector('.pw-t'), r = t?.getBoundingClientRect();
      out.push({ sale, an, huecos, delante, palabra: t ? t.textContent : '', dentro: !t || (r.left >= 0 && r.right <= innerWidth && r.width > innerWidth * 0.3) }); el.remove(); Ma.wipe = null; }
    return out; }).catch(e => ({ error: String(e).slice(0, 160) }));
  if (!Array.isArray(C)) M('la cortinilla no se ha podido medir: ' + (C?.error || 'sin partido'));
  else for (const c of C) { const cual = `${c.sale ? 'la de vuelta' : 'la de ida'}, ${w}×${h}`; console.log(`cortinilla, ${cual}: franjas ${c.an.join(' · ')} ${c.palabra}`);
    if (!c.delante) M(`cortinilla, ${cual}: la franja mayor no va delante`);
    if (c.an.length < 5) M(`cortinilla, ${cual}: solo ${c.an.length} franjas`);
    for (let k = 1; k < 5; k++) if (!(c.an[k] < c.an[k - 1])) { M(`cortinilla, ${cual}: las franjas no van de grande a pequeña (${c.an.join(', ')})`); break; }
    if (c.huecos.length) M(`cortinilla, ${cual}: al cambiar de plano aún deja ver la pantalla en ${c.huecos.join(' y ')}`);
    if (!c.sale && (!/repetici|errepikapen/i.test(c.palabra) || !c.dentro)) M(`cortinilla, ${cual}: la palabra no se lee entera («${c.palabra}»)`); } } }
await b.close(); console.log('mal', JSON.stringify(mal), 'errores', JSON.stringify(errores.slice(0, 6)), `${Math.round((Date.now() - t0) / 1000)} s`); process.exit(mal.length || errores.length ? 1 : 0);
