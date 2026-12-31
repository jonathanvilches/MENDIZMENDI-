// TU PELOTARI (27 dic 2026). El autor, 24 dic: «¿Hay alguna opción de poder crear nuestro propio pelotari? Digamos, como que pudiéramos elegir la cara, el
// color del pelo, el color de las muñequeras. Poder añadir, no sé, algún detalle»; y después: «que podamos crear un perfil con nuestro pelotari y que podamos
// quizás elegir qué cabeza queremos, qué cara, si podemos personalizar el color, por ejemplo, de las muñequeras o de las zapatillas».
// Aquí cada perfil elige la cara de su pelotari —uno de los 22 de la plantilla, con su pelo y su piel— y el color de sus muñequeras y de sus zapatillas. Se
// guarda al tocar, en el perfil que juega (pelota/detalles.js y settings.pelotari10), y desde ese momento sale así en los partidos con la carta «Tu pelotari».
// Y se ve ENTERO Y EN 3D (28 dic; el autor: «cuando seleccionas el pelotari las muñequeras se tiñen solo una parte», «Debería verse el jugador completo en 3D
// también»): el mismo modelo de la cancha, de la cabeza a los pies, que se gira con el dedo, está en reposo y se cambia en directo
// (web/pelotari3d.js). Antes, la figura plana de la carta con una máscara de color encima, que solo cogía el centro de la muñequera, y las zapatillas en una
// imagen aparte. Si el dispositivo no puede con el 3D, la figura plana, sin colores: lo elegido lo dicen los rótulos.
// Se abre desde la portada, desde el menú —arriba a la derecha, tu pelotari: allí, con las pestañas de tu perfil, game/perfil.js—, desde «Elige tu pelotari», desde
// «¿Quién juega?» (web/pilotaPerfiles.js) y desde Ajustes. Sin cajas (regla 9): el pelotari a un lado y, al otro, tres filas separadas por aire;
// lo que manda, su nombre, es el título (regla 7).
import { ventanaEncima } from '../ui/encima.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera } from '../ui/pantalla.js';
import { isEU } from '../i18n.js';
import { profile, saveProfile } from '../game/profile.js';
import { PLANTILLA, tuAspectoId, nombreTuyo } from '../ui/pelotariFig.js';
import { figuraDeId, modeloDeAspecto } from '../pelota/estiloPelotari.js';
import { COLORES, DETALLES, detallesElegidos, detallesTuyos, ponDetalle } from '../pelota/detalles.js';
import { ponEstilo } from '../ui/estilo.js';

