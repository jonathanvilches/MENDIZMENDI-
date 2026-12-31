// LA FLUIDEZ: NADA QUE PARE LA IMAGEN NI HAGA SALTAR LA CÁMARA (25 dic 2026; el autor: «La jueza cuando tira la ficha parpadea. Mejora rendimiento y fluidez
// en los golpes y movimientos»). Con el perfil del navegador, en un minuto de partido salieron parones de hasta 400 ms —en un ordenador; en un móvil, más de
// un segundo— y cuatro causas, cada una con su regla aquí. No se mide el tiempo, que depende del ordenador, sino el trabajo: cuenta lo mismo en todos.
//  · U1 LA CÁMARA DEL SORTEO NO SALTA: desde que la ficha sale de la mano hasta que se queda quieta en el suelo, la cámara no se mueve más de 12 cm ni gira
//    más de 8° de una imagen a la siguiente, a 60 por segundo (antes cambiaba de plano de golpe: 35-40 cm al soltar la ficha, y la jueza daba un bote en
//    pantalla. chapa.js, camara(). __camFichaCorta: como antes)
//  · U2 EN PRIMER PLANO, LA FIGURA ENTERA: con la ficha ya en el suelo y la cámara encima, a sus pies, quien la ha echado va con su malla entera, no con la
//    simplificada (la
//    malla se decidía con una cámara que no era la del partido, a 9,5 m de ella: en los primeros planos las figuras salían simplificadas o cambiaban de
//    malla a la vista. fronton.js, pelotaTick; lodPersonaje.js. __lodAntes: como antes)
//  · U3 LA GRADA NO PARA EL PARTIDO: cuando un espectador mira si puede salir de su fila, en ninguna imagen se prueban más de 60.000 triángulos con sus
//    rayos (antes, todos los de cada malla que tocaba el rayo: millones, 400 ms de imagen parada dos veces por minuto. util/rayoRapido.js. __rayoLento: como antes)
//  · U4 EL JUEGO NO LE PIDE MEDIDAS A LA PÁGINA EN MITAD DEL PASO: en cuarenta segundos de partido, con sus tantos, dentro del paso del juego no se lee ni una vez el tamaño de la
//    ventana, y las demás medidas —cajas, anchos, estilos calculados— no pasan de una cada diez pasos (cada una obliga al navegador a recolocar la página:
//    el ancho de la ventana se leía en cada imagen, y cada golpe y cada tanto pedían varias. util/ventana.js, hud.js, fitlabel.js. __mideYa: como antes,
//    salvo el ancho de la ventana)
//  · U5 LAS MANOS DENTRO DEL CUERPO, MEDIDAS IGUAL Y CON MENOS TRABAJO (26 dic 2026): la medida con la que los jueces, los botilleros y los pelotaris sacan las
//    manos del cuerpo costaba de 8 a 36 ms cada vez, dos o tres veces por segundo y figura. La de ahora —una rejilla por mano— tiene que dar lo mismo que la
//    de antes en las mismas figuras y posturas —cada parte de cada mano, a menos de una décima de milímetro; «se mete» o «no se mete», igual— y con menos
//    del 70 % de sus comparaciones (game/fronton.js, manosDentro y manosDentroMapa. __manosMapa: la de antes)
//    Y con los mismos números: las dos se llevan menos de media milésima de milímetro (26 dic 2026; antes la nueva redondeaba los puntos de la mano. __manosW32)
//  · U6 NADA SE CALCULA POR PRIMERA VEZ EN MITAD DEL PARTIDO (26 dic 2026): al acabar la carga, cada pelotari tiene ya hecha su piel, medidos su cabeza y los
//    puntos de sus manos; y la grada no prepara ninguna malla en mitad de un rayo (eran 15, 20-30 y hasta 85 ms de imagen parada la primera vez que hacía
//    falta cada cosa. fronton.js, preparaPiel; glbChar.js, char.calienta; crowdAnim.js, preparaRayos. __pielTarde, __rayoTarde: como antes)
//  · U7 CAMBIAR EL MARCADOR NO REPASA LA PÁGINA ENTERA (28 dic 2026): poner el tanteo o un rótulo costaba de 8 a 20 ms, en cada tanto, por cuatro reglas de
//    estilo con «:has(…) > *» (tools/estilos-pesados.mjs). Se compara con lo que cuesta de verdad repasarla entera: tiene que quedarse por debajo de la cuarta parte.
//    __hasPesado: con una de aquellas reglas puesta otra vez
//  · U8 LAS FIGURAS DE LEJOS SE SIMPLIFICAN APARTE (31 dic 2026; el autor: «se me ha vuelto a parar»): la malla ligera de cada pelotari se hacía en el mismo hilo que dibuja, hasta 200 ms de
//    imagen parada con el partido empezando. Ahora la hace un trabajador (actors/lodPersonaje.js): tiene que recibir al menos una figura
// Uso: node tools/prueba-fluido.mjs [carpeta]   URL=http://127.0.0.1:5190 (la web compilada). Unos 3 minutos. Acaba con «mal []» y «errores []».
//      SIN=__camFichaCorta,__lodAntes,__rayoLento,__mideYa,__manosMapa,__pielTarde,__rayoTarde,__hasPesado: con el juego como antes; tiene que salir MAL
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const OUT = process.argv[2] || '/tmp/prueba-fluido', BASE = process.env.URL || 'http://127.0.0.1:5190', SIN = (process.env.SIN || '').split(',').filter(Boolean);
mkdirSync(OUT, { recursive: true });
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
await p.addInitScript((SIN) => { window.__vs = true; { const W = window.Worker; window.__aparte = 0; window.Worker = class extends W { postMessage(m, ...r) { if (Array.isArray(m) && m.length === 4 && ArrayBuffer.isView(m[0]) && ArrayBuffer.isView(m[1])) window.__aparte++; return super.postMessage(m, ...r); } }; } for (const k of SIN) window[k] = 1; for (const m of ['herripilota-', 'herrizherri-']) { localStorage.setItem(m + 'lang', 'es'); localStorage.setItem(m + 'mando-noofrecer', '1'); localStorage.setItem(m + 'pelota-repe', '0'); localStorage.setItem(m + 'comentarios', 'no'); } }, SIN);
const t0 = Date.now(), seg = () => Math.round((Date.now() - t0) / 1000);
await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 });
console.log('partido cargado', seg());
// (U6, lo primero: lo que tiene que estar ya hecho al acabar la carga)
{ const u6 = await p.evaluate(() => { const Ma = window.__game.pelotaMatch, R = []; for (const w of ['you', 'rival']) { const r = Ma.o[w]?.rig?.char?.root, u = r?.userData || {}; R.push({ w, piel: u._piel !== undefined, cabeza: u.cabRT !== undefined }); } return R; });
  console.log('U6: al cargar · ' + u6.map(x => `${x.w}: piel ${x.piel ? 'hecha' : 'sin hacer'}, cabeza ${x.cabeza ? 'medida' : 'sin medir'}`).join(' · '));
  for (const x of u6) { if (!x.piel) M(`U6: al acabar la carga, la piel de ${x.w} está sin hacer: se hará en mitad del partido`); if (!x.cabeza) M(`U6: al acabar la carga, la cabeza de ${x.w} está sin medir: se medirá en mitad del partido`); } }

