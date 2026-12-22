// La portada del periódico cuando ganas un campeonato (el autor, 22 dic 2026: «generar una imagen como si cuando ganáramos la txapela
// saliéramos en el diario… que hiciera el efecto de flash, como sacar una foto y se pone en el diario. Y pone X jugador, campeón del
// Manomanista, del Parejas, del Cuatro y Medio»). Saltan los flashes, la foto llena la pantalla, se queda quieta y se va a su hueco en la
// portada, que aparece alrededor. «El Frontis» es un periódico inventado para el juego.
// Todo lo que se lee en ella es del campeonato que acabas de jugar: el marcador, contra quién y cómo llegaste a la final.
//   showPortada({ quien: ['Iñaki'], chica, titular, entradilla, seccion, marcador, camino, fotos: [url], fondo, rojo, sound, boton }) → promesa
import { esc } from '../util/html.js';
import { isEU } from '../i18n.js';
import { cheers, party } from './champion.js';
import { sePuede, imagenPortada, comparte } from '../pelota/compartir.js';

const CSS = `.dia{position:fixed;inset:0;z-index:30150;display:grid;place-items:center;overflow:hidden;background:#15110d;color:#1d1a17;--e:min(calc(.94vw/var(--z,1)),calc(1.7dvh/var(--z,1)))}
.dia.out{opacity:0;transition:opacity .45s}
.dia>canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
.dia-pag{position:relative;z-index:1;font-size:var(--e);width:100em;height:55em;box-sizing:border-box;padding:2em 3em 2.6em;display:grid;grid-template:auto minmax(0,1fr)/58em minmax(0,1fr);gap:1.4em 2.8em;background:#f1ebde;transform-origin:0 0;box-shadow:0 2em 6em rgba(0,0,0,.6);font-family:'FR Romana',Georgia,'Times New Roman',serif}
.dia-cab{grid-column:1/-1;display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:2em;padding-bottom:1em;border-bottom:.28em double #1d1a17}
.dia-cab b{font-size:5.6em;line-height:.9;font-weight:700;letter-spacing:-.02em}
.dia-cab span{font:600 max(1.7em,11px)/1.2 'MZ Texto',sans-serif;color:#575047}.dia-cab span:last-child{text-align:right}
.dia-pag{transition:background-color .45s,box-shadow .45s}.dia-cab,.dia-txt{transition:opacity .45s}.dia.solo .dia-pag{background-color:transparent;box-shadow:none}.dia.solo :is(.dia-cab,.dia-txt){opacity:0}
.dia-foto{position:relative;margin:0;overflow:hidden;background:#1f4638}
.dia-foto>*{position:absolute}
.dia-fondo{inset:-6%;width:112%;height:112%;max-width:none;object-fit:cover;filter:blur(.5em) brightness(.72) saturate(.9)}
.dia-quien{bottom:-1%;height:101%;width:auto;max-width:none;left:50%;transform:translateX(-50%)}
.dia-foto.dos .dia-quien{height:93%}.dia-foto.dos .dia-quien:nth-of-type(2){left:34.8%;transform:translateX(-50%) scaleX(-1)}.dia-foto.dos .dia-quien:nth-of-type(3){left:65.2%}
.dia-foto canvas{inset:0;width:100%;height:100%}
.dia-foto::after{content:'';position:absolute;inset:0;background:radial-gradient(circle,rgba(40,26,10,.55) 0 .11em,transparent .13em) 0 0/.36em .36em;mix-blend-mode:multiply;opacity:0;transition:opacity .8s .5s}
.dia.leida .dia-foto::after{opacity:.16}
.dia-txt{display:flex;flex-direction:column;min-width:0;min-height:0}
.dia-sec{font:800 max(1.8em,11px)/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#b01f2a}
.dia-txt h1{margin:.16em 0 .24em;font-size:5.9em;line-height:.96;font-weight:700;letter-spacing:-.022em;text-wrap:balance;overflow-wrap:break-word}
.dia-txt p{margin:0 0 .75em;font:500 max(2.05em,12px)/1.35 'MZ Texto',sans-serif;color:#2d2823}
.dia-cam{list-style:none;margin:auto 0 0;padding:1em 0 0;border-top:.12em solid #1d1a17;font:600 max(1.75em,11px)/1.5 'MZ Texto',sans-serif}
.dia-cam li{display:grid;grid-template-columns:6.2em 1fr auto;gap:.8em;color:#575047}.dia-cam b{color:#1d1a17;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dia-cam i{font-style:normal;color:#1d1a17;font-variant-numeric:tabular-nums}
.dia-bts{display:flex;gap:.8em;margin-top:1.1em}.dia-btn{flex:1 1 0;min-width:0;min-height:max(2em,44px);border:0;border-radius:4px;background:#b01f2a;color:#fff;font:800 max(2.1em,15px)/1.1 'MZ Texto',sans-serif;cursor:pointer;opacity:0;transition:opacity .4s}
.dia.lista .dia-btn{opacity:1}.dia-comp{background:none;color:#1d1a17;box-shadow:inset 0 0 0 2px #1d1a17}.dia.lista .dia-comp:disabled{opacity:.45}.dia-btn:focus-visible{outline:3px solid #1d1a17;outline-offset:3px}
.dia-luz{position:absolute;inset:0;z-index:4;background:#fff;opacity:0;pointer-events:none}
.dia-dest{position:absolute;z-index:4;width:60vmax;height:60vmax;margin:-30vmax 0 0 -30vmax;border-radius:50%;background:radial-gradient(circle,#fff 0 4%,rgba(255,255,255,.75) 9%,rgba(210,228,255,.28) 24%,transparent 60%);opacity:0;pointer-events:none}
@media (orientation:portrait){.dia{--e:min(calc(1.84vw/var(--z,1)),calc(1.02dvh/var(--z,1)))}
.dia-pag{width:50em;height:auto;padding:1.6em 2em 2em;grid-template:auto auto auto/minmax(0,1fr);gap:1.2em}
.dia-cab{grid-template-columns:auto auto;justify-content:space-between;gap:.4em 1em}.dia-cab span{white-space:nowrap}.dia-cab b{grid-row:1;grid-column:1/-1;text-align:center;font-size:6em}.dia-foto{height:38em}
.dia-txt h1{font-size:5.4em}.dia-cam{margin-top:1em}}`;