const CSS = `
/* (el pelotari, a la izquierda y a todo el alto de la pantalla; el título, sobre lo que se elige, para no pisarle la cabeza) */
.tp{--fig:max(180px,30%);--hueco:clamp(16px,3vw,48px)}
.tp .pt-top{display:grid;grid-template-columns:var(--fig) minmax(0,1fr);column-gap:var(--hueco);position:relative;z-index:1}.tp .pt-top:has(.pt-der){grid-template-columns:var(--fig) minmax(0,1fr) auto}/* (el nombre, con aire para la tilde de «Iñigo», y sin pasar del alto del botón de volver: así las pestañas no se mueven al ir de una a otra) */
.tp .pt-tit{gap:5px}.tp .pt-tit h2{font-size:clamp(20px,5.6vh,30px);line-height:1.4;margin-block:-.2em}
.tp-medio{overflow:visible;display:grid;grid-template-columns:var(--fig) minmax(0,1fr);gap:var(--hueco);align-items:stretch;min-height:0}
.tp-fig{position:relative;min-width:0;min-height:0;margin-top:calc(-1 * var(--sube,0px))}
/* (el lienzo, algo más ancho que su columna: hasta donde empieza lo que se elige, para que al dar el golpe le quepan los brazos) */
.tp-3d{position:absolute;inset:0 calc(-1 * var(--hueco))}.tp-3d .p3d{position:absolute;inset:0;width:100%;height:100%}.tp-op{position:relative;z-index:1}
.tp-3d .p3d{display:block;touch-action:pan-y;cursor:grab;opacity:0;transition:opacity .35s}.tp-3d .p3d:active{cursor:grabbing}.tp-fig.listo .p3d{opacity:1}
.tp-plano{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%}
/* (mientras llega: la pelota girando, como en el botón de la portada) */
.tp-carga{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;color:#fff;opacity:0;transition:opacity .2s .25s;pointer-events:none}.tp-fig.carga .tp-carga{opacity:.9}
.tp-carga svg{width:100%;height:100%;animation:tp-gira .8s linear infinite}@keyframes tp-gira{to{transform:rotate(360deg)}}
.tp-op{min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;display:flex;flex-direction:column;gap:clamp(12px,3vh,24px);padding:2px 4px 12px 2px}
.tp-b{display:flex;flex-direction:column;gap:8px;margin:0;padding:0;border:0;min-width:0}
.tp-h{display:flex;align-items:center;gap:10px;margin:0;padding:0;font:800 15px/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#fff}
.tp-h small{font:600 14px/1.2 var(--f-body,system-ui),sans-serif;letter-spacing:0;text-transform:none;color:#fff}
/* (un respiro alrededor: el cerco de la cara elegida no toca el rótulo de encima ni se corta por los lados) */
.tp-caras{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px;padding:6px 4px 2px}
.tp-cara{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:0;border:0;background:none;color:#e9defc;cursor:pointer;font:600 13px/1.1 var(--f-body,system-ui),sans-serif;min-height:48px}
.tp-cara i{display:block;width:100%;aspect-ratio:1;border-radius:14px;background-color:rgba(255,255,255,.1);background-repeat:no-repeat;background-size:222% auto;background-position:45% 4%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.14)}
.tp-cara[aria-checked=true]{color:#fff;font-weight:800}
.tp-cara[aria-checked=true] i{box-shadow:inset 0 0 0 3px #fff,0 0 0 3px #d0189f}
/* (los ocho colores, SIEMPRE EN UNA LÍNEA —28 dic 2026, noche; el autor: «los colores que entren en una línea, no que entren en 2 líneas. Así optimizamos mejor el espacio»—: cada uno medía lo suyo, 46
   o 54 puntos, y con la fila más corta que los ocho —el iPhone tumbado, con el margen de la cámara a cada lado— el último bajaba a otra. Ahora se reparten el ancho que haya) */
.tp-cols{display:flex;flex-wrap:nowrap;gap:0;justify-content:space-between}
/* (cada color, en su línea: el nombre a la izquierda y los ocho a la derecha) */
.tp-fila{display:grid;grid-template-columns:clamp(104px,20%,170px) minmax(0,1fr);align-items:center;column-gap:10px;margin:0;padding:0;border:0;min-width:0}.tp-fila .tp-h{display:block}.tp-fila .tp-h b,.tp-fila .tp-h small{display:block}.tp-fila .tp-h b{letter-spacing:.05em}.tp-fila .tp-h small{margin-top:3px}
.tp-col{flex:1 1 0;min-width:0;max-width:48px;height:48px;padding:0;border:0;border-radius:50%;background:none;cursor:pointer;display:grid;place-items:center}
.tp-col i{display:block;width:min(36px,100% - 8px);aspect-ratio:1;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 2px rgba(255,255,255,.55)}
.tp-col[aria-checked=true] i{box-shadow:inset 0 0 0 2px rgba(255,255,255,.55),0 0 0 3px #150a2e,0 0 0 6px #fff}
.tp-cara:focus-visible,.tp-col:focus-visible{outline:3px solid #fff;outline-offset:2px;border-radius:14px}
.tp-nota{margin:0;color:#cfc3ea;font:400 14px/1.4 var(--f-body,system-ui),sans-serif}
/* (en el ordenador hay sitio: los colores, más grandes y repartidos por todo el ancho, hasta el borde de las caras) */
@media (min-height:461px) and (min-width:561px){.tp-op{gap:clamp(12px,3.6vh,36px)}.tp-op{justify-content:space-between}.tp-col{max-width:54px;height:54px}.tp-col i{width:min(42px,100% - 8px)}}
/* (en el móvil, las caras en una fila que se pasa con el dedo: así se ven a la vez el pelotari y las cuatro cosas que se eligen) */
@media (max-height:460px),(max-width:560px){.tp-op{gap:6px;padding-bottom:2px}.tp-b{gap:2px}.tp-caras{display:flex;overflow-x:auto;overscroll-behavior:contain;scroll-snap-type:x proximity;scrollbar-width:none;padding:6px 4px 4px}.tp-cara{flex:0 0 58px;scroll-snap-align:center}.tp-col{max-width:46px;height:46px}.tp-col i{width:min(34px,100% - 8px)}}
@media (max-height:460px) and (min-width:561px){.tp{--fig:max(170px,26%);--hueco:clamp(14px,2.4vw,24px)}.tp-op{gap:2px}.tp-cara{flex-basis:54px}.tp-col{height:44px}.tp-nota{font-size:13px;line-height:1.25}}
@media (max-height:350px) and (min-width:561px){.tp-nota{display:none}.tp-cara{flex-basis:44px}.tp-caras{padding-block:4px 2px}}
/* (en una tableta tumbada, las cinco pestañas en euskera dejaban el nombre en una sola letra: van más juntas y el nombre tiene su sitio) */
@media (max-width:1100px) and (orientation:landscape){.tp .pt-der .ms-tab{padding-inline:9px;letter-spacing:.01em;font-size:clamp(13px,3.6vh,14.5px)}}
@media (orientation:portrait){.tp .pt-top{display:flex;flex-wrap:wrap}.tp .pt-der{width:100%}}
@media (max-width:560px){.tp-medio{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:8px}.tp-fila{grid-template-columns:minmax(0,1fr);row-gap:2px}.tp-fila .tp-h{display:flex}.tp-fila .tp-h small{margin:0}.tp-col{max-width:44px;height:44px}}
/* (los ocho colores, siempre en una fila: en un móvil de 360 px el octavo bajaba solo a otra, tres veces, y se comía el sitio del pelotari: no se veía. 28 dic 2026) */
`;
const BOLA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M5.5 7.5c4 1.5 9 1.5 13 0M5.5 16.5c4-1.5 9-1.5 13 0"/></svg>';
const css = () => ponEstilo('ptl-css', CSS);
/** Abre «Tu pelotari». Devuelve una promesa que se cumple al cerrarla: con '' o, si se toca otra de sus pestañas, con la que es. der: las pestañas (game/perfil.js, pestanasTuyo); puntos: lo que
 *  se lee sobre el nombre —tu media y tu nivel—, que puede cambiar con la cara */
