// VÍDEO DE TODOS LOS GOLPES DE UN PELOTARI, EN EL JUEGO (10 dic 2026). El autor: «Necesito vídeos de movimiento… Lo que me interesa es que se
// puedan hacer todos los movimientos de pelota tranquilamente. Todos los golpeos». Cada golpe de principio a fin, imagen a imagen (30 por
// segundo, a la mitad de velocidad para verlo bien), con dos cámaras a la vez —de tres cuartos por delante y de lado— y su nombre encima.
// Sale un vídeo por golpe y uno con todos seguidos. Necesita el juego en marcha (puerto 5177) y graba al pelotari «you» (QUIEN=rival, al otro).
// Uso: node tools/pelotari-video-golpes.mjs <carpeta> [GOLPES="Hit,HitL,..."] [LENTO=2] [D=3.8]
import { chromium } from 'playwright-core'; import { mkdirSync, writeFileSync, rmSync } from 'fs'; import { execFileSync } from 'child_process';
const out = process.argv[2] || '/tmp/golpes'; mkdirSync(out, { recursive: true });
const NOMBRES = { Ready: 'Espera', Hit: 'Derecha', HitL: 'Izquierda', Low: 'Derecha baja', LowL: 'Izquierda baja', High: 'Golpe alto de derecha',
  HighL: 'Golpe alto de izquierda', GanchoL: 'Gancho de izquierda', Volea: 'Volea de derecha', VoleaL: 'Volea de izquierda', Dejada: 'Dejada de derecha',
  DejadaL: 'Dejada de izquierda', SaqueG: 'Saque', BotePronto: 'Bote pronto de derecha', BoteProntoL: 'Bote pronto de izquierda',
  Besagain: 'Besagain de derecha', BesagainL: 'Besagain de izquierda', Celebrate: 'Celebración' };
const GOLPES = (process.env.GOLPES || Object.keys(NOMBRES).join(',')).split(','), LENTO = +(process.env.LENTO || 2), D = +(process.env.D || 3.8), V = 640;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: V, height: V } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript((q) => { window.__quien = q; localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0'); }, process.env.QUIEN || 'you');
await p.goto('http://127.0.0.1:5177/?app=pilota', { timeout: 300000 });
await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(2000);
await p.click('.pm-pant [data-tab=jugar]').catch(() => {}); await p.waitForTimeout(300); await p.click('[data-a=libre]');
for (let i = 0; i < 300; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s), M = window.__game?.pelotaMatch;
    if (M?.game) return 'JUEGO'; if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); else if (q('.pel-panel [data-pel-go]')) q('.pel-panel [data-pel-go]').click(); return ''; });
  if (e === 'JUEGO') break; await p.waitForTimeout(500); }
await p.waitForTimeout(4000);
await p.evaluate(() => { const g = document.querySelector('.pel-panel [data-pel-go]'); if (g) g.click(); const m = window.__game.pelotaMatch, gm = m.game; if (gm.phase === 'intro') gm.start(); gm.autoplay = false; window.__rt.active = false; window.__camC = window.__rt.camera.clone();
  document.querySelectorAll('.pel-hud,.hud,[class*=pel-]').forEach(e => e.style && (e.style.visibility = 'hidden')); });
const LETRA = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', hechos = [];
for (const cl of GOLPES) {
  const dir = `${out}/${cl}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const n = await p.evaluate((cl) => { const c = window.__game.pelotaMatch.o[window.__quien].rig.char; if (!c.actions[cl]) return 0; const dur = c.actions[cl].getClip().duration; c.playOnce(cl, dur, false, null, 0.01); window.__dur = dur; return Math.max(8, Math.round(dur * 30)); }, cl);
  if (!n) { console.log('sin golpe', cl); continue; }
  // (unas imágenes quietas al principio y al final, para ver de dónde sale y adónde llega)
  for (let f = -6; f <= n + 10; f++) {
    for (const [k, a] of [['a', 35], ['b', 90]]) {
      await p.evaluate(([f, n, a, D, primera]) => { const m = window.__game.pelotaMatch, rt = window.__rt, Q = m.o[window.__quien], o = Q.obj, V3 = rt.camera.position.constructor;
        if (primera && f >= 0 && f <= n) Q.rig.update(window.__dur / n, 0, true, 0);
        const q = o.getWorldQuaternion(new rt.camera.quaternion.constructor()), G = Math.PI / 180, fw = new V3(Math.sin(a * G), 0, Math.cos(a * G)).applyQuaternion(q), t = o.getWorldPosition(new V3());
        // (la cámara sigue a la cadera: en los golpes el pelotari se desplaza y se salía del cuadro)
        let hb = null; Q.rig.char.root.traverse(x => { if (!hb && x.isBone && x.name.replace(/^mixamorig:?/, '') === 'Hips') hb = x; }); if (hb) { const h = hb.getWorldPosition(new V3()); t.x = h.x; t.z = h.z; } t.y += 0.9;
        const c = window.__camC; c.aspect = 1; c.fov = 32; c.updateProjectionMatrix(); c.position.copy(t).addScaledVector(fw, D); c.position.y += 0.25; c.lookAt(t); rt.renderer.render(rt.scene, c); }, [f, n, a, D, k === 'a']);
      await p.screenshot({ path: `${dir}/${String(f + 6).padStart(3, '0')}${k}.jpg`, type: 'jpeg', quality: 90 });
    }
  }
  const nom = NOMBRES[cl] || cl, mp4 = `${out}/${cl}.mp4`;
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(30 / LENTO), '-i', `${dir}/%03da.jpg`, '-framerate', String(30 / LENTO), '-i', `${dir}/%03db.jpg`, '-filter_complex',
    `[0][1]hstack=2,drawtext=fontfile=${LETRA}:text='${nom.replace(/'/g, '')}':x=24:y=20:fontsize=40:fontcolor=white:borderw=3:bordercolor=black@0.7,drawtext=fontfile=${LETRA}:text='tres cuartos':x=24:y=h-44:fontsize=22:fontcolor=white:borderw=2:bordercolor=black@0.6,drawtext=fontfile=${LETRA}:text='de lado':x=${V + 24}:y=h-44:fontsize=22:fontcolor=white:borderw=2:bordercolor=black@0.6,format=yuv420p`,
    '-r', '30', '-c:v', 'libx264', '-crf', '20', mp4]);
  hechos.push(mp4); console.log('hecho', nom, n, 'imágenes');
}
writeFileSync(`${out}/lista.txt`, hechos.map((f) => `file '${f}'`).join('\n'));
if (hechos.length) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${out}/lista.txt`, '-c', 'copy', `${out}/todos-los-golpes.mp4`]);
console.log('vídeo con todos:', `${out}/todos-los-golpes.mp4`, 'errores', JSON.stringify(errs.slice(0, 3))); await b.close();
