// TU PELOTARI (27 dic 2026). El autor, 24 dic: «¿Hay alguna opción de poder crear nuestro propio pelotari? Digamos, como que pudiéramos elegir la cara, el
// color del pelo, el color de las muñequeras. Poder añadir, no sé, algún detalle»; y después: «que podamos crear un perfil con nuestro pelotari y que podamos
// quizás elegir qué cabeza queremos, qué cara, si podemos personalizar el color, por ejemplo, de las muñequeras o de las zapatillas».
// Aquí cada perfil elige la cara de su pelotari —uno de los 22 de la plantilla, con su pelo y su piel— y el color de sus muñequeras y de sus zapatillas. Se
// guarda al tocar, en el perfil que juega (pelota/detalles.js y settings.pelotari10), y desde ese momento sale así en los partidos con la carta «Tu pelotari».
// La figura enseña las muñequeras del color elegido (una máscara por figura, tools/pelotari-munecas.mjs). Las zapatillas no salen en la figura, que acaba en
// las piernas: van al lado de sus colores, en una imagen sacada del propio modelo del partido, con su máscara —solo la zapatilla, ni el pantalón ni la
// pierna—, teñida igual (tools/pelotari-zapatillas-foto.mjs). Se abre desde «¿Quién juega?» (web/pilotaPerfiles.js) y desde Ajustes.
// Sin cajas (regla 9): la figura a un lado y, al otro, tres filas separadas por aire; lo que manda, el nombre, grande (regla 7).
import { ventanaEncima } from '../ui/encima.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera } from '../ui/pantalla.js';
import { isEU } from '../i18n.js';
import { profile, saveProfile } from '../game/profile.js';
import { PLANTILLA, tuAspectoId, nombreTuyo } from '../ui/pelotariFig.js';
import { figuraDeId, munecasDeId, ponModoTuyo } from '../pelota/estiloPelotari.js';
import { COLORES, detallesElegidos, ponDetalle } from '../pelota/detalles.js';
import ZAPAS from '../assets/pelotaris-nuevos/zapatillas.webp?url';
import ZAPAS_M from '../assets/pelotaris-nuevos/zapatillas-mascara.webp?url';

