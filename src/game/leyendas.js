// LAS LEYENDAS DE LA PELOTA, como en los juegos de fútbol (el autor, 5 dic 2026: «que se puedan conseguir eso, o por
// sorteo, o que te toque, o que lo puedas comprar, como hacen en el FIFA»). Las de data/leyendas.js (diecisiete desde el 6 dic) se consiguen:
//  · en los sobres de leyenda (100 txanponak): con suerte sale una leyenda (16 %) o un icono (4 %); si no, cromos. La
//    leyenda que ya tienes, repetida, también se cambia por cromos. El primer sobre, de regalo y con una leyenda segura
//  · en el sorteo del día, gratis una vez al día: txanponak, cromos y, muy de vez en cuando, una leyenda
//  · cambiando cromos: 12 por la leyenda que elijas, 24 por un icono
//  · comprándolas con txanponak: 600 una leyenda, 1.200 un icono
// Los txanponak son los de siempre (profile().coins, los de las tiendas de Herriz Herri) y se ganan jugando a pelota
// (game/pelotariProgreso.js, sumaPartido: 30 por partido ganado, 12 por perdido y 4 por pelotear o un reto). Ni euros ni nada de fuera del juego. Lo tuyo se guarda en el perfil
// (leyendas: { id: cuándo }, cromos, el sorteo del día y si ya abriste el de regalo). La que es tuya se elige en «Elige tu
// pelotari» y juega como las estrellas, con el cuerpo de su pelotari de la plantilla (game/estrellas.js).
import { ventanaEncima } from '../ui/encima.js';
import { LEYENDAS, ANTES } from '../data/leyendas.js';
import { profile, saveProfile } from './profile.js';
import { statsEstrella } from './estrellas.js';
import { isEU, tr } from '../i18n.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera, ptPie } from '../ui/pantalla.js';
import { pelotariCard, anchoCarta, escudoDe } from '../ui/sportCard.js';
import { pelotariFig, pelotariSrc } from '../ui/pelotariFig.js';
import { sePuede, enchufa, imagenLogro } from '../pelota/compartir.js';
import { iconSVG } from '../ui/icons.js';
import { vigilaNombres } from '../ui/encajaNombres.js';

export const PRECIO = { sobre: 100, leyenda: 600, icono: 1200 };
export const CROMOS = { leyenda: 12, icono: 24 };            // (lo que cuesta cambiarla por cromos)
const REPE = { leyenda: 6, icono: 12 };                      // (los cromos de una repetida)
const SUERTE = { icono: 0.04, leyenda: 0.16 };               // (en cada sobre)

const est = () => { const P = profile(); P.coins ??= 12; P.leyendas ||= {}; P.cromos ??= 0; pasaLasDeAntes(P); return P; };
// (hasta el 21 dic 2026 las leyendas eran pelotaris de verdad: la que tuvieras pasa a la inventada de su fila, data/leyendas.js)
function pasaLasDeAntes(P) {
  for (const id of Object.keys(P.leyendas)) { const n = ANTES[id]; if (n && n !== id) { P.leyendas[n] ??= P.leyendas[id]; delete P.leyendas[id]; } }
}
export const txanponak = () => est().coins;
export const tieneLeyenda = (id) => !!est().leyendas[id];
export const leyendasTuyas = () => LEYENDAS.filter(L => tieneLeyenda(L.id));
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const sorteoListo = () => est().sorteoDia !== hoy();
const regaloListo = () => !est().sobreRegalo;
const azar = (L) => L[Math.floor(Math.random() * L.length)];

/** Te llevas la leyenda: { L, nueva, cromos } (repetida: sus cromos) */
function gana(L) {
  const P = est();
  if (P.leyendas[L.id]) { const c = REPE[L.rareza]; P.cromos += c; return { L, nueva: false, cromos: c }; }
  P.leyendas[L.id] = Date.now(); return { L, nueva: true, cromos: 0 };
}
/** Abre un sobre (el de regalo, si aún no lo has abierto, gratis y con una leyenda segura). null: no te llega */
export function abreSobre() {
  const P = est(), regalo = regaloListo();
  if (!regalo && P.coins < PRECIO.sobre) return null;
  if (regalo) P.sobreRegalo = Date.now(); else P.coins -= PRECIO.sobre;
  P.sobres = (P.sobres || 0) + 1;
  const x = Math.random(), rareza = regalo ? 'leyenda' : x < SUERTE.icono ? 'icono' : x < SUERTE.icono + SUERTE.leyenda ? 'leyenda' : null;
  let out;
  if (rareza) {   // (el de regalo, una que aún no tengas)
    const pool = LEYENDAS.filter(L => L.rareza === rareza), nuevas = pool.filter(L => !P.leyendas[L.id]);
    out = { regalo, ...gana(azar(regalo && nuevas.length ? nuevas : pool)) };
  } else { const c = 2 + Math.floor(Math.random() * 3); P.cromos += c; out = { regalo, cromos: c }; }
  saveProfile(); return out;
}
// (el sorteo: los premios de la cinta, con lo que pesa cada uno)
const PREMIOS = [{ k: 'tx', n: 20, p: 46 }, { k: 'tx', n: 40, p: 24 }, { k: 'cr', n: 2, p: 15 }, { k: 'cr', n: 4, p: 7 }, { k: 'tx', n: 100, p: 5 }, { k: 'ley', p: 3 }];
/** El sorteo del día (una vez al día). null: ya lo has hecho hoy */
export function sorteo() {
  const P = est(); if (!sorteoListo()) return null;
  P.sorteoDia = hoy();
  let x = Math.random() * PREMIOS.reduce((a, b) => a + b.p, 0), pr = PREMIOS[0];
  for (const q of PREMIOS) { if ((x -= q.p) < 0) { pr = q; break; } }
  let out = { ...pr };
  if (pr.k === 'tx') P.coins += pr.n;
  else if (pr.k === 'cr') P.cromos += pr.n;
  else out = { ...pr, ...gana(azar(LEYENDAS.filter(L => L.rareza === 'leyenda'))) };
  saveProfile(); return out;
}
/** Comprarla (con: 'tx', txanponak; 'cr', cromos). true si es tuya */
export function compra(L, con = 'tx') {
  const P = est(); if (P.leyendas[L.id]) return false;
  if (con === 'cr') { if (P.cromos < CROMOS[L.rareza]) return false; P.cromos -= CROMOS[L.rareza]; }
  else { if (P.coins < PRECIO[L.rareza]) return false; P.coins -= PRECIO[L.rareza]; }
  P.leyendas[L.id] = Date.now(); saveProfile(); return true;
}

