// BANCO DE PRUEBAS DE «PELOTA EN CASA» (pelota/camaraCuerpo.js). El autor, 30 nov 2026: «perfeccionar la sensibilidad del
// cuerpo con respecto al jugador real y que los movimientos, tanto el del golpeo, dos paredes, cortada, dejada y la
// dirección, tengan la sensibilidad correcta». Un cuerpo de mentira (los 33 puntos de MediaPipe, como los da el detector)
// hace cada golpe —con la derecha al ancho, al centro, a la pared y a dos paredes; la cortada, la dejada agachado y el largo;
// con la izquierda, a la pared y al ancho— y cada cosa que NO es un golpe —trotar en el sitio, dar un paso a un lado,
// recolocar la mano, bajar el brazo, estirarse, saludar—, a tres velocidades (suave, normal y fuerte), con la cámara a 30,
// 20 y 12 imágenes por segundo, con temblor del detector y con la muñeca perdida en lo más rápido del gesto. Dice, de cada
// uno, qué ha leído el juego y si es lo que se quería, y al final cuántos aciertan y cuántos golpes falsos hay.
// Uso: URL=http://127.0.0.1:5173 node tools/camara-gestos.mjs [solo-este-gesto]   (sale con 1 si algo falla)
import { chromium } from 'playwright-core';

const URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, ''), SOLO = process.argv[2] || '';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' }), p = await b.newPage(), errs = [];
p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.goto(`${URL}/src/pelota/camaraCuerpo.js`, { timeout: 120000 });

