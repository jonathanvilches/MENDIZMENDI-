// Los iconos y la pantalla de arranque de la app de las tiendas (tiendas/LEEME.md). El icono, el mismo que en la web: los cinco pelotaris de la portada en
// cuadrado (el autor, 22 dic 2026: «quiero cambiar el icono de app por la portada que tenemos ahora en el juego»; tools/pilota-icono-recorta.py cuenta cómo
// se hace). Sale en tiendas/assets, de donde «npx capacitor-assets generate» hace todos los tamaños de Android y de iOS.
// Uso, desde la raíz del repositorio: node tiendas/recursos-graficos/hacer-iconos.mjs   (o, todo seguido, desde tiendas/: npm run iconos)
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
const D = 'tiendas/assets', I = 'investigacion/herri-pilota/icono-portada', ICONO = `${I}-1024.png`, MORADO = { r: 9, g: 31, b: 23, alpha: 1 };   // (el fondo del juego: desde el 24 dic 2026, el verde oscuro de Herri Pilota, #091f17; el nombre se queda)
mkdirSync(D, { recursive: true });
const icono = await sharp(ICONO).resize(1024, 1024).flatten({ background: MORADO }).png().toBuffer();
await sharp(icono).toFile(`${D}/icon-only.png`);   // (iOS y Android antiguo: cuadrado entero y sin transparencia, como pide Apple)
// (Android adaptable: del lienzo de 1024 solo se ven, como mucho, los 683 del centro, que cada móvil recorta en círculo, en gota o en cuadrado. Delante, el
// icono de Android, con el grupo algo más pequeño, a ese tamaño; detrás, su mismo fondo, para que al moverse no asome un borde)
const fg = await sharp(`${I}-android-1024.png`).resize(700, 700).png().toBuffer();
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: fg, left: 162, top: 162 }]).png().toFile(`${D}/icon-foreground.png`);
await sharp(`${I}-fondo-1024.png`).toFile(`${D}/icon-background.png`);
// (el arranque: el fondo del juego, el icono con las esquinas redondeadas y el título debajo)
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
