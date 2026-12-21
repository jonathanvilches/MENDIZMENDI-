// Los iconos y la pantalla de arranque de la app de las tiendas (tiendas/LEEME.md). El icono: el pelotari inventado pegando de
// derecha en un frontón de pueblo (investigacion/herri-pilota/icono-hp.png, el del 2 dic 2026), y no el de la web, que es un
// recorte de la portada de las leyendas de verdad. Sale en tiendas/assets, de donde «npx capacitor-assets generate» hace
// todos los tamaños de Android y de iOS.
// Uso, desde la raíz del repositorio: node tiendas/recursos-graficos/hacer-iconos.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
const D = 'tiendas/assets', ICONO = 'investigacion/herri-pilota/icono-hp.png', VERDE = { r: 172, g: 226, b: 179, alpha: 1 }, MORADO = { r: 18, g: 6, b: 31, alpha: 1 };
mkdirSync(D, { recursive: true });
const icono = await sharp(ICONO).resize(1024, 1024).flatten({ background: VERDE }).png().toBuffer();
await sharp(icono).toFile(`${D}/icon-only.png`);   // (iOS y Android antiguo: cuadrado entero y sin transparencia, como pide Apple)
// (Android adaptable: el dibujo al 66 %, dentro de la zona que ningún recorte toca, sobre su mismo verde)
const fg = await sharp(icono).resize(676, 676).png().toBuffer();
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: fg, left: 174, top: 174 }]).png().toFile(`${D}/icon-foreground.png`);
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: VERDE } }).png().toFile(`${D}/icon-background.png`);
// (el arranque: el fondo morado del juego, el icono con las esquinas redondeadas y el título debajo)
const L = 620, R = 140, mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${L}"><rect width="${L}" height="${L}" rx="${R}" fill="#fff"/></svg>`);
const red = await sharp(icono).resize(L, L).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
const tit = await sharp('public/pilota/titulo.webp').resize({ width: 900 }).png().toBuffer(), tm = await sharp(tit).metadata();
const splash = await sharp({ create: { width: 2732, height: 2732, channels: 4, background: MORADO } })
  .composite([{ input: red, left: (2732 - L) / 2, top: 1366 - L / 2 - 160 }, { input: tit, left: Math.round((2732 - tm.width) / 2), top: 1366 + L / 2 - 100 }]).png().toBuffer();
await sharp(splash).toFile(`${D}/splash.png`); await sharp(splash).toFile(`${D}/splash-dark.png`);
// (y el de 1024 para la ficha de la App Store y el de 512 para la de Google Play)
mkdirSync('tiendas/fichas/graficos', { recursive: true });
await sharp(icono).toFile('tiendas/fichas/graficos/icono-app-store-1024.png');
await sharp(icono).resize(512, 512).toFile('tiendas/fichas/graficos/icono-google-play-512.png');
console.log('hecho');