const res = await p.evaluate(async ({ SOLO, EXTRA }) => {
  const { CamaraCuerpo } = await import('/src/pelota/camaraCuerpo.js');
  const VW = 640, VH = 480, SW = 118;   // (la imagen de la cámara y lo que miden los hombros en ella: de pie, a unos dos metros)
  // ---- los gestos: dónde va la mano (respecto al centro de los hombros, en anchos de hombros; y hacia abajo) en cada
  // momento, con el cuerpo (dx, dy: el cuerpo entero; c: lo que bajan los hombros al agacharse)
  const REPOSO_D = [0.62, 1.25], REPOSO_I = [-0.62, 1.25];
  // (cada tramo: [hasta qué segundo, a dónde]; entre uno y otro, suave al empezar y al acabar, como un brazo de verdad)
  const G = (v) => {   // v: lo que dura el golpe en sí (s)
    const arma = 0.45, q = 0.25;   // (armar y quedarse armado un momento)
    const golpe = (desde, hasta, sigue = null, mano = 'D') => ({ mano, k: [[0, mano === 'D' ? REPOSO_D : REPOSO_I], [arma, desde], [arma + q, desde], [arma + q + v, hasta], ...(sigue ? [[arma + q + v + 0.2, sigue]] : []), [arma + q + v + 0.9, mano === 'D' ? REPOSO_D : REPOSO_I]], t0: arma + q });
    return {
      'D ancho': { ...golpe([1.35, 0.0], [0.35, 0.1], [0.95, -0.05]), quiere: { dir: 'ancho' } },
      'D centro': { ...golpe([1.35, 0.0], [0.15, 0.12]), quiere: { dir: 'centro' } },
      // (30 nov 2026, como lo dice el autor: con la derecha, el barrido hacia la izquierda que se queda antes del brazo izquierdo
      // es cortada; el que pasa de él, dos paredes. Con la izquierda, el barrido hacia la derecha, gancho. La dejada, encogido y
      // con la mano por debajo de la cadera)
      'D barrido corto': { ...golpe([1.35, 0.0], [-0.4, 0.1]), quiere: { req: 'cortada', dir: 'pared' } },
      'D dos paredes': { ...golpe([1.35, 0.0], [-1.05, 0.05]), quiere: { dir: 'dos' } },
      'D cortada': { ...golpe([1.0, -0.95], [0.25, 0.75]), quiere: { req: 'cortada' } },
      'D cortada a la pared': { ...golpe([1.0, -0.95], [-0.45, 0.7]), quiere: { req: 'cortada', dir: 'pared' } },
      'D largo': { ...golpe([0.85, 1.05], [0.45, -1.05]), quiere: { largo: true } },
      'D dejada': { ...golpe([0.85, 1.25], [0.35, 1.65]), quiere: { req: 'dejada' }, agacha: true, lento: 1.5 },
      'I pared': { ...golpe([-1.35, 0.0], [-0.35, 0.1], [-0.95, -0.05], 'I'), quiere: { dir: 'pared' } },
      'I barrido (gancho)': { ...golpe([-1.35, 0.0], [0.5, 0.1], null, 'I'), quiere: { dir: 'ancho', gancho: true } },
      'I dejada': { ...golpe([-0.85, 1.25], [-0.35, 1.65], null, 'I'), quiere: { req: 'dejada' }, agacha: true, lento: 1.5 },
    };
  };
  // (lo que no es un golpe: ninguno debe dar golpe)
  const NADA = {
    'trotar en el sitio': { dur: 3.5, cuerpo: (t) => ({ dy: -Math.abs(Math.sin(t * Math.PI * 2.9)) * 0.16 }), manos: (t) => { const s = Math.sin(t * Math.PI * 2.9); return { D: [0.62, 0.95 - 0.38 * s], I: [-0.62, 0.95 + 0.38 * s] }; } },
    'trotar con ganas': { dur: 3.5, cuerpo: (t) => ({ dy: -Math.abs(Math.sin(t * Math.PI * 3.6)) * 0.24 }), manos: (t) => { const s = Math.sin(t * Math.PI * 3.6); return { D: [0.6, 0.8 - 0.55 * s], I: [-0.6, 0.8 + 0.55 * s] }; } },
    'paso a la derecha y vuelta': { dur: 2.4, cuerpo: (t) => ({ dx: 1.3 * (t < 1.2 ? suave(t / 0.45) : 1 - suave((t - 1.2) / 0.45)) }) },
    'recolocar la mano': { dur: 2, manos: (t) => ({ D: mezcla(REPOSO_D, [0.2, 0.55], suave(t / 0.8)) }) },
    'armar y bajar el brazo': { dur: 2.2, manos: (t) => ({ D: t < 1 ? mezcla(REPOSO_D, [1.0, -0.9], suave(t / 0.45)) : mezcla([1.0, -0.9], REPOSO_D, suave((t - 1) / 0.35)) }) },
    'estirarse': { dur: 2.4, manos: (t) => { const k = t < 1.2 ? suave(t / 0.5) : 1 - suave((t - 1.2) / 0.5); return { D: mezcla(REPOSO_D, [0.45, -1.6], k), I: mezcla(REPOSO_I, [-0.45, -1.6], k) }; } },
    'saludar': { dur: 2.4, manos: (t) => ({ D: t < 0.5 ? mezcla(REPOSO_D, [1.0, -0.9], suave(t / 0.5)) : t < 1.9 ? [1.0 + 0.32 * Math.sin((t - 0.5) * Math.PI * 4), -0.9] : mezcla([1.0, -0.9], REPOSO_D, suave((t - 1.9) / 0.5)) }) },
    'agacharse y levantarse': { dur: 2.6, cuerpo: (t) => ({ c: 0.32 * (t < 1.3 ? suave(t / 0.5) : 1 - suave((t - 1.3) / 0.5)) }) },
  };
  function suave(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function mezcla(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  const tramo = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return mezcla(K[i - 1][1], K[i][1], suave((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
  // ---- los 33 puntos, en la imagen de la cámara (sin espejo, como los da el detector)
  let semilla = 7; const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647), gauss = () => { const u = azar() || 1e-9, v = azar(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  function puntos({ dx = 0, dy = 0, c = 0 }, D, I, ruido, sinMuneca) {
    const cx = VW / 2 + dx * SW, cy = 205 + (dy + c) * SW, hy = 205 + 1.5 * SW + dy * SW, L = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 0.95 }));
    const pon = (i, X, Y, Z = 0, vis = 0.95) => { L[i] = { x: 1 - (X + gauss() * ruido) / VW, y: (Y + gauss() * ruido) / VH, z: (Z + gauss() * ruido * 5) / VW, visibility: vis }; };
    const hd = [cx + 0.5 * SW, cy], hi = [cx - 0.5 * SW, cy];
    pon(12, ...hd); pon(11, ...hi); pon(0, cx, cy - 0.68 * SW); for (const [i, ox] of [[1, -0.08], [2, -0.12], [3, -0.16], [4, 0.08], [5, 0.12], [6, 0.16]]) pon(i, cx + ox * SW, cy - 0.76 * SW);
    pon(7, cx - 0.24 * SW, cy - 0.7 * SW); pon(8, cx + 0.24 * SW, cy - 0.7 * SW); pon(9, cx - 0.06 * SW, cy - 0.56 * SW); pon(10, cx + 0.06 * SW, cy - 0.56 * SW);
    pon(24, cx + 0.38 * SW, hy); pon(23, cx - 0.38 * SW, hy); pon(26, cx + 0.4 * SW, hy + 1.3 * SW, 0, 0.6); pon(25, cx - 0.4 * SW, hy + 1.3 * SW, 0, 0.6); pon(28, cx + 0.4 * SW, hy + 2.5 * SW, 0, 0.3); pon(27, cx - 0.4 * SW, hy + 2.5 * SW, 0, 0.3);
    // (el codo: entre el hombro y la muñeca, doblado hacia abajo y hacia fuera, con los dos huesos de lo que miden)
    const brazo = (iS, iE, iW, S, Wr, lado) => {
      const W = [cx + Wr[0] * SW, cy + Wr[1] * SW], vx = W[0] - S[0], vy = W[1] - S[1], d = Math.hypot(vx, vy) || 1, l = 0.75 * SW, h = Math.sqrt(Math.max(0, l * l - (d / 2) ** 2));
      let px = -vy / d, py = vx / d; if (py < 0 || (Math.abs(py) < 0.2 && px * lado < 0)) { px = -px; py = -py; }
      pon(iE, S[0] + vx / 2 + px * h, S[1] + vy / 2 + py * h); pon(iW, ...W, 0, sinMuneca ? 0.1 : 0.95);
      for (const [j, o] of [[iW === 16 ? 18 : 17, 0.12], [iW === 16 ? 20 : 19, 0.16], [iW === 16 ? 22 : 21, 0.08]]) pon(j, W[0] + vx / d * o * SW, W[1] + vy / d * o * SW);
    };
    brazo(12, 14, 16, hd, D, 1); brazo(11, 13, 15, hi, I, -1);
    return L;
  }
  // ---- una prueba: quieto 1,6 s (para que te mida), el gesto y 1,2 s de calma; lo que lee el juego
  function prueba(gesto, { fps, ruido, pierde }, sem = 7) {
    semilla = sem;
    const C = new CamaraCuerpo(document.body); C.nombres = {}; C.cuenta = () => true; const ev = [], log = []; window.__informeEvento = (x) => log.push(x);
    C.onGolpe = (e) => ev.push({ cual: 'ini', t: C.tPrev, ...e }); C.onGolpeFin = (e) => ev.push({ cual: 'fin', t: C.tPrev, ...e });
    const QUIETO = 1.6, durG = gesto.dur ?? gesto.k[gesto.k.length - 1][0], fin = QUIETO + durG + 1.2;
    let t = 0, i = 0;
    while (t < fin) {
      const tg = t - QUIETO, act = tg >= 0 && tg <= durG;
      let cuerpo = {}, D = REPOSO_D, I = REPOSO_I, sinM = false;
      if (act) {
        if (gesto.k) { const m = tramo(gesto.k, tg); if (gesto.mano === 'D') D = m; else I = m;
          if (gesto.agacha) cuerpo.c = 0.3 * suave((tg + 0.2) / 0.4);
          // (la muñeca, movida en lo más rápido del golpe: el detector la pierde una o dos imágenes)
          sinM = pierde && tg > gesto.t0 + 0.03 && tg < gesto.t0 + 0.03 + 1.6 / fps; }
        else { cuerpo = gesto.cuerpo?.(tg) || {}; const m = gesto.manos?.(tg) || {}; D = m.D || D; I = m.I || I; }
      } else if (gesto.agacha && tg > durG) cuerpo.c = 0.3 * (1 - suave((tg - durG) / 0.4));
      const L = puntos(cuerpo, D, I, ruido, sinM);
      if (sinM) { const k = gesto.mano === 'D' ? 16 : 15; L[k].visibility = 0.05; }
      window.__camaraCuerpo.pose(L, 100 + t);
      i++; t = i / fps + (fps < 20 ? (azar() - 0.5) * 0.25 / fps : 0);
    }
    C.stop();
    const v = ev.filter(e => e.t - 100 >= QUIETO - 0.05 && e.t - 100 <= QUIETO + durG + 1.2), ini = v.filter(e => e.cual === 'ini'), f = v.filter(e => e.cual === 'fin');
    return { log: log.filter(x => /^cámara (?!empieza)/.test(x)), golpes: ini.length, fin: f[0] || null, ini: ini[0] || null, lat: ini[0] && gesto.t0 != null ? +(ini[0].t - 100 - QUIETO - gesto.t0).toFixed(3) : null };
  }
  const REP = 3;   // (cada caso, con tres temblores del detector distintos)
  const dirDe = (x) => (x <= -0.99 ? 'dos' : x < -0.3 ? 'pared' : x > 0.3 ? 'ancho' : 'centro');
  const casos = [['suave', 0.34], ['normal', 0.22], ['fuerte', 0.14], ...(EXTRA ? [['lento', 0.5]] : [])], camaras = [{ fps: 30, ruido: 1.2 }, { fps: 20, ruido: 2 }, { fps: 12, ruido: 2.5 }, { fps: 30, ruido: 1.5, pierde: true }, ...(EXTRA ? [{ fps: 8, ruido: 3 }] : [])];   // (EXTRA=1: también el golpe lento y la cámara a 8 imágenes por segundo, la de un móvil cargado)
  const filas = [], tot = { bien: 0, mal: 0, falsos: 0, nada: 0, perdidos: 0, lat: [] };
  for (const [vel, v] of casos) for (const [nom, g] of Object.entries(G(v))) {
    if (SOLO && !nom.includes(SOLO)) continue;
    const gg = g.lento ? { ...g, k: g.k.map(([t, q], i) => [i >= 3 ? t + v * (g.lento - 1) * (i === 3 ? 1 : 1) : t, q]) } : g;
    for (const cam of camaras) for (let rep = 0; rep < REP; rep++) {
      const r = prueba(gg, cam, 7 + rep * 7919 + nom.length * 31 + cam.fps), e = r.fin || r.ini, q = g.quiere;
      let ok = r.golpes === 1 && !!e, por = r.golpes === 0 ? 'no lo ve' : r.golpes > 1 ? `${r.golpes} golpes` : '';
      if (ok && q.req !== undefined && (e.req || false) !== q.req) { ok = false; por = `sale ${e.req || 'golpe'}`; }
      if (ok && !q.req && e.req) { ok = false; por = `sale ${e.req}`; }
      if (ok && q.dir && dirDe(e.aimX) !== q.dir) { ok = false; por = `dirección ${dirDe(e.aimX)} (${e.aimX.toFixed(2)})`; }
      if (ok && !!q.gancho !== !!e.gancho) { ok = false; por = q.gancho ? 'no sale gancho' : 'sale gancho'; }
      if (ok && q.largo && !(e.aimY >= 0.6)) { ok = false; por = `no sale largo (${e.aimY.toFixed(2)})`; }
      if (ok && !q.largo && !q.req && e.aimY >= 0.6) { ok = false; por = 'sale largo'; }
      if (ok) tot.bien++; else { tot.mal++; if (r.golpes === 0) tot.perdidos++; }
      if (r.lat != null) tot.lat.push(r.lat);
      filas.push({ log: ok ? [] : r.log, gesto: nom, vel, cam: `${cam.fps}fps${cam.pierde ? '+pierde' : ''}`, ok, por, tipo: e ? `${e.tipo || 'golpe'}${e.req ? '/' + e.req : ''} x${e.aimX.toFixed(2)} y${e.aimY.toFixed(2)} f${e.power.toFixed(2)}` : '', lat: r.lat });
    }
  }
  for (const [nom, g] of Object.entries(NADA)) {
    if (SOLO && !nom.includes(SOLO)) continue;
    for (const cam of camaras.slice(0, 3)) for (let rep = 0; rep < REP; rep++) { const r = prueba(g, cam, 11 + rep * 7919 + nom.length * 31 + cam.fps); if (r.golpes) tot.falsos += r.golpes; else tot.nada++; filas.push({ log: r.log, gesto: nom, vel: '-', cam: `${cam.fps}fps`, ok: r.golpes === 0, por: r.golpes ? `${r.golpes} golpe(s) falso(s): ${(r.ini?.tipo || 'golpe') + (r.ini?.req ? '/' + r.ini.req : '')}` : '', tipo: '', lat: null }); }
  }
  // ---- una sesión seguida (la fuerza, ya hecha a quien juega: cinco golpes normales y luego suaves y fuertes)
  function sesion(lista, cam) {
    const C = new CamaraCuerpo(document.body); C.nombres = {}; C.cuenta = () => true; const fin = [];
    C.onGolpeFin = (e) => fin.push(e);
    let t = 0, i = 0, desde = 1.6; semilla = 99;
    const plan = lista.map((g) => { const d = g.k[g.k.length - 1][0], q = { g, t0: desde, d }; desde += d + 1.2; return q; });
    while (t < desde) { const q = plan.find(q => t >= q.t0 && t <= q.t0 + q.d); let D = REPOSO_D, I = REPOSO_I;
      if (q) { const m = tramo(q.g.k, t - q.t0); if (q.g.mano === 'D') D = m; else I = m; }
      window.__camaraCuerpo.pose(puntos({}, D, I, cam.ruido, false), 100 + t); i++; t = i / cam.fps; }
    C.stop(); return fin.map(e => +e.power.toFixed(2));
  }
  const Gs = { s: G(0.34), n: G(0.22), f: G(0.14) };
  const fuerza = sesion([...Array(5).fill(Gs.n['D ancho']), Gs.s['D ancho'], Gs.n['D ancho'], Gs.f['D ancho'], Gs.s['D dos paredes'], Gs.n['D dos paredes'], Gs.f['D dos paredes'], Gs.s['D cortada'], Gs.f['D cortada']], { fps: 30, ruido: 1.2 });
  const L = tot.lat.slice().sort((a, b) => a - b);
  return { fuerza, filas, tot: { ...tot, lat: L.length ? { mediana: L[L.length >> 1], p90: L[Math.floor(L.length * 0.9)] } : null } };
}, { SOLO, EXTRA: !!process.env.EXTRA });

for (const f of res.filas) if (!process.env.FALLOS || !f.ok) console.log(`${f.ok ? '  ' : '✗ '}${f.gesto.padEnd(28)} ${f.vel.padEnd(7)} ${f.cam.padEnd(13)} ${f.ok ? f.tipo : f.por + (f.tipo ? '  [' + f.tipo + ']' : '')}${f.lat != null ? `  ${Math.round(f.lat * 1000)} ms` : ''}${process.env.DET && f.log?.length ? '\n      ' + f.log.join('\n      ') : ''}`);
const T = res.tot;
if (!SOLO) console.log(`\nfuerza en una sesión (5 golpes normales y luego: ancho suave, normal, fuerte · dos paredes suave, normal, fuerte · cortada suave, fuerte): ${res.fuerza.slice(5).join(' · ')}  (los cinco primeros: ${res.fuerza.slice(0, 5).join(' · ')})`);
console.log(`\ngolpes bien leídos: ${T.bien}/${T.bien + T.mal} (sin ver: ${T.perdidos}) · movimientos sin golpe: ${T.nada}/${T.nada + (res.filas.filter(f => f.vel === '-' && !f.ok).length)} (golpes falsos: ${T.falsos})` + (T.lat ? ` · retraso del golpe: ${Math.round(T.lat.mediana * 1000)} ms (90 %: ${Math.round(T.lat.p90 * 1000)} ms)` : ''));
if (errs.length) console.log('errores:', errs.join(' | '));
await b.close(); process.exit(T.mal || T.falsos || errs.length ? 1 : 0);
