// TU PERFIL (22 dic 2026; el autor: «debemos tener también un perfil para ver datos de cómo vamos y demás»). Se abre tocando tu pelotari, arriba a la
// derecha del menú; y con personalizarlo es una sola cosa, con las mismas pestañas (28 dic; el autor: «Unifica en un bloque la puntuación y la
// personalización del pelotari, al final es lo mismo»): «Personalizar» es web/pilotaPelotari.js y las otras tres, esta pantalla. A la izquierda, tu pelotari con su nivel; a la derecha, tres pestañas: cómo vas, con qué golpes haces los tantos y tus últimos
// partidos. No cuenta nada por su cuenta: partidos y cualidades, de pelotariProgreso.js; golpes y marcas, de las misiones (misionesPanel.js), que
// los suman desde el 21 dic; el puesto, del escalafón (circuito.js). Todo se queda en el aparato.
import { tuPelotari, tusCualidades, historial, CUALIDADES } from './pelotariProgreso.js';
import { cuentas, cssMisiones } from './misionesPanel.js';
import { temporada, descansaJornada } from './temporada.js';
import { DUELE, MUCHO } from '../pelota/manos.js';
import { pelotariRating } from '../pelota/rules.js';
import { pelotariSrc } from '../ui/pelotariFig.js';
import { colorNuevo } from '../pelota/estiloPelotari.js';
import { sePuede, enchufa, imagenLogro } from '../pelota/compartir.js';
import { ptCabecera, cssPantalla } from '../ui/pantalla.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { isEU } from '../i18n.js';
import { diaEscrito } from '../util/dia.js';

const T = { es: { atras: 'Volver', kicker: 'Herri Pilota', titulo: 'Tu perfil', mio: 'Tu pelotari', pers: 'Personalizar', pest: ['Cómo vas', 'Golpes', 'Partidos', 'Forma'], nivel: 'Nivel', media: 'Media', ganados: 'Ganados', de: (g, p) => `${g} de ${p}`, partidos: 'Partidos', racha: 'Mejor racha', txapelas: 'Txapelas', puesto: 'Escalafón',
    q: { fuerza: 'Potencia', velocidad: 'Velocidad', agilidad: 'Manos', precision: 'Precisión' }, golpes: 'Tantos por golpe', marcas: 'Tus marcas', g: { saque: 'Saque', volea: 'De aire', dejada: 'Dejada', cortada: 'Cortada', gancho: 'Gancho', dosparedes: 'Dos paredes' },
    m: { largo: ['Tanto más largo', 'golpes'], seguidos: ['Tantos seguidos', ''], remonta: ['Mayor remontada', 'tantos'], super: ['Súper golpes', ''] }, sin: 'Juega tu primer partido y aquí verás cómo vas', sinG: 'Aquí verás con qué golpes haces los tantos', sinP: 'Aquí saldrán tus partidos, del último al primero', contra: 'contra', rey: 'El rey de la pista', comp: 'Compartir', dato: (g, p) => `${g} ${g === 1 ? 'victoria' : 'victorias'} en ${p} ${p === 1 ? 'partido' : 'partidos'}`, hoy: 'Hoy', ayer: 'Ayer',
    f: { manos: 'Tus manos', dcha: 'Derecha', izq: 'Izquierda', forma: 'Forma', tacos: 'Tacos', taco: ['Finos', 'Normales', 'Gruesos'], como: ['Como nueva', 'Bien', 'Cargada', 'Te duele', 'Muy mal'], jor: (t) => `Jornada ${t.jornada} de ${t.de}`, temp: (n) => `Temporada ${n}`, descansa: 'Descansar una jornada', nota: { duele: 'Con la mano así pegas más flojo y afinas menos. Descansa una jornada.', seg: 'Llevas muchos partidos seguidos: un descanso te vendrá bien.', bien: 'Estás para jugar.' } } },
  eu: { atras: 'Itzuli', kicker: 'Herri Pilota', titulo: 'Zure profila', mio: 'Zure pilotaria', pers: 'Pertsonalizatu', pest: ['Nola zoazen', 'Kolpeak', 'Partidak', 'Sasoia'], nivel: 'Maila', media: 'Batez.', ganados: 'Irabaziak', de: (g, p) => `${p}tik ${g}`, partidos: 'Partidak', racha: 'Bolada onena', txapelas: 'Txapelak', puesto: 'Sailkapena',
    q: { fuerza: 'Indarra', velocidad: 'Abiadura', agilidad: 'Eskuak', precision: 'Zehaztasuna' }, golpes: 'Tantoak kolpeka', marcas: 'Zure markak', g: { saque: 'Sakea', volea: 'Airetik', dejada: 'Dejada', cortada: 'Cortada', gancho: 'Gantxoa', dosparedes: 'Bi paretara' },
    m: { largo: ['Tanto luzeena', 'kolpe'], seguidos: ['Tanto jarraian', ''], remonta: ['Itzulirik handiena', 'tanto'], super: ['Super kolpeak', ''] }, sin: 'Jokatu lehen partida eta hemen ikusiko duzu nola zoazen', sinG: 'Hemen ikusiko duzu zein kolperekin egiten dituzun tantoak', sinP: 'Hemen agertuko dira zure partidak', contra: '–', rey: 'Pistako erregea', comp: 'Partekatu', dato: (g, p) => `${p} partidatik ${g} irabazita`, hoy: 'Gaur', ayer: 'Atzo',
    f: { manos: 'Zure eskuak', dcha: 'Eskuina', izq: 'Ezkerra', forma: 'Sasoia', tacos: 'Takoak', taco: ['Finak', 'Normalak', 'Lodiak'], como: ['Berri-berria', 'Ondo', 'Kargatuta', 'Min ematen du', 'Oso gaizki'], jor: (t) => `${t.jornada}. jardunaldia, ${t.de}tik`, temp: (n) => `${n}. denboraldia`, descansa: 'Jardunaldi batez atseden hartu', nota: { duele: 'Eskua horrela, ahulago jotzen duzu. Hartu atseden jardunaldi batez.', seg: 'Partida asko daramatzazu jarraian: atsedenak on egingo dizu.', bien: 'Jokatzeko prest zaude.' } } } };

