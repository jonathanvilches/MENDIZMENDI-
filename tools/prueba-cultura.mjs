// LA CULTURA DE LA PELOTA, DE BOCA DE LOS COMENTARISTAS (29 dic 2026; el autor: «sería muy interesante que durante el juego se dieran datos sobre la pelota… Mucha cultura para que a la vez
// que jugamos aprendamos» y, al verlos escritos: «¿Sabías que? No quiero que estén en pantalla, que sean burbujas de conversación. Quiero que lo digan los comentaristas»). Con un partido de verdad:
//  · C1 nada escrito: ni mientras se prepara el frontón, ni en el vuelo de llegada, ni en el partido sale un dato ni un «¿Sabías que…?»;
//  · C2 los comentaristas los cuentan: en un partido a 22, dos o más, como mucho cuatro, con cinco tantos o más entre uno y otro, ninguno repetido; lo del frontón y lo de la pelota;
//  · C3 nunca se pide un dato con otra frase sonando, ni en el descanso, ni en la pausa, ni con el partido para acabar;
//  · C4 a su hora y con el sonido de verdad, se oye uno entero;
//  · C5 sin comentaristas, ninguno, y sin errores;
//  · C8 la charanga la nombran los comentaristas (el autor, 30 dic 2026: «que los comentaristas hicieran referencia a la charanga para que tuviera sentido. Para que se sepa también de dónde viene esa música»):
//    solo si está sonando; la primera vez, de dónde viene; otra más como mucho, con diez tantos o más por medio; y nunca con otra frase sonando, ni en el descanso ni en la pausa;
//  · C7 la charla del descanso, si nadie la cierra, no se queda abierta con la pelota en juego.
// Uso: node tools/prueba-cultura.mjs   URL=http://127.0.0.1:5190 (la web compilada)   Por partes, un minuto cada una: SOLO=partido (C1, C2, C3, C7 y C8), voz (C4) y callados (C5). Acaba con «mal []» y «errores []».
import { chromium } from 'playwright-core';
const BASE = process.env.URL || 'http://127.0.0.1:5190', PAG = BASE + (/:5190/.test(BASE) ? '/herri-pilota/?q=low' : '/?app=pilota&q=low'), SOLO = process.env.SOLO || '', toca = (x) => !SOLO || SOLO === x, t0 = Date.now(), mal = [], errores = [], ok = (c, t) => { if (!c) mal.push(t); console.log(`${c ? 'OK   ' : 'FALLO'} ${t}`); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const DATO = '^(h-\\d+|d-historia-.*|f-.+-\\d+)$';
const abre = async (com, FRON) => {
  const cx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await cx.newPage(); p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
  await p.addInitScript(([com, FRON]) => { for (const [k, v] of Object.entries({ lang: 'es', 'fronton-carta': FRON, 'mando-noofrecer': '1', comentarios: com, 'pelota-repe': '0' })) localStorage.setItem('herripilota-' + k, v); window.__introDron = true;
    window.__escrito = []; window.__vuelo = 0; window.__prep = 0; setInterval(() => { const q = (s) => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length); if (q('.idr').length) window.__vuelo++; if (q('.sb-prep').length) window.__prep++;
      for (const e of q('.sb-prep, .idr, .pel-com.on, .pel-tip, .pel-call')) if (/sab[ií]as que|zenekien/i.test(e.textContent)) window.__escrito.push(e.className + ': ' + e.textContent.trim().slice(0, 80)); for (const e of q('.sb-prep p, .idr p')) window.__escrito.push(e.className + ': ' + e.textContent.trim().slice(0, 80)); }, 60); }, [com, FRON]);
  await p.goto(PAG, { timeout: 90000 }); await p.waitForFunction(() => document.querySelector('.hp-jugar') && !document.querySelector('#hp-inicio.hp-carga'), null, { timeout: 90000 }); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelector('.hp-jugar').click()); await p.waitForSelector('.pm-pant'); await p.waitForTimeout(900); await p.evaluate(() => document.querySelector('.pm-pant [data-a=frontones]').click());
  for (let i = 0; i < 300; i++) { if (await p.evaluate(() => { const q = (s) => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).pop(); if (window.__game?.pelotaMatch?.game) return true; (q('[data-pel-go]') || q('.lg-root:not(.out) .c3-jugar') || q('.lg-root:not(.out) [data-a=jugar]') || q('.lg-root:not(.out) .btn.go'))?.click(); return false; })) break; await p.waitForTimeout(300); }
  await p.waitForFunction(() => window.__vuelo && !document.querySelector('.idr'), null, { timeout: 60000 }).catch(() => ok(false, 'C1 el vuelo de llegada no sale o no acaba'));
  return p;
};
// (hasta el primer saque)
const saque = (p) => p.evaluate(async () => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game; rt.active = false;
  for (let i = 0; i < 1800; i++) { for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '.pel-toss [data-pel-go]']) { const e = document.querySelector(x); if (e?.getClientRects().length) e.click(); } if (g.phase === 'serveWait' && !Ma.hud.panelEl) break; rt.step(1 / 30, G, rt.input); if (i % 30 === 29) await new Promise(q => setTimeout(q)); }
  g.target = 22; g.autoplay = true; });
