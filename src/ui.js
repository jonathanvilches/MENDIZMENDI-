// Interfaz en partida: HUD, diálogos con retrato, cuaderno, mapa, menú, premios, prismáticos y ritmo.
// Todos los iconos son de la familia del juego: los horneados (src/assets/icons3d) y, si falta alguno, los dibujos de src/ui/icons.js.
import { RIBBONS, QUESTS, CARDS, SPECIES_OBS, EGUZKILORES } from './game/content.js';
import { HITZAK, HITZAK_TEMA, HITZAK_N, HIZKETAK, HIZKETAK_N, hizketaLines } from './data/hitzak.js';
import { misionColor, CAT } from './data/misionCat.js';
import { cinetica } from './ui/cinetica.js';
import { HALF, N, PLACES } from './world/layout.js';
import { H, SURF } from './world/heightfield.js';
import { clamp } from './util/math.js';
import { iconSVG, iconImage, flecha } from './ui/icons.js';
import { icon3DReady } from './ui/icon3d.js';
import { vecinoSrc } from './ui/pelotariFig.js';
import { retratoVecino } from './actors/npcGlb.js';
import { mountMapView } from './ui/mapview.js';
import { tr, isEU } from './i18n.js';
import { buildMapVectorsIdle } from './ui/mapvector.js';
import { esc, el } from './util/html.js';
import { windowKeys } from './util/keys.js';
import { escala } from './util/tele.js';
import { enMarcha, para } from './ui/videos.js';
import { ATRAS_SVG } from './ui/pantalla.js';
import './ui/pausa-pueblo.css';   // (la pausa del pueblo con el diseño de las pantallas de juego)

const $ = (sel, root = document) => root.querySelector(sel);
const I = (n, s = 22) => iconSVG(n, s);
// (lo que dura desplegada una misión del pueblo al tocar su cuadrado, si no se vuelve a tocar)
const ABIERTA_MS = 10000;
// (los nombres de las categorías de las misiones, data/misionCat.js, para la tarjeta de la misión)
const CAT_ES = { pat: 'Patrimonio', ofi: 'Oficios', cam: 'Campo', fie: 'Fiestas', ley: 'Leyendas', sab: 'Saberes', dep: 'Deporte' };
const CAT_EU = { pat: 'Ondarea', ofi: 'Ofizioak', cam: 'Landa', fie: 'Jaiak', ley: 'Kondairak', sab: 'Jakintzak', dep: 'Kirola' };

// (la flecha fina del botón que pliega y despliega las misiones del pueblo en el ordenador)
const FLECHA_MIS = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

const ICON = {
  book: '<svg viewBox="0 0 24 24" stroke="#1f1a26" stroke-width="1.5" stroke-linejoin="round"><g transform="translate(-0.35 -0.2)"><path d="M5.2 4.6A2.1 2.1 0 017.3 2.5h11.2a1 1 0 011 1v15.8H7.3a2.1 2.1 0 00-2.1 2.1z" fill="#fff"/><path d="M5.2 21.4a2.1 2.1 0 012.1-2.1h12.2v2.6H7.3" fill="#e3d6ff"/><path d="M12.6 2.5v7.2l1.9-1.4 1.9 1.4V2.5" fill="#ff7ac8"/></g></svg>',
  map: '<svg viewBox="0 0 24 24" stroke="#1f1a26" stroke-width="1.5" stroke-linejoin="round"><path d="M2.5 5.6l6.2-2.4 6.6 2.4 6.2-2.4v15.2l-6.2 2.4-6.6-2.4-6.2 2.4z" fill="#fff"/><path d="M8.7 3.2v15.2M15.3 5.6v15.2" fill="none" stroke-width="1.2"/><path d="M5 15.5c2-2.4 4.4-.5 6.4-2.6s3.4-3.6 5.6-2.8" fill="none" stroke="#8a2be2" stroke-width="1.6" stroke-dasharray="1.8 1.4" stroke-linecap="round"/><path d="M18 3.8a2.6 2.6 0 00-2.6 2.6c0 1.9 2.6 4.4 2.6 4.4s2.6-2.5 2.6-4.4A2.6 2.6 0 0018 3.8z" fill="#ff5a4e"/></svg>',
  // (el menú: tres rayas, como el menú de cualquier aplicación; hasta el 15 de noviembre de 2026 era el símbolo de pausa y
  // no se veía que fuera un menú, lo dijo el autor)
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M5 6.5h14M5 12h14M5 17.5h14" stroke="#1f1a26" stroke-width="4.8"/><path d="M5 6.5h14M5 12h14M5 17.5h14" stroke="#fff" stroke-width="2.6"/></svg>',
  bino: '<svg viewBox="0 0 24 24" stroke="#1f1a26" stroke-width="1.5" stroke-linejoin="round"><path d="M5.2 5.4a2 2 0 013.9 0l.8 7H3.9zM14.1 12.4l.8-7a2 2 0 013.9 0l1.3 7z" fill="#fff"/><path d="M9.6 10.4h4.8v3.2H9.6z" fill="#e3d6ff"/><circle cx="6.6" cy="15.6" r="4.4" fill="#fff"/><circle cx="17.4" cy="15.6" r="4.4" fill="#fff"/><circle cx="6.6" cy="15.6" r="2.4" fill="#7fd6ff"/><circle cx="17.4" cy="15.6" r="2.4" fill="#7fd6ff"/></svg>',
  // controles: glifos macizos con contorno oscuro (se leen sobre hierba, cielo o piedra)
  run: '<svg viewBox="0 0 24 24" stroke="#1f1a26" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(0.25 0.55)"><path d="M.9 9.4h4.2M.4 13h3.6M1.2 16.6h3" fill="none" stroke="#ff7ac8" stroke-width="2.3"/><path d="M9 2.4h5.4a.9.9 0 01.9.9v6.9c0 .6.3 1.1.8 1.4l3.2 1.9a4.9 4.9 0 012.4 4.2v.5H6.6c-.1-1.7.3-3.3.9-4.8L7.9 3.4c.1-.6.5-1 1.1-1z" fill="#fff"/><path d="M6.6 18.2h16.1v1.3a1 1 0 01-1 1H7.6a1 1 0 01-1-1z" fill="#ff7ac8"/><path d="M7.8 5.6h7.5M14 11.4l2-1.5M16 12.8l2-1.5" fill="none" stroke-width="1.3"/></g></svg>',
  jump: '<svg viewBox="0 0 24 24" stroke="#1f1a26" stroke-width="1.5" stroke-linejoin="round"><ellipse cx="12" cy="21.4" rx="5.4" ry="1.5" fill="#7fd6ff" stroke="none" opacity=".9"/><path d="M12 1.6l7.4 7.4-2.8 2.8L12 7.2l-4.6 4.6L4.6 9z" fill="#fff"/><path d="M12 8.6l7.4 7.4-2.8 2.8L12 14.2l-4.6 4.6L4.6 16z" fill="#fff"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="#ffd34d"><circle cx="12" cy="12" r="5"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="#f0e6c8"><path d="M15 3a9 9 0 106 15A8 8 0 0115 3z"/></svg>',
  // botón de acción: cambia según lo que se puede hacer (hablar, saludar, pelota, agua, mirar, coger)
  hand: '<svg viewBox="0 0 24 24" stroke="#1f1a26" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M9.4 21.4c-2.5 0-4.1-1.4-5.2-3.4l-1.6-2.9c-.6-1.1.7-2.1 1.7-1.3l1.9 1.5V6.4a1.5 1.5 0 013 0v4.8h.7V4.3a1.5 1.5 0 013 0v6.9h.7V5.1a1.5 1.5 0 013 0v6.1h.7V7.6a1.5 1.5 0 013 0v7.3c0 3.8-2.6 6.5-6.2 6.5z" fill="#fff"/></svg>',
  talk: '<svg viewBox="0 0 24 24" stroke="#1f1a26" stroke-width="1.5" stroke-linejoin="round"><path d="M4.4 3.4h15.2a2.4 2.4 0 012.4 2.4v8.8a2.4 2.4 0 01-2.4 2.4h-7.2l-5 4v-4H4.4A2.4 2.4 0 012 14.6V5.8a2.4 2.4 0 012.4-2.4z" fill="#fff"/><circle cx="7.6" cy="10.2" r="1.5" fill="#8a2be2" stroke="none"/><circle cx="12" cy="10.2" r="1.5" fill="#8a2be2" stroke="none"/><circle cx="16.4" cy="10.2" r="1.5" fill="#8a2be2" stroke="none"/></svg>',
  wave: '<svg viewBox="0 0 24 24" stroke="#1f1a26" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-0.1 -0.6)"><path d="M8.4 22c-2.5 0-4.1-1.4-5.2-3.4l-1.6-2.9c-.6-1.1.7-2.1 1.7-1.3l1.9 1.5V7a1.5 1.5 0 013 0v4.8h.7V4.9a1.5 1.5 0 013 0v6.9h.7V5.7a1.5 1.5 0 013 0v6.1h.7V8.2a1.5 1.5 0 013 0v7.3c0 3.8-2.6 6.5-6.2 6.5z" fill="#fff" transform="rotate(-12 12 12)"/><path d="M19.6 2.6c1.2.8 2 2.1 2.2 3.6M17.8 4.6c.6.4 1 1.1 1.1 1.8" fill="none" stroke="#ff7ac8" stroke-width="1.8"/></g></svg>',
  pelota: '<svg viewBox="0 0 24 24" stroke="#1f1a26" stroke-width="1.5" stroke-linecap="round"><g transform="translate(0.55 0.15)"><path d="M2.2 6.4c.6-1.4 1.5-2.6 2.6-3.6M1.4 10.2c.1-.8.3-1.5.6-2.2" fill="none" stroke="#ff7ac8" stroke-width="1.8"/><circle cx="13" cy="12.4" r="8.6" fill="#f4e6c6"/><path d="M7.4 5.9c3 2.9 3 10.1 0 13M18.6 5.9c-3 2.9-3 10.1 0 13" fill="none" stroke="#7a4a1e" stroke-width="1.5" stroke-dasharray="1.6 1.2"/><ellipse cx="10.4" cy="8.6" rx="2.2" ry="1.2" fill="#fff" stroke="none" opacity=".85" transform="rotate(-30 10.4 8.6)"/></g></svg>',
  drop: '<svg viewBox="0 0 24 24" stroke="#1f1a26" stroke-width="1.5" stroke-linejoin="round"><g transform="translate(0 0.25)"><path d="M12 2.2c3.6 4.7 6.8 8.5 6.8 12.3a6.8 6.8 0 01-13.6 0c0-3.8 3.2-7.6 6.8-12.3z" fill="#7fd6ff"/><path d="M9 14.8a3 3 0 002.2 3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g></svg>',
  look: '<svg viewBox="0 0 24 24" stroke="#1f1a26" stroke-width="1.5" stroke-linejoin="round"><g transform="translate(-0.35 -0.4)"><path d="M14.4 16.6l2.1-2.1 5.1 5.1a1.5 1.5 0 01-2.1 2.1z" fill="#ff7ac8"/><circle cx="9.8" cy="9.8" r="7" fill="#fff"/><circle cx="9.8" cy="9.8" r="4.4" fill="#cfefff"/><path d="M7.6 7.8a3 3 0 012.4-1.4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g></svg>',
};

// los botones del HUD y los táctiles llevan los iconos de la familia del juego (src/assets/icons3d): mapa, menú,
// prismáticos, cuaderno, correr, saltar, y en el botón de acción la mano, hablar, beber, mirar (la lupa) y pelota.
// Si faltara alguno, se queda el dibujo de antes.
{ const IMG = (n) => { const u = icon3DReady(n); return u ? `<img class="hico" src="${u}" alt="" aria-hidden="true">` : null; };
  // (el menú del pueblo es la pausa del juego: con su icono de pausa, no con las tres rayas de una página web)
  for (const [k, n] of [['map', 'map'], ['menu', 'pause'], ['bino', 'binoculars'], ['book', 'book'], ['run', 'run'], ['jump', 'jump'], ['hand', 'hand'], ['talk', 'talk'], ['wave', 'hand'], ['drop', 'water'], ['look', 'zoom_in'], ['pelota', 'pelota']]) ICON[k] = IMG(n) || ICON[k]; }

