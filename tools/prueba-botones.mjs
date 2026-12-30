// Prueba de todos los botones del partido de pelota, con el dedo (844×390, el móvil tumbado) y con el ratón (1280×720): que cada
// botón se vea, que el dedo llegue a él y que haga lo que dice. El descanso en todos sus casos (saca el rival, sacas tú, con la pausa
// abierta, con el consejo del botillero), la pausa y cada una de sus filas, la pelota, los golpes y el esprint; y al final, un rato de
// partido tocando botones al azar, vigilando que nunca se quede parado sin nada que tocar ni con un menú abierto que no se ve.
// (El autor, 19 dic 2026: «el botón de los descansos no funcionaba y algún botón tampoco»; «que no vuelva a fallar nada». Se pasa
// antes de cada publicación, junto a carga-otro y juez-cerca-web.)
// Uso: node tools/prueba-botones.mjs [carpeta de fotos]   URL=http://127.0.0.1:5190 (la web compilada, por defecto); SOLO=dedo|raton;
//      AZAR=segundos de partido con toques al azar (60). Acaba con «mal [...]» (lo que no ha ido) y «errores [...]» (de la página).
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const OUT = process.argv[2] || '/tmp/prueba-botones', BASE = process.env.URL || 'http://127.0.0.1:5190', AZAR = +(process.env.AZAR || 60);
mkdirSync(OUT, { recursive: true });
const CONFIGS = [{ n: 'dedo', W: 844, H: 390, touch: true }, { n: 'raton', W: 1280, H: 720, touch: false }].filter(c => !process.env.SOLO || c.n === process.env.SOLO);
const mal = [], errores = [];
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

