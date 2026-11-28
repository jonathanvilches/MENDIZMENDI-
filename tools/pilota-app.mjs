// Herri Pilota, el juego de pelota como app aparte (el autor, 28 nov 2026: «que también se pudiera descargar como una
// aplicación aparte en el móvil para poder jugar solo a pelota… que se llame Herri Pilota»). Es la misma web, abierta en
// docs/pilota.html (vite.config.js la saca de index.html con su nombre, su icono y su portada, y src/main.js arranca
// directo en la pelota). Esta herramienta hace lo suyo, en public/:
//  · pilota/icon-180.png (iPhone y iPad), icon-192.png, icon-512.png e icon-maskable-512.png (Android, con la figura dentro
//    de la zona que ningún recorte toca): la portada del Manomanista, recortada alrededor del pelotari
//  · pilota/icono-portada.webp (320 px) y pilota/titulo.webp («Herri Pilota · Pelota a mano» con la letra del juego, como
//    el título de la portada de index.html): la portada con la que arranca la página
//  · manifest-pilota.webmanifest: la app, con su nombre, sus iconos y su dirección (pilota.html)
// Uso: node tools/pilota-app.mjs
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('public/pilota', { recursive: true });
const b64 = (f) => readFileSync(f).toString('base64');
// (el título, con Saira Condensed, la letra de los títulos del juego de pelota: src/ui/sport.css)
const DISP = b64('node_modules/@fontsource/saira-condensed/files/saira-condensed-latin-800-normal.woff2');
const COND = b64('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' });

// el icono: la portada del Manomanista (assets/pelota/fondos/hd/mano.webp, 2048 px: Iñigo de brazos cruzados delante del
// frontis verde del Ogueta, con sus rayas amarillas), recortada en cuadrado alrededor de él; el autor, 28 nov 2026: «la de la
// portada de Manomanista, esa puede estar guay». lado: lo que se recorta (fracción de la imagen); el de Android, más
// abierto, para que Iñigo quede dentro del círculo que ningún recorte toca
const MANO = 'src/assets/pelota/fondos/hd/mano.webp', CX = 0.486, CY = 0.655;
const recorte = (lado, cy = CY) => { const n = 2048, l = Math.round(n * lado), x = Math.round(n * CX - l / 2), y = Math.round(Math.min(n - l, n * cy - l / 2)); return sharp(MANO).extract({ left: x, top: y, width: l, height: l }).png().toBuffer(); };
// (Iñigo, de la cabeza a los pies, ocupa más de la mitad del alto: en la pantalla del móvil el icono mide unos 60 px)
const normal = await recorte(0.38, 0.69), android = await recorte(0.56, 0.68);
for (const [n, f] of [[180, 'icon-180.png'], [192, 'icon-192.png'], [512, 'icon-512.png']]) writeFileSync(`public/pilota/${f}`, await sharp(normal).resize(n, n, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer());
writeFileSync('public/pilota/icon-maskable-512.png', await sharp(android).resize(512, 512, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer());
// (el de la portada, con las esquinas redondeadas como el de Herrizherri)
const redondo = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><rect width="320" height="320" rx="72" ry="72" fill="#fff"/></svg>');
writeFileSync('public/pilota/icono-portada.webp', await sharp(normal).resize(320, 320).ensureAlpha().composite([{ input: redondo, blend: 'dest-in' }]).webp({ quality: 88, alphaQuality: 90 }).toBuffer());

// el título de la portada: HERRI PILOTA en blanco con su sombra verde y un brillo dorado, y debajo «Pelota a mano» en dorado
{
  const ctx = await b.newContext({ viewport: { width: 520, height: 200 }, deviceScaleFactor: 3 }), p = await ctx.newPage();
  await p.setContent(`<!doctype html><meta charset="utf-8"><style>@font-face{font-family:MZD;src:url(data:font/woff2;base64,${DISP}) format('woff2')}@font-face{font-family:MZC;src:url(data:font/woff2;base64,${COND}) format('woff2')}
    html,body{margin:0;background:transparent}#t{width:520px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 0 14px;text-transform:uppercase;text-align:center;line-height:.9}
    b{font:400 88px/.9 MZD;letter-spacing:.01em;background:linear-gradient(180deg,#fff 35%,#e9f5ee 70%,#bfe6d0);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 5px 0 #0f4a32) drop-shadow(0 0 18px rgba(255,209,102,.55))}
    span{font:800 22px/1 MZC;color:#ffd36a;letter-spacing:.24em;text-shadow:0 2px 8px rgba(10,2,30,.85)}</style>
    <div id="t"><b>Herri Pilota</b><span>Pelota a mano</span></div>`);
  await p.evaluate(() => document.fonts.ready);
  const png = await p.locator('#t').screenshot({ omitBackground: true });
  writeFileSync('public/pilota/titulo.webp', await sharp(png).resize(1040).webp({ quality: 88, alphaQuality: 90 }).toBuffer());
  await ctx.close();
}
await b.close();

writeFileSync('public/manifest-pilota.webmanifest', JSON.stringify({
  id: './pilota.html', name: 'Herri Pilota', short_name: 'Herri Pilota',
  description: 'Pelota a mano: campeonatos, las ferias de verdad y los frontones míticos de Navarra, Euskadi, La Rioja y Madrid.',
  lang: 'es', dir: 'ltr', start_url: './pilota.html', scope: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'],
  orientation: 'landscape', background_color: '#0e2a1d', theme_color: '#123524', categories: ['games', 'sports'],
  icons: [
    { src: 'pilota/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'pilota/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'pilota/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2) + '\n');
console.log('Herri Pilota: iconos, portada y manifiesto en public/');
