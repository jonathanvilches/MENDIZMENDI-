// EL PARTIDO ONLINE, SIN NAVEGADOR (28 dic 2026): el mismo partido en los dos dispositivos, con una red mala de mentira entre los dos —retraso que cambia, paquetes que se
// pierden y que llegan desordenados—. Comprueba que el espejo del invitado (src/online/espejo.js) enseña lo mismo que el partido de verdad, con los lados cambiados:
//  · O1 los mismos sucesos, en el mismo orden y ninguno repetido ni perdido;
//  · O2 la pelota y los dos pelotaris, en su sitio a cada momento (contra lo que había en el de verdad a esa misma hora);
//  · O3 el mismo tanteo y el mismo final, dicho al revés: si uno gana, el otro pierde;
//  · O4 no se para ni va a saltos: la hora del espejo avanza siempre, a su paso;
//  · O5 lo que gasta de red.          Uso: node tools/online-espejo.mjs
import { PelotaGame } from '../src/pelota/game.js';
import { foto, Emisor, Receptor, pon, cambia } from '../src/online/espejo.js';
const mal = [], M = (t) => { if (!mal.includes(t)) mal.push(t); };
const REDES = [['wifi de casa', { d: 0.012, v: 0.01, p: 0 }], ['de casa a casa', { d: 0.03, v: 0.025, p: 0.01 }], ['datos del móvil', { d: 0.06, v: 0.05, p: 0.03 }], ['mala', { d: 0.1, v: 0.09, p: 0.1 }], ['mala, a la carrera', { d: 0.1, v: 0.09, p: 0.1, s: 9 }]];   // (s: el partido que se juega; en el 9, seis paquetes perdidos seguidos con un pelotari corriendo)
// (todas las redes a la vez, cada una en su proceso: en serie tardaba un minuto y medio)
if (process.argv[2] == null) { const { spawn } = await import('node:child_process'); const R = await Promise.all(REDES.map((_, i) => new Promise(ok => { let o = ''; const h = spawn(process.execPath, ['--no-warnings', process.argv[1], String(i)]); h.stdout.on('data', d => { o += d; }); h.stderr.on('data', d => { o += d; }); h.on('close', c => ok([c, o])); })));
  for (const [, o] of R) console.log(o.trim()); const f = R.filter(([c]) => c).length; console.log(f ? `online-espejo: mal en ${f}` : 'online-espejo: todo correcto'); process.exit(f ? 1 : 0); }
