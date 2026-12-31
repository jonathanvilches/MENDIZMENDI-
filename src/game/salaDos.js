// LA SALA DEL UNO CONTRA UNO (27 dic 2026). El autor, 24 dic: «que puedan jugar uno contra otro con el mando móvil, o sea, que puedas conectar varios mandos
// móviles y poder jugar uno contra otro, un usuario contra otro usuario»; y «que podamos generar más de un perfil con diferentes mandos en el móvil para poder
// competir entre varios usuarios». Antes del partido: quién es cada uno y con qué juega.
//  · El primer jugador es el perfil que juega, de azul. Juega donde siempre —teclado, pantalla o su mando— o, si lo dice aquí, con su móvil.
//  · El segundo, de colorado, es otro de los perfiles del dispositivo —con su nombre, su cara y sus colores— o un invitado. Juega con SU MÓVIL: lee el mismo código
//    QR del mando (mando/mando.js, segundoMando); con un solo móvil conectado y el primero jugando en el dispositivo, ese móvil es el del segundo (rolDos).
// «Jugar» se enciende cuando el segundo tiene su mando. Devuelve { name, aspecto, munecas, zapas, unoAqui } o null si se sale.
// UN CARTEL, Y UN SOLO BOTÓN (el autor, 31 dic 2026, con la sala anterior delante —cuatro botones apilados entre las dos figuras y media pantalla vacía—: «Esta pantalla es un horror»,
// «hacer mucho mejor la composición para que el texto de los botones no se monte… muy visual, muy ordenado y que respire el diseño»). Los dos pelotaris grandes, cada uno con lo suyo al lado
// —quién es, su nombre, con qué juega y, si se puede cambiar, su botón—, el VS en medio, y abajo, como en las demás pantallas, lo que falta y el botón que toca: primero conectar y, con
// todo listo, jugar. Las medidas salen del hueco que hay (cqw y cqh): en lo ancho, el nombre al lado de la figura; en lo cuadrado y de pie, debajo.
import { ventanaEncima } from '../ui/encima.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera, ptPie } from '../ui/pantalla.js';
import { fondo } from '../pelota/cartel.js';
import { isEU } from '../i18n.js';
import { perfiles } from '../util/clave.js';
import { nombreTuyo } from '../ui/pelotariFig.js';
import { figuraDeId, caraTuya, caraDePerfil } from '../pelota/estiloPelotari.js';
import { abrirMando, segundoMando, rolDos, dosListo, mandosConectados } from '../mando/mando.js';
import { ponEstilo } from '../ui/estilo.js';

// (los dos iconos de la sala, con el trazo de los del partido —ui/iconosTrazo.js: 24×24, blanco, de 2,5 y con las puntas redondas—)
const ico = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = {
  movil: ico('<rect x="7" y="2.8" width="10" height="18.4" rx="2.4"/><path d="M11 17.6h2"/>'),
  dispositivo: ico('<rect x="3" y="4.6" width="18" height="11.6" rx="1.8"/><path d="M8.5 20h7M12 16.4V20"/>'),
};

