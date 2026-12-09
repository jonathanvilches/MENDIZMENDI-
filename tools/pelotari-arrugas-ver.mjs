// LAS ARRUGAS DE LAS AXILAS, DE CERCA (10 dic 2026; el autor: «Ponte con las arrugas de las axilas»). Entra en un partido de Herri
// Pilota, para el juego y pone a tu pelotari en cada postura pedida; en cada una, foto de cerca de las dos axilas (de frente, de
// lado y de espaldas) sin arrugas y con ellas (src/actors/arrugasAxila.js), para compararlas.
// Uso: node tools/pelotari-arrugas-ver.mjs carpeta   (servidor en 5173; URL=… si no)
//   CASOS="reposo;cheer:0.6;dance:1.2;clip:Nombre:0.5;partido:20"   (partido:N = las N imágenes del partido con el brazo más alto)
//   VISTAS="35,90,150"   (grados alrededor del pelotari, 0 = de frente)   D=1.1 (metros)   FOV=24   W=900 H=700
import { chromium } from 'playwright-core';
import { mkdirSync } from 'fs';
const out = process.argv[2] || '/tmp/arrugas'; mkdirSync(out, { recursive: true });
const URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, ''), W = +(process.env.W || 900), H = +(process.env.H || 700);
const CASOS = (process.env.CASOS || 'reposo;cheer:0.6;cheer:1.1;dance:1.0;partido:6').split(';').filter(Boolean);
const VISTAS = (process.env.VISTAS || '35,90,150').split(',').map(Number), D = +(process.env.D || 1.1), FOV = +(process.env.FOV || 24);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: W, height: H } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 600)); });
await p.addInitScript(() => { globalThis.__arrugas = true; localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0'); localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', seen: { heroBenat: true, dog: true } })); });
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
// (la camiseta de tu pelotari: si el juego aún no le pone las arrugas, se las pone aquí, con el módulo del disco)
const prep = await p.evaluate(async () => {
  const m = window.__game.pelotaMatch, g = m.game; if (g.phase === 'intro') g.start(); g.autoplay = false; window.__rt.active = false; window.__camC = window.__rt.camera.clone();
  document.querySelectorAll('.pel-hud,.hud,[class*=pel-]').forEach(e => e.style && (e.style.visibility = 'hidden'));
  let cam = null; m.o.you.obj.traverse(c => { if (c.isSkinnedMesh && [].concat(c.material).some(x => x.name === 'cuerpo')) cam = c; });
  const mat = [].concat(cam.material).find(x => x.name === 'cuerpo'); let dijo = 'del juego';
  if (!mat.userData.uArrugas) { const A = await import('/src/actors/arrugasAxila.js'); const logs = []; A.arrugasAxila(cam, { log: s => logs.push(s) }); A.pielArrugas(mat); dijo = 'puestas aquí: ' + logs.join(' | '); }
  window.__arrMat = mat; return dijo;
});
console.log('arrugas', prep);
if (process.env.DEPURA) console.log(await p.evaluate(() => { const mat = window.__arrMat, rt = window.__rt; mat.userData.uArrugas.value = 3; rt.renderer.render(rt.scene, rt.camera);
  const progs = rt.renderer.info.programs.filter(pr => /arrugas/.test(pr.cacheKey)); let n = 0; window.__game.pelotaMatch.o.you.obj.traverse(c => { if (c.isMesh && [].concat(c.material).includes(mat)) n++; });
  const gl = rt.renderer.getContext(); const src = progs.map(pr => { const sh = gl.getAttachedShaders(pr.program); return sh.map(x => gl.getShaderSource(x).includes('arrMapa')).join(','); });
  const pr = progs[0]?.program; const na = pr ? gl.getProgramParameter(pr, gl.ACTIVE_ATTRIBUTES) : 0; const atr = []; for (let i = 0; i < na; i++) atr.push(gl.getActiveAttrib(pr, i).name);
  let msh = null; window.__game.pelotaMatch.o.you.obj.traverse(c => { if (c.isMesh && [].concat(c.material).includes(mat)) msh = c; }); const aU = msh.geometry.attributes.arrU; let nz = 0; if (aU) for (let i = 0; i < aU.count; i++) if (aU.getZ(i) > 0) nz++;
  const vs = gl.getShaderSource(gl.getAttachedShaders(pr)[0]); const iv = vs.indexOf('vArrU = vec4');
  return JSON.stringify({ atr: atr.join(','), tieneArrU: !!aU, nz, trozo: vs.slice(iv - 300, iv + 200), val: mat.userData.uArrugas.value, nprog: progs.length, src, mallas: n, key: mat.customProgramCacheKey(), progUsado: rt.renderer.properties.get(mat).currentProgram?.cacheKey?.slice(-60) }); }));
