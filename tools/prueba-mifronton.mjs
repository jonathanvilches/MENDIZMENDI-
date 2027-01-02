// EL FRONTÓN DE TU PUEBLO, EN PANTALLA (29 dic 2026; el autor: «que conforme vayamos ganando torneos podamos dar dinero al pueblo e ir mejorando poco a poco el frontón»; «puede variar desde el
// color de las paredes… Todo lo que veas que se pueda personalizar»). La cuenta, sin navegador, en tools/mifronton-datos.mjs; aquí, lo que se ve y se toca, como un jugador, en el móvil
// tumbado (844×390, con Alto contraste), bajo con la barra del navegador (740×330, en euskera), de pie (390×844) y en el ordenador (1280×720):
//  N1 · del menú se entra de un toque; la primera vez se elige el pueblo —uno de la lista o el que se escriba, con su tierra— y no se puede seguir sin él;
//  N2 · en la lista de cada grupo y en cada parte: todo a la vista o a un desplazamiento, 44 px o más, sin nada tapado, cada texto dentro de su sitio y legible, y nada se sale de lado;
//  N3 · tocar un nivel que no es tuyo lo enseña en la cancha sin cobrar; al volver atrás, la cancha es otra vez la tuya; «Hacer la obra» cobra lo que pone, una vez, y queda puesta;
//  N4 · lo que aún no se puede dice por qué: lo que va antes, o cuánto falta;
//  N5 · los colores cambian la cancha y se quedan;
//  N6 · lo que se juega en él (30 dic; el autor: «al principio ni eso, no se pueden jugar ni partidos de exhibición»): en el viejo, nada, y lo dice, con lo que falta; con las tres primeras obras, los partidos
//       de exhibición, y se anuncia: el partido es en ese frontón —con su largo, 30 m— y, al acabar, se vuelve a esta pantalla con la taquilla cobrada; dejarlo a medias no la cobra;
//  N8 · un campeonato («el frontón entrará dentro de los campeonatos… porque se pueda jugar en nuestro frontón, nos darán dinero»): con un frontón de valle, los cuartos del Manomanista son en él, lo dice la
//       pantalla del campeonato, y al acabar el partido sale lo que se cobra, una vez;
//  N9 · lo que se toca se ve al instante (30 dic 2026; el autor: «cuando tú seleccionas cualquier cosa, el color de la pared, si está techado de madera, lo que sea, va un poco lento»): cada color, y lo que solo
//       cambia de aspecto, repinta la cancha que hay, sin montar otra —con techo de madera y cerrado—, y queda igual que montada de nuevas; y lo que pide otra cancha no vuelve a compilar lo que ya
//       estaba compilado, ni para la imagen haciendo la sombra de los rincones;
//  N11 · y lo que pide otra cancha, lo justo (2 ene 2027; el autor: «Cuando escoges un acabado, una grada o lo que sea, tarda mucho en cargar… lo he probado en el Mac y aun así va lento»): el pueblo de
//       alrededor, que es el mismo, no se vuelve a pintar ni a subir a la tarjeta gráfica (lugar.js, lienzo), y no se espera una vuelta por cada material ya compilado (util/compilar.js);
//  N7 · al salir, el menú, y la hora, la cámara y el jugador, como estaban;
//  N10 · las pantallas gigantes (30 dic 2026; el autor: «no pintan nada esos marcadores. Como mucho puedes poner pantallas grandes… para ver las repeticiones… Pero el marcador ponlo como está en su sitio
//       de siempre»): el marcador, en el mismo sitio en el frontón viejo que en el mejor del mundo, y a la vista; las pantallas, por encima de la pared, ponen la repetición —lo mismo que se está viendo, del
//       derecho y con sus colores— mientras la hay y un rato después, y el resto del tiempo, el nombre del frontón: nunca el tanteo.
// Uso: node tools/prueba-mifronton.mjs   URL=http://127.0.0.1:5190 · SOLO=tumbado,bajo,pie,ordenador,partido,campeonato,rapido,pantallas · FOTOS=carpeta. Acaba con «mal []» y «errores []».
import { chromium } from 'playwright-core'; import fs from 'node:fs';
import { TAPADOS } from './tapados-pagina.mjs'; import { PARTES } from '../src/data/miFronton.js';
const URL = process.env.URL || 'http://127.0.0.1:5190', SOLO = (process.env.SOLO || '').split(',').filter(Boolean), FOTOS = process.env.FOTOS || '', mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const M = (t) => { mal.push(t); console.log('  MAL', t); }, bien = (t) => console.log('  ok', t);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const CASOS = [['tumbado', 844, 390, { accesible: '{"contraste":true}' }], ['bajo', 740, 330, { lang: 'eu' }], ['pie', 390, 844, {}], ['ordenador', 1280, 720, {}], ['partido', 844, 390, {}], ['campeonato', 844, 390, {}], ['rapido', 844, 390, {}], ['pantallas', 844, 390, { 'pelota-repe': '1' }]];
// (cada texto, dentro de su botón y sin cortar; y lo que se pulsa, de 44 px)
const MEDIDAS = () => { const r = document.querySelector('.mf-root:not(.out)') || document.querySelector('.lg-root:not(.out)'), out = [], W = innerWidth, H = innerHeight;
  for (const e of r.querySelectorAll('button, input')) { if (!e.getClientRects().length) continue; const q = e.getBoundingClientRect(), n = (e.getAttribute('aria-label') || e.textContent || e.className).trim().slice(0, 30);
    if (q.height < 43.5 || q.width < 43.5) out.push(`«${n}» mide ${Math.round(q.width)}×${Math.round(q.height)}`); if (q.left < -0.5 || q.right > W + 0.5) out.push(`«${n}» se sale de lado`);
    { const g = document.createRange(); g.selectNodeContents(e); const z = g.getBoundingClientRect(); if (e.tagName === 'BUTTON' && e.textContent.trim() && (z.right > q.right + 1 || z.left < q.left - 1)) out.push(`«${n}» no cabe en su botón`); } }
  for (const e of r.querySelectorAll('.pt-tit small, .pt-tit h2 span, .mf-pie b, .mf-pie span, .mf-tx')) { const q = e.getBoundingClientRect(); if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth) out.push(`«${e.textContent.slice(0, 40)}» cortado`); if (q.right > W || q.bottom > H + 0.5 || q.top < -0.5) out.push(`«${e.textContent.slice(0, 40)}» se sale`); }
  const s = [...r.querySelectorAll('.pt-tit small, .pt-tit h2 > *, .pt-der, .mf-tabs, .mf-l, .mf-cs, .pt-pie .c3-info, .pt-acc')].filter(e => e.getClientRects().length && e.getBoundingClientRect().height > 1).map(e => { const g = document.createRange(); g.selectNodeContents(e); return [String(e.className).split(' ')[0] || e.textContent.slice(0, 20), e.tagName === 'SMALL' ? g.getBoundingClientRect() : e.getBoundingClientRect(), !!e.closest('.pt-tit')]; });
  for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) { const [a, x, t1] = s[i], [c, y, t2] = s[j]; if (!(t1 && t2) && (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1.5 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1.5)) out.push(`${a} pisa ${c}`); }
  if (document.documentElement.scrollWidth > W + 1) out.push('la página se desplaza de lado'); return out; };

