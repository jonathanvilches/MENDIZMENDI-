// Prueba de LAS SOMBRAS (24 dic 2026; el autor: «jugando, la sombra del jugador de pelota se quedaba quieta en el suelo y el jugador seguía jugando. Por
// favor, estas cosas no pueden ocurrir»). En el móvil no hay sombras de verdad: cada figura de la cancha lleva un disco suave bajo el cuerpo y una sombra
// pequeña bajo cada pie, sueltos en la escena y colocados en cada imagen (actors/glbChar.js, _ponSombras; util/blob.js). Aquí se juega un partido en calidad
// de móvil —con sus saques, sus tantos, la repetición, el descanso y la pausa— y, imagen a imagen, se mira que cada sombra a la vista está debajo de su
// figura: el disco, a menos de 35 cm de su cadera; la de cada pie, a menos de 30 cm de ese pie. Y que ninguna figura a la vista en la cancha se queda sin disco.
// Uso: node tools/prueba-sombras.mjs   URL=http://127.0.0.1:5190 (la web compilada, por defecto); SEG=25: segundos de partido antes del descanso; VER=carpeta: deja capturas de la repetición.
//      Acaba con «mal [...]» y «errores [...]»: las dos listas tienen que salir vacías.
import { chromium } from 'playwright-core';
const BASE = process.env.URL || 'http://127.0.0.1:5190', SEG = +(process.env.SEG || 25), t0 = Date.now(), mal = [], errores = [];
const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); p.on('pageerror', e => errores.push(String(e.message).slice(0, 200)));
  await p.addInitScript(() => { for (const m of ['herripilota-', 'herrizherri-']) { localStorage.setItem(m + 'lang', 'es'); localStorage.setItem(m + 'mando-noofrecer', '1'); localStorage.setItem(m + 'comentarios', 'no');
    localStorage.setItem(m + 'perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } })); } });
  await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
  await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
  await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 });
  const calidad = await p.evaluate(() => ({ sombras: window.__rt?.renderer?.shadowMap?.enabled, q: window.__rt?.quality }));
  if (calidad.sombras) mal.push(`la prueba no está en calidad de móvil (sombras de verdad encendidas, calidad ${calidad.q}): no vale`);
  await p.evaluate(() => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game; rt.active = false; Ma.hud?.closePanel?.(); Ma.paused = false; g.autoplay = true; window.__repe = true; if (g.phase === 'intro') g.start(); window.__S = { n: 0, s: 0, mal: [], c: {}, peor: { disco: 0, pie: 0, suelto: 0 }, fases: {}, vistos: {}, rep: 0, caderas: [] }; });
  const paso = (N, modo) => p.evaluate(([N, modo]) => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, T = window.__THREE, D = window.__S, V = new T.Vector3(), W = new T.Vector3();
    const apunta = (k, t) => { D.c[k] = (D.c[k] || 0) + 1; if (D.mal.length < 12 && !D.mal.some(x => x.startsWith(k + ':') && D.c[k] > 3)) D.mal.push(`${k}: ${t}`); };
    const seVe = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    const quien = (raiz) => { for (const w of ['you', 'rival']) { const s = Ma.o[w]; if (s?.rig?.char?.root === raiz || s?.obj === raiz) return w; let en = false; s?.obj?.traverse?.(o => { if (o === raiz) en = true; }); if (en) return w; } return 'otra figura'; };
    for (let i = 0; i < N; i++) { if (Ma.hud?.panelEl && modo !== 'panel') Ma.hud.closePanel?.(); if (Ma.replay) D.rep++;
      rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); D.n++; D.s += 1 / 60; const fase = (Ma.replay ? 'repetición' : Ma.paused ? 'pausa' : g.phase); D.fases[fase] = (D.fases[fase] || 0) + 1;
      const esc = G.altScene || G.scene, discoDe = new Map(), pies = [];
      esc.traverse(o => { if (o.name === 'sombra-cuerpo' && o.figura) discoDe.set(o.figura, o); else if (o.name === 'sombra-pie' && o.figura) pies.push(o); });
      // (el disco de tu pelotari, el de los personajes del juego: va aparte)
      const yo = Ma.o.you, sb = yo?.sombra; D.vistos.discoTuyo = (D.vistos.discoTuyo || 0) + (sb && seVe(sb) ? 1 : 0);
      for (const w of ['you', 'rival']) { const c = Ma.o[w]?.rig?.char; if (!c || !seVe(c.root)) continue; const hip = c._sp?.B?.Hips; if (!hip) continue; hip.getWorldPosition(V);
        const discos = []; const d1 = discoDe.get(c.root); if (d1 && seVe(d1)) discos.push(d1); if (w === 'you' && sb && seVe(sb)) discos.push(sb);
        if (!discos.length && !(Ma.fp?.on)) apunta('sin disco', `${fase} t${D.s.toFixed(1)}: ${w} está a la vista y no tiene disco de sombra debajo`);
        for (const d of discos) { d.getWorldPosition(W); const h = Math.hypot(W.x - V.x, W.z - V.z); if (h > D.peor.disco) D.peor.disco = +h.toFixed(2); if (h > 0.35) apunta('disco', `${fase} t${D.s.toFixed(1)}: el disco de ${w} está a ${(h * 100).toFixed(0)} cm de su cadera`); } }
      // (y en general: cada disco a la vista —el de quien sea: jueces, botilleros, compañeros— tiene una figura encima, y tu pelotari no lleva dos)
      if (D.n % 30 === 1) { D.caderas = []; esc.traverse(o => { if (o.isBone && o.name.endsWith('Hips')) D.caderas.push(o); }); }
      { const cad = []; for (const h of D.caderas) if (seVe(h)) { h.getWorldPosition(V); cad.push([V.x, V.z]); }
        const dis = []; esc.traverse(o => { if (o.isMesh && o.name !== 'sombra-pie' && o.userData?.noShadow && o.renderOrder === 1 && o.geometry?.type === 'PlaneGeometry' && seVe(o)) dis.push(o); }); D.vistos.discos = (D.vistos.discos || 0) + dis.length;
        for (const d of dis) { d.getWorldPosition(W); let mn = 99; for (const [x, z] of cad) mn = Math.min(mn, Math.hypot(W.x - x, W.z - z)); if (mn < 90 && mn > D.peor.suelto) D.peor.suelto = +mn.toFixed(2);
          if (mn > 0.6) apunta('disco suelto', `${fase} t${D.s.toFixed(1)}: un disco de sombra en el suelo sin nadie encima (la figura más cercana, a ${mn > 90 ? 'ninguna' : (mn * 100).toFixed(0) + ' cm'})`); }
        const cY = Ma.o.you?.rig?.char, hY = cY?._sp?.B?.Hips; if (hY && seVe(cY.root)) { hY.getWorldPosition(V); let n = 0; for (const d of dis) { d.getWorldPosition(W); if (Math.hypot(W.x - V.x, W.z - V.z) < 0.6) n++; } if (n > 1) apunta('doble', `${fase} t${D.s.toFixed(1)}: tu pelotari lleva ${n} discos de sombra debajo`); } }
      for (const m of pies) { if (!seVe(m)) continue; D.vistos.pies = (D.vistos.pies || 0) + 1; const raiz = m.figura; let c = null; for (const w of ['you', 'rival']) if (Ma.o[w]?.rig?.char?.root === raiz) c = Ma.o[w].rig.char;
        if (!c) { if (!seVe(raiz)) apunta('huérfana', `${fase} t${D.s.toFixed(1)}: una sombra de pie a la vista de una figura que no se ve`); continue; }
        if (!seVe(raiz)) { apunta('huérfana', `${fase} t${D.s.toFixed(1)}: la sombra de un pie de ${quien(raiz)} se ve y él no`); continue; }
        const k = c._sp.m.indexOf(m), F = c._sp.B[(k === 0 ? 'Left' : 'Right') + 'Foot']; if (!F) continue; F.getWorldPosition(V); m.getWorldPosition(W); const h = Math.hypot(W.x - V.x, W.z - V.z); if (h > D.peor.pie) D.peor.pie = +h.toFixed(2);
        if (h > 0.30) apunta('pie', `${fase} t${D.s.toFixed(1)}: la sombra de un pie de ${quien(raiz)} está a ${(h * 100).toFixed(0)} cm de ese pie`); } }
    return { s: D.s, fase: g.phase, rep: !!Ma.replay, tantos: g.score.you + g.score.rival }; }, [N, modo]);
  // 1) el partido, a su aire, con la repetición después de cada tanto
  const VER = process.env.VER; let visto = 0, pelo = 0;   // (VER=carpeta: una captura de la repetición y otra del peloteo, para verlo)
  const foto = async (n) => { await p.evaluate(() => { const rt = window.__rt, Ma = window.__game.pelotaMatch; rt.renderer.render(rt.scene, Ma.cam || rt.camera); }); await p.screenshot({ path: `${VER}/sombras-${n}.jpg`, type: 'jpeg', quality: 85 }); };
  let r = { s: 0 }; while (r.s < SEG && Date.now() - t0 < 200000) { r = await paso(40); if (VER && r.rep && visto < 3) await foto('repe' + (++visto)); else if (VER && r.fase === 'rally' && !r.rep && !pelo && r.s > 6) { pelo = 1; await foto('peloteo'); } }
  // 2) y si no ha salido ninguna repetición, se pide una con lo que haya grabado
  if (!(await p.evaluate(() => window.__S.rep))) { await p.evaluate(() => window.__game.pelotaMatch.startReplay()); for (let i = 0; i < 12; i++) { r = await paso(40); if (!r.rep) break; } }
  // 3) el descanso: se pide, se gana un tanto y tu pelotari va a su silla, se sienta, llega su botillero y vuelve
  { const e = await p.evaluate(() => { const Ma = window.__game.pelotaMatch, g = Ma.game; if (Ma.replay) Ma.endReplay(); if (!g.pedido?.you) Ma.pideDescanso(); return { modo: g.mode, quedan: g.descansos?.you, pedido: !!g.pedido?.you, fase: g.phase }; }); if (process.env.LOG) console.log('descanso pedido', JSON.stringify(e)); }
  for (let i = 0, dado = false; i < 60 && Date.now() - t0 < 320000; i++) { r = await paso(40); const e = await p.evaluate(() => { const Ma = window.__game.pelotaMatch, g = Ma.game; return { f: g.phase, n: window.__S.fases.descanso || 0, rep: !!Ma.replay }; });
    if (e.n > 0 && e.f !== 'descanso') break;   // (ya ha pasado entero)
    if (!dado && !e.n && e.f === 'rally' && i > 2) { dado = true; await p.evaluate(() => { const g = window.__game.pelotaMatch.game; window.__repe = false; g.point('you', 'falta'); }); } }
  // 4) la pausa: se abre, pasan unas imágenes y se sigue
  await p.evaluate(() => document.querySelector('.pm-btn')?.click()); await p.waitForTimeout(300); await paso(20, 'panel'); await p.evaluate(() => document.querySelector('.pm-seguir')?.click()); await p.waitForTimeout(200); r = await paso(120);
  const D = await p.evaluate(() => window.__S);
  console.log(`${D.n} imágenes, ${D.s.toFixed(0)} s; por fase ${JSON.stringify(D.fases)}; tantos ${r.tantos}; imágenes de repetición ${D.rep}; el disco, como mucho a ${D.peor.disco} m de la cadera; la sombra del pie, a ${D.peor.pie} m; un disco cualquiera, a ${D.peor.suelto} m de la figura más cercana; vistos ${JSON.stringify(D.vistos)}; fallos ${JSON.stringify(D.c)}`);
  for (const m of D.mal) mal.push(m); if (!D.vistos.pies) mal.push('no se ha visto ninguna sombra de pie: la prueba no vale'); if (D.rep < 60) mal.push(`solo se han visto ${D.rep} imágenes de repetición: la prueba no vale`); if (!(D.fases.descanso > 120)) mal.push(`solo se han visto ${D.fases.descanso || 0} imágenes de descanso: la prueba no vale`);
  await p.close();
} catch (e) { mal.push('la prueba se ha cortado: ' + String(e.message).split('\n')[0].slice(0, 200)); }
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores.slice(0, 8))); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(mal.length || errores.length ? 1 : 0);
