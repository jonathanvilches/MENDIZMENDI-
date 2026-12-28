// LA SALA DEL UNO CONTRA UNO (27 dic 2026). El autor, 24 dic: «que puedan jugar uno contra otro con el mando móvil, o sea, que puedas conectar varios mandos
// móviles y poder jugar uno contra otro, un usuario contra otro usuario»; y «que podamos generar más de un perfil con diferentes mandos en el móvil para poder
// competir entre varios usuarios». Antes del partido: quién es cada uno y con qué juega.
//  · El primer jugador es el perfil que juega, de azul. Juega donde siempre —teclado, pantalla o su mando— o, si lo dice aquí, con su móvil.
//  · El segundo, de colorado, es otro de los perfiles del dispositivo —con su nombre, su cara y sus colores— o un invitado. Juega con SU MÓVIL: lee el mismo código
//    QR del mando (mando/mando.js, segundoMando); con un solo móvil conectado y el primero jugando en el dispositivo, ese móvil es el del segundo (rolDos).
// «Jugar» se enciende cuando el segundo tiene su mando. Devuelve { name, aspecto, munecas, zapas, unoAqui } o null si se sale.
// UN «VERSUS» DE VERDAD (el autor, 27 dic 2026, con la primera sala delante: «la de 1 contra 1, eso hay que intentar hacerlo un poco más atractivo»): la pantalla
// partida en dos, azul a un lado y colorado al otro, con los dos pelotaris grandes frente a frente y el VS en medio, como la presentación de antes del partido
// (.sb-prep, ui/sport.css: las mismas etiquetas inclinadas y el mismo VS). Lo de cada uno, en su lado; en el centro, lo que toca hacer ahora: conectar el móvil
// que falta y, cuando está, «Jugar». Sin cajas (regla 9): el color va de lado a lado; el nombre, lo que manda (regla 7).
import { ventanaEncima } from '../ui/encima.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera } from '../ui/pantalla.js';
import { isEU } from '../i18n.js';
import { perfiles } from '../util/clave.js';
import { nombreTuyo } from '../ui/pelotariFig.js';
import { figuraDeId, caraTuya, caraDePerfil } from '../pelota/estiloPelotari.js';
import { abrirMando, segundoMando, rolDos, dosListo, mandosConectados } from '../mando/mando.js';

// (los dos iconos de la sala, con el trazo de los del partido —ui/iconosTrazo.js: 24×24, blanco, de 2,5 y con las puntas redondas—)
const ico = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICO = {
  enviar: ico('<path d="M12 15.5V4M7.6 8 12 3.6 16.4 8M5 12.5v6.2c0 .9.7 1.6 1.6 1.6h10.8c.9 0 1.6-.7 1.6-1.6v-6.2"/>'),
  movil: ico('<rect x="7" y="2.8" width="10" height="18.4" rx="2.4"/><path d="M11 17.6h2"/>'),
  dispositivo: ico('<rect x="3" y="4.6" width="18" height="11.6" rx="1.8"/><path d="M8.5 20h7M12 16.4V20"/>'),
  jugar: ico('<path d="M8 5.2v13.6L19 12z" fill="currentColor"/>'),
};

