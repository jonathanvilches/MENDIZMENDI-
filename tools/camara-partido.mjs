// «PELOTA EN CASA», UN PARTIDO DE VERDAD CON UN CUERPO DE MENTIRA: el cuerpo de tools/camara-gestos.mjs juega un partido
// con la cámara (pelota/camaraCuerpo.js, sin cámara: le llegan los puntos del cuerpo como del detector, a 30 por segundo).
// Cuando la pelota viene hacia ti, empieza el gesto a tiempo —con la derecha al ancho, a la pared, a dos paredes, la cortada,
// el largo y, agachado, la dejada, por turnos— y saca con un golpe. Dice cuántos golpes entran, cuántos se van al aire, lo
// bien medido que llega cada uno (timing: lo que se adelanta o se retrasa respecto al momento justo, ya descontado el
// retraso de la cámara) y hacia dónde sale la pelota respecto a lo que pedía el gesto.
// (adelanto: cuánto antes del momento justo, en segundos de partido, empieza a armar: armar y golpear lleva unos 0,7 s)
// Uso: URL=http://127.0.0.1:5173 node tools/camara-partido.mjs [segundos=90] [adelanto=0.72]
import { chromium } from 'playwright-core';
const URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, ''), SEG = +(process.argv[2] || 90), ADEL = +(process.argv[3] || 0.72);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-ui-for-media-stream'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }), p = await ctx.newPage(), errs = [];
p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, seen: { heroBenat: true, dog: true }, botillero: 'patxi' }));
  navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('sin cámara en la prueba')); });
await p.goto(`${URL}/?town=${process.env.PUEBLO || 'lumbier'}&q=low&weather=clear&skipintro=1&noflora`, { timeout: 300000 });
await p.waitForFunction(() => window.__game && window.__game.mode === 'play', null, { timeout: 600000 });
await p.evaluate(() => { const G = window.__game; G.fronton.play(G, G.pelotari || G.missions.find(M => M.type === 'pelota')?.host, { camara: true, target: 9 }); });
await p.waitForSelector('.pel-panel [data-pel-go]', { timeout: 240000 });
await p.evaluate(() => document.querySelector('.pel-panel [data-pel-go]').click());
for (let i = 0; i < 60; i++) { if (await p.evaluate(() => /^serve|rally/.test(window.__game.pelotaMatch?.game?.phase || '') && !!window.__camaraCuerpo)) break; for (const s of ['[data-mat-go]', '.pel-toss-go', '[data-pel-go]', '.pel-cal-ya']) await p.evaluate((s) => document.querySelector(s)?.click(), s); await p.waitForTimeout(1000); }
console.log('en juego:', await p.evaluate(() => window.__game.pelotaMatch?.game?.phase), '· cámara:', await p.evaluate(() => !!window.__camaraCuerpo));

