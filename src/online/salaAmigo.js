// LA SALA DEL PARTIDO CONTRA UN AMIGO, CADA UNO EN SU CASA (28 dic 2026; el autor: «me gustaría que también se pudiera jugar online», «prueba lo del partido online contra un
// amigo»). El que invita abre la sala y manda el enlace —o dice el código, de diez letras y números—; el otro lo abre y ya está dentro, sin cuenta ni instalar nada. Cuando se ven los
// dos, «Jugar» lo pulsa el que ha invitado. El mismo cartel que el uno contra uno con dos móviles (game/salaDos.js): cada uno en su lado, en el centro el VS o el código, y abajo lo que toca hacer.
//  · Lo que se dicen: el nombre, la cara y los colores de su pelotari. Nada más: ni correo, ni dónde están, ni nada del perfil.
//  · Lo que llega del otro no se cree sin mirarlo: el nombre, sin signos y corto; la cara, una de las del juego.
//  · Los dos juegan con las mismas cualidades: gana quien juega mejor, no quien lleva más partidos.
import { ventanaEncima } from '../ui/encima.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera, ptPie } from '../ui/pantalla.js';
import { fondo } from '../pelota/cartel.js';
import { isEU } from '../i18n.js';
import { perfiles } from '../util/clave.js';
import { nombreTuyo, PLANTILLA } from '../ui/pelotariFig.js';
import { figuraDeId, caraTuya } from '../pelota/estiloPelotari.js';
import { cssSala, encajaNombres } from '../game/salaDos.js';
import { LETRAS } from '../mando/cifra.js';
import { Linea } from './conexion.js';
import { enlaceDe } from './enlace.js';
import { PartidoOnline, PROTO } from './partidoOnline.js';
import { ponEstilo } from '../ui/estilo.js';

