// CÓMO SE GOLPEA, EN DIBUJOS (21 dic 2026, noche; el autor: «no me sale lo de los golpes que hemos hablado. No sé cómo se hace», «¿Cómo se consiguen
// los supergolpes?» y «Añade todas las mejoras posibles al juego»). Antes, los controles eran un párrafo de treinta líneas en «Más opciones». Ahora,
// una tarjeta por golpe: la cancha vista como en el partido, por dónde va la pelota y dónde bota, el botón que se toca —de su color— y hacia dónde se
// empuja el joystick; y una línea. Sale en tres sitios: la pestaña Controles de antes del partido, la ventana de pausa y los Ajustes de Herri Pilota.
// Los dibujos se calculan aquí —la cancha en metros y una perspectiva—, así que no pesan nada ni hay imágenes que cargar.

// --- la perspectiva: x, a lo ancho (−5 la pared izquierda, 5 el ancho); y, la altura; z, los metros desde el frontis
const P = (x, y, z) => { const d = 60 - z; return [80 + 300 * x / d, 14 + 300 * (9 - y) / d]; };
const n1 = (v) => Math.round(v * 10) / 10, pt = (q) => `${n1(q[0])} ${n1(q[1])}`, poli = (...q) => `M${q.map(a => pt(P(...a))).join('L')}`;
/** Un tramo del vuelo de la pelota, de a a b, con comba h (lo que sube en medio) */
const vuelo = (a, b, h = 0) => { const q = []; for (let i = 0; i <= 14; i++) { const t = i / 14; q.push(P(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 4 * h * t * (1 - t), a[2] + (b[2] - a[2]) * t)); } return `M${q.map(pt).join('L')}`; };
const CANCHA = `<path class="gg-pared" d="${poli([-5, 0, 0], [-5, 10, 0], [-5, 10, 30], [-5, 0, 30])}Z"/><path class="gg-suelo" d="${poli([-5, 0, 0], [5, 0, 0], [5, 0, 30], [-5, 0, 30])}Z"/><path class="gg-frontis" d="${poli([-5, 0, 0], [-5, 10, 0], [5, 10, 0], [5, 0, 0])}Z"/>
  <path class="gg-chapa" d="${poli([-5, 0.9, 0], [5, 0.9, 0])}"/><path class="gg-raya" d="${[10, 20].map(z => poli([-5, 0, z], [5, 0, z])).join('')}"/>`;
