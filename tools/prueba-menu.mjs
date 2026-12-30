// EL MENÚ DE PELOTA, EN EL ORDENADOR (22 dic 2026; ERRORES-FIJOS.md, 47 a 49). El autor, desde el portátil: «salen todas pixeladas», «no puede ser que
// tengamos un carrusel en el que pasemos de 6, un tamaño de cards, a 2 con otro tamaño», «el carrusel no funciona con los dos dedos», «el nombre del
// frontón muchísimo más grande». Con la web compilada en el 5190, en una pantalla de 1440 × 900 de doble densidad, mira:
//  M1 · Jugar: todos los bloques del carrusel miden lo mismo, y al pasar de lado entran los que faltan;
//  M2 · Jugar y Campeonatos: ninguna imagen de fondo se estira más de un 30 % por encima de sus píxeles (util/nitidez.js);
//  M3 · Campeonatos y Frontones: el nombre, grande (30 px o más en esa pantalla);
//  M4 · Frontones: con pasos pequeños de panel táctil —de lado y de arriba abajo— la fila se mueve, y cada carta enseña su imagen apaisada
//       (en doble densidad los pasos llegan a la mitad: 30 de 3 px son 45 px de fila; con el fallo, se quedaba en 0).
// Acaba con «mal []» y «errores []».
import { chromium } from 'playwright-core';
const URL = process.env.URL || 'http://127.0.0.1:5190', mal = [], errores = [], t0 = Date.now();
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }); p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); });
try {
  await p.goto(URL + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelector('.hp-jugar').click()); await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(4000);
  // (lo que se estira cada fondo: los píxeles que pide —su ancho en pantalla por lo que lo acerca --fsz y por la densidad— entre los que trae)
  const fondos = (sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].filter(t => { const r = t.getBoundingClientRect(); return r.width > 8 && r.right > 0 && r.left < innerWidth && t.dataset.f; }).map(t => { const r = t.getBoundingClientRect(), z = /^([\d.]+)%/.exec(t.style.getPropertyValue('--fsz') || '');
    return { a: t.dataset.a || t.dataset.f, ancho: +(t.dataset.ancho || 896), pide: Math.round(r.width * devicePixelRatio * (z ? Math.max(1, parseFloat(z[1]) / 100) : 1)) }; }), sel);
  const estira = async (sel, donde) => { for (const f of await fondos(sel)) if (f.pide > f.ancho * 1.3) mal.push(`M2 · ${donde}: la imagen de «${f.a}» trae ${f.ancho} px y se pinta a ${f.pide}`); };
  // M1
  const J = await p.evaluate(() => { const pi = document.querySelector('.pm-pista'); return { n: pi?.children.length || 0, t: [...(pi?.children || [])].map(t => { const r = t.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }), sw: pi?.scrollWidth, cw: pi?.clientWidth }; });
  if (J.n < 6) mal.push(`M1 · Jugar: solo hay ${J.n} bloques en el carrusel`);
  if (new Set(J.t.map(q => q.join('×'))).size !== 1) mal.push(`M1 · Jugar: los bloques no miden lo mismo: ${[...new Set(J.t.map(q => q.join('×')))].join(', ')}`);
  await estira('.pm-jugar .pm-t', 'Jugar');
  // (la flecha, hasta el final: con cada toque pasa una pantalla de bloques, ninguno se queda sin verse entero, y el último entra)
  if (J.sw > J.cw + 4) { const enteros = () => p.evaluate(() => { const pi = document.querySelector('.pm-pista'), a = pi.getBoundingClientRect(); return [...pi.children].map((t, k) => { const u = t.getBoundingClientRect(); return u.right <= a.right + 2 && u.left >= a.left - 2 ? k : -1; }).filter(k => k >= 0); });
    const vistos = new Set(await enteros()), paginas = Math.ceil(J.sw / J.cw - 0.02) - 1; let toques = 0;
    while (toques < 8 && await p.evaluate(() => { const b = document.querySelector('.pm-sig'); if (!b || b.hidden) return false; b.click(); return true; })) { toques++; await p.waitForTimeout(1200); for (const k of await enteros()) vistos.add(k); }
    if (!vistos.has(J.n - 1)) mal.push('M1 · Jugar: con la flecha no entra el último bloque'); if (vistos.size < J.n) mal.push(`M1 · Jugar: con la flecha, ${J.n - vistos.size} bloques no se ven enteros nunca`); if (toques > paginas) mal.push(`M1 · Jugar: ${toques} toques de flecha para ${paginas + 1} páginas`); }
  // M2 y M3, Campeonatos
  await p.evaluate(() => document.querySelector('.pm-pant [data-tab=camps]').click()); await p.waitForTimeout(4500);
  await estira('.pm-camps .pm-c', 'Campeonatos');
  const C = await p.evaluate(() => [...document.querySelectorAll('.pm-camps .pm-c .pm-pie b')].slice(0, 4).map(x => [x.textContent, parseFloat(getComputedStyle(x).fontSize)]));
  for (const [n, f] of C) if (f < 30) mal.push(`M3 · Campeonatos: «${n}» a ${f.toFixed(0)} px`);
  // M3 y M4, Frontones
  await p.evaluate(() => document.querySelector('.pm-pant [data-tab=frontones]').click()); await p.waitForSelector('.frg-pant', { timeout: 60000 }); await p.waitForTimeout(2500);
  const F = () => p.evaluate(() => { const f = document.querySelector('.frg-fila'), C = [...f.children].slice(0, 6); return { sl: f.scrollLeft, c: C.map(t => { const r = t.getBoundingClientRect(), x = t.querySelector('.pm-pie b'); return [x.textContent, r.width / r.height, parseFloat(getComputedStyle(x).fontSize)]; }) }; });
  const f0 = await F();
  for (const [n, ar, f] of f0.c) { if (ar < 1.3) mal.push(`M4 · Frontones: la carta de «${n}» no es apaisada (${ar.toFixed(2)})`); if (f < 30) mal.push(`M3 · Frontones: «${n}» a ${f.toFixed(0)} px`); }
  await p.mouse.move(720, 450); for (let i = 0; i < 30; i++) { await p.mouse.wheel(0, 3); await p.waitForTimeout(16); } await p.waitForTimeout(400);
  const f1 = await F(); if (f1.sl - f0.sl < 30) mal.push(`M4 · Frontones: 30 pasos de 3 px hacia abajo mueven la fila ${Math.round(f1.sl - f0.sl)} px`);
  for (let i = 0; i < 30; i++) { await p.mouse.wheel(4, 1); await p.waitForTimeout(16); } await p.waitForTimeout(400);
  const f2 = await F(); if (f2.sl - f1.sl < 30) mal.push(`M4 · Frontones: 30 pasos de 4 px de lado mueven la fila ${Math.round(f2.sl - f1.sl)} px`);
  // M5: el ratón, quieto encima de la fila y a un lado (la carta elegida se va al centro): con las flechas del teclado se elige la que toca, y no la que le cae debajo al moverse la fila; y al volver a abrirla, la que se eligió
  const SEL = () => p.evaluate(() => { const f = document.querySelector('.frg-fila'), C = [...f.children], x0 = C[0].offsetLeft; let n = 0; while (n < C.length && C[n].offsetLeft === x0) n++; return { i: C.findIndex(c => c.classList.contains('sel')), n: Math.max(1, n), id: C.find(c => c.classList.contains('sel'))?.dataset.f }; });
  await p.mouse.move(210, 290); await p.mouse.move(220, 300); await p.waitForTimeout(300); const m0 = await SEL();
  for (let i = 0; i < 6; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(450); } await p.waitForTimeout(500);
  const m1 = await SEL(); if (m1.i !== m0.i + 6 * m0.n) mal.push(`M5 · Frontones: con el ratón quieto, seis veces la flecha derecha llevan de la carta ${m0.i} a la ${m1.i}, y no a la ${m0.i + 6 * m0.n}`);
  await p.keyboard.press('Escape'); await p.waitForSelector('.frg-pant', { state: 'detached', timeout: 20000 }); await p.waitForSelector('.pm-pant [data-tab=frontones]', { state: 'attached', timeout: 20000 });
  await p.evaluate(() => document.querySelector('.pm-pant [data-tab=frontones]').click()); await p.waitForSelector('.frg-pant', { timeout: 60000 }); await p.waitForTimeout(1500);
  const m2 = await SEL(); if (m2.id !== m1.id) mal.push(`M5 · Frontones: al volver a abrir la fila sale elegido «${m2.id}» y no «${m1.id}», que era el último`);
  console.log('ratón quieto', JSON.stringify(m0), JSON.stringify(m1), JSON.stringify(m2));
  console.log('jugar', JSON.stringify(J.t[0]), J.n, 'bloques · campeonatos', JSON.stringify(C[0]), '· frontones', JSON.stringify(f0.c[0]), 'fila', Math.round(f0.sl), Math.round(f1.sl), Math.round(f2.sl));
} catch (e) { errores.push('la prueba se cortó: ' + String(e.message).split('\n')[0]); }
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores)); console.log('tiempo', Math.round((Date.now() - t0) / 1000), 's');
process.exit(mal.length || errores.length ? 1 : 0);