export class UI {
  constructor(input, sound) {
    this.input = input; this.sound = sound;
    this.root = $('#ui');
    if (input.touch) document.body.classList.add('touch');
    this.modal = null;
    this.buildLoading();
  }
  // ---------- Carga ----------
  // (como la carga de un videojuego: la lámina del pueblo a toda la pantalla, fija, con el visor; el pueblo abajo a la
  // izquierda, el consejo arriba a la derecha y la barra a todo el ancho. style.css)
  buildLoading() {
    this.loading = el(`<div id="loading" class="hidden"><div class="ld-bg"><video class="ld-vid" muted playsinline loop preload="auto" disablepictureinpicture disableremoteplayback aria-hidden="true" tabindex="-1"></video></div><div class="ld-marco"></div>
      <div class="ld-in">
        <div class="ld-tip"><span class="ld-bulb"></span><div class="ld-tc"><b>¿Sabías que…?</b><p class="tip"></p><figure class="ld-pic"><span class="ld-pin"></span><figcaption></figcaption></figure></div></div>
        <section class="ld-txt"><div class="ld-head"><small class="ld-k"></small><div class="ld-name"></div><p class="ld-intro"></p></div><div class="ld-ms"></div></section>
        <div class="ld-prog"><div class="ld-row"><span class="msg">Preparando…</span><span class="ld-pc">0%</span></div><div class="ld-barra"><div class="bar"><i></i></div><img class="ld-av" alt=""></div></div>
      </div></div>`);
    document.body.appendChild(this.loading);
  }
  // info: { comarca, foco (dónde está el personaje en la lámina), avatar, missions: [iconos], left, intro, caption, tipTitle (el rótulo del recuadro: «¿Sabías que…?» o «Consejo»), video (la lámina animada, ui/videos.js) }
  showLoading(title, tip = '', image = '', info = {}) {
    const L = this.loading; clearTimeout(this.ldHide); this.ldOut?.cancel(); this.ldOut = null;
    // (entra con un fundido corto sobre lo que hubiera debajo, el menú o los Torneos: antes aparecía de golpe)
    const ya = !L.classList.contains('hidden'); L.classList.remove('hidden'); L.style.opacity = 1; L.style.transition = '';
    if (!ya) { L.classList.remove('entra'); void L.offsetWidth; L.classList.add('entra'); }
    $('.ld-bg', L).style.backgroundImage = image ? `url(${image})` : '';
    // (la lámina animada, si la tiene: encima de la fija, con su mismo encuadre, y entra con un fundido cuando ya se mueve;
    // si no llega o falla, queda la fija. ui/videos.js)
    enMarcha($('.ld-vid', L), image && !info.min ? info.video : '');
    // (dónde está el personaje en la lámina, para encuadrarla sin cortarle: info.foco, { x, y } de 0 a 1)
    L.style.setProperty('--lx', `${Math.round((info.foco?.x ?? 0.5) * 100)}%`); L.style.setProperty('--ly', `${Math.round((info.foco?.y ?? 0.5) * 100)}%`);
    L.classList.toggle('ld-min', !!info.min);
    L.classList.toggle('no-pic', !image);
    $('.ld-pic figcaption', L).textContent = info.caption || '';
    $('.ld-k', L).textContent = info.comarca ? 'Comarca · ' + info.comarca : 'Navarra';
    $('.ld-name', L).textContent = title.split(' /')[0];
    // (el nombre, letra a letra cayendo con su peso, y la comarca, juntándose; ui/cinetica.js)
    { const nm = $('.ld-name', L); delete nm.dataset.cinTxt; nm.classList.add('degradado'); cinetica(nm, { estilo: 'cae', retardo: 160 }); const k = $('.ld-k', L); delete k.dataset.cinTxt; cinetica(k, { estilo: 'junta', retardo: 40 }); }
    $('.ld-intro', L).textContent = info.intro || '';
    const av = $('.ld-av', L); av.style.display = info.avatar ? '' : 'none'; if (info.avatar) av.src = info.avatar;
    // (las de tu edad y las que te quedan: antes contaba todas, aunque ya las hubieras hecho)
    const left = info.left ?? info.missions?.length ?? 0;
    $('.ld-ms', L).innerHTML = info.missions?.length ? `<span>${left === 0 ? 'Ya has hecho todas sus misiones' : left === 1 ? 'Te espera 1 misión' : `${left} misiones te esperan`}</span><div>${info.missions.map(ic => I(ic, 34)).join('')}</div>` : '';
    // (el consejo y el sitio de la lámina, en un solo bloque arriba a la derecha: antes eran una caja y, debajo, una pastilla
    // suelta; el autor, 26 nov: «el consejo y la otra parte que se vea mejor o unifícalo y mejora el diseño». style.css)
    $('.ld-bulb', L).innerHTML = I('sparkle', 30); $('.ld-pin', L).innerHTML = I('pin', 18);
    $('.tip', L).textContent = tip; $('.ld-tip b', L).textContent = info.tipTitle || '¿Sabías que…?';   // (un dato o un consejo: cada uno con su nombre)
    this.progress(0, 'Preparando…');
    // (se cumple cuando ha terminado de entrar: quien abre la carga quita entonces lo que hay debajo)
    return new Promise(res => {
      if (ya || getComputedStyle(L).animationName === 'none') return res();
      const fin = (e) => { if (e && e.target !== L) return; L.removeEventListener('animationend', fin); clearTimeout(t); res(); };
      const t = setTimeout(fin, 1500); L.addEventListener('animationend', fin);
    });
  }
  progress(p, msg) { const L = this.loading, v = Math.max(0, Math.min(1, p)); $('.bar i', L).style.width = (v * 100).toFixed(0) + '%'; $('.ld-av', L).style.left = `${(v * 100).toFixed(1)}%`; $('.ld-pc', L).textContent = Math.round(v * 100) + '%'; if (msg) $('.msg', L).textContent = msg; }
  // (se desvanece desde donde esté: si aún estaba entrando, sin pasar a transparente de golpe)
  hideLoading() {
    const L = this.loading, de = +getComputedStyle(L).opacity;
    L.classList.remove('entra'); L.style.transition = ''; L.style.opacity = 0; this.ldOut?.cancel(); this.ldOut = null;
    if (de > 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) this.ldOut = L.animate([{ opacity: de }, { opacity: 0 }], { duration: 600, easing: 'ease' });
    clearTimeout(this.ldHide); this.ldHide = setTimeout(() => { L.classList.add('hidden'); para($('.ld-vid', L)); }, 650);
  }

