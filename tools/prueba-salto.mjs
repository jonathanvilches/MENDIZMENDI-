// EL MÓVIL DE MANDO, CONECTADO PERO SIN BOTONES (28 dic 2026). Lo cazó prueba-dosmoviles (M5), una vez de cada varias: el segundo móvil volvía a leer el código, el partido
// seguía… y en el móvil no salía ni GOLPE. La causa: si la conexión directa tarda más de 0,7 s, el móvil empieza por el camino de reserva (el relevo) y salta a la directa en
// cuanto se abre. Lo que el ordenador le había mandado por la reserva y aún no había llegado, se tiraba; y el ordenador no lo repetía, porque lo daba por enviado: el móvil se
// quedaba sin botones hasta que cambiaba la pantalla. Con una wifi lenta le pasa a cualquiera. Aquí se provoca SIEMPRE, con dos páginas del mando de verdad: la conexión
// directa se retiene hasta que el móvil va por la reserva, y la reserva va con retraso.
//  J1 · el primer móvil salta de la reserva a la directa con sus botones en camino: en 5 s enseña lo que dice el ordenador, y tiene su canal rápido.
//  J2 · lo mismo con el segundo móvil del uno contra uno.
//  J3 · y sin salto: si lo que manda el ordenador se pierde (1,5 s sin llegar nada) justo cuando cambia la pantalla, el móvil se pone al día solo en 5 s.
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5195 (el juego sin compilar)
import { chromium } from 'playwright-core';
const BASE = process.env.URL || 'http://127.0.0.1:5190', mal = [], errores = [], t0 = Date.now(), M = (t) => { mal.push(t); console.log('  MAL', t); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
const espera = async (f, ms, cada = 100) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await new Promise(r => setTimeout(r, cada)); } return false; };
// el servidor que los presenta (PeerJS), por dentro; lo que va hacia un móvil, con el retraso que se diga, o perdido
const gente = new Map(), cola = new Map(), red = { lento: 0, pierde: false }, ORDENADOR = /^hzh-[^-]+$/;   // (el ordenador se apunta con el nombre de la sala; un móvil, con el de la sala y el suyo detrás)
const presenta = (ctx) => ctx.routeWebSocket(/0\.peerjs\.com/, (ws) => {
  const id = new URL(ws.url()).searchParams.get('id'); gente.set(id, ws); ws.send(JSON.stringify({ type: 'OPEN' })); for (const m of cola.get(id) || []) ws.send(m); cola.delete(id);
  ws.onMessage((t) => { let m; try { m = JSON.parse(t); } catch (e) { return; } if (!m.dst) return; const s = JSON.stringify({ type: m.type, src: id, dst: m.dst, payload: m.payload }), alMovil = ORDENADOR.test(id);
    if (alMovil && red.pierde) return; const va = () => { const d = gente.get(m.dst); if (d) { try { d.send(s); } catch (e) { } } else cola.set(m.dst, [...(cola.get(m.dst) || []), s].slice(-20)); };
    if (alMovil && red.lento) setTimeout(va, red.lento); else va(); });
  ws.onClose(() => { if (gente.get(id) === ws) gente.delete(id); });
});
// la conexión directa, retenida: ninguno de los dos sabe por dónde se llega al otro hasta que se le suelta
const RETEN = () => { const R = RTCPeerConnection.prototype, sr = R.setRemoteDescription, ai = R.addIceCandidate, pend = []; window.__reten = true;
  R.setRemoteDescription = function (d) { if (window.__reten && d?.sdp) { const L = d.sdp.split('\r\n'); for (const l of L) if (l.startsWith('a=candidate')) pend.push([this, { candidate: l.slice(2), sdpMid: '0', sdpMLineIndex: 0 }]); d = { type: d.type, sdp: L.filter(l => !l.startsWith('a=candidate') && !l.startsWith('a=end-of-candidates')).join('\r\n') }; } return sr.call(this, d); };
  R.addIceCandidate = function (c) { if (window.__reten && c) { pend.push([this, c]); return Promise.resolve(); } return ai.call(this, c); };
  window.__suelta = async () => { window.__reten = false; for (const [p, c] of pend.splice(0)) { try { await ai.call(p, c); } catch (e) { } } }; };
const pagina = async (o, quien) => { const c = await b.newContext({ locale: 'es-ES', ...o }); await presenta(c); const p = await c.newPage(); await p.addInitScript(RETEN); p.on('pageerror', e => { const t = `${quien}: ` + String(e.message || e).slice(0, 260); if (!errores.includes(t)) errores.push(t); }); return p; };

const p = await pagina({ viewport: { width: 1280, height: 720 } }, 'ordenador');
await p.addInitScript(() => { const L = localStorage; L.setItem('herripilota-lang', 'es'); L.setItem('herripilota-mando-noofrecer', '1'); L.setItem('herripilota-comentarios', 'no'); L.setItem('herripilota-propia', '1');
  if (!L.getItem('herripilota-perfiles')) L.setItem('herripilota-perfiles', JSON.stringify({ v: 1, activo: 1, lista: [{ id: 1 }, { id: 2 }] }));
  L.setItem('herripilota-perfil-v1', JSON.stringify({ v: 1, name: 'Jon', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low', pelotari10: 'unai' } }));
  L.setItem('herripilota-p2-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low', pelotari10: 'ane' } })); });
