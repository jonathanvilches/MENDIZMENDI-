// EL FRONTÓN DE TU PUEBLO, SU PANTALLA (29 dic 2026; el autor: «…que conforme vayamos ganando torneos podamos dar dinero al pueblo e ir mejorando poco a poco el frontón»). Al fondo, tu frontón
// de verdad —la misma cancha en la que luego se juega: game/fronton.js, realVenue—; a la derecha (de pie, debajo), lo que se le puede hacer. Al tocar algo se ve puesto al momento, antes de
// pagarlo, y la cámara va a mirarlo. Las partes, los precios y los colores, en data/miFronton.js; la cuenta, en game/miFronton.js.
// Lo que cuida: un solo frontón montado a la vez —el que se ve; al salir se suelta—, y mientras se monta el siguiente se queda la imagen del anterior, sin parpadeo.
import * as THREE from 'three';
import { PARTES, GRUPOS, PALETAS, RANGOS } from '../data/miFronton.js';
import { categoria, rondaDe } from './circuito.js';
import { miFronton, siguiente, mejora, ponNivel, conColor, ponColor, ponPueblo, taquilla, fichaMiFronton, obrasHechas, colectaNueva, paraSubir, seJuega } from './miFronton.js';
import { luzCancha, quitaLuzCancha, freeVenues } from './fronton.js';
import { armsOfTown } from '../data/armas-navarra.js';
import { armsReady } from '../ui/escudoImg.js';
import { LEVELS } from '../data/levels.js';
import { txanponak, MONEDA, cssLeyendas } from './leyendas.js';
import { cssMisiones } from './misionesPanel.js';
import { nombreTuyo } from '../ui/pelotariFig.js';
import { ptCabecera, ptPie, cssPantalla } from '../ui/pantalla.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { fold } from '../util/text.js';
import { isEU } from '../i18n.js';
import { ponEstilo } from '../ui/estilo.js';
import { avanzaSuperficies } from '../pelota/superficie.js';
import { guardaProgramas } from '../util/programas.js';

