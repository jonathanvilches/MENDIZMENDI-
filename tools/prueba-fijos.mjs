// LOS ERRORES QUE YA SE ARREGLARON Y NO PUEDEN VOLVER, EN PANTALLA (el autor, 20 dic 2026: «hay errores que se repiten. Por favor, ancla los
// errores para que no vuelvan a pasar. Soluciónalos y márcalos como fijos»). Un partido entero en el móvil tumbado (844×390) —un rato de
// juego, un descanso y el final de verdad: los brazos en alto, el apretón de manos y el resultado— y, en cada fotograma tal como se dibuja, se comprueba:
//  · F1 SOMBRAS: ninguna sombra a la vista con su figura escondida o fuera de la escena, ninguna a más de 30 cm de los pies de su figura, y
//    al volver al menú, ninguna en la escena (publicación 181; las capturas del autor con manchas junto a los botilleros)
//  · F2 TACOS Y PELOTA: ningún gesto de entre tantos —apretarse los tacos, secarse, soplarse la mano, soltar el brazo— mientras lleva, bota,
//    espera o pasa la pelota (el autor: «que nunca se mezclen los movimientos de tocarse los tacos con el botar la pelota»)
//  · F3 PASOS DE LADO: de cara al frontis y yendo de lado, nunca el andar o el correr de frente —piernas hacia delante y cuerpo de lado, el
//    «cangrejo»— por encima de 1,2 m/s más de unas décimas seguidas (el autor: «hay algún movimiento raro» en los pasos laterales)
//  · F4 SIN BAILES Y EL FINAL EN LA MANO (el autor, 22 dic 2026: «no quiero los bailes», «cuando se den la mano termina»): nadie baila nunca y, dada la mano,
//    el resultado, en menos de 4 s y sin repeticiones de por medio. Antes, además: EL QUE GANA NO DESAPARECE, su cadera nunca a más de 1 m de su sitio (la cadera del baile en centímetros lo mandaba a 20 m)
//  · F5 LA MANO, DE FRENTE: con la mano tendida —el brazo a más de la mitad—, los dos de cara el uno al otro, a menos de 20° (el brazo cruzaba
//    el pecho del que aún se giraba)
//  · F6 EL FRONTIS, SIEMPRE A LA VISTA: con la pelota al fondo y tu pelotari a por ella, en el móvil y en el ordenador, se ve el frontis hasta
//    7 m y tus pies, y la cámara nunca sube a mirar desde arriba (el autor, 22 dic: «no quiero que cuando la pelota vaya hacia atrás la
//    cámara suba hasta un cenital del jugador, necesito que se vea el frontón para golpear»)
//  · F7 LAS CARAS DEL MARCADOR: las dos cabezas, igual de grandes y en el centro de su aro, con un poco de aire alrededor —del 4 al 20 % por arriba; el autor, 23 dic: «un poquito de margen para que se vea un poquito el fondo»; todas, en tools/pelota-retratos.mjs— (el autor, 22 dic: «no están
//    bien centradas y escaladas igual», «hay mucho espacio en la parte superior»)
//  · F8 LA GRADA, SENTADA —en un tanto aplaude y jalea desde su asiento; en pie, alguno suelto, y saltando nadie; en pie de verdad, al ganar el partido; el
//    autor, 22 dic, tarde: «el público salta y se levanta demasiado»— Y EN EL PELOTEO: el empuje del súper golpe no la pone en pie a aplaudir (el autor, 22 dic: «tampoco me gusta que la
//    gente esté aplaudiendo para conseguir el golpe estrella todo el rato levantándose»)
//  · y que el partido vuelve al menú al acabar
// Uso: node tools/prueba-fijos.mjs [carpeta]   URL=http://127.0.0.1:5190 (la web compilada). Acaba con «mal [...]» y «errores [...]» vacías.
//      SOLO=lado o SOLO=vista: solo F3, o solo F6 a F8, a propósito
//      VIEJO=1: con los tacos y los pasos de lado como antes del 20 dic (__ticViejo, __lateralViejo): tiene que salir MAL en F2 y F3
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const OUT = process.argv[2] || '/tmp/prueba-fijos', BASE = process.env.URL || 'http://127.0.0.1:5190';
mkdirSync(OUT, { recursive: true });
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 844, height: 390 } }); p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
await p.addInitScript((v) => { window.__VIEJO = v; localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0'); localStorage.setItem('herrizherri-pelota-duracion', 'rapido');
  localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } }));
  window.__manos = window.__hl = true; if (window.__VIEJO) window.__ticViejo = window.__lateralViejo = true; }, process.env.VIEJO === '1');
