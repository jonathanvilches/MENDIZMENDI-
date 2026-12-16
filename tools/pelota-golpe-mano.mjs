// LA PELOTA EN LA MANO, GOLPE A GOLPE (9 dic 2026, noche; el autor, con un vídeo de una repetición: «La pelota no sale de la mano, no
// se ve perfectamente el golpeo de la pelota en la mano y de repente el rival se le pone el brazo extendido y no se le dobla ni nada.
// Por favor se tiene que ver en todo momento como la pelota golpea la mano durante el partido»). Un partido de Herri Pilota en piloto
// automático, con sus repeticiones, a 30 imágenes por segundo; mide:
//  · en cada golpe, de la pelota tal como se dibuja a la palma de la mano que pega, en la imagen del golpe y en las de alrededor
//    (cm): en el golpe, la pelota tiene que estar en la palma —su radio, unos 3 cm— y salir de ella;
//  · lo mismo en cada golpe de cada repetición;
//  · los brazos estirados y quietos: el codo recto (más de 160°) con el brazo levantado (más de 50°) durante más de un tercio de
//    segundo sin dar ningún golpe —un brazo de palo—, y los cambios bruscos del codo (grados por imagen).
// Uso: node tools/pelota-golpe-mano.mjs [segundos de partido] [carpeta para fotos]   (servidor en 5173; URL=… si no)   SEED=7
import { chromium } from 'playwright-core';
import { mkdirSync } from 'fs';
const SEG = +(process.argv[2] || 60), OUT = process.argv[3] || null, URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
if (OUT) mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })).newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message));
if (process.env.SEED) await p.addInitScript((n) => { let a = n >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, +process.env.SEED);
await p.addInitScript((cerca) => { window.__cerca = cerca; window.__repe = true; localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '1'); localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', seen: { heroBenat: true, dog: true } })); }, process.env.CERCA === 'ante' ? 'ante' : !!process.env.CERCA);
if (process.env.MUNDBG) await p.addInitScript(() => { globalThis.__munDbg = true; });
// (SIN=__sinMuneca,__sinGiraBrazo…: para comparar sin algún ajuste)
if (process.env.SIN) await p.addInitScript((l) => { for (const n of l.split(',')) globalThis[n] = true; }, process.env.SIN);
await p.goto(`${URL}/?app=pilota`, { timeout: 300000 });
await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(2000);
await p.click('.pm-pant [data-tab=jugar]').catch(() => {}); await p.waitForTimeout(300); await p.click('[data-a=libre]');
for (let i = 0; i < 300; i++) {
  const e = await p.evaluate(() => { const q = (s) => document.querySelector(s), M = window.__game?.pelotaMatch;
    if (M?.game) return 'JUEGO'; if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); else if (q('.pel-panel [data-pel-go]')) q('.pel-panel [data-pel-go]').click(); return ''; });
  if (e === 'JUEGO') break; await p.waitForTimeout(500);
}
await p.waitForTimeout(4000);
await p.evaluate(() => { const m = window.__game.pelotaMatch, g = m.game; if (g.phase === 'intro') g.start(); g.autoplay = true; g.target = 99; g.toServe(); window.__rt.active = false;
  // (lo que se mide en cada imagen)
  window.__gm = { paso() {
    const m = window.__game.pelotaMatch, g = m.game, C = m.court, V = C.ball.position.constructor;
    if (m.hud.panelEl) m.hud.closePanel?.();
    (window.__game.pelotaTick || ((d) => m.update(d)))(1 / 30);
    const bw = C.ball.visible ? C.ball.getWorldPosition(new V()) : null, bj = m.replay ? (() => { const f = m.replay.F[m.replay.i]; return f ? new V(f.b[0], f.b[1], f.b[2]) : null; })() : g.ball?.p ? new V(g.ball.p.x, g.ball.p.y, g.ball.p.z) : null, out = { ph: g.phase, rep: !!m.replay, t: m.t, P: {}, des: bw && bj ? C.ball.position.distanceTo(bj) * 100 : null, repG: m.replay ? m.replay.F[m.replay.i]?.g || null : null, repI: m.replay ? m.replay.i : -1 };
    // (lo que se retuercen el antebrazo y el bíceps: el giro de sus huesos de giro —ForeArmTwist, ArmTwist— respecto a su reposo, en grados)
    out.tw = {};
    for (const who of ['you', 'rival']) { const ch = m.o[who]?.rig?.char; if (!ch) continue; const Q = window.__rt.camera.quaternion.constructor;
      const R0 = ch.__r0 || (ch.__r0 = (() => { const r = {}; ch.root.traverse(o => { if (o.isSkinnedMesh) for (const [i, bb] of o.skeleton.bones.entries()) if (/(ForeArmTwist|ArmTwist)$/.test(bb.name) && !r[bb.name]) {
        const pi = o.skeleton.bones.indexOf(bb.parent), M = (k) => { const q = new Q(); o.skeleton.boneInverses[k].clone().invert().decompose(new V(), q, new V()); return q; };
        if (pi >= 0) r[bb.name] = { b: bb, q0: M(pi).invert().multiply(M(i)) }; } }); return r; })());
      for (const k in R0) { const { b, q0 } = R0[k], d = q0.clone().invert().multiply(b.quaternion), a = 2 * Math.acos(Math.min(1, Math.abs(d.w))) * 180 / Math.PI; out.tw[who + ':' + k.replace(/^mixamorig:?/, '')] = a; } }
    // (EL BRAZO SEGÚN LA ANATOMÍA. El codo, bisagra: su eje, sacado de la postura de reposo —en Mixamo, en cruz con la flexura del codo hacia
    // delante—; flexión + hacia la flexura, − pasado de recto. Y el giro del antebrazo: el ángulo de la palma respecto a la flexura alrededor
    // del antebrazo; 0° = palma hacia el lado de la flexura —supinación entera—, 90° = como en reposo —palma abajo en la cruz, o hacia el muslo
    // con el brazo colgando—, 170-180° = pronación entera)
    out.ana = {};
    for (const who of ['you', 'rival']) { const ch = m.o[who]?.rig?.char; if (!ch) continue; const Q = window.__rt.camera.quaternion.constructor;
      const A = ch.__ana || (ch.__ana = (() => { const r = {}; let sk = null; ch.root.traverse(o => { if (!sk && o.isSkinnedMesh && o.skeleton.bones.some(b => /RightForeArm$/.test(b.name))) sk = o.skeleton; }); if (!sk) return r;
        for (const sd of ['Left', 'Right']) { const by = (n) => sk.bones.find(b => b.name.endsWith(sd + n) && !b.name.endsWith(sd + n + 'Twist')) ; const Ab = by('Arm'), Fb = by('ForeArm'), Hb = by('Hand'); if (!Ab || !Fb || !Hb) continue;
          const M = (b) => sk.boneInverses[sk.bones.indexOf(b)].clone().invert(), P = (b) => new V().setFromMatrixPosition(M(b)), Qb = (b) => { const q = new Q(); M(b).decompose(new V(), q, new V()); return q; };
          const u = P(Fb).sub(P(Ab)).normalize(), c = new V(0, 0, 1).addScaledVector(u, -u.z).normalize(), h = u.clone().cross(c).normalize();
          r[sd] = { Ab, Fb, Hb, hL: h.applyQuaternion(Qb(Ab).invert()) }; }
        return r; })());
      for (const sd in A) { const { Ab, Fb, Hb, hL } = A[sd], W = (b) => b.getWorldPosition(new V()), u = W(Fb).sub(W(Ab)).normalize(), f = W(Hb).sub(W(Fb)).normalize();
        const h0 = hL.clone().applyQuaternion(Ab.getWorldQuaternion(new Q())), h = h0.clone().addScaledVector(u, -h0.dot(u)).normalize(), c = h.clone().cross(u).normalize(), flex = Math.atan2(u.clone().cross(f).dot(h), u.dot(f)) * 180 / Math.PI, lado = Math.asin(Math.max(-1, Math.min(1, f.dot(h)))) * 180 / Math.PI;
        const pm = ch.palmaMundo?.(sd[0]); let pro = null;
        if (pm) { const cf = c.clone().addScaledVector(f, -c.dot(f)).normalize(), np = pm.n.clone().addScaledVector(f, -pm.n.dot(f)).normalize(); pro = -Math.atan2(cf.clone().cross(np).dot(f), cf.dot(np)) * 180 / Math.PI * (sd === 'Right' ? 1 : -1); }
        // (y hacia dónde mira la flexura del codo, en horizontal, respecto al frontis —0° = hacia el frontis—)
        const Fr0 = new V(0, 0, -1).transformDirection(m.court.group.matrixWorld).setY(0).normalize(), ch0 = c.clone().setY(0); const cF = ch0.lengthSq() > 1e-4 ? Math.acos(Math.max(-1, Math.min(1, ch0.normalize().dot(Fr0)))) * 180 / Math.PI : null;
        out.ana[who + ':' + sd] = { flex, lado, pro, cF, cArr: Math.asin(Math.max(-1, Math.min(1, c.y))) * 180 / Math.PI }; } }
    // (LA MUÑECA: cuánto se dobla la mano sobre el antebrazo —del codo a la muñeca contra de la muñeca al nudillo del corazón—, en grados)
    out.mun = {};
    for (const who of ['you', 'rival']) { const ch = m.o[who]?.rig?.char; if (!ch) continue; const Hh = ch.__h || (ch.__h = (() => { const h = {}; ch.root.traverse(o => { if (o.isBone) h[o.name.replace(/^mixamorig:?/, '')] = o; }); return h; })());
      for (const sd of ['Left', 'Right']) { const F = Hh[sd + 'ForeArm'], Ha = Hh[sd + 'Hand'], Mi = Hh[sd + 'HandMiddle1']; if (!F || !Ha || !Mi) continue;
        const a = F.getWorldPosition(new V()), b = Ha.getWorldPosition(new V()), c = Mi.getWorldPosition(new V()); out.mun[who + ':' + sd] = Math.acos(Math.max(-1, Math.min(1, b.clone().sub(a).normalize().dot(c.sub(b).normalize())))) * 180 / Math.PI; } }
    for (const who of ['you', 'rival']) {
      const side = m.o[who], ch = side?.rig?.char; if (!ch) continue;
      const H = ch.__h || (ch.__h = (() => { const h = {}; ch.root.traverse(o => { if (o.isBone) h[o.name.replace(/^mixamorig:?/, '')] = o; }); return h; })());
      const W = (n) => H[n].getWorldPosition(new V());
      const brazo = (L) => { const a = W(L + 'Arm'), e = W(L + 'ForeArm'), w = W(L + 'Hand'), up = W('Neck').sub(W('Spine')).normalize();
        const u = e.clone().sub(a).normalize(), f = w.clone().sub(e).normalize(); return { codo: 180 - Math.acos(Math.max(-1, Math.min(1, u.dot(f)))) * 180 / Math.PI, alto: Math.acos(Math.max(-1, Math.min(1, -u.dot(up)))) * 180 / Math.PI }; };
      const gk = (ch._ge && ch._ge.n !== 'SaqueG' ? ch._ge.n : null) || ch.golpeVivo || m.golpeDe?.[who] || '', izq = /L$/.test(gk) || /^Gancho/.test(gk);
      const st = m.replay ? (m.replay.F[m.replay.i]?.P?.[who]?.[4] || {}) : (m.recSt?.[who] || {});
      const pa = m.palmaDe(who, izq), pb = m.palmaDe(who, !izq);
      // (y el hueco de verdad: de la superficie de la pelota tal como se dibuja a la mano que pega, tacos incluidos, en mm; negativo, dentro)
      const hu = bw && ch.huecoMano ? ch.huecoMano(bw, m.radioBola(C.ball.scale.x), izq ? 'L' : 'R') : null;
      // (con qué parte de la mano toca: el hueso del punto más cercano y a cuántos cm del taco —parte de arriba de la palma—, + hacia los dedos)
      const dt = bw && ch.dondeToca ? ch.dondeToca(bw, m.radioBola(C.ball.scale.x), izq ? 'L' : 'R') : null;
      // (cómo está puesta la mano: hacia dónde mira la palma —grados respecto al frontis y hacia arriba— y hacia dónde apuntan los dedos
      // —hacia arriba, + o abajo, −, y hacia el frontis—; y la pelota respecto a la palma —grados de su normal—)
      const pm = ch.palmaMundo?.(izq ? 'L' : 'R'), saleW = m.golpeEn?.[who]?.s, Fr = new V(0, 0, -1).transformDirection(C.group.matrixWorld), gr = (x) => Math.asin(Math.max(-1, Math.min(1, x))) * 180 / Math.PI;
      const mano = pm ? { nF: Math.acos(Math.max(-1, Math.min(1, pm.n.clone().setY(0).normalize().dot(Fr)))) * 180 / Math.PI, nArr: gr(pm.n.y), dArr: gr(pm.d.y), dF: gr(pm.d.dot(Fr)), nS: saleW ? Math.acos(Math.max(-1, Math.min(1, pm.n.dot(saleW)))) * 180 / Math.PI : null, bN: bw ? Math.acos(Math.max(-1, Math.min(1, bw.clone().sub(pm.t).normalize().dot(pm.n)))) * 180 / Math.PI : null } : null;
      // (la muñeca: hacia atrás +, hacia la palma −, y de lado, respecto al antebrazo, en grados)
      if (mano && ch._munDbg) mano.dbg = JSON.stringify(ch._munDbg);
      if (mano) { const Ld = ch.dedos?.lados?.[izq ? 'L' : 'R']; mano.dedos = Ld ? (Ld.modo || '-') + (Ld.hecho === Ld.modo ? '' : '…') : '?'; mano.fase = ch._ge?.fase || '-'; }
      // (y lo que gira y se dobla la mano respecto al antebrazo desde su postura de reposo —la del esqueleto—: el giro es lo que retuerce la
      // piel del antebrazo)
      if (mano) { const sd = izq ? 'Left' : 'Right', Fb = H[sd + 'ForeArm'], Hb = H[sd + 'Hand']; let sk = null; ch.root.traverse(o => { if (!sk && o.isSkinnedMesh && o.skeleton.bones.includes(Hb) && o.skeleton.bones.includes(Fb)) sk = o.skeleton; });
        if (sk) { const Q = window.__rt.camera.quaternion.constructor, M4 = (m) => { const q = new Q(); m.clone().invert().decompose(new V(), q, new V()); return q; };
          const qf0 = M4(sk.boneInverses[sk.bones.indexOf(Fb)]), qh0 = M4(sk.boneInverses[sk.bones.indexOf(Hb)]), r0 = qf0.clone().invert().multiply(qh0);
          const r = Fb.getWorldQuaternion(new Q()).invert().multiply(Hb.getWorldQuaternion(new Q())), D = r0.clone().invert().multiply(r);
          if (D.w < 0) { D.x = -D.x; D.y = -D.y; D.z = -D.z; D.w = -D.w; } mano.giroAbs = 2 * Math.atan2(D.y, D.w) * 180 / Math.PI; mano.doblaAbs = 2 * Math.atan2(Math.hypot(D.x, D.z), Math.hypot(D.y, D.w)) * 180 / Math.PI; } }
      if (mano) { const sd = izq ? 'Left' : 'Right', fa = W(sd + 'Hand').sub(W(sd + 'ForeArm')).normalize(); mano.ext = gr(pm.n.dot(fa)); mano.lado = gr(pm.n.clone().cross(pm.d).dot(fa)); }
      out.P[who] = { R: brazo('Right'), L: brazo('Left'), golpeT: m.golpeEn?.[who]?.t ?? null, gk, izq, hu: hu == null ? null : hu * 1000, tcm: dt ? dt.cm : null, mano, tb: dt ? dt.hueso.replace(/^mixamorig:?/, '') : '',
        dB: bw && pa ? bw.distanceTo(pa) * 100 : null, dO: bw && pb ? bw.distanceTo(pb) * 100 : null,
        swing: st.swing, prep: st.ge?.prep || null, arma: st.arma, tc: st.tc ?? null, contacto: !!st.contacto, preOk: !!st.preOk, fase: ch._ge?.fase || null, pre: m.preBola ? +m.preBola.length().toFixed(3) : 0 };
    }
    return out; },
    // (de cerca, a la mano que pega —CERCA=1—, o al pelotari entero)
    foto(who) { const m = window.__game.pelotaMatch, rt = window.__rt, o = m.o[who].obj, V = rt.camera.position.constructor, v = o.getWorldPosition(new V()), q = o.getWorldQuaternion(new rt.camera.quaternion.constructor());
      const c = window.__camC || (window.__camC = rt.camera.clone()); const fw = new V(0.75, 0, 0.66).applyQuaternion(q); c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix();
      // (de frente a la palma de la mano que pega, a metro y medio, algo por encima)
      // (CERCA=ante: de lado al antebrazo que pega —se ve si se dobla o se tuerce—)
      if (window.__cerca === 'ante') { const ch = m.o[who].rig.char, ge = ch._ge, gk = ge?.n || ch.golpeVivo || m.golpeDe?.[who] || '', sd = /L$/.test(gk) || /^Gancho/.test(gk) ? 'Left' : 'Right';
        let F = null, Hh = null; ch.root.traverse(o => { if (o.isBone && o.name.endsWith(sd + 'ForeArm')) F = o; if (o.isBone && o.name.endsWith(sd + 'Hand')) Hh = o; });
        const a = F.getWorldPosition(new V()), h = Hh.getWorldPosition(new V()), mid = a.clone().lerp(h, 0.6), ax = h.clone().sub(a).normalize(), pm = ch.palmaMundo?.(sd[0]);
        let lado = pm ? pm.n.clone().cross(ax) : new V(0, 1, 0).cross(ax); if (lado.lengthSq() < 1e-4) lado = new V(1, 0, 0); lado.normalize(); if (lado.dot(v.clone().sub(mid)) > 0) lado.negate();
        c.fov = 26; c.position.copy(mid).addScaledVector(lado, 1.1); c.lookAt(mid); c.updateProjectionMatrix(); }
      else if (window.__cerca) { const ch = m.o[who].rig.char, ge = ch._ge, gk = ge?.n || ch.golpeVivo || m.golpeDe?.[who] || '', pm = ch.palmaMundo?.(/L$/.test(gk) || /^Gancho/.test(gk) ? 'L' : 'R');
        const pa = pm ? pm.c : m.palmaGolpe(who) || v.clone().setY(v.y + 1), dir = pm ? pm.n.clone().setY(Math.max(0.15, pm.n.y)).normalize() : fw;
        c.fov = 24; c.position.copy(pa).addScaledVector(dir, 1.4); c.position.y += 0.15; c.lookAt(pa); c.updateProjectionMatrix(); }
      else { c.fov = 34; c.updateProjectionMatrix(); c.position.copy(v).addScaledVector(fw, 3.4); c.position.y += 1.3; c.lookAt(v.x, v.y + 1.0, v.z); }
      rt.renderer.render(rt.scene, c); } };
});
const F = [], N = SEG * 30;
let fotos = 0; const FMAX = +(process.env.FOTOS || 24), FOTOK = (process.env.FOTOK || '').split(',').filter(Boolean).map(Number), TANTO = (process.env.TANTO || '').split(',').filter(Boolean).map(Number);
for (let k = 0; k < N; k++) {
  const f = await p.evaluate(() => window.__gm.paso()); f.k = k; F.push(f);
  // (fotos: en las tres imágenes siguientes a cada golpe —en el partido y en la repetición—, de cerca y de lado)
  if (OUT && fotos < FMAX) for (const who of ['you', 'rival']) {
    const a = f.P[who], prev = F[k - 1]?.P?.[who]; if (!a || !prev) continue;
    const nuevo = f.rep ? (f.repG === who && (F[k - 1].repG !== who || F[k - 1].repI !== f.repI)) : (a.golpeT != null && a.golpeT !== prev.golpeT);
    if (nuevo) { f.foto = (f.foto || []).concat(who); }
  }
  // (y en las imágenes pedidas: FOTOK="288,560")
  if (OUT && FOTOK.includes(k)) for (const who of ['you', 'rival']) { await p.evaluate((w) => window.__gm.foto(w), who); await p.screenshot({ path: `${OUT}/k${String(k).padStart(4, '0')}_${f.rep ? 'rep' : 'jug'}_${who}.jpg`, type: 'jpeg', quality: 88 }); }
  // (TANTO=n: en la imagen n se acaba el tanto a la fuerza —dos botes—, para que salga su repetición)
  // (fuera de su paso, el aviso del tanto se perdería —game.js vacía sus avisos al empezar cada paso—: se programa aquí su repetición, como
  // hace match.js al cantarlo)
  if (TANTO.includes(k)) await p.evaluate(() => { const m = window.__game.pelotaMatch, g = m.game; if (g.phase === 'rally') { g.point(g.rally?.turn === 'you' ? 'rival' : 'you', 'bote'); m.recCall = true; if (m.rec?.length > 30) m.repAt = m.t + 1.15; } });
  if (OUT && fotos < FMAX) { const marca = F.slice(Math.max(0, k - 2), k + 1).find(x => x.foto); if (marca) { for (const who of marca.foto) { await p.evaluate((w) => window.__gm.foto(w), who); await p.screenshot({ path: `${OUT}/${String(k).padStart(4, '0')}_${marca.rep ? 'rep' : 'jug'}_${who}_${k - marca.k}.jpg`, type: 'jpeg', quality: 88 }); } if (k - marca.k === 2) fotos++; } }
}
// ---- los golpes: en el partido, cuando cambia golpeEn; en la repetición, cuando arranca swing
const golpes = [];
for (let k = 1; k < F.length; k++) for (const who of ['you', 'rival']) {
  const a = F[k].P[who], prev = F[k - 1].P[who]; if (!a || !prev) continue;
  const nuevo = F[k].rep ? (F[k].repG === who && (F[k - 1].repG !== who || F[k - 1].repI !== F[k].repI)) : (a.golpeT != null && a.golpeT !== prev.golpeT && F[k].ph === 'rally');
  if (!nuevo) continue;
  const tira = []; for (let j = -3; j <= 4; j++) { const x = F[k + j]?.P?.[who]; tira.push(x?.dB == null ? '  -' : x.dB.toFixed(0).padStart(3)); }
  const hus = []; for (let j = -2; j <= 2; j++) { const x = F[k + j]?.P?.[who]; hus.push(x?.hu == null ? '   -' : x.hu.toFixed(0).padStart(4)); }
  if (process.env.DEPURA) for (let j = -3; j <= 0; j++) { const x = F[k + j]?.P?.[who]; if (x) console.log(`    ${k + j} ${F[k + j].ph} tc ${x.tc == null ? '-' : x.tc.toFixed(3)} preOk ${x.preOk} fase ${x.fase} pre ${x.pre} hueco ${x.hu?.toFixed(0)}`); }
  const an = F[k].ana?.[who + ':' + (a.izq ? 'Left' : 'Right')]; if (a.mano && an) { a.mano.codoLado = an.lado; a.mano.codo = an.flex; a.mano.pro = an.pro; a.mano.cF = an.cF; a.mano.cArr = an.cArr; }
  const dss = []; for (let j = -3; j <= 3; j++) { const x = F[k + j]; dss.push(x?.des == null ? '  -' : x.des.toFixed(0).padStart(3)); }
  golpes.push({ k, who, rep: F[k].rep, gk: a.gk, d0: a.dB, dO: a.dO, hu: a.hu, tcm: a.tcm, tb: a.tb, mano: a.mano, tira: tira.join(' '), hus: hus.join(' '), des0: F[k].des, dmax: Math.max(...[-3, -2, -1].map(j => F[k + j]?.des ?? 0)), dss: dss.join(' ') });
}
const fmt = (L) => L.map(g => `${String(g.k).padStart(5)} ${g.rep ? 'REPE' : 'jueg'} ${g.who.padEnd(5)} ${String(g.gk).padEnd(10)} HUECO al taco ${g.hu == null ? '-' : g.hu.toFixed(1)} mm (de -2 a +2: ${g.hus}) · toca ${g.tb || '-'} ${g.tcm == null ? '' : (g.tcm >= 0 ? '+' : '') + g.tcm.toFixed(1) + ' cm'} · MANO palma ${g.mano ? `${g.mano.nF.toFixed(0)}° del frontis, ${g.mano.nArr.toFixed(0)}° arriba; dedos ${g.mano.dArr.toFixed(0)}° arriba, ${g.mano.dF.toFixed(0)}° al frontis; pelota a ${g.mano.bN?.toFixed(0)}° de la normal; palma a ${g.mano.nS == null ? '-' : g.mano.nS.toFixed(0)}° de donde sale; muñeca ${g.mano.ext?.toFixed(0)}° atrás, ${g.mano.lado?.toFixed(0)}° de lado; dedos ${g.mano.dedos} (${g.mano.fase}); RESPECTO AL REPOSO giro ${g.mano.giroAbs?.toFixed(0)}° dobla ${g.mano.doblaAbs?.toFixed(0)}°; CODO ${g.mano.codo?.toFixed(0)}° (de lado ${g.mano.codoLado?.toFixed(0)}°), flexura a ${g.mano.cF?.toFixed(0)}° del frontis y ${g.mano.cArr?.toFixed(0)}° arriba; ANTEBRAZO ${g.mano.pro?.toFixed(0)}°${process.env.MUNDBG ? ' ' + (g.mano.dbg || '') : ''}` : '-'} · centro a palma ${g.d0 == null ? '-' : g.d0.toFixed(0)} cm, de -3 a +4: ${g.tira}`).join('\n');
console.log(`GOLPES ${golpes.length} (${golpes.filter(g => !g.rep).length} jugando, ${golpes.filter(g => g.rep).length} en repeticiones)`);
for (const rep of [false, true]) { const L = golpes.filter(g => g.rep === rep && g.d0 != null), d = L.map(g => g.d0).sort((x, y) => x - y);
  if (d.length) console.log(`  ${rep ? 'repetición' : 'jugando   '}: pelota-palma en el golpe, mediana ${d[d.length >> 1].toFixed(1)} cm, peor ${d.at(-1).toFixed(1)} cm; más de 8 cm: ${d.filter(x => x > 8).length} de ${d.length}`);
  const H = L.filter(g => g.hu != null).map(g => g.hu).sort((x, y) => x - y);
  if (H.length) console.log(`  ${rep ? 'repetición' : 'jugando   '}: HUECO de la pelota al taco en el golpe, mediana ${H[H.length >> 1].toFixed(1)} mm, peor ${H.at(-1).toFixed(1)} mm; más de 1 mm: ${H.filter(x => x > 1).length} de ${H.length}; metida más de 1 mm: ${H.filter(x => x < -1).length}`); }
console.log(fmt(golpes));
// (LA PELOTA, CORRIDA: cuánto se aparta la pelota que se dibuja de la del juego para llegar a la mano —cm—, de 3 imágenes antes a 3 después de
// cada golpe. Si la mano llega a su sitio, casi nada; si la pelota se va a buscar la mano, se ve torcer)
console.log('PELOTA CORRIDA HACIA LA MANO (cm, de -3 a +3):');
for (const g of golpes) console.log(`  ${String(g.k).padStart(5)} ${g.rep ? 'REPE' : 'jueg'} ${g.who.padEnd(5)} ${String(g.gk).padEnd(10)} ${g.dss}`);
for (const rep of [false, true]) { const L = golpes.filter(g => g.rep === rep && g.des0 != null).map(g => g.des0).sort((x, y) => x - y); if (L.length) console.log(`  ${rep ? 'repetición' : 'jugando   '}: corrida en el golpe, mediana ${L[L.length >> 1].toFixed(0)} cm, peor ${L.at(-1).toFixed(0)} cm; más de 15 cm: ${L.filter(x => x > 15).length} de ${L.length}`); }
// ---- brazos de palo: codo recto y brazo levantado más de 10 imágenes seguidas, sin golpe en ese tiempo
const palos = [];
for (const who of ['you', 'rival']) for (const L of ['R', 'L']) {
  let ini = -1;
  for (let k = 0; k <= F.length; k++) {
    const a = F[k]?.P?.[who]?.[L], ok = a && a.codo > 160 && a.alto > 50 && ['rally', 'servePrep', 'serveWait', 'point'].includes(F[k].ph);
    if (ok && ini < 0) ini = k;
    if (!ok && ini >= 0) { const n = k - ini; if (n > 10) { const x = F[ini].P[who]; palos.push({ who, L, ini, n, rep: F[ini].rep, ph: F[ini].ph, prep: x.prep, arma: x.arma, tc: x.tc }); } ini = -1; }
  }
}
console.log(`BRAZOS DE PALO (codo > 160°, brazo > 50°, más de 1/3 s): ${palos.length}`);
for (const x of palos) console.log(`  ${x.who} ${x.L} desde ${x.ini} (${(x.n / 30).toFixed(2)} s) ${x.rep ? 'REPE' : 'jueg'} ${x.ph} prep ${x.prep} arma ${x.arma} tc ${x.tc == null ? '-' : x.tc.toFixed(2)}`);
// ---- el codo que cambia de golpe
let saltos = []; for (let k = 1; k < F.length; k++) for (const who of ['you', 'rival']) for (const L of ['R', 'L']) { const a = F[k].P[who]?.[L], b0 = F[k - 1].P[who]?.[L]; if (a && b0 && F[k].rep === F[k - 1].rep) { const d = Math.abs(a.codo - b0.codo); if (d > 25) saltos.push({ k, who, L, d, rep: F[k].rep, ph: F[k].ph }); } }
console.log(`CODO QUE SALTA (> 25° de una imagen a otra): ${saltos.length}`); for (const s of saltos.slice(0, 20)) console.log(`  ${s.k} ${s.who} ${s.L} ${s.d.toFixed(0)}° ${s.rep ? 'REPE' : 'jueg'} ${s.ph}`);
// ---- el brazo según la anatomía, en todo el partido
{ const T = {}; for (const f of F) for (const k in f.ana || {}) (T[k] ||= []).push(f.ana[k]);
  console.log('ANATOMÍA (codo: flexión, − = pasado de recto; antebrazo: 0° supinación entera, 90° como en reposo, 180° pronación entera):');
  for (const k of Object.keys(T).sort()) { const fl = T[k].map(x => x.flex).sort((a, b) => a - b), pr = T[k].map(x => x.pro).filter(x => x != null).sort((a, b) => a - b), q = (v, p) => v[Math.min(v.length - 1, Math.floor(p * v.length))].toFixed(0);
    const la = T[k].map(x => Math.abs(x.lado)).sort((a, b) => a - b);
    console.log(`  ${k.padEnd(12)} codo ${q(fl, 0)}°…${q(fl, 0.5)}°…${q(fl, 1)}° (pasado de recto más de 5°: ${fl.filter(x => x < -5).length}; doblado DE LADO mediana ${q(la, 0.5)}° p95 ${q(la, 0.95)}° máx ${q(la, 1)}°, más de 15°: ${la.filter(x => x > 15).length})  antebrazo ${q(pr, 0)}° / p5 ${q(pr, 0.05)}° / mediana ${q(pr, 0.5)}° / p95 ${q(pr, 0.95)}° / ${q(pr, 1)}°  fuera de −10…190: ${pr.filter(x => x < -10 || x > 190).length} de ${pr.length}`); } }
// ---- y dónde: las imágenes con el codo pasado de recto más de 10°, cerrado más de lo que se cierra un codo (150°) o doblado de lado más de 30° (RAROS=1)
if (process.env.RAROS) { const L = [];
  for (const f of F) for (const k in f.ana || {}) { const a = f.ana[k], [who, sd] = k.split(':'), p = f.P[who] || {};
    if (a.flex < -10 || a.flex > 150 || Math.abs(a.lado) > 30) L.push(`  ${String(f.k).padStart(5)} ${f.rep ? 'REPE' : 'jueg'} ${f.ph.padEnd(10)} ${k.padEnd(12)} codo ${a.flex.toFixed(0)}° de lado ${a.lado.toFixed(0)}° · golpe ${p.gk || '-'} fase ${p.fase || '-'} arma ${p.arma || '-'} swing ${p.swing == null ? '-' : (+p.swing).toFixed(2)} tc ${p.tc == null ? '-' : p.tc.toFixed(2)}`); }
  console.log(`CODOS RAROS: ${L.length}`); for (const l of L.slice(0, +(process.env.RAROS) > 1 ? +process.env.RAROS : 80)) console.log(l); }
// ---- la muñeca en todo el partido
{ const T = {}; for (const f of F) for (const k in f.mun || {}) (T[k] ||= []).push([f.mun[k], f.k, f.ph, f.rep]);
  console.log('MUÑECA (lo que se dobla la mano sobre el antebrazo; una persona, unos 75° como mucho):');
  for (const k of Object.keys(T).sort()) { const v = T[k].map(x => x[0]).sort((x, y) => x - y), q = (p) => v[Math.min(v.length - 1, Math.floor(p * v.length))].toFixed(0), peor = T[k].slice().sort((x, y) => y[0] - x[0])[0];
    console.log(`  ${k.padEnd(12)} mediana ${q(0.5)}°  p95 ${q(0.95)}°  máx ${v.at(-1).toFixed(0)}° (imagen ${peor[1]}, ${peor[3] ? 'REPE' : 'jueg'} ${peor[2]})  más de 80°: ${v.filter(x => x > 80).length} de ${v.length}`); } }
// ---- lo que se retuercen el antebrazo y el bíceps en todo el partido
{ const T = {}; for (const f of F) for (const k in f.tw || {}) (T[k] ||= []).push(f.tw[k]);
  console.log('RETORCIDO (giro de los huesos de giro respecto al reposo, en todo el partido):');
  for (const k of Object.keys(T).sort()) { const v = T[k].slice().sort((x, y) => x - y), q = (p) => v[Math.min(v.length - 1, Math.floor(p * v.length))].toFixed(0);
    console.log(`  ${k.padEnd(24)} mediana ${q(0.5)}°  p95 ${q(0.95)}°  máx ${v.at(-1).toFixed(0)}°  más de 25°: ${v.filter(x => x > 25).length} de ${v.length}`); } }
console.log('errores', JSON.stringify(errs.slice(0, 3))); await b.close();
