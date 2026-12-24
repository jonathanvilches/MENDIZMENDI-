// LA PORTADA DE HERRI PILOTA, CON LOS FOCOS EN VERDE (24 dic 2026; el autor, 23 dic: «cambiar la identidad global por un verde como predominante»).
// La portada tenía los focos y el humo de la izquierda en rosa y fucsia. Aquí se le cambia solo ese tono —del violeta al fucsia, 255° a 343°— por el
// verde del juego, con su misma luz; el colorado de las camisetas (350° a 10°), el azul, la piel, el pelo y el dorado no se tocan (entre el fucsia de
// los focos y el colorado hay un hueco limpio: menos del 1,5 % de la imagen). No se genera nada nuevo: es la misma imagen.
// Uso: node tools/portada-verde.mjs entrada salida [calidad]     (la salida, por su extensión: .webp, .png o .jpg); ANIL=1 para el icono (abajo)
import sharp from 'sharp';
const [, , IN, OUT, Q] = process.argv, ANIL = !!process.env.ANIL; if (!IN || !OUT) { console.log('uso: node tools/portada-verde.mjs entrada salida [calidad]'); process.exit(1); }
const paso = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rgb = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [(r + m) * 255, (g + m) * 255, (b + m) * 255]; };
const { data, info } = await sharp(IN).raw().toBuffer({ resolveWithObject: true }); const ch = info.channels; let n = 0;
for (let i = 0; i < data.length; i += ch) { const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; if (d < 0.02) continue;
  const l = (M + m) / 2, s = d / (1 - Math.abs(2 * l - 1) + 1e-6), h = (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  // (en lo muy oscuro y apagado —el fondo— también pasa el añil, desde 205°: si no, quedaban islas azul marino con el borde marcado en medio del humo
  // verde; con algo de luz o con color vivo —las camisetas azules y sus sombras, 205° a 245°— el corte sigue en 250°. En el ICONO (ANIL=1), además, pasa
  // el añil apagado aunque tenga algo de luz: entre los focos verdes y los azules quedaba una franja morada; en la portada grande no se usa, porque la
  // camiseta del pelotari de la derecha, a la sombra, es de ese mismo añil apagado. Y lo claro —los pantalones y las muñequeras, blancos con un velo rosa— casi
  // pierde el tinte: blanco, no verde claro)
  const bajo = 250 - 45 * (ANIL ? (1 - paso(0.38, 0.55, l)) * (1 - paso(0.42, 0.6, s)) : (1 - paso(0.10, 0.22, l)) * (1 - paso(0.4, 0.65, s))), w = paso(bajo, bajo + 18, h) * (1 - paso(338, 349, h)); if (w <= 0) continue;
  const v = rgb(Math.max(120, 150 + (h - 315) * 0.35), Math.min(1, s * 0.86 * (1 - 0.65 * paso(0.6, 0.85, l))), l); data[i] = Math.round(data[i] + (v[0] - data[i]) * w); data[i + 1] = Math.round(data[i + 1] + (v[1] - data[i + 1]) * w); data[i + 2] = Math.round(data[i + 2] + (v[2] - data[i + 2]) * w); n++; }
let o = sharp(data, { raw: { width: info.width, height: info.height, channels: ch } }); const q = +Q || 0;
o = /\.webp$/i.test(OUT) ? o.webp({ quality: q || 86, effort: 5 }) : /\.jpe?g$/i.test(OUT) ? o.jpeg({ quality: q || 88, mozjpeg: true }) : o.png({ compressionLevel: 9 });
await o.toFile(OUT); console.log(`${OUT}: ${info.width}x${info.height}, ${(n / (data.length / ch) * 100).toFixed(1)} % de la imagen cambiado`);