const CSS = `
.sd-raiz > .lg-card{position:relative;z-index:1}
.sd-medio{container-type:size;overflow:visible}
/* (--sd-nf, la letra del nombre, que baja de --sd-n0 si alguno no cabe —data-f, en encajaNombres—; --sd-hueco, el aire entre una cosa y otra; --sd-bh, el alto del botón de cada uno) */
.sd-ring{--sd-n0:clamp(26px,min(19cqh,5.4cqw),92px);--sd-nf:var(--sd-n0);--sd-em:clamp(13px,min(4.4cqh,1.7cqw),20px);--sd-hueco:clamp(12px,2.6cqw,44px);--sd-bh:clamp(44px,9cqh,54px);width:100%;height:100%;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;column-gap:var(--sd-hueco)}
.sd-ring[data-f="1"]{--sd-nf:calc(var(--sd-n0) * .9)}.sd-ring[data-f="2"]{--sd-nf:calc(var(--sd-n0) * .8)}.sd-ring[data-f="3"]{--sd-nf:calc(var(--sd-n0) * .7)}.sd-ring[data-f="4"]{--sd-nf:calc(var(--sd-n0) * .6)}.sd-ring[data-f="5"]{--sd-nf:calc(var(--sd-n0) * .5)}.sd-ring[data-f="6"]{--sd-nf:calc(var(--sd-n0) * .4)}
.sd-j{display:flex;align-items:center;gap:var(--sd-hueco);height:100%;min-width:0;min-height:0}
.sd-j.dos{flex-direction:row-reverse}
/* (la figura, de la cabeza a la cadera, y se funde por abajo; sin el aire que trae su imagen a los lados, que se comía el sitio del nombre, y con los codos enteros: el que más abre los brazos mide 0,55 de su alto) */
.sd-fig{flex:none;height:100%;max-height:38cqw;aspect-ratio:.55;min-height:0;overflow:hidden;display:flex;align-items:flex-start;justify-content:center;-webkit-mask-image:linear-gradient(180deg,#000 66%,transparent 99%);mask-image:linear-gradient(180deg,#000 66%,transparent 99%)}
.sd-fig img{flex:none;display:block;height:116%;width:auto;max-width:none}
.sd-info{flex:1 1 0;min-width:0;display:grid;justify-items:start;align-content:center;row-gap:clamp(6px,2.4cqh,14px);grid-template-rows:auto auto auto var(--sd-bh)}
.sd-j.dos .sd-info{justify-items:end;text-align:right}
.sd-info em{font:700 var(--sd-em)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.12em;text-transform:uppercase;font-style:normal;white-space:nowrap}
.sd-j.uno .sd-info em{color:#c3d9ff}.sd-j.dos .sd-info em{color:#ffc9cd}
.sd-info b{max-width:100%;font:400 var(--sd-nf)/.95 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.01em;color:#fff;white-space:nowrap;text-shadow:0 2px 14px rgba(8,2,24,.45)}
.sd-est{white-space:nowrap;display:inline-flex;align-items:center;gap:8px;min-height:22px;font:700 clamp(15px,min(5.4cqh,2cqw),23px)/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.03em;color:#f1e9ff}
.sd-est svg{flex:none;width:1.25em;height:1.25em}
.sd-est.ok{color:#8ff0c0}.sd-est.falta{color:#ffd36a}
.sd-bt{align-self:end;min-height:var(--sd-bh);max-width:100%;padding:0 clamp(18px,2cqw,28px);border:0;border-radius:999px;cursor:pointer;color:#fff;background:rgba(255,255,255,.15);font:700 clamp(15px,min(5cqh,1.8cqw),20px)/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.03em;white-space:nowrap;transition:background .15s,transform .12s;-webkit-tap-highlight-color:transparent}
.sd-bt[hidden]{display:none}.sd-bt:hover{background:rgba(255,255,255,.24)}.sd-bt:active{transform:scale(.98)}.sd-bt:focus-visible{outline:3px solid #fff;outline-offset:3px}
.sd-centro{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,3cqh,18px)}
/* (el VS, del azul al rojo como el fondo) */
.sd-vs{pointer-events:none;padding:0 .04em;font:400 clamp(44px,min(34cqh,9cqw),190px)/.9 var(--f-display,'MZ Display'),sans-serif;color:transparent;background:linear-gradient(100deg,#8fbdff 8%,#fff 44%,#fff 56%,#ff9cab 92%);-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 4px 16px rgba(8,2,24,.5))}
/* (el pie: lo que falta y el botón que toca) */
.sd .pt-pie .c3-info .c3-que span{white-space:normal;text-wrap:balance;line-height:1.3;color:#e9dffb}
.sd .pt-acc .lg-btn[hidden]{display:none}
@media (prefers-reduced-motion:no-preference){
  .sd-j.uno .sd-fig{animation:sd-izq .5s cubic-bezier(.2,.8,.2,1) both}.sd-j.dos .sd-fig{animation:sd-der .5s cubic-bezier(.2,.8,.2,1) both}.sd-j.dos .sd-fig.cambia{animation-name:sd-der2}
  .sd-vs{animation:sd-vs .45s cubic-bezier(.2,.9,.3,1.3) .12s both}
  .sd-est.falta svg{animation:sd-late 1.4s ease-in-out infinite}
  @keyframes sd-izq{from{opacity:0;transform:translateX(-46px)}to{opacity:1;transform:none}}
  @keyframes sd-der{from{opacity:0;transform:translateX(46px)}to{opacity:1;transform:none}}
  @keyframes sd-der2{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}
  @keyframes sd-vs{from{opacity:0;transform:scale(1.7)}to{opacity:1;transform:none}}
  @keyframes sd-late{0%,100%{opacity:1}50%{opacity:.35}}
}
/* (en lo cuadrado y de pie —un iPad, un móvil de pie—, cada uno con lo suyo debajo de su figura, y el VS entre los dos) */
@container (max-aspect-ratio:19/10){
  .sd-ring{--sd-n0:clamp(28px,max(6cqw,min(10cqw,44px)),84px);--sd-em:clamp(13px,1.8cqw,20px);--sd-hueco:clamp(6px,2.6cqw,40px)}
  .sd-j,.sd-j.dos{flex-direction:column;justify-content:center;gap:clamp(8px,2cqh,20px)}
  .sd-fig{flex:1 1 0;width:100%;height:auto;aspect-ratio:auto;max-height:72cqw}.sd-info,.sd-j.dos .sd-info{flex:none;width:100%;justify-items:center;text-align:center;row-gap:clamp(6px,1.4cqh,12px)}
  .sd-est,.sd-bt{font-size:clamp(15px,2.2cqw,21px)}.sd-bt{padding:0 clamp(16px,2.4cqw,28px)}
}
`;
// (LOS NOMBRES, ENTEROS Y EN UNA LÍNEA —auditoría del 27 dic 2026: «INVITADO» salía partido en «INVITAD / O»—: si uno no cabe a su tamaño, bajan los dos, y con ellos el renglón y el VS,
// un paso cada vez (data-f, como ui/encajaNombres.js: lo escrito en el style del elemento, algo del juego lo borra). Se mide con un lienzo y con el nombre ya en mayúsculas)
const lienzo = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null, PASOS_N = [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4];
export const encajaNombres = (ring) => { const B = [...ring.querySelectorAll('.sd-info b')]; if (!lienzo || B.some(b => !b.parentElement.clientWidth)) return; delete ring.dataset.f; let k = 0;
  for (const b of B) { const cs = getComputedStyle(b); lienzo.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const w = lienzo.measureText(b.textContent.toUpperCase()).width * 1.03 + 4; while (k < PASOS_N.length - 1 && w * PASOS_N[k] > b.parentElement.clientWidth) k++; }
  if (k) ring.dataset.f = String(k); };
