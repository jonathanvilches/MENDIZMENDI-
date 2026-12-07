// Los TIRONES DEL PELOTARI EN UN PARTIDO DE VERDAD (6 dic 2026; el autor: «necesito movimiento más orgánico y fluido»). Como
// tools/pelotari-nuevo-partido.mjs —partido libre con «?nuevos=1», piloto automático, 30 imágenes por segundo—, pero en vez de
// fotos mide en cada imagen, en los huesos de tu pelotari tal como se ven (los movimientos ya empalmados por el juego: correr,
// armar, pegar, volver a la espera), cuánto cambia la velocidad de giro de cada hueso (grados por imagen²). Dice los peores
// momentos, con el hueso, la fase del partido y el instante, y la media; con FOTOS=1 guarda la imagen de esos momentos.
// Uso: node tools/pelotari-tirones-partido.mjs [carpeta] [ancho] [alto] [segundos] [pueblo]   (URL=… si no es el 5173)
import { chromium } from 'playwright-core';
import { mkdirSync } from 'fs';
const [,, out = '/tmp/partido', W = '1280', H = '720', SEG = '40', town = 'pamplona'] = process.argv; mkdirSync(out, { recursive: true });
const URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const movil = +W < 1000;
const p = await b.newPage({ viewport: { width: +W, height: +H }, ...(movil ? { isMobile: true, hasTouch: true } : {}) }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Iñigo', seen: { heroBenat: true, dog: true } })); });
await p.goto(`${URL}/?town=${town}&q=low&weather=clear&skipintro=1&t=12${process.env.CLASICO ? '' : '&nuevos=1'}`, { timeout: 300000 });
await p.waitForFunction(() => window.__game && window.__game.mode === 'play', null, { timeout: 600000 });
await p.evaluate(() => { const G = window.__game; G.fronton.play(G, G.pelotari || G.missions.find(M => M.type === 'pelota')?.host, { target: 22 }); });
await p.waitForSelector('.pel-panel [data-pel-go]', { timeout: 240000 }); await p.evaluate(() => document.querySelector('.pel-panel [data-pel-go]').click());
await p.waitForFunction(() => window.__game.pelotaMatch?.game, null, { timeout: 240000 });
await p.waitForTimeout(4000);
// (sin la llegada en dron ni el sorteo: empieza el partido, sacas tú y juegas solo)
await p.evaluate(() => { const m = window.__game.pelotaMatch, g = m.game; if (g.phase === 'intro') g.start(); g.autoplay = true; g.server = 'you'; g.toServe(); window.__rt.active = false; });
const HUESOS = /^(mixamorig:?)?(Hips|Spine|Spine1|Spine2|Neck|Head|(Left|Right)(Shoulder|Arm|ForeArm|Hand|UpLeg|Leg|Foot))$/;
await p.evaluate((re) => { const R = new RegExp(re), G = window.__game, B = []; G.player.obj.traverse(o => { if (o.isBone && R.test(o.name)) B.push(o); });
  window.__hb = B; window.__ha = null; window.__hv = null; }, HUESOS.source);
const N = Math.round(+SEG * 30), picos = [], medias = []; let k = 0;
const CERCA = (process.env.CERCA || '').split(',').filter(Boolean).map(x => x.split('-').map(Number));
for (; k < N; k++) {
  const r = await p.evaluate(() => { const m = window.__game.pelotaMatch, g = m.game, rt = window.__rt; if (!m.active) return null; m.update(1 / 30); rt.renderer.render(rt.scene, rt.camera);
    const B = window.__hb, q = B.map(b => b.quaternion.toArray()), d = (a, b) => { const qa = new rt.camera.quaternion.constructor().fromArray(a).invert().multiply(new rt.camera.quaternion.constructor().fromArray(b)); if (qa.w < 0) qa.set(-qa.x, -qa.y, -qa.z, -qa.w);
      const s = Math.sqrt(Math.max(0, 1 - qa.w * qa.w)), ang = 2 * Math.acos(Math.min(1, qa.w)) * 180 / Math.PI; return s < 1e-6 ? [0, 0, 0] : [qa.x / s * ang, qa.y / s * ang, qa.z / s * ang]; };
    let peor = { j: 0 }, suma = 0;
    if (window.__ha) { const v = q.map((x, i) => d(window.__ha[i], x));
      if (window.__hv) v.forEach((w, i) => { const u = window.__hv[i], j = Math.hypot(w[0] - u[0], w[1] - u[1], w[2] - u[2]); suma += j; if (j > peor.j) peor = { j, hueso: B[i].name.replace(/^mixamorig:?/, '') }; });
      window.__hv = v; }
    window.__ha = q;
    let ge = null; window.__game.player.obj.traverse(o => { if (o.userData?.ge !== undefined && !ge) ge = o.userData.ge; });
    // (y los pies: con el pie apoyado —su punta a menos de 4 cm del suelo—, lo que se desliza por el suelo de una imagen a la
    // siguiente, en cm; un pie de verdad, apoyado, no resbala)
    // (plano: la punta a menos de 4 cm y el tobillo a menos de 13; la punta que arrastra el pie de atrás al acabar el golpe,
    // con el talón arriba, no cuenta: también lo hacen los pelotaris de verdad)
    const PS = window.__hp ||= (() => { const R = []; window.__game.player.obj.traverse(o => { if (o.isBone && /(Left|Right)ToeBase$/.test(o.name)) R.push({ b: o, t: o.parent, p: null }); }); return R; })();
    const V = rt.camera.position.constructor, suelo = window.__game.player.obj.getWorldPosition(new V()).y; let resbala = 0;
    for (const f of PS) { const w = f.b.getWorldPosition(new V()), tb = f.t.getWorldPosition(new V()), plano = w.y - suelo < 0.04 && tb.y - suelo < 0.13;
      if (f.p && plano && f.plano) resbala = Math.max(resbala, Math.hypot(w.x - f.p.x, w.z - f.p.z) * 100);
      f.p = w; f.plano = plano; }
    return { fase: g.phase, j: +peor.j.toFixed(1), hueso: peor.hueso || '', media: +(suma / B.length).toFixed(2), golpe: ge ? `${ge.n} ${ge.fase} t-imp ${(ge.t - ge.imp).toFixed(2)} k ${ge.k}` : '', resbala: +resbala.toFixed(1) }; });
  if (!r) break; medias.push(r.media); picos.push({ k, ...r });
  if (process.env.FOTOS && r.j > 40) await p.screenshot({ path: `${out}/pico_${String(k).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 80 });
  // (CERCA=110-120,805-822: en esas imágenes, otra foto con una cámara a 3,2 m del pelotari, de lado y algo por detrás)
  if (CERCA.some(([a, z]) => k >= a && k <= z)) {
    await p.evaluate(() => { const G = window.__game, rt = window.__rt, o = G.player.obj, c = rt.camera.clone(), P = o.getWorldPosition(c.position.clone());
      const yaw = o.rotation.y; c.position.set(P.x + Math.sin(yaw + 2.2) * 3.2, P.y + 1.3, P.z + Math.cos(yaw + 2.2) * 3.2); c.fov = 32; c.updateProjectionMatrix(); c.lookAt(P.x, P.y + 0.95, P.z); rt.renderer.render(rt.scene, c); });
    await p.screenshot({ path: `${out}/cerca_${String(k).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 80 });
  }
}
(await import('fs')).writeFileSync(`${out}/imagenes.json`, JSON.stringify(picos));   // (cada imagen: su tirón, su hueso, la fase y el golpe)
const top = picos.slice().sort((a, b) => b.j - a.j).slice(0, 15);
console.log('imágenes', k, '· media', (medias.reduce((a, b) => a + b, 0) / Math.max(1, medias.length)).toFixed(2), '· más de 40:', picos.filter(x => x.j > 40).length, '· más de 80:', picos.filter(x => x.j > 80).length, errs.length ? errs.slice(0, 3) : 'sin errores');
{ const R = picos.map(x => x.resbala || 0), apo = R.filter(x => x > 0); console.log('pies apoyados que resbalan: media', (apo.reduce((a, b) => a + b, 0) / Math.max(1, apo.length)).toFixed(2), 'cm por imagen · más de 3 cm:', R.filter(x => x > 3).length, '· peor', Math.max(0, ...R).toFixed(1), 'cm'); }
console.log('filtro de tirones (glbChar, _sinTirones):', JSON.stringify(await p.evaluate(() => globalThis.__fluido || null)));
for (const x of top) console.log(String(x.k).padStart(5), (x.k / 30).toFixed(2) + ' s', String(x.j).padStart(6), x.hueso.padEnd(14), x.fase.padEnd(10), x.golpe);
await b.close();
