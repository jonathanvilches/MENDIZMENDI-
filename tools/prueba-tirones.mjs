// LOS TIRONES DE LOS PELOTARIS EN UN PARTIDO DE VERDAD (2 ene 2027; el autor: «tenemos que revisar todos los movimientos de todos los personajes, de todos
// los pelotaris. Tenemos que conseguir el mayor realismo absoluto posible»). Juega un partido libre contra la máquina con el piloto automático, a 60 imágenes
// por segundo justas, y mide en cada hueso del cuerpo de los dos pelotaris, tal como se ven, cuánto se aparta su giro de seguir como venía: grados por
// imagen² (un brazo de verdad, en su golpe más rápido, no pasa de 15-20). Imágenes seguidas con tirón cuentan una vez, la peor.
//   T1 al bajar a por la pelota (fase «baja» de un golpe que no sea el saque), el peor tirón no es del antebrazo más de dos veces cada 45 s de partido.
//      Lo era cinco o seis veces por minuto, y de hasta 47°/imagen²: el brazo se estiraba hasta un milímetro de recto y, con la pelota al límite, el codo se
//      abría de golpe y paraba en seco (glbChar.js, manoA; ahora, el tope blando de hastaDonde). SIN=codo: el brazo, como antes.
// Y el censo de todos los tirones de más de 12°/imagen², por golpe y fase, para ir a por los siguientes (las rodillas al salir corriendo después de pegar
// y la muñeca que gira tarde en los golpes bajos: pendientes).
// Uso: [SEG=180] [SIN=codo] [VER=12] node tools/prueba-tirones.mjs   (URL=… si no es el 5190)
import { chromium } from 'playwright-core';
const BASE = process.env.URL || 'http://127.0.0.1:5190', SEG = +(process.env.SEG || 180), UMB = 12, T1 = Math.ceil(SEG / 22.5), SIN = (process.env.SIN || '').split(',').filter(Boolean);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 480, height: 320 } }), errores = []; p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
await p.addInitScript((SIN) => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0'); localStorage.setItem('herrizherri-comentarios', 'no');
  localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } })); if (SIN.includes('codo')) globalThis.__codoBloquea = true; }, SIN);
await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 });
const R = await p.evaluate(([SEG, UMB]) => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, T = window.__THREE; rt.active = false; Ma.hud?.closePanel?.(); Ma.paused = false; g.autoplay = true; g.target = 99;
  const pasa = (dt) => { if (Ma.hud?.panelEl) Ma.hud.closePanel(); if (Ma.replay) Ma.replay = null; rt.elapsed += dt; rt.step(dt, G, rt.input); };
  const CUERPO = /(Hips|Spine\d?|Neck|Head|Shoulder|Arm|ForeArm|Hand|UpLeg|Leg|Foot)$/, E = {}, ev = [], q1 = new T.Quaternion(), q2 = new T.Quaternion();
  for (const w of ['you', 'rival']) { const c = Ma.o[w].rig.char, H = []; c.root.traverse(o => { if (o.isBone && CUERPO.test(o.name)) H.push({ o, n: o.name.replace('mixamorig', ''), a: null, b: null }); }); E[w] = { c, H, et: '', hace: 0 }; }
  let t = 0, golpes = 0; const N = Math.round(SEG * 60);
  for (let i = 0; i < N; i++) { pasa(1 / 60); t += 1 / 60;
    for (const w of ['you', 'rival']) { const e = E[w], c = e.c, ge = c._ge, et = ge ? ge.n.replace(/L$/, '') + ':' + ge.fase : (c.oneShot?.name ? 'gesto ' + c.oneShot.name : c.currentName); if (et !== e.et) { if (/:sigue$/.test(et) && !/:sigue$/.test(e.et)) golpes++; e.et = et; }
      // (lo que se aparta el giro de cada hueso de seguir girando como en la imagen de antes)
      let peor = 0, cual = '';
      for (const h of e.H) { const q = h.o.quaternion; if (h.a && h.b) { q1.copy(h.b).invert().multiply(h.a); q2.copy(h.a).multiply(q1); const d = 2 * Math.acos(Math.min(1, Math.abs(q2.dot(q)))) * 57.296; if (d > peor) { peor = d; cual = h.n; } } h.b = (h.b || new T.Quaternion()).copy(h.a || q); h.a = (h.a || new T.Quaternion()).copy(q); }
      // (al cambiar de fase el partido —los pelotaris cambian de sitio de un salto—, tres imágenes sin medir)
      if (g.phase !== e.fase) { e.fase = g.phase; e.salta = 3; } if (e.salta > 0) { e.salta--; continue; }
      if (peor > UMB) ev.push({ t: +t.toFixed(2), w, et, cual, d: +peor.toFixed(1) }); } }
  return { ev, golpes }; }, [SEG, UMB]);
await b.close();
// (una racha de imágenes seguidas con tirón cuenta una vez: la peor)
const rachas = []; for (const e of R.ev) { const u = rachas.at(-1); if (u && u.w === e.w && e.t - u.fin < 0.06) { u.fin = e.t; if (e.d > u.d) Object.assign(u, { d: e.d, cual: e.cual, et: e.et }); } else rachas.push({ ...e, fin: e.t }); }
const por = {}; for (const r of rachas) (por[`${r.w} ${r.et}`] ||= []).push(r);
for (const [k, a] of Object.entries(por).sort((x, y) => y[1].length - x[1].length).slice(0, +(process.env.VER || 12))) { const hu = {}; for (const r of a) hu[r.cual] = (hu[r.cual] || 0) + 1;
  console.log(String(a.length).padStart(3), k.padEnd(24), 'peor', Math.max(...a.map(r => r.d)).toFixed(0).padStart(3) + '°', Object.entries(hu).sort((x, y) => y[1] - x[1]).slice(0, 4).map(([n, c]) => n + '×' + c).join(' ')); }
const t1 = rachas.filter(r => /:baja$/.test(r.et) && !/^SaqueG/.test(r.et) && /ForeArm$/.test(r.cual)), mal = [];
console.log(`tirones de más de ${UMB}°/imagen²: ${rachas.length} en ${SEG} s de partido (${(rachas.length * 60 / SEG).toFixed(0)} por minuto), ${R.golpes} golpes · del antebrazo al bajar a por la pelota: ${t1.length} (como mucho, ${T1})`);
if (R.golpes < SEG / 6) mal.push(`el partido no se ha jugado: ${R.golpes} golpes en ${SEG} s`);
if (t1.length > T1) mal.push(`T1: ${t1.length} tirones del antebrazo al bajar a por la pelota, más de ${T1} (${t1.slice(0, 4).map(r => `${r.w} ${r.et} t${r.t}: ${r.d.toFixed(0)}°`).join(' · ')}…)`);
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores)); process.exit(mal.length || errores.length ? 1 : 0);