for (const [nom, w, h, ajustes] of CASOS) {
  if (SOLO.length && !SOLO.includes(nom)) continue; console.log(`— ${nom} (${w} × ${h})`);
  const tactil = w < 1000, ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: tactil, isMobile: tactil, locale: 'es-ES' }), p = await ctx.newPage(); p.setDefaultTimeout(90000);
  p.on('pageerror', e => { const t = `${nom}: ${String(e.message || e).slice(0, 260)}`; if (!errores.includes(t)) errores.push(t); });
  const nuevo = nom === 'tumbado' || nom === 'partido';   // (los demás entran con obra hecha: el techo, las gradas…)
  await p.addInitScript(({ ajustes, nuevo, valle, todo }) => { const L = localStorage; if (L.getItem('herripilota-perfil-v1')) return; for (const [k, v] of Object.entries({ lang: 'es', 'mando-noofrecer': '1', 'pelota-repe': '0', 'pelota-duracion': 'rapido', ...ajustes })) L.setItem('herripilota-' + k, v);
    const hecho = todo ? todo : valle ? { pared: 1, abajo: 1, numeros: 1, suelo: 1, contra: 1, grada: 1, marcador: 1 } : { medida: 1, pared: 2, abajo: 2, arriba: 1, numeros: 1, suelo: 2, contra: 2, grada: 2, asiento: 2, techo: 1, focos: 1 };
    L.setItem('herripilota-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', coins: nuevo ? 200 : 5000, seen: { heroBenat: true, dog: true }, settings: { quality: 'low', pelotari10: 'ane', ...(ajustes.contraste ? { contraste: true } : {}) }, ...(nuevo ? {} : { pelotari: { fronton: { pueblo: 'Leitza', tierra: 'atlantic', hecho } } }) })); }, { ajustes, nuevo, valle: nom === 'campeonato', todo: nom === 'pantallas' && Object.fromEntries(PARTES.map(P => [P.id, P.niveles.length - 1])) });
  const foto = (n) => FOTOS && p.screenshot({ path: `${FOTOS}/mf-${nom}-${n}.png` }), $ = (f, a) => p.evaluate(f, a);
  // (tocar de verdad, en el centro; si está más abajo en la lista, primero se trae)
  const toca = async (sel) => { const c = await $((sel) => { const e = [...document.querySelectorAll(sel)].filter(x => x.getClientRects().length).at(-1); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, sel);
    if (!c) { M(`${nom}: no hay «${sel}» que tocar`); return false; } if (tactil) await p.touchscreen.tap(...c); else await p.mouse.click(...c); await p.waitForTimeout(150); return true; };
  const montado = async () => { await p.waitForTimeout(140); await p.waitForFunction(() => document.querySelector('.mf-root')?.dataset.ve && !document.querySelector('.sport-bg.tapa') && !window.__rt?.holds, null, { timeout: 60000 }).catch(() => M(`${nom}: la cancha no acaba de montarse`)); };
  const est = () => $(() => { const P = JSON.parse(localStorage.getItem('herripilota-perfil-v1')), r = document.querySelector('.mf-root'); return { tx: P.coins, F: P.pelotari?.fronton || {}, ve: r?.dataset.ve || '', pie: r?.querySelector('.mf-pie')?.innerText.replace(/\s+/g, ' ') || '', obra: r && !r.querySelector('[data-a=obra]').hidden ? r.querySelector('[data-a=obra]').innerText.replace(/\s+/g, ' ') : '' }; });
  const mira = async (que) => { const v = [...await $(MEDIDAS), ...await $(TAPADOS)]; if (v.length) M(`N2 ${nom}, ${que}: ${[...new Set(v)].slice(0, 5).join(' · ')}`); };
  // (el partido, sin esperar al reloj: hasta que hay cancha, hasta el saque y, ganando, hasta el resumen)
  const corre = (s) => $((s) => { const rt = window.__rt, G = rt?.game; for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '.pel-toss-go']) { const e = document.querySelector(x); if (e && getComputedStyle(e).opacity !== '0') { e.click(); break; } } rt.active = false; try { for (let i = 0; i < s * 30; i++) rt.step(1 / 30, G, rt.input); } finally { rt.active = true; } }, s);
  const empieza = async () => { for (let i = 0; i < 240 && !(await $(() => !!window.__game?.pelotaMatch?.game)); i++) { await $(() => (document.querySelector('[data-pel-go]') || document.querySelector('.lg-root:not(.out):not(.mf-root) .c3-jugar') || document.querySelector('.lg-root:not(.out):not(.mf-root) [data-a=play]') || document.querySelector('.lg-root:not(.out):not(.mf-root) [data-a=ok]'))?.click()); await p.waitForTimeout(400); }
    return $(() => { const X = window.__game?.pelotaMatch; return X ? { largo: X.court?.obra?.largo, id: X.o?.realId || '' } : null; }); };
  const saca = async () => { for (let i = 0; i < 120 && !(await $(() => /^serve|rally/.test(window.__game?.pelotaMatch?.game?.phase || ''))); i++) { await corre(1); await p.waitForTimeout(50); } };
  const gana = async () => { await $(() => { const g = window.__game.pelotaMatch.game; g.autoplay = true; g.score.you = g.target - 1; const up = g.update.bind(g); g.update = (dt, inp) => { const ev = up(dt, inp); if (g.phase === 'rally' && (g.rally?.hits || 0) >= 2) { g.point('you', 'bote'); return g.events; } return ev; }; });
    for (let i = 0; i < 200 && !(await $(() => !!document.querySelector('[data-pel-cont]'))); i++) { await corre(1); await p.waitForTimeout(50); } await p.waitForTimeout(600); };
  try {
    await p.goto(URL + '/?app=pilota&q=low', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); await toca('.hp-jugar'); await p.waitForSelector('.pm-pant [data-a=miFronton]'); await p.waitForTimeout(1500);
    const antes = await $(() => { const G = window.__game; return { fov: G.camera.fov, hora: G.sky?.speed }; });
    if (nom === 'campeonato') {
      const T = () => $(() => { const A = JSON.parse(localStorage.getItem('herripilota-torneo-v1') || '{}'), k = Object.keys(A).find(x => !x.includes(':')); return { ronda: A[k]?.round, sedes: A[k]?.sedes, casa: A[k]?.casa }; }), tx = () => $(() => JSON.parse(localStorage.getItem('herripilota-perfil-v1')).coins), donde = () => $(() => document.querySelector('.tq-where')?.innerText || '');
      await toca('.pm-pant [data-a=torneo]');
      for (const [r, casa] of [[0, false], [1, true]]) {
        for (let i = 0; i < 60 && !(await donde()); i++) { await $(() => document.querySelector('.lg-root:not(.out) [data-a=ok]')?.click()); await p.waitForTimeout(400); } await p.waitForTimeout(700); const d = await donde(), t = await T(), a = await tx(); await foto(`campeonato-${r}`);
        if (t.sedes?.indexOf('mio') !== 1) M(`N8 los cuartos no son en tu frontón: ${JSON.stringify(t)}`); if (/tu frontón: leitza/i.test(d) !== casa) M(`N8 en la ronda ${r}, la pantalla dice «${d}»`);
        const m = await empieza(); if (!m) { M(`N8 ronda ${r}: el partido no empieza`); break; } if ((m.largo === 30 && /^mio/.test(m.id)) !== casa) M(`N8 ronda ${r}: la cancha es ${JSON.stringify(m)}`);
        await saca(); await corre(3); await p.waitForTimeout(1500); await foto(`campeonato-${r}-partido`); await gana(); await $(() => document.querySelector('[data-fp-ve]')?.click()); await p.waitForTimeout(500); await foto(`campeonato-${r}-final`);
        const z = await tx(), g = await T(), dice = await $(() => { const e = [...document.querySelectorAll('.fp-lleva span')].find(e => /tu frontón/i.test(e.textContent)); return e ? e.innerText.replace(/\s+/g, ' ') : ''; });
        if (casa ? !(g.casa?.tx >= 15) || z - a < g.casa.tx || !dice.includes(String(g.casa.tx)) : g.casa?.tx || dice) M(`N8 ronda ${r}: ${a} → ${z} txanponak, ${JSON.stringify(g.casa)}, y el final dice «${dice}»`); else if (casa) bien(`los cuartos, en tu frontón: ${g.casa.tx} txanponak; «${dice}»`);
        await $(() => document.querySelector('[data-pel-cont]')?.click()); await p.waitForFunction(() => !window.__game?.pelotaMatch, null, { timeout: 60000 }); await p.waitForTimeout(1500);
        for (let i = 0; i < 20 && !(await donde()); i++) { await $(() => (document.querySelector('.lg-root:not(.out) [data-a=ok]') || document.querySelector('.lg-root:not(.out) .c3-jugar'))?.click()); await p.waitForTimeout(600); if (await $(() => !!window.__game?.pelotaMatch)) break; } }
      await ctx.close(); continue;
    }
    if (nom === 'pantallas') await $(() => { const G = window.__game, monta = G.realVenue; G.realVenue = (F, como) => { const v = monta.call(G, F, como); window.__c = v.court; return v; }; });
    await toca('.pm-pant [data-a=miFronton]');
    if (nuevo) {
      await p.waitForSelector('.mf-pob'); await p.waitForTimeout(700); await mira('¿De qué pueblo eres?'); await foto('pueblo'); if (!(await $(() => document.querySelector('.mf-pant [data-a=ok]').disabled))) M(`N1 ${nom}: se puede seguir sin pueblo`);
      if (nom === 'partido') { await p.fill('.mf-in', 'Aldea Nueva'); await p.waitForTimeout(200); if (await $(() => document.querySelector('.mf-ti').hidden)) M('N1: con un pueblo escrito no pregunta la tierra'); await toca('.mf-ti [data-t=ribera]'); await mira('otro pueblo'); } else await toca('.mf-lp [data-n]');
      await toca('.mf-pant [data-a=ok]');
    }
    await p.waitForSelector('.mf-root .mf-p'); await montado(); await p.waitForTimeout(500);
    const E0 = await est(); if (!E0.ve) M(`${nom}: no se ve tu frontón`); if (nom === 'partido' && (E0.F.pueblo !== 'Aldea Nueva' || E0.F.tierra !== 'ribera')) M(`N1: el pueblo escrito no se guarda (${JSON.stringify(E0.F).slice(0, 120)})`);
    if (nuevo) { if (await $(() => document.querySelector('.mf-root [data-a=jugar]').getClientRects().length > 0)) M(`N6 ${nom}: en el frontón viejo ya se puede jugar`); if (!/todavía no se puede jugar.*exhibición/i.test(E0.pie)) M(`N6 ${nom}: en el viejo dice «${E0.pie}»`); }
    if (nom === 'rapido') {
      await $(() => { const G = window.__game, monta = G.realVenue, R = window.__rt.renderer; window.__mf = { n: 0, v: null, antes: new Set(R.info.programs.map(p => p.cacheKey)) };
        G.realVenue = (F, como) => { const v = monta.call(G, F, como), M = window.__mf; if (v.court !== M.c) { if (M.c) M.n++; M.c = v.court; } M.v = v; return v; };
        // (cómo ha quedado la cancha: el color de cada material y, de cada lienzo, cómo se pintó; lo que sale al azar —el grano, las matas— no se mira)
        window.__cuadro = () => { const L = []; window.__mf.c.group.traverse(o => { if (!o.isMesh || !o.visible || o.name === 'matas') return; for (const m of [o.material].flat()) if (m?.color) L.push(`${o.name}|${m.type}|${m.color.getHexString()}|${m.map ? 'l' : ''}|${(m.metalness ?? 0).toFixed(2)}`); if (o.instanceColor) L.push(`${o.name}|${[...o.instanceColor.array].slice(0, 60).map(x => x.toFixed(2)).join()}`); }); return L.sort().join('\n'); }; });
      const X = () => $(() => ({ n: window.__mf.n, prog: window.__rt.renderer.info.programs.length })), abre = async (g, id) => { await toca(`.mf-root [data-g=${g}]`); await toca(`.mf-root .mf-p[data-p=${id}]`); await montado(); };
      // ---- N11: otros focos, que no tocan el pueblo
      await abre('edificio', 'focos'); await toca('.mf-root .mf-n[data-n="2"]'); await montado(); await $(() => { const pon = window.setTimeout; window.__vueltas = 0; window.setTimeout = (f, ms, ...a) => { if (!ms) window.__vueltas++; return pon(f, ms, ...a); }; });
      for (const n of [0, 3]) { const n0 = (await X()).n; await $(() => { window.__vueltas = 0; }); await toca(`.mf-root .mf-n[data-n="${n}"]`); await montado();
        const r = await $(() => { const u = window.__mf.c.lugar?.userData, M = new Set(); window.__mf.c.group.traverse(o => { for (const m of [o.material].flat()) if (m) M.add(m); }); return { pinta: u?.nt ?? -1, ya: u?.ya ?? 0, vueltas: window.__vueltas, materiales: M.size }; });
        if ((await X()).n !== n0 + 1) M(`N11: cambiar los focos no monta otra cancha`); if (r.pinta !== 0 || r.ya < 20) M(`N11: al cambiar los focos se vuelven a pintar ${r.pinta} lienzos del pueblo (aprovecha ${r.ya})`);
        if (r.vueltas > r.materiales / 2) M(`N11: espera ${r.vueltas} vueltas para ${r.materiales} materiales ya compilados`); else bien(`otros focos: pinta ${r.pinta} lienzos del pueblo, aprovecha ${r.ya}; ${r.vueltas} vueltas para ${r.materiales} materiales`); }
      await toca('.mf-root .pt-atras'); await montado(); await toca('.mf-root .mf-at');
      // (lo que la vista previa deja para después —dónde se posan los pájaros y la sombra de los rincones: fronton.js, sigue—, ya hecho)
      const acabada = () => p.waitForFunction(() => !window.__mf.v.sitiosVa && !window.__mf.c.oclusionVa, null, { timeout: 30000 }).catch(() => M('N11: los pájaros o la sombra de los rincones no acaban de salir'));
      for (const techo of [1, 2]) {
        if (techo === 2) { await abre('edificio', 'techo'); await toca('.mf-root .mf-n[data-n="2"]'); await montado(); await toca('.mf-root [data-a=obra]'); await montado(); await toca('.mf-root .mf-at'); }
        for (const [g, id] of [['cancha', 'pared'], ['cancha', 'abajo'], ['cancha', 'arriba'], ['cancha', 'numeros'], ['cancha', 'contra'], ['gente', 'asiento'], ['edificio', 'focos']]) {
          await abre(g, id); const cs = await $(() => [...document.querySelectorAll('.mf-root .mf-c')].map(e => e.dataset.c)); if (!cs.length) { M(`N9 ${id}: sin colores que tocar`); await toca('.mf-root .mf-at'); continue; }
          let a = await X(), v = (await est()).ve; for (const c of [...cs.slice(1), cs[0]]) { await toca(`.mf-root .mf-c[data-c=${c}]`); await montado(); const e = await est(); if (e.ve === v) M(`N9 ${id}: el color «${c}» no llega a la cancha`); v = e.ve; }
          const z = await X(); if (z.n !== a.n) M(`N9 ${techo === 2 ? 'cerrado, ' : ''}${id}: cambiar de color monta otra cancha (${z.n - a.n} en ${cs.length} colores)`); await toca('.mf-root .mf-at'); }
        // (y repintada, igual que montada de nuevas: con los mismos colores)
        await acabada(); const rep = await $(() => window.__cuadro()), n0 = (await X()).n; await abre('cancha', 'medida'); await toca('.mf-root .mf-n[data-n="0"]'); await montado(); await toca('.mf-root .pt-atras'); await montado(); await acabada(); const nue = await $(() => window.__cuadro());
        if ((await X()).n !== n0 + 2) M(`N9: probar otra medida y volver monta ${(await X()).n - n0} canchas, no 2`); if (rep !== nue) { const A = rep.split('\n'), B = new Set(nue.split('\n')); M(`N9 ${techo === 2 ? 'cerrado: ' : ''}repintada no queda como montada de nuevas: ${A.filter(x => !B.has(x)).slice(0, 4).join(' · ')}`); } await toca('.mf-root .mf-at'); await foto('rapido-' + techo); }
      // (lo ya visto, ya compilado: ir y volver entre dos techos no hace programas nuevos)
      const techo = async (n) => { await toca(`.mf-root .mf-n[data-n="${n}"]`); await montado(); await p.waitForFunction(() => window.__mf.c.superficie?.uOclK.value === 1, null, { timeout: 30000 }).catch(() => { }); await p.waitForTimeout(800); };
      await abre('edificio', 'techo'); for (const n of [1, 0, 1]) await techo(n); const a = await $(() => window.__rt.renderer.info.programs.map(p => p.id)); await techo(0); await techo(1);
      const c = await $(() => ({ ids: window.__rt.renderer.info.programs.map(p => p.id), nuevos: window.__rt.renderer.info.programs.filter(p => !/ShaderMaterial$/.test(p.type)).map(p => [p.id, p.type]), va: !!window.__mf.c.oclusionVa, k: window.__mf.c.superficie.uOclK.value })); const mas = c.nuevos.filter(([i]) => !a.includes(i)); if (mas.length) M(`N9 volver a un techo ya visto compila ${mas.length} programas: ${mas.map(x => x[1]).join(', ')}`); if (c.va || c.k < 1) M(`N9 la sombra de los rincones no acaba de salir (${c.k})`);
      await $(() => document.querySelector('.mf-root .pt-atras').click()); await p.waitForTimeout(400); await $(() => document.querySelector('.mf-root .pt-atras')?.click()); await p.waitForTimeout(400); await $(() => document.querySelector('.mf-root .pt-atras')?.click()); await p.waitForSelector('.pm-pant', { timeout: 30000 }); await p.waitForTimeout(1500); const s = await $(() => window.__rt.renderer.info.programs.length); if (s > c.ids.length) M(`N9 al salir quedan ${s} programas de ${c.ids.length}`); else bien(`programas: ${c.ids.length} dentro, ${s} al salir`);
      await ctx.close(); continue;
    }
    if (nom === 'pantallas') {
      const sitio = () => $(() => { const c = window.__c, B = c.bigBoard; return { x: +B.position.x.toFixed(2), y: +B.position.y.toFixed(2), z: +B.position.z.toFixed(2), ve: B.visible, n: c.group.getObjectsByProperty('name', 'pantalla').length }; });
      const con = await sitio(); await foto('pantallas-0'); if (con.n !== 2 || !con.ve) M(`N10 con dos pantallas en obra salen ${con.n}, y el marcador ${con.ve ? 'se ve' : 'no se ve'}`);
      // (sin nada de lo que hay alrededor —ni pantallas, ni telón, ni palcos—, el marcador no se mueve de su sitio)
      await toca('.mf-root [data-g=gente]'); await toca('.mf-root .mf-p[data-p=pantallas]'); await montado(); await toca('.mf-root .mf-n[data-n="0"]'); await montado(); const sin = await sitio(); if (sin.n) M('N10 sin pantallas siguen saliendo'); if (sin.x !== con.x || sin.y !== con.y || sin.z !== con.z) M(`N10 el marcador cambia de sitio con las pantallas: ${JSON.stringify([sin, con])}`);
      await toca('.mf-root .pt-atras'); await montado(); await toca('.mf-root .mf-at'); await toca('.mf-root [data-a=jugar]'); if (!(await empieza())) throw new Error('el partido no empieza'); await saca(); await corre(1); await p.waitForTimeout(700);
      // (lo que ponen: la última foto guardada, leída de la tarjeta, contra la imagen del juego en ese momento)
      const pone = () => $(() => { const M = window.__game.pelotaMatch, P = M.court.pantallas; return { repe: !!M.replay, carta: P.U.uCarta.value, n: P.n }; }), antes = await pone(); if (antes.carta !== 1 || antes.n) M(`N10 jugando, las pantallas no están quietas: ${JSON.stringify(antes)}`);
      await $(() => { window.__repe = true; window.__game.pelotaMatch.game.autoplay = true; const P = window.__game.pelotaMatch.court.pantallas, foto = P.foto, cuadro = P.cuadro; window.__p = { peor: 0, n: 0, tope: 0, va: 0 };
        P.cuadro = function (r, rep, dt) { window.__p.va = rep ? 0 : window.__p.va + dt; cuadro.call(this, r, rep, dt); };
        P.foto = function (r) { foto.call(this, r); if (this.n % 10 !== 5) return; const g = r.getContext(), W = r.domElement.width, H = r.domElement.height, a = new Uint8Array(W * H * 4), b = new Uint8Array(this.w * this.h * 4), c = this.sitio(this.n - 1); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, a); r.readRenderTargetPixels(this.fotos, c.x * this.w, c.y * this.h, this.w, this.h, b);
          const C = this.E.uCorte.value, N = 8; let e = 0, giro = 0; const media = (d, w, h, x0, y0, x1, y1) => { const s = [0, 0, 0]; let n = 0; for (let y = Math.floor(y0 * h); y < y1 * h; y += Math.max(1, Math.floor(h / 100))) for (let x = Math.floor(x0 * w); x < x1 * w; x += Math.max(1, Math.floor(w / 180))) { const i = (y * w + x) * 4; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; } return s.map(v => v / n); };
          for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const L = (t, k) => (t - 0.5) * k + 0.5, A = media(a, W, H, L(i / N, C.x), L(j / N, C.y), L((i + 1) / N, C.x), L((j + 1) / N, C.y)), B = media(b, this.w, this.h, i / N, j / N, (i + 1) / N, (j + 1) / N), R = media(b, this.w, this.h, i / N, 1 - (j + 1) / N, (i + 1) / N, 1 - j / N); for (let k = 0; k < 3; k++) { e = Math.max(e, Math.abs(A[k] - B[k])); giro = Math.max(giro, Math.abs(A[k] - R[k])); } }
          window.__p.n++; window.__p.peor = Math.max(window.__p.peor, e); window.__p.tope = Math.max(window.__p.tope, giro); }; });
      for (let i = 0; i < 240 && !(await pone()).repe; i++) await corre(0.5); if (!(await pone()).repe) throw new Error('no llega ninguna repetición');
      let peor = 1; for (let i = 0; i < 400; i++) { const e = await pone(); if (!e.repe) break; if (e.n > 6) peor = Math.min(peor, e.carta); await p.waitForTimeout(150); } const V = await $(() => window.__p), tras = await pone();
      if (peor > 0.05) M(`N10 en la repetición, las pantallas siguen con el nombre (${peor.toFixed(2)})`); if (!V.n || V.peor > 14) M(`N10 lo que ponen no es lo que se ve: ${V.peor.toFixed(1)} de 255 en ${V.n} fotos`); if (V.n && V.tope < 14) M('N10 la medida no distingue una foto del revés'); if (tras.carta > 0.3) M(`N10 al acabar la repetición no la vuelven a pasar (${tras.carta.toFixed(2)})`);
      await foto('pantallas-1'); const t1 = Date.now(); while (Date.now() - t1 < 400000 && (await pone()).carta < 1 && (await $(() => window.__p.va)) < 16) await p.waitForTimeout(300); const luego = await pone();   // (en tiempo del juego: dos pases de 5,8 s como mucho. Con el reloj de la pared, en un ordenador cargado no daba tiempo y fallaba sin motivo. 30 dic 2026)
       if (luego.carta !== 1) M(`N10 las pantallas se quedan con la repetición puesta (${(await $(() => window.__p.va)).toFixed(1)} s de juego)`); else bien(`las pantallas: ${V.n} fotos iguales a lo que se ve (${V.peor.toFixed(1)} de 255), y después vuelve el nombre`);
      await ctx.close(); continue;
    }
    if (nom === 'partido') {
      for (const id of ['pared', 'abajo', 'numeros']) { await toca(`.mf-root .mf-p[data-p=${id}]`); await toca('.mf-root .mf-n[data-n="1"]'); await montado(); await toca('.mf-root [data-a=obra]'); await p.waitForTimeout(250); const e = await est(); if (id === 'numeros') { if (!/frontón de pueblo.*exhibición/i.test(e.pie)) M(`N6 al llegar a los partidos de exhibición dice «${e.pie}»`); await mira('ya se puede jugar'); await foto('sube'); } await montado(); await toca('.mf-root .mf-at'); }
      const e = await est(); if (!/partidos de exhibición.*para/i.test(e.pie)) M(`N6 con la lista delante dice «${e.pie}»`); await mira('la lista, con el partido'); await foto('lista');
    }
    if (nom !== 'partido') {
      // ---- N2: cada grupo y cada parte
      for (const g of ['cancha', 'gente', 'edificio']) { await toca(`.mf-root [data-g=${g}]`); await p.waitForTimeout(200); await mira(g); await foto(g);
        for (const id of await $(() => [...document.querySelectorAll('.mf-root .mf-p')].map(e => e.dataset.p))) { await toca(`.mf-root .mf-p[data-p=${id}]`); await mira(id); if (FOTOS && nom === 'ordenador') { await montado(); await p.waitForTimeout(1500); await foto(id); } await toca('.mf-root .mf-at'); } }
      // ---- N3: ver sin pagar, volver, y pagar
      await toca('.mf-root [data-g=cancha]'); await toca('.mf-root .mf-p[data-p=pared]'); const a = await est(), n = (a.F.hecho?.pared || 0) + 1; await toca(`.mf-root .mf-n[data-n="${n}"]`); await montado(); const c = await est();
      if (c.ve === a.ve) M(`N3 ${nom}: tocar otra pared no la enseña`); if (c.tx !== a.tx || (c.F.hecho?.pared || 0) !== n - 1) M(`N3 ${nom}: solo por mirarla se ha cobrado`); await mira('la obra a la vista'); await foto('prueba');
      await toca('.mf-root .pt-atras'); await montado(); const d = await est(); if (d.ve !== a.ve || d.obra) M(`N3 ${nom}: al volver atrás no queda la tuya`);
      await toca(`.mf-root .mf-n[data-n="${n}"]`); await montado(); const precio = +(await est()).obra.replace(/\D/g, ''); await toca('.mf-root [data-a=obra]'); await p.waitForTimeout(200); const e = await est(); if (await $(() => [...document.querySelectorAll('.mf-root .pt-acc button')].some(x => x.getClientRects().length))) M(`N3 ${nom}: hecha la obra sale otro botón en el mismo sitio (un segundo toque haría otra cosa)`);
      if (!precio || e.tx !== a.tx - precio || e.F.hecho?.pared !== n) M(`N3 ${nom}: la obra de ${precio} deja ${a.tx} en ${e.tx}, pared ${e.F.hecho?.pared}`); else bien(`obra de ${precio}: ${a.tx} → ${e.tx}`);
      // ---- N4: por qué no
      await toca('.mf-root [data-g=edificio]'); await toca('.mf-root .mf-p[data-p=calor]'); await toca('.mf-root .mf-n[data-n="1"]'); await p.waitForTimeout(100); await toca('.mf-root [data-a=obra]'); const f = await est();
      if (f.tx !== e.tx || f.F.hecho?.calor || !/techo|teilatu/i.test(f.pie)) M(`N4 ${nom}: la calefacción sin cerrar el frontón: «${f.pie}»`); await mira('por qué no'); await montado(); await foto('porque');
      if (nuevo) { await toca('.mf-root [data-g=gente]'); await toca('.mf-root .mf-p[data-p=grada]'); await toca('.mf-root .mf-n[data-n="1"]'); await p.waitForTimeout(100); await toca('.mf-root [data-a=obra]'); const g = await est(); if (g.tx !== e.tx || !/\d/.test(g.pie) || !/faltan/i.test(g.pie)) M(`N4 ${nom}: sin txanponak: «${g.pie}»`); }
      // ---- N5: los colores
      else { await montado(); await toca('.mf-root [data-g=cancha]'); await toca('.mf-root .mf-p[data-p=pared]'); await montado(); const x = await est(); await toca('.mf-root .mf-c[aria-checked=false]'); await montado(); const y = await est(); if (x.ve === y.ve || !y.F.color?.pared) M(`N5 ${nom}: el color no cambia la cancha`); await mira('con otro color'); await foto('color'); }
      // ---- N7: y fuera
      for (let i = 0; i < 4 && await $(() => !!document.querySelector('.mf-root:not(.out)')); i++) { await toca('.mf-root:not(.out) .pt-atras'); await p.waitForTimeout(350); }
      await p.waitForSelector('.pm-pant [data-a=miFronton]').catch(() => M(`N7 ${nom}: no se vuelve al menú`)); await p.waitForTimeout(800);
    } else {
      // ---- N6: un partido acabado y otro dejado a medias
      for (const [cual, acaba] of [['entero', true], ['a medias', false]]) {
        const a = await est(); await toca('.mf-root [data-a=jugar]');
        const m = await empieza(); if (!m) { M(`N6 ${cual}: el partido no empieza`); break; } if (m.largo !== 30) M(`N6 ${cual}: la cancha no es la de 30 metros (${JSON.stringify(m)})`);
        await saca(); await foto(`partido-${acaba ? 1 : 2}`);
        if (acaba) { await gana(); await $(() => document.querySelector('[data-pel-cont]')?.click());
        } else { await $(() => document.querySelector('.pm-btn')?.click()); await p.waitForTimeout(500); await $(() => document.querySelector('.pm-salir')?.click()); await p.waitForTimeout(600); await $(() => document.querySelector('[data-pel-yes]')?.click()); }
        await p.waitForSelector('.mf-root:not(.out) .mf-p, .mf-root:not(.out) .mf-n', { timeout: 60000 }).catch(() => M(`N6 ${cual}: al acabar no se vuelve a tu frontón`)); await montado(); await p.waitForTimeout(400); const z = await est(), extra = z.tx - a.tx; await foto(`vuelta-${acaba ? 1 : 2}`);
        if (acaba ? !/taquilla/i.test(z.pie) || extra < 5 : extra !== 0) M(`N6 ${cual}: la taquilla, «${z.pie}» y ${extra} txanponak`); else bien(`partido ${cual}: ${extra} txanponak, «${z.pie}»`);
      }
      for (let i = 0; i < 4 && await $(() => !!document.querySelector('.mf-root:not(.out)')); i++) { await toca('.mf-root:not(.out) .pt-atras'); await p.waitForTimeout(350); } await p.waitForSelector('.pm-pant [data-a=miFronton]').catch(() => M('N7 partido: no se vuelve al menú')); await p.waitForTimeout(800);
    }
    const q = await $(() => { const G = window.__game; return { fov: G.camera.fov, hora: G.sky?.speed, vista: !!G.camera.view?.enabled, cine: !!G.follow?.cinematic, luz: G.sky?.luzFoco || G.sky?.luzSala || G.sky?.flood || null }; }); if (q.fov !== antes.fov || q.hora !== antes.hora || q.vista || q.cine || q.luz) M(`N7 ${nom}: no queda como estaba ${JSON.stringify([antes, q])}`);
  } catch (e) { M(`${nom}: ${String(e.message || e).split('\n')[0].slice(0, 200)}`); await foto('fallo'); }
  await ctx.close();
}
await b.close(); console.log(`mal ${JSON.stringify(mal)}\nerrores ${JSON.stringify(errores)}\ntiempo ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(mal.length || errores.length ? 1 : 0);
