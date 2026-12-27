// LOS PERFILES DE HERRI PILOTA: QUIÉN JUEGA (27 dic 2026; el autor: «me gustaría lo primero que se puedan crear varios perfiles»).
// En el mismo aparato, cada uno con su partida: su nombre, su pelotari, sus campeonatos, sus monedas y sus ajustes de juego. Aquí se ve quién hay, se pasa
// de uno a otro, se crea uno nuevo, se cambia el nombre del que juega y se borra el que sobra. Lo guardado de cada perfil lo separa util/clave.js —cada uno,
// con su número delante—; esta pantalla solo apunta quién juega y recarga, que es cuando cada parte del juego pide sus claves.
// Se abre desde Ajustes («Perfiles») y desde la portada, en el botón con el nombre del que juega (cuando hay más de uno).
// Sin cajas: una lista a todo lo ancho, con una raya fina entre perfiles (regla 9, «sin marcos»); el nombre, grande, y lo demás, pequeño (regla 7).
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera } from '../ui/pantalla.js';
import { isEU } from '../i18n.js';
import { perfiles, creaPerfil, cambiaPerfil, borraPerfil, MAX_PERFILES } from '../util/clave.js';
import { profile, saveProfile, limpiaNombre } from '../game/profile.js';
import { nivelDe } from '../game/pelotariProgreso.js';
import { nombreTuyo } from '../ui/pelotariFig.js';

const CSS = `
.pfh-medio{overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;align-items:center;gap:clamp(10px,2.4vh,18px);padding:0 0 10px;scrollbar-width:thin}
.pfh-lista{list-style:none;margin:0;padding:0;width:min(100%,860px);display:flex;flex-direction:column}
.pfh-p{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;padding:clamp(10px,2.2vh,16px) 4px;border-bottom:1px solid rgba(255,255,255,.14)}
.pfh-p:first-child{border-top:1px solid rgba(255,255,255,.14)}
.pfh-q{flex:1 1 200px;min-width:0;display:flex;flex-direction:column;gap:4px}
.pfh-q b{font:400 clamp(24px,5.4vh,34px)/1.2 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.02em;color:#fff;overflow-wrap:anywhere}
.pfh-q small{font:500 14px/1.25 var(--f-body,system-ui),sans-serif;color:#d9cdf5}
.pfh-ac{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.pfh-bt{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 18px;border:0;border-radius:10px;cursor:pointer;color:#fff;background:rgba(255,255,255,.14);font:800 16px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase}
.pfh-bt:hover{filter:brightness(1.12)}.pfh-bt:active{transform:scale(.98)}.pfh-bt:focus-visible,.pfh-in:focus-visible{outline:3px solid #fff;outline-offset:2px}
.pfh-bt.go{background:linear-gradient(100deg,#d0189f 0%,#a51ee0 55%,#6a2ff0 100%);box-shadow:0 8px 22px rgba(194,28,255,.35)}
.pfh-bt.no{background:#8f1d3a}
.pfh-bt svg{width:20px;height:20px;flex:none}
.pfh-aqui{display:inline-flex;align-items:center;gap:6px;min-height:48px;color:#8ff0c0;font:800 15px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.08em;text-transform:uppercase}
.pfh-aqui svg{width:20px;height:20px;flex:none}
.pfh-form{width:min(100%,860px);display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.pfh-in{flex:1 1 200px;min-width:0;min-height:48px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:rgba(12,6,30,.72);color:#fff;font:600 18px/1 var(--f-body,system-ui),sans-serif}
.pfh-in::placeholder{color:#b9a9e6}
.pfh-nota{width:min(100%,860px);margin:0;color:#cfc3ea;font:400 14px/1.4 var(--f-body,system-ui),sans-serif}
.pfh-aviso{width:min(100%,860px);margin:0;min-height:1.3em;color:#ffd166;font:700 15px/1.3 var(--f-body,system-ui),sans-serif}
.pfh-preg{flex:1 1 100%;margin:0;color:#ffe3ea;font:700 15px/1.3 var(--f-body,system-ui),sans-serif}
@media (max-height:460px){.pfh-q b{font-size:22px}.pfh-p{padding:8px 4px}.pfh-bt,.pfh-in,.pfh-aqui{min-height:44px}}
`;
let puesto = false;
const css = () => { if (puesto) return; puesto = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); };
const SVG = (d, w = 2.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = { si: SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 3), mas: SVG('<path d="M12 5v14M5 12h14"/>', 3) };