// ——— LA PANTALLA ———
const T = {
  es: { kicker: 'Las más grandes de la mano', titulo: 'Leyendas', atras: 'Volver', tx: 'Txanponak', cr: 'Cromos', icono: 'Icono', leyenda: 'Leyenda', corona: 'Triple Corona',
    sobre: 'Abrir sobre', regalo: 'Sobre de regalo', sorteo: 'Sorteo del día', manana: 'Sorteo: mañana', tuya: 'Es tuya', tuyaD: 'Elígela en «Elige tu pelotari»', comprar: 'Comprar', cambiar: 'Cambiar',
    seguro: '¿Seguro? Toca otra vez', faltan: (n) => `Te faltan ${n}`, nueva: '¡Nueva leyenda!', nuevoIcono: '¡Nuevo icono!', repe: (c) => `Repetida · +${c} cromos`, cromos: (c) => `+${c} cromos`,
    txs: (n) => `+${n} txanponak`, seguir: 'Seguir', otro: 'Otro sobre', toca: 'Toca para abrir', ganar: 'Gana txanponak jugando: 30 por partido ganado —y más si ganas seguido—, 12 por perdido', de: 'de' },
  eu: { kicker: 'Eskuz-pilotako handienak', titulo: 'Kondairak', atras: 'Itzuli', tx: 'Txanponak', cr: 'Kromoak', icono: 'Ikonoa', leyenda: 'Kondaira', corona: 'Koroa Hirukoitza',
    sobre: 'Gutunazala ireki', regalo: 'Opari-gutunazala', sorteo: 'Eguneko zozketa', manana: 'Zozketa: bihar', tuya: 'Zurea da', tuyaD: 'Aukeratu «Aukeratu zure pilotaria»-n', comprar: 'Erosi', cambiar: 'Aldatu',
    seguro: 'Ziur? Sakatu berriro', faltan: (n) => `${n} falta zaizkizu`, nueva: 'Kondaira berria!', nuevoIcono: 'Ikono berria!', repe: (c) => `Errepikatua · +${c} kromo`, cromos: (c) => `+${c} kromo`,
    txs: (n) => `+${n} txanpon`, seguir: 'Jarraitu', otro: 'Beste bat', toca: 'Sakatu irekitzeko', ganar: 'Irabazi txanponak jokatuz: 30 partida irabazteagatik —eta gehiago jarraian irabaziz gero—, 12 galtzeagatik', de: '' },
};
export const MONEDA = '<i class="ly-mon" aria-hidden="true"></i>'; const CROMO = '<i class="ly-cro" aria-hidden="true"></i>';
const CANDADO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const num = (n) => Number(n).toLocaleString('es-ES');
const carta = (L, w, lang, extra = '') => pelotariCard({ name: L.name, town: L.town, stats: statsEstrella(L), side: 'azul', role: 'Mano', w, bonus: L.bonus, tag: 'span', lang, premium: true, attr: extra });   // (su figura, por su nombre: la suya con su cara o la de su pelotari base, ui/pelotariFig.js)