// (un partido, deprisa: la voz, de mentira, dura lo suyo en el reloj del partido)
const juega = (p, DATO) => p.evaluate(async (DATO) => {
  const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, es = new RegExp(DATO), R = { datos: [], charanga: [], mal: [], frases: 0, tantos: 0, escrito: 0 }, esp = (ms) => new Promise(q => setTimeout(q, ms)), T0 = performance.now(); let hasta = 0, pausas = 0, seguida = 0;
  const suena = () => g.score.you + g.score.rival >= 5; Ma.hinchada.tocando = suena;   // (la charanga, de mentira: empieza a oírse en el sexto tanto)
  const V = { tok: 0, habla_: false, ultR: '', ultFin: 0, oidas: new Set(), calla() { this.habla_ = false; }, habla(c) { const n = g.score.you + g.score.rival;
    if (/^charanga-/.test(c.id)) { R.charanga.push({ id: c.id, n, suena: suena() }); if (this.habla_ || Ma.desc || Ma.paused) R.mal.push(`C8 «${c.id}» ${this.habla_ ? 'con otra frase sonando' : 'en el descanso o en la pausa'}`); }
    if (es.test(c.id) && (c.id !== R.datos.at(-1)?.id)) { const turno = /^d-historia/.test(c.id) && c.id.split('-')[2] === R.datos.at(-1)?.id.split('-')[2] && R.datos.at(-1).id.startsWith('d-');
      if (!turno) { R.datos.push({ id: c.id, n, lid: Math.max(g.score.you, g.score.rival), sale: !!Ma.comIni }); if (this.habla_) R.mal.push(`C3 «${c.id}» con otra frase sonando`); if (Ma.desc || Ma.paused) R.mal.push(`C3 «${c.id}» en el descanso o en la pausa`); } }
    R.frases++; this.habla_ = true; this.c = c; hasta = Ma.t + 1 + c.texto.length / 14; return true; } };
  globalThis.__vozComun = V; Ma.voz = V;
  while (g.score.you + g.score.rival < 24 && performance.now() - T0 < 180000 && !g.over) {
    if (V.habla_ && Ma.t >= hasta) { V.habla_ = false; V.ultR = V.c.r; V.ultFin = performance.now() - 9000; if (V.c.sigue) V.habla(V.c.sigue); }
    if (g.phase === 'rally' && !Ma.desc && document.querySelector('#dialog.bot')) { if (++seguida > 3) { R.mal.push(`C7 en el tanto ${g.score.you + g.score.rival + 1} se juega con la charla del descanso abierta`); document.querySelector('#dialog.bot').remove(); } } else seguida = 0;
    if (document.querySelector('.pel-com.on')) R.escrito++;
    if (Ma.hud?.panelEl) Ma.hud.closePanel(); if (Math.max(g.score.you, g.score.rival) > 18) { g.score.you = Math.min(g.score.you, 18); g.score.rival = Math.min(g.score.rival, 18); }
    if (!pausas && g.score.you + g.score.rival >= 6 && g.phase === 'serveWait' && Ma.datoA != null) { pausas = 1; Ma.paused = true; for (let i = 0; i < 90; i++) Ma.cuentaDato(); Ma.paused = false; }
    rt.step(1 / 30, G, rt.input); if ((R.i = (R.i || 0) + 1) % 8 === 0) await esp(0); }
  R.tantos = g.score.you + g.score.rival; return R; }, DATO);