// ---- 1) la salida, a mano y deprisa, hasta que la ficha está en la mano y la cámara encima; se echa y se mira la cámara imagen a imagen (U1) ----
// (todo en el mismo rato de página: si no se toca, a los 4,2 s de reloj la echa el juez)
const u1 = await p.evaluate(() => { const rt = window.__rt, G = window.__game, T = window.__THREE, Ma = G.pelotaMatch, cam = G.camera; rt.active = false; let ok = false, esp = 0;
  for (let i = 0; i < 3000 && !ok; i++) { rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); const C = Ma.cere, go = document.querySelector('.pel-toss-go'); if (C?.fase === 'chapa' && Ma.chapa?.estado === 'espera' && go && !go.disabled && ++esp > 60) ok = true; if (!C && /^serve|rally/.test(Ma.game.phase)) break; }
  if (!ok) return null;
  const L = []; let tras = 0, antes = cam.position.clone(), dirA = cam.getWorldDirection(new T.Vector3()), estA = Ma.chapa.estado;
  document.querySelector('.pel-toss-go').click();
  for (let i = 0; i < 900; i++) { rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); const ch = Ma.chapa; if (!ch || Ma.cere?.fase !== 'chapa') break; const pos = cam.position.clone(), dir = cam.getWorldDirection(new T.Vector3());
    L.push({ est: estA + '→' + ch.estado, d: pos.distanceTo(antes), g: dir.angleTo(dirA) * 180 / Math.PI }); antes = pos; dirA = dir; estA = ch.estado; if (ch.estado === 'quieta' && ++tras > 30) break; }
  const pd = L.reduce((a, x) => x.d > a.d ? x : a, { d: 0 }), pg = L.reduce((a, x) => x.g > a.g ? x : a, { g: 0 });
  return { n: L.length, estados: [...new Set(L.map(x => x.est.split('→')[1]))].join(','), pd, pg, cambios: L.filter(x => x.est.split('→')[0] !== x.est.split('→')[1]).map(x => `${x.est} ${(x.d * 100).toFixed(1)} cm ${x.g.toFixed(1)}°`).join(' · ') }; });