/** La pantalla de las leyendas, encima del menú de pelota. Se cierra con «Volver» o Escape */
export function leyendasPanel() {
  css();
  const eu = isEU(), lang = eu ? 'eu' : 'es', t = T[lang];
  return new Promise(res => {
    const bolsa = () => { const P = est(); return `<span class="ly-bolsa" data-notr><span class="ly-tx">${MONEDA}<b>${num(P.coins)}</b><small>${t.tx}</small></span><span class="ly-crs">${CROMO}<b>${P.cromos}</b><small>${t.cr}</small></span></span>`; };
    const mini = (L, i) => `<button type="button" class="ly-mini ${L.rareza}${tieneLeyenda(L.id) ? '' : ' falta'}" data-i="${i}" role="option" aria-label="${esc(L.name)}">${pelotariFig(L.name, 'azul')}<span>${esc(L.name)}</span>${tieneLeyenda(L.id) ? '' : `<em>${CANDADO}</em>`}</button>`;
    const r = lgPanel(`${ptCabecera({ atras: t.atras, kicker: t.kicker, titulo: t.titulo, der: bolsa() })}
      <div class="pt-medio ly" data-notr><div class="ly-carta"></div><div class="ly-ficha" aria-live="polite"></div><p class="ly-aviso" role="status" hidden></p></div>
      ${ptPie({ info: `<div class="ly-fila" role="listbox" aria-label="${t.titulo}" data-notr>${LEYENDAS.map(mini).join('')}</div>`, botones: `<button type="button" class="lg-btn ly-sorteo" data-a="sorteo"></button><button type="button" class="lg-btn go ly-abre" data-a="sobre"></button>` })}`);
    r.firstElementChild.classList.add('pt-pant', 'ly-pant');
    const medio = r.querySelector('.ly'), hueco = r.querySelector('.ly-carta'), ficha = r.querySelector('.ly-ficha'), fila = r.querySelector('.ly-fila');
    let idx = 0, capa = null, armado = null, tmAviso = 0;
    // (lo que falta, si no te llega: un aviso que se va solo, con cómo se ganan)
    const aviso = (txt) => { const p = r.querySelector('.ly-aviso'); p.innerHTML = txt; p.hidden = false; clearTimeout(tmAviso); tmAviso = setTimeout(() => { p.hidden = true; }, 3600); };
    const ancho = () => { const w = anchoCarta(medio, ficha, 260); medio.style.setProperty('--lyw', `${w}px`); hueco.firstElementChild?.style.setProperty('--w', `${w}px`); };
    // (los nombres de las miniaturas, enteros: ui/encajaNombres.js; y el degradado del final de la fila, solo si no caben todas)
    const dejaNombres = vigilaNombres(fila, '.ly-mini>span', () => fila.classList.toggle('desborda', fila.scrollWidth > fila.clientWidth + 1));
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(ancho) : null; ro?.observe(medio);
    const botones = () => {
      const P = est(), s = r.querySelector('.ly-sorteo'), a = r.querySelector('.ly-abre'), reg = regaloListo();
      s.textContent = sorteoListo() ? t.sorteo : t.manana; s.disabled = !sorteoListo();
      a.innerHTML = reg ? `${t.regalo}` : `${t.sobre}<small>${MONEDA}${PRECIO.sobre}</small>`; a.classList.toggle('corto', !reg && P.coins < PRECIO.sobre);
      r.querySelector('.pt-der').innerHTML = bolsa();
      fila.querySelectorAll('.ly-mini').forEach((b, i) => { const L = LEYENDAS[i], f = !tieneLeyenda(L.id); b.classList.toggle('falta', f); const e = b.querySelector('em'); if (f && !e) b.insertAdjacentHTML('beforeend', `<em>${CANDADO}</em>`); else if (!f && e) e.remove(); });
    };
    const pinta = (i, scroll = true) => {
      idx = (i + LEYENDAS.length) % LEYENDAS.length; armado = null;
      const L = LEYENDAS[idx], P = est(), tiene = tieneLeyenda(L.id), rz = t[L.rareza];
      hueco.innerHTML = carta(L, 160, lang, 'data-vivo'); hueco.firstElementChild.classList.add('vivo'); ancho();
      const precio = PRECIO[L.rareza], cr = CROMOS[L.rareza];
      const acc = tiene ? `<p class="ly-tuya"><b>${t.tuya}</b><span>${t.tuyaD}</span></p>`
        : `<div class="ly-acc"><button type="button" class="lg-btn ly-compra${P.coins < precio ? ' corto' : ''}" data-a="compra">${t.comprar}<small>${MONEDA}${num(precio)}</small></button><button type="button" class="lg-btn ly-compra${P.cromos < cr ? ' corto' : ''}" data-a="cambia">${t.cambiar}<small>${CROMO}${P.cromos}/${cr}</small></button></div>`;
      ficha.className = `ly-ficha ${L.rareza}${tiene ? ' tiene' : ''}`;
      // (la ficha no pasa por el traductor —data-notr, por los nombres—: el puesto, la época y el palmarés, traducidos aquí)
      const T = (x) => esc(eu ? tr(x) : x);
      ficha.innerHTML = `<small class="ly-k">${rz} · ${T(L.puesto)} · ${esc(L.town)}</small><b class="ly-nom">${esc(L.name)}</b><span class="ly-real">${esc(L.nombre)} · ${T(L.era)}${L.corona ? ` <em class="ly-corona">${t.corona}</em>` : ''}</span>
        <div class="ly-pal">${L.palmares.map(p => `<span><b>${p.n}</b><i>${T(p.t)}</i>${p.d ? `<small>${T(p.d)}</small>` : ''}</span>`).join('')}</div>${acc}`;
      fila.querySelectorAll('.ly-mini').forEach((b, k) => { b.classList.toggle('on', k === idx); b.setAttribute('aria-selected', String(k === idx)); });
      const b = fila.children[idx]; if (scroll) fila.scrollTo({ left: b.offsetLeft - fila.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
    };
    botones(); pinta(Math.max(0, LEYENDAS.findIndex(L => !tieneLeyenda(L.id))), false);
    const fin = () => { ro?.disconnect(); dejaNombres(); removeEventListener('keydown', tecla, true); lgFuera(r); res(); };
    const tecla = (e) => {
      if (ventanaEncima() !== r) return;
      if (capa) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.stopImmediatePropagation(); e.preventDefault(); capa.sigue(); } return; }
      if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fin(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.stopImmediatePropagation(); e.preventDefault(); pinta(idx + (e.key === 'ArrowRight' ? 1 : -1)); }
    };
    addEventListener('keydown', tecla, true);
    // (lo que ha salido, encima de todo: el sobre que se abre, o la cinta del sorteo; al acabar, otra vez la pantalla)
    const muestra = (fn) => { capa = fn(r, lang, () => { capa = null; botones(); pinta(idx, false); }); };
    r.addEventListener('click', (e) => {
      if (capa) return;
      const m = e.target.closest('.ly-mini'); if (m) { pinta(+m.dataset.i); return; }
      const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
      const a = b.dataset.a;
      if (a === 'back') { fin(); return; }
      if (a === 'sobre' && b.classList.contains('corto')) { aviso(`<b>${t.faltan(num(PRECIO.sobre - est().coins))} txanponak.</b> ${t.ganar}`); return; }
      if (a === 'sobre') { const out = abreSobre(); if (out) { if (out.L) idx = LEYENDAS.indexOf(out.L); muestra((root, lg, cierra) => capaSobre(root, lg, out, cierra)); } return; }
      if (a === 'sorteo') { const out = sorteo(); if (out) { if (out.L) idx = LEYENDAS.indexOf(out.L); muestra((root, lg, cierra) => capaSorteo(root, lg, out, cierra)); } return; }
      if (a === 'compra' || a === 'cambia') {   // (dos toques: el primero pregunta)
        if (b.classList.contains('corto')) { const L = LEYENDAS[idx], P = est(); aviso(a === 'compra' ? `<b>${t.faltan(num(PRECIO[L.rareza] - P.coins))} txanponak.</b> ${t.ganar}` : `<b>${t.faltan(CROMOS[L.rareza] - P.cromos)} ${t.cr.toLowerCase()}.</b> ${eu ? 'Gutunazaletan ateratzen dira' : 'Salen en los sobres y con las repetidas'}`); return; }
        if (armado !== a) { armado = a; ficha.querySelectorAll('[data-a]').forEach(x => x.classList.toggle('armado', x === b)); b.dataset.txt = b.innerHTML; b.innerHTML = t.seguro;
          setTimeout(() => { if (armado === a && b.isConnected) { armado = null; b.classList.remove('armado'); b.innerHTML = b.dataset.txt; } }, 3000); return; }
        const L = LEYENDAS[idx]; if (compra(L, a === 'cambia' ? 'cr' : 'tx')) muestra((root, lg, cierra) => capaSobre(root, lg, { L, nueva: true, cromos: 0, comprada: true }, cierra));
      }
    });
  });
}