const t0 = Date.now(), seg = () => Math.round((Date.now() - t0) / 1000);
await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(2000); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
for (let i = 0; i < 400; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s); if (window.__game?.pelotaMatch?.game) return 'J'; if (q('[data-pel-go]')) q('[data-pel-go]').click(); else if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); return ''; }); if (e === 'J') break; await p.waitForTimeout(500); }
await p.evaluate(() => document.querySelector('[data-pel-go]')?.click());
const corre = (s) => p.evaluate((s) => { const rt = window.__rt, G = rt?.game; if (!rt || !G) return; for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '.pel-toss-go']) { const e = document.querySelector(x); if (e && getComputedStyle(e).opacity !== '0') { e.click(); break; } }
  rt.active = false; try { for (let i = 0; i < s * 30; i++) rt.step(1 / 30, G, rt.input); } finally { rt.active = true; } }, s);
const fase = () => p.evaluate(() => { const Ma = window.__game?.pelotaMatch; return [Ma?.game?.phase || '', Ma?.cere ? Ma.cere.fase : '', !!Ma]; });
for (let i = 0; i < 160; i++) { const f = await fase(); if (/^serve|rally/.test(f[0]) && !f[1]) break; await corre(1); await p.waitForTimeout(60); }
console.log('en juego', seg());
// ---- las comprobaciones, en cada fotograma: F1 al dibujar; F2 a F5, después de mover a cada pelotari ----
await p.evaluate(() => {
  const G = window.__game, Ma = G.pelotaMatch, T = window.__THREE, R = window.__renderer, V = new T.Vector3(), W = new T.Vector3();
  const D = window.__fijos = { n: 0, F1: [], F2: [], F3: [], F4: [], F5: [], F9: [], F10: [], ganchos: 0, c: { F1: 0, F2: 0, F3: 0, F4: 0, F5: 0, F9: 0, F10: 0 }, lado: {}, agacha: {}, tics: 0, mano: 0, baile: 0, lat: 0 };
  const apunta = (k, txt) => { D.c[k]++; if (D[k].length < 6) D[k].push(txt); };
  const tag = () => { const g = Ma.game; return `${g.phase}${Ma.cere ? ':' + Ma.cere.fase : ''}${Ma.desc ? ':descanso' : ''} t${(Ma.t || 0).toFixed(1)}`; };
  const r0 = R.render.bind(R);
  const miraF1 = (sc) => { sc.updateMatrixWorld();
    sc.traverse(o => { if ((o.name !== 'sombra-pie' && o.name !== 'sombra-cuerpo') || !o.visible || !o.figura || (o.material.opacity ?? 1) < 0.05) return;
      const F = o.figura; let ve = true, q = F, top = F; while (q) { if (!q.visible) ve = false; top = q; q = q.parent; } if (top !== sc) ve = false;
      const nom = F.parent?.name || F.parent?.parent?.name || '?'; if (!ve) { apunta('F1', `${tag()}: ${o.name} a la vista con su figura escondida (${nom})`); return; }
      o.getWorldPosition(W); let d = 1e9; F.traverse(x => { if (x.isBone && /(Foot|ToeBase|Hips)$/.test(x.name)) { x.getWorldPosition(V); d = Math.min(d, Math.hypot(V.x - W.x, V.z - W.z)); } });
      if (d > 0.3) apunta('F1', `${tag()}: ${o.name} a ${d.toFixed(2)} m de su figura (${nom})`); }); };
  // (y en cada paso del descanso, se dibuje o no: el rival, que vuelve a verse en la misma imagen en que cambia de sitio, dejaba su sombra en la silla, y según cuándo cayera el dibujo se veía o no. 29 dic 2026)
  const tick0 = G.pelotaTick; G.pelotaTick = function (dt) { const a = Ma.desc, d0 = !!a?.dentro, f0 = !!a?.fuera, r = tick0.apply(this, arguments), b = Ma.desc; try { if (G.pelotaMatch === Ma && b && (d0 !== !!b.dentro || f0 !== !!b.fuera)) { D.cambios = (D.cambios || 0) + 1; window.__rt.marcaRecolocar(G.scene, true); miraF1(G.scene); } } catch (e) { apunta('F1', 'error midiendo: ' + String(e).slice(0, 80)); } return r; };
  R.render = (sc, cam) => { try { if (sc === G.scene && G.pelotaMatch === Ma && !Ma.replay) { D.n++; miraF1(sc); } } catch (e) { apunta('F1', 'error midiendo: ' + String(e).slice(0, 80)); }
    return r0(sc, cam); };
  const TIC = /^(Sopla|Seca|Tacos|Suelta)/;
  for (const who of ['you', 'rival']) { const side = Ma.o[who], a0 = side.animate;
    side.animate = (obj, st, dt) => { a0(obj, st, dt); try { if (Ma.replay) return; const ch = side.rig?.char, os = ch?.oneShot?.name || '', g = Ma.game, P = g.players[who];
      if (TIC.test(os)) { D.tics++; if (st.conPelota || st.lleva || st.bota) apunta('F2', `${tag()}: ${who} hace «${os}» con la pelota (${st.lleva ? 'la lleva' : st.bota ? 'la bota' : 'espera o pasa la pelota'})`); }
      // F3: de cara al frontis y yendo de lado, el andar o el correr de frente
      const yawF = Math.abs(Math.atan2(Math.sin((P.yaw ?? Math.PI) - Math.PI), Math.cos((P.yaw ?? Math.PI) - Math.PI))), sp = P.speed || 0, deLado = Math.abs(P.vx || 0) > 2 * Math.abs(P.vz || 0);
      const cl = ch?.latName || ch?.currentName || '', mal3 = g.phase === 'rally' && yawF < 0.35 && deLado && sp > 1.2 && /^(Walk|Run|Paseo|Sprint)$/.test(cl) && !P.est;
      if (ch?.latName) D.lat++;
      D.lado[who] = mal3 ? (D.lado[who] || 0) + dt : 0; if (D.lado[who] > 0.35) { apunta('F3', `${tag()}: ${who} va de lado a ${sp.toFixed(1)} m/s de cara al frontis con «${cl}» (piernas de frente)`); D.lado[who] = -99; }
      // F4: nadie baila
      if (/^Baile/.test(os) || ch?.current?.getClip?.().name === 'Baile' || ch?.actions?.Baile) { D.baile++; apunta('F4', `${tag()}: ${who} tiene un baile`); }
      // (y al ganar, los dos brazos en alto: el autor, 22 dic, «deja la celebración de levantamientos de brazos eso sí»)
      if (Ma.cere?.manos && Ma.cere.fase === 'espera' && Ma.cere.gana === who && ch) { const B = D.hue ||= {}; if (!B.c) ch.root.traverse(o => { if (!o.isBone) return; if (/Head$/.test(o.name)) B.c ||= o; if (/LeftHand$/.test(o.name)) B.i ||= o; if (/RightHand$/.test(o.name)) B.d ||= o; });
        const y = (o) => { o.getWorldPosition(V); return V.y; }; D.arriba = Math.max(D.arriba ?? -9, Math.min(y(B.i), y(B.d)) - y(B.c)); }
      // F9: la guardia —agachado, con las manos delante—, solo jugando el tanto; y el que resta, desde que el otro echa a correr para sacar
      const juega = g.phase === 'rally' || ((g.phase === 'servePrep' || !!g.runUp) && g.serverP?.() !== who); D.agacha[who] = !juega && ch?.currentName === 'Ready' && !os ? (D.agacha[who] || 0) + dt : 0;
      if (D.agacha[who] > 0.5) { apunta('F9', `${tag()}: ${who} espera agachado en guardia fuera del tanto (${g.phase})`); D.agacha[who] = -99; }
      // F10: el gancho, con el brazo largo al pegar —el codo, abierto— y su gesto por arriba solo con la pelota alta (glbChar.js, SITIO; match.js, GANCHO_BAJO)
      { const ge = ch?._ge, U = D.gUlt ||= {}; if (ge?.hecho && U[who] !== ge) { U[who] = ge; if (/^Gancho/.test(ge.n) && st.contacto) {
        const B = (D.hueG ||= {})[who] ||= (() => { const o = {}; ch.root.traverse(b => { if (b.isBone) for (const k of ['LeftArm', 'LeftForeArm', 'LeftHand']) if (new RegExp('(^|[^A-Za-z])' + k + '$').test(b.name.replace(/^mixamorig:?/, ' '))) o[k] ||= b; }); return o; })();
        if (B.LeftArm && B.LeftForeArm && B.LeftHand) { ch.root.updateMatrixWorld(true); const a = B.LeftArm.getWorldPosition(V.clone()), e = B.LeftForeArm.getWorldPosition(V.clone()), h = B.LeftHand.getWorldPosition(V.clone()), codo = a.sub(e).angleTo(h.sub(e)) * 180 / Math.PI, y = g.ball?.p?.y ?? 9; D.ganchos++;
          if (codo < 125) apunta('F10', `${tag()}: ${who} da el gancho con el brazo encogido (el codo a ${codo.toFixed(0)}°)`);
          if (y < 0.7) apunta('F10', `${tag()}: ${who} hace el gancho por arriba con la pelota a ${y.toFixed(2)} m del suelo`); } } } }
      // F5: con la mano tendida, de frente
      const k = Ma.manoK?.[who] || 0; if (k > 0.5 && Ma.cere?.manos) { D.mano++; if (Math.abs(P.yawErr || 0) > 0.35) apunta('F5', `${tag()}: ${who} tiende la mano torcido ${(Math.abs(P.yawErr) * 57.3).toFixed(0)}°`); }
    } catch (e) { apunta('F2', 'error midiendo: ' + String(e).slice(0, 80)); } }; }
});
const lee = async (tramo) => { const d = await p.evaluate(() => { const D = window.__fijos; return { n: D.n, c: { ...D.c }, F: ['F1', 'F2', 'F3', 'F4', 'F5', 'F9', 'F10'].map(k => D[k].splice(0)).flat(), ganchos: D.ganchos, tics: D.tics, mano: D.mano, baile: D.baile, lat: D.lat }; });
  console.log(`[${tramo}] fotogramas ${d.n} · sombras ${d.c.F1} · tacos con pelota ${d.c.F2} (gestos vistos ${d.tics}) · cangrejo ${d.c.F3} (pasos de lado ${d.lat}) · bailes ${d.c.F4} · mano torcida ${d.c.F5} (${d.mano})`);
  for (const x of d.F) M(x); return d; };
