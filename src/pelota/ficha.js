// Ficha técnica de un pelotari: una tarjeta que se abre desde el partido (antes de empezar, desde el marcador y en la
// pausa) y desde el cuadro del torneo, con una pestaña por cada pelotari del partido.
//  · quién es: pueblo, puesto, edad, altura, peso, mano buena, año y frontón del debut, partidos, victorias y txapelas;
//  · cómo juega: sus cualidades (correr, potencia y manos, de 1 a 5), sus golpes preferidos y cómo jugarle.
// Los pelotaris del juego son inventados: sus datos salen de su nombre y de su pueblo (siempre los mismos para el mismo
// pelotari, como sus cualidades) y van con ellas: el que pega fuerte es más alto y pesa más; el rápido, más ligero.
// La tuya no lleva datos inventados: tus cualidades, tu pueblo y lo que has ganado en el juego.
import { SHOTS, TEXT, statsTips, arqChips, esZurdo } from './rules.js';
import { esc } from '../util/html.js';
import { pelotariCard, CARTA_ALTO } from '../ui/sportCard.js';

const L = {
  es: { title: 'Ficha del pelotari', close: 'Cerrar', level: 'Nivel', aim: 'Precisión', you: 'Tú', yours: 'Tu ficha', town: 'Pueblo', role: 'Puesto', age: 'Edad', height: 'Altura', weight: 'Peso',
    hand: 'Mano', debut: 'Debut', played: 'Partidos', won: 'Victorias', txapelas: 'Txapelas', skills: 'Cualidades', shots: 'Golpes preferidos', how: 'Cómo jugarle',
    yourHow: 'Cómo jugar', years: (n) => `${n} años`, right: 'Derecha', left: 'Izquierda', single: 'Manomanista', front: 'Delantero', back: 'Zaguero',
    any: 'Todos por igual', none: 'Aún ninguna', winsHere: 'Partidos ganados', blue: 'Azul', red: 'Colorado', yourTip: 'Equilibrado: corres, pegas y colocas igual de bien. Busca el punto flojo del rival en su ficha.', invented: 'Pelotari y datos inventados para el juego.' },
  eu: { level: 'Maila', aim: 'Zehaztasuna', title: 'Pilotariaren fitxa', close: 'Itxi', you: 'Zu', yours: 'Zure fitxa', town: 'Herria', role: 'Postua', age: 'Adina', height: 'Altuera', weight: 'Pisua',
    hand: 'Eskua', debut: 'Estreinaldia', played: 'Partidak', won: 'Garaipenak', txapelas: 'Txapelak', skills: 'Ezaugarriak', shots: 'Kolpe gogokoenak', how: 'Nola jokatu haren aurka',
    yourHow: 'Nola jokatu', years: (n) => `${n} urte`, right: 'Eskuina', left: 'Ezkerra', single: 'Buruz burukoa', front: 'Aurrelaria', back: 'Atzelaria',
    any: 'Denak berdin', none: 'Bat ere ez oraindik', winsHere: 'Irabazitako partidak', blue: 'Urdina', red: 'Gorria', yourTip: 'Orekatua: berdin korrika egin, jo eta kokatzen duzu. Bilatu aurkariaren alde ahula bere fitxan.', invented: 'Jokorako asmatutako pilotaria eta datuak.' },
};
const YEAR = new Date().getFullYear();
// (el mismo generador que las cualidades: una semilla de texto da siempre los mismos números)
function rng(seed) {
  let h = 2166136261; for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
/** Datos de un pelotari inventado: { age, height (cm), weight (kg), left, debut, played, won, txapelas }. */
// temps: sus temporadas, si se saben (las que deciden quién viste de colorado, game/torneo.js coloresPartido): el debut sale
// de ellas, para que cuadre con los colores, y la edad, al menos la de debutar a los 18 a 20 años más esas temporadas
function pelotariBio(name, st = {}, town = '', temps = null) {
  const r = rng(`ficha ${name} ${town}`), f = st.fuerza || 3, v = st.velocidad || 3, a = st.agilidad || 3;
  let age = 19 + Math.floor(r() * 14);                                                    // de 19 a 32 años
  const height = Math.round(171 + f * 3 + r() * 7 - (v >= 4 ? 3 : 0));                    // de 1,71 a 1,93 m
  const weight = Math.round((21.5 + f * 0.7 - v * 0.35 + r() * 1.2) * (height / 100) ** 2); // de unos 65 a 95 kg
  let debut = YEAR - Math.max(1, age - (18 + Math.floor(r() * 3)));                       // a los 18, 19 o 20 años
  if (temps != null) { debut = YEAR - temps; age = Math.max(age, 18 + temps + Math.floor(r() * 3)); }
  const q = (f + v + a) / 15, played = Math.max(6, (YEAR - debut) * (14 + Math.floor(r() * 12)));
  const won = Math.round(played * Math.min(0.8, 0.28 + 0.45 * q + (r() - 0.5) * 0.08));
  const txapelas = q < 0.55 ? 0 : Math.floor(r() * (q > 0.75 ? 5 : 3));
  return { age, height, weight, left: esZurdo(name, town), debut, played, won, txapelas };   // (la mano, la misma que en su carta: rules.js)
}

// (el color de cada uno: el que viste en el partido, si se sabe; si no, los tuyos de azul y los rivales de colorado)
const rojoDe = (p) => (p.color || (p.side === 'rival' ? 'rojo' : 'azul')) === 'rojo';
// el pueblo, si viene en el nombre como en el torneo («Mikel (Lesaka)»)
export const splitName = (n) => { const m = String(n).match(/^(.*?)\s*\(([^)]+)\)\s*$/); return m ? { name: m[1], town: m[2] } : { name: String(n), town: '' }; };