// lo que tendría que enseñar un móvil y lo que enseña (qué momento es y qué botones copia)
const huella = (c) => c ? JSON.stringify([c.m, (c.esp || []).map(x => x.r || x.t)]) : '', dice = async () => huella(await p.evaluate(() => { const c = window.__mando.ctx; return { m: c.m, esp: (c.esp || []).map(x => ({ r: x.r, t: x.t })) }; }));
const ensena = async (m) => huella(await m.evaluate(() => { const C = window.__mandoMovil.ctx; return { m: C.m, esp: (C.esp || []).map(x => ({ r: x.r, t: x.t })) }; }));
const alDia = async (m, ms) => { let a = '', o = ''; const ok = await espera(async () => { a = await ensena(m); o = await dice(); return a === o; }, ms, 200); return { ok, a, o }; };
const salta = async (regla, quien, url) => {
  red.lento = 2500; await p.evaluate(() => { window.__reten = true; }); const m = await pagina({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, quien); await m.goto(url, { timeout: 60000 });
  if (!(await espera(() => m.evaluate(() => window.__mandoMovil?.conectado && window.__mandoMovil.relevo), 25000, 50))) { M(`${regla} ${quien}: no ha llegado a ir por la reserva (la prueba no ha podido provocar el salto)`); return m; }
  await p.waitForTimeout(500); await Promise.all([p.evaluate(() => window.__suelta()), m.evaluate(() => window.__suelta())]);
  if (!(await espera(() => m.evaluate(() => window.__mandoMovil.conectado && !window.__mandoMovil.relevo), 2000, 50))) M(`${regla} ${quien}: la conexión directa no se ha abierto con los botones aún en camino (la prueba no ha provocado el salto)`);
  const r = await alDia(m, 5000), rap = await espera(() => m.evaluate(() => window.__mandoMovil.rapido), 2000); red.lento = 0;
  if (!r.ok) M(`${regla} ${quien}: al pasar a la conexión directa se queda sin lo suyo. El ordenador dice ${r.o.slice(0, 160)} y el móvil enseña ${r.a.slice(0, 160)}`); if (!rap) M(`${regla} ${quien}: sin su canal rápido (no le ha llegado el saludo del ordenador)`);
  if (r.ok && rap) console.log(`  ${regla} ${quien}: ${r.a.slice(0, 140)}`); return m;
};
try {
  await p.goto(BASE + '/?app=pilota&mqtt=&ntfy=', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
  await p.waitForSelector('.pm-pant [data-a=dos]', { timeout: 300000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.pm-pant [data-a=dos]').click()); await p.waitForSelector('.sd [data-sd=mando]', { timeout: 60000 }); await p.waitForTimeout(700);
  await p.evaluate(() => { document.querySelector('.sd [data-uno=movil]').click(); }); const abre = async () => { await p.evaluate(() => { if (!document.querySelector('.mnd-ov')) document.querySelector('.sd [data-sd=mando]').click(); }); await espera(() => p.evaluate(() => window.__mando?.estado === 'espera'), 20000); return p.evaluate(() => window.__mando.url); }, url = await abre();
  const A = await salta('J1', 'primer móvil', url), B = await salta('J2', 'segundo móvil', url);
  // J3: por la reserva, sin directa; se pierde todo justo al cambiar de pantalla
  await B.close(); await A.close(); await p.waitForTimeout(1500); await p.evaluate(() => { window.__reten = true; }); const C = await pagina({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, 'móvil por la reserva'); await C.goto(await abre(), { timeout: 60000 });
  if (!(await espera(() => C.evaluate(() => window.__mandoMovil?.conectado && window.__mandoMovil.relevo), 25000, 50)) || !(await alDia(C, 6000)).ok) M('J3 el móvil no llega a ir por la reserva con sus botones');
  else { const antes = await dice(); red.pierde = true; await p.evaluate(() => { document.querySelector('.mnd-ov [data-close]')?.click(); [...document.querySelectorAll('button')].filter(x => x.getClientRects().length).find(x => /^volver$/i.test(x.textContent.trim()) || /^volver$/i.test(x.getAttribute('aria-label') || ''))?.click(); }); let despues = antes; await espera(async () => (despues = await dice()) !== antes, 3000); await p.waitForTimeout(1500); red.pierde = false;
    if (despues === antes) M('J3 la pantalla no ha cambiado: la prueba no mide nada'); const r = await alDia(C, 5000); if (!r.ok) M(`J3 lo que se pierde por el camino no se repite: el ordenador dice ${r.o.slice(0, 160)} y el móvil enseña ${r.a.slice(0, 160)}`); else console.log('  J3 al día solo:', r.a.slice(0, 140)); }
} catch (e) { M('la prueba no ha podido seguir: ' + String(e.message || e).split('\n')[0].slice(0, 200)); }
await b.close(); console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(mal.length || errores.length ? 1 : 0);