const CSS = `
.pf-c{height:100%;display:grid;grid-template-columns:minmax(0,clamp(190px,27vw,360px)) minmax(0,1fr);gap:clamp(14px,3vw,48px)}
.pf-yo{position:relative;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;gap:clamp(6px,1.8vh,12px)}
.pf-fig{position:absolute;inset:0 0 clamp(92px,28vh,150px);display:flex;justify-content:center;-webkit-mask:linear-gradient(180deg,#000 80%,transparent);mask:linear-gradient(180deg,#000 80%,transparent);overflow:hidden}
.pf-fig::before{content:'';position:absolute;inset:4% 6% 0;background:radial-gradient(50% 50% at 50% 50%,rgba(92,141,255,.4),rgba(92,141,255,0) 72%)}
.pf-fig img{position:relative;height:172%;width:auto;max-width:none;align-self:flex-start}
.pf-nom{position:relative;display:flex;align-items:flex-end;justify-content:space-between;gap:10px}
.pf-nom b{min-width:0;font:400 clamp(24px,8vh,46px)/1.12 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pf-nom span{flex:none;display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 10px 6px;border-radius:9px;background:#5c8dff;color:#08122e}
.pf-nom span b{font:800 clamp(20px,6vh,30px)/1 var(--f-cond,'MZ Cond'),sans-serif;color:inherit}.pf-nom small{font:700 12px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.05em;text-transform:uppercase}
.pf-niv{position:relative;display:flex;align-items:center;gap:10px;font:800 clamp(13px,3.6vh,17px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#ffc94d;white-space:nowrap}
.pf-niv i{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden}.pf-niv em{display:block;height:100%;border-radius:3px;background:#ffc94d}
.pf-bts{position:relative;display:flex}.pf-bts:empty{display:none}.pf-yo .lg-btn{position:relative;min-height:44px;flex:1 1 0;min-width:0;padding-inline:8px;white-space:nowrap}
/* (con cuatro pestañas, en el móvil tumbado, más prietas: a la izquierda va el nombre) */
@media (max-width:930px) and (orientation:landscape){.pf-tabs{gap:2px}.pf-tabs .ms-tab{padding:0 8px;letter-spacing:.03em}}
.pf-pane{height:100%;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:clamp(12px,5vh,40px)}.pf-pane[hidden]{display:none}
.pf-num{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(8px,1.6vw,24px)}
.pf-num div{min-width:0;display:flex;flex-direction:column;gap:clamp(4px,1.4vh,10px)}.pf-num b{font:400 clamp(32px,12.5vh,74px)/1 var(--f-display,'MZ Display'),sans-serif;color:#fff}
.pf-num b sup{font-size:.5em;line-height:1;vertical-align:.62em;margin-left:.06em}.pf-num div:nth-child(1) b{color:#3fd39a}.pf-num div:nth-child(3) b{color:#ffc94d}
.pf-num span,.pf-h{font:800 clamp(12px,3.5vh,17px)/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#cfc4ea}
.pf-num small{font:600 clamp(12px,3.2vh,15px)/1 var(--f-ui,'MZ Texto'),sans-serif;color:#b7a9da;min-height:1em}
.pf-bar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(10px,3.6vh,24px) clamp(16px,3vw,44px)}
.pf-bar div{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;gap:clamp(5px,1.6vh,9px) 8px;font:600 clamp(14px,3.8vh,18px)/1 var(--f-ui,'MZ Texto'),sans-serif;color:#e4daf6}
.pf-bar b{font:800 clamp(17px,4.8vh,24px)/1 var(--f-cond,'MZ Cond'),sans-serif;color:#fff}.pf-bar i{grid-column:1/-1;height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}.pf-bar em{display:block;height:100%;border-radius:3px;background:var(--c,#5c8dff);animation:pf-b .7s cubic-bezier(.2,.8,.2,1) both;transform-origin:0 50%}
@keyframes pf-b{from{transform:scaleX(0)}}
.pf-gol{--c:#ff5fc4}.pf-sec{display:flex;flex-direction:column;gap:clamp(9px,2.8vh,18px)}
.pf-marcas b{font-size:clamp(26px,9vh,48px)}.pf-marcas div:nth-child(n) b{color:#fff}
.pf-l{height:100%;overflow-y:auto;-webkit-overflow-scrolling:touch;margin:0;padding:0 6px 0 0;list-style:none}
.pf-l li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:4px clamp(12px,1.8vw,22px);min-height:clamp(52px,14vh,68px);border-bottom:1px solid rgba(255,255,255,.1)}
.pf-l i{width:clamp(9px,1vw,12px);height:clamp(30px,8vh,40px);border-radius:3px;background:#7a6e94}.pf-l .g i{background:#3fd39a}
.pf-l span{min-width:0;display:flex;flex-direction:column;gap:5px}.pf-l span b{font:700 clamp(15px,4.2vh,20px)/1.1 var(--f-ui,'MZ Texto'),sans-serif;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pf-l small{font:600 clamp(12px,3.2vh,15px)/1.1 var(--f-ui,'MZ Texto'),sans-serif;color:#b7a9da;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pf-l u{text-decoration:none;font:400 clamp(20px,6vh,32px)/1 var(--f-display,'MZ Display'),sans-serif;color:#b7a9da;white-space:nowrap}.pf-l .g u{color:#fff}
.pf-vacio{margin:auto;display:flex;flex-direction:column;align-items:center;gap:clamp(12px,3.4vh,22px)}.pf-vacio .lg-btn{min-width:180px;min-height:52px}
.pf-sin{margin:auto;max-width:26ch;text-align:center;text-wrap:balance;font:600 clamp(16px,4.6vh,22px)/1.35 var(--f-ui,'MZ Texto'),sans-serif;color:#d9cdef}
@media (max-width:520px) and (orientation:portrait){.pf-tabs{gap:0}.pf-tabs.pf-tabs .ms-tab{flex:1 1 auto;min-width:0;padding:0 3px;letter-spacing:.01em;font-size:clamp(12px,3.5vw,15px)}}
@media (orientation:portrait){.pf-pant .pt-top{flex-wrap:wrap}.pf-pant .pt-der,.pf-pant .ms-tabs{width:100%}.pf-pant .ms-tab{flex:1 1 0;justify-content:center;padding:0 6px}
  .pf-c{grid-template-columns:minmax(0,1fr);grid-template-rows:clamp(230px,34vh,330px) minmax(0,1fr);gap:22px}.pf-fig{inset:0 0 96px}.pf-yo{display:grid;grid-template-columns:minmax(0,1fr) auto;align-content:end;align-items:center;gap:10px 14px}.pf-nom{grid-column:1/-1}.pf-bts{grid-column:1/-1}
  .pf-nom b{font-size:34px}.pf-nom span b{font-size:26px}.pf-pane{justify-content:flex-start;gap:26px;overflow-y:auto}.pf-num{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 14px}.pf-num b{font-size:44px}.pf-marcas b{font-size:36px}.pf-num span,.pf-h,.pf-num small{font-size:14px}.pf-bar{gap:18px 20px}.pf-bar div{font-size:15px}.pf-bar b{font-size:19px}}
.pf-tmp{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}.pf-tmp b{font:400 clamp(20px,6.4vh,34px)/1.05 var(--f-display,'MZ Display'),sans-serif;color:#fff}.pf-tmp span{font:600 clamp(13px,3.6vh,17px)/1.1 var(--f-ui,'MZ Texto'),sans-serif;color:#cfc4ea}
.pf-pane[data-p="3"] .pf-h{margin:0}.pf-man .mal b{color:#ff8fa3}.pf-man .mal em{background:#ff5c7a}
.pf-des{display:flex;align-items:center;justify-content:space-between;gap:12px 20px;flex-wrap:wrap}.pf-des p{flex:1 1 220px;margin:0;font:600 clamp(14px,3.8vh,18px)/1.3 var(--f-ui,'MZ Texto'),sans-serif;color:#e4daf6}.pf-des .lg-btn{flex:none}
@media (orientation:portrait){.pf-pane[data-p="3"]{gap:18px}.pf-pane[data-p="3"] .pf-tmp b{font-size:24px}.pf-des .lg-btn{flex:1 1 100%}}
@media (min-width:1000px) and (min-height:600px){.pf-bar{gap:clamp(24px,4vh,40px) clamp(28px,3.4vw,60px)}.pf-bar div{font-size:clamp(19px,1.55vw,28px)}.pf-bar b{font-size:clamp(26px,2.1vw,38px)}.pf-bar i{height:9px;border-radius:5px}.pf-num span,.pf-h{font-size:clamp(18px,1.4vw,24px)}.pf-num small{font-size:clamp(17px,1.35vw,22px)}
  .pf-tmp b{font-size:clamp(36px,3vw,54px)}.pf-tmp span{font-size:clamp(19px,1.5vw,27px)}.pf-des p{font-size:clamp(19px,1.55vw,27px)}.pf-des .lg-btn{min-height:58px;font-size:clamp(19px,1.5vw,26px)}}
@media (prefers-reduced-motion:reduce){.pf-bar em{animation:none}}
`;
const cssPf = () => { if (document.getElementById('pf-css')) return; const st = document.createElement('style'); st.id = 'pf-css'; st.textContent = CSS; document.head.appendChild(st); };
let pest = 0;   // (la pestaña abierta: al volver a entrar, la misma)