const T = {
  es: { atras: 'Volver', cambia: 'Cambiar de pueblo', cual: '¿De qué pueblo eres?', otro: 'Escribe tu pueblo', tierra: '¿Cómo es tu tierra?', seguir: 'Seguir', obra: 'Hacer la obra', pon: 'Ponerlo así', juega: 'Partido de exhibición', nada: 'Todavía no se puede jugar', exhi: 'Partidos de exhibición', mas: (n) => `${n} obras más`, y: ' y ',
    camp: (c, r) => `Campeonatos de ${c}: ${['primera ronda', 'cuartos de final', 'semifinales', 'final'][r]}`, para: (r, n) => `Para ${['los partidos de exhibición', 'la primera ronda', 'los cuartos de final', 'las semifinales', 'la final'][r + 1] || `ser ${n.toLowerCase()}`}`,
    ya: (r) => (r < 0 ? 'Ya se pueden jugar partidos de exhibición' : `Aquí se ${r === 2 || r === 1 ? 'juegan' : 'juega'} ${['la primera ronda', 'los cuartos de final', 'las semifinales', 'la final'][r]} de los campeonatos, y te pagan`), prima: (n) => `Las grandes finales quieren venir: pagan ${n === 2 ? 'el doble' : `un ${Math.round((n - 1) * 100)} % más`}`, cabe: (n) => `Caben ${n}`, taq: (n) => `Cada partido en casa deja ${n}`, obras: (a, b) => `${a}/${b} obras`,
    falta: (n) => `Te faltan ${n} txanponak`, gana: 'Dan más las victorias seguidas, subir de categoría y los campeonatos. Y si juegas bien, los vecinos hacen una colecta', antes: 'Antes hace falta:', puesto: 'Puesto', tuyo: 'Tuyo', hecho: 'Hecho', cobra: (n) => `Taquilla: +${n}`, color: 'Color', sin: 'Tu pueblo', cat: { aficionados: 'aficionados', segunda: 'segunda', primera: 'primera' } },
  eu: { atras: 'Itzuli', cambia: 'Herria aldatu', cual: 'Zein herritakoa zara?', otro: 'Idatzi zure herria', tierra: 'Nolakoa da zure lurraldea?', seguir: 'Jarraitu', obra: 'Obra egin', pon: 'Horrela jarri', juega: 'Erakustaldia jokatu', nada: 'Oraindik ezin da jokatu', exhi: 'Erakustaldiak', mas: (n) => `beste ${n} obra`, y: ' eta ',
    camp: (c, r) => `${c} txapelketak: ${['lehen txanda', 'final-laurdenak', 'finalerdiak', 'finala'][r]}`, para: (r, n) => ['Erakustaldietarako', 'Lehen txandarako', 'Final-laurdenetarako', 'Finalerdietarako', 'Finalerako'][r + 1] || `${n} izateko`,
    ya: (r) => (r < 0 ? 'Erakustaldiak joka daitezke' : `Txapelketetako ${['lehen txanda', 'final-laurdenak', 'finalerdiak', 'finala'][r]} hemen, eta ordaindu egingo dizute`), prima: (n) => `Final handiek hona etorri nahi dute: ${n === 2 ? 'bikoitza' : `% ${Math.round((n - 1) * 100)} gehiago`} ordaintzen dute`, cabe: (n) => `${n} lagun sartzen dira`, taq: (n) => `Etxeko partida bakoitzak ${n} uzten ditu`, obras: (a, b) => `${a}/${b} obra`,
    falta: (n) => `${n} txanpon falta zaizkizu`, gana: 'Gehiago ematen dute jarraian irabazteak, mailaz igotzeak eta txapelketek. Eta ondo jokatuz gero, auzokoek dirua biltzen dute', antes: 'Lehenago behar da:', puesto: 'Jarrita', tuyo: 'Zurea', hecho: 'Eginda', cobra: (n) => `Leihatila: +${n}`, color: 'Kolorea', sin: 'Zure herria', cat: { aficionados: 'Afizionatuen', segunda: 'Bigarren mailako', primera: 'Lehen mailako' } },
};
const TIERRAS = [{ id: 'atlantic', es: 'Montaña', eu: 'Mendialdea' }, { id: 'pyrenean', es: 'Pirineo', eu: 'Pirinioak' }, { id: 'central', es: 'Zona media', eu: 'Erdialdea' }, { id: 'ribera', es: 'Ribera', eu: 'Erribera' }];
const PUEBLOS = LEVELS.filter(l => !l.special && !l.bosque).map(l => ({ nombre: l.name.split(/\s*\/\s*/)[0], nombres: l.name.split(/\s*\/\s*/), id: l.id, tierra: l.family === 'city' ? 'central' : l.family })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
const parte = (id) => PARTES.find(p => p.id === id);

// (los planos: desde dónde se mira cada parte y a qué, en metros de la cancha —x: de la pared izquierda, -5, a la raya, 5, y más allá la contracancha; z: desde el frontis; L: hasta el rebote—.
// aire: el de fuera, para lo que se ve mejor desde lejos; con el frontón cerrado, dentro. O: la obra; en el gran pabellón, O.alto, más atrás y hacia arriba, que quepa)
const PLANOS = {
  medida: (L) => [[5.5, 8.6, L - 1], [-1.4, 2.2, 5]], pared: () => [[3.6, 3.4, 20], [-4, 4.4, 4]], abajo: () => [[2.6, 1.7, 8.5], [-0.8, 1.3, 0]], arriba: () => [[2.4, 4.2, 17], [-0.8, 8, 0]],
  numeros: () => [[3, 2.6, 21], [-5, 1.8, 9]], suelo: () => [[3.4, 3, 24], [-0.8, 0, 8]], contra: () => [[-1, 3.4, 26], [6, 0.2, 11]], ancho: () => [[-0.5, 5.2, 28], [6, 0, 11]],
  grada: (L, d, O) => O?.alto ? [[-4.2, 5.4, 5], [7 + O.filas * 0.4, 1.2 + O.filas * 0.16, 21]] : [[-3.4, 3.6, 6], [8.4, 1.4, 20]], fondo: (L) => [[-1.6, 4.4, L * 0.42], [3.4, 5.4, L]], palcos: (L, d, O) => O?.palcos === 2 ? [[-3.6, 4.6, 27], [12, 9.4, 2]] : [[-4.2, 5.2, 7], [16, O?.alto ? 5 + O.filas * 0.3 : 4, 20]], asiento: () => [[4.4, 2.4, 11], [10, 1, 16]], marcador: () => [[2.4, 3, 22], [3, 5, 0]], pantallas: () => [[7.5, 7, 27], [-4, 12.6, 15]],
  techo: (L, d, O) => O?.alto ? [[-2.6, 2.6, L - 3], [6, O.alto * 0.62, 6]] : d ? [[3.4, 2.2, L - 5], [-0.5, 8.2, 8]] : [[19, 13, L + 12], [1, 3.4, 12]], focos: () => [[2.6, 2.2, 27], [2.4, 6.4, 6]], vestuario: (L, d) => d ? [[-2, 3, 10], [9, 2, 24]] : [[15, 5.4, 15], [6, 1.4, -4]], calor: (L, d, O) => O?.alto ? [[-3.6, 3.4, 9], [10, O.alto * 0.62, 24]] : [[-3.4, 3.4, 9], [8, 5.4, 22]],
  banda: () => [[5.6, 4.2, 27], [-4, 9.2, 9]], cortina: () => [[-1, 2.8, 17], [6.4, 4.6, 0]], cintas: (L, d, O) => O?.alto ? [[-3.8, 4.6, L - 5], [7, 5.6, 8]] : [[-3.4, 3.6, 6], [8.4, 1.4, 20]],
};

const CSS = `
.lg-root.mf-root.mf-root{background:none}.lg-root.mf-root.mf-root::before{display:none}
.mf-root::after{content:'';position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(90deg,rgba(14,5,34,0) 38%,rgba(14,5,34,.9) 60%,rgba(14,5,34,.96) 100%),linear-gradient(180deg,rgba(14,5,34,.86) 0,rgba(14,5,34,0) 26%),linear-gradient(0deg,rgba(14,5,34,.9) 0,rgba(14,5,34,0) 24%)}
.mf-pant .pt-medio{display:flex;justify-content:flex-end;min-height:0}
.mf-pant .pt-medio{position:relative}.mf-lado{width:min(44vw,560px);min-height:0;display:flex;flex-direction:column;gap:clamp(8px,2.4vh,16px);justify-content:center}
.mf-pant .mf-tabs{position:relative;z-index:2;align-self:flex-start;background:none;border:0;box-shadow:none;padding:0}.mf-l{flex:0 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;-webkit-mask-image:linear-gradient(#000 calc(100% - 22px),transparent);mask-image:linear-gradient(#000 calc(100% - 22px),transparent)}
.mf-ps{display:grid;grid-template-columns:1fr 1fr;gap:clamp(5px,1.4vh,8px)}.mf-p:last-child:nth-child(odd){grid-column:1/-1}
.mf-p,.mf-n,.mf-at{border:0;color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mf-p{display:flex;flex-direction:column;justify-content:center;gap:6px;min-width:0;min-height:clamp(46px,12.6vh,78px);padding:5px 12px;border-radius:11px;background:rgba(255,255,255,.075);text-align:left}
.mf-p b,.mf-at{font:800 clamp(16px,4.4vh,22px)/1.05 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.02em}.mf-p span,.mf-at span:last-child{display:flex;gap:5px}.mf-p u,.mf-at u{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.24)}.mf-p u.h,.mf-at u.h{background:#3fd39a}.mf-p u.f,.mf-at u.f{background:none;box-shadow:inset 0 0 0 2.5px #ff8fd6}
.mf-at{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 4px 0 0;border-radius:10px;background:none;color:#ff9fdc}.mf-at svg{width:22px;height:22px;flex:none}.mf-at span:last-child{margin-left:auto}
.mf-ps,.mf-ns{padding-bottom:22px}.mf-ns{display:flex;flex-direction:column;gap:clamp(4px,1vh,7px)}.mf-n{scroll-margin:8px 0 26px}
.mf-n{display:grid;grid-template-columns:18px minmax(0,1fr) auto;align-items:center;gap:10px;min-height:44px;padding:4px 12px;border-radius:11px;background:rgba(255,255,255,.075);color:#efe8fb;text-align:left;font:600 clamp(14px,3.9vh,18px)/1.15 var(--f-ui,'MZ Texto'),sans-serif}
.mf-n::before{content:'';width:14px;height:14px;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.5)}.mf-n[aria-checked=true]{background:linear-gradient(100deg,#b3168a,#6a26dd);color:#fff}.mf-n[aria-checked=true]::before{box-shadow:inset 0 0 0 4px #fff}
.mf-n em{font:700 clamp(13px,3.5vh,16px)/1 var(--f-ui,'MZ Texto'),sans-serif;color:#8ff0c6;white-space:nowrap;display:flex;align-items:center;gap:5px}.mf-n em.p{color:#ffe0a0}.mf-n[aria-checked=true] em{color:#fff}
.mf-cs{position:absolute;left:0;bottom:0;display:flex;flex-wrap:wrap;gap:2px;max-width:calc(100% - min(44vw,560px) - 14px)}.mf-cs:empty{display:none}.mf-c{width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mf-c::before{content:'';width:30px;height:30px;border-radius:50%;background:var(--c);box-shadow:0 0 0 2px rgba(255,255,255,.55),0 2px 8px rgba(7,2,15,.6)}.mf-c[aria-checked=true]::before{box-shadow:0 0 0 3px #1a0b38,0 0 0 6px #fff}
.mf-pant .pt-tit h2{display:flex;align-items:center;gap:10px}.mf-ed{flex:none;width:44px;height:44px;margin:-8px 0;padding:0;border:0;border-radius:50%;background:none;color:#e6dcf8;display:grid;place-items:center;cursor:pointer}.mf-ed svg{width:20px;height:20px}
.mf-tx{display:flex;align-items:center;gap:7px;font:800 clamp(18px,5vh,26px)/1 var(--f-cond,'MZ Cond'),sans-serif;color:#fff}
.mf-pie{display:flex;flex-direction:column;gap:3px;min-width:0;text-shadow:0 1px 4px rgba(7,2,15,.9)}.mf-pie b{font:800 clamp(16px,4.5vh,22px)/1.1 var(--f-cond,'MZ Cond'),sans-serif;color:#fff}.mf-pie span{font:600 clamp(13px,3.5vh,16px)/1.2 var(--f-ui,'MZ Texto'),sans-serif;color:#d9cdef}
.mf-pant .pt-pie .lg-btn{min-height:50px;display:flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap}.mf-pant .pt-pie .lg-btn.corto{opacity:.62}.mf-pant .pt-pie .lg-btn small{display:inline-flex;align-items:center;gap:5px;font:inherit}
.mf-pant .pt-pie .lg-btn[hidden]{display:none}
.mf-pob{width:100%;height:100%;display:flex;flex-direction:column;gap:clamp(10px,3vh,20px)}.mf-in{width:min(100%,460px);min-height:50px;padding:0 16px;border:0;border-radius:12px;background:rgba(255,255,255,.1);color:#fff;font:700 18px/1 var(--f-ui,'MZ Texto'),sans-serif}.mf-in::placeholder{color:#c4b6e4}
.mf-lp{flex:1 1 auto;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px;align-content:start;padding-bottom:30px;-webkit-mask-image:linear-gradient(#000 calc(100% - 34px),transparent);mask-image:linear-gradient(#000 calc(100% - 34px),transparent)}
.mf-lp button,.mf-ti button{min-height:46px;padding:6px 12px;border:0;border-radius:11px;background:rgba(255,255,255,.07);color:#fff;font:700 clamp(15px,4vh,18px)/1.1 var(--f-ui,'MZ Texto'),sans-serif;cursor:pointer}
.mf-lp button[aria-checked=true],.mf-ti button[aria-checked=true]{background:linear-gradient(100deg,#d81fa0,#7b2ff7)}
.mf-ti{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font:700 16px/1.2 var(--f-ui,'MZ Texto'),sans-serif;color:#e4daf6}.mf-ti[hidden]{display:none}
@media (orientation:landscape){.mf-tabs{margin-top:calc(-1*clamp(44px,13vh,64px))}.mf-pant .pt-medio{align-items:stretch}.mf-lado{justify-content:flex-start}}
@media (orientation:landscape) and (min-height:560px){.mf-tabs{margin-top:0}.mf-lado{justify-content:center}}
@media (orientation:portrait){.mf-root::after{background:linear-gradient(180deg,rgba(14,5,34,.86) 0,rgba(14,5,34,0) 15%,rgba(14,5,34,0) 36%,rgba(14,5,34,.93) 50%,rgba(14,5,34,.97) 100%)}.mf-pant .pt-medio{flex-direction:column;justify-content:flex-end;gap:10px}.mf-lado{width:100%;max-height:62%;justify-content:flex-start}.mf-pant .mf-tabs{align-self:stretch}.mf-pant .mf-tabs .ms-tab{flex:1 1 0;justify-content:center;padding:0 4px;font-size:15px}
  .mf-cs{position:static;order:-1;max-width:none;justify-content:center}.mf-p{min-height:54px}.mf-p b{font-size:17px}.mf-at{font-size:19px}.mf-n{font-size:15px}.mf-n em{font-size:14px}.mf-pant .pt-pie{flex-direction:column;align-items:stretch;gap:10px}.mf-pant .pt-acc .lg-btn{flex:1 1 0;min-width:0}.mf-pie b{font-size:17px}.mf-pie span{font-size:14px}}
@media (min-width:1000px) and (min-height:600px),(min-width:700px) and (min-height:900px){.mf-pant .mf-tabs .ms-tab{min-height:54px;font-size:clamp(18px,1.6vw,26px);padding:0 22px}.mf-ps{gap:10px}.mf-p{min-height:clamp(74px,11vh,112px);padding:8px 18px;border-radius:14px;gap:9px}.mf-p b,.mf-at{font-size:clamp(23px,1.95vw,34px)}.mf-p u,.mf-at u{width:12px;height:12px}
  .mf-ns{gap:9px}.mf-n{min-height:clamp(58px,8.4vh,84px);padding:6px 18px;border-radius:14px;font-size:clamp(18px,1.55vw,27px)}.mf-n em{font-size:clamp(17px,1.4vw,24px)}.mf-c{width:58px;height:58px}.mf-tx{font-size:clamp(26px,2.2vw,38px)}.mf-pie{gap:6px}.mf-pie b{font-size:clamp(22px,1.9vw,32px)}.mf-pie span{font-size:clamp(17px,1.4vw,24px)}.mf-in{min-height:62px;font-size:22px}.mf-lp{grid-template-columns:repeat(auto-fill,minmax(clamp(150px,11.6vw,240px),1fr));gap:10px}.mf-lp button,.mf-ti button{min-height:60px;font-size:clamp(18px,1.5vw,25px)}.mf-c::before{width:40px;height:40px}}
`;
const css = () => { cssPantalla(); cssMisiones(); cssLeyendas(); ponEstilo('mf-css', CSS); };
const FLECHA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const LAPIZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4.5L16.5 4a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.5 19z"/></svg>';

/** De qué pueblo es: uno de los del juego, de un toque, o el que se escriba, con su tierra. Devuelve si se ha elegido */
function eligePueblo() {
  const eu = isEU(), t = T[eu ? 'eu' : 'es'], F = miFronton(); let nombre = F.pueblo, tierra = F.tierra;
  const suyo = (n) => PUEBLOS.find(p => p.nombres.some(x => fold(x) === fold(n)));
  return new Promise(res => {
    const r = lgPanel(`${ptCabecera({ atras: t.atras, kicker: eu ? 'Zure pilotalekua' : 'Tu frontón', titulo: t.cual })}
      <div class="pt-medio" data-notr><div class="mf-pob"><input class="mf-in" type="text" maxlength="18" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" placeholder="${t.otro}" aria-label="${t.otro}">
        <div class="mf-ti" role="radiogroup" aria-label="${t.tierra}" hidden><span>${t.tierra}</span>${TIERRAS.map(x => `<button type="button" role="radio" data-t="${x.id}">${eu ? x.eu : x.es}</button>`).join('')}</div>
        <div class="mf-lp" role="radiogroup" aria-label="${t.cual}">${PUEBLOS.map(p => `<button type="button" role="radio" data-n="${esc(p.nombre)}">${esc(p.nombre)}</button>`).join('')}</div></div></div>
      ${ptPie({ botones: `<button type="button" class="lg-btn go" data-a="ok">${t.seguir}</button>` })}`);
    r.firstElementChild.classList.add('pt-pant', 'mf-pant');
    const inp = r.querySelector('.mf-in'), ok = r.querySelector('[data-a=ok]'); inp.value = nombre;
    const pinta = () => { const p = suyo(nombre); if (p) tierra = p.tierra; ok.disabled = !fold(nombre).trim(); r.querySelector('.mf-ti').hidden = !fold(nombre).trim() || !!p;
      r.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-checked', String(!!p && b.dataset.n === p.nombre))); r.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.t === tierra))); };
    pinta(); r.querySelector('[data-n][aria-checked=true]')?.scrollIntoView({ block: 'center' });
    const fin = (si) => { removeEventListener('keydown', tecla, true); if (si) { const p = suyo(nombre); ponPueblo(p ? p.nombre : nombre, tierra); } lgFuera(r); res(si); };
    const tecla = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fin(false); } else if (e.key === 'Enter' && e.target === inp && !ok.disabled) { e.preventDefault(); fin(true); } };
    addEventListener('keydown', tecla, true);
    inp.addEventListener('input', () => { nombre = inp.value; pinta(); });
    r.addEventListener('click', (e) => { const n = e.target.closest('[data-n]'), q = e.target.closest('[data-t]'), a = e.target.closest('[data-a]')?.dataset.a;
      if (n) { nombre = inp.value = n.dataset.n; pinta(); } else if (q) { tierra = q.dataset.t; pinta(); } else if (a === 'ok' && !ok.disabled) fin(true); else if (a === 'back') fin(false); });
  });
}

