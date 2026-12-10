// LOS BRAZOS NO SE METEN EN EL TRONCO: LA MEDIDA (10 dic 2026). El autor: «Veo que los brazos atraviesan el cuerpo… Necesito vídeos de
// movimiento que ajustes para que los brazos no traspasen los pechos». En el juego, golpe a golpe e imagen a imagen, cada punto del brazo
// (lo que va con el brazo, el antebrazo y la mano, menos lo de cerca del hombro) contra la piel del tronco ya posada: el punto del tronco
// más cercano y su normal. Si está más de 4 mm por dentro, cuenta. Saca, de cada golpe, cuántas imágenes tienen algo dentro, lo más hondo
// y la foto de ese momento. Necesita el juego en marcha (puerto 5177) y mide al pelotari "you" (QUIEN=rival, al otro).
// Uso: node tools/pelotari-penetra.mjs <carpeta> [CLIPS="Hit,HitL,..."] [FOTOS=0]
import { chromium } from 'playwright-core'; import { mkdirSync, writeFileSync } from 'fs';
const out = process.argv[2] || '/tmp/penetra'; mkdirSync(out, { recursive: true });
const URL = 'http://127.0.0.1:5177', CLIPS = (process.env.CLIPS || 'Ready,Hit,HitL,Low,LowL,High,HighL,Gancho,GanchoL,Volea,VoleaL,Dejada,DejadaL,SaqueG,BotePronto,BoteProntoL,Besagain,BesagainL,Celebrate').split(',');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 700, height: 700 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript((q) => { window.__quien = q; localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0'); }, process.env.QUIEN || 'you');
await p.goto(`${URL}/?app=pilota`, { timeout: 300000 });
await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(2000);
await p.click('.pm-pant [data-tab=jugar]').catch(() => {}); await p.waitForTimeout(300); await p.click('[data-a=libre]');
for (let i = 0; i < 300; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s), M = window.__game?.pelotaMatch;
    if (M?.game) return 'JUEGO'; if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); else if (q('.pel-panel [data-pel-go]')) q('.pel-panel [data-pel-go]').click(); return ''; });
  if (e === 'JUEGO') break; await p.waitForTimeout(500); }
