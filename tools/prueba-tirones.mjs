// LOS TIRONES DE LOS PELOTARIS EN UN PARTIDO DE VERDAD (2 ene 2027; el autor: «tenemos que revisar todos los movimientos de todos los personajes, de todos
// los pelotaris. Tenemos que conseguir el mayor realismo absoluto posible»). Juega un partido libre contra la máquina con el piloto automático, a 60 imágenes
// por segundo justas, y mide en cada hueso del cuerpo de los dos pelotaris, tal como se ven, cuánto se aparta su giro de seguir como venía: grados por
// imagen² (un brazo de verdad, en su golpe más rápido, no pasa de 15-20). Imágenes seguidas con tirón cuentan una vez, la peor.
//   T1 al bajar a por la pelota (fase «baja» de un golpe que no sea el saque), el peor tirón no es del antebrazo más de dos veces cada 45 s de partido.
//      Lo era cinco o seis veces por minuto, y de hasta 47°/imagen²: el brazo se estiraba hasta un milímetro de recto y, con la pelota al límite, el codo se
//      abría de golpe y paraba en seco (glbChar.js, manoA; ahora, el tope blando de hastaDonde). SIN=codo: el brazo, como antes.
//   T2 después de pegar (fase «sigue» de un golpe que no sea el saque), el peor tirón no es de una pierna más de 50 veces por cada cien golpes. Lo era 76-85
//      veces, y de hasta 39°/imagen²: al salir corriendo, los pies daban sus pasos de uno en uno y el que esperaba turno se quedaba clavado con la pierna
//      recta, arrastrada; al tocarle, la rodilla se doblaba de golpe (glbChar.js, _anclaPies: ahora el pie al que la pierna ya no llega se levanta sin
//      esperar, y la rodilla tiene masa: rodillaConMasa). Con el arreglo, 11-31. SIN=pie,rodilla: como antes.
//   T3 en un golpe —saque incluido—, el peor tirón no es de una mano más de 45 veces por cada cien golpes. Lo era 93-97 veces, y de hasta 43°/imagen²: la mano se
//      quedaba quieta y daba todo su giro hacia el frontis en una imagen, una décima antes de tocar la pelota; después se seguía colocando cuando la pelota ya se
//      había ido, y en el saque se soltaba en tres imágenes (glbChar.js, orientaMano: ahora el giro del antebrazo y el doblez de la muñeca, cada uno por su
//      lado, y al soltarse la mano sigue con el impulso que llevaba). Con el arreglo, 17.
//   T4 antes del saque, el antebrazo del que pasa la pelota no da tirones: como mucho, uno cada 90 s. Daba uno en cada pase, de 15°/imagen²: el balanceo
//      entraba en una décima y suavizado dos veces (match.js, paseIK).
// Y el censo de todos los tirones de más de 12°/imagen², por golpe y fase, para ir a por los siguientes (las piernas al armar los bajos, la pierna izquierda
// al echar a andar y el brazo en la estirada: pendientes).
// Uso: [SEG=180] [SIN=codo,pie,rodilla] [VER=12] node tools/prueba-tirones.mjs   (URL=… si no es el 5190)
// Para cazar uno: DUMP="Low:sigue" [HUESO="Leg$"] [MIN=20] vuelca las imágenes de antes y de después de los tres primeros tirones de ese golpe y fase en
// esos huesos (tirón/giro por imagen, en grados) con lo que decide el cuerpo: pies plantados (anc, w, paso), velocidad, piernas del golpe (pl, pi), marcha, lo estirada que va cada pierna y la altura del pie (al), la rodilla (rod) y lo que baja el pie a posarse (posa); con HUESO de la mano, lo que gira la mano hacia el golpe (mun: cuánto lleva, de 0 a 1; los grados que pide rodar el antebrazo, los que rueda, y los que dobla la muñeca).
import { chromium } from 'playwright-core';
const VOLCAR = process.env.DUMP ? { re: process.env.DUMP, hueso: process.env.HUESO || 'Leg$', min: +(process.env.MIN || 20) } : null;
const BASE = process.env.URL || 'http://127.0.0.1:5190', SEG = +(process.env.SEG || 180), UMB = 12, T1 = Math.ceil(SEG / 22.5), T2 = 50, T3 = 45, T4 = Math.ceil(SEG / 90), SIN = (process.env.SIN || '').split(',').filter(Boolean);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 480, height: 320 } }), errores = []; p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
await p.addInitScript(([SIN, VER_MUN]) => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0'); localStorage.setItem('herrizherri-comentarios', 'no');
  localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } })); if (VER_MUN) globalThis.__munDbg = 1; if (SIN.includes('codo')) globalThis.__codoBloquea = true; if (SIN.includes('rodilla')) globalThis.__rodillaDeGolpe = true; if (SIN.includes('pie')) globalThis.__pieEsperaTurno = true; }, [SIN, !!VOLCAR && /Hand/.test(VOLCAR.hueso)]);