// (el ángulo de cada brazo con el tronco: 0 colgando, 90 en cruz, 180 arriba)
const ANG = () => { const m = window.__game.pelotaMatch, r = m.o.you.rig.char.root; let s2 = null; const h = {}; r.traverse(o => { if (o.isBone) h[o.name.replace(/^mixamorig:?/, '')] = o; });
  const V = (o) => o.getWorldPosition(new window.__rt.camera.position.constructor()); const up = V(h.Neck).sub(V(h.Spine)).normalize();
  return ['Left', 'Right'].map(L => { const a = V(h[L + 'ForeArm']).sub(V(h[L + 'Arm'])).normalize(); return Math.acos(Math.max(-1, Math.min(1, -a.dot(up)))) * 180 / Math.PI; }); };
const foto = async (nombre) => {
  for (const L of ['Left', 'Right']) for (const a of VISTAS) for (const on of (process.env.MODOS || '0,1').split(',').map(Number)) {
    await p.evaluate(([L, a, on, D, FOV]) => { const m = window.__game.pelotaMatch, rt = window.__rt, o = m.o.you.obj, V3 = rt.camera.position.constructor;
      window.__arrMat.userData.uArrugas.value = on;
      let hb = null; m.o.you.rig.char.root.traverse(x => { if (!hb && x.isBone && x.name.replace(/^mixamorig:?/, '') === L + 'Arm') hb = x; });
      const hp = hb.getWorldPosition(new V3()), q = o.getWorldQuaternion(new rt.camera.quaternion.constructor()), sg = L === 'Left' ? 1 : -1, G = Math.PI / 180;
      // (la vista gira alrededor del pelotari desde su frente hacia el lado de esa axila)
      const fw = new V3(Math.sin(a * G) * sg, 0, Math.cos(a * G)).applyQuaternion(q); const c = window.__camC; c.aspect = innerWidth / innerHeight; c.fov = FOV; c.updateProjectionMatrix();
      const up = new V3(0, 1, 0).applyQuaternion(q), md = new V3(-sg, 0, 0).applyQuaternion(q), t = hp.clone().addScaledVector(up, -0.1).addScaledVector(md, 0.05);
      c.position.copy(t).addScaledVector(fw, D); c.lookAt(t); rt.renderer.render(rt.scene, c); }, [L, a, on, D, FOV]);
    await p.screenshot({ path: `${out}/${nombre}_${L[0]}${a}_${['sin', 'con', 'mapa', 'tira'][on]}.jpg`, type: 'jpeg', quality: 90 });
  }
};
const paso = (n) => p.evaluate((n) => { const m = window.__game.pelotaMatch; if (m.hud.panelEl) m.hud.closePanel?.(); for (let i = 0; i < n; i++) m.o.you.rig.update(1 / 30, 0, true, 0); }, n);
for (const caso of CASOS) {
  const [tipo, x, y] = caso.split(':');
  if (tipo === 'reposo') { await paso(30); await foto('reposo'); }
  else if (tipo === 'cheer' || tipo === 'dance') { await p.evaluate((t) => { const r = window.__game.pelotaMatch.o.you.rig; t === 'dance' ? r.doDance() : r.doCheer(); }, tipo); await paso(Math.round(+x * 30)); console.log(caso, (await p.evaluate(ANG)).map(v => v.toFixed(0)).join(' ')); await foto(`${tipo}${x}`); await paso(90); }
  else if (tipo === 'clip') { await p.evaluate((cl) => window.__game.pelotaMatch.o.you.rig.char.playOnce(cl), x); await paso(Math.round(+y * 30)); console.log(caso, (await p.evaluate(ANG)).map(v => v.toFixed(0)).join(' ')); await foto(`clip-${x}-${y}`); await paso(60); }
  else if (tipo === 'partido') {
    // (el partido en piloto automático; de las imágenes, las N con un brazo más alto, separadas al menos medio segundo)
    await p.evaluate(() => { const m = window.__game.pelotaMatch, g = m.game; g.autoplay = true; g.target = 99; g.toServe(); });
    const muestras = [];
    for (let k = 0; k < 30 * 40; k++) {
      const a = await p.evaluate((ANGs) => { const m = window.__game.pelotaMatch; if (m.hud.panelEl) m.hud.closePanel?.(); if (m.replay) m.endReplay?.(); (window.__game.pelotaTick || ((d) => m.update(d)))(1 / 30); return (new Function('return ' + ANGs))()(); }, ANG.toString());
      muestras.push([k, Math.max(...a)]);
    }
    const elegidas = []; for (const [k, a] of muestras.sort((u, v) => v[1] - u[1])) { if (elegidas.length >= +x) break; if (elegidas.every(([k2]) => Math.abs(k2 - k) > 15)) elegidas.push([k, a]); }
    console.log('partido, elegidas', elegidas.map(([k, a]) => `${k}:${a.toFixed(0)}`).join(' '));
    // (se vuelve a jugar desde el principio hasta cada una: el partido va con la semilla, así que se repite igual)
    await p.evaluate(() => { const m = window.__game.pelotaMatch, g = m.game; g.autoplay = false; });
    console.log('(para las fotos del partido, usa SEED y graba-pel; aquí solo se listan)');
  }
}
console.log('errores', JSON.stringify(errs.filter(e => !/AudioContext/.test(e)).slice(0, 4))); await b.close();