const suelo = (x, z, r, c) => { const [a, b] = P(x, 0, z), k = r * 300 / (60 - z); return `<ellipse class="${c}" cx="${n1(a)}" cy="${n1(b)}" rx="${n1(k)}" ry="${n1(k * 0.42)}"/>`; };
/** Tu pelotari, visto por detrás: la sombra, las piernas blancas, la camiseta azul y la cabeza */
const tuyo = (x, z) => { const a = P(x, 0, z), b = P(x, 0.95, z), c = P(x, 1.75, z), d = P(x, 2.15, z), k = 300 / (60 - z); return `${suelo(x, z, 0.6, 'gg-sombra')}<path class="gg-piernas" style="stroke-width:${n1(k * 0.5)}" d="M${pt(a)}L${pt(b)}"/><path class="gg-torso" style="stroke-width:${n1(k * 0.75)}" d="M${pt(b)}L${pt(c)}"/><circle class="gg-cabeza" cx="${n1(d[0])}" cy="${n1(d[1])}" r="${n1(k * 0.32)}"/>`; };
const bola = (q, r = 2.6) => `<circle class="gg-bola" cx="${n1(q[0])}" cy="${n1(q[1])}" r="${r}"/>`;
/** El golpe entero: ida (hasta el frontis, con la pared antes si la toca), vuelta y bote; y un poco de lo que sigue */
const golpe = ({ s, w, f, b, h = 0.6, hb = 1, sig }) => `${suelo(b[0], b[2], 0.9, 'gg-bote')}<path class="gg-ida" d="${w ? vuelo(s, w, 0.2) + vuelo(w, f, 0) : vuelo(s, f, h)}"/><path class="gg-vuelta" d="${vuelo(f, b, hb)}"/>${sig ? `<path class="gg-sigue" d="${vuelo(b, sig, 0.7)}"/>` : ''}${tuyo(s[0] - 0.7, s[2])}${bola(P(...b), 2.8)}`;
const DIBUJO = {
  golpe: golpe({ s: [1.6, 1.3, 20], f: [0.6, 5, 0], b: [-1.2, 0, 16], sig: [-1.9, 1.6, 22] }),
  apuntar: `${[[-4, 13], [-0.4, 20], [3.8, 13]].map(([x, z]) => `${suelo(x, z, 0.9, 'gg-bote')}<path class="gg-vuelta" d="${vuelo([x * 0.35 + 0.4, 4.6, 0], [x, 0, z], 1)}"/>${bola(P(x, 0, z), 2.4)}`).join('')}<path class="gg-ida" d="${vuelo([1.6, 1.3, 23], [0.4, 4.6, 0], 0.6)}"/>${tuyo(0.9, 23)}`,
  cortada: golpe({ s: [2, 0.8, 18], f: [-1.6, 1.3, 0], b: [-3.6, 0, 8], h: 0.1, hb: 0, sig: [-4.3, 0.5, 14] }),
  dejada: golpe({ s: [1.4, 1, 13], f: [-1, 1.7, 0], b: [-1.8, 0, 3.4], h: 0.5, hb: 0.15, sig: [-2.2, 0.4, 5.4] }),
  dos: golpe({ s: [2.4, 1.2, 20], w: [-5, 3, 6], f: [-2.2, 3, 0], b: [3.6, 0, 9], hb: 0.4, sig: [5.4, 1, 13] }),
  gancho: golpe({ s: [-2.2, 2.4, 16], f: [0.8, 1.7, 0], b: [4.7, 0, 9], h: 0.1, hb: 0.1, sig: [7.4, 0.8, 14] }),
  rebote: golpe({ s: [1.6, 1.3, 18], f: [0.6, 7, 0], b: [-0.6, 0, 27], hb: 2.4 }),
  super: `<path class="gg-luz" d="${vuelo([1.6, 1.3, 20], [-1, 4, 0], 0.3)}${vuelo([-1, 4, 0], [-3.4, 0, 14], 0.4)}"/>${golpe({ s: [1.6, 1.3, 20], f: [-1, 4, 0], b: [-3.4, 0, 14], h: 0.3, hb: 0.4 })}<path class="gg-star" transform="translate(${pt(P(-1, 4, 0))}) scale(.95)" d="M0-9 2.6-3 9-2.400 4.200 1.900 5.600 8.200 0 4.900-5.600 8.200-4.200 1.900-9-2.400-2.600-3Z"/>`,
  esprint: `${suelo(-2.4, 8, 0.9, 'gg-bote')}${bola(P(-2.4, 0.9, 7), 2.4)}<path class="gg-paso" d="M${pt(P(2.6, 0, 24))}L${pt(P(-1.4, 0, 10.5))}"/><path class="gg-flecha" d="M${pt(P(-2.3, 0, 12.6))}L${pt(P(-1.55, 0, 9.9))}L${pt(P(0.1, 0, 12))}"/>${tuyo(3, 25)}`,
  saque: golpe({ s: [-1.6, 1.3, 11], f: [-2, 5, 0], b: [-2.6, 0, 18], h: 0.4, hb: 1.6 }),
};
// --- las palabras: [el dibujo, el botón, hacia dónde el joystick (deg; 'x', a cualquier lado; null, sin joystick), el nombre, qué hace]
const LISTA = {
  es: [['golpe', 'hit', null, 'Golpe', 'Mantén y suelta: cuanto más, más fuerte'], ['apuntar', 'hit', 'x', 'Apuntar', 'Sin soltar, elige adónde va'],
    ['cortada', 'cut', null, 'Cortada', 'Rasa y rápida, cerca de la chapa'], ['dejada', 'drop', null, 'Dejada', 'Suave, junto al frontis: mejor de cerca'],
    ['saque', 'hit', 'x', 'Saque', 'Igual que un golpe: elige dónde bota'], ['dos', 'hit', -90, 'Dos paredes', 'Izquierda del todo'],
    ['gancho', 'hit', 90, 'Gancho', 'Con la pelota alta, antes del bote'], ['rebote', 'hit', 0, 'Al rebote', 'A tope y en el momento justo'],
    ['super', 'super', null, 'Súper golpe', 'Con la barra de tu nombre llena: hasta MÁX'], ['esprint', 'sprint', null, 'Esprint', 'Corres más, pero te cansa']],
  eu: [['golpe', 'hit', null, 'Kolpea', 'Eutsi eta askatu: luzeago, indartsuago'], ['apuntar', 'hit', 'x', 'Zuzendu', 'Askatu gabe, aukeratu nora doan'],
    ['cortada', 'cut', null, 'Cortada', 'Baxua eta azkarra, txapatik gertu'], ['dejada', 'drop', null, 'Utzia', 'Leuna, frontisaren ondoan: hobe gertutik'],
    ['saque', 'hit', 'x', 'Sakea', 'Kolpe bat bezala: aukeratu non botea'], ['dos', 'hit', -90, 'Bi pareta', 'Guztiz ezkerrera'],
    ['gancho', 'hit', 90, 'Ganchoa', 'Pilota altu dagoela, botea baino lehen'], ['rebote', 'hit', 0, 'Errebotera', 'Indar osoz eta une egokian'],
    ['super', 'super', null, 'Super kolpea', 'Zure izenaren barra beteta: MAX arte'], ['esprint', 'sprint', null, 'Esprinta', 'Azkarrago zoaz, baina nekatzen zaitu']],
};
// (CON LA CÁMARA —28 dic 2026, la auditoría—: lo mismo, pero con el gesto en vez del botón. Antes era un párrafo de diez líneas en la pantalla de antes de jugar —en el
// móvil dejaba «¡A jugar!» fuera de la pantalla— y la guía de «Cómo se golpea» enseñaba los botones, que con la cámara no se usan)
const CASA = {
  es: [['esprint', 'sprint', 'Correr', 'Trota en el sitio'], ['apuntar', 'hit', 'Apuntar', 'A la izquierda, a la pared; a la derecha, al ancho'], ['dos', 'hit', 'Dos paredes', 'Acaba muy a la izquierda'],
    ['rebote', 'hit', 'Largo', 'Golpea más despacio'], ['cortada', 'cut', 'Cortada', 'Golpea muy rápido'], ['dejada', 'drop', 'Dejada', 'La mano baja y el gesto corto']],
  eu: [['esprint', 'sprint', 'Korri', 'Egin trote tokian'], ['apuntar', 'hit', 'Zuzendu', 'Ezkerrera, paretara; eskuinera, zabalera'], ['dos', 'hit', 'Bi pareta', 'Amaitu oso ezkerrean'],
    ['rebote', 'hit', 'Luzea', 'Jo motelago'], ['cortada', 'cut', 'Cortada', 'Jo oso azkar'], ['dejada', 'drop', 'Utzia', 'Eskua behean eta ibilbide laburra']],
};
export const casaCorto = (eu) => (eu ? 'Zutik, bi metrora eta besoak agerian. Korri egiteko, egin trote tokian.' : 'De pie, a dos metros y con los brazos a la vista. Para correr, trota en el sitio.');
const TITULO = { es: 'Cómo se golpea', eu: 'Nola jo pilota' }, HECHO = { es: 'Entendido', eu: 'Ulertuta' };
export const guiaTitulo = (eu) => TITULO[eu ? 'eu' : 'es'], guiaHecho = (eu) => HECHO[eu ? 'eu' : 'es'];
// (el joystick: su aro y la palanca empujada hacia donde toca; con el teclado, las flechas)
const FLE = (g) => `<path transform="rotate(${g} 12 12)" d="M12 5.500v13M7.400 10 12 5.400 16.600 10"/>`;
const palanca = (d, touch) => { if (d == null) return ''; const a = (d === 'x' ? 0 : d) * Math.PI / 180;
  if (!touch) return `<kbd class="gg-k gg-kf">${d === 'x' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M3 12h18M9.500 5.500 12 3l2.500 2.500M9.500 18.500 12 21l2.500-2.500M5.500 9.500 3 12l2.500 2.500M18.500 9.500 21 12l-2.500 2.500"/></svg>' : `<svg viewBox="0 0 24 24" aria-hidden="true">${FLE(d)}</svg>`}</kbd>`;
  return `<svg class="gg-joy" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15"/>${d === 'x' ? '<path d="M17 4.500l3 3.400h-6zM17 29.500l3-3.400h-6zM4.500 17l3.400-3v6zM29.500 17l-3.400-3v6z"/><circle class="k" cx="17" cy="17" r="6"/>' : `<circle class="k" cx="${n1(17 + Math.sin(a) * 9)}" cy="${n1(17 - Math.cos(a) * 9)}" r="7"/>`}</svg>`; };
