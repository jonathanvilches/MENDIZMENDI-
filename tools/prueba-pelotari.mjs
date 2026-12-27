// CREA TU PELOTARI (27 dic 2026). El autor, 24 dic: «¿Hay alguna opción de poder crear nuestro propio pelotari? … elegir la cara, el color del pelo, el color de
// las muñequeras»; «qué cabeza queremos, qué cara, si podemos personalizar el color, por ejemplo, de las muñequeras o de las zapatillas». Y al ver la primera
// prueba de las zapatillas, el 27: «Las zapatillas no cogen bien. Lo que es solo zapatillas. Revisa todo bien». Con la web compilada en el 5190, en el ordenador
// (1280 × 720, con ratón) y en el móvil tumbado (844 × 390, con el dedo), con dos perfiles en el aparato y jugando el segundo:
//  T1 · Ajustes › «Tu pelotari» abre la pantalla: las 22 caras, 8 colores de muñequeras y 8 de zapatillas; marcado, lo que ya tenía (Iñigo y blanco);
//  T2 · al tocar una cara, un color de muñequeras y otro de zapatillas se guarda en el perfil que juega —con su número delante—, el del otro perfil sigue igual,
//       la figura cambia a esa cara y enseña las muñequeras del color elegido, y al lado de los colores de las zapatillas se ven las zapatillas, de su color;
//  T3 · la pantalla cabe: nada se sale de lado, cada cara y cada color miden 44 px o más y, en el móvil tumbado, las tres cosas que se eligen están a la vista
//       sin bajar;
//  T4 · al volver a entrar —desde «¿Quién juega?»—, sigue marcado lo elegido;
//  T5 · en el partido (ordenador), tu pelotari sale con esa cara —su modelo—, las muñequeras y las zapatillas de tu color, y el rival, con las suyas blancas;
//  Z1-Z3 · y el color de las zapatillas coge la zapatilla entera y solo la zapatilla, mirado punto a punto en el modelo (_zapa > 0 es «zapatilla»):
//       Z1 la mitad de abajo del pie —la suela y el cuerpo de la zapatilla—, entera: 99 de cada 100 puntos;
//       Z2 la lengüeta y los cordones —por delante del tobillo, entre el 62 % y el 78 % de la altura del pie y fuera de la pernera—, también: 8 de cada 10
//          (con la primera versión, que cortaba a una altura fija, ninguno: se quedaban blancos, lo que vio el autor);
//       Z3 nada del pantalón: por encima del pie, ningún punto; y por detrás, en el talón, la tela que cae por fuera entre el 56 % y el 75 % de la altura, tampoco
//          (con la versión de la altura fija, la franja de tela de debajo del 60 % cogía color; con la de los pesos de los huesos, un palmo de pantalón).
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5195 (el juego sin compilar) · FOTOS=carpeta (guarda capturas) · SIN_PARTIDO=1 (solo las pantallas)
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const URL = process.env.URL || 'http://127.0.0.1:5190', FOTOS = process.env.FOTOS || '', mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const M = 'herripilota-';
for (const [nom, vw, vh, dedo] of [['ordenador', 1280, 720, false], ['móvil', 844, 390, true]]) {
  const falla = (t) => mal.push(`${nom}: ${t}`);
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: dedo, isMobile: dedo });
  const p = await ctx.newPage(); p.on('pageerror', e => errores.push(`${nom}: ${e.message.slice(0, 160)}`));
  await p.addInitScript(() => { if (sessionStorage.getItem('tp-sembrado')) return; sessionStorage.setItem('tp-sembrado', '1');
    localStorage.setItem('herripilota-lang', 'es'); localStorage.setItem('herripilota-mando-noofrecer', '1'); localStorage.setItem('herripilota-comentarios', 'no'); localStorage.setItem('herripilota-propia', '1');
    localStorage.setItem('herripilota-perfiles', JSON.stringify({ v: 1, activo: 2, lista: [{ id: 1 }, { id: 2 }] }));
    localStorage.setItem('herripilota-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } }));
    localStorage.setItem('herripilota-p2-perfil-v1', JSON.stringify({ v: 1, name: 'Jon', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } })); });
  const toca = async (sel) => { const h = await p.waitForSelector(sel, { timeout: 20000, state: 'visible' }); await h.scrollIntoViewIfNeeded(); if (dedo) await h.tap(); else await h.click(); };
  const guardado = () => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('herripilota-')) o[k] = localStorage.getItem(k); } return o; });
  const marcado = () => p.evaluate(() => ({ cara: document.querySelector('.tp [data-cara][aria-checked=true]')?.dataset.cara || null, mu: document.querySelector('.tp [data-cual=munecas] [aria-checked=true]')?.dataset.col || null, za: document.querySelector('.tp [data-cual=zapas] [aria-checked=true]')?.dataset.col || null,
    caras: document.querySelectorAll('.tp [data-cara]').length, cmu: document.querySelectorAll('.tp [data-cual=munecas] [data-col]').length, cza: document.querySelectorAll('.tp [data-cual=zapas] [data-col]').length }));
  await p.goto(URL + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForFunction(() => !document.querySelector('#hp-inicio.hp-carga') && !!document.querySelector('.hp-aj'), null, { timeout: 300000 }); await p.waitForTimeout(600);
  // T1
  await toca('.hp-aj'); await toca('.aj-hp [data-aj=pelotari]'); await p.waitForSelector('.tp [data-cara]', { timeout: 20000 }); await p.waitForTimeout(600);
  { const m = await marcado(); if (m.caras !== 22 || m.cmu !== 8 || m.cza !== 8) falla(`T1: se esperaban 22 caras y 8 + 8 colores, y hay ${m.caras}, ${m.cmu} y ${m.cza}`);
    if (m.cara !== 'inigo' || m.mu !== 'blanco' || m.za !== 'blanco') falla(`T1: sin haber elegido nada sale marcado ${JSON.stringify([m.cara, m.mu, m.za])}`); }
  const figAntes = await p.evaluate(() => document.querySelector('.tp-figura img')?.getAttribute('src') || '');
  if (FOTOS) await p.screenshot({ path: `${FOTOS}/pelotari-${nom}-1.png` });
  // T2
  await toca('.tp [data-cara=unai]'); await toca('.tp [data-cual=munecas] [data-col=rojo]'); await toca('.tp [data-cual=zapas] [data-col=amarillo]'); await p.waitForTimeout(500);
  { const G = await guardado(); let A = {}, J = {}; try { A = JSON.parse(G[M + 'perfil-v1']); J = JSON.parse(G[M + 'p2-perfil-v1']); } catch (e) { /* se dice abajo */ }
    if (J.settings?.pelotari10 !== 'unai' || J.settings?.munecas !== 'rojo' || J.settings?.zapas !== 'amarillo') falla(`T2: lo elegido no se ha guardado en el perfil que juega: ${JSON.stringify(J.settings)}`);
    if (A.settings?.pelotari10 || A.settings?.munecas || A.settings?.zapas || A.name !== 'Ane') falla(`T2: lo del otro perfil ha cambiado: ${JSON.stringify(A).slice(0, 160)}`);
    if (G[M + 'p2-pelotaris-nuevo-tuyo'] !== 'aspecto' || G[M + 'pelotaris-nuevo-tuyo']) falla(`T2: «salgo con mi cara» no se ha guardado solo para el que juega (${G[M + 'p2-pelotaris-nuevo-tuyo']} / ${G[M + 'pelotaris-nuevo-tuyo']})`);
    const v = await p.evaluate(() => { const im = document.querySelector('.tp-figura img'), mu = document.querySelector('.tp-mu'), cs = getComputedStyle(mu), r = im.getBoundingClientRect();
      return { src: im.getAttribute('src') || '', carga: im.complete && im.naturalWidth > 0, alto: r.height, mu: !mu.hidden && cs.display !== 'none', fondo: cs.backgroundColor, mascara: (cs.maskImage || cs.webkitMaskImage || 'none') !== 'none', mezcla: cs.mixBlendMode,
        rot: [...document.querySelectorAll('.tp-h small')].map(e => e.textContent), nom: document.querySelector('.tp-nom')?.textContent || '',
        zap: (() => { const z = document.querySelector('.tp-zap'), zi = z?.querySelector('img'), zo = z?.querySelector('i'), zc = zo && getComputedStyle(zo), zr = z?.getBoundingClientRect(); return z ? { carga: zi.complete && zi.naturalWidth > 0, alto: zr.height, fondo: !zo.hidden && zc.display !== 'none' ? zc.backgroundColor : '', mascara: (zc.maskImage || zc.webkitMaskImage || 'none') !== 'none', mezcla: zc.mixBlendMode, dentro: zr.right <= innerWidth + 1 && zr.bottom <= innerHeight + 1 && zr.top >= 0 } : null; })() }; });
    if (!v.zap || !v.zap.carga || v.zap.alto < 60 || !v.zap.dentro) falla(`T2: las zapatillas no se ven junto a sus colores (${JSON.stringify(v.zap)})`);
    else if (v.zap.fondo !== 'rgb(242, 194, 27)' || !v.zap.mascara || v.zap.mezcla !== 'multiply') falla(`T2: las zapatillas de la pantalla no salen del color elegido (${JSON.stringify(v.zap)})`);
    if (!v.src || v.src === figAntes || !v.carga) falla(`T2: la figura no ha cambiado a la cara elegida o no carga (${v.src.split('/').pop()})`);
    if (v.alto < 120) falla(`T2: la figura mide ${v.alto.toFixed(0)} px de alto: no se ve`);
    if (!v.mu || v.fondo !== 'rgb(217, 42, 50)' || !v.mascara || v.mezcla !== 'multiply') falla(`T2: la figura no enseña las muñequeras del color elegido (${JSON.stringify([v.mu, v.fondo, v.mascara, v.mezcla])})`);
    if (v.rot.join('|') !== 'Unai|Rojo|Amarillo') falla(`T2: los rótulos no dicen lo elegido: ${v.rot.join('|')}`);
    if (v.nom !== 'Jon') falla(`T2: el nombre que sale es «${v.nom}», no el del que juega`); }
  if (FOTOS) await p.screenshot({ path: `${FOTOS}/pelotari-${nom}-2.png` });
  // T3
  { const r = await p.evaluate((movil) => { const W = innerWidth, H = innerHeight, m = [], raiz = document.querySelector('.tp'); if (document.documentElement.scrollWidth > W + 1) m.push(`la página se sale de lado (${document.documentElement.scrollWidth} de ${W})`);
      for (const e of raiz.querySelectorAll('.tp-cara, .tp-col')) { const c = e.getBoundingClientRect(); if (c.width < 43.5 || c.height < 43.5) { m.push(`un botón de ${e.className} mide ${c.width.toFixed(0)} × ${c.height.toFixed(0)} px`); break; } }
      const op = raiz.querySelector('.tp-op'); op.scrollTop = 0;
      if (movil) for (const g of raiz.querySelectorAll('[role=radiogroup]')) { const c = g.getBoundingClientRect(); if (c.bottom > H + 1 || c.top < 0) m.push(`«${g.getAttribute('aria-label')}» no está a la vista sin bajar (de ${c.top.toFixed(0)} a ${c.bottom.toFixed(0)} en ${H})`); }
      const sel = raiz.querySelector('[data-cara][aria-checked=true]').getBoundingClientRect(), fila = raiz.querySelector('.tp-caras').getBoundingClientRect(); if (sel.left < fila.left - 2 || sel.right > fila.right + 2) m.push('la cara elegida no queda a la vista en su fila');
      return m; }, dedo); for (const t of r) falla(`T3: ${t}`); }
  // T4
  await toca('.tp [data-a=cerrar]'); await p.waitForTimeout(500); await toca('.aj-hp [data-aj=perfiles]'); await toca('.pfh [data-pf=pelotari]'); await p.waitForSelector('.tp [data-cara]', { timeout: 20000 }); await p.waitForTimeout(500);
  { const m = await marcado(); if (m.cara !== 'unai' || m.mu !== 'rojo' || m.za !== 'amarillo') falla(`T4: al volver a entrar sale marcado ${JSON.stringify([m.cara, m.mu, m.za])}`); }
  // T5 y Z1-Z3: en el partido
  if (!dedo && !process.env.SIN_PARTIDO) {
    await p.goto(URL + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForFunction(() => !document.querySelector('#hp-inicio.hp-carga'), null, { timeout: 300000 }); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
    await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
    await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 });
    const r = await p.evaluate(() => { const Ma = window.__game.pelotaMatch, out = {};
      // (la malla de los pies: de las del cuerpo, la que más puntos mueve con los huesos del pie)
      const delPie = (m) => { const g = m.geometry, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, pie = m.skeleton.bones.map(b => /Foot|ToeBase/.test(b.name)); let n = 0; for (let i = 0; i < SI.count; i += 7) { let s = 0; for (let k = 0; k < 4; k++) if (pie[SI.getComponent(i, k)]) s += SW.getComponent(i, k); if (s > 0.5) n++; } return n; };
      for (const quien of ['you', 'rival']) { const rig = Ma.o[quien].rig, o = out[quien] = { id: rig.id }; let malla = null, mejor = 0;
        rig.char.root.traverse(m => { for (const mt of [].concat(m.material || [])) { const U = mt?.userData?.camisetaU; if (U?.uMzMuneca && !o.mu) { o.mu = U.uMzMuneca.value.toArray().map(v => +v.toFixed(3)); o.za = U.uMzZapa.value.toArray().map(v => +v.toFixed(3)); } }
          if (m.isSkinnedMesh && m.geometry.attributes._zapa) { const n = delPie(m); if (n > mejor) { mejor = n; malla = m; } } });
        if (!malla) continue; const g = malla.geometry, P = g.attributes.position, ZA = g.attributes._zapa, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = P.count, pie = malla.skeleton.bones.map(b => /Foot|ToeBase/.test(b.name)), wp = new Float32Array(N), ys = [];
        for (let i = 0; i < N; i++) { let s = 0; for (let k = 0; k < 4; k++) if (pie[SI.getComponent(i, k)]) s += SW.getComponent(i, k); wp[i] = s; if (s > 0.5) ys.push(P.getY(i)); }
        ys.sort((a, c) => a - c); const y0 = ys[0], y1 = ys[Math.floor(ys.length * 0.999)], H = y1 - y0;
        // (el eje de cada pierna: el centro de sus puntos a la altura del tobillo; z hacia delante, hacia la puntera)
        let xm = 0, nx = 0; for (let i = 0; i < N; i++) if (wp[i] > 0.5) { xm += P.getX(i); nx++; } xm /= nx; const eje = [[0, 0, 0], [0, 0, 0]], punta = [0, 0];
        for (let i = 0; i < N; i++) { const y = P.getY(i); if (y > y1 - 0.12 * H && y < y1 + 0.36 * H) { const E = eje[P.getX(i) > xm ? 0 : 1]; E[0] += P.getX(i); E[1] += P.getZ(i); E[2]++; } } for (const E of eje) { E[0] /= E[2]; E[1] /= E[2]; }
        for (let i = 0; i < N; i++) if (wp[i] > 0.5) { const L = P.getX(i) > xm ? 0 : 1, dz = P.getZ(i) - eje[L][1]; if (Math.abs(dz) > Math.abs(punta[L])) punta[L] = dz; }
        const c = { z1: [0, 0], z2: [0, 0], z3a: [0, 0], z3b: [0, 0], pos: 0 };
        for (let i = 0; i < N; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), L = x > xm ? 0 : 1, f = (y - y0) / H, sg = Math.sign(punta[L]) || 1, del = (z - eje[L][1]) * sg, r = Math.hypot(x - eje[L][0], z - eje[L][1]), si = ZA.getX(i) > 0; if (si) c.pos++;
          if (wp[i] > 0.5 && f < 0.5) { c.z1[1]++; if (si) c.z1[0]++; }
          if (wp[i] > 0.5 && f > 0.62 && f < 0.78 && del > 0.55 * Math.abs(punta[L]) * 0.5 && r > 0.105) { c.z2[1]++; if (si) c.z2[0]++; }
          if (y > y1 + 0.02 * H && y < y1 + 0.36 * H) { c.z3a[1]++; if (si) c.z3a[0]++; }
          if (f > 0.56 && f < 0.75 && del < -0.02 && r > 0.045) { c.z3b[1]++; if (si) c.z3b[0]++; } }
        o.c = c; o.H = +H.toFixed(3); }
      return out; });
    const y = r.you, ri = r.rival;
    if (!/chico3/.test(y.id || '')) falla(`T5: tu pelotari no sale con la cara elegida (su modelo es ${y.id})`);
    if (!y.mu || !(y.mu[0] > 0.5 && y.mu[1] < 0.1 && y.mu[2] < 0.1)) falla(`T5: tus muñequeras no son rojas (${JSON.stringify(y.mu)})`);
    if (!y.za || y.za[3] !== 1 || !(y.za[0] > 0.7 && y.za[1] > 0.4 && y.za[2] < 0.1)) falla(`T5: tus zapatillas no son amarillas (${JSON.stringify(y.za)})`);
    if (!ri.za || ri.za[3] !== 0 || !ri.mu || !(ri.mu[0] > 0.85 && ri.mu[1] > 0.85 && ri.mu[2] > 0.8)) falla(`T5: el rival no lleva las suyas blancas (${JSON.stringify([ri.mu, ri.za])})`);
    for (const [quien, o] of [['tu pelotari', y], ['el rival', ri]]) { const c = o.c; if (!c) { falla(`Z: ${quien} no trae el dato de las zapatillas`); continue; }
      const pc = (v) => `${v[0]} de ${v[1]}`;
      if (c.z1[1] < 1500 || c.z1[0] < 0.99 * c.z1[1]) falla(`Z1 (${quien}): la mitad de abajo de la zapatilla no coge entera el color: ${pc(c.z1)} puntos`);
      if (c.z2[1] < 60 || c.z2[0] < 0.8 * c.z2[1]) falla(`Z2 (${quien}): la lengüeta y los cordones no cogen el color: ${pc(c.z2)} puntos`);
      if (c.z3a[1] < 300 || c.z3a[0] > 0) falla(`Z3 (${quien}): hay pantalón por encima del pie que coge el color: ${pc(c.z3a)} puntos`);
      if (c.z3b[1] < 100 || c.z3b[0] > 0.02 * c.z3b[1]) falla(`Z3 (${quien}): la tela que cae sobre el talón coge el color: ${pc(c.z3b)} puntos`); }
    console.log('partido', JSON.stringify(r));
    if (FOTOS) { await p.evaluate(() => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch; rt.active = false; Ma.hud?.closePanel?.(); const c = Ma.o.you.rig.char, T = Ma.T, pos = c.root.getWorldPosition(new T.Vector3()), cam = Ma.cam;
        cam.position.set(pos.x + 0.9, pos.y + 0.45, pos.z - 0.9); cam.lookAt(pos.x, pos.y + 0.35, pos.z); cam.fov = 40; cam.updateProjectionMatrix(); G.scene.updateMatrixWorld(true); rt.renderer.render(G.scene, cam); }); await p.waitForTimeout(150); await p.screenshot({ path: `${FOTOS}/pelotari-partido.png` }); }
  }
  await ctx.close();
}
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(mal.length || errores.length ? 1 : 0);