const r = await p.evaluate(async ({ SEG, ADEL }) => {
  const M = window.__game.pelotaMatch, g = M.game, VW = 640, VH = 480, SW = 118, REPOSO_D = [0.62, 1.25], REPOSO_I = [-0.62, 1.25];
  const suave = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, mezcla = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const tramo = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return mezcla(K[i - 1][1], K[i][1], suave((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
  const v = 0.22, golpe = (desde, hasta, sigue = null) => [[0, REPOSO_D], [0.45, desde], [0.6, desde], [0.6 + v, hasta], ...(sigue ? [[0.8 + v, sigue]] : []), [1.5 + v, REPOSO_D]];
  // (cada gesto, con lo que pide: hacia dónde —aimX: -1 dos paredes, <-0,3 pared, >0,3 ancho— y si es cortada o dejada)
  const GESTOS = [
    { n: 'ancho', k: golpe([1.35, 0], [0.35, 0.1], [0.95, -0.05]), dir: 'ancho' }, { n: 'barrido corto', k: golpe([1.35, 0], [-0.4, 0.1]), req: 'cortada' },
    { n: 'dos paredes', k: golpe([1.35, 0], [-1.05, 0.05]), dir: 'dos' }, { n: 'cortada', k: golpe([1.0, -0.95], [0.25, 0.75]), req: 'cortada' },
    { n: 'largo', k: golpe([0.85, 1.05], [0.45, -1.05]), largo: true }, { n: 'dejada', k: [[0, REPOSO_D], [0.45, [0.85, 1.25]], [0.6, [0.85, 1.25]], [0.6 + v * 1.5, [0.35, 1.65]], [1.5 + v * 1.5, REPOSO_D]], req: 'dejada', agacha: true }];   // (30 nov 2026: la dejada, encogido y con la mano por debajo de la cadera; el barrido corto de la derecha, cortada)
  let semilla = 5; const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647), gauss = () => { const u = azar() || 1e-9, w = azar(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); };
  function puntos(c, D) {
    const cx = VW / 2, cy = 205 + c * SW, hy = 205 + 1.5 * SW, L = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 0.95 }));
    const pon = (i, X, Y) => { L[i] = { x: 1 - (X + gauss() * 1.2) / VW, y: (Y + gauss() * 1.2) / VH, z: gauss() * 6 / VW, visibility: 0.95 }; };
    const hd = [cx + 0.5 * SW, cy], hi = [cx - 0.5 * SW, cy]; pon(12, ...hd); pon(11, ...hi); pon(0, cx, cy - 0.68 * SW); pon(24, cx + 0.38 * SW, hy); pon(23, cx - 0.38 * SW, hy);
    const brazo = (iE, iW, S, Wr) => { const W = [cx + Wr[0] * SW, cy + Wr[1] * SW], vx = W[0] - S[0], vy = W[1] - S[1], d = Math.hypot(vx, vy) || 1, l = 0.75 * SW, h = Math.sqrt(Math.max(0, l * l - (d / 2) ** 2)); let px = -vy / d, py = vx / d; if (py < 0) { px = -px; py = -py; } pon(iE, S[0] + vx / 2 + px * h, S[1] + vy / 2 + py * h); pon(iW, ...W); };
    brazo(14, 16, hd, D); brazo(13, 15, hi, REPOSO_I); return L;
  }
  // (los golpes que da el juego: quién, lo bien que sale, el timing y hacia dónde va la pelota; y los que se van al aire)
  const golpes = [], st0 = g.stats.alAire || 0; let cual = 0, gesto = null, t0r = performance.now() / 1000;
  const strike0 = g.strike.bind(g); g.strike = (who, q, aim, req, pow, ...rest) => { if (who === 'you') golpes.push({ q: +q.toFixed(2), aim: aim ? +(+aim.x).toFixed(2) : null, aimY: aim ? +(+aim.y).toFixed(2) : null, req: req || '', pow: +(+pow).toFixed(2), timing: rest[2]?.timing != null ? +rest[2].timing.toFixed(3) : null, pidio: gesto?.G.n || '?', fase: g.phase }); return strike0(who, q, aim, req, pow, ...rest); };
  const intentos = { saque: 0, resto: 0 }, leidos = [];
  { const C = window.__camaraCuerpo && M.cuerpo; if (M.cuerpo) { const o = M.cuerpo.onGolpe; M.cuerpo.onGolpe = (e) => { leidos.push({ t: +(M.t || 0).toFixed(2), fase: g.phase, turno: g.rally?.turn || '', saca: g.serverP?.() || '', tipo: e.tipo || 'golpe', req: e.req || '', pidio: gesto?.G.n || '-', falta: gesto?.falta ?? null, swing: +(g.players.you.swing || 0).toFixed(2), cool: +(g.players.you.cool || 0).toFixed(2) }); return o?.(e); }; } }
  // (el cuerpo va con el reloj del partido, imagen a imagen: aquí, sin tarjeta gráfica, el partido va mucho más despacio que el
  // reloj de verdad, y con el tiempo de verdad los gestos no casaban con la pelota)
  let enSaque = null;
  const pose = () => {
    const now = M.t || 0, yo = g.players.you, miTurno = g.phase === 'rally' && g.rally?.turn === 'you', saco = (g.phase === 'serveWait' || g.phase === 'servePrep') && g.serverP?.() === 'you';
    if (!saco) enSaque = null; else enSaque ??= now;
    if (!gesto) {
      const ref = yo.idealAt?.b ?? yo.idealAt?.v;
      if (miTurno && ref != null && ref - g.clock < ADEL * (g.tempo || 1) && ref - g.clock > 0) { gesto = { G: GESTOS[cual++ % GESTOS.length], t0: now, falta: +(ref - g.clock).toFixed(2) }; intentos.resto++; }
      else if (saco && now - enSaque > 1.2) { gesto = { G: GESTOS[0], t0: now }; intentos.saque++; }
    }
    let D = REPOSO_D, c = 0;
    if (gesto) { const tg = now - gesto.t0, K = gesto.G.k, fin = K[K.length - 1][0]; D = tramo(K, Math.max(0, tg));
      if (gesto.G.agacha) c = 0.3 * suave((now - gesto.t0) / 0.35) * (tg > fin - 0.4 ? 1 - suave((tg - fin + 0.4) / 0.4) : 1);
      if (tg > fin + 0.2) gesto = null; }
    window.__camaraCuerpo?.pose(puntos(c, D), 1000 + now);
  };
  const up0 = M.update.bind(M); M.update = (dt) => { try { pose(); } catch (e) { console.warn('prueba', e); } return up0(dt); };
  return await new Promise((res) => {
    const t0 = performance.now(), iv = setInterval(() => {
      if ((M.t || 0) > SEG || !M.active || performance.now() - t0 > 540000) { clearInterval(iv); M.update = up0; g.strike = strike0; res({ leidos, golpes, alAire: (g.stats.alAire || 0) - st0, intentos, marcador: `${g.score.you}-${g.score.rival}`, fase: g.phase, t: +(M.t || 0).toFixed(1) }); }
    }, 500);
  });
}, { SEG, ADEL });
const n = r.golpes.length, bien = r.golpes.filter(x => x.q >= 0.5).length, T = r.golpes.filter(x => x.timing != null).map(x => x.timing), med = T.length ? T.slice().sort((a, c) => a - c)[T.length >> 1] : null;
const dir = (x) => (x == null ? '?' : x <= -0.99 ? 'dos' : x < -0.3 ? 'pared' : x > 0.3 ? 'ancho' : 'centro'), PIDE = { ancho: 'ancho', 'barrido corto': 'cortada', 'dos paredes': 'dos', cortada: 'cortada', largo: 'largo', dejada: 'dejada' };
const acierto = r.golpes.filter(x => { const q = PIDE[x.pidio]; return q === 'cortada' || q === 'dejada' ? x.req === q : q === 'largo' ? x.aimY >= 0.6 : dir(x.aim) === q; }).length;
for (const x of r.leidos) console.log(`  leído ${x.t}s ${x.fase}/${x.turno} saca ${x.saca} · ${x.tipo} ${x.req} · pidió ${x.pidio} (faltaban ${x.falta}) · swing ${x.swing} cool ${x.cool}`);
for (const x of r.golpes) console.log(`  pidió ${x.pidio.padEnd(12)} → calidad ${x.q} · timing ${x.timing ?? '-'} · hacia ${dir(x.aim)} (${x.aim}) ${x.req || ''}${x.aimY >= 0.6 ? ' largo' : ''} · fuerza ${x.pow}`);
console.log(`\ngestos: ${r.intentos.resto} restos y ${r.intentos.saque} saques · golpes que entran: ${n} (bien dados, calidad ≥ 0,5: ${bien}) · al aire: ${r.alAire} · lo que pedía el gesto: ${acierto}/${n} · timing mediano: ${med} s · marcador ${r.marcador} · ${r.t} s de partido`);
if (errs.length) console.log('errores:', errs.join(' | '));
await b.close();