const CSS = `
.sd-fondo{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;
  background:linear-gradient(101deg,rgba(40,104,255,.42) 0%,rgba(40,104,255,.2) 30%,rgba(40,104,255,.07) 49.9%,rgba(255,52,84,.07) 50.1%,rgba(255,52,84,.2) 70%,rgba(255,52,84,.42) 100%)}
.sd-fondo::before{content:"";position:absolute;inset:-10% 0;background:linear-gradient(101deg,transparent calc(50% - 2px),rgba(255,255,255,.5) 50%,transparent calc(50% + 2px));
  -webkit-mask-image:linear-gradient(180deg,transparent 8%,#000 34%,#000 60%,transparent 92%);mask-image:linear-gradient(180deg,transparent 8%,#000 34%,#000 60%,transparent 92%)}
.sd-raiz > .lg-card{position:relative;z-index:1}
.sd-medio{margin-inline:calc(-1 * clamp(6px,1.4vw,20px));padding-inline:clamp(6px,1.4vw,20px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:clamp(6px,1.8vh,14px);min-height:0}
.sd-ring{--sd-h:clamp(150px,70vh,560px);--sd-nf:clamp(30px,9.5vh,68px);flex:none;width:min(100%,1220px);display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:clamp(8px,2vw,30px)}
.sd-j{display:flex;align-items:center;gap:clamp(8px,1.8vw,26px);min-width:0}
.sd-j.dos{justify-content:flex-end}
.sd-fig{position:relative;flex:none;display:flex;align-items:flex-end;justify-content:center}
.sd-fig::before{content:"";position:absolute;left:50%;top:46%;width:136%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none}
.sd-j.uno .sd-fig::before{background:radial-gradient(closest-side,rgba(74,134,255,.66),rgba(74,134,255,.24) 50%,rgba(74,134,255,.05) 80%,transparent)}
.sd-j.dos .sd-fig::before{background:radial-gradient(closest-side,rgba(255,78,104,.66),rgba(255,78,104,.24) 50%,rgba(255,78,104,.05) 80%,transparent)}
.sd-fig img{position:relative;display:block;height:var(--sd-h);width:auto;max-width:none;margin:0 calc(var(--sd-h) * -.1);-webkit-mask-image:linear-gradient(180deg,#000 78%,transparent 99%);mask-image:linear-gradient(180deg,#000 78%,transparent 99%);filter:drop-shadow(0 14px 22px rgba(4,0,14,.55))}
.sd-info{display:flex;flex-direction:column;align-items:flex-start;gap:clamp(5px,1.3vh,10px);min-width:0;flex:0 1 270px}
.sd-j.dos .sd-info{align-items:flex-end;text-align:right}
.sd-info em{padding:5px 14px;transform:skewX(-14deg);font:800 14px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.1em;text-transform:uppercase;font-style:normal;white-space:nowrap}
.sd-j.uno .sd-info em{background:#7ba6ff;color:#040a1c;transform-origin:left}
.sd-j.dos .sd-info em{background:#ff5a6a;color:#2a0509;transform-origin:right}
.sd-info b{max-width:100%;font:400 var(--sd-nf)/.95 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.01em;color:#fff;white-space:nowrap;text-shadow:0 3px 18px rgba(8,2,24,.6)}
.sd-info b[data-f="1"]{font-size:calc(var(--sd-nf) * .8)}.sd-info b[data-f="2"]{font-size:calc(var(--sd-nf) * .64)}.sd-info b[data-f="3"]{font-size:calc(var(--sd-nf) * .5)}.sd-info b[data-f="4"]{font-size:calc(var(--sd-nf) * .4)}
.sd-ops{width:100%;display:grid;grid-template-columns:1fr;gap:6px;max-height:calc(48px * 3 + 12px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}
.sd-ops.dosc{grid-template-columns:1fr 1fr}
.sd-bt{display:inline-flex;align-items:center;justify-content:flex-start;gap:9px;min-height:48px;min-width:0;padding:0 14px;border:0;border-radius:12px;cursor:pointer;color:#fff;background:rgba(255,255,255,.13);font:800 17px/1.05 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;text-align:left;-webkit-tap-highlight-color:transparent}
.sd-bt svg{flex:none;width:22px;height:22px}
.sd-bt i{flex:none;width:34px;height:34px;border-radius:50%;background-color:rgba(255,255,255,.16);background-repeat:no-repeat;background-size:222% auto;background-position:45% 4%}
.sd-bt span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-bt[aria-pressed=true]{background:#fff;color:#1b0b3a}
.sd-j.uno .sd-bt[aria-pressed=true]{box-shadow:0 0 0 3px #5c8dff}
.sd-j.dos .sd-bt[aria-pressed=true]{box-shadow:0 0 0 3px #ff5a6a}
.sd-bt:hover{filter:brightness(1.12)}.sd-bt:active{transform:scale(.98)}.sd-bt:focus-visible{outline:3px solid #fff;outline-offset:3px}
.sd-est{display:inline-flex;align-items:center;gap:7px;min-height:22px;font:700 15px/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;color:#f1e9ff}
.sd-est svg{flex:none;width:18px;height:18px}
.sd-est.ok{color:#8ff0c0}.sd-est.falta{color:#ffd36a}
.sd-centro{display:flex;flex-direction:column;align-items:center;gap:clamp(6px,1.8vh,14px);min-width:0}
.sd-vs{pointer-events:none;font:400 clamp(54px,20vh,132px)/.9 var(--f-display,'MZ Display'),sans-serif;background:linear-gradient(180deg,#fff 20%,#ff8fdc);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 22px rgba(255,110,220,.5));padding:0 .12em}
.sd-centro .sd-bt{justify-content:center;width:min(100%,250px);text-align:center}
.sd-bt.go{min-height:60px;font-size:24px;letter-spacing:.08em;text-transform:uppercase;background:linear-gradient(100deg,#d0189f 0%,#a51ee0 55%,#6a2ff0 100%);box-shadow:0 10px 26px rgba(194,28,255,.45)}
.sd-bt.go:disabled{background:rgba(255,255,255,.1);color:#e2d8f8;box-shadow:none;cursor:default;filter:none;transform:none}
.sd-bt.pide{background:#fff;color:#1b0b3a}
.sd-nota{flex:none;width:min(100%,860px);margin:0;text-align:center;color:#f1e9ff;font:400 14px/1.35 var(--f-body,system-ui),sans-serif}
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
/* (en el móvil tumbado, lo mismo en pequeño: caben los dos pelotaris, lo de cada uno y el centro sin tener que bajar) */
@media (max-height:460px){
  .sd-ring{--sd-h:clamp(140px,66vh,270px);--sd-nf:clamp(26px,9vh,36px)}.sd-info{flex-basis:170px;gap:5px}.sd-info em{font-size:13px;padding:4px 10px}
  .sd-bt{min-height:44px;padding:0 10px;font-size:15px;gap:7px}.sd-bt i{width:30px;height:30px}.sd-ops{max-height:calc(44px * 2 + 6px)}
  .sd-vs{font-size:clamp(46px,17vh,70px)}.sd-centro .sd-bt{width:min(100%,200px)}.sd-bt.go{min-height:50px;font-size:20px}.sd-est{font-size:13px}.sd-nota{font-size:13px}
}
/* (de pie, uno encima de otro, sea cual sea el ancho: en un iPad de pie —820 × 1180— iban en tres columnas y no cabían, con el «VS» encima de los nombres. 28 dic 2026) */
@media (max-width:700px) and (min-height:461px),(orientation:portrait) and (min-height:461px){
  .sd-ring{grid-template-columns:1fr;justify-items:center}.sd-j,.sd-j.dos{justify-content:center}.sd-j.dos{flex-direction:row-reverse}.sd-j.dos .sd-info{align-items:flex-start;text-align:left}.sd-j.dos .sd-info em{transform-origin:left}
  .sd-ring{--sd-h:clamp(130px,24vh,300px)}.sd-centro{order:3}.sd-vs{font-size:54px}
}
/* (y en un móvil de pie pequeño —360 × 640—, sin el «VS» grande y con las figuras más bajas: cabe entero) */
@media (orientation:portrait) and (max-height:700px) and (min-height:461px){
  .sd-ring{--sd-h:118px;--sd-nf:30px;gap:8px}.sd-vs{display:none}.sd-info{gap:4px}.sd-bt{min-height:44px;font-size:16px}.sd-bt.go{min-height:48px;font-size:20px}.sd-centro{flex-direction:row;width:100%;justify-content:center}.sd-centro .sd-bt{flex:1 1 0;width:auto}
}
`;
// (EL NOMBRE, ENTERO Y EN UNA LÍNEA —auditoría del 27 dic 2026: «INVITADO» salía partido en «INVITAD / O»—: si no cabe a su tamaño, baja de letra un paso cada vez
// (data-f, como ui/encajaNombres.js: lo escrito en el style del elemento, algo del juego lo borra); se mide con un lienzo y con el nombre ya en mayúsculas)
const lienzo = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null, PASOS_N = [1, 0.8, 0.64, 0.5, 0.4];
export const encajaNombre = (b) => { const caja = b?.parentElement?.clientWidth || 0; if (!lienzo || caja <= 0) return; const antes = b.dataset.f || ''; delete b.dataset.f; const cs = getComputedStyle(b);
  lienzo.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const w = lienzo.measureText(b.textContent.toUpperCase()).width * 1.03 + 4; let k = 0; while (k < PASOS_N.length - 1 && w * PASOS_N[k] > caja) k++;
  if (k) b.dataset.f = String(k); return antes !== (b.dataset.f || ''); };