if (!u1) M('U1/U2: no se ha llegado al sorteo con la ficha en la mano: la prueba no prueba nada');
else {
  console.log(`U1: ${u1.n} imágenes del sorteo (${u1.estados}) · lo que más se mueve la cámara de una a otra: ${(u1.pd.d * 100).toFixed(1)} cm (${u1.pd.est}) · lo que más gira: ${u1.pg.g.toFixed(1)}° (${u1.pg.est})\n    al cambiar de plano: ${u1.cambios}`);
  if (!/aire/.test(u1.estados) || !/suelo|quieta/.test(u1.estados)) M(`U1: la ficha no ha volado y caído (${u1.estados}): la prueba no prueba nada`);
  if (u1.pd.d > 0.12) M(`U1: la cámara del sorteo salta ${(u1.pd.d * 100).toFixed(0)} cm en una sola imagen (${u1.pd.est})`);
  if (u1.pg.g > 8) M(`U1: la cámara del sorteo gira ${u1.pg.g.toFixed(1)}° en una sola imagen (${u1.pg.est})`);
  // (U2: con la ficha en el suelo y la cámara encima de ella, a los pies de quien la ha echado. El juego, casi parado —pasos de una diezmilésima—, y el reloj
  // de verdad corriendo nueve segundos: la malla de cada figura se decide con él, y la simplificada se prepara a ratos)
  for (let i = 0; i < 30; i++) { await p.evaluate(() => { const rt = window.__rt; rt.elapsed += 1e-4; rt.step(1e-4, window.__game, rt.input); }); await p.waitForTimeout(300); }
  const u2 = await p.evaluate(() => { const rt = window.__rt, G = window.__game, T = window.__THREE, Ma = G.pelotaMatch; rt.renderer.render(G.altScene || rt.scene, G.camera); if (!Ma.chapa) return null; const cw = Ma.court.group.localToWorld(new T.Vector3(Ma.chapa.x, 0, Ma.chapa.z)); let mejor = 9, J = null;
    (G.altScene || rt.scene).traverse(o => { if (!o.isSkinnedMesh || !o.skeleton) return; let v = true; for (let q = o; q; q = q.parent) if (!q.visible) { v = false; break; } if (!v) return; const r = o.skeleton.bones.find(b => /RightHand$/.test(b.name)); if (!r) return; const w = new T.Vector3().setFromMatrixPosition(r.matrixWorld), d = Math.hypot(w.x - cw.x, w.z - cw.z); if (d < mejor) { mejor = d; J = o; } });
    if (!J) return null; const e = J.userData._lod, tri = J.geometry.index.count / 3 | 0; return { entera: !e || J.geometry === e.entera, tri, de: e ? e.entera.index.count / 3 | 0 : tri, d: +mejor.toFixed(2), cam: +J.getWorldPosition(new T.Vector3()).distanceTo(G.camera.position).toFixed(2), estado: Ma.chapa.estado, fase: Ma.cere?.fase || '-' }; });
  await p.screenshot({ path: `${OUT}/1-ficha-en-el-suelo.jpg`, type: 'jpeg', quality: 80 });
  if (!u2) M('U2: no se encuentra a quien ha echado la ficha: la prueba no prueba nada');
  else { console.log(`U2: quien ha echado la ficha (sus pies a ${u2.cam} m de la cámara; ficha ${u2.estado}, ${u2.fase}) va con ${u2.tri} triángulos de ${u2.de}`);
    if (u2.cam > 2.5) M(`U2: la cámara ya no está encima (a ${u2.cam} m): la prueba no prueba nada`);
    else if (!u2.entera) M(`U2: en el primer plano del sorteo, quien ha echado la ficha va con la malla simplificada (${u2.tri} triángulos de ${u2.de})`); }
}