/** El nombre con que se enseña un perfil: el suyo o, si aún no tiene, «Perfil N». */
export const nombrePerfil = (p, eu = isEU()) => p.nombre || (p.activo ? nombreTuyo() : `${eu ? 'Profila' : 'Perfil'} ${p.id}`);

/** Abre la pantalla de perfiles. Devuelve una promesa que se cumple al cerrarla (si se cambia de perfil, la página se recarga antes). */
export function abrirPerfilesPilota() {
  css();
  const eu = isEU(), T = (es, e) => (eu ? e : es);
  const r = lgPanel(`${ptCabecera({ a: 'cerrar', atras: T('Volver', 'Itzuli'), kicker: 'Herri Pilota', titulo: T('¿Quién juega?', 'Nork jokatuko du?') })}
    <div class="pt-medio pfh-medio"><ul class="pfh-lista"></ul><div class="pfh-form"></div><p class="pfh-aviso" role="status" aria-live="polite"></p>
      <p class="pfh-nota">${T('Cada perfil guarda su pelotari, sus campeonatos, sus monedas y sus ajustes de juego. Solo en este aparato.', 'Profil bakoitzak bere pilotaria, txapelketak, txanponak eta joko-ezarpenak gordetzen ditu. Gailu honetan bakarrik.')}</p></div>`);
  r.firstElementChild.classList.add('pt-pant', 'aj-hp', 'pfh'); r.style.zIndex = '30120';
  const $ = (s) => r.querySelector(s), lista = $('.pfh-lista'), form = $('.pfh-form'), aviso = $('.pfh-aviso');
  let borrando = 0, nombrando = false, creando = false;
  const di = (t) => { aviso.textContent = t || ''; };
  const recarga = () => { try { location.reload(); } catch (e) { /* sin página que recargar */ } };
  const pinta = () => {
    const L = perfiles();
    lista.innerHTML = L.map(p => { const nv = nivelDe(p.xp).n, n = esc(nombrePerfil(p, eu));
      const meta = `${T('Nivel', 'Maila')} ${nv} · ${p.partidos} ${p.partidos === 1 ? T('partido', 'partida') : T('partidos', 'partida')}`;
      if (p.id === borrando) return `<li class="pfh-p" data-id="${p.id}"><div class="pfh-q"><b>${n}</b><small>${meta}</small></div>
          <p class="pfh-preg">${T(`¿Borrar a ${n}? Se pierde toda su partida y no se puede deshacer.`, `${n} ezabatu? Bere partida osoa galduko da eta ezin da desegin.`)}</p>
          <div class="pfh-ac"><button type="button" class="pfh-bt no" data-pf="borra-si">${T('Sí, borrar', 'Bai, ezabatu')}</button><button type="button" class="pfh-bt" data-pf="borra-no">${T('No', 'Ez')}</button></div></li>`;
      if (p.activo && nombrando) return `<li class="pfh-p" data-id="${p.id}"><div class="pfh-form" style="width:100%"><input class="pfh-in" id="pfhNom" type="text" maxlength="14" autocomplete="off" autocapitalize="words" value="${n}" aria-label="${T('Nombre', 'Izena')}">
          <button type="button" class="pfh-bt go" data-pf="nombre-si">${T('Guardar', 'Gorde')}</button><button type="button" class="pfh-bt" data-pf="nombre-no">${T('Cancelar', 'Utzi')}</button></div></li>`;
      return `<li class="pfh-p" data-id="${p.id}"><div class="pfh-q"><b>${n}</b><small>${meta}</small></div><div class="pfh-ac">${p.activo
        ? `<span class="pfh-aqui">${ICO.si}${T('Jugando', 'Jokatzen')}</span><button type="button" class="pfh-bt" data-pf="pelotari">${T('Tu pelotari', 'Zure pilotaria')}</button><button type="button" class="pfh-bt" data-pf="nombre">${T('Cambiar nombre', 'Izena aldatu')}</button>`
        : `<button type="button" class="pfh-bt go" data-pf="juega">${T('Jugar', 'Jokatu')}</button><button type="button" class="pfh-bt" data-pf="borra">${T('Borrar', 'Ezabatu')}</button>`}</div></li>`; }).join('');
    form.innerHTML = creando ? `<input class="pfh-in" id="pfhNuevo" type="text" maxlength="14" autocomplete="off" autocapitalize="words" placeholder="${T('Nombre del nuevo perfil', 'Profil berriaren izena')}" aria-label="${T('Nombre del nuevo perfil', 'Profil berriaren izena')}">
        <button type="button" class="pfh-bt go" data-pf="crea-si">${T('Crear y jugar', 'Sortu eta jokatu')}</button><button type="button" class="pfh-bt" data-pf="crea-no">${T('Cancelar', 'Utzi')}</button>`
      : L.length < MAX_PERFILES ? `<button type="button" class="pfh-bt" data-pf="crea">${ICO.mas}${T('Nuevo perfil', 'Profil berria')}</button>` : '';
    (creando ? $('#pfhNuevo') : nombrando ? $('#pfhNom') : null)?.focus({ preventScroll: true });
  };
  pinta();
  return new Promise((res) => {
    const cierra = () => { removeEventListener('keydown', tecla, true); lgFuera(r); res(); };
    const crea = () => { const n = limpiaNombre($('#pfhNuevo')?.value).slice(0, 14); if (!n) { di(T('Escribe un nombre para el perfil.', 'Idatzi profilaren izena.')); $('#pfhNuevo')?.focus(); return; }
      if (creaPerfil(n)) recarga(); else di(T('No se ha podido crear el perfil.', 'Ezin izan da profila sortu.')); };
    const nombra = () => { const n = limpiaNombre($('#pfhNom')?.value).slice(0, 14); if (!n) { di(T('Escribe un nombre.', 'Idatzi izen bat.')); $('#pfhNom')?.focus(); return; }
      profile().name = n; saveProfile(); nombrando = false; di(''); pinta(); document.dispatchEvent(new CustomEvent('hp-perfil')); };
    const tecla = (e) => {
      if ([...document.querySelectorAll('.lg-root:not(.out)')].at(-1) !== r) return;
      if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); if (borrando || nombrando || creando) { borrando = 0; nombrando = creando = false; di(''); pinta(); } else cierra(); }
      else if (e.key === 'Enter' && e.target?.id === 'pfhNuevo') { e.preventDefault(); crea(); }
      else if (e.key === 'Enter' && e.target?.id === 'pfhNom') { e.preventDefault(); nombra(); }
    };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => {
      if (e.target.closest('[data-a="cerrar"]')) { cierra(); return; }
      const b = e.target.closest('[data-pf]'); if (!b) return;
      const id = +(b.closest('[data-id]')?.dataset.id || 0), a = b.dataset.pf; di('');
      if (a === 'juega') { if (cambiaPerfil(id)) recarga(); }
      else if (a === 'borra') { borrando = id; nombrando = creando = false; pinta(); }
      else if (a === 'borra-no') { borrando = 0; pinta(); }
      else if (a === 'borra-si') { const ok = borraPerfil(id); borrando = 0; if (!ok) di(T('No se ha podido borrar.', 'Ezin izan da ezabatu.')); pinta(); document.dispatchEvent(new CustomEvent('hp-perfil')); }
      else if (a === 'pelotari') import('./pilotaPelotari.js').then(m => m.abrirTuPelotari()).then(pinta);   // (la cara, las muñequeras y las zapatillas del que juega: web/pilotaPelotari.js)
      else if (a === 'nombre') { nombrando = true; borrando = 0; creando = false; pinta(); }
      else if (a === 'nombre-no') { nombrando = false; pinta(); }
      else if (a === 'nombre-si') nombra();
      else if (a === 'crea') { creando = true; borrando = 0; nombrando = false; pinta(); }
      else if (a === 'crea-no') { creando = false; pinta(); }
      else if (a === 'crea-si') crea();
    });
  });
}
