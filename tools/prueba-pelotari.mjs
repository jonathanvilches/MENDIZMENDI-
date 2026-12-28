// CREA TU PELOTARI (27 dic 2026). El autor, 24 dic: «¿Hay alguna opción de poder crear nuestro propio pelotari? … elegir la cara, el color del pelo, el color de
// las muñequeras»; «qué cabeza queremos, qué cara, si podemos personalizar el color, por ejemplo, de las muñequeras o de las zapatillas». Y al ver la primera
// prueba de las zapatillas, el 27: «Las zapatillas no cogen bien. Lo que es solo zapatillas. Revisa todo bien». Con la web compilada en el 5190, en el ordenador
// (1280 × 720, con ratón) y en el móvil, tumbado (844 × 390) y de pie (390 × 844), con el dedo, con dos perfiles en el dispositivo y jugando el segundo:
//  T1 · Ajustes › «Tu pelotari» abre la pantalla: las 22 caras y 8 colores de muñequeras, 8 de zapatillas y 8 de suela; marcado, lo que ya tenía (Iñigo y blanco);
//  T2 · al tocar una cara, un color de muñequeras, otro de zapatillas y otro de suela se guarda en el perfil que juega —con su número delante—, el del otro
//       perfil sigue igual y el pelotari cambia al momento. Se ve ENTERO Y EN 3D, con su modelo de la cancha (28 dic; el autor: «las muñequeras se tiñen solo una
//       parte», «Debería verse el jugador completo en 3D»): de la cabeza a los pies dentro del lienzo, y ocupando 8 de cada 10 partes de su alto; y cada
//       muñequera, entera del color: de lo que cambia al pintarla de otro color no queda ni un hueco blanco dentro (con la figura plana de antes, los bordes);
//  T7 · está en reposo, como en los videojuegos: se mueve —la cadera, más de 2 cm en ocho segundos— con los pies clavados —menos de medio centímetro—, y sus gestos son
//       apretarse los tacos y un golpe al aire, sin salirse del lienzo;
//  T9 · AL GIRARLO CON EL DEDO NO VIBRA (28 dic; el autor: «vibra un poco cuando lo giramos manualmente»): girándolo de lado a lado, dentro de su cuerpo ningún hueso
//       de las piernas ni del tronco da un tirón de más de 1 mm de una imagen a otra (antes, los pies se agarraban al suelo y se soltaban: hasta 42 mm); y al
//       arrastrar el dedo se ve por el otro lado. SIN=__giraFigura: como antes, tiene que salir MAL;
//  T8 · al cerrar no queda nada: ni el lienzo, ni la vuelta de dibujo, y los colores del modelo —que es el mismo del partido— como estaban;
//  T3 · la pantalla cabe: nada se sale de lado, cada cara y cada color miden 44 px o más y, en el móvil tumbado, las cuatro cosas que se eligen están a la vista
//       sin bajar;
//  T10 · los ocho colores, SIEMPRE EN UNA LÍNEA (28 dic, noche; el autor: «los colores que entren en una línea, no que entren en 2 líneas»), enteros y sin pisarse, en once tamaños de pantalla,
//       con el margen de la cámara del iPhone a los lados (con el juego de antes, a 844 × 390 con ese margen el último bajaba a otra línea);
//  T4 · al volver a entrar —desde «¿Quién juega?»—, sigue marcado lo elegido;
//  T5 · en el partido (ordenador), tu pelotari sale con esa cara —su modelo—, las muñequeras y las zapatillas de tu color, y el rival, con las suyas blancas;
//  Z1-Z4 · y el color de las zapatillas coge la zapatilla entera y solo la zapatilla, mirado punto a punto en el modelo (_zapa > 0 es «zapatilla»):
//       Z1 la mitad de abajo del pie —la suela y el cuerpo de la zapatilla—, entera: 99 de cada 100 puntos;
//       Z2 la lengüeta y los cordones —por delante del tobillo, entre el 62 % y el 78 % de la altura del pie y fuera de la pernera—, también: 8 de cada 10
//          (con la primera versión, que cortaba a una altura fija, ninguno: se quedaban blancos, lo que vio el autor);
//       Z3 nada del pantalón: por encima del pie, ningún punto; y por detrás, en el talón, la tela que cae por fuera entre el 56 % y el 75 % de la altura, tampoco
//          (con la versión de la altura fija, la franja de tela de debajo del 60 % cogía color; con la de los pesos de los huesos, un palmo de pantalón);
//       Z4 ni por delante: ningún punto de zapatilla por encima del 90 % de la altura del pie (hasta el 28 dic, en el pie derecho subía en pico hasta el 103 %: la
//          cuenta tomaba una arruga por el borde del bajo; el autor, con la foto: «No está bien»).
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5195 (el juego sin compilar) · FOTOS=carpeta (guarda capturas) · SIN_PARTIDO=1 (solo las pantallas) · SOLO=ordenador|tumbado|pie · SIN=__giraFigura
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const URL = process.env.URL || 'http://127.0.0.1:5190', FOTOS = process.env.FOTOS || '', mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const M = 'herripilota-';
for (const [nom, vw, vh, dedo, k] of [['ordenador', 1280, 720, false, 'ordenador'], ['móvil', 844, 390, true, 'tumbado'], ['móvil de pie', 390, 844, true, 'pie']]) {
  if (process.env.SOLO && process.env.SOLO !== k) continue;
  const falla = (t) => mal.push(`${nom}: ${t}`);
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: dedo, isMobile: dedo });
  const p = await ctx.newPage(); p.on('pageerror', e => errores.push(`${nom}: ${e.message.slice(0, 160)}`));
  await p.addInitScript(() => { if (sessionStorage.getItem('tp-sembrado')) return; sessionStorage.setItem('tp-sembrado', '1');
    localStorage.setItem('herripilota-lang', 'es'); localStorage.setItem('herripilota-mando-noofrecer', '1'); localStorage.setItem('herripilota-comentarios', 'no'); localStorage.setItem('herripilota-propia', '1');
    localStorage.setItem('herripilota-perfiles', JSON.stringify({ v: 1, activo: 2, lista: [{ id: 1 }, { id: 2 }] }));
    localStorage.setItem('herripilota-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } }));
    localStorage.setItem('herripilota-p2-perfil-v1', JSON.stringify({ v: 1, name: 'Jon', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } })); });
  if (process.env.SIN) await p.addInitScript((k) => { window[k] = 1; }, process.env.SIN);
  const toca = async (sel) => { const h = await p.waitForSelector(sel, { timeout: 20000, state: 'visible' }); await h.scrollIntoViewIfNeeded(); if (dedo) await h.tap(); else await h.click(); };
  const guardado = () => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('herripilota-')) o[k] = localStorage.getItem(k); } return o; });
  const marcado = () => p.evaluate(() => ({ cara: document.querySelector('.tp [data-cara][aria-checked=true]')?.dataset.cara || null, mu: document.querySelector('.tp [data-cual=munecas] [aria-checked=true]')?.dataset.col || null, za: document.querySelector('.tp [data-cual=zapas] [aria-checked=true]')?.dataset.col || null,
    caras: document.querySelectorAll('.tp [data-cara]').length, cmu: document.querySelectorAll('.tp [data-cual=munecas] [data-col]').length, cza: document.querySelectorAll('.tp [data-cual=zapas] [data-col]').length, csu: document.querySelectorAll('.tp [data-cual=suelas] [data-col]').length, su: document.querySelector('.tp [data-cual=suelas] [aria-checked=true]')?.dataset.col || null }));
  const listo = () => p.waitForFunction(() => document.querySelector('.tp-fig.listo:not(.carga) .p3d')?.__p3d?.fig, null, { timeout: 60000 }).then(() => true, () => false);
  await p.goto(URL + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForFunction(() => !document.querySelector('#hp-inicio.hp-carga') && !!document.querySelector('.hp-aj'), null, { timeout: 300000 }); await p.waitForTimeout(600);
  // T1
  await toca('.hp-aj'); await toca('.aj-hp [data-aj=pelotari]'); await p.waitForSelector('.tp [data-cara]', { timeout: 20000 }); await p.waitForTimeout(600);
  { const m = await marcado(); if (m.caras !== 22 || m.cmu !== 8 || m.cza !== 8 || m.csu !== 8) falla(`T1: se esperaban 22 caras y 8 + 8 + 8 colores, y hay ${m.caras}, ${m.cmu}, ${m.cza} y ${m.csu}`);
    if (m.cara !== 'inigo' || m.mu !== 'blanco' || m.za !== 'blanco' || m.su !== 'blanco') falla(`T1: sin haber elegido nada sale marcado ${JSON.stringify([m.cara, m.mu, m.za, m.su])}`); }
  if (!await listo()) { falla('T2: el pelotari en 3D no sale'); await ctx.close(); continue; }
  const figAntes = await p.evaluate(() => document.querySelector('.p3d').__p3d.id);
  if (FOTOS) await p.screenshot({ path: `${FOTOS}/pelotari-${nom}-1.png` });
  // T2
  await toca('.tp [data-cara=unai]'); await toca('.tp [data-cual=munecas] [data-col=rojo]'); await toca('.tp [data-cual=zapas] [data-col=amarillo]'); await toca('.tp [data-cual=suelas] [data-col=negro]'); await p.waitForTimeout(500); if (!await listo()) falla('T2: al cambiar de cara, el pelotari en 3D no llega');
  { const G = await guardado(); let A = {}, J = {}; try { A = JSON.parse(G[M + 'perfil-v1']); J = JSON.parse(G[M + 'p2-perfil-v1']); } catch (e) { /* se dice abajo */ }
    if (J.settings?.pelotari10 !== 'unai' || J.settings?.munecas !== 'rojo' || J.settings?.zapas !== 'amarillo' || J.settings?.suelas !== 'negro') falla(`T2: lo elegido no se ha guardado en el perfil que juega: ${JSON.stringify(J.settings)}`);
    if (A.settings?.pelotari10 || A.settings?.munecas || A.settings?.zapas || A.settings?.suelas || A.name !== 'Ane') falla(`T2: lo del otro perfil ha cambiado: ${JSON.stringify(A).slice(0, 160)}`);
    const v = await p.evaluate(() => { const v = document.querySelector('.p3d').__p3d, el = v.el; cancelAnimationFrame(v.raf); const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0;
      const dib = v.R.render.bind(v.R); let t = performance.now(), pinta = false; v.R.render = (a, c) => { if (pinta) dib(a, c); }; v.ultimo = t; v.tic = 1e9; v.tocado = true; v.giro = 0; v.vel = 0; const paso = (n, dibuja = true) => { for (let i = 0; i < n; i++) { pinta = dibuja && i === n - 1; t += 1000 / 60; v._vuelta(t); } };
      const W = el.width, H = el.height, lee = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(el, 0, 0); return g.getImageData(0, 0, W, H).data; };
      // (lo opaco es el cuerpo: la luz del suelo es transparente)
      const caja = (D) => { let a = W, b = -1, c = H, d = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (D[(y * W + x) * 4 + 3] > 235) { if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y; } return [a / W, b / W, c / H, d / H].map(q => +q.toFixed(3)); };
      paso(90); const cuerpo = caja(lee());
      // (las muñequeras: lo que cambia de rojo a verde; dentro de cada una, por filas, de un borde al otro)
      const U = []; v.fig.traverse(o => { for (const m of [].concat(o.material || [])) if (m?.userData?.camisetaU) U.push(m.userData.camisetaU); }); const u = U[0], col = (q) => q.value.toArray().map(x => +x.toFixed(3)), colores = { mu: col(u.uMzMuneca), za: col(u.uMzZapa), su: col(u.uMzSuela) };
      const rojo = lee(), era = U.map(q => q.uMzMuneca.value.clone()); for (const q of U) q.uMzMuneca.value.set('#1f9e55'); dib(v.escena, v.camara); const verde = lee(); U.forEach((q, i) => q.uMzMuneca.value.copy(era[i]));
      const cambia = (x, y) => { const k = (y * W + x) * 4; return Math.abs(rojo[k] - verde[k]) + Math.abs(rojo[k + 1] - verde[k + 1]) > 60; }; const lados = [[0, W >> 1], [W >> 1, W]].map(([a, b]) => { let n = 0, hueco = 0, blanco = 0, y0 = H, y1 = -1; for (let y = 0; y < H; y++) { let i = -1, f = -1, m = 0; for (let x = a; x < b; x++) if (cambia(x, y)) { if (i < 0) i = x; f = x; m++; } if (m < 3) continue; n += m; if (y < y0) y0 = y; y1 = y;
        for (let x = i; x <= f; x++) if (!cambia(x, y)) { hueco++; const k = (y * W + x) * 4, L = [rojo[k], rojo[k + 1], rojo[k + 2]]; if (Math.min(...L) > 150 && Math.max(...L) - Math.min(...L) < 40) blanco++; } } return { n, hueco, blanco, alto: (y1 - y0 + 1) / H }; });
      // (el reposo: ocho segundos; y los dos gestos)
      const hu = {}; v.fig.traverse(o => { if (o.isBone) hu[o.name.replace(/^.*?mixamorig:?/, '')] ??= o; }); const q = v.fig.position.clone(), va = {}; const mide = () => { for (const n of ['Hips', 'LeftFoot', 'RightFoot']) { hu[n].getWorldPosition(q); (va[n] ??= []).push(q.toArray()); } }; for (let i = 0; i < 240; i++) { paso(2, false); mide(); }
      const reposo = Object.fromEntries(Object.entries(va).map(([n, L]) => [n, +(100 * Math.hypot(...[0, 1, 2].map(k => Math.max(...L.map(x => x[k])) - Math.min(...L.map(x => x[k]))))).toFixed(2)]));
      const gestos = []; for (let g = 0; g < 2; g++) { v.gesto(); for (let i = 0; i < 60 && !v.rig.char.oneShot; i++) paso(1, false); const n = v.rig.char.oneShot?.name || ''; const c = [1, 0, 1, 0]; for (let i = 0; i < 12; i++) { paso(9); const d = caja(lee()); c[0] = Math.min(c[0], d[0]); c[1] = Math.max(c[1], d[1]); c[2] = Math.min(c[2], d[2]); c[3] = Math.max(c[3], d[3]); } paso(60, false); gestos.push({ n, c }); }
      // (y girándolo con el dedo, en reposo: los huesos dentro de su cuerpo)
      paso(150, false); const hs = Object.entries(hu).filter(([n]) => /^(Hips|Spine|Head|(Left|Right)(UpLeg|Leg|Foot|ToeBase))/.test(n)), LG = []; for (let i = 0; i < 240; i++) { const x = i - i % 2; v.giro = 1.4 * Math.sin(x / 60 * 3.2); paso(1, false); v.fig.updateMatrixWorld(true); const inv = v.fig.matrixWorld.clone().invert(); LG.push(hs.map(([, o]) => q.setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv).toArray())); }
      let vibra = [0, '']; hs.forEach(([n], j) => { for (let i = 2; i < LG.length; i++) { const d = 1000 * Math.hypot(...[0, 1, 2].map(k => LG[i][j][k] - 2 * LG[i - 1][j][k] + LG[i - 2][j][k])); if (d > vibra[0]) vibra = [+d.toFixed(2), n]; } });
      v.giro = 0; paso(1, false); const mirada = () => { const c = v.camara.position, f = v.fig.rotation.y; return Math.atan2(c.x, c.z) - f; }, m0 = mirada(), cj = el.getBoundingClientRect(), pt = (t, x) => el.dispatchEvent(new PointerEvent(t, { clientX: cj.left + x, clientY: cj.top + 60, pointerId: 77, bubbles: true })); pt('pointerdown', 20); pt('pointermove', 70); pt('pointermove', 120); paso(1, false); const gira = +(mirada() - m0).toFixed(3); v.agarre = null; v.vel = 0; v.giro = 0;
      window.__u239 = { U, v }; v.R.render = dib; window.requestAnimationFrame = raf; v.ultimo = performance.now(); v.raf = requestAnimationFrame(v._vuelta);
      return { id: v.id, cuerpo, colores, lados, reposo, gestos, vibra, gira, alto: el.clientHeight, rot: [...document.querySelectorAll('.tp-h small')].map(e => e.textContent), nom: document.querySelector('.tp-nom')?.textContent || '' }; });
    if (v.id !== 'pelotari_nuevo_chico3' || v.id === figAntes) falla(`T2: el pelotari no ha cambiado a la cara elegida (${figAntes} → ${v.id})`);
    if (v.alto < 280) falla(`T2: el pelotari tiene ${v.alto} px de alto: no se ve`);
    { const [a, b2, c, d] = v.cuerpo; if (a < 0.01 || b2 > 0.99 || c < 0.005 || d > 0.995 || d - c < 0.8) falla(`T2: el cuerpo no se ve entero, o se ve pequeño (de ${c} a ${d} del alto y de ${a} a ${b2} del ancho)`); }
    { const { mu, za, su } = v.colores; if (!(mu[0] > 0.5 && mu[1] < 0.1)) falla(`T2: las muñequeras no van de rojo (${mu})`); if (!(za[3] === 1 && za[0] > 0.7 && za[2] < 0.1)) falla(`T2: las zapatillas no van de amarillo (${za})`); if (!(su[3] === 1 && Math.max(su[0], su[1], su[2]) < 0.1)) falla(`T2: la suela no va de negro (${su})`); }
    v.lados.forEach((m, i) => { if (m.n < 20 || m.alto < 0.015) falla(`T2: la muñequera ${i ? 'de la derecha' : 'de la izquierda'} no se ve (${JSON.stringify(m)})`); else if (m.blanco > 0.03 * m.n || m.hueco > 0.12 * m.n) falla(`T2: la muñequera ${i ? 'de la derecha' : 'de la izquierda'} no coge entera el color (${JSON.stringify(m)})`); });
    if (v.reposo.Hips < 2 || v.reposo.Hips > 12) falla(`T7: en reposo la cadera se mueve ${v.reposo.Hips} cm en ocho segundos`); if (Math.max(v.reposo.LeftFoot, v.reposo.RightFoot) > 0.5) falla(`T7: en reposo se le van los pies (${v.reposo.LeftFoot} y ${v.reposo.RightFoot} cm)`);
    if (v.gestos.map(g => g.n).sort().join() !== 'HitFull,Tacos') falla(`T7: sus gestos son ${v.gestos.map(g => g.n).join(' y ')}`); for (const g of v.gestos) if (g.c[0] < 0.004 || g.c[1] > 0.996 || g.c[2] < 0.002 || g.c[3] > 0.998) falla(`T7: en «${g.n}» se sale del lienzo (${g.c})`);
    if (v.vibra[0] > 1) falla(`T9: al girarlo con el dedo le vibra el cuerpo (${v.vibra[1]}, ${v.vibra[0]} mm de una imagen a otra)`); if (Math.abs(v.gira) < 0.8 || Math.abs(v.gira) > 1.3) falla(`T9: arrastrando el dedo 100 px no se gira lo que toca (${v.gira} rad)`); console.log(`${nom}: girándolo, el que más se mueve, ${v.vibra[1]} ${v.vibra[0]} mm; con 100 px, ${v.gira} rad`);
    if (v.rot.join('|') !== 'Unai|Rojo|Amarillo|Negro') falla(`T2: los rótulos no dicen lo elegido: ${v.rot.join('|')}`);
    if (v.nom !== 'Jon') falla(`T2: el nombre que sale es «${v.nom}», no el del que juega`); }
  if (FOTOS) await p.screenshot({ path: `${FOTOS}/pelotari-${nom}-2.png` });
  // T3
  { const r = await p.evaluate((movil) => { const W = innerWidth, H = innerHeight, m = [], raiz = document.querySelector('.tp'); if (document.documentElement.scrollWidth > W + 1) m.push(`la página se sale de lado (${document.documentElement.scrollWidth} de ${W})`);
      for (const e of raiz.querySelectorAll('.tp-cara, .tp-col')) { const c = e.getBoundingClientRect(); if (c.width < 43.5 || c.height < 43.5) { m.push(`un botón de ${e.className} mide ${c.width.toFixed(0)} × ${c.height.toFixed(0)} px`); break; } }
      const op = raiz.querySelector('.tp-op'); op.scrollTop = 0;
      if (movil) for (const g of raiz.querySelectorAll('[role=radiogroup]')) { const c = g.getBoundingClientRect(); if (c.bottom > H + 1 || c.top < 0) m.push(`«${g.getAttribute('aria-label')}» no está a la vista sin bajar (de ${c.top.toFixed(0)} a ${c.bottom.toFixed(0)} en ${H})`); }
      const sel = raiz.querySelector('[data-cara][aria-checked=true]').getBoundingClientRect(), fila = raiz.querySelector('.tp-caras').getBoundingClientRect(); if (sel.left < fila.left - 2 || sel.right > fila.right + 2) m.push('la cara elegida no queda a la vista en su fila');
      return m; }, dedo); for (const t of r) falla(`T3: ${t}`); }
  if (k === 'tumbado') { const cdp = await ctx.newCDPSession(p);
    for (const [w, h, l] of [[844, 390, 47], [932, 430, 59], [740, 360, 40], [667, 375, 0], [640, 360, 0], [390, 844, 0], [360, 640, 0], [320, 568, 0], [768, 1024, 0], [1024, 600, 0], [1280, 720, 0]]) {
      await p.setViewportSize({ width: w, height: h }); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: l, right: l, top: 0, bottom: l ? 21 : 0 } }).catch(() => {}); await p.waitForTimeout(250);
      const r = await p.evaluate(() => [...document.querySelectorAll('.tp-cols')].map(c => { const B = [...c.querySelectorAll('.tp-col')].map(e => e.getBoundingClientRect()), C = c.getBoundingClientRect(), I = [...c.querySelectorAll('i')].map(e => e.getBoundingClientRect()); return { n: B.length, lineas: new Set(B.map(x => Math.round(x.top))).size, fuera: B.some(x => x.left < C.left - 1 || x.right > C.right + 1), pisa: I.some((x, i) => i && x.left < I[i - 1].right + 3), ancha: Math.min(...I.map(x => x.width)), redonda: I.every(x => Math.abs(x.width - x.height) < 1) }; }));
      for (const c of r) if (c.lineas !== 1 || c.n !== 8 || c.fuera || c.pisa || c.ancha < 17 || !c.redonda) { falla(`T10: a ${w} × ${h} los colores no van en una línea (${JSON.stringify(c)})`); break; } }
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: {} }).catch(() => {}); await cdp.detach(); await p.setViewportSize({ width: vw, height: vh }); await p.waitForTimeout(400); }
  // T4
  await toca('.tp [data-a=cerrar]'); await p.waitForTimeout(500);
  { const r = await p.evaluate(() => { const { U, v } = window.__u239; return { lienzos: document.querySelectorAll('.p3d').length, vivo: v.vivo, za: U[0].uMzZapa.value.w, su: U[0].uMzSuela.value.w, mu: U[0].uMzMuneca.value.toArray(), perdido: v.R.getContext().isContextLost() }; });
    if (r.lienzos || r.vivo || !r.perdido) falla(`T8: al cerrar queda el visor en marcha (${JSON.stringify(r)})`); if (r.za || r.su || r.mu[1] < 0.8) falla(`T8: al cerrar, el modelo se queda con tus colores (${JSON.stringify(r)})`); }
  await toca('.aj-hp [data-aj=perfiles]'); await toca('.pfh [data-pf=pelotari]'); await p.waitForSelector('.tp [data-cara]', { timeout: 20000 }); await p.waitForTimeout(500);
  { const m = await marcado(); if (m.cara !== 'unai' || m.mu !== 'rojo' || m.za !== 'amarillo' || m.su !== 'negro') falla(`T4: al volver a entrar sale marcado ${JSON.stringify([m.cara, m.mu, m.za, m.su])}`); }
  // T5 y Z1-Z3: en el partido
  if (!dedo && !process.env.SIN_PARTIDO) {
    await p.goto(URL + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForFunction(() => !document.querySelector('#hp-inicio.hp-carga'), null, { timeout: 300000 }); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
    await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
    await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 });
    const r = await p.evaluate(() => { const Ma = window.__game.pelotaMatch, out = {};
      // (la malla de los pies: de las del cuerpo, la que más puntos mueve con los huesos del pie)
      const delPie = (m) => { const g = m.geometry, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, pie = m.skeleton.bones.map(b => /Foot|ToeBase/.test(b.name)); let n = 0; for (let i = 0; i < SI.count; i += 7) { let s = 0; for (let k = 0; k < 4; k++) if (pie[SI.getComponent(i, k)]) s += SW.getComponent(i, k); if (s > 0.5) n++; } return n; };
      for (const quien of ['you', 'rival']) { const rig = Ma.o[quien].rig, o = out[quien] = { id: rig.id }; let malla = null, mejor = 0;
        rig.char.root.traverse(m => { for (const mt of [].concat(m.material || [])) { const U = mt?.userData?.camisetaU; if (U?.uMzMuneca && !o.mu) { o.mu = U.uMzMuneca.value.toArray().map(v => +v.toFixed(3)); o.za = U.uMzZapa.value.toArray().map(v => +v.toFixed(3)); o.su = U.uMzSuela.value.toArray().map(v => +v.toFixed(3)); } }
          if (m.isSkinnedMesh && m.geometry.attributes._zapa) { const n = delPie(m); if (n > mejor) { mejor = n; malla = m; } } });
        if (!malla) continue; const g = malla.geometry, P = g.attributes.position, ZA = g.attributes._zapa, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = P.count, pie = malla.skeleton.bones.map(b => /Foot|ToeBase/.test(b.name)), wp = new Float32Array(N), ys = [];
        for (let i = 0; i < N; i++) { let s = 0; for (let k = 0; k < 4; k++) if (pie[SI.getComponent(i, k)]) s += SW.getComponent(i, k); wp[i] = s; if (s > 0.5) ys.push(P.getY(i)); }
        ys.sort((a, c) => a - c); const y0 = ys[0], y1 = ys[Math.floor(ys.length * 0.999)], H = y1 - y0;
        // (el eje de cada pierna: el centro de sus puntos a la altura del tobillo; z hacia delante, hacia la puntera)
        let xm = 0, nx = 0; for (let i = 0; i < N; i++) if (wp[i] > 0.5) { xm += P.getX(i); nx++; } xm /= nx; const eje = [[0, 0, 0], [0, 0, 0]], punta = [0, 0];
        for (let i = 0; i < N; i++) { const y = P.getY(i); if (y > y1 - 0.12 * H && y < y1 + 0.36 * H) { const E = eje[P.getX(i) > xm ? 0 : 1]; E[0] += P.getX(i); E[1] += P.getZ(i); E[2]++; } } for (const E of eje) { E[0] /= E[2]; E[1] /= E[2]; }
        for (let i = 0; i < N; i++) if (wp[i] > 0.5) { const L = P.getX(i) > xm ? 0 : 1, dz = P.getZ(i) - eje[L][1]; if (Math.abs(dz) > Math.abs(punta[L])) punta[L] = dz; }
        const c = { z1: [0, 0], z2: [0, 0], z3a: [0, 0], z3b: [0, 0], pos: 0, tope: 0 };
        for (let i = 0; i < N; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), L = x > xm ? 0 : 1, f = (y - y0) / H, sg = Math.sign(punta[L]) || 1, del = (z - eje[L][1]) * sg, r = Math.hypot(x - eje[L][0], z - eje[L][1]), si = ZA.getX(i) > 0; if (si) { c.pos++; if (f > c.tope) c.tope = +f.toFixed(3); }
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
    if (!y.su || y.su[3] !== 1 || Math.max(y.su[0], y.su[1], y.su[2]) > 0.1) falla(`T5: tu suela no es negra (${JSON.stringify(y.su)})`);
    if (!ri.su || ri.su[3] !== 0) falla(`T5: el rival no lleva su suela (${JSON.stringify(ri.su)})`);
    if (!ri.za || ri.za[3] !== 0 || !ri.mu || !(ri.mu[0] > 0.85 && ri.mu[1] > 0.85 && ri.mu[2] > 0.8)) falla(`T5: el rival no lleva las suyas blancas (${JSON.stringify([ri.mu, ri.za])})`);
    for (const [quien, o] of [['tu pelotari', y], ['el rival', ri]]) { const c = o.c; if (!c) { falla(`Z: ${quien} no trae el dato de las zapatillas`); continue; }
      const pc = (v) => `${v[0]} de ${v[1]}`;
      if (c.z1[1] < 1500 || c.z1[0] < 0.99 * c.z1[1]) falla(`Z1 (${quien}): la mitad de abajo de la zapatilla no coge entera el color: ${pc(c.z1)} puntos`);
      if (c.z2[1] < 60 || c.z2[0] < 0.8 * c.z2[1]) falla(`Z2 (${quien}): la lengüeta y los cordones no cogen el color: ${pc(c.z2)} puntos`);
      if (c.z3a[1] < 300 || c.z3a[0] > 0) falla(`Z3 (${quien}): hay pantalón por encima del pie que coge el color: ${pc(c.z3a)} puntos`);
      if (c.z3b[1] < 100 || c.z3b[0] > 0.02 * c.z3b[1]) falla(`Z3 (${quien}): la tela que cae sobre el talón coge el color: ${pc(c.z3b)} puntos`);
      if (c.tope > 0.9 || c.tope < 0.6) falla(`Z4 (${quien}): el color de la zapatilla sube hasta el ${(100 * c.tope).toFixed(0)} % de la altura del pie`); }
    console.log('partido', JSON.stringify(r));
    if (FOTOS) { await p.evaluate(() => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch; rt.active = false; Ma.hud?.closePanel?.(); const c = Ma.o.you.rig.char, T = Ma.T, pos = c.root.getWorldPosition(new T.Vector3()), cam = Ma.cam;
        cam.position.set(pos.x + 0.9, pos.y + 0.45, pos.z - 0.9); cam.lookAt(pos.x, pos.y + 0.35, pos.z); cam.fov = 40; cam.updateProjectionMatrix(); G.scene.updateMatrixWorld(true); rt.renderer.render(G.scene, cam); }); await p.waitForTimeout(150); await p.screenshot({ path: `${FOTOS}/pelotari-partido.png` }); }
  }
  await ctx.close();
}
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(mal.length || errores.length ? 1 : 0);