// ---- 2) el partido, jugando solos: lo que se le pide a la página dentro del paso (U4) y los rayos de la grada (U3) ----
await p.evaluate(() => { const rt = window.__rt, G = window.__game, T = window.__THREE, Ma = G.pelotaMatch, g = Ma.game; rt.active = false; try { for (let i = 0; i < 1200 && Ma.cere; i++) { const go = document.querySelector('.pel-toss-go'); if (go && !go.disabled) go.click(); rt.elapsed += 1 / 30; rt.step(1 / 30, G, rt.input); } } finally { rt.active = true; }
  Ma.hud?.closePanel?.(); Ma.paused = false; g.autoplay = true; g.target = 99; if (g.phase === 'intro') g.start(); Ma.cere = null;
  // (lo que obliga al navegador a recolocar la página, contado solo dentro del paso del juego)
  const C = window.__med = { ventana: 0, caja: 0, ancho: 0, estilo: 0, punto: 0, dentro: false, tri: 0, quien: {} }, suma = (k) => { if (!C.dentro) return; C[k]++; if (k !== 'ventana') { const l = (new Error().stack || '').split('\n').slice(3, 5).map(x => x.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '').replace(/\?[^:]*/, '')).join(' < '); C.quien[l] = (C.quien[l] || 0) + 1; } };
  for (const k of ['innerWidth', 'innerHeight']) { const d = Object.getOwnPropertyDescriptor(window, k) || Object.getOwnPropertyDescriptor(Window.prototype, k); if (d?.get) Object.defineProperty(window, k, { configurable: true, get() { suma('ventana'); return d.get.call(window); }, set(v) { d.set?.call(window, v); } }); }
  { const f = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function () { suma('caja'); return f.call(this); }; const r = Range.prototype.getClientRects; Range.prototype.getClientRects = function () { suma('caja'); return r.call(this); }; }
  for (const k of ['offsetWidth', 'offsetHeight', 'offsetTop', 'offsetLeft', 'clientWidth', 'clientHeight', 'scrollWidth', 'scrollHeight']) { const P = k.startsWith('offset') ? HTMLElement.prototype : Element.prototype, d = Object.getOwnPropertyDescriptor(P, k); if (d?.get) Object.defineProperty(P, k, { configurable: true, get() { suma('ancho'); return d.get.call(this); } }); }
  { const f = window.getComputedStyle; window.getComputedStyle = function (...a) { suma('estilo'); return f.apply(window, a); }; const e = document.elementFromPoint.bind(document); document.elementFromPoint = (x, y) => { suma('punto'); return e(x, y); }; }
  // (los triángulos que prueba un rayo de three, por malla; los del rayo rápido los cuenta él: window.__rayos)
  { const f = T.Mesh.prototype.raycast; T.Mesh.prototype.raycast = function (rc, out) { const gg = this.geometry; if (C.dentro && gg) C.tri += ((gg.index ? gg.index.count : gg.attributes.position?.count || 0) / 3) | 0; return f.call(this, rc, out); }; }
  window.__paso = (dt) => { if (Ma.hud?.panelEl) Ma.hud.closePanel(); if (Ma.replay) Ma.replay = null; rt.elapsed += dt; C.dentro = true; try { rt.step(dt, G, rt.input); } finally { C.dentro = false; } }; });