const TECLA = { hit: 'J', cut: 'L', drop: 'K', sprint: '⇧', super: 'J' }, BOTON = { hit: 0, cut: 2, drop: 1, sprint: 7, super: 0 };
/** El botón de un mando de consola, con el dibujo del suyo (mando/consola.js). b: su número, o «x», la palanca */
export const botonConsola = (b) => (b === 'x' ? palanca('x', true) : `<kbd data-bt="${b}"></kbd>`);
/** Las diez tarjetas. t: los textos del partido (rules.js: el nombre de cada botón). Cada una lleva su botón, su tecla y su botón del mando de consola, y se ve el de lo que se use (mando/control.js) */
export function guiaHtml(t, { eu = false, casa = false } = {}) {
  if (casa) return `<div class="gg gg-casa">${CASA[eu ? 'eu' : 'es'].map(([d, b, n, q]) => `<div class="gg-c gg-${b}"><svg class="gg-d" viewBox="27 3 106 101" aria-hidden="true">${CANCHA}${DIBUJO[d]}</svg><b>${n}</b><small>${q}</small></div>`).join('')}</div>`;
  const nom = { hit: t?.hit || 'GOLPE', cut: t?.cut || 'CORTADA', drop: t?.drop || 'DEJADA', sprint: t?.sprint || 'ESPRINT', super: `★ ${t?.superBtn || 'SÚPER'}` };
  return `<div class="gg">${LISTA[eu ? 'eu' : 'es'].map(([d, b, j, n, q]) => `<div class="gg-c gg-${b}"><svg class="gg-d" viewBox="27 3 106 101" aria-hidden="true">${CANCHA}${DIBUJO[d]}</svg>
    <span class="gg-m de-bot"><i class="gg-b">${nom[b]}</i>${palanca(j, true)}</span><span class="gg-m de-tec"><kbd class="gg-k">${TECLA[b]}</kbd>${palanca(j, false)}</span><span class="gg-m de-con"><kbd class="gg-k" data-bt="${BOTON[b]}"></kbd>${palanca(j, true)}</span><b>${n}</b><small>${q}</small></div>`).join('')}</div>`;
}
export const cssGuia = `
.gg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px 12px;text-align:center}.gg.gg-casa{grid-template-columns:repeat(3,minmax(0,1fr))}
.gg-c{--gc:#ff4f9d;display:flex;flex-direction:column;align-items:center;min-width:0}.gg-cut{--gc:#25dcc0}.gg-drop{--gc:#5a8cff}.gg-sprint{--gc:#ffc93c}.gg-super{--gc:#ffd23c}
.gg-d{display:block;width:100%;max-width:190px;height:auto}
.gg-c b{font:800 var(--fs-md,18px)/1.1 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.02em;color:#fff}
.gg-c small{font:500 var(--fs-xs,13px)/1.25 'MZ Texto',sans-serif;color:#cbbcf0;margin-top:3px;text-wrap:balance}
.gg-m{display:flex;align-items:center;justify-content:center;gap:6px;min-height:28px;margin:-2px 0 5px}
.gg-b{font:800 12px/1 var(--f-cond,'MZ Texto'),sans-serif;font-style:normal;letter-spacing:.05em;color:#fff;padding:6px 9px;border-radius:99px;background:color-mix(in srgb,var(--gc) 42%,#150829);box-shadow:inset 0 0 0 1.5px var(--gc);white-space:nowrap}
.gg-joy{width:28px;height:28px;fill:rgba(255,255,255,.75)}.gg-joy circle{fill:none;stroke:rgba(255,255,255,.6);stroke-width:1.6}.gg-joy .k{fill:#fff;stroke:none}
.gg-k{display:inline-grid;place-items:center;min-width:26px;height:26px;padding:0 6px;border-radius:6px;font:800 14px/1 var(--f-cond,'MZ Texto'),sans-serif;color:#fff;background:color-mix(in srgb,var(--gc) 42%,#150829);box-shadow:inset 0 0 0 1.5px var(--gc)}
.gg-kf{background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.55)}.gg-kf svg{width:16px;height:16px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.gg-d path{fill:none;stroke-linecap:round;stroke-linejoin:round}.gg-d .gg-suelo{fill:#3b2b63}.gg-d .gg-pared{fill:#2f2154}.gg-d .gg-frontis{fill:#54418a}
.gg-d .gg-chapa{stroke:#ff8f4a;stroke-width:1.4}.gg-d .gg-raya{stroke:rgba(255,255,255,.28);stroke-width:.8}
.gg-d .gg-ida{stroke:#fff;stroke-opacity:.6;stroke-width:1.6;stroke-dasharray:.1 3.600}.gg-d .gg-vuelta{stroke:var(--gc);stroke-width:2.8}.gg-d .gg-sigue{stroke:var(--gc);stroke-opacity:.5;stroke-width:1.8;stroke-dasharray:.1 3.600}
.gg-bote{fill:color-mix(in srgb,var(--gc) 22%,transparent);stroke:var(--gc);stroke-width:1.2}.gg-bola{fill:#f3e2c0;stroke:#3a2010;stroke-width:.7}.gg-sombra{fill:rgba(0,0,0,.35)}
.gg-d .gg-piernas{stroke:#fff;stroke-linecap:butt}.gg-d .gg-torso{stroke:#3f7bff}.gg-cabeza{fill:#8a5a3a}.gg-d .gg-luz{stroke:#ffd23c;stroke-opacity:.35;stroke-width:8}.gg-d .gg-star{fill:#ffd23c;stroke:#7a4a00;stroke-width:.6}
.gg-d .gg-paso{stroke:var(--gc);stroke-width:2.6;stroke-dasharray:6 5}.gg-d .gg-flecha{stroke:var(--gc);stroke-width:2.8}
@media (max-width:719px){.gg,.gg.gg-casa{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 14px}.gg-d{max-width:170px}}
@media (max-height:460px) and (min-width:640px){.gg{grid-template-columns:repeat(5,minmax(0,1fr));gap:6px 10px}.gg-d{max-width:76px}.gg-c b{font-size:16px}.gg-m{min-height:24px;margin:-1px 0 3px}.gg-b{padding:5px 8px}.gg-joy{width:22px;height:22px}.gg-c small{margin-top:1px;line-height:1.15}}
@media (min-width:1100px) and (min-height:600px){.gg{gap:18px 16px}.gg-c b{font-size:21px}.gg-c small{font-size:15px}.gg-b{font-size:13px}}
.con-guia .pel-card{width:min(1080px,100%);max-width:none}.con-guia .pz-cab{padding:0 0 8px;border:0;background:none}.pel-root .con-guia .pz-tit{font-size:clamp(22px,3.4vw,34px);margin:0}`;