await p.waitForTimeout(4000);
const info = await p.evaluate(async () => { const m = window.__game.pelotaMatch, g = m.game; if (g.phase === 'intro') g.start(); g.autoplay = false; window.__rt.active = false; window.__camC = window.__rt.camera.clone();
  document.querySelectorAll('.pel-hud,.hud,[class*=pel-]').forEach(e => e.style && (e.style.visibility = 'hidden'));
  const PM = await import('/src/actors/pelotaMoves.js'); const c = m.o[window.__quien].rig.char;
  const mallas = []; c.root.traverse(o => { if (o.isSkinnedMesh && /^cuerpo/.test(o.name)) mallas.push(o); }); const mesh = mallas[0];
  const bones = mesh.skeleton.bones.map(b => b.name.replace(/^mixamorig:?/, ''));
  const BR = /^(Left|Right)(Arm|ArmTwist|ForeArm|ForeArmTwist|Hand)/, TR = /^(Hips|Spine|Spine1|Spine2|LeftShoulder|RightShoulder)$/;
  const brazo = [], tronco = []; let verts = 0;
  mallas.forEach((ms, mi) => { const si = ms.geometry.attributes.skinIndex, sw = ms.geometry.attributes.skinWeight, pos = ms.geometry.attributes.position; verts += pos.count;
  for (let i = 0; i < pos.count; i++) { let a = 0, t = 0, lado = 0; for (let k = 0; k < 4; k++) { const n = bones[si.getComponent(i, k)] || '', w = sw.getComponent(i, k); if (BR.test(n) || /Hand/.test(n)) { a += w; lado = n.startsWith('Left') ? 1 : 2; } if (TR.test(n)) t += w; } if (a > 0.9) brazo.push([mi, i, lado]); else if (t > 0.6) tronco.push([mi, i]); } });
  window.__pen = { mallas, mesh, brazo, tronco, bones };
  return { acciones: Object.keys(c.actions).join(','), vol: PM._cuerpo.vol, brazos: PM._cuerpo.brazos, pecho: PM._cuerpo.pecho, peorBrazo: PM._cuerpo.peorBrazo, porClip: PM._cuerpo.porClip, nBrazo: brazo.length, nTronco: tronco.length, nombre: mallas.map(o => o.name).join('+'), verts };
});
console.log('modelo:', info.nombre, info.verts, 'puntos; brazo', info.nBrazo, 'tronco', info.nTronco); console.log('volumen del cuerpo en el juego:', JSON.stringify(info.vol)); console.log('apartados al hornear:', info.brazos, 'del pecho (húmero)', info.pecho, 'peor', info.peorBrazo, JSON.stringify(info.porClip));
const res = [];
for (const cl of CLIPS) {
  const r = await p.evaluate(async (cl) => { const m = window.__game.pelotaMatch, rig = m.o[window.__quien].rig, c = rig.char; if (!c.actions[cl]) return null;
    const dur = c.actions[cl].getClip().duration; c.playOnce(cl, dur, false, null, 0.01); const { mallas, mesh, brazo, tronco, bones } = window.__pen; const THREE = { V: mesh.position.constructor };
    const v = new THREE.V(), w = new THREE.V();
    const N = Math.max(8, Math.round(dur * 30)); let peor = 0, peorT = 0, malas = 0, peorLado = 0, cuantos = 0; window.__peor = null;
    // (el hombro: lo de menos de 9 cm de él no cuenta —la axila, donde brazo y tronco se tocan siempre—)
    let LA = null, RA = null; mesh.skeleton.bones.forEach((b, i) => { if (bones[i] === 'LeftArm') LA = b; if (bones[i] === 'RightArm') RA = b; });
    for (let f = 0; f <= N; f++) { rig.update(dur / N, 0, true, 0); for (const ms of mallas) { ms.updateMatrixWorld(true); ms.skeleton.update(); }
      const la = LA.getWorldPosition(new THREE.V()), ra = RA.getWorldPosition(new THREE.V());
      const CEL = 0.03, rej = new Map(), TP = [], TN = [];
      for (const [mi, i] of tronco) { const ms = mallas[mi], pos = ms.geometry.attributes.position, nor = ms.geometry.attributes.normal; v.fromBufferAttribute(pos, i); w.fromBufferAttribute(nor, i).multiplyScalar(0.01).add(v); ms.applyBoneTransform(i, v); ms.applyBoneTransform(i, w); v.applyMatrix4(ms.matrixWorld); w.applyMatrix4(ms.matrixWorld);
        if (v.distanceTo(la) < 0.09 || v.distanceTo(ra) < 0.09) continue; const n = w.sub(v).normalize(); const k = `${Math.floor(v.x / CEL)},${Math.floor(v.y / CEL)},${Math.floor(v.z / CEL)}`; TP.push(v.clone()); TN.push(n.clone()); if (!rej.has(k)) rej.set(k, []); rej.get(k).push(TP.length - 1); }
      let pf = 0, lf = 0, nf = 0, pp = null, pn = null;
      for (const [mi, i, ld] of brazo) { const ms = mallas[mi]; v.fromBufferAttribute(ms.geometry.attributes.position, i); ms.applyBoneTransform(i, v); v.applyMatrix4(ms.matrixWorld); if (v.distanceTo(la) < 0.12 || v.distanceTo(ra) < 0.12) continue;
        const cx = Math.floor(v.x / CEL), cy = Math.floor(v.y / CEL), cz = Math.floor(v.z / CEL); let best = 1e9, bi = -1;
        for (let a = -1; a <= 1; a++) for (let bb = -1; bb <= 1; bb++) for (let cc = -1; cc <= 1; cc++) { const L = rej.get(`${cx + a},${cy + bb},${cz + cc}`); if (L) for (const j of L) { const d = TP[j].distanceToSquared(v); if (d < best) { best = d; bi = j; } } }
        if (bi < 0 || best > 0.025 * 0.025) continue; const dep = w.copy(v).sub(TP[bi]).dot(TN[bi]); if (dep < -0.004) { nf++; if (-dep > pf) { pf = -dep; lf = ld; pp = v.toArray(); pn = TN[bi].toArray(); } } }
      if (nf > 3) { malas++; cuantos = Math.max(cuantos, nf); if (pf > peor) { peor = pf; peorT = f / N; peorLado = lf; window.__peor = { f, pp, pn }; } } }
    return { cl, dur: +dur.toFixed(2), imagenes: N + 1, malas, peorCm: +(peor * 100).toFixed(1), enT: +peorT.toFixed(2), lado: peorLado === 1 ? 'izq' : peorLado === 2 ? 'der' : '', puntos: cuantos };
  }, cl);
  if (!r) { console.log('sin clip', cl); continue; } res.push(r); console.log(JSON.stringify(r));
  if (r.malas && process.env.FOTOS !== '0') { await p.evaluate(async (cl) => { const m = window.__game.pelotaMatch, rig = m.o[window.__quien].rig, c = rig.char, P = window.__peor; if (!P) return;
      const dur = c.actions[cl].getClip().duration, N = Math.max(8, Math.round(dur * 30)); await new Promise(r => setTimeout(r, 50)); c.playOnce(cl, dur, false, null, 0.01); for (let f = 0; f <= P.f; f++) rig.update(dur / N, 0, true, 0);
      const rt = window.__rt, cam = window.__camC, V = rt.camera.position.constructor, t = new V(...P.pp), n = new V(...P.pn); n.y = 0; if (n.length() < 0.1) n.set(0, 0, 1); n.normalize();
      cam.aspect = innerWidth / innerHeight; cam.fov = 30; cam.updateProjectionMatrix(); cam.position.copy(t).addScaledVector(n, 1.0); cam.position.y += 0.15; cam.lookAt(t); rt.renderer.render(rt.scene, cam); }, cl);
    await p.screenshot({ path: out + '/' + cl + '.jpg', type: 'jpeg', quality: 85 }); }
}
writeFileSync(`${out}/penetra.json`, JSON.stringify({ info, res }, null, 1)); console.log('errores', JSON.stringify(errs.slice(0, 3))); await b.close();