// 1) juego en tiempo real (lo que se dibuja de verdad) y un rato más deprisa, para que haya tantos y entre tantos
await p.evaluate(() => { window.__game.pelotaMatch.game.autoplay = true; });
if (process.env.SOLO === 'vista') await p.waitForFunction(() => window.__grada?.diag?.(), null, { timeout: 90000 }).catch(() => {});   // (la gente, cargada)
if (process.env.SOLO !== 'vista') { await p.waitForTimeout(20000); await corre(40); await p.waitForTimeout(8000); await lee('juego'); }
await p.screenshot({ path: `${OUT}/1-juego.jpg`, type: 'jpeg', quality: 75 });
// 1b) F2 a propósito: el gesto de entre tantos, pedido justo cuando tu pelotari tiene la pelota para sacar: tiene que arrancar —si no, la
// comprobación no prueba nada— y dejarlo enseguida. (Con VIEJO=1, como antes del 20 dic, sigue con la pelota en la mano: sale MAL)
{ const r = await p.evaluate(() => { const rt = window.__rt, G = rt.game, Ma = G.pelotaMatch, g = Ma.game, rig = Ma.o.you.rig, ch = rig.char, TIC = /^(Sopla|Seca|Tacos|Suelta)/; g.autoplay = false;
    g.server = 'you'; g.toServe(); rt.active = false; let empezo = 0, siguio = 0, conPelota = 0;
    try { for (let k = 0; k < 45; k++) rt.step(1 / 30, G, rt.input);
      for (let n = 0; n < 3; n++) { ch.oneShot = null; rig.doAct('tic'); if (TIC.test(ch.oneShot?.name || '')) empezo++;
        for (let k = 0; k < 12; k++) { rt.step(1 / 30, G, rt.input); if (k >= 2 && TIC.test(ch.oneShot?.name || '')) siguio++; } }
      conPelota = g.serverP() === 'you' && /^serve/.test(g.phase) ? 1 : 0; } finally { rt.active = true; }
    return { empezo, siguio, conPelota, fase: g.phase }; });
  console.log('[gesto a propósito]', JSON.stringify(r));
  if (!r.empezo) M('F2: el gesto pedido a propósito no arranca: la comprobación no prueba nada');
  if (r.siguio > 0) M(`F2: el gesto de entre tantos sigue ${r.siguio} fotogramas con la pelota en la mano para sacar`); }
