// EL BOTÓN «ATRÁS» DEL MÓVIL (28 dic 2026; la auditoría «como si saliera online»): en un Android sacaba del juego de golpe, aunque se estuviera en mitad de un partido.
// Con la web compilada en el 5190, como un móvil que llega al juego desde otra página:
//  A1 · en cada ventana abierta desde el menú, «atrás» vuelve al menú, y el juego sigue ahí;
//  A2 · tres seguidos, sin tocar nada entre medias: de Ajustes al menú, del menú a la portada y, de la portada, fuera;
//  A3 · con Ajustes abiertos desde la portada, los cierra y no sale;
//  A4 · en pleno partido, abre la pausa —no sale del partido— y otra vez la cierra, y el partido sigue;
//  A5 · y vale siempre, no solo las primeras veces.
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5195 (el juego sin compilar)
import { chromium } from 'playwright-core';
const BASE = process.env.URL || 'http://127.0.0.1:5190', PAG = BASE + (/:5190/.test(BASE) ? '/herri-pilota/' : '/?app=pilota'), ANTES = BASE + (/:5190/.test(BASE) ? '/herri-pilota/descargar/' : '/legal/creditos.html'), mal = [], errores = [], t0 = Date.now(), M = (t) => { mal.push(t); console.log('  MAL', t); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, locale: 'es-ES' }), p = await ctx.newPage(); p.on('pageerror', e => { const t = String(e.message || e).slice(0, 240); if (!errores.includes(t)) errores.push(t); });
await p.addInitScript(() => { try { for (const m of ['herripilota-', 'herrizherri-']) { localStorage.setItem(m + 'mando-noofrecer', '1'); localStorage.setItem(m + 'comentarios', 'no'); } } catch (e) { /* otra página */ } });
const toca = async (sel) => { const c = await p.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].filter(x => x.getClientRects().length).at(-1); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel); if (!c) return false; await p.touchscreen.tap(c[0], c[1]); return true; };
const donde = () => p.evaluate(() => { if (!document.getElementById('hp-css') && !document.querySelector('.pm-pant')) return 'fuera'; const Ma = window.__game?.pelotaMatch; const v = (s) => [...document.querySelectorAll(s)].some(e => e.getClientRects().length); if (v('.pel-menu.on .pm-hoja')) return 'pausa'; if (Ma?.game && !v('.pm-pant') && !v('#hp-inicio')) return 'partido'; const L = [...document.querySelectorAll('.lg-root:not(.out)')].filter(e => e.getClientRects().length).at(-1); if (L && !L.querySelector('.pm-pant, .pm-volver')) return 'ventana'; if (v('#hp-inicio:not(.sale)')) return 'portada'; return v('.pm-pant') ? 'menú' : '?'; }).catch(() => 'fuera');
const espera = async (que, ms = 6000) => { const t = Date.now(); let d = ''; while (Date.now() - t < ms) { d = await donde(); if (d === que) return true; await p.waitForTimeout(120); } console.log(`   (se esperaba «${que}» y está en «${d}»)`); return false; };
const atras = async () => { await p.evaluate(() => history.back()).catch(() => { }); await p.waitForTimeout(900); };
const entra = async () => { await p.goto(ANTES, { timeout: 60000 }).catch(() => { }); await p.goto(PAG, { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); };
const alMenu = async () => { await toca('.hp-jugar'); return espera('menú', 60000); };
try {
  await entra(); if (!(await alMenu())) M('no se llega al menú');
  for (const [n, sel] of [['ajustes', '[data-a=ajustes]'], ['partido libre', '[data-a=libre]'], ['retos', '[data-a=retos]'], ['entreno', '[data-a=entrenar]'], ['frontones', '[data-a=frontones]'], ['uno contra uno', '[data-a=dos]']]) {   // (A1 y, con seis seguidas, A5)
    await toca('.pm-pant ' + sel); if (!(await espera('ventana', 20000))) { M(`A1 ${n}: no se abre`); continue; } await p.waitForTimeout(700); await atras(); if (!(await espera('menú'))) { M(`A1 desde «${n}», «atrás» no vuelve al menú`); await entra(); await alMenu(); } }
  await toca('.pm-pant [data-a=ajustes]'); await espera('ventana', 20000); await p.waitForTimeout(700); await atras(); if (!(await espera('menú'))) M('A2 el primero no vuelve al menú'); await atras(); if (!(await espera('portada'))) M('A2 el segundo no vuelve a la portada'); await atras(); await p.waitForTimeout(1500); if ((await donde()) !== 'fuera') M('A2 desde la portada, el tercero no sale del juego');
  await entra(); await toca('.hp-aj'); if (!(await espera('ventana', 20000))) M('A3 no se abren los ajustes desde la portada'); else { await p.waitForTimeout(700); await atras(); if (!(await espera('portada'))) M('A3 con Ajustes abiertos desde la portada, «atrás» no los cierra'); }
  await alMenu(); await toca('.pm-pant [data-a=libre]'); await espera('ventana', 20000); await p.waitForTimeout(900);
  await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['[data-pel-go]', '[data-mat-go]', '.pel-toss-go', '.lg-root:not(.out) .c3-jugar', '[data-a=ok]']) { const e = q(s); if (e?.getClientRects().length) { e.click(); break; } } const Ma = window.__game?.pelotaMatch; return /^(serve|rally)/.test(Ma?.game?.phase || '') && !Ma.cere && !Ma.hud?.root?.classList.contains('sale'); }, null, { timeout: 240000, polling: 700 });
  await p.waitForTimeout(800); await p.touchscreen.tap(300, 200); await p.waitForTimeout(500);
  await atras(); if (!(await espera('pausa'))) M('A4 en pleno partido, «atrás» no abre la pausa'); else { await atras(); if (!(await espera('partido'))) M('A4 en la pausa, «atrás» no vuelve al partido'); await atras(); if (!(await espera('pausa'))) M('A4 la segunda vez ya no abre la pausa'); }
  if (!(await p.evaluate(() => !!window.__game?.pelotaMatch?.game).catch(() => false))) M('A4 el partido se ha perdido');
} catch (e) { M('se ha parado: ' + String(e.message || e).slice(0, 200)); }
await b.close(); console.log('mal', JSON.stringify(mal), 'errores', JSON.stringify(errores), 'tiempo', Math.round((Date.now() - t0) / 1000), 's'); process.exit(mal.length || errores.length ? 1 : 0);