const CSS = `
.tp-medio{overflow:hidden;display:grid;grid-template-columns:minmax(150px,30%) minmax(0,1fr);gap:clamp(12px,3vw,40px);align-items:stretch;min-height:0}
.tp-fig{position:relative;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px}
.tp-figura{position:relative;flex:1 1 0;min-height:0;aspect-ratio:2/3;max-width:100%;isolation:isolate}
.tp-figura img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;display:block}
.tp-mu{position:absolute;inset:0;mix-blend-mode:multiply;-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:50% 100%;mask-position:50% 100%;pointer-events:none}
.tp-nom{margin:0;font:400 clamp(22px,5vh,34px)/1.15 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.02em;color:#fff;text-align:center;overflow-wrap:anywhere}
.tp-op{min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;display:flex;flex-direction:column;gap:clamp(12px,3vh,24px);padding:2px 4px 12px 2px}
.tp-b{display:flex;flex-direction:column;gap:8px;margin:0;padding:0;border:0;min-width:0}
.tp-h{display:flex;align-items:center;gap:10px;margin:0;padding:0;font:800 15px/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#fff}
.tp-h small{font:600 14px/1.2 var(--f-body,system-ui),sans-serif;letter-spacing:0;text-transform:none;color:#fff}
.tp-fila{display:flex;align-items:flex-start;gap:clamp(12px,2.4vw,28px);min-width:0}
.tp-fila .tp-cols{flex:0 1 auto;min-width:0}
.tp-zap{position:relative;flex:none;height:clamp(84px,19vh,140px);margin-top:-28px;aspect-ratio:440/414;isolation:isolate}
.tp-zap img{position:absolute;inset:0;width:100%;height:100%;display:block}
.tp-zap i{position:absolute;inset:0;mix-blend-mode:multiply;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;pointer-events:none}
/* (un respiro alrededor: el cerco de la cara elegida no toca el rótulo de encima ni se corta por los lados) */
.tp-caras{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px;padding:6px 4px 2px}
.tp-cara{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:0;border:0;background:none;color:#e9defc;cursor:pointer;font:600 13px/1.1 var(--f-body,system-ui),sans-serif;min-height:48px}
.tp-cara i{display:block;width:100%;aspect-ratio:1;border-radius:14px;background-color:rgba(255,255,255,.1);background-repeat:no-repeat;background-size:222% auto;background-position:45% 4%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.14)}
.tp-cara[aria-checked=true]{color:#fff;font-weight:800}
.tp-cara[aria-checked=true] i{box-shadow:inset 0 0 0 3px #fff,0 0 0 3px #d0189f}
.tp-cols{display:flex;flex-wrap:wrap;gap:10px}
.tp-col{width:48px;height:48px;padding:0;border:0;border-radius:50%;background:none;cursor:pointer;display:grid;place-items:center}
.tp-col i{display:block;width:36px;height:36px;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 2px rgba(255,255,255,.55)}
.tp-col[aria-checked=true] i{box-shadow:inset 0 0 0 2px rgba(255,255,255,.55),0 0 0 3px #150a2e,0 0 0 6px #fff}
.tp-cara:focus-visible,.tp-col:focus-visible{outline:3px solid #fff;outline-offset:2px;border-radius:14px}
.tp-nota{margin:0;color:#cfc3ea;font:400 14px/1.4 var(--f-body,system-ui),sans-serif}
/* (en el móvil tumbado, las caras en una fila que se pasa con el dedo: así caben a la vez las tres cosas que se eligen) */
@media (max-height:460px){.tp-nom{font-size:20px}.tp-op{gap:8px}.tp-b{gap:6px}.tp-zap{height:76px}.tp-caras{display:flex;overflow-x:auto;overscroll-behavior:contain;scroll-snap-type:x proximity;scrollbar-width:thin;padding:6px 4px 6px}.tp-cara{flex:0 0 58px;scroll-snap-align:center}.tp-cols{gap:6px}}
@media (max-width:560px){.tp-medio{grid-template-columns:1fr;overflow-y:auto}.tp-figura{flex:none;height:min(34vh,260px)}.tp-op{overflow:visible}}
`;
let puesto = false;
const css = () => { if (puesto) return; puesto = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); };
/** Abre «Tu pelotari». Devuelve una promesa que se cumple al cerrarla. */
export function abrirTuPelotari() {
  css();
  const eu = isEU(), T = (es, e) => (eu ? e : es);
  const r = lgPanel(`${ptCabecera({ a: 'cerrar', atras: T('Volver', 'Itzuli'), kicker: 'Herri Pilota', titulo: T('Tu pelotari', 'Zure pilotaria') })}
    <div class="pt-medio tp-medio">
      <div class="tp-fig"><div class="tp-figura"><img alt="" decoding="async"><i class="tp-mu"></i></div><p class="tp-nom"></p></div>
      <div class="tp-op">
        <fieldset class="tp-b"><legend class="tp-h" data-h="cara"></legend><div class="tp-caras" role="radiogroup" aria-label="${T('Cara', 'Aurpegia')}"></div></fieldset>
        <fieldset class="tp-b"><legend class="tp-h" data-h="munecas"></legend><div class="tp-cols" role="radiogroup" data-cual="munecas" aria-label="${T('Color de las muñequeras', 'Eskumuturrekoen kolorea')}"></div></fieldset>
        <fieldset class="tp-b"><legend class="tp-h" data-h="zapas"></legend><div class="tp-fila"><div class="tp-cols" role="radiogroup" data-cual="zapas" aria-label="${T('Color de las zapatillas', 'Zapatilen kolorea')}"></div><div class="tp-zap" aria-hidden="true"><img src="${ZAPAS}" alt="" decoding="async"><i></i></div></div></fieldset>
        <p class="tp-nota">${T('Se guarda solo. Así sales en los partidos con la carta «Tu pelotari»; la camiseta, azul o colorada, la que toque.', 'Berez gordetzen da. Horrela aterako zara partidetan «Zure pilotaria» kartarekin; elastikoa, urdina edo gorria, tokatzen dena.')}</p>
      </div></div>`);
  r.firstElementChild.classList.add('pt-pant', 'aj-hp', 'tp'); r.style.zIndex = '30130';
  const $ = (s) => r.querySelector(s), img = $('.tp-figura img'), mu = $('.tp-mu'), nom = $('.tp-nom'), caras = $('.tp-caras'), za = $('.tp-zap i');
  za.style.webkitMaskImage = za.style.maskImage = `url("${ZAPAS_M}")`;
  const nombre = (c) => (eu ? c.eu : c.es);
  const pinta = () => {
    const id = tuAspectoId(), D = detallesElegidos(), fig = figuraDeId(id), mk = munecasDeId(id);
    if (fig && img.getAttribute('src') !== fig) img.src = fig;
    nom.textContent = nombreTuyo();
    if (mk && D.munecas.hex) { mu.hidden = false; mu.style.background = D.munecas.hex; mu.style.webkitMaskImage = mu.style.maskImage = `url("${mk}")`; } else mu.hidden = true;
    if (D.zapas.hex) { za.hidden = false; za.style.background = D.zapas.hex; } else za.hidden = true;
    $('[data-h=cara]').innerHTML = `<b>${T('Cara', 'Aurpegia')}</b><small>${esc(PLANTILLA.find(p => p.id === id)?.name || '')}</small>`;
    caras.innerHTML = PLANTILLA.filter(p => figuraDeId(p.id)).map(p => `<button type="button" class="tp-cara" role="radio" aria-checked="${p.id === id}" data-cara="${p.id}"><i style="background-image:url('${figuraDeId(p.id)}')"></i><span>${esc(p.name)}</span></button>`).join('');
    for (const cual of ['munecas', 'zapas']) {
      $(`[data-cual=${cual}]`).innerHTML = COLORES.map(c => `<button type="button" class="tp-col" role="radio" aria-checked="${c.id === D[cual].id}" aria-label="${esc(nombre(c))}" title="${esc(nombre(c))}" data-col="${c.id}" style="--c:${c.ver}"><i></i></button>`).join('');
      $(`[data-h=${cual}]`).innerHTML = `<b>${cual === 'munecas' ? T('Muñequeras', 'Eskumuturrekoak') : T('Zapatillas', 'Zapatilak')}</b><small>${esc(nombre(D[cual]))}</small>`; }
  };
  // (la cara elegida, a la vista en su fila)
  const aLaVista = () => { const b = caras.querySelector('[aria-checked=true]'); if (b && caras.scrollWidth > caras.clientWidth) caras.scrollTo({ left: b.getBoundingClientRect().left - caras.getBoundingClientRect().left + caras.scrollLeft - caras.clientWidth / 2 + b.offsetWidth / 2 }); };
  pinta(); aLaVista();
  return new Promise((res) => {
    const cierra = () => { removeEventListener('keydown', tecla, true); lgFuera(r); document.dispatchEvent(new CustomEvent('hp-perfil')); res(); };
    const tecla = (e) => { if (ventanaEncima() !== r) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); cierra(); } };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => {
      if (e.target.closest('[data-a="cerrar"]')) { cierra(); return; }
      const c = e.target.closest('[data-cara]'), k = e.target.closest('[data-col]'); let foco = '';
      // (la cara: el de la plantilla que eres tú —ui/pelotariFig.js, tuAspectoId— y, en los partidos, con su modelo —pelota/estiloPelotari.js, 'aspecto'—)
      if (c) { const P = profile(); (P.settings ||= {}).pelotari10 = c.dataset.cara; saveProfile(); ponModoTuyo('aspecto'); foco = `[data-cara="${c.dataset.cara}"]`; }
      else if (k) { const cual = k.closest('[data-cual]').dataset.cual; ponDetalle(cual, k.dataset.col); foco = `[data-cual=${cual}] [data-col="${k.dataset.col}"]`; }
      else return;
      pinta(); $(foco)?.focus({ preventScroll: true }); aLaVista();
    });
  });
}