for (const C of CONFIGS) {
  const ctx = await b.newContext({ viewport: { width: C.W, height: C.H }, hasTouch: C.touch, isMobile: C.touch });
  const p = await ctx.newPage(); p.on('pageerror', e => errores.push(`${C.n}: ${e.message.slice(0, 200)}`));
  const M = (que) => mal.push(`${C.n}: ${que}`);
  const VISTO = {};   // (lo que se ha llegado a mirar: una regla que no ha visto nunca lo suyo no ha vigilado nada)
  await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0');
    window.__introDron = window.__entrada = window.__vs = window.__manos = true; });
  // (un partido libre, como lo empieza el autor: Jugar → Partido libre → al frontón)
  await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
  await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(2000);
  await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
  for (let i = 0; i < 400; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s); if (window.__game?.pelotaMatch?.game) return 'J'; if (q('[data-pel-go]')) q('[data-pel-go]').click(); else if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); return ''; }); if (e === 'J') break; await p.waitForTimeout(500); }
  if (!(await p.evaluate(() => !!window.__game?.pelotaMatch?.game))) { M('el partido no ha empezado'); await ctx.close(); continue; }

  // ---- ayudas ----
  const est = () => p.evaluate(() => { const Ma = window.__game.pelotaMatch, g = Ma?.game, h = Ma?.hud, hoja = h?.menuEl.querySelector('.pm-hoja'), cs = hoja && getComputedStyle(hoja);
    return { fase: g?.phase, saca: g?.server, quedan: g?.descansos?.you, pedido: !!g?.pedido?.you, menu: !!h?.menuEl.classList.contains('on'), menuVe: !!cs && cs.display !== 'none' && cs.visibility === 'visible',
      pausa: !!Ma?.paused, panel: !!h?.panelEl, ficha: !!Ma?.fichaOpen || !!document.querySelector('.pfx-x'), dialogo: !!document.getElementById('dialog'), repe: !!Ma?.replay,
      aviso: h?.root.querySelector('.pr-aviso.on')?.textContent || '', boton: h?.root.querySelector('.pr-desc')?.textContent || '', bola: !!h?.bolaEl.classList.contains('on'), vigia: (window.__errors || []).filter(x => /^pelota parada/.test(x)) }; });
  // (el partido en tiempo de juego, sin esperar al reloj: el ordenador de pruebas dibuja despacio)
  const corre = (seg) => p.evaluate((seg) => { const rt = window.__rt, G = rt.game; rt.active = false; const go = document.querySelector('[data-pel-go]'); if (go) go.click();
    const toss = document.querySelector('.pel-toss-go'); if (toss && getComputedStyle(toss).opacity !== '0') toss.click(); for (let i = 0; i < seg * 30; i++) rt.step(1 / 30, G, rt.input); rt.active = true; }, seg);
  const punto = (sel) => p.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find(x => x.getClientRects().length && getComputedStyle(x).visibility === 'visible'); if (!e) return null;
    const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, t = document.elementFromPoint(x, y);
    return { x, y, llega: !!t && (t === e || e.contains(t)), encima: t && !(t === e || e.contains(t)) ? `${t.tagName}.${String(t.className?.baseVal ?? t.className).slice(0, 40)}` : '' }; }, sel);
  const toca = async (x, y) => { if (C.touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(300); };
  // (toca un botón como lo haría el dedo, en su centro; si no se ve o algo lo tapa, va a la lista de lo que falla)
  const tapa = async (sel, que = sel) => { const r = await punto(sel); if (!r) { M(`${que}: no se ve`); return false; } if (!r.llega) { M(`${que}: el dedo no llega (encima: ${r.encima})`); return false; } await toca(r.x, r.y); return true; };
  const mantiene = async (sel, ms) => { const r = await punto(sel); if (!r?.llega) { M(`${sel}: no se puede mantener (${r ? r.encima : 'no se ve'})`); return null; }
    if (C.touch) { const cdp = await ctx.newCDPSession(p); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x, y: r.y, id: 7 }] }); await p.waitForTimeout(ms);
      const mid = await p.evaluate(() => { const I = window.__game.pelotaMatch.input; return { carga: I.charge?.kind || null, esprint: !!I.sprintOn }; }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach(); await p.waitForTimeout(80); return mid; }
    await p.mouse.move(r.x, r.y); await p.mouse.down(); await p.waitForTimeout(ms); const mid = await p.evaluate(() => { const I = window.__game.pelotaMatch.input; return { carga: I.charge?.kind || null, esprint: !!I.sprintOn }; });
    await p.mouse.up(); await p.waitForTimeout(80); return mid; };
  const saque = (quien, quedan) => p.evaluate(([quien, quedan]) => { const g = window.__game.pelotaMatch.game; g.pedido.you = false; if (quedan != null) g.descansos.you = quedan; g.server = quien; g.toServe(); }, [quien, quedan]);
  // (lo que nunca puede pasar: un menú abierto que no se ve, o el partido parado sin nada en pantalla que lo explique)
  const invariantes = async (donde) => { const s = await est();
    if (s.menu && !s.menuVe) M(`${donde}: el menú de pausa está abierto pero no se ve`);
    if (s.pausa && !s.menu && !s.panel && !s.ficha && !s.dialogo) M(`${donde}: partido en pausa sin menú ni ventana`);
    // (CADA BOTÓN DE ARRIBA, SOLO CUANDO TOCA —23 dic 2026; el autor: «Menú, pelota y reloj… la pelota solo quiero que salga cuando vamos a sacar, que
    // podamos elegir, que aparezca y ya está»—: con el tanto en juego, ni el reloj ni la pelota; y la pelota, solo antes de sacar tú)
    const v = await p.evaluate(() => { const g = window.__game.pelotaMatch?.game, ve = (q) => { const e = document.querySelector(q); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility === 'visible'; };
      return { fase: g?.phase || '', carrera: !!g?.runUp, saco: !!g && g.side(g.serverP?.() || g.server) === 'you', reloj: ve('.pr-desc'), bola: ve('.pr-bbtn') }; });
    if (v.fase === 'rally' && (v.reloj || v.bola)) M(`${donde}: con el tanto en juego se ve ${v.reloj ? 'el reloj' : 'la pelota'}`);
    if (v.bola && !(v.fase === 'serveWait' && v.saco && !v.carrera)) M(`${donde}: el botón de la pelota se ve sin estar esperando para sacar tú (fase ${v.fase}${v.carrera ? ', ya en carrera' : ''}${v.saco ? '' : ', saca el rival'})`);   // (24 dic: «solo cuando vamos a sacar»: ni en la carrera del saque)
    // (Y EN LA LÍNEA DEL MARCADOR —24 dic 2026; el autor: «El menú que has puesto con la pelota y el descanso no me gusta nada, es extremadamente
    // grande, no sigue nada la línea ni la identidad visual de los marcadores, del marcador contador»—: los botones de arriba, a la altura del marcador
    // en la pantalla y pegados uno a otro como sus casillas; nunca más anchos que él.
    // UN POCO MÁS GRANDES Y CON COLOR —el mismo día, por la tarde; el autor: «El menú y el descanso y la adición de pelotas puede ser un poquito más
    // grande y darle color. Todo en negro no queda muy bien»—: la regla de la mañana era «del mismo alto y con el fondo negro de las casillas». Ahora:
    // más altos que la barra del marcador —3 px o más— pero nunca más de un tercio (los de 46 px eran «extremadamente grandes»: 1,77 veces), y ninguno
    // negro ni gris: cada uno con un color de verdad)
    const L = await p.evaluate(() => { const ve = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility === 'visible', top = document.querySelector('.pel-top');
      if (!ve(top) || innerWidth < innerHeight) return null; const T = top.getBoundingClientRect();
      // (Y CADA UNO DEL SUYO, SIN RAYAS —28 dic 2026; el autor: «tiene líneas muy gruesas y debería diferenciarse de color tanto el menú como la pelota como los descansos»—: el menú y el
      // descanso iban los dos en violeta, y entre casilla y casilla —con alto contraste, alrededor— una raya blanca. El tono de cada uno, y si lleva degradado, borde o filo)
      const tono = (c) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c.backgroundColor); if (!m) return null; const [R, G, B] = m.slice(1).map(Number), M2 = Math.max(R, G, B), m2 = Math.min(R, G, B), d = M2 - m2; if (d < 40) return null; return (60 * (M2 === R ? ((G - B) / d + 6) % 6 : M2 === G ? (B - R) / d + 2 : (R - G) / d + 4)); };
      const raya = (c) => /inset/.test(c.boxShadow) || parseFloat(c.borderTopWidth) + parseFloat(c.borderLeftWidth) + parseFloat(c.borderRightWidth) + parseFloat(c.borderBottomWidth) > 0 ? 'una raya' : c.backgroundImage !== 'none' ? 'un degradado' : '';
      const color = (c) => { const m = [...((c.backgroundImage !== 'none' ? c.backgroundImage : '') + ' ' + c.backgroundColor).matchAll(/rgba?\((\d+),\s*(\d+),\s*(\d+)/g)].map(x => Math.max(+x[1], +x[2], +x[3]) - Math.min(+x[1], +x[2], +x[3])); return m.length ? Math.max(...m) : 0; };
      const B = [...document.querySelectorAll('.pel-rapidos .pr-b')].filter(ve).map(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { q: e.classList.contains('pm-btn') ? 'menú' : e.classList.contains('pr-desc') ? 'descanso' : 'pelota', x: r.left, y: r.top, w: r.width, h: r.height, color: color(c), tono: tono(c), raya: raya(c), anim: [e, e.closest('.pr-bola')].some(x => x && getComputedStyle(x).animationName !== 'none' && x.getAnimations().some(a => a.playState === 'running' && !/llama/.test(a.animationName || ''))) }; });   // (entrando —0,28 s, 8 px desde la izquierda—: la pelota lleva la entrada en su caja, .pr-bola, no en el botón)
      // (LA BARRA DEL SÚPER GOLPE, PEGADA A LA DEL NOMBRE —24 dic 2026; el autor: «puede estar adherida a la barra del nombre. Así queda todo muchísimo
      // más integrado y en bloque»—: flotaba 5 px por debajo, más corta que el nombre. Sin hueco con él, de su borde a la casilla de los tantos)
      const emo = document.querySelector('.ps-emo'), cab = document.querySelector('.pel-side[data-side=you] .ps-cab'), cif = cab?.querySelector('b'); let E = null;
      if (ve(emo) && cab && cif && getComputedStyle(emo).opacity === '1') { const r = emo.getBoundingClientRect(), k = cab.getBoundingClientRect(), n = cif.getBoundingClientRect(); E = { hueco: r.top - k.bottom, izq: r.left - k.left, der: r.right - n.left, h: r.height, abajo: r.bottom }; }
      // (Y CON ALTO CONTRASTE, TAMBIÉN DE COLORES —25 dic 2026; el autor, con una captura de su móvil: «Sigue saliendo mal el menú», «Sale negro», «Deberían ser de
      // colores»—: él juega con Ajustes › Alto contraste, y ahí el menú y el descanso seguían negros con un filo blanco; esta prueba solo miraba el juego sin
      // ese ajuste. Se pone un momento —sin la transición del color— y se mide lo mismo: ninguno en negro ni en gris)
      const tenia = document.body.classList.contains('alto-contraste'), Q = [...document.querySelectorAll('.pel-rapidos .pr-b')].filter(ve); for (const e of Q) e.style.transition = 'none'; document.body.classList.add('alto-contraste');
      const AC = Q.map(e => ({ q: e.classList.contains('pm-btn') ? 'menú' : e.classList.contains('pr-desc') ? 'descanso' : 'pelota', color: color(getComputedStyle(e)), tono: tono(getComputedStyle(e)), raya: raya(getComputedStyle(e)), pedido: e.classList.contains('pedido') })); if (!tenia) document.body.classList.remove('alto-contraste'); for (const e of Q) { void e.offsetWidth; e.style.transition = ''; }
      // (EL RELOJ Y SU NÚMERO, UNA SOLA COSA —28 dic 2026; el autor: «el icono del reloj y la numeración de tiempos debería ir juntos. Es un mismo bloque, pertenece a lo mismo»—: el
      // número iba en una casilla negra aparte y parecían dos botones. Sin fondo propio, pegado al reloj y del mismo color que él)
      let RN = null; { const d = document.querySelector('.pel-rapidos .pr-desc'), n = d?.querySelector('.pr-n'), s = d?.querySelector('svg'); if (ve(d) && s && n && n.getBoundingClientRect().width > 0 && !d.getAnimations().some(a => a.playState === 'running' && !/llama/.test(a.animationName || ''))) { const cn = getComputedStyle(n); RN = { fondo: cn.backgroundColor, hueco: n.getBoundingClientRect().left - s.getBoundingClientRect().right, color: cn.color, reloj: getComputedStyle(s.querySelector('circle')).fill }; } }
      return { T: { y: T.top, h: T.height, w: T.width }, B, E, AC, RN }; });
    if (L?.RN) { const R = L.RN; VISTO.relojNum = (VISTO.relojNum || 0) + 1; if (R.fondo !== 'rgba(0, 0, 0, 0)' || R.hueco > 8 || R.color !== R.reloj) M(`${donde}: el reloj y el número de descansos no van juntos en un solo bloque (el número, con fondo propio ${R.fondo}, a ${Math.round(R.hueco)} px y de color ${R.color}; el reloj, ${R.reloj})`); }
    if (L && L.B.length) { const r = (n) => Math.round(n * 10) / 10;
      for (const b of L.B) { if (b.h < L.T.h + 3 || b.h > L.T.h * 1.34) M(`${donde}: el botón de ${b.q} mide ${r(b.h)} px de alto y el marcador ${r(L.T.h)}: un poco más alto que él (de 3 px a un tercio más)`);
        if (Math.abs(b.y - L.T.y) > 1.5) M(`${donde}: el botón de ${b.q} está a ${r(b.y)} px de arriba y el marcador a ${r(L.T.y)}: van a la misma altura`);
        if (b.color < 70 && !b.anim) M(`${donde}: el botón de ${b.q} va en negro o en gris (su color más vivo se separa ${b.color} de 255): cada uno, con color`); }
      for (const b of L.AC || []) if (b.color < 70) M(`${donde}: con alto contraste, el botón de ${b.q} va en negro o en gris (su color más vivo se separa ${b.color} de 255): de colores también ahí`);
      for (const [X, c] of [[L.B.filter(b => !b.anim), ''], [L.AC || [], ' con alto contraste,']]) { for (const b of X) if (b.raya) M(`${donde}:${c} el botón de ${b.q} lleva ${b.raya}: liso, como las casillas del marcador`);
        for (let i = 0; i < X.length; i++) for (let j = i + 1; j < X.length; j++) { const d = X[i].tono == null || X[j].tono == null ? 0 : Math.abs(((X[i].tono - X[j].tono + 540) % 360) - 180); if (d < 35) M(`${donde}:${c} ${X[i].q} y ${X[j].q} van del mismo color (${Math.round(d)}° entre sus tonos): cada uno del suyo`); else VISTO.tonos = (VISTO.tonos || 0) + 1; } }
      // (los vecinos, los de verdad: si el de en medio está entrando o cambiando, con ese no se mide, pero tampoco se comparan los dos de los lados como si no estuviera. 29 dic 2026)
      const quietos = [...L.B].sort((a, b) => a.x - b.x); for (let i = 1; i < quietos.length; i++) if (!quietos[i].anim && !quietos[i - 1].anim && Math.abs(quietos[i].x - (quietos[i - 1].x + quietos[i - 1].w)) > 1) M(`${donde}: entre ${quietos[i - 1].q} y ${quietos[i].q} hay ${r(quietos[i].x - quietos[i - 1].x - quietos[i - 1].w)} px: van pegados, como las casillas del marcador`);
      const ancho = L.B.reduce((a, b) => a + b.w, 0); if (ancho > L.T.w * 0.75) M(`${donde}: los botones de arriba ocupan ${r(ancho)} px y el marcador ${r(L.T.w)}: nunca más de tres cuartos de él`); }
    if (L?.E) { const E = L.E, r = (n) => Math.round(n * 10) / 10; VISTO.emo = (VISTO.emo || 0) + 1;
      if (Math.abs(E.hueco) > 0.6) M(`${donde}: la barra del súper golpe está a ${r(E.hueco)} px de la barra del nombre: va pegada a ella, sin hueco`);
      if (Math.abs(E.izq) > 1 || Math.abs(E.der) > 1) M(`${donde}: la barra del súper golpe no va de punta a punta del nombre (${r(E.izq)} px por la izquierda, ${r(E.der)} hasta la casilla de los tantos)`);
      if (E.h < 4 || E.h > 8) M(`${donde}: la barra del súper golpe mide ${r(E.h)} px de alto: de 4 a 8`);
      const bajo = L.B.filter(b => !b.anim).map(b => b.y + b.h); if (bajo.length && Math.abs(bajo[0] - E.abajo) > 1.5) M(`${donde}: los botones de arriba acaban a ${r(bajo[0])} px y tu nombre con su barra a ${r(E.abajo)}: los dos bloques miden lo mismo`); }
    return s; };
  // (hasta que se juega de verdad: con la salida entera —la fila, el saludo, la espera a los comentaristas, que puede llegar a 24 s, y la
  // chapa— 40 s de juego no siempre bastan: el 20 dic la parte del ratón empezó a mirar botones con la chapa aún en el suelo. Hasta 120 s,
  // y además con los botones ya a la vista)
  for (let i = 0; i < 120; i++) { const s = await est(), listo = await p.evaluate(() => { const h = window.__game.pelotaMatch.hud?.root; return !!h && !h.classList.contains('sale') && !window.__game.pelotaMatch.cere; });
    if (/^serve|rally/.test(s.fase || '') && listo) break; await corre(1); }
  await p.waitForTimeout(500);

  // 1) cada botón que se ve, al alcance del dedo
  const lista = await p.evaluate(() => [...document.querySelectorAll('.pel-root button')].filter(x => x.getClientRects().length && getComputedStyle(x).visibility === 'visible' && !x.disabled).map(x => { const q = x.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return { c: String(x.className), llega: !!t && (t === x || x.contains(t)) }; }));
  for (const x of lista) if (!x.llega) M(`botón «${x.c}» tapado`);
  if (lista.length < 6) M(`solo se ven ${lista.length} botones en el partido`);
  await p.screenshot({ path: `${OUT}/${C.n}-0-partido.jpg`, type: 'jpeg', quality: 70 });
  // 1b) (23 dic 2026; el autor, con capturas del iPhone: «Falta poner rojo y azul en los pelotaris», «Los botones son muy pequeños», «La burbuja de
  // conversación se superpone») las cartas del sorteo, azul y colorada; en el móvil, los botones como en el FIFA —el de la esquina, grande; los otros tres, iguales, a su alrededor: «No, más grande el de sprint. Aplica una lógica como el FIFA», «mira la foto del mando»— y la burbuja del botillero
  // sin pisar ningún botón
  // (el sorteo no sale en las pruebas —match.js, vsThenPlay, navigator.webdriver—: se mira la regla, con dos cartas puestas como en él)
  { const so = await p.evaluate(() => { const h = document.createElement('div'); h.className = 'fp sorteo'; h.style.cssText = 'position:fixed;left:-999px;top:0';
      h.innerHTML = '<div class="pel-toss-p azul"><div class="gx-card azul t-plata"></div></div><div class="pel-toss-p rojo"><div class="gx-card rojo t-bronce"></div></div>'; document.body.appendChild(h);
      const c = [...h.querySelectorAll('.gx-card')].map(e => getComputedStyle(e).getPropertyValue('--c1').trim().toLowerCase()); h.remove(); return c; });
    if (so[0] !== '#2f74ff') M(`sorteo: la carta del azul no es azul (${so[0]})`); if (so[1] !== '#ee2b48') M(`sorteo: la carta del colorado no es colorada (${so[1]})`); }
  if (C.touch) {
    const t = await p.evaluate(() => Object.fromEntries(['hit', 'cut', 'dejada', 'sprint'].map(k => [k, Math.round(document.querySelector('.pel-root .pel-btns .pel-' + k)?.getBoundingClientRect().width || 0)])));
    // (como en el FIFA del móvil: el de la esquina —el ESPRINT—, el grande; los otros tres, iguales y más pequeños, a su alrededor, sin pisarse y sin irse lejos)
    if (Math.max(t.hit, t.cut, t.dejada) - Math.min(t.hit, t.cut, t.dejada) > 1) M(`GOLPE, CORTADA y DEJADA no miden lo mismo: ${t.hit}, ${t.cut}, ${t.dejada} px`);
    if (t.sprint < t.hit * 1.2 || t.sprint > t.hit * 1.6) M(`el ESPRINT mide ${t.sprint} px y los golpes ${t.hit}: el de la esquina, el grande —entre 1,2 y 1,6 veces— (el autor: «No, más grande el de sprint. Aplica una lógica como el FIFA»)`);
    if (t.hit < 66 || t.hit > 80 || t.sprint < 90 || t.sprint > 106) M(`tamaños fuera de lo del FIFA en el móvil: golpes ${t.hit} px (de 66 a 80), esprint ${t.sprint} (de 90 a 106)`);
    { const hu = await p.evaluate(() => { const c = (k) => { const q = document.querySelector('.pel-root .pel-btns .pel-' + k).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, q.width / 2]; }, B = { hit: c('hit'), cut: c('cut'), dejada: c('dejada'), sprint: c('sprint') };
        const h = (a, b) => Math.round(Math.hypot(B[a][0] - B[b][0], B[a][1] - B[b][1]) - B[a][2] - B[b][2]); return { 'esprint-golpe': h('sprint', 'hit'), 'esprint-cortada': h('sprint', 'cut'), 'esprint-dejada': h('sprint', 'dejada'), 'golpe-cortada': h('hit', 'cut'), 'dejada-cortada': h('dejada', 'cut'), encima: B.hit[1] < B.sprint[1] - B.sprint[2], izquierda: B.dejada[0] < B.sprint[0] - B.sprint[2] }; });
      for (const k of ['esprint-golpe', 'esprint-cortada', 'esprint-dejada']) if (hu[k] > 20 || hu[k] < 6) M(`del ESPRINT a ${k.split('-')[1]} hay ${hu[k]} px: entre 6 y 20 (el autor: «la separación entre los 4 es demasiada», «Mucho espacio entre botones, reduce»)`);
      for (const k of ['golpe-cortada', 'dejada-cortada']) if (hu[k] > 18 || hu[k] < 4) M(`entre ${k} hay ${hu[k]} px: entre 4 y 18`);
      if (!hu.encima || !hu.izquierda) M('el reparto no es el del FIFA: GOLPE encima del ESPRINT y DEJADA a su izquierda'); }
    for (let i = 0; i < 90; i++) { const f = (await est()).fase; if (f === 'serveWait' || f === 'point') break; await corre(0.25); }
    const miraBu = () => p.evaluate(async () => { const Ma = window.__game.pelotaMatch; document.querySelector('.bot-dice')?.remove(); Ma.o.onEvent?.({ type: 'botilleroDice', texto: 'Te ha dejado la pelota muerta. Tras tu golpe, un paso adelante, no atrás.' });
      await new Promise(r => setTimeout(r, 700)); const e = document.querySelector('.bot-dice'); if (!e) return { sale: false, fase: Ma.game.phase }; const r = e.getBoundingClientRect();
      const pisa = [...document.querySelectorAll('.pel-root .pel-btns .pel-btn')].filter(x => x.getClientRects().length && getComputedStyle(x).visibility === 'visible').map(x => [String(x.className).replace('pel-btn', '').trim().split(' ')[0], x.getBoundingClientRect()]).filter(([, q]) => q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top).map(([n]) => n);
      const fuera = r.left < 0 || r.right > innerWidth; e.remove(); return { sale: true, pisa, fuera, arriba: Math.round((document.querySelector('.pel-root .pel-btns')?.getBoundingClientRect().top ?? r.bottom) - r.bottom), r: [Math.round(r.left), Math.round(r.right), Math.round(r.width)] }; }), bu = await miraBu();
    // (y con el móvil de pie, que no queda hueco al lado de los botones: la burbuja, encima de ellos; y el aviso del descanso, entero en la pantalla y sin el consejo del saque debajo. 28 dic 2026)
    { await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500); const bp = await miraBu();
      if (bp.sale) { if (bp.pisa.length) M(`de pie, la burbuja del botillero pisa ${bp.pisa.join(', ')} (${bp.r.join(' ')})`); if (bp.fuera) M(`de pie, la burbuja del botillero se sale de la pantalla (${bp.r.join(' ')})`); if (bp.r[2] < 200) M(`de pie, la burbuja del botillero queda estrecha (${bp.r[2]} px)`); if (bp.arriba > 150) M(`de pie, la burbuja del botillero se queda a ${bp.arriba} px por encima de los botones, en medio del juego`); }
      const av = await p.evaluate(async () => { const H = window.__game.pelotaMatch.hud, D = 'Solo descansa quien gana el tanto. Llega con el próximo que ganes.'; H.avisoDesc('Descanso pedido', D); const t = document.querySelector('.pel-tip'), t0 = performance.now(); do await new Promise(r => setTimeout(r, 100)); while (performance.now() - t0 < 500 || (t && +getComputedStyle(t).opacity > 0.05 && performance.now() - t0 < 2500));   /* (el desvanecido dura 0,2 s, pero aquí un fotograma puede tardar más) */ const e = document.querySelector('.pr-aviso'), r = e.getBoundingClientRect(); const o = { r: [Math.round(r.left), Math.round(r.right)], fuera: r.left < 0 || r.right > innerWidth - 4, tip: t ? +getComputedStyle(t).opacity : 0 }; H.avisoDesc(''); return o; });
      if (av.fuera) M(`de pie, el aviso del descanso se sale de la pantalla (${av.r.join(' ')} de 390)`); if (av.tip > 0.05) M('con el aviso del descanso a la vista, el consejo del saque sigue debajo');
      await p.setViewportSize({ width: C.W, height: C.H }); await p.waitForTimeout(400); }
    if (!bu.sale) { if (/^(serveWait|point)$/.test(bu.fase)) M('la burbuja del botillero no sale'); else console.log(`  (la burbuja del botillero no se ha podido mirar: fase ${bu.fase})`); } else { if (bu.pisa.length) M(`la burbuja del botillero pisa ${bu.pisa.join(', ')} (${bu.r.join(' ')})`); if (bu.fuera) M(`la burbuja del botillero se sale de la pantalla (${bu.r.join(' ')})`); if (bu.r[2] < 200) M(`la burbuja del botillero queda estrecha (${bu.r[2]} px)`); } }

  // 2) descanso cuando saca el rival: queda pedido y lo dice; otra vez, se retira
  await saque('rival', 3); await p.waitForTimeout(300);
  await tapa('.pr-desc', 'descanso (saca el rival)'); let s = await est();
  if (!s.pedido) M('descanso con saque del rival: no queda pedido'); if (!/pedido/i.test(s.boton)) M(`descanso con saque del rival: el botón no dice que está pedido («${s.boton}»)`); if (!/próximo tanto/i.test(s.aviso)) M(`descanso con saque del rival: no dice cuándo llega («${s.aviso}»)`);   // (29 dic 2026: contesta el propio botón, y a su lado, cuándo)
  await p.screenshot({ path: `${OUT}/${C.n}-1-pedido.jpg`, type: 'jpeg', quality: 70 });
  await tapa('.pr-desc', 'descanso (retirar)'); s = await est(); if (s.pedido) M('descanso: al tocar otra vez no se retira'); if (!/quitado/i.test(s.aviso) || /pedido/i.test(s.boton)) M(`descanso retirado: no lo dice («${s.aviso}», botón «${s.boton}»)`);

  // 3) descanso cuando sacas tú: empieza ya; mientras dura, arriba no hay botones —ni menú ni reloj— y se sigue tocando (29 dic 2026); y si el partido
  // vuelve al saque sin avisar, el descanso también se cierra y los botones vuelven
  await saque('you', 3); await p.waitForTimeout(300);
  await tapa('.pr-desc', 'descanso (sacas tú)'); s = await est(); if (s.fase !== 'descanso') M(`descanso al sacar tú: no empieza (fase ${s.fase})`);
  await corre(2); for (const q of ['.pm-btn', '.pr-desc', '.pel-hit']) if (await punto(q)) M(`en el descanso, ${q} sigue a la vista`);
  await saque('you', 3); await corre(4); s = await invariantes('tras un descanso cortado'); if (s.dialogo) M('tras un descanso cortado, la charla del botillero sigue abierta'); for (const q of ['.pm-btn', '.pr-desc']) if (!(await punto(q))) M(`tras un descanso cortado, ${q} no vuelve`);

  // 4) descanso sin pausa: sale el consejo del botillero, se cierra tocándolo y se vuelve al saque
  await saque('you', 2); await p.waitForTimeout(300);
  await tapa('.pr-desc', 'descanso (con consejo)'); let vio = false;
  for (let i = 0; i < 16 && !vio; i++) { await corre(1); vio = (await est()).dialogo; }
  if (!vio) M('el consejo del botillero no sale en el descanso');
  else { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${C.n}-2-consejo.jpg`, type: 'jpeg', quality: 70 });
    // (LA CHARLA DEL DESCANSO: desde el 29 de diciembre de 2026, una banda abajo a todo lo ancho, sin esquinas redondas, con la foto del botillero de arriba abajo; el
    // autor: «no me gusta… una vez que pides el descanso, cómo está compuesto ese diseño». Al detalle y en todos los tamaños, tools/prueba-descanso.mjs)
    { const ch = await p.evaluate(() => { const d = document.getElementById('dialog'), f = d?.querySelector('.face'), h = d?.querySelector('h3'); if (!d || !f || !h) return null; const c = getComputedStyle(d), r = d.getBoundingClientRect();
        const pinta = c.backgroundImage !== 'none' || !/, 0\)$|transparent/.test(c.backgroundColor) || c.boxShadow !== 'none' || parseFloat(c.borderTopWidth) > 0;   // (la charla va sobre la banda y no pinta nada suyo: sin fondo, sin sombra y sin borde no hay esquinas que ver)
        return { radio: pinta ? parseFloat(c.borderTopLeftRadius) || 0 : 0, abajo: innerHeight - r.bottom, derecha: innerWidth - r.right, h: r.height, caraH: f.getBoundingClientRect().height }; });
      if (!ch) M('consejo: no se ha podido medir su ventana');
      else { if (ch.radio > 0.5) M(`consejo: la ventana lleva las esquinas redondas (${ch.radio} px)`); if (Math.abs(ch.abajo) > 1 || Math.abs(ch.derecha) > 1) M(`consejo: la banda no llega a los bordes (abajo ${ch.abajo}, derecha ${ch.derecha})`);
        if (ch.caraH < ch.h - 4) M(`consejo: la foto del botillero no va de arriba abajo de la banda (${Math.round(ch.caraH)} de ${Math.round(ch.h)} px)`); } }
    for (let k = 0; k < 10 && (await est()).dialogo; k++) { const r = await punto('#dialog'); if (!r) break; await toca(r.x, r.y); }
    if ((await est()).dialogo) M('la ventana del consejo no se cierra tocándola'); }
  await corre(4); s = await invariantes('tras el consejo'); if (s.fase === 'descanso') M('tras el consejo, el descanso no acaba');

  // 5) la pausa y sus filas
  await tapa('.pm-btn', 'pausa'); s = await invariantes('pausa'); if (!s.menu || !s.pausa) M('la pausa no se abre o no para el partido');
  // (la hoja de la pausa ocupa la pantalla: 24 dic 2026, un filtro de sombra en la barra de botones la encerraba en 196×30 px y la pausa ni se veía ni se cerraba)
  { const h = await p.evaluate(() => { const e = document.querySelector('.pel-menu.on .pm-hoja'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.width / innerWidth, r.height / innerHeight]; });
    if (!h || h[0] < 0.95 || h[1] < 0.95) M('la hoja de la pausa no ocupa la pantalla: ' + (h ? Math.round(h[0] * 100) + ' % de ancho y ' + Math.round(h[1] * 100) + ' % de alto' : 'no está')); }
  await p.screenshot({ path: `${OUT}/${C.n}-3-pausa.jpg`, type: 'jpeg', quality: 70 });
  const cam0 = await p.evaluate(() => document.querySelector('.pm-plano .pz-tx b')?.textContent); await tapa('.pm-plano', 'pausa · cámara');
  const cam1 = await p.evaluate(() => document.querySelector('.pm-plano .pz-tx b')?.textContent); if (cam0 === cam1) M('pausa · cámara: no cambia');
  await tapa('.pm-seguir', 'pausa · continuar'); s = await invariantes('tras continuar'); if (s.menu || s.pausa) M('pausa · continuar: no sigue el partido');
  if (await punto('.pm-btn') && (await tapa('.pm-btn', 'pausa (fichas)'))) {
    if (await punto('.pm-fichas')) { await tapa('.pm-fichas', 'pausa · fichas'); await p.waitForTimeout(500); s = await est(); if (!s.ficha) M('pausa · fichas: no se abre la ficha');
      else { await p.screenshot({ path: `${OUT}/${C.n}-4-ficha.jpg`, type: 'jpeg', quality: 70 }); await tapa('.pfx-x', 'ficha · cerrar'); await p.waitForTimeout(600); s = await invariantes('tras cerrar la ficha'); if (s.ficha) M('la ficha no se cierra'); if (s.pausa) M('tras cerrar la ficha, el partido sigue parado'); } }
    else await tapa('.pz-x', 'pausa · X');
  }
  // (cómo se golpea, los dibujos: guia.js; se abre con el partido parado y la equis lo sigue)
  if (await punto('.pm-btn') && (await tapa('.pm-btn', 'pausa (cómo se golpea)'))) { await tapa('.pm-guia', 'pausa · cómo se golpea'); await p.waitForTimeout(500); s = await est(); if (!s.panel) M('pausa · cómo se golpea: no se abre');
    else { if (!s.pausa) M('cómo se golpea: el partido no está parado'); await p.screenshot({ path: `${OUT}/${C.n}-4-guia.jpg`, type: 'jpeg', quality: 70 }); await tapa('.con-guia .pz-x', 'cómo se golpea · cerrar'); await p.waitForTimeout(600); s = await invariantes('tras cerrar cómo se golpea'); if (s.panel) M('cómo se golpea: no se cierra'); if (s.pausa) M('cómo se golpea: el partido sigue parado'); } }
  await tapa('.pm-btn', 'pausa (salir)'); await tapa('.pm-salir', 'pausa · salir'); await p.waitForTimeout(400);
  // (LA PREGUNTA DE SALIR, CON EL DISEÑO DE LA PAUSA —28 dic 2026; el autor: «en la pantalla de abandonar el partido todavía hay reglas antiguas que hay que corregir»—: el título iba en cursiva y, con alto
  // contraste, los dos botones sobre una franja morada. Se mira sin él y con él)
  for (const ac of [false, true]) { const v = await p.evaluate((ac) => { document.body.classList.toggle('alto-contraste', ac); const P = document.querySelector('.pel-panel'), ve = (e) => !!e && e.getClientRects().length > 0, T = P && [...P.querySelectorAll('h1,h2,h3,.pz-tit')].find(ve), Y = P?.querySelector('[data-pel-yes]'), N = P?.querySelector('[data-pel-no]'); if (!P || !T || !Y || !N) return null;
      const banda = []; for (const b of [Y, N]) for (let n = b.parentElement; n && n !== P; n = n.parentElement) { const c = getComputedStyle(n), m = /rgba?\(([^)]+)\)/.exec(c.backgroundColor), a = m ? +(m[1].split(/[\s,/]+/)[3] ?? 1) : 0; if (a > 0.05 || c.backgroundImage !== 'none' || parseFloat(c.borderTopWidth) > 0) banda.push(n.className || n.tagName); }
      const q = P.getBoundingClientRect(), fuera = [T, Y, N].some(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 0.5 || r.top < 0 || r.bottom > innerHeight + 0.5; }); return { cursiva: getComputedStyle(T).fontStyle, banda: [...new Set(banda)], fuera, casillas: P.querySelectorAll('.pz-lista > *').length, w: q.width }; }, ac), d = `pantalla de salir${ac ? ' (alto contraste)' : ''}`;
    if (!v) M(`${d}: no están su título y sus dos respuestas`); else { if (v.cursiva !== 'normal') M(`${d}: el título va en cursiva, como antes`); if (v.banda.length) M(`${d}: hay una franja o una caja detrás de los botones (${v.banda})`); if (v.fuera) M(`${d}: algo se sale de la pantalla`); if (v.casillas !== 2) M(`${d}: no son las dos casillas de la pausa (${v.casillas})`); } }
  await p.evaluate(() => document.body.classList.remove('alto-contraste'));
  if (!(await punto('[data-pel-no]'))) M('pausa · salir: no pregunta si quieres salir');
  else { await tapa('[data-pel-no]', 'salir · no'); await p.waitForTimeout(500); s = await invariantes('tras «no» a salir'); if (s.panel) M('salir · no: la ventana no se cierra'); if (s.pausa) M('salir · no: el partido sigue parado'); }

  // 6) la pelota: abre su lista y se cierra tocando fuera
  if (await punto('.pr-bbtn')) { await tapa('.pr-bbtn', 'pelota'); s = await est(); if (!s.bola) M('pelota: no abre su lista');
    await toca(C.W * 0.55, C.H * 0.32); s = await est(); if (s.bola) M('pelota: la lista no se cierra tocando fuera'); }

  // 7) los golpes y el esprint: cargan mientras se mantienen y se sueltan al levantar el dedo
  for (const [sel, k] of [['.pel-hit', 'hit'], ['.pel-dejada', 'drop'], ['.pel-cut', 'cut']]) { const mid = await mantiene(sel, 320); if (mid && mid.carga !== k) M(`${sel}: al mantenerlo no carga (${mid.carga})`);
    const fin = await p.evaluate(() => window.__game.pelotaMatch.input.charge?.kind || null); if (fin) M(`${sel}: al soltarlo se queda cargado (${fin})`); }
  { const mid = await mantiene('.pel-sprint', 320); if (mid && !mid.esprint) M('esprint: al mantenerlo no corre'); if (await p.evaluate(() => window.__game.pelotaMatch.input.sprintOn)) M('esprint: al soltarlo sigue corriendo'); }

  // 8) un rato de partido tocando botones al azar, como un jugador con prisa: nunca un menú que no se ve ni una pausa sin nada
  await p.evaluate(() => { const g = window.__game.pelotaMatch.game; g.autoplay = true; g.descansos.you = 3; });
  let semilla = C.n === 'dedo' ? 7 : 11; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  // (si el toque en la pausa cae en el mismo instante en que empieza a hablar tu botillero, o sale una ventana o la repetición, el botón ya no está y
  // el menú no se abre: es lo que tiene que pasar, no un fallo. Reproducido el 22 dic 2026 tocando justo en esa imagen)
  const tapada = async () => { const s = await est(); return !s.menu && (s.dialogo || s.panel || s.repe || s.ficha); };
  // (y si la repetición o el botillero empiezan entre mirar el partido y mirar el botón, tampoco: solo es un fallo si no se ve con el partido a la vista)
  const abrePausa = async (que) => { if (!(await punto('.pm-btn')) && (await tapada())) return false; return (await tapa('.pm-btn', que)) && !(await tapada()); };
  const acciones = [
    // (una sola mirada: el descanso está hasta que se saca; mirándolo dos veces, si entre una y otra se sacaba, «no se ve», y es lo que tiene que pasar)
    async () => { const r = await punto('.pr-desc'); if (!r) return; if (r.llega) await toca(r.x, r.y); else if (await punto('.pr-desc')) M(`azar · descanso: el dedo no llega (encima: ${r.encima})`); },
    async () => { if (await abrePausa('azar · pausa')) { await corre(1); await tapa(azar() < 0.5 ? '.pm-seguir' : '.pz-x', 'azar · cerrar la pausa'); } },
    async () => { if (await abrePausa('azar · pausa (cámara)')) { await tapa('.pm-plano', 'azar · cámara'); await tapa('.pm-seguir', 'azar · continuar'); } },
    // (la pelota solo está antes de sacar tú —el autor, 23 dic 2026: «que aparezca y ya está»—: si al ir a cerrarla ya ha empezado el saque, el botón se ha
    // ido con su lista, y está bien; lo que no puede es quedarse la lista abierta sin botón)
    async () => { if (await punto('.pr-bbtn')) { await tapa('.pr-bbtn', 'azar · pelota'); if (await punto('.pr-bbtn')) await tapa('.pr-bbtn', 'azar · pelota (cerrar)'); else if (await punto('.pr-bhoja')) M('azar · pelota: el botón se ha ido y su lista sigue abierta'); } },
    async () => { const r = await punto('#dialog'); if (r) await toca(r.x, r.y); },
  ];
  let parado = 0, faseAnt = '', igual = 0;
  for (let t = 0; t < AZAR; t += 1) {
    const s0 = await est();
    const libre = !s0.panel && !s0.repe && !s0.ficha;
    if (libre && !s0.dialogo && azar() < 0.3) await acciones[Math.floor(azar() * 4)]();
    if (s0.dialogo) await acciones[4]();
    await corre(1); const s1 = await invariantes(`azar ${t} s`);
    // (parado de verdad: en pausa sin menú, o la misma fase de descanso mucho más de lo que dura)
    parado = s1.pausa && !s1.menu && !s1.panel && !s1.ficha && !s1.dialogo ? parado + 1 : 0; if (parado === 3) M(`azar ${t} s: el partido se ha quedado parado`);
    igual = s1.fase === faseAnt && s1.fase === 'descanso' ? igual + 1 : 0; faseAnt = s1.fase; if (igual === 40) M(`azar ${t} s: el descanso no acaba`);
    if (s1.menu) await tapa('.pm-seguir', 'azar · continuar (menú abierto)');
  }
  await p.screenshot({ path: `${OUT}/${C.n}-5-azar.jpg`, type: 'jpeg', quality: 70 });
  // (lo que haya tenido que arreglar el vigía del partido también cuenta: si salta, algo se ha atascado)
  for (const v of (await est()).vigia) M(`vigía: ${v.slice(0, 160)}`);
  if (!VISTO.relojNum) M('el reloj con su número de descansos no se ha visto ni una vez: su regla no ha mirado nada');
  if (!VISTO.emo) M('la barra del súper golpe no se ha visto ni una vez en todo el partido: su regla no ha mirado nada');
  console.log(C.n, 'hecho');
  await ctx.close();
}
await b.close();
console.log('mal', JSON.stringify(mal, null, 1));
console.log('errores', JSON.stringify(errores.slice(0, 8)));