await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 });
const R = await p.evaluate(([SEG, UMB, V]) => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, T = window.__THREE; rt.active = false; Ma.hud?.closePanel?.(); Ma.paused = false; g.autoplay = true; g.target = 99;
  const pasa = (dt) => { if (Ma.hud?.panelEl) Ma.hud.closePanel(); if (Ma.replay) Ma.replay = null; rt.elapsed += dt; rt.step(dt, G, rt.input); };
  const CUERPO = /(Hips|Spine\d?|Neck|Head|Shoulder|Arm|ForeArm|Hand|UpLeg|Leg|Foot)$/, E = {}, ev = [], q1 = new T.Quaternion(), q2 = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3();
  for (const w of ['you', 'rival']) { const c = Ma.o[w].rig.char, H = []; c.root.traverse(o => { if (o.isBone && CUERPO.test(o.name)) H.push({ o, n: o.name.replace('mixamorig', ''), a: null, b: null }); }); E[w] = { c, H, et: '', hace: 0 }; }
  let t = 0, golpes = 0; const N = Math.round(SEG * 60), vol = [], reE = V && new RegExp(V.re), reH = V && new RegExp(V.hueso), f2 = (x) => +(+x || 0).toFixed(2);
  for (let i = 0; i < N; i++) { pasa(1 / 60); t += 1 / 60;
    for (const w of ['you', 'rival']) { const e = E[w], c = e.c, ge = c._ge, et = ge ? ge.n.replace(/L$/, '') + ':' + ge.fase : (c.oneShot?.name ? 'gesto ' + c.oneShot.name : c.currentName); if (et !== e.et) { if (/:sigue$/.test(et) && !/:sigue$/.test(e.et)) golpes++; e.et = et; }
      // (lo que se aparta el giro de cada hueso de seguir girando como en la imagen de antes)
      let peor = 0, cual = '';
      for (const h of e.H) { const q = h.o.quaternion; if (h.a && h.b) { q1.copy(h.b).invert().multiply(h.a); q2.copy(h.a).multiply(q1); const d = 2 * Math.acos(Math.min(1, Math.abs(q2.dot(q)))) * 57.296; if (d > peor) { peor = d; cual = h.n; } h.dd = d; h.vv = 2 * Math.acos(Math.min(1, Math.abs(h.a.dot(q)))) * 57.296; } h.b = (h.b || new T.Quaternion()).copy(h.a || q); h.a = (h.a || new T.Quaternion()).copy(q); }
      if (V) { const A = c._anc, ge = c._ge; (e.hist ||= []).push({ t: +t.toFixed(3), et, hs: e.H.filter(h => reH.test(h.n) && h.dd != null).map(h => `${h.n} ${h.dd.toFixed(0)}/${h.vv.toFixed(0)}`).join(' · '),
          s: { anc: f2(c._geAncla), w: f2(A?.w), paso: A ? (A.paso[0] ? 'I' : '-') + (A.paso[1] ? 'D' : '-') : '', v: f2(c.speed), pl: ge ? f2(ge.pl) : null, k: ge ? f2(ge.k) : null, pi: f2(c._gePiernas), loc: c.currentName, que: ((r) => g.phase + (r ? ` ${r.quien === w ? 'pasa' : ''} ${r.r.fase} ${f2(r.r.s ?? r.r.q ?? r.r.u)}` : ''))(Ma.ritoInfo?.()), mun: c._munDbg && Object.values(c._munDbg).join(' '), al: A?.pies?.map(B => { const S = B.UpLeg.getWorldPosition(v1), K = B.Leg.getWorldPosition(v2), l1 = S.distanceTo(K), H = B.Foot.getWorldPosition(v3); return f2(S.distanceTo(H) / (l1 + K.distanceTo(H))) + '@' + f2(H.y); }).join(' '), rod: A?.rod?.map(r => Math.round(r.th * 57.3)).join(' '), posa: c._posaP?.map(f2).join(' ') } }); if (e.hist.length > 15) e.hist.shift();
        if (e.pend > 0) { if (--e.pend === 0) vol.push({ w, filas: e.hist.slice() }); } else if (vol.length < 3 && peor >= V.min && reE.test(w + ' ' + et) && reH.test(cual)) e.pend = 5; }
      // (al cambiar de fase el partido —los pelotaris cambian de sitio de un salto—, tres imágenes sin medir)
      if (g.phase !== e.fase) { e.fase = g.phase; e.salta = 3; } if (e.salta > 0) { e.salta--; continue; }
      if (peor > UMB) ev.push({ t: +t.toFixed(2), w, et, cual, d: +peor.toFixed(1) }); } }
  return { ev, golpes, vol }; }, [SEG, UMB, VOLCAR]);
