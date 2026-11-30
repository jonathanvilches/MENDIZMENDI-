// La revisión de obra de cada lugar (pelota/lugar.js, revisaLugar): casas que se pisan, casas metidas en la cancha y árboles
// plantados en una pared, en todos los frontones con su lugar (data/frontonLugar.js). El autor, 30 nov 2026: «los árboles
// traspasan las paredes… en la vida real serían imposibles. Aplica lógicas reales al juego, arquitectónicamente hablando
// también». Pasarla al tocar un lugar. Uso: URL=http://127.0.0.1:5173 node tools/auditoria-lugares.mjs (sale con 1 si algo no cabe)
import { chromium } from 'playwright-core';
const URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' }), p = await b.newPage();
p.on('pageerror', e => console.log('PAGINA', e.message.slice(0, 200)));
await p.goto(URL + '/?app=pilota', { timeout: 300000, waitUntil: 'domcontentloaded' });
const r = await p.evaluate(async () => { const L = await import('/src/pelota/lugar.js'), D = await import('/src/data/frontonLugar.js'), F = await import('/src/data/frontones.js'); const out = {};
  for (const [id, lista] of Object.entries(D.LUGAR)) { const f = F.DESTACADOS.find(x => x.foto === id || x.id === id) || {}, W = 10, EXT = 37.5;
    const obst = [{ x0: -5.3, x1: 5.3, z0: -0.8, z1: 0, alto: 12 }, ...(f.pared === false || f.tipo === 'plaza' ? [] : [{ x0: -5.6, x1: -5, z0: 0, z1: EXT, alto: 12 }])];
    out[id] = L.revisaLugar(lista, obst); }
  return out; });
let n = 0; for (const [id, mal] of Object.entries(r)) { if (mal.length) { n += mal.length; console.log(id + ':'); for (const m of mal) console.log('   ' + m); } }
console.log(n ? `${n} cosas que no podrían ser` : 'todo cabe: ninguna casa se mete en otra ni en la cancha, ningún árbol en una pared, ninguna farola ni banco dentro de obra y nada plantado encima de otra cosa', '·', Object.keys(r).length, 'lugares'); await b.close(); process.exit(n ? 1 : 0);