// (el confeti de la foto, quieto: unos papelitos dorados detrás y otros, más grandes y borrosos, delante del pelotari)
function confetiFoto(cv, delante) {
  const r = cv.getBoundingClientRect(), W = cv.width = Math.min(1400, Math.round(r.width * 2)), H = cv.height = Math.round(W * r.height / Math.max(1, r.width)), g = cv.getContext('2d');
  let s = delante ? 77 : 31; const az = () => (s = s * 16807 % 2147483647) / 2147483647, n = delante ? 26 : 90;
  for (let i = 0; i < n; i++) { const w = W * (delante ? 0.014 + az() * 0.016 : 0.006 + az() * 0.008), k = 0.25 + az() * 0.75; g.save(); g.translate(az() * W, az() * H); g.rotate(az() * 6.3); g.scale(1, k);
    g.globalAlpha = delante ? 0.9 : 0.75; g.fillStyle = ['#f3c84a', '#ffe28a', '#c98f1d', '#fff3c4'][(az() * 4) | 0]; if (delante) { g.shadowColor = g.fillStyle; g.shadowBlur = W * 0.006 * az(); } g.fillRect(-w / 2, -w * 0.3, w, w * 0.6); g.restore(); }
}
const carga = (u) => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(i); i.src = u; setTimeout(() => r(i), 4000); });

