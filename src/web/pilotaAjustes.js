// LOS AJUSTES DE HERRI PILOTA (9 dic 2026; el autor: «no tenemos puesto una sección de ajustes por si queremos hacer ajustes
// dentro del juego de pilota y que no puedes poner… el móvil como mando. Hay que añadir también esta función que es muy
// importante, es muy versátil y me encanta»; y después: «no olvidarte de facilitar al usuario que pueda instalar el mando en
// el móvil, porque es muy importante y cómodo»). Herri Pilota no tiene el mapa de Herrizherri ni sus Ajustes: estos son los
// de la pelota, en una pantalla de juego como las demás (ui/pantalla.js), con cuatro bloques:
//  · el mando del móvil, lo primero y solo en el ordenador: conectar el móvil (el código QR del mando, mando/mando.js) y los
//    pasos para que la próxima vez se conecte solo con la app Mando, que el móvil ofrece al abrir el mando
//  · el sonido: la música, el volumen y los comentaristas
//  · el juego: el idioma, las repeticiones, dónde van los botones de golpe y cuál va en la esquina, instalar Herri Pilota (no en la app de las tiendas) y «Privacidad y créditos»
//    (web/pilotaLegal.js)
//  · la imagen: la calidad gráfica, los textos grandes y el alto contraste
// Se guarda lo mismo y en el mismo sitio que en los Ajustes de Herrizherri (hub/hub.js): lo que se cambia aquí vale para los dos.
import { ventanaEncima } from '../ui/encima.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera } from '../ui/pantalla.js';
import { profile, saveProfile } from '../game/profile.js';
import { getLang, setLang, isEU } from '../i18n.js';
import { TACTIL } from '../util/tactil.js';
import { accesible, ponAccesible } from '../util/accesible.js';
import { duoElegido, ponDuo, subtitulos, ponSubtitulos } from '../util/comentarios.js';
import { offer, openInstall, instalada } from './install.js';
import { guiaHtml, guiaTitulo, cssGuia } from '../pelota/guia.js';
import { TEXT } from '../pelota/rules.js';
import { clave } from '../util/clave.js';

