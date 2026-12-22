// El icono de Herri Pilota, el que queda en el Dock, el escritorio o la pantalla de inicio (el autor, 2 dic 2026: «ponle su
// nombre, el nombre de la aplicación y una imagen… para que se quede en el dock, el icono»; y luego: «El rótulo no hace
// falta. Que sea un frontón en vez de un mundo y un pelotari en vez de un explorador y ya está»). Como el de Herrizherri
// (el explorador corriendo sobre su mundito, y con el fondo de un verde suave en vez de azul: «que sea verde», «no que el protagonismo se lo lleve el verde»), pero con el pelotari nuevo pegando de derecha sobre un frontón de plaza de
// pueblo en miniatura (frontis verde con su remate curvo, pared izquierda, chapa, red y público; «que se vea un frontón»):
// investigacion/herri-pilota/icono-hp.png, dibujado con Higgsfield a partir del icono de Herrizherri, la figura del pelotari
// nuevo y la foto del frontón de Valles. Antes era la portada del Manomanista recortada: en el Dock, un pelotari de pocos píxeles.
//  · pilota/icon-192.png e icon-512.png: con las esquinas redondeadas y su margen, como los iconos del Mac y de Windows
//  · pilota/icon-180.png: cuadrado entero (el iPhone, el iPad y Safari le ponen ellos las esquinas)
//  · pilota/icon-maskable-512.png: algo más pequeño sobre el azul del cielo, dentro del círculo que ningún recorte de
//    Android toca
//  · pilota/icono-portada.webp: el de la portada de Herri Pilota, con las esquinas redondeadas
// Uso: node tools/pilota-icono.mjs   (tools/pilota-app.mjs hace el resto de la app: título y manifiesto)
import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('public/pilota', { recursive: true });
// (6 dic 2026, noche; el autor: «cambia el icono también de la app con la foto de todos»: el recorte cuadrado de la portada de
// las leyendas, src/assets/pelota/fondos/hp/leyendas.webp; el de antes, el pelotari sobre el frontón, sigue en icono-hp.png)
const FUENTE = 'investigacion/herri-pilota/icono-hp-leyendas.png', CIELO = { r: 42, g: 13, b: 61, alpha: 1 };   // (el morado del fondo de la portada)
const entero = await sharp(FUENTE).resize(1024, 1024, { kernel: 'lanczos3' }).png().toBuffer();
// (con esquinas: el cuadrado redondeado de los iconos del Mac, 824 de 1024 con radio 185, y una sombra suave debajo)
const L = 824, M = (1024 - L) / 2, rr = (n, r) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><rect width="${n}" height="${n}" rx="${r}" ry="${r}" fill="#fff"/></svg>`);
const tarjeta = await sharp(entero).resize(L, L, { kernel: 'lanczos3' }).ensureAlpha().composite([{ input: rr(L, 185), blend: 'dest-in' }]).png().toBuffer();
const sombra = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><defs><filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18"/></filter></defs><rect x="${M}" y="${M + 14}" width="${L}" height="${L}" rx="185" fill="rgba(0,0,0,.38)" filter="url(#f)"/></svg>`)).png().toBuffer();
const redondo = await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: sombra }, { input: tarjeta, left: M, top: M }]).png().toBuffer();
// (Android: el dibujo al 80 % sobre su cielo, para que la cabeza y la pelota queden dentro del círculo seguro)
const A = 820, android = await sharp({ create: { width: 1024, height: 1024, channels: 4, background: CIELO } }).composite([{ input: await sharp(entero).resize(A, A).png().toBuffer(), left: (1024 - A) / 2, top: (1024 - A) / 2 }]).png().toBuffer();
const sale = (buf, n, f) => sharp(buf).resize(n, n, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(`public/pilota/${f}`);
await sale(redondo, 192, 'icon-192.png'); await sale(redondo, 512, 'icon-512.png');
await sale(entero, 180, 'icon-180.png'); await sale(android, 512, 'icon-maskable-512.png');
writeFileSync('public/pilota/icono-portada.webp', await sharp(entero).resize(320, 320).ensureAlpha().composite([{ input: rr(320, 72), blend: 'dest-in' }]).webp({ quality: 88, alphaQuality: 90 }).toBuffer());
console.log('Herri Pilota: iconos nuevos en public/pilota');