/**
 * Lo que sale en la ficha de cada pelotari. p = { name, town, stats, side: 'you'|'rival', role: 'mano'|'delantero'|'zaguero',
 * you: true para la tuya, record: { won, txapelas } (la tuya) }
 */
function card(p, lang) {
  const T = L[lang] || L.es, PT = (TEXT[lang] || TEXT.es).profile || TEXT.es.profile, st = p.stats || { fuerza: 3, agilidad: 3, velocidad: 3 }, sty = st.style || {};
  const { name, town: t0 } = splitName(p.name), town = p.town || t0;
  const role = p.role === 'delantero' ? T.front : p.role === 'zaguero' ? T.back : T.single;
  const fav = SHOTS.filter(k => sty[k] > 0).sort((a, b) => sty[b] - sty[a]), top = fav[0];
  const kind = p.you ? '' : [top && sty[top] >= 3 ? PT.arch[top] : '', st.velocidad >= 4 ? PT.fast : st.velocidad <= 2 ? PT.slow : '', st.fuerza >= 4 ? PT.strong : ''].filter(Boolean).join(' · ');
  let data;
  if (p.you) {
    const R = p.record || {};
    data = [[T.town, town || '—'], ...(R.nivel ? [[T.level || 'Nivel', String(R.nivel)], [T.played, String(R.partidos ?? 0)]] : []), [T.winsHere, String(R.won ?? 0)], [T.txapelas, R.txapelas ? String(R.txapelas) : T.none]];
  } else {
    const B = pelotariBio(name, st, town, p.temporadas ?? null), m = (B.height / 100).toFixed(2).replace('.', lang === 'eu' ? ',' : ',');
    // (el puesto ya va en la cabecera; el debut, en su pueblo)
    // (la mano ya va en sus etiquetas: diestro o zurdo)
    data = [[T.town, town || '—'], [T.age, T.years(B.age)], [T.height, `${m} m`], [T.weight, `${B.weight} kg`],
      [T.debut, String(B.debut)], [T.played, String(B.played)], [T.won, `${B.won} · ${Math.round(100 * B.won / B.played)} %`], [T.txapelas, String(B.txapelas)]];
  }
  const shots = fav.length ? fav.map(k => `<li>${PT.names[k]}<i aria-label="${sty[k]}">${'★'.repeat(sty[k])}</i></li>`).join('') : `<li>${T.any}</li>`;
  // (un solo consejo: de qué tener cuidado o, si no hay, cómo ganarle)
  const warn = !p.you && top && sty[top] >= 3 ? PT.warn[top] : '', tip = warn ? '' : p.you ? T.yourTip : statsTips(st, lang)[0] || '';
  // (su arquetipo, su mano y su golpe estrella, como en su carta y en la pantalla VS)
  const AQ = arqChips(st, name, town, lang, !!p.you);
  // LA FICHA, REHECHA (30 nov 2026, noche; el autor, con su captura: «las cards o tarjetas de los pelotaris me encantan, pero
  // el resto de diseños no me gustan»; y la letra «con diferentes tamaños y grosores»). A la izquierda, su carta, la misma
  // del torneo y del panel de antes del partido (la media, las seis cifras, la figura y el escudo); a la derecha, lo que la
  // carta no dice: su arquetipo en grande y qué hace, sus etiquetas, sus datos, sus golpes preferidos y cómo jugarle. Las
  // barras de cualidades se van: decían lo mismo que las cifras de la carta. Y cabe sin desplazar en el móvil tumbado
  // (antes «Cómo jugar» se salía por abajo)
  const carta = pelotariCard({ name, town, stats: st, side: rojoDe(p) ? 'rojo' : 'azul', role: p.role === 'delantero' ? 'Del' : p.role === 'zaguero' ? 'Zag' : 'Mano', w: 200, bonus: p.you ? 2 + (p.record?.txapelas || 0) * 2 : 0, lang, yo: !!p.you, pop: true });
  return `<div class="pfx-carta">${carta}</div>
    <section class="pfx-info">
      <small class="pfx-k2">${esc(p.you ? T.yours : `${rojoDe(p) ? T.red : T.blue} · ${role}`)}</small>
      <h3 class="pfx-arqt">${esc(AQ[0].t)}</h3><p class="pfx-que">${esc(AQ[0].what)}</p>
      <div class="pfx-arq">${AQ.slice(1).map(c => `<span class="${c.k}">${c.icon || ''}${esc(c.t)}</span>`).join('')}${kind ? `<span class="pfx-k">${esc(kind)}</span>` : ''}</div>
      <dl class="pfx-data">${data.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <div class="pfx-dos"><div><h4>${T.shots}</h4><ul class="pfx-shots">${shots}</ul></div>
        ${warn || tip ? `<div><h4>${p.you ? T.yourHow : T.how}</h4><p class="pfx-tip">${warn ? `<strong>${warn}</strong> ` : ''}${tip}</p></div>` : ''}</div>
      ${p.you ? '' : `<p class="pfx-note">${T.invented}</p>`}
    </section>`;
}

