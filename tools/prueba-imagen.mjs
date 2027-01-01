// LA IMAGEN DE LOS FRONTONES (29 dic 2026; el autor: «añadir más texturas y realismo a los frontones y a lo que lo rodea», con sus dos listas: ruido, relieve, brillo, cielo que
// alumbra, resplandor, reflejo, partículas, luz que se ve, movimiento, color, nubes con volumen y sombra del sol). Que lo añadido esté, que no cambie lo que ya gustaba y que no cueste
// lo que no se puede pagar en el móvil. Un partido de verdad en cada clase de frontón, con la calidad del móvil y con la del ordenador:
//  · I1 ningún programa de la tarjeta gráfica falla y no salta ningún error;
//  · I2 está lo que toca: a cubierto, sin luz de cielo ni nubes; al aire, con ellas; en el móvil, la sombra del sol calculada y ni reflejo ni acabado de ordenador;
//  · I3 el frontis, la pared y el suelo, con su color de siempre: el grano y la sombra de las uniones no lo mueven en el centro de la cancha; y dejan de ser lisos;
//  · I4 nada quemado: en la cámara del partido casi ningún punto llega a blanco puro;
//  · I5 el polvo de un bote sale, se ve y se va; y la estela de la pelota se quita cuando se guarda la pelota;
//  · I6 lo que cuesta: cuántos dibujos de más por imagen y cuánta memoria de más, con su tope en el móvil;
//  · I8 los pájaros, solo al aire libre: tienen dónde posarse, vuelan cuando la grada celebra, ninguno cruza la cancha a la altura de la pelota y de noche no están;
//  · I9 la pelota se ve: en el peloteo nunca baja de 2,6 puntos de pantalla en el móvil ni de 3,6 en el ordenador, sin pasar de 18,5 cm ni cambiar de tamaño a golpes; en la mano, la de verdad;
//    y con luz propia, que a la sombra no se vuelva gris (31 dic 2026: jugando medía 1,3, y «la pelota no me gusta»: la cuenta del tamaño se hacía con otra cámara);
//  · I7 a quien pide «menos movimiento» no se le mueve ni la cámara borrosa ni las motas.
// Uso: URL=http://127.0.0.1:5197 [Q=low|high] node tools/prueba-imagen.mjs [id…]   (con npx vite)   VER=carpeta: deja las fotos. Acaba con «mal []» y «errores []»
import { chromium } from 'playwright-core'; import fs from 'fs';
const U = process.env.URL || 'http://127.0.0.1:5197', VER = process.env.VER, mal = [], errores = [], T0 = Date.now(), ok = (b, t) => { console.log(b ? 'OK   ' : 'FALLO', t); if (!b) mal.push(t); };
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['cabanillas', 'isaba', 'leitza', 'labrit'], CALIDADES = process.env.Q ? [process.env.Q] : ['low', 'high'];
if (VER) fs.mkdirSync(VER, { recursive: true });
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const q of CALIDADES) for (const id of ids) {
  const low = q === 'low', S = `${low ? 'móvil' : 'ordenador'} · ${id} ·`, quieto = id === ids[0];
  const cx = await b.newContext({ viewport: low ? { width: 844, height: 390 } : { width: 1280, height: 720 }, deviceScaleFactor: low ? 2 : 1, hasTouch: low, isMobile: low, reducedMotion: quieto ? 'reduce' : 'no-preference' }), p = await cx.newPage();
  p.on('pageerror', e => errores.push(`${S} ${e.message.slice(0, 200)}`));
  p.on('console', m => { const t = m.text(); if (/Shader Error|Program Info Log|ERROR: \d+:\d+|program not valid|GL_INVALID/.test(t)) mal.push(`${S} I1 programa de la tarjeta gráfica: ${(t.match(/ERROR: [^\n]{0,140}/) || [t.slice(0, 140)])[0]}`); });
  await p.addInitScript(() => { window.__vs = true; window.__hora = 12.5; for (const [k, v] of [['lang', 'es'], ['mando-noofrecer', '1'], ['pelota-repe', '0'], ['comentarios', 'no']]) localStorage.setItem('herripilota-' + k, v); });
  await p.goto(`${U}/?app=pilota&debug&q=${q}`, { timeout: 90000 }); await p.waitForSelector('.hp-jugar', { timeout: 60000 }); await p.waitForTimeout(900);
  await p.evaluate(async (id) => { const TD = await import('/src/game/townDeportes.js'), D = await import('/src/data/frontones.js'), MI = await import('/src/data/frontonesMiticos.js'), TG = await import('/src/game/townGame.js'); const F = [...D.DESTACADOS, ...(MI.MITICOS || [])].find(f => f.id === id);
    for (const c of [TD.PuebloDeportes?.prototype, ...Object.values(TG).map(c => c?.prototype)]) if (c && 'realVenue' in c) { const rv = c.realVenue; c.realVenue = function () { return F.id === 'labrit' ? this.labritVenue() : rv.call(this, F); }; } }, id);
  await p.evaluate(() => document.querySelector('.hp-jugar')?.click()); await p.waitForSelector('[data-a=frontones]', { state: 'attached', timeout: 60000 }); await p.waitForTimeout(900);
  await p.evaluate(() => document.querySelector('[data-a=frontones]').click()); await p.waitForSelector(`.frg-c[data-f="${id}"]`, { state: 'attached', timeout: 20000 }); await p.waitForTimeout(1500);
  await p.evaluate((id) => document.querySelector(`.frg-c[data-f="${id}"]`).click(), id); await p.waitForTimeout(700);
  await p.waitForFunction(() => { const c = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (c(s)) { c(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 120000, polling: 400 });
  const r = await p.evaluate(async ({ low }) => {
    const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, T = window.__THREE, C = Ma.court, R = rt.renderer, scene = Ma.scene || G.altScene || rt.scene, cam = G.altCamera || Ma.cam || rt.camera, D = {}, esp = (ms) => new Promise(q => setTimeout(q, ms)); rt.active = false;
    for (let i = 0; i < 1200 && Ma.cere; i++) { const go = document.querySelector('.pel-toss-go'); if (go && !go.disabled) go.click(); rt.elapsed += 1 / 30; rt.step(1 / 30, G, rt.input); }
    Ma.hud?.closePanel?.(); Ma.paused = false; g.autoplay = true; if (g.phase === 'intro') g.start(); Ma.cere = null; document.querySelector('.pel-toss')?.remove();
    const paso = (n, hasta) => { for (let i = 0; i < n; i++) { if (Ma.hud?.panelEl) Ma.hud.closePanel(); if (g.phase === 'serveWait' && !g.runUp && g.serverP() === 'you') { g.server = 'rival'; g.toServe(); } rt.elapsed += 1 / 30; rt.step(1 / 30, G, rt.input); if (hasta?.()) break; } };
    for (let i = 0; i < 40; i++) { paso(8); await esp(30); if (!low || !C.sombraSol || C.sombraSol.hecha) break; }
    // ---- I2: lo que hay
    const dentro = !!(rt.sky?.indoor), nubes = rt.nubes, visible = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return !!o; };
    Object.assign(D, { dentro, superficie: !!C.superficie, tratados: C.oclusion?.materiales || 0, memoria: C.oclusion ? C.oclusion.tex.image.data.length / 1048576 : 0, cieloLuz: !!rt.cieloLuz, luzCielo: low ? rt.cieloLuz?.sonda?.intensity || 0 : (scene.environment || rt.scene.environment) ? 1 : 0,
      sombraSol: C.sombraSol ? !!C.sombraSol.hecha : null, reflejo: C.reflejo ? !!C.reflejo.on : null, pulido: !!C.pulido, acabado: !!rt.post?.on, polvo: !!C.polvo, rastro: !!C.rastro, nubes: !!nubes?.mesh && visible(nubes.mesh) });
    paso(900, () => g.phase === 'rally' && (g.rally?.hits || 0) >= 2); D.fase = g.phase; D.mov = rt.post?.mov ?? 0;
    // ---- I9: la pelota, tal como se ve en la pantalla durante el peloteo: lo que mide en puntos, lo que mide en la cancha y lo que cambia de una imagen a otra; y en la mano, la de verdad
    { const V = new T.Vector3(), { BALL_R } = (await import('/src/pelota/rules.js')).COURT, O = D.bola = { min: 99, donde: '', max: 0, salto: 0, mano: 0, n: 0 }; let ka = 0;
      for (let i = 0; i < 1800 && O.n < 240; i++) { paso(1); if (g.phase !== 'rally' || !C.ball.visible || (g.rally?.serve && g.rally.hits <= 1 && g.phaseT < 0.4)) { ka = 0; continue; }
        const k = C.ball.scale.x, d = Ma.cam.position.distanceTo(C.ball.getWorldPosition(V)), pt = BALL_R * k * innerHeight / (d * Math.tan(Ma.cam.fov * Math.PI / 360)); O.n++; if (pt < O.min) { O.min = +pt.toFixed(2); O.donde = `a ${d.toFixed(0)} m de la cámara`; } O.max = Math.max(O.max, BALL_R * 2 * k); if (ka) O.salto = Math.max(O.salto, Math.abs(k / ka - 1)); ka = k; }
      paso(2400, () => g.phase === 'serveWait' && g.phaseT > 0.5 && Ma.bolaEn === 'mano'); O.mano = Ma.bolaEn === 'mano' ? BALL_R * 2 * C.ball.scale.x : 0; const m = C.ballMat; O.luz = m.emissiveMap === m.map && m.emissive.r >= 0.15;
      paso(900, () => g.phase === 'rally' && (g.rally?.hits || 0) >= 2); }
    // ---- I3: el color y el grano de cada superficie, con lo añadido y sin ello. Una foto pequeña, sin el acabado
    const W = 160, H = 100, tela = new T.WebGLRenderTarget(W, H, { samples: 0 }), ve = new T.PerspectiveCamera(30, W / H, 0.05, 400), px = new Uint8Array(W * H * 4), cg = C.group; cg.updateMatrixWorld(true);
    const foto = (desde, hacia) => { ve.position.copy(cg.localToWorld(new T.Vector3(...desde))); ve.lookAt(cg.localToWorld(new T.Vector3(...hacia))); ve.updateMatrixWorld(true); R.setRenderTarget(tela); R.render(scene, ve); R.readRenderTargetPixels(tela, 0, 0, W, H, px); R.setRenderTarget(null);
      const m = [0, 0, 0]; for (let i = 0; i < W * H; i++) for (let k = 0; k < 3; k++) m[k] += px[i * 4 + k] / (W * H); const l = m[0] * 0.2126 + m[1] * 0.7152 + m[2] * 0.0722; let v = 0; for (let i = 0; i < W * H; i++) v += (px[i * 4] * 0.2126 + px[i * 4 + 1] * 0.7152 + px[i * 4 + 2] * 0.0722 - l) ** 2; return { m, l, v: Math.sqrt(v / (W * H)) }; };
    const u = C.superficie, liso = new T.DataTexture(new Uint8Array([128, 128, 128, 128]), 1, 1); liso.needsUpdate = true; C.hideBall?.(); const quita = [C.polvo.malla, C.rastro.malla]; quita.forEach(o => { o.visible = false; });
    const quienes = [Ma.o?.you, Ma.o?.rival, Ma.o?.youMate, Ma.o?.rivalMate].map(o => o?.obj).filter(Boolean); scene.traverse(o => { if (o.name === 'sombra-cuerpo' && o.visible) quienes.push(o); }); quienes.forEach(o => { o.visible = false; });   // (y sus sombras: si alguien había pasado por ahí, el grano del suelo se medía con una sombra en medio)
    const vistas = { 'el frontis': [[-1, 3, 4], [-1, 3, 0]], ...(C.tipo === 'plaza' ? {} : { 'la pared': [[-1, 3, 15], [-9, 3, 15]] }), 'el suelo': [[-1, 4, 16], [-1, 0, 16.01]] }; D.sup = {};
    for (const [k, [a, c]] of Object.entries(vistas)) { const con = foto(a, c), gr = u.uGrano.value, ok = u.uOclK.value, os = u.uOclSol.value, sk = u.uSolK?.value; u.uGrano.value = liso; u.uOclK.value = 0; u.uOclSol.value = 0; if (u.uSolK) u.uSolK.value = 0; const sin = foto(a, c); u.uGrano.value = gr; u.uOclK.value = ok; u.uOclSol.value = os; if (u.uSolK) u.uSolK.value = sk;
      D.sup[k] = { con: con.m.map(Math.round), sin: sin.m.map(Math.round), dl: +((con.l - sin.l) / Math.max(1, sin.l) * 100).toFixed(1), tono: +Math.max(...con.m.map((x, i) => Math.abs(x / Math.max(1, con.l) - sin.m[i] / Math.max(1, sin.l)))).toFixed(3), vCon: +con.v.toFixed(2), vSin: +sin.v.toFixed(2) }; }
    tela.dispose(); quienes.forEach(o => { o.visible = true; });
    // ---- I4: quemados, en la cámara del partido, tal como sale en la pantalla
    rt.step(1 / 60, G, rt.input); const gl = R.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, big = new Uint8Array(w * h * 4); rt.render?.(1 / 60); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, big); let q = 0, tot = 0; for (let i = 0; i < big.length; i += 16) { tot++; if (big[i] > 252 && big[i + 1] > 252 && big[i + 2] > 252) q++; } D.quemado = +(100 * q / tot).toFixed(2);
    // ---- I5: el polvo de un bote
    { const P = C.polvo, d0 = P.motas; P.bote(0, 15, 1, 0, 6); P.gasta(1 / 30); P.gasta(1 / 30); let a = 0; for (let i = 0; i < P.n; i++) a = Math.max(a, P.dato[i * 4 + 1]); D.polvoSale = P.malla.visible && a > 0.02; for (let i = 0; i < 60; i++) P.gasta(1 / 30); D.polvoSeVa = P.vivas === 0 && (d0 > 0 || !P.malla.visible);
      C.hideBall(); D.rastroSeVa = !C.rastro.malla.visible; }
    // ---- I8: los pájaros: una vuelta entera, mirada paso a paso
    if (C.pajaros) { const P = C.pajaros, ci = P.cielo, W2 = 5.6; P.cielo = { night: 0 }; P.dormidos = false; const o = D.pajaros = { cuantos: P.aves.length, sitios: P.sitios.length, dentro: 0, salto: 0, vuelan: 0, vuelven: true };
      const mira = (n) => { let an = P.aves.map(a => [a.x, a.y, a.z]); for (let i = 0; i < n; i++) { P.tick(1 / 30, true); P.aves.forEach((a, k) => { const d = Math.hypot(a.x - an[k][0], a.y - an[k][1], a.z - an[k][2]); o.salto = Math.max(o.salto, d * 30); an[k] = [a.x, a.y, a.z]; if (Math.abs(a.x) < W2 && a.z > 0.5 && a.z < 34 && a.y < 9) o.dentro++; if (a.est) o.vuelan = Math.max(o.vuelan, P.aves.filter(q => q.est).length); }); } };
      mira(60); P.asusta(); mira(900); o.vuelven = P.aves.every(a => !a.est); P.cielo = { night: 1 }; P.visto = false; P.tick(1 / 30); o.noche = P.E.mesh.visible || P.A.mesh.visible; P.dormidos = false; P.cielo = ci; P.tick(1 / 30); o.salto = +o.salto.toFixed(1); }
    // ---- I6: lo que cuesta, con y sin lo añadido, en el mismo cuadro
    { const cuenta = () => { R.info.autoReset = true; R.setRenderTarget(null); R.render(scene, cam); return R.info.render.calls; }, nuevo = []; scene.traverse(o => { if (/^(polvo|haces|estela|pajaros)/.test(o.name || '') && o.visible) nuevo.push(o); }); const con = cuenta(); nuevo.forEach(o => { o.visible = false; }); const sin = cuenta(); nuevo.forEach(o => { o.visible = true; }); D.dibujos = [con, con - sin]; }
    return D;
  }, { low });
  if (VER) { await p.evaluate(() => { window.__rt.active = true; }); await p.waitForTimeout(low ? 1500 : 4000); await p.screenshot({ path: `${VER}/${id}-${q}.jpg`, type: 'jpeg', quality: 88 }); }
  ok(r.superficie && r.tratados > 5 && r.polvo && r.rastro && r.cieloLuz, `${S} I2 superficies tratadas (${r.tratados} materiales), polvo, estela y luz del cielo`);
  ok(r.dentro ? !r.luzCielo && !r.nubes : r.luzCielo > 0 && r.nubes, `${S} I2 ${r.dentro ? 'a cubierto: ni luz de cielo ni nubes' : 'al aire: luz de cielo y nubes'} (${(+r.luzCielo).toFixed(2)}, ${r.nubes})`);
  ok(low ? !r.acabado && r.reflejo === null && (r.dentro || r.sombraSol === true) : r.sombraSol === null && (r.pulido === (r.reflejo !== null)), `${S} I2 ${low ? 'sin reflejo ni acabado, y la sombra del sol hecha' : 'reflejo solo en lo encerado'} (${r.sombraSol}, ${r.reflejo}, ${r.pulido})`);
  for (const [k, s] of Object.entries(r.sup)) { ok(Math.abs(s.dl) <= 12 && s.tono <= 0.04, `${S} I3 ${k}, con su color: ${s.sin} → ${s.con} (luz ${s.dl} %, tono ${s.tono})`); /* (el grano, respecto a su propia luz: una pared un 5 % más oscura tiene el mismo dibujo con un 5 % menos de diferencia) */ ok(s.vCon >= s.vSin * (1 + s.dl / 100) * 0.97, `${S} I3 ${k}, no más liso: ${s.vSin} → ${s.vCon}`); }
  ok(r.quemado < 6, `${S} I4 quemado, ${r.quemado} %`); ok(r.polvoSale && r.polvoSeVa && r.rastroSeVa, `${S} I5 el polvo sale (${r.polvoSale}) y se va (${r.polvoSeVa}); la estela se va (${r.rastroSeVa})`);
  ok(r.dentro ? !r.pajaros : r.pajaros?.cuantos >= 3 && r.pajaros.sitios > r.pajaros.cuantos && r.pajaros.vuelan === r.pajaros.cuantos && r.pajaros.vuelven && !r.pajaros.dentro && r.pajaros.salto < 26 && !r.pajaros.noche, `${S} I8 los pájaros: ${JSON.stringify(r.pajaros ?? null)}`);
  ok(r.dibujos[1] <= 4 && (!low || r.memoria <= 2), `${S} I6 ${r.dibujos[0]} dibujos, ${r.dibujos[1]} de lo añadido; ${r.memoria.toFixed(2)} MB`); if (quieto) ok(!r.mov, `${S} I7 menos movimiento: ${r.mov}`);
  { const B = r.bola; ok(B.n > 100 && B.min >= (low ? 2.6 : 3.6) && B.max <= 0.185 && B.salto < 0.2 && Math.abs(B.mano - 0.063) < 0.002 && B.luz, `${S} I9 la pelota: ${B.min} puntos lo menos (${B.donde}), ${(B.max * 100).toFixed(1)} cm lo más, ${(B.salto * 100).toFixed(1)} % de cambio por imagen, ${(B.mano * 100).toFixed(1)} cm en la mano${B.luz ? '' : ', sin luz propia'} (${B.n})`); }
  await cx.close();
}
await b.close(); console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores), 'tiempo', Math.round((Date.now() - T0) / 1000), 's'); process.exit(mal.length || errores.length ? 1 : 0);