// (U4: medio minuto de juego)
const u4 = await p.evaluate(() => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, C = window.__med; rt.active = false; let juego = 0, tantos = 0, f0 = g.phase; const ms = [];
  try { for (let i = 0; i < 300; i++) window.__paso(1 / 60); for (const k of ['ventana', 'caja', 'ancho', 'estilo', 'punto']) C[k] = 0;
    // (los dos juegan solos y sus peloteos son largos: cada diez segundos de peloteo se da el tanto a uno, para que también cuente lo que hace el marcador al acabarlo)
    // (27 dic 2026: y si en esos cuarenta segundos no han caído dos tantos —pasaba una de cada seis veces: 1.400-1.600 pasos de peloteo y uno solo—, sigue jugando
    // hasta que caigan, como mucho treinta segundos más: la medida es la misma, con el final de tanto dentro)
    C.quien = {}; let pide = 0; for (let i = 0; i < 4200 && (i < 2400 || tantos < 2); i++) { if (g.phase === 'rally' && (g.rally?.hits || 0) >= 2 && ++pide >= 600) { pide = 0; g.point(tantos % 2 ? 'rival' : 'you', 'bote'); } const a = performance.now(); window.__paso(1 / 60); ms.push(performance.now() - a); if (g.phase === 'rally') juego++; if (g.phase === 'point' && f0 !== 'point') tantos++; f0 = g.phase; } } finally { rt.active = true; }
  const n = ms.length; ms.sort((x, y) => x - y); return { n, ventana: C.ventana, caja: C.caja, ancho: C.ancho, estilo: C.estilo, punto: C.punto, juego, tantos, med: ms[n >> 1], p99: ms[Math.floor(n * 0.99)], peor: ms[n - 1], quien: Object.entries(C.quien).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => v + ' × ' + k) }; });
{ const otras = u4.caja + u4.ancho + u4.estilo + u4.punto;
  console.log(`U4: ${u4.n} pasos (${u4.juego} de peloteo, ${u4.tantos} tantos) · dentro del paso: tamaño de la ventana ${u4.ventana} veces · cajas ${u4.caja} · anchos ${u4.ancho} · estilos ${u4.estilo} · bajo un punto ${u4.punto}  (lo que tarda un paso aquí, sin dibujar: ${u4.med.toFixed(1)} ms; el 99 % por debajo de ${u4.p99.toFixed(1)}; el peor, ${u4.peor.toFixed(1)})`);
  if (otras) console.log('    quién las pide: ' + u4.quien.join('\n      '));
  if (u4.juego < 400 || u4.tantos < 2) M(`U4: poco juego (${u4.juego} pasos de peloteo, ${u4.tantos} tantos): la prueba no prueba nada`);
  if (u4.ventana > 0) M(`U4: dentro del paso del juego se lee el tamaño de la ventana ${u4.ventana} veces en ${u4.n} pasos (cada vez, el navegador recoloca la página)`);
  if (otras > u4.n / 10) M(`U4: dentro del paso del juego se le piden ${otras} medidas a la página en ${u4.n} pasos (cajas ${u4.caja}, anchos ${u4.ancho}, estilos ${u4.estilo}, bajo un punto ${u4.punto}): más de una cada diez pasos`); }
// (U3: se le pide a la grada, ocho veces, que uno salga de su fila; lo que prueban sus rayos en la imagen que más)
const u3 = await p.evaluate(() => { const rt = window.__rt, G = window.__game, C = window.__med, R = window.__rayos; let grada = null; (G.altScene || rt.scene).traverse(o => { if (!grada && typeof o.tick === 'function' && typeof o.pasea === 'function') grada = o; });
  if (!grada) return null; rt.active = false; let peor = 0, con = 0, total = 0;
  try { for (let v = 0; v < 8; v++) { grada.pasea('va'); for (let i = 0; i < 150; i++) { C.tri = 0; if (R) R.tri = 0; window.__paso(1 / 60); const t = C.tri + (R ? R.tri : 0); if (t > 0) { con++; total += t; } if (t > peor) peor = t; } } } finally { rt.active = true; }
  return { peor, con, total, rapido: !!R }; });