  // ---------- HUD ----------
  buildHUD(game) {
    this.destroyHUD();
    this.game = game;
    const town = game.kind === 'town' || !!game.barraMisiones; this.esBarra = town;   // (con barra de misiones: los pueblos y la aventura de Otsagabia)
    // (los botones de arriba: en el pueblo, al final de la barra de misiones, detrás de una raya; en la aventura de
    // Otsagabia, arriba a la derecha, junto al minimapa)
    const botones = `<button class="round hidden" id="bBino" aria-label="Prismáticos (F)">${ICON.bino}</button>
          <button class="round" id="bMenu" aria-label="Menú (Esc)" title="Menú (Esc)">${ICON.menu}</button>`;
    const h = el(`<div id="hud">
      ${town ? `<div id="tl" class="mis">
        <div class="mfila"><div id="misiones" role="toolbar" aria-label="Misiones de ${esc((game.def?.name || 'Otsagabia').split(' /')[0])}" style="--n:${game.missions.length}">${game.missions.map((M, k) => `<button type="button" data-m="${M.i}" title="${esc(M.title)}" aria-label="${esc(M.title)}" style="--mc:${misionColor(M.type, M.cat)};--k:${k}">${I(M.icon || 'star', 20)}</button>`).join('')}</div><button type="button" id="mPliega" aria-expanded="false" aria-controls="misiones" aria-label="Ver todas las misiones">${FLECHA_MIS}<b></b></button><div id="mbtns">${botones}</div></div>
        <div id="quest" class="hidden" role="dialog"><span class="mc-ic"></span><div class="mc-tx"><small></small><b class="mc-tit"></b><p class="qt"></p><div class="qrow"><span class="qpips"></span><span class="qd"></span></div></div></div>
        ${game.kind !== 'town' ? `<div id="ribbons" class="bajo">${RIBBONS.map(r => `<i data-r="${r.id}" title="${r.name}"></i>`).join('')}<span class="eg">${I('eguzkilore', 18)} <b>0/${EGUZKILORES.length}</b></span></div>` : ''}
      </div>` : `<div id="tl">
        <div id="quest"><div class="ic"><span class="qe"></span><b class="qn"></b></div><div class="qtxt"><small></small><b class="qt"></b><div class="qrow"><span class="qpips"></span><span class="qd"></span></div></div></div>
        <div id="ribbons">${RIBBONS.map(r => `<i data-r="${r.id}" title="${r.name}"></i>`).join('')}<span class="eg">${I('eguzkilore', 18)} <b>0/${EGUZKILORES.length}</b></span></div>
      </div>`}
      <div id="topright"${town ? ' class="sin-b"' : ''}>
        ${town ? '' : `<div class="rbtns">${botones}</div>`}
        <div id="mini"><canvas width="248" height="248"></canvas></div>
      </div>
      <div id="prompt" class="hidden"><kbd>E</kbd><span></span></div>
      <div id="mg" class="glass hidden"></div>
      <div id="stick"><i></i></div>
      <div id="stickHint"><i></i><span>Mover</span></div>
      <div id="controls">
        <button class="cbtn" id="cJump" aria-label="Saltar" title="Saltar">${ICON.jump}</button>
        <button class="cbtn big off" id="cAct" aria-label="Acción" title="Acción">${ICON.hand}</button>
      </div>
    </div>`);
    this.root.appendChild(h);
    this.hud = h;
    this.fade ||= document.body.appendChild(el('<div id="fade"></div>'));
    this.subtitle ||= document.body.appendChild(el('<div id="subtitle"></div>'));
    const tap = (id, fn) => { const b = $(id, h); b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); fn(); }); };
    tap('#bMenu', () => this.openMenu());
    tap('#bBino', () => game.toggleBinoculars());
    tap('#mini', () => this.openMap());
    this.doneN = null; this.misAbierta = null; this.qKey = null; this.lastQ = null; this.tlVer = false;
    // (en el pueblo, solo los cuadrados de las misiones: al tocar uno, esa pasa a ser la que sigues y se despliega debajo;
    // en la aventura de Otsagabia, el icono de la misión con lo que hay que hacer y las cintas, siempre a la vista.
    // Tocando el texto o el icono de la aventura, el cuaderno)
    // (con una misión desplegada, tocar en cualquier sitio fuera de la barra la pliega; en captura y sin pararlo, así ese
    // mismo toque sigue sirviendo para andar, mirar o pulsar un botón)
    if (town) { this._plegar = (e) => { if (e.target.closest?.('#tl')) return; if (this.misAbierta != null) this.cierraMision(); if (this.hud?.querySelector('#tl.abierta')) this.pliegaMisiones(false); }; addEventListener('pointerdown', this._plegar, true); }
    // (la tarjeta de la misión, al tocarla, lleva directamente a hacerla: junto al vecino que la da o al sitio de su paso
    // siguiente, como el botón de ir del cuaderno; antes abría el cuaderno y desde allí había que volver a pulsar. El autor,
    // 19 de noviembre de 2026: «que nos lleve directamente a realizar la misión, no al cuaderno y luego a la misión». Una ya
    // hecha, al cuaderno, que es donde se repasa)
    if (town) { tap('#quest', () => { const g = this.game, M = g?.missions?.[this.misAbierta ?? g.tracked];
      if (M && !M.done && g.goMission) { this.sound?.ui?.('click'); this.cierraMision(); this.pliegaMisiones(false); g.goMission(M); } else this.openBook('misiones'); }); for (const b of h.querySelectorAll('#misiones button')) b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); this.eligeMision(+b.dataset.m); }); }
    else { tap('#quest .ic', () => this.openBook('misiones')); tap('#quest .qtxt', () => this.openBook('misiones')); }
    // (la barra, plegada, en el ordenador y en el móvil: solo queda la casilla de la misión que estás haciendo, con una
    // flecha fina pegada. Al tocarla se despliega a lo ancho todo lo demás: las otras misiones, cuántas llevas, el
    // catalejo, la mochila y la pausa. Al elegir una misión o usar uno de los botones, al tocar fuera o a los 10 s sin
    // tocar nada, se vuelve a plegar. Lo pidió el autor el 13 de noviembre de 2026: «un menú desplegable horizontal que
    // entre en las misiones, la mochila, un poco todo, [...] que se quede el icono marcado de la misión que estamos
    // haciendo y que cuando queramos hacer otra misión o ver las misiones que nos quedan, pulsemos y se nos despliegue,
    // porque si no, ocupa muchísima pantalla». Hasta el 14 se plegaban solo las otras misiones: la flecha con su cuenta,
    // el catalejo, la mochila y la pausa seguían fuera, y de pie la barra ocupaba 276 px de los 390 de la pantalla)
    if (town) {
      const T = $('#tl', h), P = $('#mPliega', h); T.classList.add('plega');
      P.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); this.sound?.ui?.('click'); this.pliegaMisiones(!T.classList.contains('abierta')); });
      // (desde el 15 de noviembre de 2026 el catalejo, la mochila y la pausa se ven siempre, también plegada: style.css)
    // (usar el catalejo, la mochila o la pausa la recoge; y tocar dentro de la barra le da otros 10 s. En la bajada del
      // evento y un instante después: la mochila corta su clic, y si la barra se plegase antes, el botón ya no estaría)
      $('#mbtns', h).addEventListener('click', () => setTimeout(() => this.pliegaMisiones(false), 0), true);
      T.addEventListener('pointerdown', () => { if (T.classList.contains('abierta')) this.esperaPlegar(); }, true);
    }
    tap('#prompt', () => this.input.press('e'));
    tap('#cAct', () => this.input.press('e'));
    tap('#cJump', () => this.input.press(' '));
    const stick = $('#stick', h), knob = $('#stick i', h), sh = $('#stickHint', h);
    this.input.onStick = (on, x, y, dx, dy) => {
      stick.style.display = on ? 'block' : 'none';
      if (on) { sh.classList.add('gone'); stick.style.left = x + 'px'; stick.style.top = y + 'px'; knob.style.transform = `translate(${dx}px,${dy}px)`; }
    };
    this.buildMapCanvas(game.mapHouses ? game.mapHouses() : []);
    this.mini = $('#mini canvas', h).getContext('2d');
    // tamaño y visibilidad de la brújula y el minimapa sin preguntarlos en cada fotograma (leer clientWidth u offsetParent
    // tras cambiar textos obligaba al navegador a recolocar toda la página 60 veces por segundo)
    this.boxes = new Map(); this.hudSig = {}; this.miniSig = null; this.questHidden = undefined;
    this.ro?.disconnect();
    this.ro = typeof ResizeObserver === 'function' ? new ResizeObserver(es => { for (const e of es) this.boxes.set(e.target, [e.contentRect.width, e.contentRect.height]); this.hudSig = {}; this.miniSig = null; }) : null;
    if (this.ro) this.ro.observe(this.mini.canvas);
    this.questEls = { qt: $('#quest .qt', h), small: $('#quest small', h), qd: $('#quest .qd', h), qe: $('#quest .qe', h), pips: $('#quest .qpips', h), tit: $('#quest .mc-tit', h), ic: $('#quest .mc-ic', h) };
    this.lastQuestIcon = null;
    if (town) this.refreshDots();
    // la brújula se recoloca al cambiar la pantalla, el texto de la misión o los botones (la mochila, los prismáticos)
    this._fitTopR = () => this.queueFitTop(); addEventListener('resize', this._fitTopR);
    // (también la propia brújula: al salir de una escena con el panel oculto, aparece y se coloca; colocarla no cambia su
    // tamaño final, así que no se repite)
    this.roTop = typeof ResizeObserver === 'function' ? new ResizeObserver(this._fitTopR) : null; this.roTop?.observe($(town ? '#tl' : '#topright .rbtns', h));
    this.queueFitTop();
  }
  queueFitTop() { clearTimeout(this._fitTopT); this._fitTopT = setTimeout(() => { this._fitTopT = 0; if (this.hud) this.fitTop(); }, 30); }
  // El panel de arriba a la izquierda no llega a lo de la derecha (los botones, el minimapa y la hora, cada uno con su caja:
  // la de todo el bloque tiene huecos); si llegara, se estrecha y su texto pasa a otra línea. Dos pasadas: primero solo con
  // lo que tiene a su lado arriba del todo y luego, ya estrechado, con todo (un panel alto no se mide con lo de más abajo)
  fitTop() {
    const h = this.hud; if (!h) return;
    const T = $('#tl', h); if (!T) return;
    // (en el pueblo, la barra de misiones con la mochila y la pausa al final, siempre en una sola fila: si no cabe, las
    // casillas se achican de 2 en 2 px hasta 28, con menos hueco entre ellas; y si ni así, la fila de las misiones se
    // desliza de lado. Tumbado y en el ordenador llega hasta el minimapa; de pie, hasta el borde, y el minimapa baja
    // debajo de la barra. Hasta el 13 de noviembre de 2026 pasaba a dos filas, y el autor la quiere en una. Se calcula de
    // una vez, sin probar tamaños: probarlos movía la barra, eso volvía a llamar aquí y el minimapa no llegaba a bajar)
    const R = $('#topright', h);
    if (T.classList.contains('mis') && R) {
      const B = $('#mbtns', h), t0 = T.getBoundingClientRect(); if (!t0.width || !B) return;
      const dePie = matchMedia('(max-aspect-ratio: 1/1)').matches, mr = $('#mini', h)?.getBoundingClientRect();
      // (los tamaños de partida, los de style.css: casillas de 40 px y 8 de hueco; en el ordenador, 48 y 10)
      const grande = matchMedia('(min-width: 1000px) and (min-height: 640px)').matches;
      const cs = getComputedStyle(T), z = t0.width / (T.offsetWidth || t0.width), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      const n = [...h.querySelectorAll('#misiones button')].filter((e) => e.offsetWidth > 0).length, nb = [...B.children].filter((e) => e.offsetWidth > 0).length;
      const pl = $('#mPliega', h)?.offsetWidth || 0;   // (la flecha de la barra plegada: no cambia con la casilla)
      const ancho = (c, mg, ms) => (pad + (n + nb) * c + Math.max(0, n - 1 + nb - 1) * mg + ms + (pl ? pl + mg : 0)) * z;   // (ms: el hueco antes de la cápsula del menú personal)
      const sitio = (!mr?.width ? innerWidth - 16 : dePie ? mr.right : mr.left - 8) - t0.left;
      let c = grande ? 48 : 40, mg = grande ? 10 : 8, ms = 14;
      while (ancho(c, mg, ms) > sitio + 0.5 && c > 28) { c = Math.max(28, c - 2); if (c < 38) { mg = 5; ms = 10; } if (c < 34) { mg = 4; ms = 6; } }
      const desliza = ancho(c, mg, ms) > sitio + 0.5, pon = (k, v) => { if (T.style.getPropertyValue(k) !== v) { if (v) T.style.setProperty(k, v); else T.style.removeProperty(k); } };
      const base = c === (grande ? 48 : 40);
      pon('--chip', base ? '' : c + 'px'); pon('--mg', base ? '' : mg + 'px'); pon('--ms', base ? '' : ms + 'px');
      T.classList.toggle('desliza', desliza);
      const mw = desliza ? Math.max(160, sitio / z) + 'px' : ''; if (T.style.maxWidth !== mw) T.style.maxWidth = mw;
      const tr = T.getBoundingClientRect(), top = dePie && mr?.width && tr.right + 8 > mr.left ? Math.round(tr.bottom / z + 8) + 'px' : '';
      if (R.style.top !== top) R.style.top = top;
      return;   // (la barra no se estrecha: sus casillas tienen ancho fijo y el texto de la misión ya toma el ancho del panel)
    }
    T.style.maxWidth = '';
    const cajas = ['#topright .rbtns', '#mini'].map((s) => $(s, h)).filter(Boolean);
    for (const alto of [48, Infinity]) {
      const tr = T.getBoundingClientRect(); if (!tr.width) return;
      const abajo = Math.min(tr.bottom, tr.top + alto); let lim = Infinity;
      for (const e of cajas) { const r = e.getBoundingClientRect(); if (r.width && r.bottom > tr.top && r.top < abajo) lim = Math.min(lim, r.left); }
      if (tr.right <= lim - 8) continue;
      T.style.maxWidth = Math.max(140, lim - 8 - tr.left) + 'px';
    }
  }
  // caja (ancho, alto) de un elemento del HUD: la da el ResizeObserver; sin él, se mide (más lento)
  box(el) { if (this.ro) return this.boxes.get(el) || [0, 0]; return el.offsetParent ? [el.clientWidth, el.clientHeight] : [0, 0]; }
  destroyHUD() { clearTimeout(this.plT); this.plT = 0; if (this._plegar) { removeEventListener('pointerdown', this._plegar, true); this._plegar = null; } this.ro?.disconnect(); this.ro = null; this.roTop?.disconnect(); this.roTop = null; if (this._fitTopR) removeEventListener('resize', this._fitTopR); clearTimeout(this._fitTopT); this._fitTopT = 0; this._dlgCleanup?.(); this.closeModal(); this.hud?.remove(); this.hud = null; this.bino?.remove(); this.bino = null; document.body.classList.remove('bino-on'); this.setCinematic?.(false); this.input.onStick = null;
    // (y lo que apuntaba al pueblo: la interfaz dura toda la partida y, con estas referencias, el pueblo que se dejaba seguía
    // entero en la memoria, unos 160 MB, hasta entrar en otro; en el iPhone, al cambiar de pueblo, se cerraba el juego)
    this.game = null; this._fitTopR = null; this.mini = null; this.boxes = new Map(); this.questEls = null; }
  // (las misiones del pueblo, bajo la de ahora: cada casilla con su icono, las hechas de color y la que sigues encendida)
  refreshDots() {
    if (!this.hud || !this.esBarra) return;
    for (const i of this.hud.querySelectorAll('#misiones button')) { const M = this.game.missions[+i.dataset.m]; i.classList.toggle('on', !!M.done); i.classList.toggle('cur', !M.done && M.i === this.game.tracked); i.classList.toggle('sel', M.i === this.misAbierta); i.setAttribute('aria-pressed', String(M.i === this.misAbierta)); }
    const ms = this.game.missions, n = ms.filter(M => M.done).length, t = `${n}/${ms.length}`;
    // (plegada: la que se ve es la abierta, si no la que sigues, si no la primera sin hacer o la última)
    const P = this.hud.querySelector('#tl.plega #mPliega');
    if (P) {
      const sigue = ms.find(M => !M.done && M.i === this.game.tracked), ve = ms[this.misAbierta] || sigue || ms.find(M => !M.done) || ms[ms.length - 1];
      for (const i of this.hud.querySelectorAll('#misiones button')) i.classList.toggle('ve', +i.dataset.m === ve?.i);
      const b = P.querySelector('b'); if (b.textContent !== t) b.textContent = t;
    }
    for (const c of this.hud.querySelectorAll('#ribbons .mc, #quest .qn')) c.textContent = t;
    this.doneN = n;
  }
  /** La aventura de Otsagabia: enseña (on) lo que hay que hacer y las cintas junto al icono de la misión, durante ms; si no,
   *  solo el icono */
  verMision(on, ms) {
    const T = this.hud && $('#tl', this.hud); if (!T) return;
    clearTimeout(this.tlT); this.tlT = 0; this.tlVer = !!on; T.classList.toggle('ver', !!on);
    if (on && ms) this.tlT = setTimeout(() => this.verMision(false), ms);
    this.queueFitTop();
  }

  // ---------- las misiones del pueblo: sus iconos y, al tocar uno, la misión ----------
  // Arriba a la izquierda van los cuadrados de las misiones del pueblo (las hechas, llenas de su color y con su marca; la que
  // sigues, con borde blanco), con la mochila y la pausa al final. Al tocar uno, esa pasa a ser la que sigues (la brújula y
  // la luz dorada van a ella) y se despliega debajo lo que hay que hacer: su nombre, el paso de ahora, cuántos lleva y lo
  // lejos que está. Se recoge sola a los 10 s o tocando la pantalla fuera de la barra; tocando otra vez su cuadrado o su tarjeta, se va a hacerla. Nunca se
  // despliega sola (noviembre de 2026: abierta siempre cargaba demasiado el visor); cuando cambia lo que toca hacer, solo
  // late el cuadrado de la misión
  eligeMision(i) {
    const g = this.game, M = g?.missions?.[i]; if (!M) return;
    // (si la flecha no estuviera, style.css, cada casilla elige su misión a la primera)
    const T = this.hud && $('#tl.plega', this.hud), plegada = !!T && !T.classList.contains('abierta') && $('#mPliega', T)?.offsetWidth > 0;
    // (tocar otra vez la misión que ya está desplegada lleva a hacerla, como tocar su tarjeta: junto al vecino que la da o al
    // sitio de su paso siguiente; una ya hecha se recoge. Va antes que lo de la barra plegada: al elegir una misión la barra
    // se pliega con ella a la vista, y el segundo toque la volvía a desplegar en vez de llevar a ella. Solo la primera de
    // la barra llegaba; las demás pedían un tercer toque. El autor, 19 y 20 de noviembre de 2026: «sigue sin funcionar lo
    // de las misiones que pulses y vaya al principio de la misión»)
    if (this.misAbierta === i) { this.sound?.ui?.('click'); this.cierraMision(); this.pliegaMisiones(false); if (!M.done && g.goMission) g.goMission(M); return; }
    // (plegada, la única casilla que se ve es la puerta de todo: tocarla despliega la barra, con su misión debajo)
    if (plegada) { this.sound?.ui?.('click'); if (!M.done) { g.setBook(M); this.qKey = i + '|' + g.stepText(M); } this.pliegaMisiones(true); this.abreMision(i, ABIERTA_MS); return; }
    if (!M.done) { g.setBook(M); this.qKey = i + '|' + g.stepText(M); } else this.sound?.ui?.('click');
    this.misAbierta = i; this.pliegaMisiones(false);   // (elegida: la barra se pliega con ella a la vista, y su tarjeta debajo)
    this.abreMision(i, ABIERTA_MS);
  }
  // (la barra plegada: abrir = todo a la vista; si no, solo la misión que toca, refreshDots)
  pliegaMisiones(abrir) {
    const T = this.hud && $('#tl.plega', this.hud); if (!T) return;
    T.classList.toggle('abierta', abrir); const P = $('#mPliega', T);
    P.setAttribute('aria-expanded', String(abrir)); P.setAttribute('aria-label', abrir ? 'Plegar las misiones' : 'Ver todas las misiones');
    clearTimeout(this.plT); this.plT = 0; if (abrir) this.esperaPlegar();
    this.refreshDots(); this.queueFitTop();
  }
  // (desplegada y sin tocarla, se recoge sola: 10 s, lo que dura la tarjeta de la misión)
  esperaPlegar() { clearTimeout(this.plT); this.plT = setTimeout(() => { this.plT = 0; this.pliegaMisiones(false); }, ABIERTA_MS); }
  lateMision(i) { const b = this.hud?.querySelector(`#misiones button[data-m="${i}"]`); if (!b) return; b.classList.remove('late'); void b.offsetWidth; b.classList.add('late'); }
  abreMision(i, ms) {
    const T = this.hud && $('#tl', this.hud); if (!T) return;
    const Q = $('#quest', T), b = $(`#misiones button[data-m="${i}"]`, T);
    if (b) Q.style.setProperty('--px', Math.round(b.offsetLeft + b.offsetWidth / 2) + 'px');   // (la flechita de la tarjeta, debajo de su casilla)
    this.misAbierta = i; Q.classList.remove('hidden'); this.pintaMision(i); this.refreshDots();
    clearTimeout(this.tlT); this.tlT = ms ? setTimeout(() => this.cierraMision(), ms) : 0;
  }
  // (se recoge: solo quedan los cuadrados)
  cierraMision() {
    clearTimeout(this.tlT); this.tlT = 0; this.misAbierta = null;
    const T = this.hud && $('#tl', this.hud); if (!T) return; $('#quest', T).classList.add('hidden'); this.refreshDots();
  }
  pintaMision(i) {
    const g = this.game, M = g.missions[i], E = this.questEls; if (!M || !E) return;
    const step = g.stepText(M), n = M.steps().length, idx = M.done ? n : Math.min(M.step, n);
    // (la tarjeta: arriba su categoría y cuál es de las del pueblo, o que ya está hecha; su nombre; lo que toca hacer; sus
    // pasos y lo lejos que está. Con el icono en el color de su categoría)
    const eu = isEU(), cat = (eu ? CAT_EU : CAT_ES)[M.cat || CAT[M.type]] || (eu ? 'Misioa' : 'Misión');
    const kick = `${cat} · ${M.done ? (eu ? 'Eginda' : 'Hecha') : `${i + 1} / ${g.missions.length}`}`;
    if (E.small._t !== kick) { E.small._t = kick; E.small.textContent = kick; }
    if (E.tit && E.tit._t !== M.title) { E.tit._t = M.title; E.tit.textContent = M.title; }
    if (E.ic && E.ic._t !== M.icon) { E.ic._t = M.icon; E.ic.innerHTML = I(M.icon || 'star', 26); E.ic.parentElement.style.setProperty('--mc', misionColor(M.type, M.cat)); }
    if (E.qt._t !== step) { E.qt._t = step; E.qt.textContent = step; }
    const key = n + ':' + idx; if (E.pips.dataset.k !== key) { E.pips.dataset.k = key; E.pips.innerHTML = n ? Array.from({ length: n }, (_, k) => `<i class="${k < idx ? 'ok' : k === idx ? 'now' : ''}"></i>`).join('') : ''; }
    const q = this.lastQ, dt = i === g.tracked && q?.dist != null && q.dist < 1000 ? `${Math.round(q.dist)} m` : '';
    if (E.qd._t !== dt) { E.qd._t = dt; E.qd.textContent = dt; }
  }
  setQuestPueblo(q) {
    const g = this.game; this.lastQ = q;
    if (!q) { if (this.misAbierta != null && !g.missions[this.misAbierta]?.done) this.cierraMision(); return; }
    // (lo que toca hacer ha cambiado: late su cuadrado, sin desplegar nada; si está abierta, se pone al día)
    const key = g.tracked + '|' + q.step;
    if (this.qKey !== key) { const primera = this.qKey == null; this.qKey = key; this.refreshDots(); if (!primera) this.lateMision(g.tracked); }
    if (this.misAbierta === g.tracked) this.pintaMision(g.tracked);
  }
  setQuest(q) {
    if (this.esBarra) return this.setQuestPueblo(q);
    const b = $('#quest', this.hud), E = this.questEls;
    if (!q) { if (!this.questHidden) { b.classList.add('hidden'); this.questHidden = true; this.queueFitTop(); } return; }
    if (this.questHidden !== false) { b.classList.remove('hidden'); this.questHidden = false; this.queueFitTop(); }
    // (solo se toca lo que cambia: escribir el mismo texto en cada fotograma también obliga a redibujar la página. Lo
    // último escrito se guarda en el propio elemento (_t): en euskera, lo que se lee del elemento ya está traducido y no
    // coincidiría nunca con el texto en castellano, y se reescribía y volvía a latir en cada fotograma)
    if (this.lastQuestIcon !== q.icon) { E.qe.innerHTML = I(q.icon, 34); this.lastQuestIcon = q.icon; }
    if (E.qt._t !== q.step) { E.qt._t = q.step; E.qt.textContent = q.step; b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); this.refreshDots(); this.verMision(true, 4500); }
    if (E.small._t !== q.title) { E.small._t = q.title; E.small.textContent = q.title; this.queueFitTop(); }
    const pips = E.pips, key = (q.nSteps || 0) + ':' + (q.stepIdx ?? -1);
    if (pips.dataset.k !== key) { pips.dataset.k = key; pips.innerHTML = q.nSteps ? Array.from({ length: q.nSteps }, (_, i) => `<i class="${i < q.stepIdx ? 'ok' : i === q.stepIdx ? 'now' : ''}"></i>`).join('') : ''; }
    const dt = q.dist != null ? (q.dist < 1000 ? `${Math.round(q.dist)} m` : '') : '';
    if (E.qd._t !== dt) { E.qd._t = dt; E.qd.textContent = dt; }
  }
  setRibbons(have, eg) {
    if (!this.hud) return;
    for (const i of this.hud.querySelectorAll('#ribbons i[data-r]')) { const r = RIBBONS.find(x => x.id === i.dataset.r); const on = have.includes(r.id); i.classList.toggle('on', on); i.style.background = on ? r.color : ''; }
    const e = $('#ribbons .eg b', this.hud); if (e) e.textContent = `${eg}/${EGUZKILORES.length}`;
  }
  setPrompt(text) {
    if (!this.hud) return;
    const p = $('#prompt', this.hud), a = $('#cAct', this.hud);
    if (!text) { p.classList.add('hidden'); a.classList.add('off'); this.promptText = null; return; }
    if (this.promptText !== text) {
      $('span', p).textContent = text; this.promptText = text;
      // el icono del botón de acción dice lo que va a pasar
      const k = /pelota/i.test(text) ? 'pelota' : /^Hablar/.test(text) ? 'talk' : /^Saludar/.test(text) ? 'wave' : /^Beber/.test(text) ? 'drop'
        : /^(Mirar|Examinar|Observar|Leer|Ver)/.test(text) ? 'look' : 'hand';
      if (a.dataset.k !== k) { a.dataset.k = k; a.innerHTML = ICON[k]; }
    }
    p.classList.remove('hidden'); a.classList.remove('off');
  }
  // La hora ya no va en la pantalla de juego (no hace falta para jugar y era una pieza más junto al minimapa): se guarda y
  // se ve en la cabecera del mapa y de la pausa, al día si están abiertos
  setClock(s, night) { this.hora = s; this.horaNoche = night; const e = this.modal?.querySelector('.hora-chip'); if (e && e._t !== s + night) { e._t = s + night; e.innerHTML = this.horaChip(true); } }
  horaChip(dentro = false) { if (!this.hora) return ''; const i = `${this.horaNoche ? ICON.moon : ICON.sun}<span>${esc(this.hora)}</span>`; return dentro ? i : `<span class="hora-chip" aria-label="Hora: ${esc(this.hora)}">${i}</span>`; }
  showBinoButton() { $('#bBino', this.hud)?.classList.remove('hidden'); }
  hideBinoButton() { $('#bBino', this.hud)?.classList.add('hidden'); }
  // Avisos en un solo carril: el aviso (con su icono) y la voz del narrador van uno debajo del otro, nunca encima. De
  // cada clase hay como mucho uno: el nuevo sustituye al anterior; el mismo texto solo alarga su tiempo
  note(kind, html, text, ms) {
    if (!this.hud) return;
    let l = $('#lane', this.hud); if (!l) { l = el('<div id="lane" aria-live="polite"></div>'); this.hud.appendChild(l); }
    let n = $('#' + kind, l);
    if (!n) { n = el(`<div id="${kind}" class="note"></div>`); kind === 'toast' ? l.prepend(n) : l.appendChild(n); }
    if (n.dataset.t !== text) { n.innerHTML = html; n.dataset.t = text; n.classList.remove('on'); void n.offsetWidth; }
    n.classList.add('on'); n.hidden = false;
    clearTimeout(n._t); n._t = setTimeout(() => { n.classList.remove('on'); n._t = setTimeout(() => { n.hidden = true; n.dataset.t = ''; }, 400); }, ms);
  }
  // (onVoz: quien quiera, el pueblo de Otsagabia, dice en alto los avisos, premios y cartas que tienen voz grabada)
  toast(text, icon = 'sparkle', ms = 2800) { this.note('toast', `${I(icon, 26)}<span>${esc(text)}</span>`, text, ms); this.onVoz?.(text); }
  // Voz del narrador: frase en cursiva (pistas y momentos de misterio)
  whisper(text, ms = 4000) { this.note('whisper', `<span>${esc(text)}</span>`, text, ms); }
  hudVisible(v) { if (this.hud) { this.hud.style.display = v ? '' : 'none'; if (v) this.queueFitTop(); } }
  setMG(html) { if (!this.hud) return; const m = $('#mg', this.hud); if (!html) m.classList.add('hidden'); else { m.innerHTML = html; m.classList.remove('hidden'); this.colocaMG(m); } }
  // (el avisador de cencerros va arriba, en una píldora: en el centro si cabe; si se acerca a menos de 16 px de la barra de
  //  misiones, como en el móvil tumbado, se centra en el hueco entre la barra y la brújula; y si tampoco cabe ahí, como en
  //  vertical, baja debajo de la fila de arriba y se aparta mientras está abierta la tarjeta de una misión)
  colocaMG(m) {
    m.style.left = m.style.top = ''; m.classList.remove('bajo'); if (!m.querySelector('.meter')) return;
    const t = $('#tl', this.hud)?.getBoundingClientRect(), r = $('#topright', this.hud)?.getBoundingClientRect(), q = m.getBoundingClientRect(), h = this.hud.getBoundingClientRect();
    if (!t || !t.width || q.left >= t.right + 16) return;
    const R = r && r.width && r.left > t.right ? r.left : innerWidth;
    if (R - t.right - 32 >= q.width) { m.style.left = Math.round(Math.min(Math.max((t.right + R) / 2, t.right + 16 + q.width / 2), R - 16 - q.width / 2) - h.left) + 'px'; return; }
    m.classList.add('bajo'); m.style.top = Math.round(Math.max(t.bottom, r && r.width ? r.bottom : 0) + 10 - h.top) + 'px';
  }
  // (las escenas van a toda la pantalla, sin franjas de cine: solo el rótulo de lo que se cuenta)
  setCinematic(on, text) { if (this.subtitle) this.subtitle.textContent = on ? text || '' : ''; }
  // (msg: en vez del negro, el fondo de los deportes con una pelota que bota y lo que se prepara, mientras se carga)
  async fadeOut(msg = '') { this.fade.innerHTML = msg ? `<div class="fade-msg"><i></i><span>${esc(msg)}</span></div>` : ''; this.fade.classList.toggle('msg', !!msg); this.fade.classList.add('on'); await wait(650); }
  async fadeIn() { this.fade.classList.remove('on'); await wait(300); if (!this.fade.classList.contains('on')) { this.fade.classList.remove('msg'); this.fade.innerHTML = ''; } }

  // ---------- Diálogo ----------
  // lines: [{who, look, icon, text, choices:[...], onChoice, notr}] -> devuelve el índice de la última elección (notr: las
  // opciones se quedan como están, sin traducir: las palabras en euskera que preguntan los vecinos)
  dialog(lines) {
    return new Promise(resolve => {
      this.closeModal();
      const d = el(`<div id="dialog" class="glass"><div class="face"></div><div class="body"><h3></h3><h4 hidden></h4><p></p><div class="choices"></div><div class="next">${this.input.touch ? 'Toca para seguir' : 'E / Espacio / clic'} <b>›</b></div></div></div>`);
      // (con el interfaz del pueblo escondido —el campeonato de pelota desde el menú— el diálogo va aparte: dentro no se
      // veía y el juego se quedaba esperando un toque sin nada en pantalla)
      const host = this.hud && this.hud.style.display !== 'none' ? this.hud : document.body;
      if (host === document.body) d.classList.add('solo');
      host.appendChild(d);
      this.dialogOpen = true; document.body.classList.add('talking');
      let i = 0, typing = null, full = '', shown = '', lastChoice = -1, lastFace = null;
      const show = () => {
        const L = lines[i];
        this.onDialogLine?.(L);
        const fk = L.img || (L.look ? JSON.stringify(L.look) : L.icon || 'talk');
        if (fk !== lastFace) {
          lastFace = fk;
          // (los vecinos de Meshy, con su retrato; las demás personas, con las ilustraciones del autor, cabeza y hombros)
          const rv = L.look ? retratoVecino(L.look, L.who) : null;
          // (img: un retrato dado tal cual, como el del botillero en el descanso de la pelota; game/fronton.js)
          $('.face', d).innerHTML = L.img ? `<img class="retrato" src="${L.img}" alt="" draggable="false">` : rv ? `<img class="retrato" src="${rv}" alt="" draggable="false">` : L.look ? `<img class="ilus" src="${vecinoSrc(L.who, !!L.look.female)}" alt="" draggable="false">` : I(L.icon || 'talk', 64);
        }
        $('h3', d).textContent = L.who || '';
        { const h = $('h4', d); h.textContent = L.tit || ''; h.hidden = !L.tit; }   // (tit: un titular encima de lo que dice, como el del botillero en el descanso: qué está pasando, y debajo qué cambiar)
        // (en euskera se escribe ya traducido: si no, se veía el castellano letra a letra y cambiaba al final; al
        // acabar se deja el original para que el traductor lo apunte y el botón «Itzuli» pueda enseñarlo)
        full = L.text || ''; shown = tr(full); let k = 0;
        const p = $('p', d); p.textContent = ''; p.dataset.notr = '';
        const ch = $('.choices', d); ch.innerHTML = ''; ch.toggleAttribute('data-notr', !!L.notr);
        $('.next', d).style.display = L.choices ? 'none' : '';
        clearInterval(typing);
        typing = setInterval(() => {
          k += 2; p.textContent = shown.slice(0, k);
          if (k % 6 === 0) this.sound.ui('talk');
          if (k >= shown.length) { clearInterval(typing); typing = null; delete p.dataset.notr; p.textContent = full; if (L.choices) showChoices(L); }
        }, 20);
        L.onShow?.();
      };
      const showChoices = (L) => {
        const ch = $('.choices', d);
        L.choices.forEach((c, j) => {
          const b = el(`<button><b>${j + 1}</b>${esc(c)}</button>`);
          b.onclick = (e) => { e.stopPropagation(); lastChoice = j; this.sound.ui('click'); const r = L.onChoice?.(j); if (r && r.length) { lines.splice(i + 1, 0, ...r); } advance(true); };
          ch.appendChild(b);
        });
      };
      const advance = (fromChoice) => {
        const L = lines[i];
        if (typing) { clearInterval(typing); typing = null; const p = $('p', d); delete p.dataset.notr; p.textContent = full; if (L.choices) showChoices(L); return; }
        if (L.choices && !fromChoice) return;
        i++;
        if (i >= lines.length) { cleanup(); resolve(lastChoice); return; }
        show();
      };
      const onKey = (e) => { const k = e.key.toLowerCase(); e.stopImmediatePropagation(); if (k === 'e' || k === ' ' || k === 'enter') { e.preventDefault(); advance(false); } else if (/^[1-4]$/.test(k)) { const b = d.querySelectorAll('.choices button')[+k - 1]; b?.click(); } };
      const onTap = (e) => { if (e.target.closest('.choices')) return; advance(false); };
      d.addEventListener('pointerdown', onTap);
      const canvasTap = (e) => { if (e.target.id === 'c') advance(false); };
      addEventListener('keydown', onKey, true);
      addEventListener('pointerdown', canvasTap);
      const cleanup = () => { this._dlgCleanup = null; clearInterval(typing); removeEventListener('keydown', onKey, true); removeEventListener('pointerdown', canvasTap); d.remove(); this.dialogOpen = false; document.body.classList.remove('talking'); };
      this._dlgCleanup = () => { cleanup(); resolve(-1); };
      show();
    });
  }

  // ---------- Premio (Salazar) ----------
  reward({ icon, ribbon, title, text, stamp, button = 'Seguir jugando' }) {
    return new Promise(res => {
      this.sound.fanfare();
      const r = el(`<div id="reward"><div class="card2">
        ${stamp ? `<div class="stamp">${stamp}</div>` : ribbon ? `<div class="rib" style="background:${ribbon}"></div>` : `<div class="big">${I(icon || 'star', 96)}</div>`}
        <h2>${esc(title)}</h2><p>${esc(text || '')}</p><button class="btn primary">${esc(button)}</button></div></div>`);
      document.body.appendChild(r);
      this.modal = r;
      const btn = $('button', r); setTimeout(() => btn.focus(), 50);
      const vz = setTimeout(() => this.onVoz?.(`${title} ${text || ''}`), 900);   // (después de la fanfarria)
      const close = () => { clearTimeout(vz); this.onVoz?.(null); r.remove(); this.modal = null; removeEventListener('keydown', k, true); this.sound.ui('click'); res(); };
      const k = windowKeys((e) => { e.stopImmediatePropagation(); if (['e', 'enter', ' ', 'escape'].includes(e.key.toLowerCase())) { e.preventDefault(); close(); } }, 400);
      addEventListener('keydown', k, true);
      btn.onclick = close;
    });
  }

  closeModal() { if (this.modal) { this.mapView?.destroy(); this.mapView = null; this.modal.remove(); this.modal = null; this.onVoz?.(null); this.onModalClose?.(); } }
  get busy() { return !!this.modal || this.dialogOpen; }

  screen(inner, cls = '') {
    this.closeModal();
    this.sound.ui('open');
    const s = el(`<div class="screen ${cls}"><div class="paper">${inner}</div></div>`);
    document.body.appendChild(s);
    this.modal = s;
    s.addEventListener('pointerdown', e => { if (e.target === s) this.closeModal(); });
    s.querySelectorAll('.close').forEach(b => b.onclick = () => this.closeModal());
    const onKey = (e) => { if (!document.body.contains(s)) { removeEventListener('keydown', onKey, true); return; } const k = e.key.toLowerCase(); if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return; e.stopImmediatePropagation(); if (['escape', 'c', 'm'].includes(k)) { e.preventDefault(); this.closeModal(); removeEventListener('keydown', onKey, true); } };
    addEventListener('keydown', onKey, true);
    return s;
  }
  closeBtn() { return `<button class="close" aria-label="Cerrar">${I('close', 22)}</button>`; }

  // ---------- Cuaderno ----------
  openBook(tab = 'misiones') {
    if (this.game.kind === 'town') return this.openTownBook(tab);
    const g = this.game, st = g.state;
    const tabs = [['misiones', 'Misiones'], ['saberes', 'Saberes'], ['animales', 'Animales'], ['pasaporte', 'Pasaporte']];
    const s = this.screen(`<header><h2>${I('book', 30)} Cuaderno de ${esc(st.name)}</h2>${this.closeBtn()}</header>
      <div class="tabs">${tabs.map(([id, n]) => `<button data-t="${id}" class="${id === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="pbody"></div>`);
    const body = $('.pbody', s);
    const render = (t) => {
      s.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
      if (t === 'misiones') {
        const ids = Object.keys(QUESTS);
        body.innerHTML = `<div class="qlist">${ids.map(id => {
          const q = QUESTS[id], qs = st.quests[id] || { state: 'locked' };
          const rib = RIBBONS.find(r => r.id === q.ribbon);
          const label = { locked: 'Bloqueada', available: 'Nueva', active: 'En curso', done: 'Hecha' }[qs.state];
          const stepTxt = qs.state === 'done' ? '¡Completada!' : qs.state === 'locked' ? 'Reúne las 8 cintas' : g.stepText(id);
          const go = ['active', 'available'].includes(qs.state) ? `<button type="button" class="qgo ${qs.state}" data-go="${id}" aria-label="Ir: ${esc(q.title)}" title="${esc(q.title)}">${flecha(26)}</button>` : '';
          return `<div class="qitem ${st.tracked === id ? 'sigue' : ''} ${qs.state}" data-q="${id}"><div class="qi">${I(q.icon, 40)}${rib ? `<div class="rb" style="background:${qs.state === 'done' ? rib.color : '#cbc2e0'}"></div>` : ''}</div><div class="qb"><div class="qh"><b>${q.title}</b><span class="state">${label}</span></div><small>${esc(stepTxt)}</small></div>${go}</div>`;
        }).join('')}</div><p class="keys" style="margin-top:12px">Toca la flecha y viajas junto a quien te la explica.</p>`;
        body.querySelectorAll('.qitem').forEach(n => n.onclick = () => { const id = n.dataset.q; if (['active', 'available'].includes(st.quests[id]?.state)) { g.track(id); this.sound.ui('click'); render('misiones'); } });
        body.querySelectorAll('[data-go]').forEach(b => b.onclick = (e) => { e.stopPropagation(); this.sound.ui('click'); this.closeModal(); g.goMission?.(b.dataset.go); });
      } else if (t === 'saberes' || t === 'animales') {
        const list = CARDS.filter(c => t === 'animales' ? c.cat === 'Animales' : c.cat !== 'Animales');
        const cats = [...new Set(list.map(c => c.cat))];
        body.innerHTML = `<div class="stats"><div>${I('book')} ${st.cards.length}/${CARDS.length} cartas</div>${t === 'animales' ? `<div>${I('binoculars')} ${st.observed.length}/${Object.keys(SPECIES_OBS).length} observados</div>` : ''}</div>` +
          cats.map(cat => `<div class="sectionT">${cat}</div><div class="cards">${list.filter(c => c.cat === cat).map(c => {
            const has = st.cards.includes(c.id);
            return `<button class="card ${has ? '' : 'locked'}" data-c="${c.id}"><div class="in"><div class="f"><small>${c.cat}</small><div class="e">${has ? I(c.icon, 56) : I('lock', 44)}</div><b>${has ? c.title : '¿?'}</b></div><div class="b">${has ? esc(c.text) : 'Sigue explorando para descubrir esta carta.'}</div></div></button>`;
          }).join('')}</div>`).join('');
        body.querySelectorAll('.card').forEach(c => c.onclick = () => { if (!c.classList.contains('locked')) { c.classList.toggle('flip'); this.sound.ui('click'); this.onVoz?.(c.classList.contains('flip') ? CARDS.find(x => x.id === c.dataset.c)?.text : null); } });
      } else {
        const r = st.ribbons.length;
        body.innerHTML = `<div class="stats"><div>${I('ribbon')} ${r}/8 cintas</div><div>${I('eguzkilore')} ${st.eguz.length}/${EGUZKILORES.length} eguzkilores</div><div>${I('book')} ${st.cards.length} ${st.cards.length === 1 ? 'carta' : 'cartas'}</div><div>${I('star')} ${st.stars} ${st.stars === 1 ? 'estrella' : 'estrellas'}</div></div>
          <div class="sectionT">Cintas para la fiesta</div><div class="cards">${RIBBONS.map(rb => `<div class="card ${st.ribbons.includes(rb.id) ? '' : 'locked'}" style="height:120px"><div class="in"><div class="f" style="align-items:center;justify-content:center"><div style="width:22px;height:54px;background:${rb.color};clip-path:polygon(0 0,100% 0,100% 100%,50% 80%,0 100%)"></div><b style="text-align:center">${rb.name}</b><small>${rb.eu}</small></div></div></div>`).join('')}</div>
          <div class="sectionT">Sello del pasaporte</div><p>${st.done ? '¡Sellado en Muskilda! Eres parte de la fiesta del valle.' : 'Consigue las ocho cintas y baila en Muskilda para sellarlo.'}</p>
          <p class="keys">Otsagabia/Ochagavía está en el Pirineo navarro. El pueblo del juego es una interpretación: la posición de casas y calles no es un plano exacto.</p>`;
      }
    };
    s.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { this.sound.ui('click'); render(b.dataset.t); });
    render(tab);
  }
  openTownBook(tab) {
    const g = this.game, d = g.def, c = g.comarca;
    const tabs = [['misiones', 'Misiones'], ['lugares', 'Lugares'], ['comarca', c?.name || 'Comarca'], ['hitzak', 'Euskera']];
    const s = this.screen(`<header><h2>${I('book', 30)} ${esc(d.name)}</h2>${this.closeBtn()}</header>
      <div class="tabs">${tabs.map(([id, n]) => `<button data-t="${id}" class="${id === tab ? 'on' : ''}">${esc(n)}</button>`).join('')}</div><div class="pbody"></div>`);
    const body = $('.pbody', s);
    const render = (t) => {
      s.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
      if (t === 'misiones') {
        const doneN = g.missions.filter(M => M.done).length;
        // (en orden: la que sigues, las empezadas, las nuevas y, al final, las hechas)
        const orden = (M) => M.done ? 3 : g.tracked === M.i ? 0 : M.step > 0 ? 1 : 2;
        body.innerHTML = `<div class="tprog"><div class="bar"><i style="width:${doneN / g.missions.length * 100}%"></i></div><span>${doneN}/${g.missions.length} misiones · ${g.ts.stamp ? 'sello conseguido' : 'completa todas para ganar el sello'}</span></div>
        <div class="qlist">${[...g.missions].sort((a, b) => orden(a) - orden(b)).map(M => {
          const st = M.done ? 'done' : M.step > 0 ? 'active' : 'available';
          const steps = M.steps();
          // (los pasos enteros, solo en la que sigues; en las demás, el siguiente paso, y al tocarla se despliegan: así caben
          // más misiones a la vista. Una barra con un tramo por paso dice de un vistazo cuánto falta)
          const open = g.tracked === M.i && !M.done;
          return `<div class="qitem ${g.tracked === M.i ? 'sigue' : ''}${open ? ' abierta' : ''} ${st}" data-m="${M.i}"><div class="qi">${I(M.icon, 40)}</div><div class="qb">
            <div class="qh"><b>${esc(M.title)}</b><span class="state">${{ done: 'Hecha', active: 'En curso', available: 'Nueva' }[st]}</span></div>
            ${M.host ? `<small>Con ${esc(M.host.name)}</small>` : ''}
            <div class="qbar" style="--n:${steps.length}">${steps.map((x, k) => `<i class="${M.done || k < M.step ? 'ok' : k === M.step ? 'now' : ''}"></i>`).join('')}</div>
            ${open ? `<ol class="steps">${steps.map((x, k) => `<li class="${k < M.step ? 'ok' : k === M.step ? 'now' : ''}">${esc(x)}</li>`).join('')}</ol>`
              : M.done || !M.step ? '' : `<p class="qnext"><span class="qn">Paso ${Math.min(M.step + 1, steps.length)} de ${steps.length}</span> <span>${esc(steps[Math.min(M.step, steps.length - 1)] || '')}</span></p>`}</div>
            <button type="button" class="qgo ${st}" data-go="${M.i}" aria-label="Ir: ${esc(M.title)}" title="${esc(M.title)}">${flecha(26)}</button></div>`;
        }).join('')}</div><p class="keys">Toca la flecha y viajas junto al vecino que te la explica.</p>`;
        body.querySelectorAll('.qitem').forEach(n => n.onclick = () => { g.setBook(g.missions[+n.dataset.m]); render('misiones'); });
        // (viajar a la misión: junto al vecino que la da o, si ya está en marcha, al sitio de su paso siguiente)
        body.querySelectorAll('[data-go]').forEach(b => b.onclick = (e) => { e.stopPropagation(); this.sound.ui('click'); this.closeModal(); g.goMission?.(g.missions[+b.dataset.go]); });
      } else if (t === 'lugares') {
        const V = g.missions.find(M => M.type === 'visit');
        const places = V ? V.places : [];
        body.innerHTML = `<p>${esc(d.intro || '')}</p><div class="cards">${places.map(p => { const has = g.P.cards.includes(d.id + ':' + p.name); return `<button class="card ${has ? '' : 'locked'}"><div class="in"><div class="f"><small>${p.kind === 'church' ? 'Iglesia' : 'Patrimonio'}</small><div class="e">${has ? I(p.kind === 'church' ? 'church' : p.kind, 56) : I('lock', 44)}</div><b>${has ? esc(p.name) : '¿?'}</b></div><div class="b">${has ? esc(p.text) : 'Visítalo para descubrirlo.'}</div></div></button>`; }).join('')}</div>`;
        body.querySelectorAll('.card').forEach(x => x.onclick = () => { if (!x.classList.contains('locked')) { x.classList.toggle('flip'); this.sound.ui('click'); } });
      } else if (t === 'hitzak') {
        // las palabras en euskera que enseñan los vecinos: las que sabes, con una estrella si la acertaste; de las que
        // faltan se ve el castellano, para saber qué buscar (las dos columnas, sin pasar por el traductor); y debajo, las
        // conversaciones: lo que te dicen y lo que se contesta
        const K = g.P.hitzak || {}, n = Object.values(HITZAK).flat().filter(([eu]) => K[eu]).length, H = g.P.hizketak || {}, nh = HIZKETAK.filter(h => H[h.id]).length;
        body.innerHTML = `<div class="tprog"><div class="bar"><i style="width:${n / HITZAK_N * 100}%"></i></div><span>${n} de ${HITZAK_N} palabras</span></div>
          <p class="keys">Saluda a los vecinos: cada uno te enseña una palabra en euskera de lo que está haciendo y te pregunta si la recuerdas.</p>
          ${Object.entries(HITZAK).map(([k, L]) => `<div class="sectionT">${esc(HITZAK_TEMA[k])}</div><table class="hz-voc"><tbody>${L.map(([eu, es]) => `<tr class="${K[eu] ? '' : 'lk'}"><th data-notr lang="eu">${K[eu] ? esc(eu) : '¿?'}</th><td data-notr lang="es">${esc(es)}</td><td class="hz-ok">${K[eu] > 1 ? I('star', 18) : ''}</td></tr>`).join('')}</tbody></table>`).join('')}
          <div class="sectionT">Conversaciones</div><div class="tprog"><div class="bar"><i style="width:${nh / HIZKETAK_N * 100}%"></i></div><span>${nh} de ${HIZKETAK_N} conversaciones</span></div>
          <p class="keys">Cuando ya sabes unas cuantas palabras, los vecinos te hablan en euskera y eliges qué contestar.</p>
          ${HIZKETAK.map(h => { const [[aEu, aEs], [oEu, oEs]] = hizketaLines(h).map(([eu, es]) => [eu.replace('{izena}', () => g.P.name || 'Iñigo'), es.replace('{izena}', () => g.P.name || 'Iñigo')]), v = H[h.id];
            return `<table class="hz-voc hz-conv ${v ? '' : 'lk'}"><tbody><tr><th data-notr lang="eu">${v ? esc(aEu) : '¿?'}</th><td data-notr lang="es">${esc(aEs)}</td><td class="hz-ok" rowspan="2">${v > 1 ? I('star', 18) : ''}</td></tr><tr><th data-notr lang="eu">${v ? '› ' + esc(oEu) : '¿?'}</th><td data-notr lang="es">${v ? esc(oEs) : ''}</td></tr></tbody></table>`; }).join('')}`;
      } else {
        const C = c?.culture || {};
        const block = (ic, k, o) => o ? `<div class="cult">${I(ic, 44)}<div><small>${k}${o.date ? ' · ' + esc(o.date) : ''}</small><b>${esc(o.title)}</b><p>${esc(o.text)}</p></div></div>` : '';
        body.innerHTML = `<div class="cultgrid">${block('dance', 'Danza', C.dance)}${block('mask', 'Carnaval', C.carnival)}${block('flag', 'Fiesta', C.festival)}${block('ribbon', 'Traje', C.costume)}</div>
          ${c?.nature ? `<div class="sectionT">Naturaleza de ${esc(c.name)}</div><p><b>Animales:</b> ${esc(c.nature.animals.join(', '))}<br><b>Árboles:</b> ${esc(c.nature.trees.join(', '))}<br><b>Flores:</b> ${esc(c.nature.flowers.join(', '))}</p>` : ''}`;
      }
    };
    s.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { this.sound.ui('click'); render(b.dataset.t); });
    render(tab);
  }

  // ---------- Mapa ----------
  buildMapCanvas(houses = []) {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d'), img = g.createImageData(S, S), d = img.data;
    const k = (N - 1) / S;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = Math.min(N - 2, Math.floor(x * k)), j = Math.min(N - 2, Math.floor(y * k)), q = j * N + i;
      const h = H[q], hx = H[q + 1] - H[q], hz = H[q + N] - H[q];
      const shade = clamp(1 + (-hx - hz) * 0.25, 0.6, 1.3);
      let r = 118, gg = 168, b = 84;
      const f = SURF.forest[q] / 255; r -= f * 60; gg -= f * 55; b -= f * 35;
      const rock = SURF.rock[q] / 255; r += (140 - r) * rock; gg += (136 - gg) * rock; b += (126 - b) * rock;
      if (h > 135) { r = 238; gg = 240; b = 242; }
      const st = SURF.street[q] / 255, dt = SURF.dirt[q] / 255;
      r += (205 - r) * st; gg += (196 - gg) * st; b += (178 - b) * st;
      r += (196 - r) * dt; gg += (160 - gg) * dt; b += (110 - b) * dt;
      if (SURF.water[q]) { r = 70; gg = 150; b = 190; }
      const o = (y * S + x) * 4;
      d[o] = r * shade; d[o + 1] = gg * shade; d[o + 2] = b * shade; d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    // fondo del mapa grande: solo el relieve, suave (interpolado); bosque, campos, calles, agua y casas van en vector
    const base = document.createElement('canvas'); base.width = base.height = S;
    { const bg = base.getContext('2d'), bi = bg.createImageData(S, S), bd = bi.data, at = (a, fx, fy) => { const i = Math.min(N - 2, Math.floor(fx)), j = Math.min(N - 2, Math.floor(fy)), u = fx - i, w = fy - j, q = j * N + i; return (a[q] * (1 - u) + a[q + 1] * u) * (1 - w) + (a[q + N] * (1 - u) + a[q + N + 1] * u) * w; };
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const fx = x * k, fy = y * k, h = at(H, fx, fy), hx = at(H, fx + 1, fy) - h, hz = at(H, fx, fy + 1) - h;
        const shade = clamp(1 + (-hx - hz) * 0.22, 0.65, 1.25), snow = clamp((h - 128) / 14, 0, 1);
        const o = (y * S + x) * 4;
        bd[o] = (124 + (238 - 124) * snow) * shade; bd[o + 1] = (172 + (240 - 172) * snow) * shade; bd[o + 2] = (90 + (242 - 90) * snow) * shade; bd[o + 3] = 255;
      }
      bg.putImageData(bi, 0, 0); }
    this.mapBase = base; this.mapHouseList = houses; this.mapVec = null;
    // el mapa en vector se prepara en un momento tranquilo, para que se abra al instante
    const job = this.mapVecJob = buildMapVectorsIdle((vec) => { if (this.mapVecJob === job) { this.mapVec = vec; this.mapView?.redraw?.(); } });
    const toM = (x, z) => [(x + HALF) / (2 * HALF) * S, (z + HALF) / (2 * HALF) * S];
    g.fillStyle = '#b44a3a';
    for (const hs of houses) { const [x, y] = toM(hs.x, hs.z); g.save(); g.translate(x, y); g.rotate(-(hs.ry || 0)); g.fillRect(-(hs.w || 8) / 4, -(hs.d || 8) / 4, (hs.w || 8) / 2, (hs.d || 8) / 2); g.restore(); }
    this.mapImg = c;
    this.toMap = toM;
  }
  // una marca: el icono en su círculo claro; con color (las misiones), el aro de su categoría; con badge, su marca arriba
  // a la derecha: «nueva» (el «!» de por empezar) u «ok» (hecha: verde sobre amarillo, como todas las marcas de hecho)
  drawIcon(g, name, x, y, r, color = null, badge = null) {
    g.fillStyle = 'rgba(255,250,240,.94)'; g.strokeStyle = color || 'rgba(43,29,18,.8)'; g.lineWidth = color ? Math.max(2, r * 0.2) : Math.max(1.5, r * 0.14);
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
    if (color) { g.strokeStyle = 'rgba(28,11,58,.7)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r + g.lineWidth + Math.max(2, r * 0.2) / 2, 0, 7); g.stroke(); }
    const im = iconImage(name); if (im.complete && im.naturalWidth) g.drawImage(im, x - r * 0.78, y - r * 0.78, r * 1.56, r * 1.56);
    if (badge) {
      const br = Math.max(5, r * 0.45), bx = x + r * 0.78, by = y - r * 0.78;
      g.fillStyle = '#ffd166'; g.strokeStyle = 'rgba(28,11,58,.9)'; g.lineWidth = Math.max(1.5, br * 0.28); g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill(); g.stroke();
      g.save(); g.translate(bx, by);
      if (badge === 'ok') { g.strokeStyle = '#148a3f'; g.lineWidth = br * 0.36; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-br * 0.45, 0); g.lineTo(-br * 0.1, br * 0.38); g.lineTo(br * 0.5, -br * 0.38); g.stroke(); }
      else { g.fillStyle = '#2a0638'; g.fillRect(-br * 0.13, -br * 0.6, br * 0.26, br * 0.72); g.beginPath(); g.arc(0, br * 0.45, br * 0.15, 0, 7); g.fill(); }
      g.restore();
    }
  }
  drawPlayer(g, x, y, heading, s = 1) {
    g.save(); g.translate(x, y); g.rotate(-heading + Math.PI);
    g.fillStyle = '#ff4f6d'; g.strokeStyle = '#fff'; g.lineWidth = 2.5 * s;
    g.beginPath(); g.moveTo(0, -11 * s); g.lineTo(8 * s, 9 * s); g.lineTo(0, 4 * s); g.lineTo(-8 * s, 9 * s); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  // El minimapa con la brújula en su borde. El mapa gira con la cámara (arriba, hacia donde miras) y alrededor, en un
  // anillo, van los puntos cardinales (la N en rosa), las rayas de los intermedios, los iconos de las misiones que quedan
  // fuera del mapa, cada uno hacia donde está, y el objetivo: una punta rosa en el anillo que señala hacia él (y su punto
  // dentro del mapa si cabe). Sin la distancia en metros: el autor la quitó (noviembre de 2026). Antes todo esto iba en una barra
  // aparte, arriba en el centro de la pantalla
  updateMinimap(player, camYaw, markers, target, ruta = null) {
    if (!this.mini) return;
    const css = this.box(this.mini.canvas)[0];
    if (!css) return;
    const ms = this.miniSig ||= {}, nm = markers ? markers.length : 0, now = performance.now();
    if (now - ms.t < 250 && ms.cy === camYaw && ms.cx === player.pos.x && ms.cz === player.pos.z && ms.h === player.heading && ms.tx === target?.x && ms.tz === target?.z && ms.n === nm && ms.css === css && ms.r === ruta?.id) return;
    ms.t = now; ms.cy = camYaw; ms.cx = player.pos.x; ms.cz = player.pos.z; ms.h = player.heading; ms.tx = target?.x; ms.tz = target?.z; ms.n = nm; ms.css = css; ms.r = ruta?.id;
    const g = this.mini, S = 248, R = S / 2, zoom = 1.8, k = S / css;   // (k: puntos del lienzo por píxel de pantalla)
    // (el lienzo, a los píxeles de verdad de la pantalla: en el iPhone, 92 px por 3, unos 276, nítido; antes era siempre de
    // 248 y allí se estiraba y salía blando, y en el ordenador, con 136 px, se dibujaba casi el doble de lo que se ve. Se
    // dibuja en 248 puntos, como siempre, con la escala f)
    const fis = Math.round(Math.min(420, Math.max(120, css * Math.min(3, devicePixelRatio || 1)))), cv = g.canvas;
    if (cv.width !== fis) { cv.width = cv.height = fis; }
    const f = fis / S; g.setTransform(f, 0, 0, f, 0, 0);
    const mpp = (2 * HALF) / 512, band = Math.min(R * 0.34, 15 * k), Ri = R - band, Rm = R - band / 2;
    const px = (player.pos.x + HALF) / mpp, pz = (player.pos.z + HALF) / mpp;
    const enMapa = (x, z) => [((x + HALF) / mpp - px) * zoom, ((z + HALF) / mpp - pz) * zoom];
    g.save(); g.clearRect(0, 0, S, S); g.translate(R, R);
    // el mapa, girado con la cámara; las marcas que caben dentro del anillo
    g.save(); g.rotate(camYaw);
    g.drawImage(this.mapImg, -px * zoom, -pz * zoom, 512 * zoom, 512 * zoom);
    // la ruta por calles y caminos, como un GPS: rosa a la misión, dorada a un destino marcado; desde donde estás
    const oro = !!target?.destino, colRuta = oro ? '#ffd34d' : '#ff7ac8';
    if (ruta?.pts?.length > 1) {
      g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0);
      let pasado = true; for (const q of ruta.pts) { const [x, y] = enMapa(q.x, q.z); if (pasado && Math.hypot(x, y) < 6) continue; pasado = false; g.lineTo(x, y); }
      g.strokeStyle = 'rgba(28,11,58,.75)'; g.lineWidth = 11; g.stroke(); g.strokeStyle = colRuta; g.lineWidth = 6; g.stroke(); g.restore();
    }
    const fuera = [];
    for (const m of markers || []) {
      const [x, y] = enMapa(m.x, m.z);
      if (Math.hypot(x, y) <= Ri - 10) { g.save(); g.translate(x, y); g.rotate(-camYaw); this.drawIcon(g, m.icon, 0, 0, m.small ? 7 : 11, m.color); g.restore(); }
      else if (m.icon && !m.small && !(target && Math.abs(m.x - target.x) + Math.abs(m.z - target.z) < 1)) fuera.push(m);
    }
    if (target) {
      const [x, y] = enMapa(target.x, target.z);
      if (Math.hypot(x, y) <= Ri - 10) { g.fillStyle = colRuta; g.strokeStyle = '#2a0638'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.stroke(); }
    }
    g.restore();
    // el anillo de la brújula (dos vueltas justas, de 0 a 2π: con 7 radianes, la de dentro, al revés, se quedaba 41° corta
    // y por ese hueco se veía una cuña del mapa sobre el anillo, debajo de la N)
    const V = 2 * Math.PI;
    g.beginPath(); g.arc(0, 0, R + 1, 0, V); g.arc(0, 0, Ri, V, 0, true); g.fillStyle = 'rgba(20, 8, 44, .84)'; g.fill();
    g.beginPath(); g.arc(0, 0, Ri, 0, 7); g.strokeStyle = 'rgba(255, 255, 255, .4)'; g.lineWidth = Math.max(1, 0.8 * k); g.stroke();
    const cs = Math.cos(camYaw), sn = Math.sin(camYaw);
    const rumbo = (x, z) => { const dx = x - player.pos.x, dz = z - player.pos.z; return Math.atan2(dx * cs - dz * sn, -(dx * sn + dz * cs)); };
    const en = (a, r) => [r * Math.sin(a), -r * Math.cos(a)];
    const cerca = (a, b, w) => Math.abs(((a - b + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) < w;
    const at = target ? rumbo(target.x, target.z) : null, W = 0.3;   // (W: lo que ocupa una letra o una marca en el anillo)
    // (lo que ocupa cada cosa en el anillo, medido: entre una letra, un icono y la punta del objetivo quedan siempre 7 px
    // de pantalla; antes se apartaban un ángulo fijo y en el minimapa pequeño el icono casi tocaba la letra)
    const hueco = 7 * k, ang = (l) => l / Rm, rIc = band * 0.3, rvIc = rIc + 2.5, medT = band * 0.42 * 0.85;
    // rayas: largas en los intermedios (NE, SE…), cortas entre medias
    g.strokeStyle = 'rgba(230, 220, 255, .55)'; g.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      if (i % 4 === 0) continue;
      const a = camYaw + i * Math.PI / 8, L = i % 2 ? band * 0.2 : band * 0.38, [x0, y0] = en(a, R - 2.5 * k), [x1, y1] = en(a, R - 2.5 * k - L);
      if (at != null && cerca(a, at, W * 0.6)) continue;
      g.lineWidth = (i % 2 ? 1 : 1.6) * k; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
    // los puntos cardinales (si el objetivo cae justo encima de uno, ese punto deja su sitio a la punta del objetivo)
    const NOM = document.documentElement.lang === 'eu' ? ['I', 'E', 'H', 'M'] : ['N', 'E', 'S', 'O'], letras = [];
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(11 * k)}px 'MZ Texto', Nunito, sans-serif`;
    for (let i = 0; i < 4; i++) {
      const a = camYaw + i * Math.PI / 2, m = Math.max(g.measureText(NOM[i]).width / 2, 4.5 * k);
      if (at != null && cerca(a, at, ang(m + medT + hueco))) continue;
      const [x, y] = en(a, Rm); letras.push({ a, m });
      g.fillStyle = i === 0 ? '#ff7ac8' : '#ffffff'; g.fillText(NOM[i], x, y + 0.5 * k);
    }
    // las misiones de fuera del mapa, hacia donde están (sin montarse con las letras, el objetivo ni entre ellas)
    const puestos = [];
    for (const m of fuera) {
      const a = rumbo(m.x, m.z);
      if (letras.some(b => cerca(a, b.a, ang(b.m + rvIc + hueco))) || (at != null && cerca(a, at, ang(medT + rvIc + hueco))) || puestos.some(b => cerca(a, b, ang(2 * rvIc + hueco * 0.6)))) continue;
      puestos.push(a); const [x, y] = en(a, Rm); this.drawIcon(g, m.icon, x, y, rIc, m.color);
    }
    // el objetivo: una punta rosa en el anillo que señala hacia fuera, hacia él
    if (at != null) {
      const [x, y] = en(at, Rm), s = band * 0.42;
      g.save(); g.translate(x, y); g.rotate(at); g.shadowColor = oro ? 'rgba(255, 211, 77, .9)' : 'rgba(255, 122, 200, .9)'; g.shadowBlur = 6 * k;
      g.fillStyle = colRuta; g.strokeStyle = '#2a0638'; g.lineWidth = 1.2 * k;
      g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.85, s * 0.7); g.lineTo(0, s * 0.3); g.lineTo(-s * 0.85, s * 0.7); g.closePath(); g.fill(); g.shadowBlur = 0; g.stroke(); g.restore();
    }
    g.restore();
    this.drawPlayer(g, R, R, player.heading - camYaw, 1.3);
  }

  // El mapa del pueblo: a un lado el mapa, que se amplía y se toca, con el camino hasta lo que sigues; al otro, las
  // misiones del pueblo, cada una con su icono del color de su categoría, lo que toca hacer y lo lejos que está. Al tocar
  // una, pasa a ser la que sigues: el mapa va a ella, se ve su camino y su ficha, con el botón para ir. En el valle de
  // Otsagabia, el mapa solo, como antes
  openMap() {
    const g = this.game, town = g.kind === 'town', touch = this.input.touch;
    const camino = '<svg class="lg-ruta" viewBox="0 0 30 10" width="30" height="10" aria-hidden="true"><path d="M3 5h24" stroke="#1c0b3a" stroke-width="7" stroke-linecap="round"/><path d="M3 5h24" stroke="#ff7ac8" stroke-width="3.5" stroke-dasharray="5 4" stroke-linecap="round"/></svg>';
    const leyenda = town ? `<span>${I('pin', 20)} la que sigues</span><span>${I('flag', 20)} tu destino</span><span>${camino} camino</span><span><i class="lg-b nueva">!</i> por empezar</span><span><i class="lg-b ok">✓</i> hecha</span><span>${I('pelota', 20)} frontón</span>`
      : `<span>${I('exclaim', 20)} misión nueva</span><span>${I('check', 20)} misión hecha</span><span>${I('pin', 20)} objetivo</span><span>${I('pelota', 20)} frontón</span><span>${I('eguzkilore', 20)} eguzkilore</span>`;
    const s = this.screen(`<header><h2>${I('map', 30)} ${town ? 'Mapa de ' + esc(g.def.name) : 'Mapa del valle'}</h2>${this.horaChip()}${this.closeBtn()}</header><div class="pbody${town ? ' con-mq' : ''}"><div id="mapbox"><canvas></canvas></div>${town ? this.misionesMapa() : ''}
      <div class="legend">${leyenda}<em>${touch ? 'Pellizca o usa + y − para ampliar · arrastra para moverte · toca un sitio para marcar tu destino' : 'Rueda o + y − para ampliar · arrastra para moverte · haz clic en un sitio para marcar tu destino'}</em></div></div>`, 'mapscr');
    this.mapView = mountMapView(this, $('#mapbox', s), { fitRadius: town ? 260 : 240, onDestino: () => pintaLugares() });
    if (!town) return;
    s.querySelectorAll('[data-mq]').forEach(b => b.onclick = () => {
      const M = g.missions[+b.dataset.mq]; if (!M) return;
      if (!M.done) { g.setBook(M); s.querySelectorAll('[data-mq]').forEach(x => x.classList.toggle('cur', x === b)); } else this.sound?.ui?.('click');
      this.mapView?.mision(M.i);
    });
    // las pestañas: las misiones o los lugares del pueblo (tocar uno lo marca como destino y el mapa va allí)
    const pintaLugares = () => { const L = s.querySelector('[data-pane="lug"]'); if (!L) return; L.innerHTML = this.lugaresMapa(); L.querySelectorAll('[data-lug]').forEach(b => b.onclick = () => {
      const it = this._lugares[+b.dataset.lug]; if (!it) return;
      const D = g.destino, esD = D && Math.hypot(D.x - it.x, D.z - it.z) < 3;
      g.marcaDestino(esD ? null : { x: it.x, z: it.z, nombre: it.label }); if (!esD) this.mapView?.centra(it.x, it.z); this.mapView?.redraw(); pintaLugares();
    }); };
    s.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => {
      const lug = t.dataset.tab === 'lug'; this.sound?.ui?.('click');
      s.querySelectorAll('[data-tab]').forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', String(x === t)); });
      s.querySelector('[data-pane="mis"]').hidden = lug; s.querySelector('[data-pane="lug"]').hidden = !lug;
      if (lug) pintaLugares();
    });
  }
  // (los lugares: la iglesia, los monumentos, el frontón, la granja, los campos…, del más cerca al más lejos; el que es tu
  // destino, encendido y con «Quitar»)
  lugaresMapa() {
    const g = this.game, P = g.player.pos, D = g.destino;
    const L = this._lugares = (g.mapLabels ? g.mapLabels() : []).filter(l => l.icon && l.label).map(l => ({ ...l, label: tr(l.label), d: Math.hypot(l.x - P.x, l.z - P.z) })).sort((a, b) => a.d - b.d);
    const dist = (d) => d < 1000 ? `${Math.round(d)} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`;
    return L.map((l, i) => { const esD = D && Math.hypot(D.x - l.x, D.z - l.z) < 3;
      return `<button type="button" class="mq-i lug${esD ? ' cur dest' : ''}" data-lug="${i}" role="listitem"><span class="mq-ic">${I(l.icon, 26)}</span><span class="mq-t"><b>${esc(l.label)}</b>${esD ? '<small>Tu destino · toca para quitarlo</small>' : ''}</span><span class="mq-d">${dist(l.d)}</span></button>`; }).join('') || '<p class="mq-vacio">No hay lugares marcados en este pueblo.</p>';
  }
  // (la lista, una línea por misión: icono, nombre y distancia; lo que toca hacer, solo en la que sigues. Primero las que
  // faltan, en su orden, y las hechas al final. Antes cada fila llevaba recuadro, «!», dos líneas de título y dos de paso)
  misionesMapa() {
    const g = this.game, P = g.player.pos, ms = g.missions, n = ms.filter(M => M.done).length;
    const fila = (M) => {
      const t = M.done ? null : M.step > 0 ? g.target(M) : M.host?.pos, d = t ? Math.hypot(t.x - P.x, t.z - P.z) : null;
      const dt = d == null ? '' : d < 1000 ? `${Math.round(d)} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`;
      const cls = M.done ? ' ok' : `${M.i === g.tracked ? ' cur' : ''}${M.step === 0 ? ' nueva' : ''}`;
      return `<button type="button" class="mq-i${cls}" data-mq="${M.i}" role="listitem" style="--mc:${misionColor(M.type)}"><span class="mq-ic">${I(M.icon || 'star', 26)}</span><span class="mq-t"><b>${esc(M.title)}</b><small>${esc(g.stepText(M))}</small></span>${dt ? `<span class="mq-d">${dt}</span>` : ''}</button>`;
    };
    // (sin cabecera aparte: las pestañas son la cabecera, con lo hecho dentro de la de misiones)
    return `<aside class="mq" aria-label="Misiones y lugares de ${esc(g.def.name.split(' /')[0])}">
      <div class="mq-tabs" role="tablist"><button type="button" role="tab" data-tab="mis" class="on" aria-selected="true">Misiones <small>${n}/${ms.length}</small></button><button type="button" role="tab" data-tab="lug" aria-selected="false">Lugares</button></div>
      <div class="mq-l" role="list" data-pane="mis">${[...ms.filter(M => !M.done), ...ms.filter(M => M.done)].map(fila).join('')}</div><div class="mq-l" role="list" data-pane="lug" hidden></div></aside>`;
  }

  // ---------- Menú ----------
  openMenu() {
    // La pausa, con el diseño de las pantallas de juego (19 de noviembre de 2026; el autor, con una captura del móvil donde
    // «Borrar partida del valle» quedaba cortado abajo: «ajustarlas al nuevo diseño e identidad»): a pantalla entera, con
    // el pueblo quieto detrás; arriba, volver (seguir jugando), el nombre del sitio con la hora y «Pausa»; en medio, la
    // partida a la izquierda y los ajustes a la derecha, en filas; abajo, cómo se juega y «Seguir jugando» a la derecha
    const g = this.game, st = g.state, town = g.kind === 'town';
    const S = town ? g.P.settings : st.settings, sitio = esc(town ? g.def.name.split(' /')[0] : 'Otsagabia');
    const fila = (id, ic, txt, sub, cls = '') => `<button type="button" class="pz-fila${cls}" id="${id}">${ic}<span class="pz-et"><b>${txt}</b><small>${sub}</small></span><i class="pz-fl" aria-hidden="true"></i></button>`;
    const aj = (txt, sub) => `<span class="pz-et"><b>${txt}</b><small>${sub}</small></span>`;
    const X = '<svg class="pz-x" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    const s = this.screen(`<header class="pz-top"><button type="button" class="pz-atras close" aria-label="Seguir jugando" title="Seguir jugando (Esc)">${ATRAS_SVG}</button>
      <div class="pz-tit"><small>${sitio}${this.hora ? ` · ${esc(this.hora)}` : ''}</small><h2>Pausa</h2></div>
      ${(g.monturaPropia || g.perro) && !g.campeonato ? `<div class="pz-comp" aria-label="Tus compañeros">${g.monturaPropia ? `<button type="button" class="pz-pill" id="mMont" title="Elige caballo, pottoka o burro, o llámala">${I('horse', 24)}<span>Tu montura</span></button>` : ''}${g.perro ? `<button type="button" class="pz-pill" id="mDog" title="Elige raza o ve sin perro">${I('dog', 24)}<span>Tu perro</span></button>` : ''}</div>` : ''}</header>
      <div class="pz-medio">
        <section class="pz-col" aria-label="Partida"><h3>Partida</h3>
          ${fila('mBook', I('book', 26), 'Cuaderno', 'Tus misiones y sus pasos')}${fila('mHome', I('plaza', 26), `Ir a la plaza de ${sitio}`, 'Vuelve al centro del pueblo')}${fila('mExit', I('map', 26), town ? 'Volver a la comarca' : 'Salir al mapa de Navarra', 'La partida queda guardada')}${this.input.touch ? '' : fila('mPad', I('control', 26), 'Usar el móvil como mando', 'Con un código QR, sin instalar nada')}${town ? '' : fila('mReset', X, 'Borrar partida del valle', 'Empieza el valle desde cero', ' peligro')}
        </section>
        <section class="pz-col" aria-label="Ajustes"><h3>Ajustes</h3>
          <label class="pz-aj">${aj('Música', 'La música de fondo')}<input type="checkbox" class="pz-sw" id="mMusic" ${S.music ? 'checked' : ''}></label>
          <label class="pz-aj">${aj('Volumen', 'Música, sonidos y voces')}<input type="range" id="mVol" min="0" max="1" step="0.05" value="${S.volume}"></label>
          <label class="pz-aj">${aj('Calidad gráfica', 'Baja, si el juego va lento')}<select id="mQ"><option value="low">Baja (más fluido)</option><option value="mid">Media</option><option value="high">Alta</option></select></label>
          <p id="mQnote" class="pz-nota" hidden>La nueva calidad se aplicará al cargar el próximo pueblo.</p>
          <label class="pz-aj">${aj('Paso del tiempo', 'El día y la noche')}<select id="mT"><option value="1">Normal</option><option value="0">Detenido</option><option value="4">Rápido</option></select></label>
        </section>
      </div>
      <footer class="pz-pie"><div class="keys">${this.input.touch ? 'Izquierda: caminar; hasta el borde, correr · Derecha: mirar · Botón grande de la derecha: acción · botón de saltar' : '<kbd>WASD</kbd> o flechas caminar · <kbd>Mayús</kbd> correr · <kbd>Espacio</kbd> saltar · <kbd>E</kbd> hablar/usar · <kbd>F</kbd> prismáticos · <kbd>C</kbd> cuaderno · <kbd>M</kbd> mapa · ratón para la cámara · rueda: zoom'}</div>
        <button type="button" class="btn primary close pz-go">${I('play', 22)} Seguir jugando</button></footer>`, 'menu pausa');
    s.id = 'pausa-pueblo';
    $('#mQ', s).value = S.quality || (this.input.touch ? 'mid' : 'high'); $('#mT', s).value = String(S.timeSpeed ?? 1);
    const save = () => g.save();
    $('#mMusic', s).onchange = e => { S.music = e.target.checked; this.sound.setMusic(e.target.checked); save(); };
    $('#mVol', s).oninput = e => { S.volume = +e.target.value; this.sound.setVolume(+e.target.value); save(); };
    $('#mQ', s).onchange = e => { S.quality = e.target.value; S.qualityAuto = false; delete S.slowPc; save(); this.onQuality?.(e.target.value); $('#mQnote', s).hidden = false; };
    $('#mT', s).onchange = e => { S.timeSpeed = +e.target.value; g.applySettings(); save(); };
    // (el cuaderno, aquí en la pausa y solo con su nombre: ya no tiene botón ni pestaña en el visor. Se abre también tocando
    // el texto de la misión y, en el ordenador, con C)
    $('#mBook', s).onclick = () => this.openBook();
    $('#mHome', s).onclick = () => { this.closeModal(); g.teleport(PLACES.plaza.x - 6, PLACES.plaza.z + 6); };
    // (tu montura y tu perro, también desde aquí, arriba a la derecha: en Otsagabia no hay mochila)
    const mm = $('#mMont', s); if (mm) mm.onclick = () => { this.closeModal(); import('./game/companeros.js').then(m => m.eligeMontura(g)); };
    const md = $('#mDog', s); if (md) md.onclick = () => { this.closeModal(); g.perro?.choose(); };
    // (fundido a negro por encima de la pausa, que ya no se toca, y detrás, el menú: antes se cerraba la pausa y asomaba
    // un momento el pueblo antes del fundido)
    $('#mExit', s).onclick = () => { g.save(); s.style.pointerEvents = 'none'; this.fadeOut().then(() => { this.closeModal(); g.onExit?.(); this.fadeIn(); }); };
    const mp = $('#mPad', s); if (mp) mp.onclick = () => { this.closeModal(); import('./mando/mando.js').then(m => m.abrirMando()); };   // (en el ordenador: el móvil como mando)
    const rb = $('#mReset', s);
    if (rb) rb.onclick = () => { if (rb.dataset.sure) { this.closeModal(); g.resetState(st.name); } else { rb.dataset.sure = 1; rb.classList.add('seguro'); rb.querySelector('b').textContent = '¿Seguro? Pulsa otra vez para borrar'; this.sound.ui('error'); } };
  }

  // ---------- Prismáticos ----------
  // El visor: los dos círculos, la marca del centro, la flecha hacia lo que se busca y, encima de todo, solo lo que hace
  // falta: un recuadro pequeño con lo que buscas y hacia dónde miras, el nombre de lo que queda en la marca y dos
  // botones propios (Anotar y Salir). El marcador del pueblo no se ve mientras miras: antes asomaba por detrás, sus
  // botones quedaban debajo del visor y había cinco rótulos a la vez
  binoculars(on) {
    document.body.classList.toggle('bino-on', !!on);
    this.input.lookOnly = !!on;   // (con los prismáticos no se anda: arrastrar en cualquier sitio mira)
    if (on && !this.bino) {
      const touch = this.input.touch;
      this.bino = el(`<div id="bino"><svg class="mask" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" width="100%" height="100%"><defs><mask id="bm"><rect x="-200" y="-200" width="560" height="500" fill="#fff"/><circle cx="58" cy="50" r="36" fill="#000"/><circle cx="102" cy="50" r="36" fill="#000"/></mask></defs><rect x="-200" y="-200" width="560" height="500" fill="#0b0a10" mask="url(#bm)"/></svg>
        <div class="cross"></div><div class="bdir"><i></i></div><div class="bgoal"></div><div class="label"></div>
        <div class="bhint">${touch ? 'Arrastra para mirar. Cuando algo quede en el círculo, toca Anotar' : 'Mueve el ratón para mirar · E para anotar · F para salir'}</div>
        <button class="bbtn bexit" aria-label="Salir de los prismáticos">${ICON.bino}<span>Salir</span></button>
        <button class="bbtn bact" aria-label="Anotar">${ICON.book}<span>Anotar</span></button></div>`);
      document.body.appendChild(this.bino);
      const tap = (s, fn) => $(s, this.bino).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
      tap('.bact', () => this.input.press('e'));
      tap('.bexit', () => this.game?.toggleBinoculars?.());
      // (la ayuda de cómo se usa, solo los primeros segundos)
      clearTimeout(this._bhT); this._bhT = setTimeout(() => this.bino?.querySelector('.bhint')?.classList.add('off'), 6500);
    } else if (!on && this.bino) { clearTimeout(this._bhT); this.bino.remove(); this.bino = null; }
  }
  binoNote(text, ms = 2000) { this._bnote = { text, until: performance.now() + ms }; }
  /** Lo que hay en la marca: su nombre, si la marca lo ha cogido (lock), la flecha hacia lo buscado (hint, en radianes) y
   *  si se puede anotar (ready: el botón Anotar se enciende) */
  binoTarget(label, lock, hint = null, ready = lock) {
    if (!this.bino) return; const L = $('.label', this.bino); L.textContent = label || ''; L.style.display = label ? '' : 'none';
    $('.cross', this.bino).classList.toggle('lock', !!lock);
    $('.bact', this.bino).classList.toggle('ready', !!ready);
    if (lock) $('.bhint', this.bino).classList.add('off');
    const d = $('.bdir', this.bino); d.style.opacity = hint == null || lock ? 0 : 1; if (hint != null) d.style.transform = `rotate(${-hint}rad)`;
  }
  /** El recuadro: lo que se busca (goalHtml) y hacia dónde se mira; un aviso corto (p. ej. «Halcón anotado») ocupa un
   *  momento el sitio de la dirección */
  binoInfo(goalHtml, compass) {
    if (!this.bino) return;
    const note = this._bnote && performance.now() < this._bnote.until ? this._bnote.text : null;
    const h = (goalHtml || '') + ((note || compass) ? `<span class="bcomp${note ? ' note' : ''}">${esc(note || compass)}</span>` : '');
    const g = $('.bgoal', this.bino); if (g._h !== h) { g._h = h; g.innerHTML = h; g.style.display = h ? '' : 'none'; }
  }

  // ---------- Ritmo (danza) ----------
  rhythm(onPad) {
    const arrows = ['M15 5l-8 7 8 7', 'M5 15l7-8 7 8', 'M5 9l7 8 7-8', 'M9 5l8 7-8 7'].map(d => `<svg viewBox="0 0 24 24" width="30" height="30"><path d="${d}" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
    const r = el(`<div id="rhythm"><div class="fb"></div>${[0, 1, 2, 3].map(i => `<div class="lane" style="left:${i * 25}%"></div>`).join('')}<div class="target"></div><div class="notes"></div>
      <div class="pads">${arrows.map((a, i) => `<button data-i="${i}">${a}</button>`).join('')}</div></div>`);
    document.body.appendChild(r);
    r.querySelectorAll('.pads button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); onPad(+b.dataset.i); }));
    return {
      el: r,
      addNote: (lane) => { const n = el(`<div class="note l${lane}" style="left:${lane * 25 + 12.5}%">${arrows[lane]}</div>`); $('.notes', r).appendChild(n); return n; },
      flash: (i) => { const b = r.querySelectorAll('.pads button')[i]; b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), 120); },
      feedback: (t) => { $('.fb', r).textContent = t; },
      remove: () => r.remove(),
    };
  }
}

export const wait = (ms) => new Promise(r => setTimeout(r, ms));