const CSS = `
.pfx{position:fixed;inset:0;z-index:30010;display:grid;place-items:center;padding:calc(env(safe-area-inset-top,0px) + 12px) calc(env(safe-area-inset-right,0px) + 16px) calc(env(safe-area-inset-bottom,0px) + 12px) calc(env(safe-area-inset-left,0px) + 16px);background:rgba(10,4,24,.7);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);pointer-events:auto;font-family:'MZ Texto',system-ui,sans-serif;color:#f6f3fc;animation:pfxIn .18s ease-out}
@keyframes pfxIn{from{opacity:0;transform:scale(.98)}to{opacity:1;transform:none}}
.pfx-card{position:relative;width:min(760px,100%);max-height:100%;overflow:auto;display:flex;flex-direction:column;gap:12px;padding:16px 20px 20px;background:radial-gradient(80% 60% at 100% 0%,rgba(255,43,214,.22),transparent 60%),linear-gradient(170deg,#31106b 0%,#12052a 75%);border:1px solid rgba(255,255,255,.08);box-shadow:0 24px 72px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.08);border-radius:10px;animation:gx-rise .3s cubic-bezier(.2,.9,.3,1) both}
.pfx-card::before{content:'';position:absolute;left:16px;right:0;top:0;height:3px;background:var(--cta);box-shadow:var(--glow)}
.pfx-top{display:flex;align-items:center;gap:12px}
.pfx-top>small{flex:1;font-size:var(--fs-xs);font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#cbbcf0}
.pfx-tabs{flex:1;display:flex;gap:8px;min-width:0;overflow-x:auto}
.pfx-tabs button{flex:0 0 auto;min-height:44px;padding:0 16px;border-radius:12px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);color:#fff;font:900 var(--fs-sm)/1 'MZ Texto',system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;gap:8px}
.pfx-tabs button i{width:8px;height:8px;border-radius:50%;background:#5b4bff}.pfx-tabs button i.red{background:#ff2e88}
.pfx-tabs button[aria-selected=true]{background:var(--cta);border-color:transparent}
.pfx-x{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.08);display:grid;place-items:center;cursor:pointer}
.pfx-x svg{width:20px;height:20px}
.pfx-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px 24px}
@media (max-width:600px){.pfx-body{grid-template-columns:1fr}}
.pfx-head{display:flex;align-items:center;gap:12px;margin:0 0 12px}
.pfx-av{flex:none;min-width:66px;height:62px;padding:0 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;border-radius:6px;}.pfx-av b{font:400 var(--fs-3xl)/.9 var(--f-display)}.pfx-av small{font:800 var(--fs-xs)/1.2 var(--f-cond)!important;letter-spacing:.1em!important;text-transform:uppercase;color:#fff!important}
.pfx-av.blue{background:linear-gradient(160deg,#7b6bff,#3121b0)}.pfx-av.red{background:linear-gradient(160deg,#ff5fae,#a8135f)}
.pfx-head small{display:block;font:800 var(--fs-sm)/1.2 var(--f-cond);letter-spacing:.1em;text-transform:uppercase;color:var(--rosa)}
.pfx-head h3{margin:0;font:400 var(--fs-2xl)/1.05 var(--f-display);text-transform:uppercase;color:#fff}
.pfx-k{display:block;font-size:var(--fs-sm);font-weight:800;color:#e6def7;line-height:1.3}
body.textos-grandes .pfx{--fs-xs:15px;--fs-sm:17px;--fs-md:19px;--fs-lg:24px;--fs-xl:28px;--fs-2xl:36px;--fs-3xl:44px}
body.alto-contraste .pfx-card{background:linear-gradient(170deg,#2b0c60 0%,#0f0326 80%);border:2px solid #cdb8ff}body.alto-contraste .pfx-data div{background:#24104f;border-left-color:#cdb8ff}
body.alto-contraste .pfx :is(dt,dd,.pfx-tip,.pfx-note,.pfx-k,.pfx-sk h4,.pfx-head small,.pfx-shots li,.pfx-arq span){color:#fff}body.alto-contraste .pfx :is(.pfx-shots li,.pfx-arq span){background:#1d0a45;border:1px solid #cdb8ff}
.pfx-arq{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.pfx-arq span{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.08);font:800 var(--fs-xs)/1.3 var(--f-cond);letter-spacing:.06em;text-transform:uppercase;color:#e6def7;white-space:nowrap}
.pfx-arq span.arq{color:#fff;background:linear-gradient(100deg,rgba(255,43,214,.4),rgba(123,47,247,.4))}.pfx-arq span.estrella{color:#ffd166;background:rgba(255,209,102,.14)}.pfx-arq svg{width:14px;height:14px;flex:none}
.pfx-data{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0}
.pfx-data div{padding:8px 12px;border-radius:2px;background:rgba(255,255,255,.05);border-left:3px solid var(--fx);min-width:0}
.pfx-data dt{font:800 var(--fs-xs)/1.3 var(--f-cond);letter-spacing:.08em;text-transform:uppercase;color:var(--lila)}
.pfx-data dd{margin:0;font:400 var(--fs-lg)/1.2 var(--f-display);color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pfx-sk h4{margin:0 0 8px;font-size:var(--fs-xs);font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#cbbcf0;line-height:1.3}
.pfx-sk h4:not(:first-child){margin-top:12px}
.pfx-bar{display:grid;grid-template-columns:88px 1fr 34px;align-items:center;gap:12px;min-height:28px;font-size:var(--fs-sm);font-weight:800}
.pfx-bar i{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;transform:skewX(-20deg)}.pfx-bar u{height:10px;border-radius:1px;background:rgba(255,255,255,.12)}.pfx-bar u.on{background:var(--cta);box-shadow:0 0 8px rgba(255,43,214,.5)}.pfx-bar u[style]{background:linear-gradient(90deg,#ff2bd6 var(--p),rgba(255,255,255,.12) var(--p))}
.pfx-bar b{text-align:right;color:#fff;font:400 var(--fs-lg)/1 var(--f-display)}
.pfx-shots{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.pfx-shots li{padding:4px 12px;border-radius:999px;background:rgba(255,122,200,.1);border:1px solid rgba(255,255,255,.08);font-size:var(--fs-sm);font-weight:800;line-height:1.45;display:flex;gap:4px;align-items:center}
.pfx-shots li i{font-style:normal;color:#ff7ac8;letter-spacing:.1em}
.pfx-tip{margin:0;font-size:var(--fs-sm);line-height:1.45;color:#e6def7}
.pfx-note{margin:8px 0 0;font-size:var(--fs-xs);line-height:1.3;color:#cbbcf0}.pfx-tip strong{color:#ffb9a8}
@media (orientation:landscape) and (max-height:500px){.pfx-card{padding:12px 16px;gap:8px}.pfx-head{margin-bottom:8px}.pfx-av{width:48px;height:48px}.pfx-data div{padding:4px 8px}.pfx-data dd{font-size:var(--fs-sm)}.pfx-bar{min-height:20px}.pfx-sk h4{margin-bottom:4px}.pfx-sk h4:not(:first-child){margin-top:8px}.pfx-shots{gap:4px}.pfx-shots li{padding:0 8px}.pfx-tip{line-height:1.35}
  .pfx-head{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 12px;align-items:center;margin-bottom:4px}.pfx-head>div{display:contents}
  .pfx-av{grid-row:1/4}.pfx-head>div>:not(.pfx-arq){grid-column:2}.pfx-arq{grid-column:1/-1;margin-top:8px}.pfx-note{margin-top:4px}}
/* (en el móvil pequeño tumbado, 667 × 375, la ficha se pasaba 34 px y había que desplazarla: menos aire bajo cada rótulo
   y entre las barras, y las etiquetas del arquetipo en una fila bajo la media y el nombre, en vez de dos junto a ellos;
   sin quitar nada) */
`;

