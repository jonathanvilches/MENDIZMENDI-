// EL PANEL DEL MANDO EN EL MÓVIL: lo que se ve. Qué móvil entra y cuándo lo decide mando.js; aquí se pinta lo que él cuenta y se le dice qué se ha tocado.
import { isEU } from '../i18n.js';
import { el } from '../util/html.js';
import { PILOTA } from '../util/clave.js';
import { TACTIL } from '../util/tactil.js';
import './mando.css';

let caja = null, dibujado = '', pill = null, cierra = null;
/** La ventana abierta (el panel o la pregunta), o null */
export const panel = () => caja;
// (y con el «Atrás» del mando: era el único sitio donde no hacía nada. 28 dic 2026)
const teclas = (e) => { if (e.key === 'Escape' && (e.isTrusted || PILOTA)) { e.stopImmediatePropagation(); cierra(); } };
function pon(html, alCerrar) { quitaPanel(); cierra = alCerrar; caja = el(html); document.body.appendChild(caja); addEventListener('keydown', teclas, true); return caja; }
export function quitaPanel() { caja?.remove(); caja = null; dibujado = ''; removeEventListener('keydown', teclas, true); }

/** Con un móvil cortado en pleno partido, el panel solo dice de quién es */
const seCorta = (quien) => { const n = quien === '-' ? '' : quien.replace(/[<>&"]/g, ''); return isEU() ? (n ? `Mugikorra eten da: ${n}` : 'Zure mugikorra eten da') : n ? `Se ha cortado el móvil de ${n}` : 'Se ha cortado tu móvil'; };
/** Abre el panel. haz: { falta, cierra, mano, si, no, olvida } */
export function abrePanel(haz) {
  const T = haz.falta ? [' data-notr', seCorta(haz.falta), isEU() ? 'Partida geldirik dago. Ez bada bakarrik itzultzen, irakurri berriro kodea.' : 'El partido espera. Si no vuelve solo, que lea otra vez el código.'] : TACTIL ? ['', 'Conecta otro móvil', 'Hace de mando. Vale cualquiera, sin instalar nada.'] : ['', 'Conecta tu móvil', 'Tu móvil hace de mando. Vale cualquiera, sin instalar nada.'];   // (el juego, en un móvil que se ve en la tele: el mando es otro)
  const o = pon(`<div class="mnd-ov" role="dialog" aria-modal="true" aria-label="Mando en el móvil"><div class="mnd-card">
    <h2${T[0]}>${T[1]}</h2><p class="mnd-lead"${T[0]}>${T[2]}</p>
    <p class="mnd-dos" hidden>Uno contra uno: los dos móviles leen este mismo código.</p>
    <div class="mnd-qr wait" role="img" aria-label="Código QR del mando"></div>
    <ol class="mnd-pasos"><li><b>${TACTIL ? 'Abre la cámara del otro móvil' : 'Abre la cámara del móvil'}</b><span>y apunta al código. Con internet; mejor, en la misma wifi.</span></li>
      <li><b>¿No puede leerlo?</b><button type="button" class="mnd-ver" data-mano>Escribir un código</button><span class="mnd-mano" hidden>En el móvil abre <span class="mnd-url" data-notr></span> y escribe:</span><span class="mnd-code" data-notr hidden></span></li>
      <li><b>Móvil en horizontal y ¡a jugar!</b><span>Para no repetirlo, instala la app «Mando» en el móvil: la próxima vez se conecta sola.</span></li></ol>
    <div class="mnd-pide" role="alertdialog" aria-labelledby="mndNumT" hidden><p id="mndNumT">¿Sale este número en tu móvil?</p><strong class="mnd-num" data-notr></strong><div class="mnd-bts"><button type="button" data-no>No</button><button type="button" class="go" data-si>Sí, es mi móvil</button></div></div>
    <p class="mnd-est" role="status"><i></i><span></span></p>
    <details class="mnd-det"><summary>Estado de la conexión</summary><p class="mnd-vias" data-notr aria-label="Servidores"></p></details>
    <div class="mnd-bts mnd-pie"><button type="button" data-off hidden></button><button type="button" class="go" data-close>Cerrar</button></div></div></div>`, haz.cierra);
  o.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (e.target === o || b?.matches('[data-close]')) haz.cierra(); else if (b?.matches('[data-mano]')) haz.mano(); else if (b?.matches('[data-si]')) haz.si(); else if (b?.matches('[data-no]')) haz.no(); else if (b?.matches('[data-off]')) haz.olvida();
  });
}
const DICE = {
  prep: 'Preparando el código…', espera: 'Esperando al móvil…', llama: 'El móvil ha llamado: conectando…', ok: '¡Mando conectado!', relevo: '¡Mando conectado! Va por internet.', caido: 'El móvil se ha desconectado. Al abrir otra vez su mando, vuelve solo.',
  mal: 'No consigo conectar con el móvil. Lo vuelvo a intentar…', sinRed: 'Sin internet. El móvil lo necesita para conectarse; el resto del juego funciona igual.', los2: '¡Los dos móviles, conectados!', falta2: 'Primer móvil conectado. Falta el segundo: que lea este mismo código.', nada: '',
};
/** Pinta el panel con lo que hay. d: { url, corta, code, numero, estado, relevo, dos, dosOk, falta, conocidos, caminos } */
export function pintaPanel(d) {
  const o = caja; if (!o || o.classList.contains('mnd-of')) return; const $ = (s) => o.querySelector(s), pon1 = (s, t) => { const n = $(s); if (n.textContent !== t) n.textContent = t; };
  if (dibujado !== d.url) { dibujado = d.url; import('qrcode-generator').then(({ default: qrcode }) => { if (dibujado !== d.url || caja !== o) return; const q = qrcode(0, 'M'); q.addData(d.url); q.make(); const n = $('.mnd-qr'); n.innerHTML = q.createSvgTag({ cellSize: 6, margin: 0, scalable: true }); n.classList.remove('wait'); }); }
  $('[data-mano]').hidden = !!d.code; $('.mnd-mano').hidden = $('.mnd-code').hidden = !d.code; pon1('.mnd-url', d.corta.replace(/^https?:\/\//, '')); pon1('.mnd-code', d.code);
  // (con un número que comparar, solo eso: es lo que hay que mirar)
  const pide = !!d.numero, antes = o.classList.contains('pregunta'); o.classList.toggle('pregunta', pide); $('.mnd-pide').hidden = !pide; if (pide) { pon1('.mnd-num', d.numero); if (!antes) $('[data-no]').focus({ preventScroll: true }); }
  const ok = d.estado === 'ok', sinRed = navigator.onLine === false && !ok, espera = d.falta && d.estado !== 'mal', k = sinRed ? 'sinRed' : espera ? 'espera' : ok && d.dos ? (d.dosOk ? 'los2' : 'falta2') : ok && d.relevo ? 'relevo' : d.estado;
  $('.mnd-est').className = 'mnd-est' + (sinRed || (!espera && /^(mal|caido)$/.test(d.estado)) ? ' mal' : ok && !espera ? ' ok' : ''); pon1('.mnd-est span', DICE[k]); $('.mnd-dos').hidden = !d.dos || d.falta;
  // (los servidores con que se presentan el ordenador y el móvil: cuáles contestan, para saber qué pasa si no conecta)
  $('.mnd-vias').innerHTML = d.caminos.map(([n, e]) => `<span class="${e}">${n}</span>`).join('');
  const n = d.conocidos, b = $('[data-off]'); b.hidden = !n; const t = n > 1 ? (isEU() ? `Ahaztu ${n} mugikorrak` : `Olvidar los ${n} móviles`) : 'Olvidar este móvil'; b.toggleAttribute('data-notr', n > 1); if (n && b.dataset.n !== String(n)) { b.dataset.n = n; b.textContent = t; }
}
/** El aviso de abajo, «Mando del móvil»: se está esperando a uno conocido. Solo si se ha abierto el panel alguna vez */
export function aviso(ver, abre) {
  if (!pill) { if (!caja || caja.classList.contains('mnd-of')) return; pill = el('<button type="button" class="mnd-pill" hidden><i></i><span>Mando del móvil</span></button>'); pill.onclick = abre; document.body.appendChild(pill); }
  pill.hidden = !ver;
}

/** La pregunta del principio: ¿juegas con el móvil de mando? haz: { si, nunca } */
export function abreOferta(haz) {
  const o = pon(`<div class="mnd-ov mnd-of" role="dialog" aria-modal="true" aria-labelledby="mndOfT" tabindex="-1"><div class="mnd-card">
    <div class="mnd-of-ico" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="13" width="40" height="22" rx="5"/><path d="M14 20v8M10 24h8"/><circle cx="32" cy="21.5" r="1.6" fill="currentColor" stroke="none"/><circle cx="37" cy="26.5" r="1.6" fill="currentColor" stroke="none"/><path d="M41 19v10" stroke-width="2" opacity=".55"/></svg></div>
    <div class="mnd-of-tx"><small>Antes de jugar</small><h2 id="mndOfT">¿Juegas con el móvil de mando?</h2>
      <p class="mnd-lead">Tu móvil puede ser el mando del juego: escaneas un código con la cámara y se conecta por la wifi, sin instalar nada.</p></div>
    <div class="mnd-bts mnd-pie"><button type="button" class="mnd-nunca" data-nunca>No volver a preguntar</button><button type="button" data-close>Ahora no</button><button type="button" class="go" data-si>Conectar el móvil</button></div></div></div>`, quitaPanel);
  o.addEventListener('click', (e) => {
    if (e.target.closest('[data-si]')) haz.si(); else if (e.target.closest('[data-nunca]')) haz.nunca(); else if (e.target.closest('[data-close]')) quitaPanel();
    // (EL TOQUE EN «JUGAR» NO SE PIERDE —auditoría del 27 dic 2026—: la pregunta sale sola a los pocos segundos de abrir la portada, y a quien justo entonces iba a pulsar «Jugar» el
    // toque le caía en el velo: cerraba la pregunta y no jugaba. Tocar fuera sigue cerrándola; y si debajo estaba «Jugar», lo pulsa)
    else if (e.target === o) { quitaPanel(); document.elementFromPoint(e.clientX, e.clientY)?.closest('.hp-jugar')?.click(); }
  });
  o.focus({ preventScroll: true });   // (el foco, en la ventana: sin el anillo blanco en el botón)
}