/** La cámara y la cancha de detrás: enseña(ficha, parte) la monta y va a mirarla; suelta() lo deja todo como estaba */
function escenario(G) {
  const cam = G.camera, fov0 = cam.userData.fov0 || cam.fov, P = G.player, vis = P.obj.visible; let v = null, antes = null, luz = null, que = 'medida', t0 = 0, de = null, ya = false;
  const prog = guardaProgramas(G.rt?.renderer); let tp = 0;
  const p = new THREE.Vector3(), q = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); let miro = null;
  // (lo que tapan los mandos —la derecha o, de pie, la mitad de abajo—: el centro de la imagen se corre al hueco que queda a la vista)
  const hueco = () => { const w = innerWidth, h = innerHeight, pie = h > w; cam.setViewOffset(w, h, pie ? 0 : w * 0.2, pie ? h * 0.2 : 0, w, h); };
  const fly = (_, t) => {
    if (!v) return; const dt = Math.min(0.2, t - tp); avanzaSuperficies(THREE, v.court, Math.max(5, dt * 250), dt); tp = t; if (!ya) { ya = true; t0 = t; } const C = v.court, L = C.obra?.largo || 36, [A, B] = PLANOS[que](L, !!C.hall, C.obra), k = Math.min(1, (t - t0) / 1.1), s = de ? k * k * (3 - 2 * k) : 1, y = v.spot.y;
    a.copy(v.toWorld(A[0] + Math.sin(t * 0.22) * 0.5, A[2])); a.y = y + A[1] + Math.sin(t * 0.17) * 0.12; b.copy(v.toWorld(B[0], B[2])); b.y = y + B[1];
    if (de && s < 1) { p.lerpVectors(de.p, a, s); q.lerpVectors(de.q, b, s); } else { p.copy(a); q.copy(b); }
    cam.position.copy(p); cam.lookAt(q); miro = q; hueco(); P.obj.visible = false;
  };
  return {
    monta(f) {
      if (v?.realId === f.id) return false;
      prog.apunta(); v = G.realVenue(f, { aTrozos: true }); v.court.setScore?.(nombreTuyo(), isEU() ? 'Aurkaria' : 'Rival', 0, 0); this.alumbra(true); P.place(v.entry.x, v.entry.z, 0);
      G.follow.cinematic ||= { t: 0, fly }; return true;
    },
    // (con los focos se mira al anochecer, que es cuando se ven; lo demás, por la mañana)
    alumbra(otra = false) { const h = v.court.hall ? 0 : que === 'focos' && v.court.obra?.focos ? 19.6 : 11; if (!otra && h === luz) return; const x = luzCancha(G, v, h || null); antes ||= x; luz = h; if (G.sky) { G.sky.reloj = { hasta: h, vel: 0 }; G.sky.floodCur = h === 19.6 || !h ? 1 : G.sky.floodCur; } },
    mira(id) { if (id === que && ya) return; de = miro ? { p: p.clone(), q: q.clone() } : null; que = PLANOS[id] ? id : 'medida'; ya = false; if (v) this.alumbra(); },
    // (si se va a jugar, la cancha ya montada sirve para el partido; en el móvil no: mientras se elige pelotari, fuera de la memoria)
    suelta(juega) { prog.suelta(); if (v) avanzaSuperficies(THREE, v.court, Infinity); v = null; G.follow.cinematic = null; cam.clearViewOffset(); cam.fov = fov0; cam.updateProjectionMatrix(); quitaLuzCancha(G, antes); P.obj.visible = vis; if (!juega || G.rt?.quality === 'low') freeVenues(); if (!juega) G.rt?.aligera?.(); G.follow.snap?.(P); },
  };
}