try {
  // ---- con los dos comentaristas
  if (toca('partido')) { const p = await abre('duo', 'atarrabia'); await saque(p); const r = await juega(p, DATO), e1 = await p.evaluate(() => ({ escrito: [...new Set(window.__escrito)], prep: window.__prep, vuelo: window.__vuelo }));
  ok(e1.prep > 0 && e1.vuelo > 0 && !e1.escrito.length && !r.escrito, `C1 nada escrito: preparando el frontón (${e1.prep} miradas), en el vuelo (${e1.vuelo}) y en el partido ${JSON.stringify(e1.escrito)}`);
  const D = r.datos.filter(d => d.sale || d.n > 0); console.log(`  ${r.tantos} tantos, ${r.frases} frases · datos: ${r.datos.map(d => `${d.id} (tanto ${d.n + 1})`).join(', ')}`);
  ok(r.tantos >= 12 && D.length >= 2 && D.length <= 4, `C2 en ${r.tantos} tantos, ${D.length} datos`); ok(new Set(r.datos.map(d => d.id)).size === r.datos.length, 'C2 ninguno repetido');
  ok(D.some(d => /^f-/.test(d.id)) && D.some(d => !/^f-/.test(d.id)), 'C2 lo de ese frontón y lo de la pelota'); ok(!D.some((d, i) => i && d.n - D[i - 1].n < 5), 'C2 con cinco tantos o más entre uno y otro');
  for (const m of r.mal) ok(false, m); ok(!r.mal.length, 'C3 ni encima de otra frase, ni en el descanso ni en la pausa; y C7');
  { const L = r.charanga; console.log(`  la charanga: ${L.map(x => `${x.id} (tanto ${x.n + 1})`).join(', ')}`); ok(L.length >= 1 && L.length <= 2 && L.every(x => x.suena), `C8 nombran a la charanga cuando suena, y poco: ${L.length} en ${r.tantos} tantos`);
    ok(/^charanga-\d$/.test(L[0]?.id || '') && L.slice(1).every((x, i) => /^charanga-sigue-/.test(x.id) && x.n - L[i].n >= 10), 'C8 primero, de dónde viene esa música; y la otra vez, diez tantos después o más'); }
  await p.context().close(); }
  // ---- C4: a su hora, con el sonido de verdad
  if (toca('voz')) { const q = await abre('duo', 'atarrabia'); await saque(q);
  const s = await q.evaluate(async (DATO) => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, es = new RegExp(DATO), esp = (ms) => new Promise(z => setTimeout(z, ms)); g.score.you = 5; g.score.rival = 4; Ma.com.n = 9; Ma.com.cuentoEn = -9; Ma.com.cuentos = 0; Ma.tocaDato(g);   // (ese saque ya estaba avisado con el 0 a 0: se vuelve a preguntar)
    let T0 = performance.now(), n = 0, o = null; const t1 = T0; while (performance.now() - t1 < 40000) { const toca = Math.min(6, Math.floor((performance.now() - T0) / 33.3) - n); for (let i = 0; i < toca; i++) { rt.step(1 / 30, G, rt.input); n++; } if (toca === 6) { T0 = performance.now(); n = 0; }
      const V = Ma.voz; if (V?.habla_ && V.src?.buffer && es.test(V.actual?.id || '')) { if (o?.id !== V.actual.id) o = { id: V.actual.id, dura: V.src.buffer.duration, a: performance.now() }; o.suena = (performance.now() - o.a) / 1000; } else if (o) break; await esp(15); } return o; }, DATO);
  ok(s && s.suena > s.dura * 0.8, `C4 se oye uno entero: ${s ? `${s.id}, ${s.suena.toFixed(1)} s de ${s.dura.toFixed(1)}` : 'ninguno en 40 s'}`); await q.context().close(); }
  // ---- C5: sin comentaristas
  if (toca('callados')) { const m = await abre('no', 'atarrabia'); await saque(m); const x = await m.evaluate(async () => { const rt = window.__rt, G = window.__game, g = G.pelotaMatch.game; g.score.you = 4; g.score.rival = 4;   // (a mitad de partido, que es cuando se cuentan)
    for (let i = 0; i < 4000 && g.score.you + g.score.rival < 12; i++) { rt.step(1 / 30, G, rt.input); if (i % 60 === 0) await new Promise(z => setTimeout(z)); } return { n: g.score.you + g.score.rival - 8, d: G.pelotaMatch.datoA, e: [...new Set(window.__escrito)] }; });
  ok(x.n >= 2 && x.d == null && !x.e.length, `C5 sin comentaristas, ninguno (${x.n} tantos)`); }
} catch (e) { ok(false, String(e.message).split('\n')[0].slice(0, 220)); }
await b.close(); console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify([...new Set(errores)])); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(mal.length || errores.length ? 1 : 0);
