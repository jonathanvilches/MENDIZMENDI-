// LA SALA DEL UNO CONTRA UNO (27 dic 2026). El autor, 24 dic: «que puedan jugar uno contra otro con el mando móvil, o sea, que puedas conectar varios mandos
// móviles y poder jugar uno contra otro, un usuario contra otro usuario»; y «que podamos generar más de un perfil con diferentes mandos en el móvil para poder
// competir entre varios usuarios». Antes del partido: quién es cada uno y con qué juega.
//  · El primer jugador es el perfil que juega, de azul. Juega donde siempre —teclado, pantalla o su mando— o, si lo dice aquí, con su móvil.
//  · El segundo, de colorado, es otro de los perfiles del dispositivo —con su nombre, su cara y sus colores— o un invitado. Juega con SU MÓVIL: lee el mismo código
//    QR del mando (mando/mando.js, segundoMando); con un solo móvil conectado y el primero jugando en el dispositivo, ese móvil es el del segundo (rolDos).
// «Jugar» se enciende cuando el segundo tiene su mando. Devuelve { name, aspecto, munecas, zapas, unoAqui } o null si se sale.
// UN «VERSUS» DE VERDAD (el autor, 27 dic 2026, con la primera sala delante: «la de 1 contra 1, eso hay que intentar hacerlo un poco más atractivo»): los dos pelotaris grandes, frente a
// frente, y el VS en medio. El fondo, las letras y las pastillas, los del cartel del partido (pelota/cartel.js; 30 dic 2026: «Todo debe respirar el mismo diseño»): el azul y el rojo, fundidos
// sin raya; lo elegido y lo que toca hacer ahora, en rosa y morado. En los dos lados y en el centro, cada renglón a la misma altura: quién es, su nombre, y con qué juega.
import { ventanaEncima } from '../ui/encima.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera } from '../ui/pantalla.js';
import { fondo } from '../pelota/cartel.js';
import { isEU } from '../i18n.js';
import { perfiles } from '../util/clave.js';
import { nombreTuyo } from '../ui/pelotariFig.js';
import { figuraDeId, caraTuya, caraDePerfil } from '../pelota/estiloPelotari.js';
import { abrirMando, segundoMando, rolDos, dosListo, mandosConectados } from '../mando/mando.js';
import { ponEstilo } from '../ui/estilo.js';

// (los dos iconos de la sala, con el trazo de los del partido —ui/iconosTrazo.js: 24×24, blanco, de 2,5 y con las puntas redondas—)
const ico = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICO = {
  enviar: ico('<path d="M12 15.5V4M7.6 8 12 3.6 16.4 8M5 12.5v6.2c0 .9.7 1.6 1.6 1.6h10.8c.9 0 1.6-.7 1.6-1.6v-6.2"/>'),
  movil: ico('<rect x="7" y="2.8" width="10" height="18.4" rx="2.4"/><path d="M11 17.6h2"/>'),
  dispositivo: ico('<rect x="3" y="4.6" width="18" height="11.6" rx="1.8"/><path d="M8.5 20h7M12 16.4V20"/>'),
  jugar: ico('<path d="M8 5.2v13.6L19 12z" fill="currentColor"/>'),
};