let grupo = GRUPOS[0].id, abierta = '';   // (lo que se estaba mirando: al volver de un partido, lo mismo; sin parte abierta, la lista de su grupo)
const PLANO = { cancha: 'medida', gente: 'grada', edificio: 'techo' };   // (y lo que se ve con la lista)
/** La pantalla. G: el juego (townDeportes.js); cobrado: lo que ha dejado el partido de antes. Devuelve 'jugar', o '' al volver */
export async function miFrontonPantalla(G, { cobrado = 0 } = {}) {
  css(); if (miFronton().estreno && !await eligePueblo()) return '';
  if (G.disposed) return '';
  const eu = isEU(), t = T[eu ? 'eu' : 'es'], nom = (x) => eu ? x.eu : x.es, E = escenario(G); let mira = null, tm = 0, tmA = 0;   // (mira: el nivel que se está probando de la parte abierta; null, lo que hay puesto)
  // (lo que se ve: lo tuyo con lo que se prueba encima, y con lo que esa obra pide: las butacas necesitan una grada donde ponerse)
  const probando = () => { const F = miFronton(); if (mira == null) return F; const uso = { ...F.uso, [abierta]: mira };
    const pone = (id) => { for (const [k, n] of Object.entries(parte(id).niveles[uso[id]].pide || {})) if (uso[k] < n) { uso[k] = n; pone(k); } }; pone(abierta); return { ...F, uso }; };   // (y lo que pide lo que pide: las pantallas, el gran pabellón; y el gran pabellón, sus gradas)
  const escudo = async () => { const p = PUEBLOS.find(x => x.nombres.some(n => fold(n) === fold(miFronton().pueblo))), A = p && armsOfTown(p.id); if (A) await Promise.race([armsReady(A.id), new Promise(r => setTimeout(r, 3000))]); };
  const que = await new Promise(res => {
    const r = lgPanel(`<div class="mf-cab"></div><div class="pt-medio" data-notr><div class="mf-lado"><nav class="ms-tabs mf-tabs" role="tablist">${GRUPOS.map(g => `<button type="button" class="ms-tab" role="tab" data-g="${g.id}">${nom(g).replace(/^(La|El) /, '').replace(/^./, c => c.toUpperCase())}</button>`).join('')}</nav><div class="mf-l"></div></div><div class="mf-cs" role="radiogroup" aria-label="${t.color}"></div></div>
      ${ptPie({ info: '<div class="mf-pie" role="status"></div>', botones: `<button type="button" class="lg-btn go" data-a="jugar">${t.juega}</button><button type="button" class="lg-btn go" data-a="obra"></button>` })}`);
    r.classList.remove('gx-bg'); r.classList.add('mf-root'); r.firstElementChild.classList.add('pt-pant', 'mf-pant');
    const lista = r.querySelector('.mf-l'), tiras = r.querySelector('.mf-cs'), pie = r.querySelector('.mf-pie'), bObra = r.querySelector('[data-a=obra]'), bJuega = r.querySelector('[data-a=jugar]');
    const aviso = (fuerte, fino = '', ms = 4200) => { pie.innerHTML = `<b>${fuerte}</b><span>${fino}</span>`; clearTimeout(tmA); tmA = setTimeout(() => { if (r.isConnected) cuenta(); }, ms); };
    // (abajo, con una parte abierta, lo que da: la gente que cabe y la taquilla; con la lista, lo que ya se juega aquí, en los campeonatos de tu categoría, y las obras que faltan para lo siguiente,
    // señaladas también en la lista)
    const cat = categoria(), ronda = (R) => rondaDe(R.nivel, cat);
    const siguienteRango = (F) => { const S = paraSubir(F); if (!S) return t.taq(taquilla(F).tx); const r = ronda(S.rango), nuevo = S.rango === RANGOS[1] ? -1 : r > Math.max(-1, ronda(F.rango)) ? r : 9, L = S.partes.map(id => nom(parte(id)).toLowerCase());
      return `${t.para(nuevo, nom(S.rango))}: ${L.length > 4 ? t.mas(S.obras) : L.join(', ').replace(/, ([^,]*)$/, `${t.y}$1`)}`; };
    const cuenta = () => { clearTimeout(tmA); const F = miFronton(), q = taquilla(probando()), r = ronda(F.rango);
      pie.innerHTML = abierta ? `<b>${t.cabe(q.gente)}</b><span>${t.taq(q.tx)}</span>` : `<b>${!seJuega(F) ? t.nada : r < 0 ? t.exhi : t.camp(t.cat[cat], r)}</b><span>${siguienteRango(F)}</span>`; };
    const cabecera = () => { const F = miFronton(), [n, de] = obrasHechas(F);
      r.querySelector('.mf-cab').outerHTML = ptCabecera({ cls: 'mf-cab', atras: t.atras, kicker: `${nom(F.rango)} · ${t.obras(n, de)}`, titulo: `<span>${esc(F.pueblo || t.sin)}</span><button type="button" class="mf-ed" data-a="pueblo" aria-label="${t.cambia}" title="${t.cambia}">${LAPIZ}</button>`, der: `<span class="mf-tx" aria-label="${txanponak()} txanponak">${MONEDA}<b>${txanponak().toLocaleString('es-ES')}</b></span>` }); };
    const pinta = () => {
      const F = miFronton(), V = probando(); r.querySelectorAll('[data-g]').forEach(b => { const si = b.dataset.g === grupo; b.classList.toggle('on', si); b.setAttribute('aria-selected', String(si)); });
      const pide = paraSubir(F)?.rango.pide || {}, P = abierta && parte(abierta), bolas = (p) => `<span aria-hidden="true">${p.niveles.slice(1).map((_, i) => `<u class="${i < F.hecho[p.id] ? 'h' : i < pide[p.id] ? 'f' : ''}"></u>`).join('')}</span>`, puesto = P && (mira ?? F.uso[P.id]);
      lista.innerHTML = !P ? `<div class="mf-ps">${PARTES.filter(p => p.grupo === grupo).map(p => `<button type="button" class="mf-p" data-p="${p.id}"><b>${nom(p)}</b>${bolas(p)}</button>`).join('')}</div>`
        : `<button type="button" class="mf-at" data-p="" aria-label="${t.atras}">${FLECHA}<span>${nom(P)}</span>${bolas(P)}</button><div class="mf-ns" role="radiogroup" aria-label="${nom(P)}">${P.niveles.map((L, n) => `<button type="button" class="mf-n" role="radio" aria-checked="${n === puesto}" data-n="${n}"><span>${nom(L)}</span>${n <= F.hecho[P.id] ? `<em>${n === F.uso[P.id] ? t.puesto : t.tuyo}</em>` : `<em class="p">${MONEDA}${L.precio}</em>`}</button>`).join('')}</div>`;
      tiras.innerHTML = P && conColor(P.id, V) ? PALETAS[P.color[0]].map(c => `<button type="button" class="mf-c" role="radio" aria-checked="${c.id === F.color[P.id]}" data-c="${c.id}" style="--c:${c.hex}" aria-label="${nom(c)}" title="${nom(c)}"></button>`).join('') : '';
      const nuevo = mira != null && mira > F.hecho[abierta], cambia = mira != null && !nuevo && mira !== F.uso[abierta], L = nuevo ? parte(abierta).niveles[mira] : null, S = nuevo ? siguiente(abierta) : null;
      bObra.hidden = !nuevo && !cambia; bJuega.hidden = !!abierta || !seJuega(F);   // (el partido, solo con la lista y cuando ya se puede jugar en él: si saliera al hacer la obra, en el sitio de su botón, un segundo toque empezaría un partido)
      if (nuevo) { const no = mira !== S.n || S.falta.length || !S.llega; bObra.innerHTML = `${t.obra}<small>${MONEDA}${L.precio}</small>`; bObra.classList.toggle('corto', !!no); } else if (cambia) { bObra.textContent = t.pon; bObra.classList.remove('corto'); }
      cuenta();
    };
    // (se monta un momento después del toque: así el botón contesta al instante y, si se toca otro enseguida, solo se monta el último. Un color no espera: se repinta lo que hay)
    const ve = (ya = false, espera = 90) => { clearTimeout(tm); const f = () => { if (r.isConnected && !G.disposed) { const q = fichaMiFronton(probando()); E.monta(q); r.dataset.ve = q.id; } }; E.mira(abierta || PLANO[grupo]); if (ya) f(); else tm = setTimeout(f, espera); };
    const abre = (id) => { const de = abierta; abierta = id; mira = null; pinta(); lista.scrollTop = 0; if (id) lista.querySelectorAll('.mf-n')[Math.min(parte(id).niveles.length - 1, miFronton().hecho[id] + 1)].scrollIntoView({ block: 'nearest' }); ve(); if (document.activeElement === document.body) lista.querySelector(id ? '.mf-at' : `[data-p="${de}"]`)?.focus({ preventScroll: true }); };
    // (atrás: lo que se probaba, la parte, y por último la pantalla)
    const atras = () => { if (mira != null) { mira = null; pinta(); ve(); } else if (abierta) abre(''); else fin(''); };
    const obra = () => {
      const F = miFronton(); if (mira == null) return;
      if (mira <= F.hecho[abierta]) { ponNivel(abierta, mira); mira = null; pinta(); return; }
      const S = siguiente(abierta), P = parte(abierta);
      if (mira !== S.n) return aviso(t.antes, nom(P.niveles[S.n]));
      if (S.falta.length) return aviso(t.antes, S.falta.map(x => `${nom(parte(x.id))}: ${nom(parte(x.id).niveles[x.n]).toLowerCase()}`).join(' · '));
      if (!S.llega) return aviso(t.falta(S.quedan), t.gana);
      if (!mejora(abierta)) return; mira = null; const R = miFronton().rango, sube = R !== F.rango; G.sound?.ui?.(sube ? 'fanfarria' : 'coin'); cabecera(); pinta();
      if (sube) aviso(`¡${nom(R)}!`, R.prima ? t.prima(R.prima) : t.ya(ronda(R)), 9000); else aviso(`${nom(P)}: ${t.hecho.toLowerCase()}`, nom(P.niveles[S.n]));   // (con la última obra de una categoría, lo que se ha ganado: lo que ya se juega en él)
    };
    const fin = (x) => { clearTimeout(tm); clearTimeout(tmA); removeEventListener('keydown', tecla, true); G.sportBackdrop(true, true, true); E.suelta(x === 'jugar'); lgFuera(r); res(x); };
    const tecla = (e) => { if (e.key === 'Escape' && !document.querySelector('.lg-root:not(.out):not(.mf-root)')) { e.stopImmediatePropagation(); e.preventDefault(); atras(); } };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; const D = b.dataset;
      if (D.g) { grupo = D.g; return abre(''); }
      if (D.p != null) return abre(D.p);
      if (D.n) { const n = +D.n, F = miFronton(); mira = n === F.uso[abierta] ? null : n; pinta(); return ve(); }
      if (D.c) { ponColor(abierta, D.c); pinta(); return ve(false, 0); }
      if (D.a === 'obra') return obra(); if (D.a === 'back') return atras(); if (D.a === 'jugar') return fin('jugar');
      if (D.a === 'pueblo' && await eligePueblo()) { await escudo(); if (!r.isConnected) return; cabecera(); ve(true); }
    });
    // (con el velo de antes delante hasta que la cancha está dibujada)
    const velo = document.querySelector('.sport-bg.on'); cabecera(); pinta();
    const nueva = colectaNueva(), caja = cobrado ? t.cobra(cobrado) : '';   // (y si los vecinos han puesto dinero desde la última vez, quién y qué dice)
    const cobro = () => { if (abierta) return; if (nueva) aviso(`${nom(nueva.quien)}: +${nueva.tx}${caja ? ` · ${caja}` : ''}`, `«${nom(nueva.dice)}»`, 8000); else if (caja) aviso(caja, t.taq(taquilla().tx)); }; cobro(); clearTimeout(tmA);   // (lo que ha dejado la taquilla se queda puesto mientras se monta la cancha, y su tiempo cuenta desde que se ve)
    escudo().then(() => { if (!r.isConnected || G.disposed) return; velo?.classList.add('tapa'); G.sportBackdrop(false); ve(true); const t0 = performance.now(); let n = 0;
      const f = () => { if (!G.rt?.holds) n++; if (n > 3 || performance.now() - t0 > 20000 || !r.isConnected) { velo?.classList.remove('tapa'); if (r.isConnected) cobro(); } else requestAnimationFrame(f); }; requestAnimationFrame(f); });
  });
  return que;
}