await lee('gesto a propósito');
// 1c) F3 a propósito: con la pelota quieta en el aire del lado del rival, tu pelotari se mueve de lado con el joystick a 1,5 y a 2,5 m/s. A 1,5,
// pasos laterales de cara al frontis; a 2,5, girado y de cara adonde va. Nunca el andar de frente con el cuerpo de lado (el cangrejo)
{ const r = await p.evaluate(() => { const rt = window.__rt, G = rt.game, Ma = G.pelotaMatch, g = Ma.game, I = Ma.input, ch = Ma.o.you.rig.char, Y = g.players.you; g.autoplay = false;
    const fija = () => { g.phase = 'rally'; g.rally = { ...(g.rally || {}), turn: g.side('rival'), front: false, bounces: 0, hits: 3, serve: false }; const b = g.ball; b.p.x = 1.5; b.p.y = 6; b.p.z = 2; b.v.x = b.v.y = b.v.z = 0; };
    const up0 = g.update; g.update = (dt, inp) => { fija(); const ev = up0.call(g, dt, inp); fija(); return ev.filter(e => e.type !== 'call'); };
    const res = {}; rt.active = false;
    try { for (const sx of [0.25, -0.25, 0.4, -0.4]) { Y.x = sx > 0 ? -3.2 : 3.2; Y.z = 13; Y.vx = Y.vz = 0; Y.yaw = Math.PI; Y.yawV = 0; Y.corre = false; const S0 = Ma.slide?.you; if (S0) { S0.px = Y.x; S0.pz = Y.z; S0.ox = S0.oz = 0; S0.v = 0; }
      for (let k = 0; k < 15; k++) { I.stick = { id: null, x: 0, y: 0 }; rt.step(1 / 30, G, rt.input); }
      let malT = 0, peor = 0, lat = 0, gira = 0;
      for (let k = 0; k < 45; k++) { I.stick = { id: 'x', x: sx, y: 0 }; rt.step(1 / 30, G, rt.input); if (k < 10) continue;
        const yawF = Math.abs(Math.atan2(Math.sin((Y.yaw ?? Math.PI) - Math.PI), Math.cos((Y.yaw ?? Math.PI) - Math.PI))), cl = ch.latName || ch.currentName || '';
        if (ch.latName) lat++; if (yawF > 1.2) gira++;
        if (yawF < 0.35 && (Y.speed || 0) > 1.2 && /^(Walk|Run|Paseo|Sprint)$/.test(cl)) { malT += 1 / 30; peor = Math.max(peor, malT); } else malT = 0; }
      res[sx] = { v: +(Y.speed || 0).toFixed(2), cangrejo: +peor.toFixed(2), lat, gira }; } }
    finally { I.stick = { id: null, x: 0, y: 0 }; g.update = up0; rt.active = true; g.server = 'rival'; g.toServe(); }
    return res; });
  console.log('[pasos de lado a propósito]', JSON.stringify(r));
  for (const [sx, x] of Object.entries(r)) { if (x.cangrejo > 0.2) M(`F3: de lado a ${x.v} m/s, ${x.cangrejo} s de cara al frontis con las piernas andando de frente`);
    if (Math.abs(+sx) < 0.3 && !x.lat) M(`F3: de lado a ${x.v} m/s no da pasos laterales`); }
  if (process.env.SOLO === 'lado') { console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify(errores.slice(0, 8))); await b.close(); process.exit(mal.length ? 1 : 0); } }
