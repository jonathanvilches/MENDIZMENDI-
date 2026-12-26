// LOS JUECES DE HERRI PILOTA, EN LA SALIDA Y EN EL SORTEO (26 dic 2026; el autor: «Los jueces son muy pálidos y con poco realismo. Y la mano le vibra al tirar
// la moneda»). Entra en un partido con su salida y su sorteo, avanza el juego a mano a 60 imágenes por segundo y sigue, imagen a imagen, al juez de la chapa
// desde que llega a la fila hasta que la ha echado: su mano derecha, su cabeza y su mano izquierda, medidas en sus huesos.
//   J1  al levantar la chapa, la mano no gira de golpe: menos de 900° por segundo (15° por imagen). Con el juego como estaba, 44° en una sola imagen: la postura
//       de sostenerla queda a media vuelta de la del brazo caído y la mezcla saltaba de un camino al otro —lo mismo que, yendo y viniendo, es un temblor—
//   J2  al echarla, la echa: la mano sube —4 cm o más en el primer cuarto de segundo— antes de bajar. Como estaba, el brazo se dejaba caer desde la primera imagen
//   J3  al soltarla, la mano baja sin saltos: ni más de 600° por segundo ni un cambio de más de 3° de una imagen a la siguiente en lo que gira
//   J4  de pie y quieto con la chapa, el juez no se balancea: la cabeza no se mueve más de 1,5 cm respecto a su cadera —ni la mano izquierda más de 2,5: respira,
//       y con el pecho se le mueven un poco los brazos—. Como estaba, su reposo era un corte de una décima de otro gesto repetido en vaivén: la cabeza iba y
//       venía 4 cm cada 0,8 s, en línea recta y con parones
//   J5  la piel de los jueces, con el tono de la de los pelotaris: el color que le da su material —el de la piel en su textura por el color del material—, ni más
//       claro que el del pelotari (hasta 14 de 255 en el rojo) ni más lavado (el rojo menos el azul, como mucho 12 por debajo). Como estaba, 254·192·152
//       frente a 221·168·139: con la luz encima el rojo se quemaba y la piel salía de color crema, sin sombras. No se mide en la imagen: la luz cambia con la hora
// Las cuatro primeras miden huesos y la quinta, materiales, no píxeles: valen igual para el ordenador y para el móvil. FLAGS=__juezAntes: el juego como estaba
// (fallan J1, J2, J4 y J5).
// Uso: node tools/prueba-jueces.mjs   URL=http://127.0.0.1:5190 (la web compilada, por defecto); JIT=1: a trompicones; LOG=1: la traza
import { chromium } from 'playwright-core';
const BASE = process.env.URL || 'http://127.0.0.1:5190', FPS = 60, JIT = +(process.env.JIT || 0), LOG = !!process.env.LOG, t0 = Date.now(), mal = [], errores = [];
const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errores.push(String(e.message).slice(0, 200)));
  await p.addInitScript((fl) => { window.__vs = true; for (const k of fl) window[k] = 1; for (const m of ['herripilota-', 'herrizherri-']) { localStorage.setItem(m + 'lang', 'es'); localStorage.setItem(m + 'mando-noofrecer', '1'); localStorage.setItem(m + 'pelota-repe', '0'); localStorage.setItem(m + 'comentarios', 'no'); } }, (process.env.FLAGS || '').split(',').filter(Boolean));
  await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
  await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
  await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 });
  console.log('partido cargado', Math.round((Date.now() - t0) / 1000));
  // (todo en el mismo rato de página: si no se toca, a los 4,2 s de reloj la echa el juez solo)
  const R = await p.evaluate(([FPS, JIT]) => { const rt = window.__rt, G = window.__game, T = window.__THREE, Ma = G.pelotaMatch, V = () => new T.Vector3(); rt.active = false;
    let sem = 12345; const azar = () => (sem = (sem * 1103515245 + 12345) % 2147483648) / 2147483648, dtDe = () => JIT ? (azar() < 0.12 ? 3 : azar() < 0.3 ? 2 : 1) / FPS * (0.7 + 0.6 * azar()) : 1 / FPS;
    const paso = () => { const dt = dtDe(); rt.elapsed += dt; rt.step(dt, G, rt.input); return dt; };
    try {
      // (hasta que los cuatro llegan a la fila: ahí el juez levanta la chapa)
      let ok = false; for (let i = 0; i < 4000 && !ok; i++) { paso(); if (Ma.cere?.fase === 'saluda') ok = true; if (!Ma.cere && /^serve|rally/.test(Ma.game.phase)) break; }
      if (!ok) return { mal: 'no se ha llegado a la fila de la salida' };
      const J = G.pelotaJueces?.[0], raiz = J?.glb?.root; if (!raiz) return { mal: 'no hay juez de la chapa' };
      const B = {}; raiz.traverse(o => { if (o.isBone) for (const k of ['Hips', 'RightHand', 'LeftHand', 'Head']) if (!B[k] && new RegExp(k + '$').test(o.name)) B[k] = o; }); if (!B.Hips || !B.RightHand || !B.Head || !B.LeftHand) return { mal: 'al juez le faltan huesos' };
      const tr = [], q = new T.Quaternion(), qa = new T.Quaternion(); let t = 0, hay = false;
      const apunta = (dt) => { rt.scene.updateMatrixWorld(true); const e = V().setFromMatrixColumn(B.Hips.matrixWorld, 0).length() || 1, rel = (o) => { const a = B.Hips.worldToLocal(o.getWorldPosition(V())).multiplyScalar(e); return [a.x, a.y, a.z]; };
        B.RightHand.getWorldQuaternion(q); const giro = hay ? 2 * Math.acos(Math.min(1, Math.abs(qa.dot(q)))) * 180 / Math.PI : 0; qa.copy(q); hay = true;
        tr.push({ t, dt, giro, y: B.RightHand.getWorldPosition(V()).y, cab: rel(B.Head), izq: rel(B.LeftHand), w: J.sosW || 0, cere: Ma.cere?.fase || '', est: Ma.chapa?.estado || '' }); };
      // (hasta que lleva segundo y medio con la chapa arriba y el botón del sorteo a la vista)
      let esp = 0, listo = false; for (let i = 0; i < 60 * FPS && !listo; i++) { const dt = paso(); t += dt; apunta(dt); const go = document.querySelector('.pel-toss-go'); if (Ma.cere?.fase === 'chapa' && Ma.chapa?.estado === 'espera' && go && !go.disabled && (J.sosW || 0) > 0.97) { esp += dt; if (esp > 1.8) listo = true; } }
      if (!listo) return { mal: 'no se ha llegado al sorteo con la chapa en la mano' };
      const tiro = t; document.querySelector('.pel-toss-go').click();
      for (let i = 0; i < 2.5 * FPS; i++) { const dt = paso(); t += dt; apunta(dt); }
      return { tiro, tr };
    } finally { rt.active = true; } }, [FPS, JIT]);
  if (R.mal) mal.push(R.mal + ': la prueba no prueba nada');
  else {
    const T = R.tr, tiro = R.tiro, vel = (a) => a.giro / a.dt, d3 = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
    if (!T.some(a => a.t > tiro && a.est === 'aire')) mal.push('la chapa no ha salido al aire: la prueba no prueba nada');
    // J1: al levantarla —desde que llega hasta que la tiene arriba—
    { const S = T.filter(a => a.t < tiro), i1 = S.findIndex(a => a.w > 0.97), L = S.slice(1, i1 < 0 ? S.length : i1 + 1), pe = L.reduce((m, a) => vel(a) > vel(m) ? a : m, L[0]);
      console.log(`J1: al levantar la chapa (${L.length} imágenes, ${(L.at(-1).t - L[0].t).toFixed(2)} s): la mano gira como mucho a ${vel(pe).toFixed(0)}° por segundo (${pe.giro.toFixed(1)}° en una imagen, a los ${pe.t.toFixed(2)} s)`);
      if (vel(pe) > 900) mal.push(`J1: al levantar la chapa, la mano del juez gira ${pe.giro.toFixed(0)}° en una sola imagen (${vel(pe).toFixed(0)}° por segundo; el tope, 900)`); }
    // J2: al echarla, la mano sube antes de bajar
    { const y0 = T.filter(a => a.t <= tiro).at(-1).y, S = T.filter(a => a.t > tiro && a.t <= tiro + 0.25), sube = Math.max(...S.map(a => a.y - y0)), pronto = Math.min(...T.filter(a => a.t > tiro && a.t <= tiro + 0.1).map(a => a.y - y0));
      console.log(`J2: al echarla, la mano sube ${(sube * 100).toFixed(1)} cm en el primer cuarto de segundo (en la primera décima, ${(pronto * 100).toFixed(1)} cm)`);
      if (sube < 0.04 || pronto < -0.01) mal.push(`J2: al echar la chapa, la mano del juez no la echa: sube ${(sube * 100).toFixed(1)} cm (4 o más) y en la primera décima va ${(pronto * 100).toFixed(1)} cm (no debe bajar)`); }
    // J3: al soltarla, sin saltos
    { const S = T.filter(a => a.t > tiro && a.t <= tiro + 1.6), pe = S.reduce((m, a) => vel(a) > vel(m) ? a : m, S[0]); let salto = 0, ts = 0; for (let i = 1; i < S.length; i++) { const c = Math.abs(S[i].giro - S[i - 1].giro * S[i].dt / S[i - 1].dt); if (c > salto) { salto = c; ts = S[i].t - tiro; } }
      console.log(`J3: al soltarla, la mano gira como mucho a ${vel(pe).toFixed(0)}° por segundo; el mayor cambio de una imagen a otra, ${salto.toFixed(1)}° (a los ${ts.toFixed(2)} s)`);
      if (vel(pe) > 600) mal.push(`J3: al soltar la chapa, la mano del juez gira a ${vel(pe).toFixed(0)}° por segundo (el tope, 600)`);
      if (salto > 3) mal.push(`J3: al soltar la chapa, la mano del juez da un salto: lo que gira cambia ${salto.toFixed(1)}° de una imagen a la siguiente, a los ${ts.toFixed(2)} s`); }
    // J4: quieto con la chapa —el último segundo y medio antes de echarla—, sin balanceo
    { const S = T.filter(a => a.t > tiro - 1.7 && a.t <= tiro), pp = (k) => { let m = 0; for (let i = 0; i < S.length; i += 2) for (let j = i + 2; j < S.length; j += 2) m = Math.max(m, d3(S[i][k], S[j][k])); return m; }, cab = pp('cab'), izq = pp('izq');
      console.log(`J4: quieto con la chapa (${(S.at(-1).t - S[0].t).toFixed(2)} s): la cabeza se mueve ${(cab * 100).toFixed(1)} cm y la mano izquierda ${(izq * 100).toFixed(1)} cm respecto a la cadera`);
      if (S.at(-1).t - S[0].t < 1.5) mal.push('J4: menos de segundo y medio quieto con la chapa: la prueba no prueba nada');
      if (cab > 0.015) mal.push(`J4: quieto con la chapa, la cabeza del juez va y viene ${(cab * 100).toFixed(1)} cm (el tope, 1,5)`);
      if (izq > 0.025) mal.push(`J4: quieto con la chapa, la mano izquierda del juez va y viene ${(izq * 100).toFixed(1)} cm (el tope, 2,5)`); }
    if (LOG) for (let i = 0; i < T.length; i += 3) { const a = T[i]; console.log(`  ${(a.t - tiro).toFixed(3)} giro ${a.giro.toFixed(1).padStart(5)} y ${a.y.toFixed(3)} w ${a.w.toFixed(2)} ${a.cere} ${a.est}`); }
  }
  // J5: el tono de la piel que da el material de cada juez, frente al del pelotari
  { const P = await p.evaluate(() => { const G = window.__game, Ma = G.pelotaMatch;
      const pielDe = (raiz) => { let n = 0; const S = [0, 0, 0]; raiz.traverse(m => { if (!m.isSkinnedMesh) return; for (const mt of [].concat(m.material)) { const im = mt.map?.image; if (!im || !mt.color) continue;
          const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d', { willReadFrequently: true }); try { x.drawImage(im, 0, 0, 128, 128); } catch (e) { continue; }
          const d = x.getImageData(0, 0, 128, 128).data, C = [[], [], []]; for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; if (r > 150 && r > g + 15 && g > b + 8 && g > 90) { C[0].push(r); C[1].push(g); C[2].push(b); } }
          if (C[0].length < 200) continue; const med = (a) => a.sort((p, q) => p - q)[a.length >> 1], k = [mt.color.r, mt.color.g, mt.color.b].map(v => Math.pow(v, 1 / 2.2)); for (let j = 0; j < 3; j++) S[j] += med(C[j]) * k[j] * C[0].length; n += C[0].length; } });
        return n ? S.map(v => Math.round(v / n)) : null; };
      return { jueces: (G.pelotaJueces || []).map(j => j.glb?.root ? pielDe(j.glb.root) : null), pelotari: pielDe(Ma.o.you.rig.char.root) }; });
    console.log(`J5: el tono de la piel: los jueces ${P.jueces.map(c => c ? c.join('·') : 'sin medir').join(' y ')}; el pelotari ${P.pelotari ? P.pelotari.join('·') : 'sin medir'}`);
    if (!P.pelotari || P.jueces.length < 2 || P.jueces.some(c => !c)) mal.push('J5: no se ha podido medir la piel de los jueces o del pelotari: la prueba no prueba nada');
    else for (const [i, c] of P.jueces.entries()) { const q = P.pelotari;
      if (c[0] > q[0] + 14) mal.push(`J5: la piel del juez ${i + 1} es más clara que la del pelotari: ${c.join('·')} frente a ${q.join('·')} (el rojo, ${c[0] - q[0]} por encima; el tope, 14)`);
      if (c[0] - c[2] < q[0] - q[2] - 12) mal.push(`J5: la piel del juez ${i + 1} sale más lavada que la del pelotari: ${c.join('·')} frente a ${q.join('·')}`);
      if (c[0] < q[0] - 40) mal.push(`J5: la piel del juez ${i + 1} es mucho más oscura que la del pelotari: ${c.join('·')} frente a ${q.join('·')}`); } }
  await p.close();
} catch (e) { mal.push('la prueba se ha cortado: ' + String(e.message).split('\n')[0].slice(0, 200)); }
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores.slice(0, 8))); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(mal.length || errores.length ? 1 : 0);