if (!u3) M('U3: no se encuentra la grada: la prueba no prueba nada');
else { console.log(`U3: imágenes en que la grada lanza rayos: ${u3.con} · triángulos probados en la que más: ${u3.peor} (en total ${u3.total})${u3.rapido ? '' : ' · sin el rayo rápido'}`);
  if (!u3.con) M('U3: ningún espectador ha mirado si podía salir (ni un rayo): la prueba no prueba nada');
  if (u3.peor > 60000) M(`U3: la grada prueba ${u3.peor} triángulos con sus rayos en una sola imagen: la imagen se para`); }
{ const t = await p.evaluate(() => window.__rayos ? window.__rayos.tarde : -1);
  if (t < 0) M('U6: no se puede saber si la grada prepara mallas en mitad de un rayo (falta el contador): la prueba no prueba nada'); else { console.log(`U6: mallas preparadas en mitad de un rayo: ${t}`); if (t > 0) M(`U6: la grada ha preparado ${t} mallas en mitad de un rayo, con el partido en marcha: se preparan al cargar`); } }
// (U5: las dos medidas de las manos, con las mismas figuras en las mismas posturas, a lo largo de veinte segundos de partido)
const u5 = await p.evaluate(() => { const rt = window.__rt, G = window.__game; if (!G.pelotaMide?.manos) return null; const figs = []; (G.altScene || rt.scene).traverse(o => { if (o.userData && o.userData._piel) figs.push(o); });
  let n = 0, partes = 0, distintas = 0, siNo = 0, peor = 0, dentro = 0, cA = 0, cB = 0; rt.active = false;
  try { for (let v = 0; v < 40; v++) { for (let i = 0; i < 30; i++) window.__paso(1 / 60);
    for (const o of figs) { let ve = true; for (let q = o; q; q = q.parent) if (!q.visible) { ve = false; break; } if (!ve) continue; const R = G.pelotaMide.manos(o); if (!R || !R.ahora || !R.antes) continue; n++; cA += R.compAhora; cB += R.compAntes; let d0 = false;
      for (const s of ['Left', 'Right']) for (const k of ['palma', 'Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) { const a = R.ahora[s][k], b = R.antes[s][k], d = Math.abs(a - b); partes++; if (d > 1e-4) distintas++; if ((a > 0.002) !== (b > 0.002)) siNo++; if (d > peor) peor = d; if (b > 0.002) d0 = true; } if (d0) dentro++; } } } finally { rt.active = true; }
  return { figs: figs.length, n, partes, distintas, siNo, peor, dentro, cA, cB }; });
if (!u5) M('U5: no se pueden comparar las dos medidas de las manos (falta G.pelotaMide): la prueba no prueba nada');
else { console.log(`U5: ${u5.figs} figuras, ${u5.n} medidas (${u5.dentro} con alguna mano dentro), ${u5.partes} partes de mano · distintas ${u5.distintas} (la mayor diferencia ${(u5.peor * 1000).toFixed(3)} mm) · «se mete» en una y no en la otra: ${u5.siNo} · comparaciones: ahora ${u5.cA}, antes ${u5.cB} (${u5.cB ? Math.round(100 * u5.cA / u5.cB) : '-'} %)`);
  if (u5.n < 40 || u5.dentro < 5) M(`U5: pocas medidas (${u5.n}, ${u5.dentro} con alguna mano dentro): la prueba no prueba nada`);
  if (u5.distintas || u5.siNo) M(`U5: la medida de las manos no da lo mismo que la de antes: ${u5.distintas} partes distintas de ${u5.partes} (hasta ${(u5.peor * 1000).toFixed(2)} mm), ${u5.siNo} en que una dice que se mete y la otra no`);
  // (Y LOS MISMOS NÚMEROS, NO «PARECIDOS» —26 dic 2026—. La regla falló en una puerta de cada cuatro: 1 parte de 2.880, 0,33 mm. La medida nueva guardaba los
  // puntos de la mano redondeados a siete cifras y la de antes no: casi siempre se llevaban dos milésimas de milímetro, y alguna vez, entre dos puntos de piel
  // casi a la misma distancia, cada una elegía uno. Con los mismos números en las dos, la diferencia es cero; se vigila a media milésima de milímetro, que con
  // el redondeo de antes se pasa en cada prueba. SIN=__manosW32: como antes)
  else if (u5.peor > 5e-7) M(`U5: las dos medidas de las manos no hacen las mismas cuentas: se llevan hasta ${(u5.peor * 1e6).toFixed(2)} milésimas de milímetro (tienen que dar lo mismo, a menos de media)`);
  if (u5.cB && u5.cA > u5.cB * 0.7) M(`U5: la medida de las manos hace ${Math.round(100 * u5.cA / u5.cB)} % de las comparaciones de la de antes: tiene que quedarse por debajo del 70 %`); }
// (U7: lo que le cuesta a la página un cambio del marcador)
const u7 = await p.evaluate(() => { const rt = window.__rt, h = window.__game.pelotaMatch?.hud, root = document.querySelector('.pel-root'); if (!h || !root) return null; rt.active = false;
  try { if (window.__hasPesado) { const st = document.createElement('style'); st.textContent = '.pel-root:has(> .pel-toss) > :not(.pel-toss){visibility:hidden}'; document.head.append(st); }
    const coloca = () => { const t = performance.now(); void document.body.offsetWidth; void root.getBoundingClientRect(); return performance.now() - t; }, media = (f) => { const v = []; for (let i = 0; i < 9; i++) { coloca(); f(i); v.push(coloca()); } return v.sort((a, b) => a - b)[4]; };
    const hojas = [...root.querySelectorAll('*')].filter(e => !e.children.length && e.textContent.trim() && e.getClientRects().length), e = hojas[0], txt = e?.textContent; if (!e) return null;
    const texto = media(i => { e.textContent = i % 2 ? '1' : '2'; }); e.textContent = txt; const pieza = media(() => { const d = document.createElement('i'); d.className = 'u7-pieza'; root.append(d); }); root.querySelectorAll('.u7-pieza').forEach(x => x.remove());
    const g = window.__game.pelotaMatch.game, S = g.score, tanteo = media(i => h.setScore(i, i + 1, 'you', false)); h.setScore(S.you, S.rival, g.server, false);
    const entera = media(i => { const st = document.createElement('style'); st.textContent = `*{--u7:${i}}`; document.head.append(st); st.id = 'u7'; if (i) document.querySelectorAll('#u7')[0].remove(); }); document.querySelectorAll('#u7').forEach(x => x.remove());
    return { texto, pieza, tanteo, entera, reglas: [...document.styleSheets].reduce((a, x) => { try { return a + x.cssRules.length; } catch (er) { return a; } }, 0) }; } finally { rt.active = true; } });
if (!u7) M('U7: no se encuentra el marcador del partido: la prueba no prueba nada');
else { console.log(`U7: lo que cuesta recolocar la página · al cambiar un texto del marcador ${u7.texto.toFixed(1)} ms, al poner una pieza ${u7.pieza.toFixed(1)}, al cambiar el tanteo ${u7.tanteo.toFixed(1)} · repasarla entera, ${u7.entera.toFixed(1)} ms (${u7.reglas} reglas)`);
  if (u7.entera < 1) M(`U7: repasar la página entera sale por ${u7.entera.toFixed(2)} ms: la prueba no prueba nada`);
  for (const [q, v] of [['cambiar un texto', u7.texto], ['poner una pieza', u7.pieza], ['cambiar el tanteo', u7.tanteo]]) if (v > u7.entera / 4) M(`U7: ${q} en el marcador hace repasar la página entera (${v.toFixed(1)} ms de ${u7.entera.toFixed(1)}): una regla de estilo con «:has» demasiado abierta (tools/estilos-pesados.mjs)`); }
await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/3-partido.jpg`, type: 'jpeg', quality: 80 });
const aparte = await p.evaluate(() => window.__aparte); console.log(`U8: figuras simplificadas en su propio hilo, ${aparte}`); if (!aparte) M('U8: ninguna figura se ha simplificado aparte: ese trabajo para la imagen');
console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify(errores.slice(0, 8))); console.log('tiempo', seg(), 's');
await b.close(); process.exit(mal.length || errores.length ? 1 : 0);