const CSS = `
.sd-raiz > .lg-card{position:relative;z-index:1}
.sd-medio{margin-inline:calc(-1 * clamp(6px,1.4vw,20px));padding-inline:clamp(6px,1.4vw,20px);overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:thin;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:clamp(6px,1.8vh,14px);min-height:0}
/* (--sd-h, el alto de las figuras; --sd-nf, la letra del nombre, que baja de --sd-n0 si alguno no cabe —data-f, en encajaNombres—; --sd-r, el hueco entre renglones; --sd-cab, los dos primeros —quién es y su nombre—, que en el centro son el VS) */
.sd-ring{--sd-h:clamp(150px,70vh,620px);--sd-n0:clamp(32px,10vh,84px);--sd-nf:var(--sd-n0);--sd-em:clamp(13px,2.1vh,18px);--sd-r:clamp(6px,1.7vh,16px);--sd-cab:calc(var(--sd-em) + var(--sd-r) + var(--sd-nf));--sd-y:calc(var(--sd-h) * .2);flex:none;width:min(100%,1500px);display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:clamp(12px,3vw,56px)}
.sd-j{display:flex;align-items:center;gap:clamp(8px,1.8vw,26px);min-width:0}
.sd-j.dos{justify-content:flex-end}
.sd-fig{position:relative;flex:none;display:flex;align-items:flex-end;justify-content:center}
.sd-fig img{position:relative;display:block;height:var(--sd-h);width:auto;max-width:none;margin:0 calc(var(--sd-h) * -.1);-webkit-mask-image:linear-gradient(180deg,#000 78%,transparent 99%);mask-image:linear-gradient(180deg,#000 78%,transparent 99%);filter:drop-shadow(0 14px 22px rgba(4,0,14,.55))}
.sd-ring[data-f="1"]{--sd-nf:calc(var(--sd-n0) * .9)}.sd-ring[data-f="2"]{--sd-nf:calc(var(--sd-n0) * .8)}.sd-ring[data-f="3"]{--sd-nf:calc(var(--sd-n0) * .7)}.sd-ring[data-f="4"]{--sd-nf:calc(var(--sd-n0) * .6)}.sd-ring[data-f="5"]{--sd-nf:calc(var(--sd-n0) * .5)}.sd-ring[data-f="6"]{--sd-nf:calc(var(--sd-n0) * .4)}
.sd-info{display:grid;grid-template-rows:var(--sd-em) var(--sd-nf);grid-auto-rows:auto;align-self:flex-start;align-items:end;justify-items:start;gap:var(--sd-r);margin-top:var(--sd-y);min-width:0;flex:0 1 clamp(170px,22vw,340px)}
.sd-j.dos .sd-info{justify-items:end;text-align:right}
.sd-info em{font:700 var(--sd-em)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.1em;text-transform:uppercase;font-style:normal;white-space:nowrap}
.sd-j.uno .sd-info em{color:#c3d9ff}.sd-j.dos .sd-info em{color:#ffc9cd}
.sd-info b{max-width:100%;font:400 var(--sd-nf)/.95 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.01em;color:#fff;white-space:nowrap;text-shadow:0 2px 14px rgba(8,2,24,.45)}
.sd-ops{width:100%;display:grid;grid-template-columns:minmax(0,1fr);gap:8px;max-height:calc(var(--sd-bh) * 3 + 16px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}.sd-ops[hidden]{display:none}
.sd-ops.dosc{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.sd-raiz{--sd-bh:clamp(48px,8vh,66px)}
.sd-bt{display:inline-flex;align-items:center;justify-content:flex-start;gap:.55em;min-height:var(--sd-bh);min-width:0;padding:0 clamp(14px,1.5vw,24px);border:0;border-radius:999px;cursor:pointer;color:#fff;background:rgba(255,255,255,.13);font:700 clamp(16px,2.6vh,22px)/1.05 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;text-align:left;transition:background .15s;-webkit-tap-highlight-color:transparent}
.sd-bt svg{flex:none;width:1.35em;height:1.35em}
.sd-bt i{flex:none;width:34px;height:34px;border-radius:50%;background-color:rgba(255,255,255,.16);background-repeat:no-repeat;background-size:222% auto;background-position:45% 4%}
.sd-bt span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-bt[aria-pressed=true],.sd-bt.pide,.sd-bt.go{background:linear-gradient(100deg,#d6249f,#7b2ff7)}
.sd-bt:hover{filter:brightness(1.12)}.sd-bt:active{transform:scale(.98)}.sd-bt:focus-visible{outline:3px solid #fff;outline-offset:3px}
.sd-est[hidden]{display:none}.sd-est{display:inline-flex;align-items:center;gap:7px;min-height:22px;font:700 clamp(14px,2.3vh,19px)/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;color:#f1e9ff}
.sd-est svg{flex:none;width:18px;height:18px}
.sd-est.ok{color:#8ff0c0}.sd-est.falta{color:#ffd36a}
.sd-centro{display:flex;flex-direction:column;align-items:center;align-self:start;gap:8px;margin-top:var(--sd-y);width:clamp(190px,18.5vw,320px);min-width:0}
/* (el VS, con el pie a la altura del pie de los dos nombres) */
.sd-vs{pointer-events:none;display:grid;align-content:end;height:var(--sd-cab);margin-bottom:calc(var(--sd-r) - 8px);font:400 calc(var(--sd-cab) * 1.12)/.78 var(--f-display,'MZ Display'),sans-serif;color:#fff;text-shadow:0 2px 14px rgba(8,2,24,.45)}
.sd-centro .sd-bt{justify-content:center;width:100%;text-align:center}
.sd-bt.go{font-family:var(--f-display,'MZ Display'),sans-serif;font-weight:400;font-size:clamp(20px,3.5vh,30px);text-transform:uppercase}
.sd-bt.go:disabled{background:rgba(255,255,255,.1);color:#e2d8f8;cursor:default;filter:none;transform:none}
.sd-nota{flex:none;width:min(100%,860px);margin:0;text-align:center;text-wrap:balance;color:#f1e9ff;font:500 clamp(14px,2.2vh,18px)/1.35 var(--f-body,system-ui),sans-serif}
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
/* (en el móvil tumbado, lo mismo en pequeño: caben los dos pelotaris, lo de cada uno y el centro sin tener que bajar; y con quién juega cada uno, sin dibujo: con él, «Este dispositivo» salía cortado) */
@media (max-height:460px){
  .sd-raiz{--sd-bh:44px}.sd-ring{--sd-h:clamp(120px,min(62vh,var(--util-w) * .34),270px);--sd-n0:clamp(28px,9.6vh,38px);--sd-y:calc(var(--sd-h) * .16);gap:clamp(6px,1.5vw,24px)}.sd-j{gap:8px}.sd-info{flex-basis:176px}.sd-ops .sd-bt{justify-content:center;padding:0 8px}.sd-ops .sd-bt svg{display:none}.sd-info{min-width:max-content}
  .sd-bt{padding:0 13px;font-size:15px}.sd-bt i{width:30px;height:30px}.sd-ops{max-height:calc(44px * 2 + 8px)}.sd-centro{width:clamp(168px,22vw,200px)}.sd-bt.go{font-size:20px}.sd-est{font-size:13px}.sd-nota{font-size:13px}
}
@media (max-width:620px) and (max-height:460px){.sd-ring{--sd-h:clamp(110px,var(--util-w) * .25,160px)}.sd-centro .sd-bt svg{display:none}}
/* (de pie, uno encima de otro, sea cual sea el ancho: en un iPad de pie —820 × 1180— iban en tres columnas y no cabían, con el «VS» encima de los nombres. 28 dic 2026) */
@media (max-width:700px) and (min-height:461px),(orientation:portrait) and (min-height:461px){
  .sd-ring{--sd-h:clamp(130px,var(--util-h) * .25,340px);--sd-n0:clamp(30px,9vw,64px);--sd-y:0px;grid-template-columns:minmax(0,1fr);justify-items:center;gap:clamp(8px,var(--util-h) * .02,30px)}.sd-j,.sd-j.dos{justify-content:center}.sd-j.dos{flex-direction:row-reverse}
  .sd-raiz{--sd-bh:clamp(46px,6.2vh,60px)}.sd-est{font-size:clamp(14px,2.1vw,19px)}.sd-info{align-self:center;flex:0 0 clamp(186px,50vw,340px)}.sd-j.dos .sd-info{justify-items:start;text-align:left}.sd-centro{order:3;width:min(100%,400px)}.sd-vs{display:none}
}
/* (y en un móvil de pie pequeño —360 × 640—, con las figuras más bajas y los dos botones en una fila: cabe entero) */
@media (orientation:portrait) and (max-height:700px) and (min-height:461px){
  .sd-raiz{--sd-bh:44px}.sd-ring{--sd-h:124px;--sd-n0:30px;--sd-r:4px;gap:8px}.sd-bt{padding:0 12px;font-size:15px}.sd-bt.go{font-size:19px}.sd-centro{flex-direction:row}.sd-centro .sd-bt{flex:1 1 0;width:auto}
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
  const r = lgPanel(`${ptCabecera({ a: 'cerrar', atras: T('Volver', 'Itzuli'), kicker: 'Herri Pilota', titulo: T('Uno contra uno', 'Bat baten aurka') })}
    <div class="pt-medio sd-medio">
      <div class="sd-ring">
        <div class="sd-j uno">
          <div class="sd-fig"><img alt="" decoding="async"></div>
          <div class="sd-info"><em>${T('Jugador 1', '1. jokalaria')}</em><b></b>
            <div class="sd-ops" role="group" aria-label="${T('El primero juega', 'Lehenak non jokatzen duen')}">
              <button type="button" class="sd-bt" data-uno="aqui">${ICO.dispositivo}<span>${T('Este dispositivo', 'Gailu hau')}</span></button>
              <button type="button" class="sd-bt" data-uno="movil">${ICO.movil}<span>${T('Su móvil', 'Bere mugikorra')}</span></button></div>
            <span class="sd-est"></span></div>
        </div>
        <div class="sd-centro">
          <div class="sd-vs" aria-hidden="true">VS</div>
          <button type="button" class="sd-bt" data-sd="mando">${ICO.movil}<span>${T('Conectar un móvil', 'Mugikor bat lotu')}</span></button>
          <button type="button" class="sd-bt go" data-sd="jugar" disabled>${ICO.jugar}<span>${T('Jugar', 'Jokatu')}</span></button>
        </div>
        <div class="sd-j dos">
          <div class="sd-info"><em>${T('Jugador 2', '2. jokalaria')}</em><b></b>
            <div class="sd-ops${QUIEN.length > 2 ? ' dosc' : ''}" data-f="quien" role="group" aria-label="${T('Quién es el segundo', 'Nor da bigarrena')}"${QUIEN.length > 1 ? '' : ' hidden'}></div>
            <span class="sd-est" role="status" aria-live="polite"></span></div>
          <div class="sd-fig"><img alt="" decoding="async"></div>
        </div>
      </div>
      <p class="sd-nota"></p>
    </div>`);
  r.classList.add('sd-raiz'); r.insertAdjacentHTML('afterbegin', fondo('azul', 'rojo'));
  r.querySelector('.lg-card').classList.add('pt-pant', 'aj-hp', 'sd'); r.style.zIndex = '30110';
  const $ = (s) => r.querySelector(s), J1 = $('.sd-j.uno'), J2 = $('.sd-j.dos'), go = $('[data-sd=jugar]'), bm = $('[data-sd=mando]'), nota = $('.sd-nota');
  $('[data-f=quien]').innerHTML = QUIEN.map(q => `<button type="button" class="sd-bt" data-quien="${q.k}"><i style="background-image:url('${figuraDeId(q.aspecto, 'rojo') || ''}')"></i><span>${esc(q.name)}</span></button>`).join('');
  J1.querySelector('img').src = figuraDeId(caraTuya(), 'azul') || ''; J1.querySelector('b').textContent = nombreTuyo();
  let visto = '';
  const pinta = () => {
    const n = mandosConectados(), listo = dosListo(), f2 = J2.querySelector('.sd-fig'), i2 = f2.querySelector('img'), src = figuraDeId(dos.aspecto, 'rojo') || '';
    // (al cambiar de segundo, su figura entra otra vez por su lado)
    if (visto !== dos.k) { i2.src = src; J2.querySelector('b').textContent = dos.name; if (visto) { f2.classList.remove('cambia'); void f2.offsetWidth; f2.classList.add('cambia'); } visto = dos.k; }
    for (const b of r.querySelectorAll('[data-quien]')) b.setAttribute('aria-pressed', String(b.dataset.quien === dos.k));
    for (const b of r.querySelectorAll('[data-uno]')) b.setAttribute('aria-pressed', String((b.dataset.uno === 'aqui') === unoAqui));
    const pon = (e, cls, icono, txt) => { const h = `${icono}<span>${esc(txt)}</span>`; if (e.dataset.h !== cls + txt) { e.dataset.h = cls + txt; e.className = 'sd-est' + (cls ? ' ' + cls : ''); e.innerHTML = h; } };
    J1.querySelector('.sd-est').hidden = unoAqui;   // (con «Este dispositivo» elegido, ya está dicho)
    if (!unoAqui) pon(J1.querySelector('.sd-est'), n >= 1 ? 'ok' : 'falta', ICO.movil, n >= 1 ? T('Su móvil, conectado', 'Bere mugikorra, lotuta') : T('Falta su móvil', 'Bere mugikorra falta da'));
    pon(J2.querySelector('.sd-est'), listo ? 'ok' : 'falta', ICO.movil, listo ? T('Su móvil, conectado', 'Bere mugikorra, lotuta') : T('Falta su móvil', 'Bere mugikorra falta da'));
    // (en el centro manda lo que toca hacer ahora: conectar el móvil que falta o, con todo listo, jugar)
    go.disabled = !listo; bm.classList.toggle('pide', !listo);
    const tn = listo ? T('Todo listo. El segundo juega con su móvil: la palanca para moverse y los botones de golpe.', 'Dena prest. Bigarrenak bere mugikorrarekin jokatzen du.')
      : unoAqui ? T('Falta el móvil del segundo: toca «Conectar un móvil» y que lea el código con su cámara.', 'Bigarrenaren mugikorra falta da: sakatu «Mugikor bat lotu» eta irakur dezala kodea.')
        : T('Hacen falta dos móviles y los dos leen el mismo código: el primero que lo lee es el del jugador 1.', 'Bi mugikor behar dira, eta biek kode bera irakurtzen dute: lehena 1. jokalariarena da.');
    if (nota.textContent !== tn) nota.textContent = tn;
    encajaNombres(J1.parentElement);
  };
  const rol = () => { rolDos(unoAqui); pinta(); };
  segundoMando(true, () => { if (unoAqui) rolDos(true); pinta(); }); rol();
  const vigia = setInterval(pinta, 700);
  return new Promise((res) => {
    const fin = (v) => { clearInterval(vigia); removeEventListener('keydown', tecla, true); lgFuera(r); if (!v) segundoMando(false); res(v); };
    const tecla = (e) => { if (ventanaEncima() !== r) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fin(null); } };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => {
      if (e.target.closest('[data-a="cerrar"]')) { fin(null); return; }
      const q = e.target.closest('[data-quien]'), u = e.target.closest('[data-uno]'), b = e.target.closest('[data-sd]');
      if (q) { dos = QUIEN.find(x => x.k === q.dataset.quien) || dos; pinta(); }
      else if (u) { unoAqui = u.dataset.uno === 'aqui'; rol(); }
      else if (b?.dataset.sd === 'mando') abrirMando();
      else if (b?.dataset.sd === 'jugar' && dosListo()) fin({ name: dos.name, aspecto: dos.aspecto, munecas: dos.munecas, zapas: dos.zapas, suelas: dos.suelas, unoAqui });
    });
  });
}