let puesto = false;
export const cssSala = () => { if (puesto) return; puesto = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); };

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
            <div class="sd-ops${QUIEN.length > 2 ? ' dosc' : ''}" data-f="quien" role="group" aria-label="${T('Quién es el segundo', 'Nor da bigarrena')}"></div>
            <span class="sd-est" role="status" aria-live="polite"></span></div>
          <div class="sd-fig"><img alt="" decoding="async"></div>
        </div>
      </div>
      <p class="sd-nota"></p>
    </div>`);
  r.classList.add('sd-raiz'); r.insertAdjacentHTML('afterbegin', '<div class="sd-fondo" aria-hidden="true"></div>');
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
    if (unoAqui) pon(J1.querySelector('.sd-est'), '', ICO.dispositivo, T('Teclado, pantalla o mando', 'Teklatua, pantaila edo mandoa'));
    else pon(J1.querySelector('.sd-est'), n >= 1 ? 'ok' : 'falta', ICO.movil, n >= 1 ? T('Su móvil, conectado', 'Bere mugikorra, lotuta') : T('Falta su móvil', 'Bere mugikorra falta da'));
    pon(J2.querySelector('.sd-est'), listo ? 'ok' : 'falta', ICO.movil, listo ? T('Su móvil, conectado', 'Bere mugikorra, lotuta') : T('Falta su móvil', 'Bere mugikorra falta da'));
    // (en el centro manda lo que toca hacer ahora: conectar el móvil que falta o, con todo listo, jugar)
    go.disabled = !listo; bm.classList.toggle('pide', !listo);
    const tn = listo ? T('Todo listo. El segundo juega con su móvil: la palanca para moverse y los botones de golpe.', 'Dena prest. Bigarrenak bere mugikorrarekin jokatzen du.')
      : unoAqui ? T('Falta el móvil del segundo: toca «Conectar un móvil» y que lea el código con su cámara.', 'Bigarrenaren mugikorra falta da: sakatu «Mugikor bat lotu» eta irakur dezala kodea.')
        : T('Hacen falta dos móviles y los dos leen el mismo código: el primero que lo lee es el del jugador 1.', 'Bi mugikor behar dira, eta biek kode bera irakurtzen dute: lehena 1. jokalariarena da.');
    if (nota.textContent !== tn) nota.textContent = tn;
    encajaNombre(J1.querySelector('b')); encajaNombre(J2.querySelector('b'));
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