export async function showPortada({ quien = [], titular = '', entradilla = '', seccion = '', camino = [], fotos = [], fondo = '', sound = null, boton = '', fecha = new Date(), quieta = false } = {}) {
  if (window.__autoWin) return;
  const eu = isEU();
  if (!document.getElementById('dia-css')) { const st = document.createElement('style'); st.id = 'dia-css'; st.textContent = CSS; document.head.appendChild(st); }
  // (las fotos, ya leídas antes de que salte el flash: si no, la primera imagen salía vacía)
  await Promise.all([...fotos, fondo].filter(Boolean).map(carga)); await document.fonts?.load?.("700 40px 'FR Romana'").catch(() => {});
  const dia = (() => { try { return !fecha ? '' : new Intl.DateTimeFormat(eu ? 'eu' : 'es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(fecha); } catch (e) { return ''; } })();
  return new Promise(res => {
    const o = document.createElement('div'); o.className = 'dia'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', titular);
    o.innerHTML = `<div class="dia-pag"><header class="dia-cab"><span>${esc(dia.charAt(0).toUpperCase() + dia.slice(1))}</span><b>El Frontis</b><span>${eu ? 'Esku pilotako egunkaria' : 'Diario de pelota a mano'}</span></header>
      <figure class="dia-foto${fotos.length > 1 ? ' dos' : ''}">${fondo ? `<img class="dia-fondo" src="${esc(fondo)}" alt="">` : ''}<canvas data-c="0"></canvas>${fotos.map((f, i) => `<img class="dia-quien" src="${esc(f)}" alt="${esc(quien[i] || '')}" draggable="false">`).join('')}<canvas data-c="1"></canvas></figure>
      <div class="dia-txt"><div class="dia-sec">${esc(seccion)}</div><h1>${esc(titular)}</h1><p>${esc(entradilla)}</p>
      ${camino.length ? `<ul class="dia-cam">${camino.map(c => `<li><span>${esc(c.ronda)}</span><b>${esc(c.rival)}</b><i>${esc(c.marcador)}</i></li>`).join('')}</ul>` : ''}
      <div class="dia-bts">${sePuede() ? `<button class="dia-btn dia-comp" disabled>${eu ? 'Partekatu' : 'Compartir'}</button>` : ''}<button class="dia-btn dia-ok">${esc(boton || (eu ? 'Jarraitu' : 'Seguir'))}</button></div></div></div><div class="dia-luz"></div>`;
    document.body.appendChild(o);
    const pag = o.querySelector('.dia-pag'), fig = o.querySelector('.dia-foto'), luz = o.querySelector('.dia-luz'), b = o.querySelector('.dia-ok');
    for (const c of fig.querySelectorAll('canvas')) confetiFoto(c, c.dataset.c === '1');
    // (el titular, a lo grande, pero nunca fuera de la página: baja de letra hasta que cabe con todo lo demás)
    const h1 = o.querySelector('h1'), txt = o.querySelector('.dia-txt'); for (let k = 0, f = parseFloat(getComputedStyle(h1).fontSize); k < 24 && (txt.scrollHeight > txt.clientHeight + 1 || h1.scrollWidth > h1.clientWidth + 1); k++) h1.style.fontSize = `${f *= 0.95}px`;
    const quieto = quieta || matchMedia?.('(prefers-reduced-motion: reduce)').matches;   // (quieta: una portada ya vista, desde «Tus portadas»)
    // la foto llena la pantalla: la página, agrandada y corrida hasta que el hueco de la foto la cubre entera, con el borde de arriba a la
    // vista —la copa y el puño están arriba—. Con el móvil de pie, hasta donde el pelotari cabe entero de lado a lado, en el centro
    const P = pag.getBoundingClientRect(), F = fig.getBoundingClientRect(), z = P.width / Math.max(1, pag.offsetWidth), pie = innerHeight > innerWidth, k = pie ? innerWidth / Math.min(F.width, F.height * (fotos.length > 1 ? 1.5 : 1)) : Math.max(innerWidth / F.width, innerHeight / F.height);
    const tx = (innerWidth / 2 - P.left - (F.left - P.left + F.width / 2) * k) / z, ty = (pie || F.height * k <= innerHeight + 1 ? innerHeight / 2 - P.top - (F.top - P.top + F.height / 2) * k : -P.top - (F.top - P.top) * k) / z, llena = `translate(${tx}px,${ty}px) scale(${k})`;
    const clic = (t) => { try { for (const [d, f] of [[0, 3200], [0.055, 2100]]) sound?.noiseBurst?.(0.022, f, 2.2, 0.32, sound.sfx, t + d); } catch (e) { /* sin sonido */ } };
    const destello = (x, y, t) => { const d = document.createElement('div'); d.className = 'dia-dest'; d.style.left = x + '%'; d.style.top = y + '%'; o.appendChild(d); d.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0 }], { duration: 260, delay: t, fill: 'both' }).onfinish = () => d.remove(); clic(t / 1000); };
    let para = null, ok = false; const lista = () => { o.classList.add('leida', 'lista'); if (!para && !quieta) { const cv = document.createElement('canvas'); o.appendChild(cv); para = party(cv, ['#f3c84a', '#ffe28a', '#c8222a', '#ffffff'], true); } setTimeout(() => { ok = true; b.focus({ preventScroll: true }); }, 350); };
    if (!quieta) cheers(sound);
    if (quieto) lista();
    else {
      // tres flashes de los fotógrafos y el cuarto, el de la foto: blanco entero; la foto se queda quieta un segundo y se va a la portada
      o.classList.add('solo'); setTimeout(() => o.classList.remove('solo'), 2250); destello(18, 30, 60); destello(84, 22, 330); destello(68, 74, 520);
      clic(0.82); luz.animate([{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.16 }, { opacity: 0 }], { duration: 720, delay: 820, fill: 'both' });
      fig.animate([{ filter: 'brightness(.62) saturate(.8)' }, { filter: 'brightness(.62) saturate(.8)', offset: 0.99 }, { filter: 'none' }], { duration: 860, fill: 'backwards' });
      const v = pag.animate([{ transform: llena }, { transform: 'none' }], { duration: 950, delay: 2050, easing: 'cubic-bezier(.3,.02,.15,1)', fill: 'backwards' }); v.onfinish = lista; setTimeout(() => { if (!ok) lista(); }, 3600);
    }
    // (compartir: la portada, de pie, preparada antes de tocar —Safari no deja abrir su menú si hay que esperar a que se pinte—)
    const bc = o.querySelector('.dia-comp'); let img = null;
    if (bc) { setTimeout(async () => { try { img = await imagenPortada({ fotos, fondo, seccion, titular, entradilla, dia: dia.charAt(0).toUpperCase() + dia.slice(1), lema: eu ? 'Esku pilotako egunkaria' : 'Diario de pelota a mano' }); if (img) bc.disabled = false; else bc.remove(); } catch (e) { console.warn('compartir', e); bc.remove(); } }, quieto ? 200 : 3300); bc.onclick = () => { if (img) comparte(img, titular); }; }
    const fin = () => { if (!ok) return; ok = false; removeEventListener('keydown', t, true); o.classList.add('out'); setTimeout(() => { para?.(); o.remove(); res(); }, 450); };
    const t = (e) => { if (['enter', ' '].includes(e.key.toLowerCase()) && document.activeElement === bc) return; if (['enter', ' ', 'e', 'escape'].includes(e.key.toLowerCase())) { e.preventDefault(); e.stopImmediatePropagation(); fin(); } };
    addEventListener('keydown', t, true); b.onclick = fin;
  });
}