export const cssSala = () => ponEstilo('sala-css', CSS);

export function salaDos() {
  cssSala();
  const eu = isEU(), T = (es, e) => (eu ? e : es);
  // (quién puede ser el segundo: los otros perfiles del dispositivo y, siempre, un invitado)
  const OTROS = perfiles().filter(p => !p.activo).map(p => ({ k: 'p' + p.id, name: p.nombre || `${T('Perfil', 'Profila')} ${p.id}`, aspecto: caraDePerfil(p), munecas: p.munecas, zapas: p.zapas, suelas: p.suelas }));
  const INVITADO = { k: 'inv', name: T('Invitado', 'Gonbidatua'), aspecto: caraTuya() === 'garazi' ? 'inigo' : 'garazi', munecas: '', zapas: '', suelas: '' };
  const QUIEN = [...OTROS, INVITADO]; let dos = QUIEN[0], unoAqui = mandosConectados() < 1;
  const lado = (cls, rot, bt) => `<div class="sd-j ${cls}"><div class="sd-fig"><img alt="" decoding="async"></div><div class="sd-info"><em>${rot}</em><b></b><span class="sd-est" role="status" aria-live="polite"></span>${bt}</div></div>`;
  const r = lgPanel(`${ptCabecera({ a: 'cerrar', atras: T('Volver', 'Itzuli'), kicker: 'Herri Pilota', titulo: T('Uno contra uno', 'Bat baten aurka') })}
    <div class="pt-medio sd-medio"><div class="sd-ring">
      ${lado('uno', T('Jugador 1', '1. jokalaria'), '<button type="button" class="sd-bt" data-uno></button>')}
      <div class="sd-centro"><div class="sd-vs" aria-hidden="true">VS</div></div>
      ${lado('dos', T('Jugador 2', '2. jokalaria'), QUIEN.length > 1 ? `<button type="button" class="sd-bt" data-quien>${T('Cambiar jugador', 'Aldatu jokalaria')}</button>` : '')}
    </div></div>
    ${ptPie({ info: '<div class="c3-que"><b class="sd-tit"></b><span class="sd-nota"></span></div>', botones: `<button type="button" class="lg-btn go" data-sd="mando">${T('Conectar móvil', 'Lotu mugikorra')}</button><button type="button" class="lg-btn go" data-sd="jugar" hidden>${T('Jugar', 'Jokatu')}</button>` })}`);
  r.classList.add('sd-raiz'); r.insertAdjacentHTML('afterbegin', fondo('azul', 'rojo'));
  r.querySelector('.lg-card').classList.add('pt-pant', 'aj-hp', 'sd'); r.style.zIndex = '30110';
  const $ = (s) => r.querySelector(s), J1 = $('.sd-j.uno'), J2 = $('.sd-j.dos'), go = $('[data-sd=jugar]'), bm = $('[data-sd=mando]'), bu = $('[data-uno]'), pon = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  J1.querySelector('img').src = figuraDeId(caraTuya(), 'azul') || ''; J1.querySelector('b').textContent = nombreTuyo();
  let visto = '';
  const pinta = () => {
    const n = mandosConectados(), listo = dosListo(), f2 = J2.querySelector('.sd-fig'), i2 = f2.querySelector('img'), src = figuraDeId(dos.aspecto, 'rojo') || '';
    // (al cambiar de segundo, su figura entra otra vez por su lado)
    if (visto !== dos.k) { i2.src = src; J2.querySelector('b').textContent = dos.name; if (visto) { f2.classList.remove('cambia'); void f2.offsetWidth; f2.classList.add('cambia'); } visto = dos.k; }
    const est = (J, cls, icono, txt) => { const e = J.querySelector('.sd-est'); if (e.dataset.h !== cls + txt) { e.dataset.h = cls + txt; e.className = 'sd-est' + (cls ? ' ' + cls : ''); e.innerHTML = `${icono}<span>${esc(txt)}</span>`; } };
    const movil = (J, si) => est(J, si ? 'ok' : 'falta', ICO.movil, si ? T('Móvil conectado', 'Mugikorra lotuta') : T('Falta su móvil', 'Mugikorra falta da'));
    if (unoAqui) est(J1, '', ICO.dispositivo, T('Este dispositivo', 'Gailu hau')); else movil(J1, n >= 1);
    movil(J2, listo); bu.dataset.uno = unoAqui ? 'movil' : 'aqui'; pon(bu, unoAqui ? T('Usar su móvil', 'Mugikorra erabili') : T('Jugar aquí', 'Hemen jokatu'));
    // (abajo manda lo que toca hacer ahora: conectar el móvil que falta o, con todo listo, jugar)
    if (go.hidden === listo) { const tenia = document.activeElement === (listo ? bm : go); go.hidden = !listo; bm.hidden = listo; if (tenia) (listo ? go : bm).focus({ preventScroll: true }); }
    pon($('.sd-tit'), listo ? T('Todo listo', 'Dena prest') : unoAqui || n >= 1 ? T('Falta un móvil', 'Mugikor bat falta da') : T('Faltan dos móviles', 'Bi mugikor falta dira'));
    pon($('.sd-nota'), listo ? T('El móvil es su mando: la palanca y los golpes', 'Mugikorra da agintea: palanka eta kolpeak')
      : unoAqui ? T('El segundo juega con el suyo: que lea el código', 'Bigarrenak berearekin jokatzen du: irakur dezala kodea')
        : T('El primero que lea el código es el del jugador 1', 'Kodea lehena irakurtzen duena 1. jokalariarena da'));
    encajaNombres(J1.parentElement);
  };
  const rol = () => { rolDos(unoAqui); pinta(); };
  segundoMando(true, () => { if (unoAqui) rolDos(true); pinta(); }); rol();
  const vigia = setInterval(pinta, 700);
  return new Promise((res) => {
    const fin = (v) => { clearInterval(vigia); removeEventListener('keydown', tecla, true); removeEventListener('resize', pinta); lgFuera(r); if (!v) segundoMando(false); res(v); };
    const tecla = (e) => { if (ventanaEncima() !== r) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fin(null); } };
    addEventListener('keydown', tecla, true); addEventListener('resize', pinta);
    r.addEventListener('click', (e) => {
      if (e.target.closest('[data-a="cerrar"]')) { fin(null); return; }
      const q = e.target.closest('[data-quien]'), u = e.target.closest('[data-uno]'), b = e.target.closest('[data-sd]');
      if (q) { dos = QUIEN[(QUIEN.indexOf(dos) + 1) % QUIEN.length]; pinta(); }
      else if (u) { unoAqui = u.dataset.uno === 'aqui'; rol(); }
      else if (b?.dataset.sd === 'mando') abrirMando();
      else if (b?.dataset.sd === 'jugar' && dosListo()) fin({ name: dos.name, aspecto: dos.aspecto, munecas: dos.munecas, zapas: dos.zapas, suelas: dos.suelas, unoAqui });
    });
  });
}