/**
 * Abre la ficha. list: los pelotaris del partido (ver card); i: el que se ve primero. Devuelve una promesa que se cumple
 * al cerrarla (con Escape, la X o tocando fuera).
 */
function fichaCss() { if (!document.getElementById('pfx-style')) { const s = document.createElement('style'); s.id = 'pfx-style'; s.textContent = CSS; document.head.appendChild(s); } }
export function openFicha(list, i = 0, lang = 'es', host = document.body) {
  fichaCss();
  const T = L[lang] || L.es;
  document.querySelector('.pfx')?.remove();
  return new Promise(res => {
    const o = document.createElement('div'); o.className = 'pfx'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    let cur = Math.max(0, Math.min(list.length - 1, i));
    const draw = () => {
      const p = list[cur], nm = splitName(p.name).name;
      o.setAttribute('aria-label', `${T.title}: ${nm}`);
      o.innerHTML = `<div class="pfx-card"><div class="pfx-top">${list.length > 1 ? `<div class="pfx-tabs" role="tablist">${list.map((q, k) => `<button role="tab" aria-selected="${k === cur}" data-k="${k}"><i class="${rojoDe(q) ? 'red' : ''}"></i>${esc(q.you ? T.you : splitName(q.name).name)}</button>`).join('')}</div>` : `<small>${T.title}</small>`}
        <button class="pfx-x" aria-label="${T.close}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg></button></div>
        <div class="pfx-body">${card(p, lang)}</div></div>`;
      // (la carta, del alto que deja la pantalla tumbada; de pie o estrecha, encima y más pequeña)
      const ancha = innerWidth > innerHeight && innerWidth >= 600; o.style.setProperty('--fw', `${Math.round(ancha ? Math.max(118, Math.min(250, (innerHeight - 120) / CARTA_ALTO)) : 150)}px`);
    };
    const close = () => { removeEventListener('keydown', onKey, true); o.remove(); res(); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); } else if (/^Arrow(Left|Right)$/.test(e.key) && list.length > 1) { e.stopPropagation(); cur = (cur + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length; draw(); } };
    o.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target === o || e.target.closest('.pfx-x')) return close();
      const t = e.target.closest('[data-k]'); if (t) { cur = +t.dataset.k; draw(); }
    });
    for (const ev of ['pointerdown', 'touchstart']) o.addEventListener(ev, (e) => e.stopPropagation());   // (que no llegue al joystick ni a los botones del partido)
    addEventListener('keydown', onKey, true);
    draw(); host.appendChild(o);
    o.querySelector('.pfx-x')?.focus?.({ preventScroll: true });
  });
}