await b.close();
for (const v of R.vol) { console.log('--- ' + v.w); for (const r of v.filas) console.log('  ', String(r.t).padEnd(8), r.et.padEnd(16), r.hs.padEnd(44), JSON.stringify(r.s)); }
// (una racha de imágenes seguidas con tirón cuenta una vez: la peor)
const rachas = []; for (const e of R.ev) { const u = rachas.at(-1); if (u && u.w === e.w && e.t - u.fin < 0.06) { u.fin = e.t; if (e.d > u.d) Object.assign(u, { d: e.d, cual: e.cual, et: e.et }); } else rachas.push({ ...e, fin: e.t }); }
const por = {}; for (const r of rachas) (por[`${r.w} ${r.et}`] ||= []).push(r);
for (const [k, a] of Object.entries(por).sort((x, y) => y[1].length - x[1].length).slice(0, +(process.env.VER || 12))) { const hu = {}; for (const r of a) hu[r.cual] = (hu[r.cual] || 0) + 1;
  console.log(String(a.length).padStart(3), k.padEnd(24), 'peor', Math.max(...a.map(r => r.d)).toFixed(0).padStart(3) + '°', Object.entries(hu).sort((x, y) => y[1] - x[1]).slice(0, 4).map(([n, c]) => n + '×' + c).join(' ')); }
const t1 = rachas.filter(r => /:baja$/.test(r.et) && !/^SaqueG/.test(r.et) && /ForeArm$/.test(r.cual)), mal = [];
const t2 = rachas.filter(r => /:sigue$/.test(r.et) && !/^SaqueG/.test(r.et) && /Leg$/.test(r.cual)), t2c = t2.length * 100 / Math.max(1, R.golpes);
const t3 = rachas.filter(r => /:(arma|baja|sigue)$/.test(r.et) && /Hand$/.test(r.cual)), t3c = t3.length * 100 / Math.max(1, R.golpes), t4 = rachas.filter(r => /^Idle/.test(r.et) && /ForeArm$/.test(r.cual));
console.log(`tirones de más de ${UMB}°/imagen²: ${rachas.length} en ${SEG} s de partido (${(rachas.length * 60 / SEG).toFixed(0)} por minuto), ${R.golpes} golpes · del antebrazo al bajar a por la pelota: ${t1.length} (como mucho, ${T1}) · de una pierna después de pegar: ${t2.length}, ${t2c.toFixed(0)} de cada cien golpes (como mucho, ${T2}), el peor de ${Math.max(0, ...t2.map(r => r.d)).toFixed(0)}° · de una mano en un golpe: ${t3.length}, ${t3c.toFixed(0)} de cada cien golpes (como mucho, ${T3}), el peor de ${Math.max(0, ...t3.map(r => r.d)).toFixed(0)}° · del antebrazo antes del saque: ${t4.length} (como mucho, ${T4})`);
if (R.golpes < SEG / 6) mal.push(`el partido no se ha jugado: ${R.golpes} golpes en ${SEG} s`);
if (t1.length > T1) mal.push(`T1: ${t1.length} tirones del antebrazo al bajar a por la pelota, más de ${T1} (${t1.slice(0, 4).map(r => `${r.w} ${r.et} t${r.t}: ${r.d.toFixed(0)}°`).join(' · ')}…)`);
if (t2c > T2) mal.push(`T2: ${t2.length} tirones de una pierna después de pegar en ${R.golpes} golpes, ${t2c.toFixed(0)} de cada cien, más de ${T2} (${t2.slice(0, 4).map(r => `${r.w} ${r.et} t${r.t}: ${r.d.toFixed(0)}°`).join(' · ')}…)`);
if (t3c > T3) mal.push(`T3: ${t3.length} tirones de una mano en ${R.golpes} golpes, ${t3c.toFixed(0)} de cada cien, más de ${T3} (${t3.slice(0, 4).map(r => `${r.w} ${r.et} t${r.t}: ${r.d.toFixed(0)}°`).join(' · ')}…)`);
if (t4.length > T4) mal.push(`T4: ${t4.length} tirones del antebrazo antes del saque, más de ${T4} (${t4.slice(0, 4).map(r => `${r.w} t${r.t}: ${r.d.toFixed(0)}°`).join(' · ')}…)`);
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores)); process.exit(mal.length || errores.length ? 1 : 0);