for (const [nombre, red] of [REDES[+process.argv[2]]]) {
  let s = 11; const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const g = new PelotaGame({ mode: 'match', target: 3, level: 'normal', dos: true, seed: red.s || 5 }), e2 = new PelotaGame({ mode: 'match', target: 3, level: 'normal', dos: true, seed: red.s || 5 }), E = new Emisor(), R = new Receptor();
  g.start(); const via = [], vuelta = [], hist = [], dichos = [], vistos = []; let t = 0, bytes = 0, paq = 0, grande = 0, errB = 0, errP = 0, medidas = 0, tAnt = null, peor = 0, parado = 0, fin = null, tg = 0, lejos = [], saltos = [], tf = 0, lento = 0, quieto = 0;
  // (dos que juegan: van a por la pelota, pegan al llegar y apuntan a cualquier lado)
  const da = (id, o) => { const p = g.players[id], b = g.ball.p, R2 = g.rally; const mio = R2?.turn === id, c = mio ? g.interceptFor(id, 6, 0.1) : null, x = c ? c.x - 0.3 : id === 'you' ? 1 : -1, z = c ? c.z + 0.2 : 19;
    const dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz) || 1, k = Math.min(1, l / 0.8); return { mx: dx / l * k, mz: dz / l * k, hit: (g.phase === 'serveWait' && g.phaseT > 1.5) || (mio && g.hittable?.(id) && az() < 0.2), power: 0.35 + az() * 0.6, aimX: az() * 1.6 - 0.8, aimY: az() * 1.4 - 0.6, mando: o ? 0.12 : 0 }; };
  for (let i = 0; i < 60 * 400; i++) {
    const dt = 1 / 60 * (0.7 + az() * 0.6); t += dt;
    // (como en el partido de verdad: tras un golpe, a veces, un instante quieto o tres décimas a cámara lenta)
    if (quieto > 0) quieto -= dt; else if (lento > 0) lento -= dt; const ev = g.update(quieto > 0 ? 0 : lento > 0 ? dt * 0.3 : dt, da('you', 0), da('rival', 1)); for (const x of ev) { if (x.type === 'hit') { const q = az(); if (q < 0.15) quieto = 0.09; else if (q < 0.25) lento = 0.3; } E.suceso(x, g.clock); dichos.push(cambia(JSON.parse(JSON.stringify(x)))); }
    hist.push({ c: g.clock, b: { ...g.ball.p }, y: { x: g.players.you.x, z: g.players.you.z }, r: { x: g.players.rival.x, z: g.players.rival.z }, ph: g.phase }); { const a = hist.at(-2), b = hist.at(-1); if (a && (a.ph !== b.ph || Math.hypot(a.b.x - b.b.x, a.b.y - b.b.y, a.b.z - b.b.z) > 1.5 || Math.hypot(a.y.x - b.y.x, a.y.z - b.y.z) > 0.6 || Math.hypot(a.r.x - b.r.x, a.r.z - b.r.z) > 0.6)) saltos.push(b.c); } if (hist.length > 400) hist.shift();
    for (const a of vuelta.splice(0).filter(a => (a.t <= t ? (E.tiene(a.n, a.s), false) : true))) vuelta.push(a);
    tf += dt; if (tf >= 0.031) { tf = 0; const p = JSON.stringify({ ...E.paquete(foto(g)), h: 5e6 + t * 1000 }); bytes += p.length; paq++; grande = Math.max(grande, p.length); if (az() >= red.p) via.push({ t: t + red.d + az() * red.v, p }); }
    for (const a of via.splice(0).filter(a => (a.t <= t ? (R.llega(JSON.parse(a.p), t), false) : true))) via.push(a);
    if (i % 2 === 0 && az() >= red.p) vuelta.push({ t: t + red.d + az() * red.v, n: R.n, s: R.ns });
    // (el dispositivo del invitado, a su ritmo: 45 imágenes por segundo, a trompicones)
    tg += dt; if (tg < 1 / 45 * (0.6 + az() * 0.8)) continue; const dg = tg; tg = 0;
    const r = R.paso(dg); if (!r) continue; pon(e2, r.f); for (const x of r.sucesos) { vistos.push(x); if (x.type === 'end') fin = x; }
    if (tAnt != null) { const av = R.th - tAnt; if (av < -1e-9) M(`O4 ${nombre}: la hora del espejo va hacia atrás`); if (g.phase !== 'end' && i > 200) { peor = Math.max(peor, Math.abs(av - dg)); if (av < dg * 0.25) parado++; } } tAnt = R.th;
    // (lo que había en el de verdad a esa hora; no en la media décima de alrededor de una recolocación —el saque, la pelota a la mano—, ni entre las dos fotos que la tienen en medio: no se sabe cuándo
    // fue. Con dos paquetes perdidos seguidos se llevan casi una décima; más de dos décimas y media, ya se vería, y cuenta)
    const c0 = R.cola[0]?.f.clock, c1 = R.cola[1]?.f.clock ?? c0, recolocada = saltos.slice(-6).some(c => Math.abs(c - R.t) < 0.05 || (c1 - c0 < 0.25 && c >= c0 - 0.02 && c <= c1 + 0.02));
    let k = hist.findIndex(h => h.c >= R.t); if (k > 0) { const a = hist[k - 1], b = hist[k], q = (R.t - a.c) / Math.max(1e-6, b.c - a.c), en = (p, r2) => ({ x: p.x + (r2.x - p.x) * q, y: (p.y || 0) + ((r2.y || 0) - (p.y || 0)) * q, z: p.z + (r2.z - p.z) * q }), D = (p, r2) => Math.hypot(p.x - r2.x, (p.y || 0) - (r2.y || 0), p.z - r2.z);
      if (Math.hypot(a.b.x - b.b.x, a.b.y - b.b.y, a.b.z - b.b.z) < 1.5 && a.ph === b.ph && i > 200 && !recolocada) { medidas++; const eb = D(en(a.b, b.b), e2.ball.p), ep = Math.max(D(en(a.y, b.y), { x: e2.players.rival.x, z: e2.players.rival.z }), D(en(a.r, b.r), { x: e2.players.you.x, z: e2.players.you.z })); errB = Math.max(errB, eb); errP = Math.max(errP, ep); if (eb > 0.35) lejos.push([+R.t.toFixed(2), +eb.toFixed(2)]); } }
    if (fin) break;
  }
  const red4 = (L) => L.map(x => x.type).join(' ');
  if (red4(dichos) !== red4(vistos)) { const i = dichos.findIndex((x, k) => x.type !== vistos[k]?.type); console.log('  distinto desde', i, dichos.slice(i - 1, i + 4).map(x => x.type), vistos.slice(i - 1, i + 4).map(x => x.type)); } if (red4(dichos) !== red4(vistos)) M(`O1 ${nombre}: los sucesos no son los mismos (${dichos.length} y ${vistos.length})`);
  if (!fin) M(`O3 ${nombre}: el invitado no ve el final`); else { if (e2.score.you !== g.score.rival || e2.score.rival !== g.score.you) M(`O3 ${nombre}: el tanteo no es el mismo: ${JSON.stringify(g.score)} y ${JSON.stringify(e2.score)}`); }
  if (errB > 0.6) M(`O2 ${nombre}: la pelota, a ${errB.toFixed(2)} m de donde está`); if (errP > 0.3) M(`O2 ${nombre}: un pelotari, a ${errP.toFixed(2)} m de donde está`);
  if (parado > medidas * (red.p > 0.05 ? 0.03 : 0.005)) M(`O4 ${nombre}: el espejo se para ${parado} veces de ${medidas}`);
  const kbs = bytes / t / 1024; if (kbs > 60) M(`O5 ${nombre}: ${kbs.toFixed(0)} KB por segundo`);
  console.log(`${nombre}: ${g.score.you}-${g.score.rival} en ${t.toFixed(0)} s · ${dichos.length} sucesos · pelota ${(errB * 100).toFixed(1)} cm, pelotaris ${(errP * 100).toFixed(1)} cm (${medidas} medidas) · se para ${parado} · retraso ${(R.retraso * 1000).toFixed(0)} ms · ${kbs.toFixed(1)} KB/s, ${(bytes / paq).toFixed(0)} por paquete (el mayor ${grande})`, lejos.slice(0, 5));
}
console.log('mal', JSON.stringify(mal)); process.exit(mal.length ? 1 : 0);