// 1d) F6, F7 y F8 a propósito: la pelota y los dos pelotaris puestos en sitios fijos del fondo, 2,5 s de cámara y se mide lo que se ve
for (const [W, H] of [[844, 390], [1280, 720]]) { await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const rt = window.__rt, Ma = window.__game.pelotaMatch, g = Ma.game, T = window.__THREE, Y = g.players.you, V = g.players.rival, b = g.ball, casos = []; rt.active = false;
    const antes = { phase: g.phase, rally: g.rally, y: { ...Y }, v: { ...V }, dyn: Ma.camDyn };
    try { Ma.camDyn = true; for (const [yz, bz, by, rz, bn, vz, quien] of [[20, 15, 1.5, 24, 0, 8, 'you'], [27, 33, 1.2, 22, 1, 10, 'you'], [31, 34, 1, 15, 1, 6, 'you'], [33.5, 35, 0.8, 12, 1, 2, 'you'], [18, 30, 1.5, 32, 1, 6, 'rival']]) {
      const otro = quien === 'you' ? 'rival' : 'you', fija = () => { g.phase = 'rally'; g.rally = { striker: otro, by: otro, turn: quien, front: true, bounces: bn, hits: 4, serve: false };
        Object.assign(Y, { x: -0.6, z: yz, vx: 0, vz: 0, speed: 0, yaw: Math.PI }); Object.assign(V, { x: 2.2, z: rz, vx: 0, vz: 0, speed: 0, yaw: Math.PI }); Object.assign(b.p, { x: 1, y: by, z: bz }); Object.assign(b.v, { x: 0, y: 0, z: vz }); g.pred = null; };
      let peor = 0; for (let i = 0; i < 150; i++) { fija(); Ma.t += 1 / 60; Ma.draw(1 / 60); const d = new T.Vector3(); Ma.cam.getWorldDirection(d); if (i > 60) peor = Math.max(peor, Math.asin(-d.y) * 57.3); }
      const cam = Ma.cam, G = Ma.court.group; cam.updateMatrixWorld(); const alto = (x, y, z) => Math.round((1 - G.localToWorld(new T.Vector3(x, y, z)).project(cam).y) * 50);
      casos.push({ tu: yz, frontis7: alto(0, 7, 0), pies: alto(-0.6, 0, yz), cabeza: alto(-0.6, 1.8, yz), abajo: Math.round(peor), cam: +G.worldToLocal(cam.position.clone()).y.toFixed(1) }); }
    } finally { Object.assign(Y, antes.y); Object.assign(V, antes.v); g.phase = antes.phase; g.rally = antes.rally; Ma.camDyn = antes.dyn; g.server = 'you'; g.toServe(); rt.active = true; }
    // (F7: cada aro, dibujado como se ve, en un lienzo de 100 × 100: el hueco que queda por encima de la cabeza —por el lado de la cara, que el moño y la coleta van detrás— y dónde cae la mandíbula)
    const caras = [...document.querySelectorAll('.ps-cara img[data-aro]')].map(im => { const m = im.getBoundingClientRect(), a = im.parentElement.getBoundingClientRect(), c = document.createElement('canvas'); c.width = c.height = 100; const x = c.getContext('2d'), k = 100 / a.width;
      x.drawImage(im, (m.x - a.x) * k, (m.y - a.y) * k, m.width * k, m.height * k); const px = x.getImageData(0, 0, 100, 100).data, L = []; let arriba = -1, sx = 0, sw = 0, n = 0;
      for (let y = 0; y < 100; y++) { let l = -1, q = -1; for (let i = 0; i < 100; i++) if (px[(y * 100 + i) * 4 + 3] > 128) { if (l < 0) l = i; q = i; } if (l < 0) continue; if (arriba < 0) { let k = 0; for (let i = 48; i < 72; i++) if (px[(y * 100 + i) * 4 + 3] > 128) k++; if (k > 12) arriba = y; } if (y >= 62 && y < 82) { sx += (l + q) / 2; sw += q - l + 1; n++; } }
      return { arriba, ancho: Math.round(sw / Math.max(1, n)), centro: Math.round(sx / Math.max(1, n)) }; });
    // (F8: el aviso de que la grada empuja, en pleno peloteo; si algo la pone en pie, sale por onEvent)
    let pie = 0; const o0 = Ma.o.onEvent; Ma.o.onEvent = (e) => { if (/^(grada|entrada|ola)$/.test(e?.type)) pie++; }; try { Ma.onEvent({ type: 'empuje' }); } finally { Ma.o.onEvent = o0; }
    // (y en un tanto, la grada aplaude sentada: en pie, alguno suelto; saltando, nadie. En un tantazo, menos de la mitad. Solo al ganar el partido, en pie)
    const Gr = window.__grada, grada = {}; if (Gr?.celebra) { const pasa = (n) => { for (let i = 0; i < n; i++) { Ma.t += 1 / 30; Gr.tick(Ma.t, 1, 0, Ma.cam); } };
      // (EL TANTO CUALQUIERA, CINCO VECES —26 dic 2026—: con una sola ovación la cuenta bailaba con el azar —de 4 a 16 en pie de 180, según cuántos de azul
      // hubiera tocado en la grada de ese partido y a quién le diera por levantarse—, y con el tope en el 8 % la prueba fallaba sola una vez de cada veinte o
      // treinta. La media de cinco dice lo mismo sin ese baile; saltando, ni uno en ninguna de las cinco)
      for (const [k, len, todos, veces] of [['tanto', 2.6, false, 5], ['tantazo', 3, true, 1], ['partido', 4.6, false, 1]]) { const S = { n: 0, pie: 0, salta: 0, sent: 0 };
        for (let v = 0; v < veces; v++) { pasa(400); Gr.cheer(true, 'azul', len, todos); pasa(20); const c = Gr.celebra(); S.n = c.n; S.pie += c.pie / veces; S.salta += c.salta; S.sent += c.sent / veces; (S.cada ||= []).push(c.pie); }
        grada[k] = S; } pasa(400); }
    return { casos, caras, pie, grada }; });
  console.log(`[la vista a propósito ${W}×${H}]`, JSON.stringify(r));
  for (const c of r.casos) { if (c.frontis7 < 5) M(`F6 ${W}×${H}: con tu pelotari a ${c.tu} m no se ve el frontis hasta 7 m (${c.frontis7} %)`); if (c.pies > 100) M(`F6 ${W}×${H}: con tu pelotari a ${c.tu} m no se ven sus pies (${c.pies} %)`);
    if (c.abajo > 20) M(`F6 ${W}×${H}: con tu pelotari a ${c.tu} m la cámara mira ${c.abajo}° hacia abajo`); }
  if (r.caras.length !== 2) M(`F7 ${W}×${H}: ${r.caras.length} caras en el marcador`); for (const c of r.caras) if (c.arriba < 4 || c.arriba > 20 || Math.abs(c.centro - 50) > 9) M(`F7 ${W}×${H}: una cara con ${c.arriba} % de hueco por arriba y el centro en ${c.centro} %`);
  if (r.caras.length === 2 && Math.abs(r.caras[0].ancho - r.caras[1].ancho) > 18) M(`F7 ${W}×${H}: una cabeza más grande que la otra (${r.caras[0].ancho} y ${r.caras[1].ancho} %)`);
  if (r.pie) M(`F8: el empuje del súper golpe pone a la grada en pie`);
  { const g = r.grada, pc = (x) => g[x] ? Math.round(100 * g[x].pie / Math.max(1, g[x].n)) : -1; if (!g.tanto?.n) M('F8: no se ha podido contar la grada');
    // (AL GANAR, DE LOS QUE PUEDEN LEVANTARSE —29 dic 2026—: los del rival, nunca en pie, y casi ni aplauden; cuántos hay lo dice el azar de cada partido —de 45 a 105 de 180—, así que la
    // cuenta sobre toda la grada bailaba del 24 al 63 % sin que cambiara nada. Los que no son del rival son los que en un tanto aplauden o se levantan: de ellos, al ganar, unos seis de cada diez)
    const suyos = Math.round(g.partido.pie / Math.max(1, g.tanto.pie + g.tanto.sent) * 100);
    if (!(g.tanto.sent > 20)) M(`F8: en un tanto solo aplauden sentados ${g.tanto.sent} de ${g.tanto.n}`);
    else { if (pc('tanto') > 8 || g.tanto.salta) M(`F8: en un tanto cualquiera se pone en pie el ${pc('tanto')} % de la grada (${g.tanto.salta} saltando)`); if (g.tanto.sent < g.tanto.n * 0.2) M(`F8: en un tanto solo aplauden sentados ${g.tanto.sent} de ${g.tanto.n}`);
      if (pc('tantazo') > 30 || g.tantazo.salta) M(`F8: en un tantazo se pone en pie el ${pc('tantazo')} % (${g.tantazo.salta} saltando)`); if (suyos < 42) M(`F8: al ganar el partido solo se levanta el ${suyos} % de los que no van con el rival`); } } }
