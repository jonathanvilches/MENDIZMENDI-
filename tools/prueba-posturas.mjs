// LAS POSTURAS DE LOS GOLPES, MEDIDAS EN UN PARTIDO (23 dic 2026; el autor, con capturas de la derecha: «Estas posturas están mal», «no sé si hay algún
// movimiento que esté bien, están todos mal», «tienes que revisar todo a fondo»). Juega un partido —la máquina y tu pelotari llevado por la máquina— y en
// cada golpe mira el cuerpo, imagen a imagen, desde que arma hasta que acaba:
//   P1  al pegar, la mano toca la pelota: la palma, a menos de 30 cm de ella
//   P2  al pegar, la mano va por delante de la cadera —hacia el frontis—, no detrás del cuerpo
//   P3  al pegar, el brazo va largo: el codo, a más de 115°
//   P4  al pegar parado o andando, los pies van separados —una base—: más de 32 cm de tobillo a tobillo
//   P5  bajando, la mano no pasa por detrás de la espalda: si va por detrás del cuerpo, por su lado
//   P6  el golpe es el de la altura de la pelota: ni agachado a una pelota del pecho para arriba, ni de alto a una de la rodilla
//   P7  el tronco no se tumba: la espalda, a menos de 75° de la vertical
//   P8  cuando pega, las piernas son las del golpe o las de la carrera, no media de cada
//   P9  al pegar, la palma mira al frontis (el autor, 23 dic 2026: «en la mayoría de golpeos la palma de la mano siempre está mirando hacia el
//       frontis»): de cara a él —a menos de 50°: la palma mira adonde sale la pelota, algo hacia arriba y hacia la pared o el ancho—; la cortada y el gancho,
//       que la cruzan, a menos de 60. Antes de este arreglo iba de canto: 70° de media
//   P10 pegando parado o andando, pisa: el pie que apoya, en el suelo —ninguno de los dos queda en el aire a la vez—
// Cada regla admite unos pocos golpes forzados (MAX: la parte de los golpes que puede fallarla). Acaba con «mal []».
//   URL=http://127.0.0.1:5195 (o 5190, la web compilada) · SEG=70 · RE=^Hit (solo esos) · LOG=1 (cada golpe) · FLAGS=__derechaVieja,…
import { chromium } from 'playwright-core';
const URL = process.env.URL || 'http://127.0.0.1:5190', SEG = +(process.env.SEG || 70), LOG = !!process.env.LOG, RE = process.env.RE || '.', N = +(process.env.N || 999), HILOS = +(process.env.HILOS || 3);
const MAX = { P1: 0.12, P2: 0.10, P3: 0.15, P4: 0.12, P5: 0.10, P6: 0.08, P7: 0.08, P8: 0.15, P9: 0.10, P10: 0.05 };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errores = [];
async function partida(semilla) {
  const p = await b.newPage({ viewport: { width: 480, height: 270 } }); p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
  await p.addInitScript(({ fl, s }) => { for (const k of fl) window[k] = 1; let a = s >>> 0; if (s) Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-comentarios', 'no'); localStorage.setItem('herrizherri-pelota-repe', '0');
    localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } })); }, { fl: (process.env.FLAGS || '').split(',').filter(Boolean), s: semilla });
  await p.goto(URL + '/?app=pilota', { timeout: 120000 }); await p.waitForSelector('.hp-jugar', { timeout: 120000 }); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
  await p.waitForSelector('.pm-pant', { timeout: 120000 }); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
  await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 120000, polling: 300 });
  const r = await p.evaluate(({ seg, N }) => {
    const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, T = window.__THREE, V = () => new T.Vector3(); rt.active = false; Ma.hud?.closePanel?.(); Ma.paused = false; g.autoplay = true; g.target = 99; if (g.phase === 'intro') g.start(); Ma.cere = null; rt.renderer.render = () => {};
    const B = {}, act = { you: null, rival: null }, out = []; for (const w of ['you', 'rival']) { const m = B[w] = {}; Ma.o[w].rig.char.root.traverse(o => { if (o.isBone) m[o.name.replace(/^mixamorig:?/, '')] ||= o; }); }
    const grp = Ma.court.group, o0 = V(), fz = V(), fx = V(), W = (w, n) => B[w][n].getWorldPosition(V());
    // (hacia dónde mira la palma: de los nudillos del índice a los del meñique y hacia los dedos, como tools/pelotari-posturas.html; y su ángulo con el frontis)
    const palma = (w, s) => { const H = W(w, s + 'Hand'), I = W(w, s + 'HandIndex1'), P = W(w, s + 'HandPinky1'), M = W(w, s + 'HandMiddle1'), n = V().crossVectors(M.sub(H), I.sub(P)).normalize(); if (s === 'Right') n.negate(); return Math.acos(Math.max(-1, Math.min(1, n.dot(fz)))) * 180 / Math.PI; };
    const suela = (w, s) => Math.min(W(w, s + 'ToeBase').y, W(w, s + 'Foot').y - 0.07) - W(w, 'LeftFoot').setY(0).y - grp.localToWorld(V().set(0, 0, 0)).y;
    const ang = (a, b2, c) => a.sub(b2).angleTo(c.sub(b2)) * 180 / Math.PI, t0 = performance.now(); let cuadro = 0;
    while (performance.now() - t0 < seg * 1000 && out.length < N) {
      rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); cuadro++; if (Ma.hud?.panelEl) Ma.hud.closePanel?.(); if (Ma.replay) { Ma.endReplay(); continue; }
      grp.localToWorld(o0.set(0, 0, 0)); fz.copy(grp.localToWorld(V().set(0, 0, -1))).sub(o0).normalize();   // (hacia el frontis; el signo, comprobado abajo con la pelota)
      for (const w of ['you', 'rival']) { const c = Ma.o[w].rig.char, ge = c._ge; let s = act[w];
        if (!ge || ge.n === 'SaqueG' || ge.fase === 'deshace' || ge.fase === 'pasa') { if (s?.imp) out.push(s); act[w] = null; continue; }
        if (!s || (s.imp && ge.fase === 'arma')) { if (s?.imp) out.push(s); s = act[w] = { w, L: [], imp: null }; }
        const q = c.golpeVivo || ge.n, izq = /L$/.test(ge.n) || /^Gancho/.test(ge.n), sd = izq ? 'Left' : 'Right';
        const hp = W(w, 'Hips'), a = W(w, sd + 'Arm'), e = W(w, sd + 'ForeArm'), h = W(w, sd + 'Hand'), l = W(w, 'LeftFoot'), r = W(w, 'RightFoot'), nk = W(w, 'Neck'), otro = W(w, (izq ? 'Right' : 'Left') + 'Arm');
        const lat = a.clone().sub(otro).setY(0).normalize(), d = h.clone().sub(hp), tr = nk.clone().sub(hp).normalize(), med = a.clone().add(otro).multiplyScalar(0.5), dP = h.clone().sub(med), frente = V().crossVectors(lat, V().set(0, izq ? -1 : 1, 0)).normalize();   // (frente: hacia dónde mira el pecho)
        const f = { dbg: globalThis.__dbgPies ? `I ${(suela(w, 'Left') * 100).toFixed(0)} D ${(suela(w, 'Right') * 100).toFixed(0)} pasoI ${c._anc?.paso[0]?.t.toFixed(2) ?? '-'} pasoD ${c._anc?.paso[1]?.t.toFixed(2) ?? '-'} w ${c._anc?.w.toFixed(2)} u ${c._abajo?.u?.toFixed(2)} h ${((c._abajo?.h || 0) * 100).toFixed(0)} a ${((c._abajo?.a || 0) * 57).toFixed(0)} pisa ${((c._pisaInfo?.alto || 0) * 100).toFixed(0)} cad ${(W(w, 'Hips').y - grp.localToWorld(V()).y).toFixed(2)}` : '', n: ge.n, fase: ge.fase, t: ge.t, sp: c.speed || 0, pi: ge.piernas || 0, codo: ang(a.clone(), e.clone(), h.clone()), del: d.dot(fz), pies: Math.hypot(l.x - r.x, l.z - r.z), tr: Math.acos(Math.min(1, tr.y)) * 57.3, lat: dP.dot(lat), tras: dP.dot(frente), y: h.y, cl: c.currentName, palma: palma(w, sd), piso: c._alturaPies?.() ?? 0 };
        s.L.push(f);
        // (la imagen en que pega: la primera de «sigue» o, si al golpe le faltaba un poco y aún lo está acabando —alcanza—, esa misma, no la de después: ahí la
        // pelota ya ha salido. 24 dic 2026: desde que el golpe va a compás con la pelota, le falta un pelo en uno de cada diez)
        if (!s.imp && (ge.fase === 'sigue' || (ge.fase === 'baja' && ge.hecho && ge.alcanza != null))) { const pm = Ma.palmaGolpe(w), bw = grp.localToWorld(V().set(g.ball.p.x, g.ball.p.y, g.ball.p.z)); s.imp = { ...f, n: ge.n, i: s.L.length - 1, yB: g.ball.p.y, dist: pm ? pm.distanceTo(bw) : 9, vz: g.ball.v?.z, cuadro, armo: s.L[Math.max(0, s.L.length - 14)].n }; } }
    }
    return { out: out.map(s => ({ w: s.w, imp: s.imp, tras: Math.min(...s.L.slice(Math.max(0, s.imp.i - 12), s.imp.i + 1).map(f => f.tras < -0.10 ? f.lat : 9)), tr: Math.max(...s.L.slice(Math.max(0, s.imp.i - 12), s.imp.i + 8).map(f => f.tr)), piA: s.L.slice(Math.max(0, s.imp.i - 5), s.imp.i + 1).map(f => f.pi) })), cuadro };
  }, { seg: SEG, N });
  await p.close(); return r;
}
const R = (await Promise.all(Array.from({ length: HILOS }, (_, i) => partida(i ? 1000 + i * 77 : 991)))), todos = R.flatMap(r => r.out).filter(s => new RegExp(RE).test(s.imp.n) && s.imp.dist < 1.0);   // (a más de un metro de la pelota no es un golpe: es el gesto al aire del que no llegó)
// (hacia el frontis: el lado al que sale la pelota en la mayoría de los golpes)
const fam = (n) => n.replace(/L$/, ''), ALT = { Low: [0, 1.05], Cortada: [0, 1.15], DejadaBaja: [0, 1.05], BotePronto: [0, 0.75], Hit: [0.35, 1.6], Dejada: [0.35, 1.6], High: [1.1, 9], Volea: [0.85, 9], Besagain: [1.1, 9], Gancho: [1.0, 9] };
const REG = { P1: s => s.imp.dist > 0.30, P2: s => s.imp.del < -0.03, P3: s => s.imp.codo < 115, P4: s => s.imp.sp < 2 && s.imp.pies < 0.32, P5: s => s.tras < 0.03, P6: s => { const a = ALT[fam(s.imp.n)]; return a && (s.imp.yB < a[0] - 0.1 || s.imp.yB > a[1] + 0.1); }, P7: s => s.tr > 75, P8: s => s.imp.pi > 0.15 && s.imp.pi < 0.6, P9: s => s.imp.palma > (/^(Cortada|Gancho)/.test(s.imp.n) ? 60 : 50), P10: s => s.imp.sp < 2 && s.imp.piso > 0.03 };
const mal = [], cuenta = {}; for (const [k, f] of Object.entries(REG)) { const m = todos.filter(f); cuenta[k] = m.length; for (const s of m) (s.mal ||= []).push(k); if (todos.length >= 10 && m.length > Math.max(1, MAX[k] * todos.length)) mal.push(`${k}: ${m.length} de ${todos.length} (${[...new Set(m.map(s => s.imp.n))].join(', ')})`); }
if (LOG) for (const s of todos.sort((a, c) => a.imp.n.localeCompare(c.imp.n))) console.log(`${s.imp.n.padEnd(11)} ${s.imp.armo !== s.imp.n ? ('de ' + s.imp.armo).padEnd(14) : ''.padEnd(14)} pelota ${s.imp.yB.toFixed(2)} palma ${(s.imp.dist * 100).toFixed(0).padStart(3)} delante ${(s.imp.del * 100).toFixed(0).padStart(4)} codo ${s.imp.codo.toFixed(0)} pies ${(s.imp.pies * 100).toFixed(0).padStart(3)} v ${s.imp.sp.toFixed(1)} piernas ${s.imp.pi.toFixed(2)} tronco ${s.tr.toFixed(0)} palma-frontis ${s.imp.palma.toFixed(0)} piso ${(s.imp.piso * 100).toFixed(0)} tras ${s.tras > 5 ? '-' : (s.tras * 100).toFixed(0)} ${(s.mal || []).join(' ')} ${s.imp.dbg}`);
const porG = {}; for (const s of todos) { const k = fam(s.imp.n); (porG[k] ||= [0, 0]); porG[k][0]++; if (s.mal) porG[k][1]++; }
console.log('golpes', todos.length, JSON.stringify(porG), 'por regla', JSON.stringify(cuenta)); if (todos.length < 10) mal.push('muy pocos golpes: ' + todos.length);
console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify(errores)); await b.close(); process.exit(mal.length || errores.length ? 1 : 0);