export function abrirTuPelotari({ der = '', puntos = null } = {}) {
  css();
  const eu = isEU(), T = (es, e) => (eu ? e : es);
  const r = lgPanel(`${ptCabecera({ a: 'cerrar', atras: T('Volver', 'Itzuli'), kicker: T('Tu pelotari', 'Zure pilotaria'), titulo: '<span class="tp-nom"></span>', der })}
    <div class="pt-medio tp-medio">
      <div class="tp-fig carga"><div class="tp-3d" role="img" aria-label="${T('Tu pelotari, entero, con lo que has elegido', 'Zure pilotaria, osorik, aukeratutakoarekin')}"></div><span class="tp-carga" aria-hidden="true">${BOLA}</span></div>
      <div class="tp-op">
        <fieldset class="tp-b"><legend class="tp-h" data-h="cara"></legend><div class="tp-caras" role="radiogroup" aria-label="${T('Cara', 'Aurpegia')}"></div></fieldset>
        ${[['munecas', T('Color de las muñequeras', 'Eskumuturrekoen kolorea')], ['zapas', T('Color de las zapatillas', 'Zapatilen kolorea')], ['suelas', T('Color de la suela', 'Zolaren kolorea')]].map(([k, t]) => `<div class="tp-fila"><div class="tp-h" data-h="${k}"></div><div class="tp-cols" role="radiogroup" data-cual="${k}" aria-label="${t}"></div></div>`).join('')}
        <p class="tp-nota">${T('Se guarda solo. Gíralo arrastrando.', 'Berez gordetzen da. Biratu arrastatuz.')}</p>
      </div></div>`);
  r.firstElementChild.classList.add('pt-pant', 'aj-hp', 'tp'); r.style.zIndex = '30130';
  const $ = (s) => r.querySelector(s), nom = $('.tp-nom'), caras = $('.tp-caras'), fig = $('.tp-fig');
  // (el 3D llega aparte, y la pantalla ya se puede usar mientras tanto; si aquí no se puede, la figura plana)
  let visor = null, cerrada = false;
  const plano = () => { visor?.suelta(); visor = null; fig.classList.remove('carga', 'listo'); let im = fig.querySelector('.tp-plano'); if (!im) { im = document.createElement('img'); im.className = 'tp-plano'; im.alt = ''; fig.appendChild(im); } const f = figuraDeId(tuAspectoId()); if (f && im.getAttribute('src') !== f) im.src = f; };
  const ponVisor = () => { const m = modeloDeAspecto(tuAspectoId()); if (visor && m) visor.pon(m, detallesTuyos()); else if (fig.querySelector('.tp-plano')) plano(); };
  import('./pelotari3d.js').then(M => { if (cerrada) return; visor = new M.Pelotari3D($('.tp-3d'), { alCargar: () => fig.classList.add('carga'), alListo: () => { fig.classList.remove('carga'); fig.classList.add('listo'); }, alFallar: plano }); ponVisor(); }).catch(e => { console.warn('[tu pelotari] sin 3D', e); if (!cerrada) plano(); });
  const nombre = (c) => (eu ? c.eu : c.es);
  const pinta = () => {
    const id = tuAspectoId(), D = detallesElegidos();
    nom.textContent = nombreTuyo(); if (puntos) $('.pt-tit small').textContent = puntos();
    $('[data-h=cara]').innerHTML = `<b>${T('Cara', 'Aurpegia')}</b><small>${esc(PLANTILLA.find(p => p.id === id)?.name || '')}</small>`;
    caras.innerHTML = PLANTILLA.filter(p => figuraDeId(p.id)).map(p => `<button type="button" class="tp-cara" role="radio" aria-checked="${p.id === id}" data-cara="${p.id}"><i style="background-image:url('${figuraDeId(p.id)}')"></i><span>${esc(p.name)}</span></button>`).join('');
    for (const cual of DETALLES) {
      $(`[data-cual=${cual}]`).innerHTML = COLORES.map(c => `<button type="button" class="tp-col" role="radio" aria-checked="${c.id === D[cual].id}" aria-label="${esc(nombre(c))}" title="${esc(nombre(c))}" data-col="${c.id}" style="--c:${c.ver}"><i></i></button>`).join('');
      $(`[data-h=${cual}]`).innerHTML = `<b>${{ munecas: T('Muñequeras', 'Eskumuturrak'), zapas: T('Zapatillas', 'Zapatilak'), suelas: T('Suela', 'Zola') }[cual]}</b><small>${esc(nombre(D[cual]))}</small>`; }
  };
  // (la cara elegida, a la vista en su fila)
  const aLaVista = () => { const b = caras.querySelector('[aria-checked=true]'); if (b && caras.scrollWidth > caras.clientWidth) caras.scrollTo({ left: b.getBoundingClientRect().left - caras.getBoundingClientRect().left + caras.scrollLeft - caras.clientWidth / 2 + b.offsetWidth / 2 }); };
  pinta(); aLaVista();
  // (tumbado y en el ordenador, el pelotari empieza arriba del todo, a la altura del botón de volver: lo que mide la cabecera)
  const sube = () => { const m = $('.tp-medio').getBoundingClientRect(), t = $('.pt-top').getBoundingClientRect(); fig.style.setProperty('--sube', innerWidth > 560 ? `${Math.max(0, m.top - t.top)}px` : '0px'); };
  sube(); addEventListener('resize', sube);
  return new Promise((res) => {
    const cierra = (que = '') => { removeEventListener('keydown', tecla, true); removeEventListener('resize', sube); cerrada = true; visor?.suelta(); visor = null; lgFuera(r); document.dispatchEvent(new CustomEvent('hp-perfil')); res(que); };
    const tecla = (e) => { if (ventanaEncima() !== r) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); cierra(); } };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => {
      if (e.target.closest('[data-a="cerrar"]')) { cierra(); return; }
      { const p = e.target.closest('[data-pf]'); if (p) { if (p.dataset.pf !== 'tu') cierra(p.dataset.pf); return; } }
      const c = e.target.closest('[data-cara]'), k = e.target.closest('[data-col]'); let foco = '';
      // (la cara: el de la plantilla que eres tú —ui/pelotariFig.js, tuAspectoId— y, en los partidos, con su modelo —pelota/estiloPelotari.js, 'aspecto'—)
      if (c) { const P = profile(); (P.settings ||= {}).pelotari10 = c.dataset.cara; saveProfile(); ponVisor(); foco = `[data-cara="${c.dataset.cara}"]`; }
      else if (k) { const cual = k.closest('[data-cual]').dataset.cual; ponDetalle(cual, k.dataset.col); visor?.detalles(detallesTuyos()); foco = `[data-cual=${cual}] [data-col="${k.dataset.col}"]`; }
      else return;
      pinta(); $(foco)?.focus({ preventScroll: true }); aLaVista();
    });
  });
}