/** EL SOBRE QUE SE ABRE, como en esos juegos: cae el sobre y tiembla; al tocarlo (o solo, al rato), se rasga y sale la luz
 *  del color de lo que trae (marfil y oro el icono, rojo la leyenda, lila los cromos). Si es una leyenda, primero las
 *  pistas, una a una (el puesto, el pueblo con su escudo, cuándo jugó) y luego su carta, que entra girando. Un toque
 *  salta al final. Lo comprado entra directamente con su luz */
function capaSobre(root, lang, out, cierra) {
  const t = T[lang], L = out.L, tipo = L ? L.rareza : 'cromos';
  const el = document.createElement('div'); el.className = `ly-capa ${tipo}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-live', 'polite');
  const esc2 = L ? escudoDe(L.town) : null;
  const pistas = L ? [`<small>${esc(L.puesto)}</small>`, `${esc2 ? `<img src="${esc2}" alt="">` : ''}<small>${esc(L.town)}</small>`, `<small>${esc(L.era)}</small>`] : [];
  const titulo = L ? (out.comprada || out.nueva ? (L.rareza === 'icono' ? t.nuevoIcono : t.nueva) : t.repe(out.cromos)) : t.cromos(out.cromos);
  const premio = L ? `<div class="ly-premio">${carta(L, 200, lang)}</div>` : `<div class="ly-premio ly-cromos">${Array.from({ length: Math.min(6, out.cromos) }, (_, i) => `<i style="--i:${i}">${CROMO}</i>`).join('')}</div>`;
  const P = est(), otro = !out.comprada && P.coins >= PRECIO.sobre;
  el.innerHTML = `<div class="ly-luz"></div><div class="ly-paquete" aria-hidden="true"><span class="ly-tapa"></span><span class="ly-emb">${iconSVG('txapela', 64)}</span><span class="ly-pq"><b>${t.leyenda}</b><small>Herri Pilota</small></span></div><p class="ly-toca">${t.toca}</p>
    <div class="ly-pistas">${pistas.map((p, i) => `<span style="--i:${i}">${p}</span>`).join('')}</div>
    <div class="ly-fin">${premio}<b class="ly-t">${esc(titulo)}</b>${L ? `<span class="ly-s">${esc(L.nombre)}</span>` : ''}<div class="ly-bts">${otro ? `<button type="button" class="lg-btn" data-c="otro">${t.otro}<small>${MONEDA}${PRECIO.sobre}</small></button>` : ''}${L && (out.nueva || out.comprada) && sePuede() ? `<button type="button" class="lg-btn" data-comp hidden>${isEU() ? 'Partekatu' : 'Compartir'}</button>` : ''}<button type="button" class="lg-btn go" data-c="ok">${t.seguir}</button></div></div>`;
  root.appendChild(el);
  // (una leyenda nueva se puede enseñar a los amigos)
  if (L) enchufa(el.querySelector('[data-comp]'), () => imagenLogro({ arriba: titulo, titulo: L.nombre, dato: `${L.puesto} · ${L.town}`, figura: pelotariSrc(L.name, 'azul'), color: 'azul' }), `${titulo}: ${L.nombre}`, 1500);
  // (las fases: sobre → luz → pistas → carta; con prefers-reduced-motion, directo a la carta)
  const quieto = matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let fase = 'sobre', tm = [];
  const a = (f, ms) => tm.push(setTimeout(f, ms));
  const final = () => { tm.forEach(clearTimeout); tm = []; fase = 'fin'; el.dataset.fase = 'fin'; el.querySelector('[data-c=ok]')?.focus({ preventScroll: true }); };
  const abre = () => { if (fase !== 'sobre') return; fase = 'luz'; el.dataset.fase = 'luz';
    if (!L) { a(final, 900); return; }
    a(() => { fase = 'pistas'; el.dataset.fase = 'pistas'; }, 900); a(final, 900 + pistas.length * 750 + 400); };
  el.dataset.fase = out.comprada || quieto ? 'luz' : 'sobre';
  if (quieto) final(); else if (out.comprada) { fase = 'luz'; a(final, 700); } else a(abre, 1700);
  const cerrar = (otroSobre) => { tm.forEach(clearTimeout); el.classList.add('out'); setTimeout(() => el.remove(), 200); cierra();
    if (otroSobre) setTimeout(() => root.querySelector('[data-a=sobre]')?.click(), 60); };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]');
    if (b && fase === 'fin') { cerrar(b.dataset.c === 'otro'); return; }
    if (fase === 'sobre') abre(); else if (fase !== 'fin') final();
  });
  return { sigue: () => { if (fase === 'sobre') abre(); else if (fase !== 'fin') final(); else cerrar(false); } };
}

/** EL SORTEO DEL DÍA: una cinta de premios que pasa deprisa y frena poco a poco hasta pararse bajo la marca */
function capaSorteo(root, lang, out, cierra) {
  const t = T[lang], el = document.createElement('div'); el.className = 'ly-capa sorteo'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-live', 'polite');
  const caja = (q) => q.k === 'tx' ? `<span class="ly-pr tx">${MONEDA}<b>+${q.n}</b><small>${t.tx}</small></span>` : q.k === 'cr' ? `<span class="ly-pr cr">${CROMO}<b>+${q.n}</b><small>${t.cr}</small></span>`
    : `<span class="ly-pr ley">${pelotariFig(q.L?.name || 'Mikel', 'azul')}<small>${t.leyenda}</small></span>`;
  // (la cinta: premios al azar, con el que ha tocado en el sitio 26, que es donde se para)
  const N = 32, PARA = 26, cinta = Array.from({ length: N }, (_, i) => (i === PARA ? out : PREMIOS[Math.floor(Math.random() * PREMIOS.length)]));
  const L = out.L, titulo = L ? (out.nueva ? t.nueva : t.repe(out.cromos)) : out.k === 'tx' ? t.txs(out.n) : t.cromos(out.n);
  el.innerHTML = `<p class="ly-st">${t.sorteo}</p><div class="ly-ventana"><div class="ly-cinta">${cinta.map(caja).join('')}</div><i class="ly-marca" aria-hidden="true"></i></div>
    <div class="ly-fin"><div class="ly-premio${L ? '' : ' ly-grande'}">${L ? carta(L, 180, lang) : caja(out)}</div><b class="ly-t">${esc(titulo)}</b><div class="ly-bts"><button type="button" class="lg-btn go" data-c="ok">${t.seguir}</button></div></div>`;
  root.appendChild(el);
  const cin = el.querySelector('.ly-cinta'), quieto = matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let listo = false, tm = 0;
  const final = () => { if (listo) return; listo = true; clearTimeout(tm); el.dataset.fase = 'fin'; el.querySelector('[data-c=ok]')?.focus({ preventScroll: true }); };
  requestAnimationFrame(() => {
    const it = cin.children[PARA], v = el.querySelector('.ly-ventana');
    const x = it.offsetLeft + it.offsetWidth / 2 - v.clientWidth / 2 + (Math.random() - 0.5) * it.offsetWidth * 0.5;
    cin.style.transition = quieto ? 'none' : 'transform 3.4s cubic-bezier(.12,.72,.16,1)'; cin.style.transform = `translateX(${-x}px)`;
    tm = setTimeout(final, quieto ? 50 : 3700);
  });
  const cerrar = () => { clearTimeout(tm); el.classList.add('out'); setTimeout(() => el.remove(), 200); cierra(); };
  el.addEventListener('click', (e) => { if (e.target.closest('[data-c]') && listo) cerrar(); else if (!listo) { cin.style.transition = 'none'; final(); } });
  return { sigue: () => { if (listo) cerrar(); else final(); } };
}

let puesto = false;
export { css as cssLeyendas };
function css() {
  if (puesto || typeof document === 'undefined') return; puesto = true;
  const st = document.createElement('style'); st.textContent = `
.lg-card.ly-pant{gap:clamp(8px,2.6vh,20px)}
.ly-bolsa{display:flex;align-items:center;gap:clamp(10px,2vw,22px)}
.ly-bolsa>span{display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;column-gap:7px;align-items:center}
.ly-bolsa i{grid-row:1/3}.ly-bolsa b{font:800 clamp(18px,4.8vh,26px)/1 var(--f-cond,'MZ Cond'),sans-serif}
.ly-bolsa small{font:700 11px/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#d9cdef}
.ly-tx b{color:#ffd166}.ly-crs b{color:#c9a8ff}
.ly-mon{display:inline-block;flex:none;width:1.15em;height:1.15em;border-radius:50%;vertical-align:-.2em;background:radial-gradient(circle at 35% 30%,#fff3c4,#ffd166 40%,#c48a1a 80%);box-shadow:inset 0 0 0 2px rgba(122,82,12,.55)}
.ly-cro{display:inline-block;flex:none;width:.9em;height:1.2em;border-radius:3px;vertical-align:-.25em;background:linear-gradient(160deg,#efe4ff,#9b7bff 55%,#4a2aa8);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.7)}
.ly-bolsa .ly-mon,.ly-bolsa .ly-cro{font-size:clamp(20px,5vh,26px)}
.ly{display:grid;grid-template-columns:var(--lyw,160px) minmax(0,560px);justify-content:center;align-items:center;gap:clamp(14px,3.2vw,44px)}
.ly-carta{position:relative;display:grid;place-items:center;align-self:stretch;min-height:0}
.ly-carta::before{content:"";position:absolute;inset:-18% -40%;z-index:-1;background:radial-gradient(closest-side,rgba(255,200,120,.3),transparent);pointer-events:none}
.ly-ficha{display:flex;flex-direction:column;gap:clamp(4px,1.2vh,10px);min-width:0}
.ly-k{font:700 12px/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#ffbf99;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ly-ficha.icono .ly-k{color:#ffe7a6}
.ly-nom{font:400 clamp(28px,8vh,52px)/.95 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ly-real{font:500 clamp(13px,3.4vh,16px)/1.25 var(--f-body,system-ui),sans-serif;color:#d9cdef}
.ly-corona{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:99px;font:800 11px/1.3 var(--f-cond,'MZ Cond'),sans-serif;font-style:normal;letter-spacing:.1em;text-transform:uppercase;color:#1c1203;background:linear-gradient(180deg,#ffe9a8,#e0a82c);vertical-align:1px}
.ly-pal{display:flex;flex-wrap:wrap;gap:clamp(8px,1.6vh,14px) clamp(16px,3vw,34px);padding-block:clamp(4px,1.4vh,10px)}
.ly-pal>span{display:grid;grid-template-columns:auto 1fr;column-gap:8px;align-items:baseline;min-width:0}
.ly-pal b{grid-row:1/3;font:400 clamp(30px,8.4vh,50px)/.9 var(--f-display,'MZ Display'),sans-serif;color:#ffbf99}
.ly-ficha.icono .ly-pal b{color:#ffe7a6}
.ly-pal i{font:800 clamp(14px,3.6vh,17px)/1.1 var(--f-cond,'MZ Cond'),sans-serif;font-style:normal;letter-spacing:.05em;text-transform:uppercase}
.ly-pal small{font:500 12px/1.2 var(--f-body,system-ui),sans-serif;color:#d9cdef;max-width:22ch}
.ly-acc{display:flex;flex-wrap:wrap;gap:10px}
.ly-acc .lg-btn{min-height:46px;display:inline-flex;align-items:center;gap:10px;white-space:nowrap}
.ly-acc .lg-btn small,.ly-abre small{display:inline-flex;align-items:center;gap:5px;font:800 .82em/1 var(--f-cond,'MZ Cond'),sans-serif;opacity:.95}
.ly-acc .lg-btn.corto,.ly-pant .pt-acc .lg-btn.corto{opacity:.55}
.ly{position:relative}
.ly-aviso{position:absolute;left:50%;bottom:0;z-index:3;translate:-50% 0;width:max-content;max-width:min(92%,560px);margin:0;padding:10px 16px;border-radius:10px;background:rgba(14,6,32,.94);border:1px solid rgba(255,209,102,.5);font:500 14px/1.3 var(--f-body,system-ui),sans-serif;color:#d9cdef;text-align:center;animation:ly-sube .2s ease-out}
.ly-aviso b{color:#ffd166}
.ly-acc .lg-btn.armado{outline:2px solid #ffd166;outline-offset:2px}
.ly-tuya{margin:0;display:flex;flex-direction:column;gap:2px}
.ly-tuya b{font:800 clamp(16px,4.4vh,22px)/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#7ef0c2}
.ly-tuya span{font:500 13px/1.25 var(--f-body,system-ui),sans-serif;color:#d9cdef}
.ly-pant .pt-pie .c3-info{overflow:hidden}
.ly-fila{display:flex;gap:5px;min-width:0;max-width:100%;padding:3px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
.ly-fila.desborda{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent)}
.ly-fila::-webkit-scrollbar{display:none}
.ly-mini{position:relative;flex:none;width:clamp(52px,13.6vh,72px);aspect-ratio:1;padding:0;border-radius:8px;border:1px solid rgba(255,191,153,.6);background:linear-gradient(180deg,#9a1834,#24040c);overflow:hidden;cursor:pointer;color:#fff;transition:transform .15s}
.ly-mini.icono{border-color:rgba(255,231,166,.85);background:linear-gradient(180deg,#fff8e6,#c9a35a)}
.ly-mini:hover{transform:translateY(-2px)}
.ly-mini>img{position:absolute;left:50%;top:4%;width:120%;max-width:none;height:auto;translate:-50% 0;pointer-events:none}
.ly-mini::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,rgba(12,5,30,.45));pointer-events:none}
.ly-mini>span{position:absolute;left:0;right:0;bottom:0;z-index:1;padding:3px 3px 4px;background:rgba(12,5,30,.86);font:800 clamp(11px,1.8vh,13px)/1.05 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.015em;text-transform:uppercase;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ly-mini>span[data-f="1"]{font-size:calc(clamp(11px,1.8vh,13px) - 1px)}.ly-mini>span[data-f="2"]{font-size:calc(clamp(11px,1.8vh,13px) - 2px)}.ly-mini>span[data-f="3"]{font-size:calc(clamp(11px,1.8vh,13px) - 3px)}
.ly-mini>em{position:absolute;right:3px;top:3px;z-index:1;display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:rgba(12,5,30,.72);color:#ffd166}.ly-mini>em svg{width:11px;height:11px}
.ly-mini.falta>img{filter:grayscale(.85) brightness(.55)}
.ly-mini.on{box-shadow:0 0 0 2px #fff,0 0 14px rgba(255,191,153,.6)}
.ly-pant .pt-acc .lg-btn.go{display:inline-flex;align-items:center;justify-content:center;gap:12px}
.ly-pant .pt-acc .lg-btn:disabled{opacity:.45;cursor:default;animation:none}
/* la capa de lo que sale */
@keyframes ly-cae{0%{transform:translateY(-120vh) rotate(-8deg)}70%{transform:translateY(3vh) rotate(2deg)}100%{transform:none}}
@keyframes ly-tiembla{0%,100%{rotate:0deg}25%{rotate:-2.5deg}75%{rotate:2.5deg}}
@keyframes ly-rasga{to{transform:translateY(-70vh) rotate(-24deg);opacity:0}}
@keyframes ly-rayos{to{rotate:360deg}}
@keyframes ly-entra{0%{opacity:0;transform:scale(.4) rotateY(180deg)}60%{opacity:1;transform:scale(1.08) rotateY(-8deg)}100%{transform:none}}
@keyframes ly-pista{0%{opacity:0;transform:translateY(20px) scale(.9)}20%,80%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-14px)}}
@keyframes ly-sube{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.ly-capa{--lz:#c9a8ff;position:absolute;inset:0;z-index:30;display:grid;place-items:center;overflow:hidden;background:radial-gradient(70% 70% at 50% 50%,#2a0e52,#06020f);cursor:pointer;animation:ly-sube .2s ease-out}
.ly-capa.out{opacity:0;transition:opacity .2s}
.ly-capa.icono{--lz:#ffe7a6}.ly-capa.leyenda{--lz:#ff8a6a}
.ly-luz{position:absolute;inset:-50%;opacity:0;background:radial-gradient(circle,color-mix(in srgb,var(--lz) 40%,transparent),transparent 26%),repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--lz) 18%,transparent) 0 5deg,transparent 5deg 20deg);-webkit-mask:radial-gradient(closest-side,#000 10%,transparent);mask:radial-gradient(closest-side,#000 10%,transparent);transition:opacity .4s}
.ly-capa:not([data-fase=sobre]) .ly-luz{opacity:1;animation:ly-rayos 14s linear infinite}
.ly-paquete{position:absolute;width:clamp(120px,30vh,180px);aspect-ratio:.62;border-radius:10px;background:linear-gradient(150deg,#ffe7a6,#c48a1a 30%,#9a1834 62%,#3a0612);box-shadow:0 0 40px rgba(255,190,120,.5),inset 0 0 0 2px rgba(255,255,255,.35);animation:ly-cae .8s cubic-bezier(.2,.9,.3,1) both,ly-tiembla .5s ease-in-out .9s infinite}
.ly-paquete::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.45) 45%,transparent 60%) -200% 0/300% 100% no-repeat;animation:ly-brillo 1.6s ease-in-out .9s infinite;pointer-events:none}
@keyframes ly-brillo{to{background-position:200% 0}}
.ly-pq{position:absolute;left:0;right:0;bottom:12%;display:flex;flex-direction:column;align-items:center;gap:5px}
.ly-emb{position:absolute;top:31%;left:50%;translate:-50% 0;display:grid;place-items:center;width:46%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(255,231,166,.35),transparent 70%)}.ly-emb svg{width:78%;height:auto;filter:drop-shadow(0 2px 4px rgba(0,0,0,.4))}
.ly-paquete b{font:400 clamp(18px,5vh,28px)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.4)}
.ly-paquete small{font:800 11px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#ffe7a6}
.ly-tapa{position:absolute;left:0;right:0;top:0;height:22%;border-radius:10px 10px 0 0;background:linear-gradient(180deg,#fff3c4,#e0a82c);box-shadow:0 2px 0 rgba(0,0,0,.25)}
.ly-toca{position:absolute;bottom:clamp(14px,6vh,40px);margin:0;font:800 14px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#d9cdef;animation:ly-sube .3s 1s both}
.ly-capa:not([data-fase=sobre]) .ly-toca{display:none}
.ly-capa:not([data-fase=sobre]) .ly-paquete{animation:none}
.ly-capa[data-fase=luz] .ly-paquete .ly-tapa{animation:ly-rasga .5s ease-in forwards}
.ly-capa[data-fase=luz] .ly-paquete{transform:scale(1.06);filter:brightness(1.4);transition:transform .5s,filter .5s,opacity .5s .4s;opacity:0}
.ly-capa[data-fase=pistas] .ly-paquete,.ly-capa[data-fase=fin] .ly-paquete{display:none}
.ly-pistas{position:absolute;display:grid;place-items:center}
.ly-pistas>span{grid-area:1/1;display:flex;flex-direction:column;align-items:center;gap:8px;opacity:0}
.ly-pistas img{width:clamp(48px,14vh,84px);height:auto}
.ly-pistas small{font:400 clamp(26px,8vh,48px)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;color:var(--lz);text-shadow:0 0 24px color-mix(in srgb,var(--lz) 60%,transparent)}
.ly-capa[data-fase=pistas] .ly-pistas>span{animation:ly-pista .75s ease-in-out calc(var(--i) * .75s) both}
.ly-fin{position:relative;display:none;flex-direction:column;align-items:center;gap:clamp(6px,1.6vh,12px);cursor:default}
.ly-capa[data-fase=fin] .ly-fin{display:flex}
.ly-premio{display:grid;place-items:center;perspective:900px}
.ly-premio>.gx-card{--w:min(200px,calc((100vh - 170px) / 1.48))!important;animation:ly-entra .7s cubic-bezier(.2,.9,.3,1) both}
.ly-fin .ly-t{font:400 clamp(22px,6vh,36px)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;color:var(--lz);text-align:center;animation:ly-sube .3s .4s both}
.ly-fin .ly-s{font:500 14px/1.2 var(--f-body,system-ui),sans-serif;color:#d9cdef;animation:ly-sube .3s .5s both}
.ly-bts{display:flex;gap:10px;animation:ly-sube .3s .6s both}.ly-bts .lg-btn{min-height:48px;display:inline-flex;align-items:center;gap:10px}
.ly-bts .lg-btn small{display:inline-flex;align-items:center;gap:5px;font-size:.82em}
.ly-cromos{display:flex;gap:6px;font-size:clamp(46px,14vh,80px)}
.ly-cromos>i{display:block;animation:ly-entra .5s cubic-bezier(.2,.9,.3,1) calc(var(--i) * .08s) both}
.ly-capa.sorteo{--lz:#ffd166;cursor:default;align-content:center;gap:clamp(10px,3vh,24px)}
.ly-st{margin:0;font:400 clamp(22px,6vh,34px)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase}
.ly-capa.sorteo[data-fase=fin] .ly-st,.ly-capa.sorteo[data-fase=fin] .ly-ventana{display:none}
.ly-ventana{position:relative;width:min(92vw,760px);overflow:hidden;padding-block:10px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)}
.ly-cinta{display:flex;gap:10px;width:max-content;will-change:transform}
.ly-pr{position:relative;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:clamp(96px,26vh,130px);aspect-ratio:1;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);overflow:hidden}
.ly-pr .ly-mon,.ly-pr .ly-cro{font-size:clamp(26px,7vh,38px)}
.ly-pr b{font:800 clamp(20px,5.4vh,28px)/1 var(--f-cond,'MZ Cond'),sans-serif}
.ly-pr small{font:700 11px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#d9cdef}
.ly-pr.tx b{color:#ffd166}.ly-pr.cr b{color:#c9a8ff}
.ly-pr.ley{border-color:rgba(255,191,153,.8);background:linear-gradient(180deg,#9a1834,#24040c)}
.ly-pr.ley img{position:absolute;inset:6% auto auto 50%;width:110%;max-width:none;translate:-50% 0}.ly-pr.ley small{position:absolute;bottom:8px;color:#ffe0cc}
.ly-grande>.ly-pr{width:clamp(130px,36vh,200px);animation:ly-entra .6s cubic-bezier(.2,.9,.3,1) both}.ly-grande .ly-mon,.ly-grande .ly-cro{font-size:clamp(44px,12vh,72px)}.ly-grande b{font-size:clamp(28px,8vh,44px)}
.ly-marca{position:absolute;left:50%;top:0;bottom:0;width:4px;translate:-50% 0;border-radius:2px;background:#ffd166;box-shadow:0 0 14px #ffd166}
@media (orientation:portrait){.ly-pant .pt-acc .lg-btn.go{font-size:clamp(15px,4.6vw,22px);gap:8px}.ly{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;align-content:center;justify-items:center}.ly-ficha{align-items:center;text-align:center}.ly-pal,.ly-acc{justify-content:center}.ly-carta{align-self:center}.ly-bolsa small{display:none}}
/* (en un móvil de pie pequeño, el palmarés en una línea: así la carta tiene sitio) */
@media (orientation:portrait) and (max-height:700px){.ly-pal{gap:4px 12px;padding-block:2px}.ly-pal>span{column-gap:5px}.ly-pal b{font-size:28px}.ly-pal i{font-size:12px;letter-spacing:.02em}.ly-pal small{font-size:11px}}
@media (prefers-reduced-motion:reduce){.ly-capa *{animation:none!important;transition:none!important}}`;
  document.head.appendChild(st);
}