/** Las pestañas de tu pelotari, iguales en sus dos pantallas: «Personalizar» (web/pilotaPelotari.js) y las tres de tu perfil. on: la que se ve, 'tu' o 0, 1, 2 */
export const pestanasTuyo = (on = 'tu', conPersonalizar = true) => { cssPantalla(); cssMisiones(); cssPf(); const t = T[isEU() ? 'eu' : 'es'], b = (k, n) => `<button type="button" class="ms-tab${k === on ? ' on' : ''}" data-pf="${k}" role="tab" aria-selected="${k === on}">${n}</button>`;
  return `<nav class="ms-tabs pf-tabs" role="tablist">${conPersonalizar ? b('tu', t.pers) : ''}${t.pest.map((n, i) => b(i, n)).join('')}</nav>`; };

/** Tu perfil, encima del menú. nombre; pueblo: con los dos se saca tu media, como en el menú (para que sea la misma); txapelas; pos: tu puesto en el escalafón; mio: con la pestaña de
 *  personalizarlo, que se devuelve como 'tu' y la abre quien llama (torneo.js, miPelotari); pestana: la que se abre. Devuelve también 'jugar', o '' al cerrar */
export function perfilPanel({ nombre = '', pueblo = '', txapelas = 0, pos = 0, mio = false, pestana = pest } = {}) {
  const semilla = `${nombre || ''} ${pueblo || ''}`;
  cssPantalla(); cssMisiones(); cssPf(); const eu = isEU(), t = T[eu ? 'eu' : 'es'], P = tuPelotari(), Q = tusCualidades(), C = cuentas(), H = historial(), color = colorNuevo();
  const R = pelotariRating(Q, semilla, 0), media = R.ovr, de99 = { fuerza: R.pot, velocidad: R.vel, agilidad: R.man, precision: R.pre }, pct = P.partidos ? Math.round(100 * P.ganados / P.partidos) : 0, quien = nombre && nombre !== 'Tú' ? nombre : eu ? 'Zu' : 'Tú';
  const num = (v, n, s = '') => `<div><b>${v}</b><span>${n}</span>${s === null ? '' : `<small>${s}</small>`}</div>`, bar = (n, v, p, i) => `<div><span>${n}</span><b>${v}</b><i><em style="width:${p}%;animation-delay:${(i * 0.05).toFixed(2)}s"></em></i></div>`;
  const vas = !P.partidos ? `<div class="pf-vacio"><p class="pf-sin">${t.sin}</p><button type="button" class="lg-btn go" data-a="jugar">${eu ? 'Jokatu' : 'Jugar'}</button></div>` : `<div class="pf-num">${num(`${pct}<sup>%</sup>`, t.ganados, t.de(P.ganados, P.partidos))}${num(P.rachaMax, t.racha, '')}${num(txapelas, t.txapelas, '')}${num(pos ? `${pos}${eu ? '.' : '.º'}` : '–', t.puesto, '')}</div>
    <div class="pf-bar">${CUALIDADES.map((k, i) => bar(t.q[k], de99[k], Math.round(100 * de99[k] / 99), i)).join('')}</div>`;
  // (los golpes: de más a menos tantos)
  const G = Object.keys(t.g).map(k => [k, C[k] || 0]).sort((a, b) => b[1] - a[1]), tope = Math.max(1, G[0][1]), hayG = G[0][1] > 0 || C.largo > 0;
  const golpes = !hayG ? `<p class="pf-sin">${t.sinG}</p>` : `<div class="pf-sec"><h3 class="pf-h" style="margin:0">${t.golpes}</h3><div class="pf-bar pf-gol">${G.map(([k, n], i) => bar(t.g[k], n, Math.round(100 * n / tope), i)).join('')}</div></div>
    <div class="pf-num pf-marcas">${Object.keys(t.m).map(k => num(C[k] || 0, t.m[k][0], null)).join('')}</div>`;
  const dia = (d) => { try { const a = new Date(d), h = new Date(), n = Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); return n === 0 ? t.hoy : n === 1 ? t.ayer : diaEscrito(a, eu); } catch (e) { return ''; } };
  const partidos = !H.length ? `<p class="pf-sin">${t.sinP}</p>` : `<ul class="pf-l">${H.map(x => `<li class="${x.g ? 'g' : ''}"><i aria-hidden="true"></i><span><b>${esc(x.k === 'rey' ? t.rey : x.r || '')}</b><small>${[dia(x.d), esc(x.f || '')].filter(Boolean).join(' · ')}</small></span><u>${x.y} – ${x.v}</u></li>`).join('')}</ul>`;
  // (la forma: cómo tienes las manos, los tacos, y por qué jornada de la temporada vas; game/temporada.js. Descansar pasa una jornada sin jugar)
  const forma = () => { const E = temporada(), F = t.f, cual = (v) => F.como[v < 0.05 ? 0 : v < 0.25 ? 1 : v < DUELE ? 2 : v < MUCHO ? 3 : 4], mano = (n, v) => `<div class="${v >= DUELE ? 'mal' : ''}"><span>${n}</span><b>${cual(v)}</b><i><em style="width:${Math.round(100 * (1 - v))}%"></em></i></div>`;
    return `<div class="pf-tmp"><b>${F.temp(E.temporada)} · ${E.tramo[eu ? 'eu' : 'es']}</b><span>${F.jor(E)}</span></div><h3 class="pf-h">${F.manos}</h3><div class="pf-bar pf-man">${mano(F.dcha, E.dcha)}${mano(F.izq, E.izq)}<div><span>${F.forma}</span><b>${Math.round(E.forma * 100)}</b><i><em style="width:${Math.round(E.forma * 100)}%"></em></i></div><div class="pf-taco"><span>${F.tacos}</span><b>${F.taco[E.taco]}</b></div></div>
      <div class="pf-des"><p>${F.nota[E.duele ? 'duele' : E.seguidos > 5 ? 'seg' : 'bien']}</p>${Math.max(E.dcha, E.izq) >= 0.05 || E.seguidos > 5 ? `<button type="button" class="lg-btn" data-a="descansa">${F.descansa}</button>` : ''}</div>`; };
  return new Promise(res => {
    const r = lgPanel(`${ptCabecera({ a: 'exit', atras: t.atras, kicker: '', titulo: mio ? t.mio : t.titulo, der: pestanasTuyo(pestana, mio) })}
      <div class="pt-medio" data-notr><div class="pf-c"><div class="pf-yo"><span class="pf-fig"><img src="${esc(pelotariSrc(nombre, color))}" alt="" draggable="false"></span>
        <div class="pf-nom"><b>${esc(quien)}</b><span><b>${media}</b><small>${t.media}</small></span></div><div class="pf-niv">${t.nivel} ${P.n}<i><em style="width:${Math.round(100 * P.en / Math.max(1, P.falta))}%"></em></i></div><div class="pf-bts">${P.partidos && sePuede() ? `<button type="button" class="lg-btn" data-comp disabled>${t.comp}</button>` : ''}</div></div>
        <div style="min-height:0;min-width:0"><div class="pf-pane" data-p="0">${vas}</div><div class="pf-pane" data-p="1">${golpes}</div><div class="pf-pane" data-p="2">${partidos}</div><div class="pf-pane" data-p="3">${forma()}</div></div></div></div>`);
    r.firstElementChild.classList.add('pt-pant', 'pf-pant');
    const abre = (k) => { pest = k; r.querySelectorAll('.pf-pane').forEach((p, i) => { p.hidden = i !== k; }); r.querySelectorAll('[data-pf]').forEach(b => { const si = b.dataset.pf === String(k); b.classList.toggle('on', si); b.setAttribute('aria-selected', si); }); }; abre(pestana);
    const fin = (que = '') => { removeEventListener('keydown', tecla, true); lgFuera(r); res(que); }, tecla = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fin(); } };
    addEventListener('keydown', tecla, true);
    enchufa(r.querySelector('[data-comp]'), () => imagenLogro({ arriba: `${t.nivel} ${P.n} · ${t.media} ${media}`, titulo: quien, dato: t.dato(P.ganados, P.partidos) + (txapelas ? ` · ${txapelas} ${txapelas === 1 ? 'txapela' : eu ? 'txapela' : 'txapelas'}` : ''), figura: pelotariSrc(nombre, color), color }), t.dato(P.ganados, P.partidos), 500);
    r.addEventListener('click', (e) => { const b = e.target.closest('[data-pf]'); if (b) return b.dataset.pf === 'tu' ? fin('tu') : abre(+b.dataset.pf); if (e.target.closest('[data-a=jugar]')) { fin('jugar'); return; }
      if (e.target.closest('[data-a=descansa]')) { descansaJornada(); r.querySelector('.pf-pane[data-p="3"]').innerHTML = forma(); return; }
      if (e.target.closest('[data-a=exit]')) fin(); });
  });
}
