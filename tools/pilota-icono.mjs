// Los tamaños del icono de Herri Pilota, el que queda en el móvil, el Dock o el escritorio. El dibujo, los cinco pelotaris de la portada en cuadrado (el autor,
// 22 dic 2026: «quiero cambiar el icono de app por la portada que tenemos ahora en el juego», «que ocupe bien todo», «no lo apañes»), lo hacen
// tools/pilota-icono-recorta.py y tools/pilota-icono-monta.py en investigacion/herri-pilota/icono-portada-*.png. El de antes, el pelotari en el frontón, sigue
// en icono-hp.png.
//  · public/pilota/portada-192.png y portada-512.png: con las esquinas redondeadas y su margen, como los iconos del Mac y de Windows
//  · public/pilota/portada-180.png: cuadrado entero (el iPhone, el iPad y Safari le ponen ellos las esquinas)
//  · public/pilota/portada-maskable-512.png: Android, que lo recorta en círculo o en otras formas: el grupo, algo más pequeño
//  · public/pilota/icono-portada.webp: el de la pantalla de carga, con las esquinas redondeadas
// (Los nombres cambian cuando cambia el dibujo —antes, icon-192.png…—: con el mismo nombre, el móvil y el navegador se quedan con el icono viejo)
// Uso: node tools/pilota-icono.mjs
import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'node:fs';
const D = 'public/pilota', I = 'investigacion/herri-pilota/icono-portada', N = 1024; mkdirSync(D, { recursive: true });
const entero = await sharp(`${I}-1024.png`).toBuffer(), android = await sharp(`${I}-android-1024.png`).toBuffer();
// (con esquinas: el cuadrado redondeado de los iconos del Mac, 824 de 1024 con radio 185, y una sombra suave debajo)
const L = 824, M = (N - L) / 2, rr = (n, r) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><rect width="${n}" height="${n}" rx="${r}" ry="${r}" fill="#fff"/></svg>`);
const tarjeta = await sharp(entero).resize(L, L, { kernel: 'lanczos3' }).ensureAlpha().composite([{ input: rr(L, 185), blend: 'dest-in' }]).png().toBuffer();
const sombra = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}"><defs><filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18"/></filter></defs><rect x="${M}" y="${M + 14}" width="${L}" height="${L}" rx="185" fill="#000" fill-opacity=".34" filter="url(#f)"/></svg>`)).png().toBuffer();
const redondo = await sharp({ create: { width: N, height: N, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: sombra }, { input: tarjeta, left: M, top: M }]).png().toBuffer();
const sale = (buf, n, f) => sharp(buf).resize(n, n, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(`${D}/${f}`);
await sale(redondo, 192, 'portada-192.png'); await sale(redondo, 512, 'portada-512.png'); await sale(entero, 180, 'portada-180.png'); await sale(android, 512, 'portada-maskable-512.png');
writeFileSync(`${D}/icono-portada.webp`, await sharp(entero).resize(320, 320).ensureAlpha().composite([{ input: rr(320, 72), blend: 'dest-in' }]).webp({ quality: 88, alphaQuality: 90 }).toBuffer());
console.log('Icono de Herri Pilota en', D);