const CSS = `
.sa .sd-info{grid-template-rows:auto auto auto}
.sa .sd-fig.falta img{filter:brightness(0) opacity(.42)}
.sa .ancho .sd-centro{width:clamp(180px,27cqw,380px)}
.sa-cod{display:flex;flex-direction:column;font:400 clamp(34px,min(21cqh,6.6cqw),92px)/1.04 var(--f-display,'MZ Display'),sans-serif;letter-spacing:.1em;margin-right:-.1em;text-align:center;color:#fff;text-shadow:0 3px 18px rgba(8,2,24,.6);user-select:text;-webkit-user-select:text}
.sa-k{font:700 clamp(13px,min(4.6cqh,1.8cqw),19px)/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.12em;text-transform:uppercase;text-align:center;color:#f1e9ff}
.sa-in{width:100%;min-height:clamp(52px,16cqh,76px);padding:0 10px;border:0;border-radius:14px;background:#fff;color:#1b0b3a;text-align:center;text-transform:uppercase;font:400 clamp(24px,min(11cqh,2.7cqw),38px)/1 var(--f-display,'MZ Display'),sans-serif;letter-spacing:.05em}
.sa-in::placeholder{color:#8d80a8}.sa-in:focus-visible{outline:3px solid #ff8fdc;outline-offset:0}
.sa-que{margin:0;text-align:center;text-wrap:balance;color:#fff;font:700 clamp(17px,min(7.5cqh,2.3cqw),27px)/1.25 var(--f-cond,'MZ Cond'),sans-serif}
.sa-que.mal{color:#ffd36a}
@container (max-aspect-ratio:19/10){.sa .ancho .sd-fig{max-height:58cqw}}
/* (de pie, el código y lo que hay que escribir, en su renglón, debajo de los dos) */
@container (max-width:600px) and (max-aspect-ratio:19/10){.sa .sd-ring.ancho{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;row-gap:clamp(14px,4cqh,34px)}.sa .ancho .sd-centro{grid-area:2/1/3/3;width:100%}.sa .ancho .sd-j.dos{grid-area:1/2}.sa-cod{flex-direction:row;gap:.35em;font-size:11cqw}.sa-in{max-width:340px;font-size:30px}.sa-k{font-size:15px}.sa-que{font-size:20px}}
/* (de pie, los dos botones del pie se reparten el ancho: «Tengo un código» se partía en dos líneas) */
@media (orientation:portrait) and (max-width:600px){.sa .pt-acc .lg-btn,.sa .pt-acc .lg-btn.go{flex:1 1 auto;padding-inline:14px;white-space:nowrap}}
`;
const css = () => { cssSala(); ponEstilo('sa-css', CSS); };
// (el código, de cinco en cinco: así se lee, se dice y se escribe mejor)
const CODIGO = new RegExp(`^[${LETRAS}]{10}$`), solo = (v) => String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 10), enGrupos = (v) => v.slice(0, 5) + (v.length > 5 ? '-' + v.slice(5) : '');
const letras = (v, n = 16) => String(v || '').replace(/[^a-z]/g, '').slice(0, n);
/** La carta que manda el otro, limpia */
export function limpia(m) {
  const nombre = String(m?.n || '').replace(/[<>&"'`\\\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim();
  return { nombre: nombre || (isEU() ? 'Laguna' : 'Tu amigo'), aspecto: PLANTILLA.some(p => p.id === m?.a) ? m.a : 'unai', munecas: letras(m?.m), zapas: letras(m?.z), suelas: letras(m?.s) };
}
const miCarta = () => { const p = perfiles().find(x => x.activo) || {}; return { t: 'hola', p: PROTO, n: nombreTuyo().slice(0, 14), a: caraTuya(), m: p.munecas || '', z: p.zapas || '', s: p.suelas || '' }; };
const compartir = async (url, T) => {
  const texto = T('Te reto a un partido de pelota en Herri Pilota. Entra aquí:', 'Pilota partida bat jokatu nahi duzu Herri Pilotan? Sartu hemen:');
  if (navigator.share) { try { await navigator.share({ title: 'Herri Pilota', text: texto, url }); return 'enviado'; } catch (e) { if (e?.name === 'AbortError') return ''; } }
  try { await navigator.clipboard.writeText(url); return 'copiado'; } catch (e) { return 'mano'; }
};

/**
 * La sala. donde: el frontón del que invita ({ k: 'labrit' } o { k: 'cubierto', id }), con su nombre (lugar); tantos: a cuántos; enlace: su secreto, si se ha llegado con uno.
 * Devuelve null si se sale, o { red, otro, donde, tantos }: red, el partido a distancia (partidoOnline.js), ya con la línea abierta.
 */
export function salaAmigo({ donde, lugar = '', tantos = 12, enlace = '' }) {
  css(); const eu = isEU(), T = (es, e) => (eu ? e : es), yo = { nombre: nombreTuyo(), aspecto: caraTuya() };
  const r = lgPanel(`${ptCabecera({ a: 'cerrar', atras: T('Volver', 'Itzuli'), kicker: 'Herri Pilota', titulo: T('Contra un amigo', 'Lagun baten aurka') })}
    <div class="pt-medio sd-medio"><div class="sd-ring">
      ${['uno', 'dos'].map(q => `<div class="sd-j ${q}"><div class="sd-fig"><img alt="" decoding="async"></div><div class="sd-info"><em></em><b></b><span class="sd-est"></span></div></div>`).join('<div class="sd-centro" data-f="centro"></div>')}
    </div></div>
    ${ptPie({ info: '<div class="c3-que"><b class="sd-tit"></b><span class="sd-nota"></span></div>' })}`);
  r.classList.add('sd-raiz', 'sa'); r.insertAdjacentHTML('afterbegin', fondo('azul', 'rojo')); r.querySelector('.lg-card').classList.add('pt-pant', 'aj-hp', 'sd'); r.style.zIndex = '30110';
  const $ = (s) => r.querySelector(s), J1 = $('.sd-j.uno'), J2 = $('.sd-j.dos'), centro = $('[data-f=centro]'), pie = $('.pt-acc'), tit = $('.sd-tit'), nota = $('.sd-nota');
  let fase = 'elige', L = null, otro = null, otraVersion = false, aviso = '', hecho = false, repite = 0;
  return new Promise((res) => {
    const tecla = (e) => { if (ventanaEncima() !== r) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); atras(); } };
    const fin = (v) => { if (hecho) return; hecho = true; clearInterval(repite); removeEventListener('keydown', tecla, true); removeEventListener('resize', encaja); lgFuera(r); res(v); };
    const suelta = () => { clearInterval(repite); if (L) { L.alCambiar = L.alHablar = () => { }; L.cierra(); } L = null; otro = null; otraVersion = false; aviso = ''; };
    // («Volver», un paso cada vez: de la sala abierta a elegir, y de elegir al menú)
    const atras = () => { if (fase === 'elige') { fin(null); return; } suelta(); fase = 'elige'; pinta(); };
    const abre = (sede, code = '', secreto = '') => {
      suelta(); fase = sede ? 'invita' : 'entra';
      L = new Linea({ sede, code, secreto, alHablar: oye, alCambiar: (e) => { if (e === 'ok') { saluda(); } else if (e !== 'caido') { if (e === 'adios') aviso = 'adios'; } if (e === 'espera' || e === 'caido' || e === 'adios') otro = null; pinta(); } });
      L.abre().catch((e) => { console.warn('[amigo]', e); aviso = 'mal'; pinta(); }); pinta();
    };
    // (la carta de cada uno, hasta que se tienen las dos: por el saludo, un mensaje se puede perder)
    const saluda = () => { aviso = ''; L.manda(miCarta()); clearInterval(repite); repite = setInterval(() => { if (!L || L.estado !== 'ok') return; if (otro) { clearInterval(repite); return; } L.manda({ ...miCarta(), otra: 1 }); }, 1500); };
    const oye = (m) => {
      if (m.t === 'hola') { if (m.p !== PROTO) { otraVersion = true; pinta(); return; } const antes = otro; otro = limpia(m); if (!antes || m.otra) L.manda(miCarta0()); pinta(); }
      else if (m.t === 'juega' && !L.sede && otro) { L.manda({ t: 'voy' }); entra({ donde: m.v?.k === 'cubierto' && /^[a-z0-9-]{2,40}$/.test(m.v.id || '') ? { k: 'cubierto', id: m.v.id } : { k: 'labrit' }, tantos: Math.max(3, Math.min(22, Math.round(+m.g) || 12)), semilla: (+m.x || 1) >>> 0 }); }
      else if (m.t === 'voy' && L.sede && fase === 'empieza') entra({ donde, tantos, semilla: L.semilla });
    };
    const miCarta0 = () => { const c = miCarta(); delete c.otra; return c; };
    const entra = (d) => { const linea = L, suya = otro; L = null; clearInterval(repite); linea.alCambiar = linea.alHablar = () => { }; fin({ red: new PartidoOnline({ linea, otro: suya, semilla: d.semilla }), otro: suya, donde: d.donde, tantos: d.tantos }); };
    const empieza = () => { if (!L?.sede || !otro || L.estado !== 'ok') return; fase = 'empieza'; L.semilla = crypto.getRandomValues(new Uint32Array(1))[0]; const dice = () => L?.manda({ t: 'juega', v: donde, g: tantos, x: L.semilla }); clearInterval(repite); dice(); let n = 0; repite = setInterval(() => { if (!L || fase !== 'empieza') return; if (++n > 8 || L.estado !== 'ok') { clearInterval(repite); fase = 'invita'; pinta(); return; } dice(); }, 1000); pinta(); };
    const encaja = () => { encajaNombres(J1.parentElement); };
    const lado = (J, col, quien, rot, est, clsEst = '') => {
      const f = J.querySelector('.sd-fig'), i = f.querySelector('img'), src = figuraDeId(quien?.aspecto || 'unai', col) || ''; f.classList.toggle('falta', !quien);
      if (i.getAttribute('src') !== src) i.src = src; J.querySelector('em').textContent = rot; const b = J.querySelector('b'), n = quien?.nombre || '?'; if (b.textContent !== n) b.textContent = n;
      const e = J.querySelector('.sd-est'); e.className = 'sd-est' + (clsEst ? ' ' + clsEst : ''); if (e.textContent !== est) e.textContent = est;
    };
    const bt = (k, txt, cls = '') => `<button type="button" class="lg-btn ${cls}" data-sa="${k}">${esc(txt)}</button>`, VS = '<div class="sd-vs" aria-hidden="true">VS</div>', que = (txt, cls = '') => `<p class="sa-que ${cls}" role="status">${esc(txt)}</p>`;
    const pinta = () => {
      if (hecho) return; const e = L?.estado || '', soyInvitado = fase === 'entra' || fase === 'codigo', TU = T('Tú', 'Zu'), AM = T('Tu amigo', 'Zure laguna'), N = otro?.nombre || '';
      // (de azul, el que invita; de colorado, el invitado: en las dos pantallas igual)
      if (soyInvitado) { lado(J1, 'azul', otro, AM, otro ? T('En la sala', 'Aretoan') : '', otro ? 'ok' : ''); lado(J2, 'rojo', yo, TU, ''); } else { lado(J1, 'azul', yo, TU, ''); lado(J2, 'rojo', otro, AM, otro ? T('En la sala', 'Aretoan') : fase === 'invita' ? T('Falta que entre', 'Sartzea falta da') : '', otro ? 'ok' : fase === 'invita' ? 'falta' : ''); }
      // (h, lo del centro; t y n, lo que toca, abajo a la izquierda; z, sus botones)
      let h = VS, t = '', n = '', z = '';
      const roto = otraVersion ? T('Uno de los dos tiene el juego sin actualizar. Recargad los dos la página.', 'Bietako batek jokoa eguneratu gabe du. Berritu orria biek.') : e === 'llena' ? T('En esa sala ya hay dos jugando.', 'Areto horretan bi ari dira jada.') : e === 'mal' || aviso === 'mal' ? T('Sin conexión a internet. Se sigue intentando…', 'Internetik gabe. Berriro saiatzen…') : e === 'adios' || aviso === 'adios' ? T('Tu amigo ha cerrado la sala.', 'Zure lagunak aretoa itxi du.') : '';
      if (fase === 'elige') { t = T('Cada uno en su casa', 'Bakoitza bere etxean'); n = T('Mismas cualidades: gana quien juega mejor', 'Ezaugarri berdinak: ondoen jokatzen duenak irabazi'); z = bt('codigo', T('Tengo un código', 'Kode bat daukat')) + bt('invita', T('Invitar', 'Gonbidatu'), 'go'); }
      else if (fase === 'codigo') { h = `<label class="sa-k" for="sa-cod">${T('El código de tu amigo', 'Zure lagunaren kodea')}</label><input id="sa-cod" class="sa-in" maxlength="11" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="·····-·····">`; t = T('Diez letras y números', 'Hamar letra eta zenbaki'); n = T('Tu amigo los ve al pulsar «Invitar»', 'Zure lagunak «Gonbidatu» sakatzean ikusten ditu'); z = bt('entrar', T('Entrar', 'Sartu'), 'go'); }
      else if (fase === 'invita' || fase === 'empieza') {
        if (otro && !roto) { t = fase === 'empieza' ? T('Empezando…', 'Hasten…') : T(`${N} está en la sala`, `${N} aretoan dago`); n = `${lugar ? lugar + ' · ' : ''}${T(`a ${tantos} tantos`, `${tantos} tantora`)}`; z = bt('jugar', T('Jugar', 'Jokatu'), 'go'); }
        else if (roto) { h = que(roto, 'mal'); z = bt('invita', T('Abrir otra sala', 'Ireki beste areto bat'), 'go'); }
        else if (!L?.code || e === 'saludo' || !e) h = que(T('Abriendo la sala…', 'Aretoa irekitzen…'));
        else { h = `<span class="sa-k">${T('Código de la sala', 'Aretoaren kodea')}</span><div class="sa-cod" data-notr><span>${L.code.slice(0, 5)}</span><span>${L.code.slice(5)}</span></div>`; t = aviso === 'copiado' ? T('Enlace copiado', 'Esteka kopiatuta') : T('Manda el enlace a tu amigo', 'Bidali esteka lagunari'); z = bt('enviar', T('Enviar enlace', 'Bidali esteka'), 'go');
          n = aviso === 'mano' ? enlaceDe(L) : T('Deja esta pantalla abierta hasta que entre', 'Utzi pantaila hau irekita sartu arte'); }
      } else if (roto) { h = que(roto, 'mal'); z = bt('codigo', T('Escribir un código', 'Idatzi kode bat'), 'go'); }   // (el invitado, llamando o ya dentro)
      else if (otro) { t = T(`Empieza cuando ${N} pulse «Jugar»`, `${N}(e)k «Jokatu» sakatzean hasiko da`); n = T('Sales a la cancha de colorado', 'Kantxara gorriz aterako zara'); }
      else if (e === 'nohay') { h = que(T('No hay nadie en esa sala', 'Ez dago inor areto horretan'), 'mal'); t = T('Tu amigo tiene que abrir la sala', 'Zure lagunak aretoa ireki behar du'); n = T('Si la abre ahora, entras directamente', 'Orain irekitzen badu, zuzenean sartuko zara'); z = bt('codigo', T('Escribir otro código', 'Idatzi beste kode bat'), 'go'); }
      else h = que(T('Entrando en la sala de tu amigo…', 'Zure lagunaren aretoan sartzen…'));
      if (centro.dataset.h !== h) { centro.dataset.h = h; centro.innerHTML = h; J1.parentElement.classList.toggle('ancho', h !== VS); const i = centro.querySelector('.sa-in'); if (i) { i.focus(); i.addEventListener('input', () => { const v = enGrupos(solo(i.value)); if (v !== i.value) i.value = v; i.classList.remove('no'); }); i.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); escrito(); } ev.stopPropagation(); if (ev.key === 'Escape') atras(); }); } }
      if (pie.dataset.h !== z) { pie.dataset.h = z; pie.innerHTML = z; if (!centro.querySelector('.sa-in')) pie.querySelector('.go')?.focus({ preventScroll: true }); }
      const go = pie.querySelector('[data-sa=jugar]'); if (go) go.disabled = fase === 'empieza'; if (tit.textContent !== t) tit.textContent = t; if (nota.textContent !== n) nota.textContent = n; encaja();
    };
    const escrito = () => { const v = solo(centro.querySelector('.sa-in')?.value); if (!CODIGO.test(v)) { nota.textContent = T('El código tiene diez letras y números; no lleva ni O, ni I, ni L, ni 0, ni 1.', 'Kodeak hamar letra eta zenbaki ditu; ez du O, I, L, 0 edo 1.'); return; } abre(false, v, ''); };
    addEventListener('keydown', tecla, true); addEventListener('resize', encaja);
    r.addEventListener('click', async (e) => {
      if (e.target.closest('[data-a="cerrar"]')) { atras(); return; } const k = e.target.closest('[data-sa]')?.dataset.sa; if (!k) return;
      if (k === 'invita') abre(true); else if (k === 'codigo') { suelta(); fase = 'codigo'; pinta(); } else if (k === 'entrar') escrito(); else if (k === 'jugar') empieza();
      else if (k === 'enviar') { const l = L, q = await compartir(enlaceDe(l), T); if (l !== L || hecho) return; aviso = q === 'enviado' ? '' : q; pinta(); if (q === 'mano') { const s = getSelection(), g = document.createRange(); g.selectNodeContents(nota); s.removeAllRanges(); s.addRange(g); } }
    });
    window.__salaAmigo = () => ({ fase, estado: L?.estado || '', code: L?.code || '', enlace: L ? enlaceDe(L) : '', otro });   // (para las pruebas)
    if (enlace) abre(false, '', enlace); else pinta();
  });
}
