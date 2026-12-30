// EL CAMPEONATO DE PAREJAS SE JUEGA SIEMPRE (29 dic 2026; el autor: «el campeonato de parejas debe estar accesible y se tiene que poder jugar en todo momento»). Un
// jugador nuevo, sin nada guardado, en el móvil tumbado y tocando de verdad en el centro de cada cosa:
//  · P1 «Parejas» está en la primera pantalla de «Jugar», a la vista y sin candado, y también en «Campeonatos»;
//  · P2 de un toque se entra, y de ahí al partido: los cuatro pelotaris en la cancha, y juegas tú;
//  · P3 se gana la jornada, se cierra el juego y, al volver, sigue en la jornada siguiente;
//  · P4 la final, por parejas: se gana y sales campeón;
//  · P5 en el descanso, tu compañero y tú sentados y tu botillero hablándoos: las tres cabezas a la vista por encima de la banda, y la otra pareja, fuera del plano. (Las sillas
//    se ponían cuando los compañeros aún no habían llegado de la red: el tuyo se quedaba de pie en la cancha; y al botillero se le cortaba la cabeza.)
//  · P6 lo que señala a tu pelotari está siempre encima de SU cabeza, al sacar y jugando, y no hay nada más flotando por la cancha. (Era un cono rosa puesto donde el juego te
//    cuenta, no donde está tu cuerpo: al sacar te caía encima de la cintura.)
// Uso: node tools/prueba-parejas.mjs [carpeta de fotos]   PARTE=1 (P1 a P3), 2 (P4) o 3 (P5 y P6)   URL=http://127.0.0.1:5190 (la web compilada). Acaba con «mal []» y «errores []».
import { chromium } from 'playwright-core'; import { mkdirSync, readFileSync, rmSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
const OUT = process.argv[2] || '/tmp/prueba-parejas', BASE = process.env.URL || 'http://127.0.0.1:5190', PARTE = process.env.PARTE || '', PAG = BASE + (/:5190/.test(BASE) ? '/herri-pilota/?q=low' : '/?app=pilota&q=low'), t0 = Date.now(); mkdirSync(OUT, { recursive: true });
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const abre = async (guardado = {}) => {
  const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('pageerror', e => errores.push(String(e.message).slice(0, 200)));
  await p.addInitScript((g) => { if (localStorage.getItem('prueba-lista')) return; localStorage.setItem('prueba-lista', '1'); for (const [k, v] of Object.entries({ 'herripilota-lang': 'es', 'herripilota-mando-noofrecer': '1', 'herripilota-comentarios': 'no', 'herripilota-pelota-repe': '0', ...g })) localStorage.setItem(k, v); }, guardado);
  return p;
};
const espera = (p, f, ms, arg) => p.waitForFunction(f, arg, { timeout: ms, polling: 200 }).then(() => true, () => false), foto = (p, n) => p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 72 }).catch(() => { });
// (un toque de verdad, en el centro; si algo lo tapa, se dice qué)
const toca = async (p, q, d) => { const r = await p.evaluate((q) => { const e = [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).pop(); if (!e) return null; const c = e.getBoundingClientRect(), x = c.left + c.width / 2, y = c.top + c.height / 2, z = document.elementFromPoint(x, y); return { x, y, ok: !!z && (e.contains(z) || z.contains(e)), tapa: z?.className?.toString().slice(0, 60) || z?.tagName || 'fuera de la pantalla' }; }, q); if (!r) { if (d) M(`${d}: no está`); return false; } if (!r.ok) { if (d) M(`${d}: lo tapa ${r.tapa}`); return false; } await p.touchscreen.tap(r.x, r.y); return true; };
const entra = async (p) => { await p.goto(PAG, { timeout: 90000 }); await p.waitForSelector('.hp-jugar', { timeout: 90000 }); await espera(p, () => !document.querySelector('#hp-inicio.hp-carga'), 90000); await p.waitForTimeout(900); await toca(p, '.hp-jugar', 'el botón de la portada'); await p.waitForSelector('.pm-pant', { timeout: 90000 }); await espera(p, () => !document.getElementById('hp-inicio'), 30000); await p.waitForTimeout(900); };
const corre = (p, seg) => p.evaluate((seg) => { const rt = window.__rt, G = rt?.game; if (!rt || !G) return; for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '.pel-toss-go']) { const e = document.querySelector(x); if (e && getComputedStyle(e).opacity !== '0') { e.click(); break; } } rt.active = false; try { for (let i = 0; i < seg * 30; i++) rt.step(1 / 30, G, rt.input); } finally { rt.active = true; } }, seg);
const est = (p) => p.evaluate(() => { const Ma = window.__game?.pelotaMatch, g = Ma?.game; return { fase: g?.phase || '', salida: !!Ma?.cere || !!Ma?.hud?.root?.classList.contains('sale'), resumen: !!document.querySelector('[data-pel-cont]'), partido: !!g }; });
// (de la pantalla del campeonato al partido, tocando el botón que manda en cada una; y del saque al final, ganando)
const juega = async (p, d, solo) => {
  for (let i = 0; i < 160; i++) { if (await p.evaluate(() => !!window.__game?.pelotaMatch?.game)) break; for (const q of ['[data-pel-go]', '.lg-root:not(.out) .c3-jugar', '.lg-root:not(.out) [data-a=play]', '[data-a=ok]']) if (await toca(p, q)) break; await p.waitForTimeout(500); }
  let ok = false; for (let i = 0; i < 200 && !ok; i++) { const s = await est(p); ok = /^serve|rally/.test(s.fase) && !s.salida; if (!ok) { await corre(p, 1); await p.waitForTimeout(40); } }
  if (!ok) { await foto(p, d + '-atasco'); M(`${d}: no se llega al saque`); return false; }
  const J = await p.evaluate(() => { const m = window.__game.pelotaMatch, g = m.game; return { pairs: !!g.pairs, quienes: ['you', 'youMate', 'rival', 'rivalMate'].filter(k => g[k] || g.p?.[k] || g.players?.[k]).length, meta: g.target, autoplay: !!g.autoplay }; });
  await p.waitForTimeout(700); await foto(p, d + '-partido'); if (!J.pairs) M(`${d}: el partido no es por parejas`); if (J.autoplay) M(`${d}: juega la máquina por ti`); if (solo) return true;
  await p.evaluate(() => { const g = window.__game.pelotaMatch.game, up = g.update.bind(g); g.autoplay = true; g.score.you = Math.max(g.score.you, g.target - 1); g.update = (dt, inp) => { const ev = up(dt, inp); if (g.phase === 'rally' && (g.rally?.hits || 0) >= 2) { g.point('you', 'bote'); return g.events; } return ev; }; });
  for (let i = 0; i < 200; i++) { const s = await est(p); if (s.resumen) { await p.waitForTimeout(700); await foto(p, d + '-final'); await p.evaluate(() => document.querySelector('[data-pel-cont]').click()); await espera(p, () => !window.__game?.pelotaMatch, 60000); return true; } if (!s.partido) break; await corre(p, 1); await p.waitForTimeout(40); }
  M(`${d}: el partido no acaba`); return false;
};
const guardado = (p) => p.evaluate(() => { const A = JSON.parse(localStorage.getItem('herripilota-torneo-v1') || '{}'), k = Object.keys(A).find(x => /parejas/.test(x)), T = A[k]; return T ? { round: T.round, jugados: T.past.length, done: !!T.done, tuya: !!T.done && !!T.players[T.champion]?.you } : null; });
if (!PARTE || PARTE === '1') try {
  const p = await abre(); await entra(p); await foto(p, '1-jugar');
  const v = await p.evaluate(() => { const e = document.querySelector('.pm-jugar [data-a=torneoParejas]'); if (!e) return null; const c = e.getBoundingClientRect(), z = [...(document.querySelector('.pm-pista')?.children || [])].map(x => x.getBoundingClientRect()); return { dentro: c.left >= 0 && c.right <= innerWidth + 1 && c.top >= 0 && c.bottom <= innerHeight + 1, texto: e.innerText.replace(/\s+/g, ' '), iguales: new Set(z.map(r => `${Math.round(r.width)}x${Math.round(r.height)}`)).size, n: z.length }; });
  if (!v) M('P1 en «Jugar» no está Parejas'); else { if (!v.dentro) M('P1 Parejas no se ve sin mover la pantalla'); if (/primera|candado|sube en/i.test(v.texto)) M(`P1 el bloque dice que está cerrado: «${v.texto}»`); if (v.iguales !== 1) M('P1 los bloques de «Jugar» no son iguales'); if (v.n % 2) M(`P1 la cuadrícula de «Jugar» tiene un hueco: ${v.n} bloques`); }
  await p.evaluate(() => document.querySelector('.pm-tab[data-tab=camps]').click()); await p.waitForTimeout(700); await foto(p, '1-campeonatos');
  const c = await p.evaluate(() => (document.querySelector('.pm-pant [data-a=torneoParejas]')?.innerText || '').replace(/\s+/g, ' ')); if (!c) M('P1 en «Campeonatos» no está Parejas'); else if (/para los de primera|sube en el circuito/i.test(c)) M(`P1 en «Campeonatos» lleva candado: «${c}»`);
  await p.evaluate(() => document.querySelector('.pm-tab[data-tab=jugar]').click()); await p.waitForTimeout(700);
  await toca(p, '.pm-jugar [data-a=torneoParejas]', 'P2 el bloque de Parejas'); if (!(await espera(p, () => /parejas/i.test(document.querySelector('.lg-root:not(.out)')?.innerText || ''), 20000))) M('P2 al tocar Parejas no se abre el campeonato'); await p.waitForTimeout(900); await foto(p, '2-dentro');
  if (await juega(p, 'P2')) { const g = await guardado(p); if (!g || g.jugados !== 1) M(`P3 la jornada ganada no se apunta: ${JSON.stringify(g)}`);
    await entra(p); const t = await p.evaluate(() => document.querySelector('.pm-pant').innerText.replace(/\s+/g, ' ')); await foto(p, '3-al-volver'); if (!/jornada 2/i.test(t)) M('P3 al volver, el menú no dice que toca la jornada 2'); }
  await p.context().close();
} catch (e) { M('se ha parado: ' + String(e.message || e).slice(0, 200)); }
if (!PARTE || PARTE === '2') try {
  const F = `${OUT}/final.json`, r = spawnSync(process.execPath, ['tools/parejas-datos.mjs', F], { encoding: 'utf8', timeout: 60000 }), g = JSON.parse(readFileSync(F, 'utf8')); rmSync(F); if (r.status) M('P4 las cuentas de parejas no van (tools/parejas-datos.mjs)');
  const p = await abre(g); await entra(p); await foto(p, '4-menu'); if (!/final/i.test(await p.evaluate(() => [...document.querySelectorAll('.pm-pant [data-a=torneoParejas]')].map(e => e.innerText).join(' ')))) M('P4 el menú no dice que toca la final');
  await toca(p, '.pm-pant [data-a=torneoParejas]', 'P4 el bloque de Parejas'); await p.waitForTimeout(1500);
  if (await juega(p, 'P4')) { await p.waitForTimeout(2500); await foto(p, '4-campeon'); const f = await guardado(p); if (!f?.done || !f.tuya) M(`P4 la final ganada no te hace campeón: ${JSON.stringify(f)}`); }
  await p.context().close();
} catch (e) { M('se ha parado: ' + String(e.message || e).slice(0, 200)); }
if (!PARTE || PARTE === '3') try {
  const p = await abre(); await entra(p); await toca(p, '.pm-jugar [data-a=torneoParejas]', 'P5 el bloque de Parejas');
  if (await juega(p, 'P5', true)) {
    const P6 = await p.evaluate(async () => { const rt = window.__rt, G = rt.game, Ma = window.__game.pelotaMatch, g = Ma.game, T = Ma.T, v = new T.Vector3(), M = {}, N = {}, el = document.querySelector('.pel-sobre'); let cab = null; Ma.o.you.obj.traverse(x => { if (!cab && x.isBone && /(^|[^A-Za-z]|mixamorig)Head$/.test(x.name)) cab = x; });
      const auto = g.autoplay; g.autoplay = true; rt.active = false;
      for (let i = 0; i < 700 && (N.rally || 0) < 60; i++) { rt.step(1 / 30, G, rt.input); const ph = g.phase; if (i % 3 || !/^(serveWait|rally)$/.test(ph) || Ma.vsOpen || Ma.flying || Ma.cere) continue;
        if (i % 60 === 0) await new Promise(r => setTimeout(r)); Ma.o.you.obj.updateWorldMatrix(true, true); cab.getWorldPosition(v).project(Ma.cam); if (v.z > 1 || Math.abs(v.x) > 0.9 || Math.abs(v.y) > 0.8) continue;
        N[ph] = (N[ph] || 0) + 1; const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight, r = el.getBoundingClientRect(), ve = r.width > 0 && getComputedStyle(el).visibility === 'visible'; const q = !ve ? 'no se ve' : Math.abs(r.left + r.width / 2 - x) > 24 ? 'a un lado de la cabeza' : r.bottom > y + 2 ? 'por debajo de la cabeza' : r.bottom < y - 60 ? 'muy por encima' : ''; if (q) { const k = ph + ': ' + q; M[k] = (M[k] || 0) + 1; }
        Ma.court.group.traverseVisible(o => { if (o.isMesh && o.material?.isMeshBasicMaterial && o.material.depthTest === false && o.renderOrder) { const k = ph + ': algo flotando por la cancha'; M[k] = (M[k] || 0) + 1; } }); }
      g.autoplay = auto; rt.active = true; return { M, N }; });
    console.log('P6', JSON.stringify(P6)); await p.waitForTimeout(500); await foto(p, '6-punta'); if (!(P6.N.serveWait > 5) || !(P6.N.rally > 20)) M(`P6 no se ha podido mirar: ${JSON.stringify(P6.N)}`); for (const [k, n] of Object.entries(P6.M)) if (n > 1) M(`P6 lo que señala a tu pelotari, ${k} (${n} veces)`);
    await p.evaluate(() => { const Ma = window.__game.pelotaMatch, g = Ma.game; g.autoplay = true; g.superOn = () => false; }); const fase = () => p.evaluate(() => { const Ma = window.__game?.pelotaMatch, g = Ma?.game; if (g && !g.pedido?.you && g.phase !== 'descanso') Ma.pideDescanso?.('you'); return g?.phase; });
    // (el descanso se da al ganar tú el tanto: si a los cuarenta segundos no ha caído ninguno —una de cada ocho veces la otra pareja gana los tres primeros—, el siguiente es vuestro)
    let ok = false; for (let i = 0; i < 150 && !ok; i++) { ok = (await fase()) === 'descanso'; if (!ok) { if (i >= 40) await p.evaluate(() => { const g = window.__game?.pelotaMatch?.game; if (g?.phase === 'rally') g.point('you', 'bote'); }); await corre(p, 1); await p.waitForTimeout(30); } }
    if (!ok) M('P5 no se llega al descanso'); else { await corre(p, 3); await p.waitForTimeout(900);
      const r = await p.evaluate(() => { const Ma = window.__game.pelotaMatch, T = Ma.T, grp = Ma.court.group, V = (o) => { const q = o.getWorldPosition(new T.Vector3()).project(Ma.cam); return [q.x, q.y].map(k => (k + 1) / 2); }, cab = (o) => { let h = null; o?.traverse(x => { if (!h && x.isBone && /(^|[^A-Za-z]|mixamorig)Head$/.test(x.name)) h = x; }); return h; };
        let raiz = grp; while (raiz.parent) raiz = raiz.parent; const bo = raiz.getObjectByName('botillero-you'), S = Ma.sillas, m = Ma.mateObjs.youMate.obj, l = grp.worldToLocal(m.getWorldPosition(new T.Vector3())), bn = document.querySelector('#dialog')?.getBoundingClientRect();
        return { silla: S.youMate ? Math.hypot(l.x - S.youMate.x, l.z - S.youMate.z) : 99, tu: V(cab(Ma.o.you.obj)), el: V(cab(m)), bot: bo ? V(cab(bo) || bo) : null, otros: [Ma.o.rival.obj, Ma.mateObjs.rivalMate.obj].filter(o => o.visible).length, banda: bn ? 1 - bn.top / innerHeight : 0 }; });
      await foto(p, '5-descanso'); console.log('P5', JSON.stringify(r)); if (r.silla > 0.3) M(`P5 tu compañero no está en su silla (a ${r.silla.toFixed(1)} m)`); if (r.otros) M('P5 la otra pareja se cuela en el plano');
      for (const [n, c] of [['la tuya', r.tu], ['la de tu compañero', r.el], ['la del botillero', r.bot]]) if (!c || c[0] < 0.03 || c[0] > 0.97 || c[1] > 0.93 || c[1] < r.banda + 0.08) M(`P5 una cabeza no se ve: ${n} (${c?.map(k => k.toFixed(2))})`); } }
  await p.context().close();
} catch (e) { M('se ha parado: ' + String(e.message || e).slice(0, 200)); }
await b.close(); console.log('mal', JSON.stringify(mal), 'errores', JSON.stringify(errores), 'tiempo', Math.round((Date.now() - t0) / 1000), 's'); process.exit(mal.length || errores.length ? 1 : 0);