await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
if (process.env.SOLO === 'vista') { console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify(errores.slice(0, 8))); await b.close(); process.exit(mal.length ? 1 : 0); }
// 2) un descanso, en tiempo real
await p.evaluate(() => { const g = window.__game.pelotaMatch.game; g.autoplay = false; g.pedido.you = false; g.descansos.you = 3; g.server = 'you'; g.toServe(); }); await p.waitForTimeout(1500);
{ const pd = await p.evaluate(() => { const e = document.querySelector('.pr-desc'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); if (pd) await p.mouse.click(pd[0], pd[1]).catch(() => {}); else M('no se ve el botón del descanso'); }
for (let i = 0; i < 40; i++) { await p.waitForTimeout(1000); if (i === 6) await p.screenshot({ path: `${OUT}/2-descanso.jpg`, type: 'jpeg', quality: 75 });
  if (i > 9) { const r = await p.evaluate(() => { const e = document.querySelector('#dialog'); if (!e) return null; const c = getComputedStyle(e), q = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility === 'visible' && q.width > 10 ? [q.x + q.width / 2, q.y + q.height / 2] : null; }); if (r) await p.mouse.click(r[0], r[1]); }
  const f = await fase(); if (f[0] !== 'descanso' && i > 5) break; }
await p.waitForTimeout(3000); await lee('descanso');
if ((await p.evaluate(() => window.__fijos.cambios || 0)) < 2) M('F1: no se ha mirado la entrada y la salida del descanso');
// 3) más juego y el final de verdad, ganando: la mano y el resultado
await p.evaluate(() => { const g = window.__game.pelotaMatch.game; g.autoplay = true; }); await corre(20); await p.waitForTimeout(4000);
await p.evaluate(() => { const g = window.__game.pelotaMatch.game; g.score.you = g.target - 1; g.score.rival = 2;
  const up = g.update.bind(g); g.update = (dt, inp) => { const ev = up(dt, inp); if (g.phase === 'rally' && (g.rally?.hits || 0) >= 3 && !window.__ya) { window.__ya = 1; g.point('you', 'bote'); return g.events; } return ev; }; });
let vioMano = false, tMano = 0, tras = null;
// (EL JUEGO, AVANZADO A MANO —23 dic 2026—: este tramo iba con el reloj de verdad, y en un frontón con mucha grada —180 espectadores en 3D, 900.000
// triángulos— el ordenador de pruebas dibuja 1,4 imágenes por segundo: el juego avanzaba 0,07 s por segundo y a la prueba se le acababan los 260 vistazos
// antes de la mano o del resultado. Falló dos veces seguidas así, también con la web ya publicada. Entre vistazo y vistazo se dan a mano tres décimas de
// juego —dos décimas desde la mano—: lo que se mide son tiempos de juego, no del ordenador)
const avanza = (seg) => p.evaluate((seg) => { const rt = window.__rt, G = rt?.game; if (!rt || !G || !window.__game?.pelotaMatch) return; rt.active = false; try { for (let k = 0; k < seg * 30; k++) rt.step(1 / 30, G, rt.input); } finally { rt.active = true; } }, seg);
for (let i = 0; i < 260; i++) { await avanza(vioMano ? 0.2 : 0.3); await p.waitForTimeout(vioMano ? 200 : 400); const s = await p.evaluate(() => { const Ma = window.__game.pelotaMatch; return { cf: Ma?.cere?.fase || '', t: Ma?.t || 0, rep: !!Ma?.replay, panel: !!document.querySelector('.rsm-t, [data-pel-cont]') }; });
  if (s.cf === 'mano' && !vioMano) { vioMano = true; await p.screenshot({ path: `${OUT}/3-mano.jpg`, type: 'jpeg', quality: 75 }); }
  if (s.cf === 'mano') tMano = s.t; else if (vioMano && tras == null && s.panel) tras = s.t - tMano; if (vioMano && s.rep) { M('F4: después de la mano sale una repetición'); break; }
  if (s.panel) break; }
const fin = await lee('final');
if (!vioMano || !fin.mano) M('el final no ha llegado al apretón de manos');
const arriba = await p.evaluate(() => window.__fijos.arriba ?? -9); if (arriba < 0.1) M(`F4: el que gana no levanta los dos brazos (${arriba.toFixed(2)} m sobre la cabeza)`); else console.log(`los dos brazos, ${arriba.toFixed(2)} m por encima de la cabeza`);
 if (tras == null || tras > 4) M(`F4: dada la mano, el resultado ${tras == null ? 'no sale' : `tarda ${tras.toFixed(1)} s`}`); else console.log(`dada la mano, el resultado a los ${tras.toFixed(1)} s`); await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/4-resultado.jpg`, type: 'jpeg', quality: 75 });
// 4) de vuelta al menú: el partido se cierra y no queda ninguna sombra
await p.evaluate(() => document.querySelector('[data-pel-cont]')?.click());
let menu = false; for (let i = 0; i < 60; i++) { await p.waitForTimeout(1000); if (await p.evaluate(() => !window.__game?.pelotaMatch && !!document.querySelector('.pm-pant') && getComputedStyle(document.querySelector('.pm-pant')).display !== 'none')) { menu = true; break; } }
if (!menu) M('al acabar, no vuelve al menú');
const quedan = await p.evaluate(() => { let n = 0; window.__game.scene.traverse(o => { if (o.name === 'sombra-pie' || o.name === 'sombra-cuerpo') n++; }); return n; });
if (quedan) M(`al volver al menú quedan ${quedan} sombras en la escena`);
await p.screenshot({ path: `${OUT}/5-menu.jpg`, type: 'jpeg', quality: 75 });
console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify(errores.slice(0, 8))); console.log('tiempo', seg(), 's');
await b.close(); process.exit(mal.length || errores.length ? 1 : 0);
