// LA IMAGEN DE LAS ZAPATILLAS PARA «TU PELOTARI» (27 dic 2026, «Crea tu pelotari»). La figura de cada pelotari acaba en las piernas, así que la pantalla
// (src/web/pilotaPelotari.js) enseña las zapatillas aparte, del color elegido. Esta herramienta las saca del propio modelo del partido: entra en un partido
// del juego sin compilar (puerto 5195), esconde todo menos a tu pelotari, lo fotografía por las piernas sobre transparente y, en una segunda pasada con las
// zapatillas en magenta, saca la máscara —solo la zapatilla, tal como la separa el juego (actors/glbChar.js, zapaDato)—. Deja dos imágenes:
//   zapatillas.webp          las piernas y las zapatillas, como vienen (blancas)
//   zapatillas-mascara.webp  blanco, con la transparencia de la máscara: la pantalla pone encima el color, que multiplica
// Uso: node tools/pelotari-zapatillas-foto.mjs            (las deja en tools/_tmp-ver/zapafoto, con prueba.png para verlas)
//      GUARDA=1 node tools/pelotari-zapatillas-foto.mjs   (además, en src/assets/pelotaris-nuevos/)
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const BASE = process.env.URL || 'http://127.0.0.1:5195', OUT = process.env.OUT || 'tools/_tmp-ver/p230', TAG = process.env.TAG || ''; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [nom, vw, vh] of [['ordenador', 1280, 720]]) {
  const p = await b.newPage({ viewport: { width: vw, height: vh } }); p.on('pageerror', e => console.log('ERROR', e.message.slice(0, 200)));
  await p.addInitScript(({ fl }) => { for (const k of fl) window[k] = 1; let a = 7; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-comentarios', 'no'); localStorage.setItem('herrizherri-pelota-repe', '0');
    localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } })); }, { fl: (process.env.FLAGS || '').split(',').filter(Boolean) });
  await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
  await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
  await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 });
  // (solo el pelotari, sobre transparente: la escena entera se esconde menos el camino hasta su figura; dos pasadas: como viene, y con las zapatillas magenta —la máscara—)
  const fotos = await p.evaluate(async () => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, T = Ma.T, c = Ma.o.you.rig.char, R = rt.renderer; rt.active = false; Ma.hud?.closePanel?.();
    const camino = new Set(); for (let o = c.root; o; o = o.parent) camino.add(o); const ocultos = [];
    G.scene.traverse(o => { if (o === G.scene || camino.has(o)) return; let dentro = false; for (let q = o; q; q = q.parent) if (q === c.root) { dentro = true; break; } if (!dentro && o.visible && camino.has(o.parent)) { let luz = false; o.traverse(q => { if (q.isLight) luz = true; }); if (o.isLight || luz) { o.traverse(q => { if (q.isMesh || q.isPoints || q.isLine || q.isSprite) { if (q.visible) { q.visible = false; ocultos.push(q); } } }); return; } o.visible = false; ocultos.push(o); } });
    const fondo = G.scene.background, niebla = G.scene.fog; G.scene.background = null; G.scene.fog = null; R.setClearColor(0x000000, 0);
    const pos = c.root.getWorldPosition(new T.Vector3()), cam = Ma.cam; cam.position.set(pos.x + 0.28, pos.y + 0.42, pos.z - 1.25); cam.lookAt(pos.x, pos.y + 0.13, pos.z); cam.fov = 24; cam.updateProjectionMatrix();
    const U = []; c.root.traverse(o => { for (const m of [].concat(o.material || [])) if (m?.userData?.camisetaU?.uMzZapa) U.push(m.userData.camisetaU); });
    const pasa = (za) => { for (const u of U) u.uMzZapa.value.set(...za); G.scene.updateMatrixWorld(true); R.render(G.scene, cam); return R.domElement.toDataURL('image/png'); };
    const a = pasa([1, 1, 1, 0]), b = pasa([1, 0, 1, 1]); for (const o of ocultos) o.visible = true; G.scene.background = fondo; G.scene.fog = niebla; return { a, b, n: U.length, ocultos: ocultos.length }; });
  fs.mkdirSync('tools/_tmp-ver/zapafoto', { recursive: true }); fs.writeFileSync('tools/_tmp-ver/zapafoto/a.png', Buffer.from(fotos.a.split(',')[1], 'base64')); fs.writeFileSync('tools/_tmp-ver/zapafoto/b.png', Buffer.from(fotos.b.split(',')[1], 'base64'));
  console.log(JSON.stringify({ n: fotos.n, ocultos: fotos.ocultos })); await p.close(); }
await b.close();
// (el montaje: la máscara, de lo magenta de la segunda pasada; las dos, recortadas a las zapatillas con un margen y a 440 px de ancho)
const sharp = (await import('sharp')).default, D = 'tools/_tmp-ver/zapafoto';
const { data, info } = await sharp(`${D}/b.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), W = info.width, H = info.height, m = Buffer.alloc(W * H * 4); let x0 = W, x1 = 0, y1 = 0, n = 0;
for (let q = 0; q < W * H; q++) { const r = data[q * 4], g = data[q * 4 + 1], bl = data[q * 4 + 2], al = data[q * 4 + 3], on = al > 128 && r - g > 40 && bl - g > 40; m[q * 4] = m[q * 4 + 1] = m[q * 4 + 2] = 255; m[q * 4 + 3] = on ? 255 : 0;
  if (on) { n++; const x = q % W, y = (q - x) / W; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }
if (n < 5000) { console.log('no se ven las zapatillas en la foto:', n, 'píxeles'); process.exit(1); }
const caja = { left: Math.max(0, x0 - 40), top: 0, width: Math.min(W - Math.max(0, x0 - 40), x1 - x0 + 80), height: Math.min(H, y1 + 30) };
await sharp(`${D}/a.png`).extract(caja).resize(440).webp({ quality: 88, alphaQuality: 95 }).toFile(`${D}/zapatillas.webp`);
await sharp(m, { raw: { width: W, height: H, channels: 4 } }).extract(caja).resize(440).webp({ quality: 80, alphaQuality: 95 }).toFile(`${D}/zapatillas-mascara.webp`);
const im = await sharp(`${D}/zapatillas.webp`).metadata(), mk = await sharp(`${D}/zapatillas-mascara.webp`).png().toBuffer();
const col = await sharp({ create: { width: im.width, height: im.height, channels: 4, background: '#f2c21b' } }).composite([{ input: mk, blend: 'dest-in' }]).png().toBuffer(), junta = await sharp(`${D}/zapatillas.webp`).composite([{ input: col, blend: 'multiply' }]).png().toBuffer();
await sharp({ create: { width: im.width * 2 + 20, height: im.height, channels: 4, background: '#241046' } }).composite([{ input: await sharp(`${D}/zapatillas.webp`).png().toBuffer(), left: 0, top: 0 }, { input: junta, left: im.width + 20, top: 0 }]).png().toFile(`${D}/prueba.png`);
console.log('zapatillas', im.width, '×', im.height, '·', n, 'píxeles de zapatilla');
if (process.env.GUARDA) { for (const f of ['zapatillas.webp', 'zapatillas-mascara.webp']) fs.copyFileSync(`${D}/${f}`, `src/assets/pelotaris-nuevos/${f}`); console.log('guardadas en src/assets/pelotaris-nuevos'); }