const AF = typeof __AF__ !== 'undefined' && __AF__;
// (EL ÚLTIMO CIERRE INESPERADO —16 dic 2026; el autor: «El iPhone se reinicia, nada más acabar el partido»—: si la última vez el juego se
// cortó de golpe, en qué paso estaba —util/informe.js, apuntaCorte—, para que el autor pueda mandar una captura de esta pantalla. Sin
// cortes, no sale nada)
const corte = () => { let c = null; try { c = JSON.parse(localStorage.getItem(clave('cortes')) || '[]').at(-1); } catch (e) { /* sin almacenamiento */ }
  if (!c?.lugar) return ''; const eu = isEU(), cu = c.cuando ? new Date(c.cuando).toLocaleString(eu ? 'eu' : 'es', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
  return `<p class="ajh-nota">${eu ? 'Azken itxiera ustekabekoa' : 'Último cierre inesperado'}: ${esc(c.lugar)}${c.t != null ? ` · ${Math.round(c.t)} s` : ''}${c.memoria ? ` · ${c.memoria} MB` : ''}${cu ? ` · ${esc(cu)}` : ''}</p>`; };
// (y la última recarga sola —web/update.js, apuntaRecarga—: por una versión nueva o por una parte del juego que faltaba; así se distingue de un
// cierre del iPhone. 21 dic 2026; el autor: «Se me ha recargado 2 veces al entrar»)
const recarga = () => { let c = null; try { c = JSON.parse(localStorage.getItem(clave('recargas')) || '[]').at(-1); } catch (e) { /* sin almacenamiento */ }
  if (!c?.cuando) return ''; const eu = isEU(), cu = new Date(c.cuando).toLocaleString(eu ? 'eu' : 'es', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  return `<p class="ajh-nota">${eu ? 'Azken birkarga automatikoa' : 'Última recarga sola'}: ${esc(c.motivo || '')} · ${esc(cu)}</p>`; };
const SVG = (d, w = 2.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = {
  mando: SVG('<rect x="2" y="7" width="20" height="11" rx="3.5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="18" cy="14" r="1"/>'),
  sonido: SVG('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  juego: SVG('<circle cx="12" cy="12" r="8.5"/><path d="M5 8c4 1.5 10 1.5 14 0M5 16c4-1.5 10-1.5 14 0"/>'),
  imagen: SVG('<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>'),
  qr: SVG('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>'),
  bajar: SVG('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
};

const CSS = `
.lg-card.aj-hp{gap:clamp(10px,2.6vh,20px)}
/* (los golpes, en dibujos: abrirGuia) */
.ajh-guia{overflow-y:auto;overscroll-behavior:contain;align-content:center;padding-bottom:8px}
/* (los cuatro bloques, iguales y sin huecos: en fila en el ordenador, de dos en dos en el móvil tumbado y uno debajo de otro de pie) */
.ajh-medio{overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:minmax(0,1.3fr) repeat(3,minmax(0,1fr));gap:12px;align-content:stretch;padding-bottom:6px;scrollbar-width:thin}
.ajh-b{min-width:0;display:flex;flex-direction:column;gap:12px;padding:16px 16px 18px;border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.035));box-shadow:inset 0 0 0 1px rgba(255,255,255,.09)}
.ajh-b.mando{background:linear-gradient(160deg,rgba(255,79,200,.2),rgba(138,60,255,.14) 55%,rgba(255,255,255,.04));box-shadow:inset 0 0 0 1px rgba(255,79,200,.38)}
.ajh-h{display:flex;align-items:center;gap:10px;margin:0}
.ajh-h i{flex:none;width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:rgba(255,255,255,.1);color:#fff}.ajh-h i svg{width:22px;height:22px}
.ajh-b.mando .ajh-h i{background:#ff4fc8;color:#1a0526}
.ajh-h b{font:400 clamp(20px,4.6vh,26px)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.02em}
.ajh-lead{margin:0;color:#e8e0ff;font:500 15px/1.35 var(--f-body,system-ui),sans-serif}
.ajh-pasos{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;counter-reset:p}
.ajh-pasos li{display:grid;grid-template-columns:28px minmax(0,1fr);gap:10px;align-items:start;counter-increment:p}
.ajh-pasos li::before{content:counter(p);width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.12);font:800 14px/1 var(--f-cond,'MZ Cond'),sans-serif}
.ajh-pasos b{display:block;font:800 16px/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.02em;text-transform:uppercase}
.ajh-pasos small{display:block;margin-top:2px;color:#cfc3ea;font:400 13px/1.35 var(--f-body,system-ui),sans-serif}
.ajh-bt{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 20px;border:0;border-radius:10px;cursor:pointer;text-decoration:none;color:#fff;background:rgba(255,255,255,.12);font:800 17px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;-webkit-tap-highlight-color:transparent;transition:filter .15s,transform .12s}
.ajh-bt svg{width:20px;height:20px}.ajh-bt:hover{filter:brightness(1.12)}.ajh-bt:active{transform:scale(.98)}
.ajh-bt.go{background:linear-gradient(100deg,#d0189f 0%,#a51ee0 55%,#6a2ff0 100%);box-shadow:0 8px 22px rgba(194,28,255,.35)}
.ajh-bt:focus-visible{outline:3px solid #fff;outline-offset:2px}
.ajh-nota{margin:0;color:#b9a9e6;font:400 13px/1.35 var(--f-body,system-ui),sans-serif}
/* (si el nombre y el desplegable no caben en una línea —un bloque estrecho, el móvil tumbado—, el desplegable baja entero a la
   siguiente: nunca cortado) */
.ajh-fila{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;min-height:40px}
.ajh-fila>span{flex:1 1 96px;min-width:0;font:700 15px/1.2 var(--f-body,system-ui),sans-serif;color:#fff}
.ajh-fila select{flex:0 1 auto;max-width:100%;min-height:38px;padding:0 30px 0 12px;border-radius:9px;border:1px solid rgba(255,255,255,.2);color:#fff;font:600 14px/1 var(--f-body,system-ui),sans-serif;
  background:rgba(12,6,30,.7) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='3' stroke-linecap='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 9px center/14px;-webkit-appearance:none;appearance:none}
.ajh-fila select option{background:#1a0b38;color:#fff}
.ajh-fila input[type=range]{flex:0 1 58%;min-width:0;accent-color:#ff4fc8}
.ajh-sw{flex:none;position:relative;width:52px;height:30px;margin:0;-webkit-appearance:none;appearance:none;border-radius:999px;background:rgba(255,255,255,.18);cursor:pointer;transition:background .15s}
.ajh-sw::after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35);transition:transform .18s}
.ajh-sw:checked{background:#ff4fc8}.ajh-sw:checked::after{transform:translateX(22px)}
.ajh-sw:focus-visible,.ajh-fila select:focus-visible{outline:3px solid #fff;outline-offset:2px}
.ajh-hecho svg{flex:none;width:20px;height:20px}.ajh-hecho{display:inline-flex;align-items:center;gap:6px;color:#8ff0c0;font:800 15px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase}
@media (max-width:1100px) and (orientation:landscape){.ajh-medio:not(.tres){grid-template-columns:repeat(2,minmax(0,1fr));align-content:start}}
.ajh-medio.tres{grid-template-columns:repeat(3,minmax(0,1fr))}
@media (orientation:portrait){.ajh-medio,.ajh-medio.tres{grid-template-columns:minmax(0,1fr);align-content:start}}
@media (max-height:460px){.ajh-b{padding:12px 12px 14px;gap:9px}.ajh-lead{font-size:14px}.ajh-pasos{gap:7px}.ajh-pasos b{font-size:15px}.ajh-h i{width:32px;height:32px}}
`;
let puesto = false;
const css = () => { if (puesto) return; puesto = true; const st = document.createElement('style'); st.textContent = CSS + cssGuia; document.head.appendChild(st); };

/** Abre los Ajustes de Herri Pilota. Devuelve una promesa que se cumple al cerrarlos. */
export function abrirAjustesPilota() {
  css();
  const eu = isEU(), S = profile().settings, A = accesible(), T = (es, e) => (eu ? e : es);
  const sw = (id, on, txt) => `<label class="ajh-fila"><span>${txt}</span><input type="checkbox" class="ajh-sw" id="${id}" ${on ? 'checked' : ''}></label>`;
  const sel = (id, txt, ops) => `<label class="ajh-fila"><span>${txt}</span><select id="${id}">${ops.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`;
  let repe = true; try { repe = localStorage.getItem(clave('pelota-repe')) !== '0'; } catch (e) { /* sin guardado */ }
  // EL MANDO: conectar el móvil y, para la próxima vez, la app Mando
  // (solo en el ordenador: en el móvil se juega con el dedo y el mando no hace falta; el autor, 9 dic 2026: «si abrimos la
  // aplicación desde el móvil no hace falta que aparezca el mando móvil, solo cuando abrimos en la versión desktop». La app
  // Mando se instala desde el propio mando, al escanear el código: el móvil la ofrece)
  const mando = AF || TACTIL || (typeof __TIENDA__ !== 'undefined' && __TIENDA__) ? '' : `<section class="ajh-b mando"><h3 class="ajh-h"><i>${ICO.mando}</i><b>${T('El móvil, de mando', 'Mugikorra, aginte')}</b></h3>
        <p class="ajh-lead">${T('Juega aquí, en el ordenador o en la tele, con tu móvil como mando, por la wifi de casa.', 'Jokatu hemen, ordenagailuan edo telebistan, mugikorra aginte gisa erabilita.')}</p>
        <ol class="ajh-pasos"><li><div><b>${T('Pulsa «Conectar el móvil»', 'Sakatu «Konektatu mugikorra»')}</b><small>${T('Sale un código QR en la pantalla', 'QR kode bat agertuko da')}</small></div></li>
          <li><div><b>${T('Escanéalo con la cámara del móvil', 'Eskaneatu mugikorraren kamerarekin')}</b><small>${T('Se abre el mando, sin instalar nada', 'Agintea irekiko da, ezer instalatu gabe')}</small></div></li>
          <li><div><b>${T('Instala la app Mando', 'Instalatu Aginte aplikazioa')}</b><small>${T('El móvil te la ofrece al abrir el mando: la próxima vez se conecta sola y ocupa toda la pantalla', 'Mugikorrak eskainiko dizu: hurrengoan bakarrik konektatuko da')}</small></div></li></ol>
        <button type="button" class="ajh-bt go" data-aj="mando">${ICO.qr}${T('Conectar el móvil', 'Konektatu mugikorra')}</button>
        <p class="ajh-nota">${T('Un mando de consola también vale: conéctalo y pulsa cualquier botón.', 'Kontsolako aginte batek ere balio du.')}</p></section>`;
  const inst = (typeof __TIENDA__ !== 'undefined' && __TIENDA__) ? '' : offer() ? `<button type="button" class="ajh-bt" data-aj="instalar">${ICO.bajar}${T('Instalar Herri Pilota', 'Instalatu Herri Pilota')}</button>`
    : instalada() ? `<span class="ajh-hecho">${SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 3)}${T('Herri Pilota ya está instalado', 'Herri Pilota instalatuta dago')}</span>` : '';
  const r = lgPanel(`${ptCabecera({ a: 'cerrar', atras: T('Volver', 'Itzuli'), kicker: 'Herri Pilota', titulo: T('Ajustes', 'Ezarpenak') })}
    <div class="pt-medio ajh-medio${mando ? '' : ' tres'}">${mando}
      <section class="ajh-b"><h3 class="ajh-h"><i>${ICO.sonido}</i><b>${T('Sonido', 'Soinua')}</b></h3>
        ${sw('ajMus', S.music !== false, T('Música', 'Musika'))}
        <label class="ajh-fila"><span>${T('Volumen', 'Bolumena')}</span><input type="range" id="ajVol" min="0" max="1" step="0.05" value="${S.volume ?? 1}"></label>
        ${sel('ajCom', T('Comentarios', 'Iruzkinak'), [['duo', T('Mikel y Edurne', 'Mikel eta Edurne')], ['hombre', T('Solo Mikel', 'Mikel bakarrik')], ['mujer', T('Solo Edurne', 'Edurne bakarrik')], ['no', T('Sin comentarios', 'Iruzkinik gabe')]])}
        ${sw('ajSub', subtitulos(), T('Subtítulos de los comentarios', 'Iruzkinen azpitituluak'))}</section>
      <section class="ajh-b"><h3 class="ajh-h"><i>${ICO.juego}</i><b>${T('Juego', 'Jokoa')}</b></h3>
        ${sel('ajLang', T('Idioma', 'Hizkuntza'), [['es', 'Castellano'], ['eu', 'Euskara']])}
        ${sw('ajRepe', repe, T('Repeticiones de los mejores tantos', 'Tanto onenen errepikapenak'))}
        ${TACTIL ? sel('ajLado', T('Botones de golpe', 'Kolpe-botoiak'), [['0', T('A la derecha', 'Eskuinean')], ['1', T('A la izquierda', 'Ezkerrean')]]) : ''}
        ${TACTIL || mando ? sel('ajEsq', T('Botón de la esquina', 'Izkinako botoia'), [['esprint', T('Esprint', 'Esprinta')], ['golpe', T('Golpe', 'Kolpea')]]) : ''}
        <button type="button" class="ajh-bt" data-aj="perfiles">${T('Perfiles: ¿quién juega?', 'Profilak: nork jokatuko du?')}</button>
        <button type="button" class="ajh-bt" data-aj="pelotari">${T('Tu pelotari: cara, muñequeras y zapatillas', 'Zure pilotaria: aurpegia, eskumuturrekoak eta zapatilak')}</button>
        <button type="button" class="ajh-bt" data-aj="guia">${guiaTitulo(eu)}</button>
        ${inst}
        <button type="button" class="ajh-bt" data-aj="legal">${T('Privacidad y créditos', 'Pribatutasuna eta kredituak')}</button></section>
      <section class="ajh-b"><h3 class="ajh-h"><i>${ICO.imagen}</i><b>${T('Imagen', 'Irudia')}</b></h3>
        ${sel('ajQ', T('Calidad gráfica', 'Kalitate grafikoa'), [['auto', T('Automática', 'Automatikoa')], ['low', T('Baja (más fluida)', 'Baxua (arinagoa)')], ['mid', T('Media', 'Ertaina')], ['high', T('Alta', 'Altua')]])}
        ${sw('ajGr', !!A.grandes, T('Textos grandes', 'Testu handiak'))}
        ${sw('ajCo', !!A.contraste, T('Alto contraste', 'Kontraste handia'))}
        <p class="ajh-nota">${T('La calidad gráfica cambia al volver a abrir el juego.', 'Kalitate grafikoa jokoa berriro irekitzean aldatuko da.')}</p>${corte()}${recarga()}</section>
    </div>`);
  r.firstElementChild.classList.add('pt-pant', 'aj-hp');
  r.style.zIndex = '30100';   // (también encima de la portada de Herri Pilota, #hp-inicio, a 30 050)
  const $ = (s) => r.querySelector(s);
  const aplica = () => { saveProfile(); window.__hub?.onSettings?.(S); };
  $('#ajMus').onchange = (e) => { S.music = e.target.checked; aplica(); };
  $('#ajVol').oninput = (e) => { S.volume = +e.target.value; aplica(); };
  $('#ajCom').value = duoElegido(); $('#ajCom').onchange = (e) => ponDuo(e.target.value);
  $('#ajSub').onchange = (e) => ponSubtitulos(e.target.checked);
  $('#ajLang').value = getLang() === 'es' ? 'es' : 'eu'; $('#ajLang').onchange = (e) => setLang(e.target.value);
  $('#ajRepe').onchange = (e) => { try { localStorage.setItem(clave('pelota-repe'), e.target.checked ? '1' : '0'); } catch (er) { /* sin guardado */ } };
  if ($('#ajLado')) { let z = '0'; try { z = localStorage.getItem(clave('pelota-zurda')) === '1' ? '1' : '0'; } catch (e) { /* a la derecha */ }
    $('#ajLado').value = z; $('#ajLado').onchange = (e) => { try { localStorage.setItem(clave('pelota-zurda'), e.target.value); } catch (er) { /* sin guardado */ } }; }
  // (EL BOTÓN DE LA ESQUINA —22 dic 2026; el autor: «Quiero probar, en vez del botón de golpe, que ese sea el botón de sprint» y, esa noche, «quiero que
  // sprint esté… donde el golpe, y donde pone sprint, que sea golpe»—: ESPRINT, con GOLPE encima, de serie; o GOLPE, como estaba antes. Vale para los
  // botones de la pantalla —pelota/hud.js, .esq-esp— y para los del móvil de mando —mando/contextos.js—)
  if ($('#ajEsq')) { let q = 'esprint'; try { q = localStorage.getItem(clave('pelota-esquina')) === 'golpe' ? 'golpe' : 'esprint'; } catch (e) { /* de serie */ }
    $('#ajEsq').value = q; $('#ajEsq').onchange = (e) => { try { localStorage.setItem(clave('pelota-esquina'), e.target.value); } catch (er) { /* sin guardado */ } }; }
  $('#ajQ').value = S.quality || 'auto'; $('#ajQ').onchange = (e) => { S.quality = e.target.value === 'auto' ? null : e.target.value; S.qualityAuto = false; delete S.slowPc; saveProfile(); };
  $('#ajGr').onchange = (e) => ponAccesible('grandes', e.target.checked);
  $('#ajCo').onchange = (e) => ponAccesible('contraste', e.target.checked);
  return new Promise((res) => {
    const cierra = () => { removeEventListener('keydown', tecla, true); lgFuera(r); res(); };
    const tecla = (e) => { if (e.key === 'Escape' && ventanaEncima() === r && !document.querySelector('.mnd-ov')) { e.stopImmediatePropagation(); e.preventDefault(); cierra(); } };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a="cerrar"], [data-aj]'); if (!b) return;
      if (b.dataset.a === 'cerrar') { cierra(); return; }
      if (b.dataset.aj === 'mando') import('../mando/mando.js').then(m => m.abrirMando());
      else if (b.dataset.aj === 'legal') import('./pilotaLegal.js').then(m => m.abrirLegalPilota());
      else if (b.dataset.aj === 'pelotari') import('./pilotaPelotari.js').then(m => m.abrirTuPelotari());   // (crea tu pelotari: web/pilotaPelotari.js)
      else if (b.dataset.aj === 'perfiles') import('./pilotaPerfiles.js').then(m => m.abrirPerfilesPilota());   // (varios perfiles en el mismo aparato: web/pilotaPerfiles.js)
      else if (b.dataset.aj === 'guia') abrirGuia(eu);
      else if (b.dataset.aj === 'instalar') openInstall(r, { nombre: 'Herri Pilota', icono: './pilota/portada-180.png', url: './herri-pilota/', texto: T('Pelota a mano: campeonatos y frontones míticos', 'Esku pilota: txapelketak eta frontoi mitikoak') });
    });
  });
}
/** Cómo se golpea, en dibujos (pelota/guia.js), en su pantalla */
function abrirGuia(eu) {
  const r = lgPanel(`${ptCabecera({ a: 'cerrar', atras: eu ? 'Itzuli' : 'Volver', kicker: 'Herri Pilota', titulo: guiaTitulo(eu) })}<div class="pt-medio ajh-guia">${guiaHtml((eu ? TEXT.eu : TEXT.es), { eu, touch: TACTIL })}</div>`);
  r.firstElementChild.classList.add('pt-pant', 'aj-hp'); r.style.zIndex = '30110';
  const cierra = () => { removeEventListener('keydown', tecla, true); lgFuera(r); }, tecla = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); cierra(); } };
  addEventListener('keydown', tecla, true); r.addEventListener('click', (e) => { if (e.target.closest('[data-a="cerrar"]')) cierra(); });
}
