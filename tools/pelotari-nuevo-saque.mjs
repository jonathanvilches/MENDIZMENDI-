// El saque del pelotari nuevo (cuerpo propio), en un partido de verdad (el autor, 1 dic 2026: «quiero ver cómo coge la
// pelota para sacar»): partido libre mano a mano con «?nuevos=1»; sacas tú (con la pelota en la mano corres, la botas y
// sacas), con el juego avanzado a mano y una cámara de cerca que acompaña al que saca, de lado y algo por delante. Guarda un
// JPEG por fotograma de juego (30 por segundo) y, aparte, la vista del juego cada cinco.
// Uso: node tools/pelotari-nuevo-saque.mjs [carpeta] [ancho] [alto] [pueblo]   (servidor en 5173)
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'fs';
const [,, out = '/tmp/saque', W = '1280', H = '720', town = 'pamplona'] = process.argv; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const movil = +W < 1000;
const p = await b.newPage({ viewport: { width: +W, height: +H }, ...(movil ? { isMobile: true, hasTouch: true } : {}) }); const errs = []; p.on('pageerror', e => errs.push(e.message));
if (process.env.CAM === 'detras') await p.addInitScript(() => { window.__camDetras = true; });
await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Iñigo', seen: { heroBenat: true, dog: true } })); });
await p.goto(`http://127.0.0.1:5173/?town=${town}&q=low&weather=clear&skipintro=1&t=12${process.env.CLASICO ? "" : "&nuevos=1"}`, { timeout: 300000 });
await p.waitForFunction(() => window.__game && window.__game.mode === 'play', null, { timeout: 600000 });
await p.evaluate(() => { const G = window.__game; G.fronton.play(G, G.pelotari || G.missions.find(M => M.type === 'pelota')?.host, { target: 9 }); });
await p.waitForSelector('.pel-panel [data-pel-go]', { timeout: 240000 }); await p.evaluate(() => document.querySelector('.pel-panel [data-pel-go]').click());
await p.waitForFunction(() => window.__game.pelotaMatch?.game, null, { timeout: 240000 });
await p.waitForTimeout(4000);
await p.evaluate(() => { const g = window.__game.pelotaMatch.game; if (g.phase === 'intro') g.start(); g.server = 'you'; g.toServe(); window.__rt.active = false; });
// (un fotograma: el juego avanza 1/30 s y se pinta con la cámara de cerca; cada cinco, también con la del juego)
const tanda = (n, golpe) => p.evaluate(({ n, golpe, i0 }) => {
  const m = window.__game.pelotaMatch, g = m.game, rt = window.__rt, THREE = window.__THREE, o = m.o.you.obj;
  const cam = window.__camCerca ||= new THREE.PerspectiveCamera(32, rt.renderer.domElement.width / rt.renderer.domElement.height, 0.05, 200);
  const res = [];
  for (let k = 0; k < n; k++) {
    if (golpe && k === 0) g.update(1 / 30, { hit: true }); else m.update(1 / 30);
    o.updateMatrixWorld(true); const P = new THREE.Vector3(); o.getWorldPosition(P);
    const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())); fw.y = 0; fw.normalize();
    const der = new THREE.Vector3().crossVectors(fw, new THREE.Vector3(0, 1, 0)).normalize();   // (su derecha)
    const objetivo = window.__camDetras ? P.clone().add(new THREE.Vector3(0, 0.85, -0.8)) : P.clone().add(new THREE.Vector3(0, 0.95, 0)).addScaledVector(fw, 0.3);
    // (CAM=detras: por detrás y a su izquierda, algo alta, como el vídeo de Rekalde que pasó el autor el 8 dic 2026)
    const ideal = window.__camDetras ? P.clone().add(new THREE.Vector3(-1.8, 1.6, 3.4))   // (el frontis, hacia z menor; la pared izquierda, hacia x menor)
      : P.clone().addScaledVector(der, 3.0).addScaledVector(fw, 1.4).add(new THREE.Vector3(0, 1.25, 0));
    window.__camP = window.__camP ? window.__camP.lerp(ideal, 0.25) : ideal.clone(); window.__camL = window.__camL ? window.__camL.lerp(objetivo, 0.35) : objetivo.clone();
    cam.position.copy(window.__camP); cam.lookAt(window.__camL); cam.updateMatrixWorld();
    rt.renderer.shadowMap.needsUpdate = true; rt.renderer.render(rt.scene, cam);
    const f = { c: rt.renderer.domElement.toDataURL('image/jpeg', 0.88), fase: g.phase };
    if ((i0 + k) % 5 === 0) { rt.renderer.render(rt.scene, rt.camera); f.j = rt.renderer.domElement.toDataURL('image/jpeg', 0.8); }
    // (y la mano derecha de cerca: cómo coge la pelota)
    { let h = null; o.traverse(x => { if (!h && x.isBone && /RightHand$/.test(x.name)) h = x; });
      if (h) { const Hp = new THREE.Vector3(); h.getWorldPosition(Hp); const cm = window.__camMano ||= new THREE.PerspectiveCamera(30, cam.aspect, 0.02, 50);
        cm.position.copy(Hp).addScaledVector(der, 0.55).addScaledVector(fw, 0.35).add(new THREE.Vector3(0, 0.12, 0)); cm.lookAt(Hp.clone().addScaledVector(fw, 0.06).add(new THREE.Vector3(0, -0.04, 0))); cm.updateMatrixWorld();
        rt.renderer.render(rt.scene, cm); f.m = rt.renderer.domElement.toDataURL('image/jpeg', 0.88); } }
    res.push(f);
  }
  return res;
}, { n, golpe, i0: k });
let k = 0, golpeo = -1, fases = [];
const guarda = (fs) => { for (const f of fs) { writeFileSync(`${out}/c_${String(k).padStart(4, '0')}.jpg`, Buffer.from(f.c.split(',')[1], 'base64')); if (f.j) writeFileSync(`${out}/j_${String(k).padStart(4, '0')}.jpg`, Buffer.from(f.j.split(',')[1], 'base64')); if (f.m) writeFileSync(`${out}/m_${String(k).padStart(4, '0')}.jpg`, Buffer.from(f.m.split(',')[1], 'base64')); fases.push(f.fase); k++; } };
guarda(await tanda(20, false));                     // (con la pelota en la mano, esperando)
guarda(await tanda(10, true));                      // (arranca: corre con la pelota)
for (let i = 0; i < 20 && golpeo < 0; i++) { guarda(await tanda(10, false)); const r = fases.indexOf('rally'); if (r >= 0) golpeo = r; }
guarda(await tanda(30, false));                     // (y lo que sigue al saque)
const resumen = []; let ult = ''; fases.forEach((f, i) => { if (f !== ult) { resumen.push(`${i}:${f}`); ult = f; } });
console.log('fotogramas', k, '· fases', resumen.join(' '), errs.length ? errs.slice(0, 3) : 'sin errores');
await b.close();
