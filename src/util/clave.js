// CADA JUEGO, SU PARTIDA (22 dic 2026; el autor: «Hay que desvincular un juego de otro» y «recuerda separa los dos juegos»). Herri Pilota y
// Herriz Herri se abren desde la misma dirección y el navegador les da el mismo almacén: compartían el nombre, las monedas, los campeonatos, los
// ajustes, el «modo sencillo» y hasta el móvil emparejado como mando (por eso el móvil abría la pantalla del otro juego). Desde hoy cada uno guarda
// con su marca delante —«herripilota-» y «herrizherri-»— y ninguno lee ni toca lo del otro. La primera vez que se abre Herri Pilota, lo que ya había
// se copia a lo suyo, para que nadie pierda nada: lo hace index.html, antes de que arranque el juego («partida-propia»).
// TODO LO QUE SE GUARDE EN localStorage O sessionStorage SE PIDE CON clave('…'): nunca con el nombre escrito a mano.
const W = typeof window !== 'undefined' ? window : {};
// QUÉ JUEGO ES, EN UN SOLO SITIO (30 dic 2026, limpieza a fondo): cada archivo lo averiguaba por su cuenta, de nueve maneras. Este no depende de ningún otro, así que se
// puede pedir desde cualquiera. (Con ?app=pilota, en el desarrollo.)
/** ¿Es Herri Pilota? (si no, Herriz Herri) */
export const PILOTA = !!W.__PILOTA__ || /[?&]app=pilota\b/.test(W.location?.search || '');
export const MARCA = PILOTA ? 'herripilota-' : 'herrizherri-';
// VARIOS PERFILES EN EL MISMO APARATO (27 dic 2026; el autor: «me gustaría lo primero que se puedan crear varios perfiles»). Cada perfil guarda lo suyo —su nombre, su
// pelotari, sus campeonatos, sus monedas, sus ajustes de juego— con su número delante: «herripilota-p2-perfil-v1». El primero guarda como siempre, sin número: quien
// ya jugaba no pierde nada ni hay que mudar nada. Lo que es del aparato y no de quien juega —la gráfica, el idioma, el alto contraste, el móvil emparejado, el
// diagnóstico— no lleva número: DEL_APARATO. La lista de perfiles y cuál juega van en «perfiles». Cambiar de perfil es apuntar el otro y recargar: cada parte del
// juego pide sus claves al cargar. index.html calcula el mismo prefijo —window.__PF__— para lo que lee antes de que arranque el juego.
// (Herri Pilota, abierta desde dentro de Herriz Herri: web/desdeHerriz.js)
export const DESDE_HERRIZ = !!W.__PILOTA__ && !!W.__DESDE_HERRIZ__ || /[?&]desde=herriz\b/.test(W.location?.search || '') && PILOTA;
/** Una clave de Herriz Herri, desde dentro de Herri Pilota: solo para el móvil emparejado como mando, que es el mismo al pasar de un juego al otro. */
export const claveHerriz = (k) => 'herrizherri-' + k;
/** Lo guardado por quien juega en Herri Pilota, visto desde Herriz Herri (solo leer: Torneos y Progreso, que enseñan cómo vas). */
export function leePilota(k) {
  const M = 'herripilota-', lee = (x) => { try { return JSON.parse(W.localStorage?.getItem(x) || 'null'); } catch (e) { return null; } };
  const L = lee(M + 'perfiles'), id = L?.lista?.some?.(p => p.id === L.activo) ? L.activo : L?.lista?.[0]?.id || 1; return lee(M + pre(id) + k);
}
const DEL_APARATO = /^(propia|migrado|perfiles|gpu|diag-mapa|rastro|arranque|perdidas|web|version|volver|cubre|mando.*|sencillo.*|vista-corta|aviso-grafica|pelota-ligera\d*|informe|cortes|recargas|recarga-modulo|post|app|lang|accesible)$/;
const LISTA = MARCA + 'perfiles', pre = (id) => id > 1 ? 'p' + id + '-' : '';
const leeLista = () => { try { const L = JSON.parse(W.localStorage?.getItem(LISTA) || 'null'); if (L && Array.isArray(L.lista) && L.lista.length && L.lista.every(p => p.id >= 1)) return L; } catch (e) { /* sin almacén o roto: un solo perfil */ } return { v: 1, activo: 1, lista: [{ id: 1 }] }; };
const L0 = leeLista();
/** El número del perfil que juega (1, el de siempre). */
export const PERFIL = L0.lista.some(p => p.id === L0.activo) ? L0.activo : L0.lista[0].id;
const PRE = pre(PERFIL);
export const clave = (k) => MARCA + (PRE && !DEL_APARATO.test(k) ? PRE : '') + k;
/** De qué perfil es una clave guardada (0: del aparato o de otro juego). */
const deQuien = (k) => { if (!k.startsWith(MARCA)) return 0; const r = k.slice(MARCA.length), m = /^p(\d+)-/.exec(r); return m ? +m[1] : DEL_APARATO.test(r) ? 0 : 1; };
/** El nombre —sin marca ni número de perfil— de una clave guardada, si es del perfil que juega o del aparato; si no, null. Para llevar la partida a otro aparato:
 *  viaja la de quien juega, no las de todos (util/traspaso.js). */
export const nombreDe = (k) => { if (!k.startsWith(MARCA)) return null; const r = k.slice(MARCA.length), m = /^p(\d+)-(.*)$/.exec(r); if (m) return +m[1] === PERFIL ? m[2] : null; return PERFIL === 1 || DEL_APARATO.test(r) ? r : null; };
export const MAX_PERFILES = 6;
/** Los perfiles de este aparato: [{ id, nombre, nivel, partidos, activo }], en el orden en que se crearon. */
export function perfiles() {
  return leeLista().lista.map(p => { let P = {}; try { P = JSON.parse(localStorage.getItem(MARCA + pre(p.id) + 'perfil-v1') || '{}') || {}; } catch (e) { /* vacío */ }
    return { id: p.id, nombre: String(P.name || '').replace(/[<>&"'`\\]/g, '').trim().slice(0, 20), xp: +(P.pelotari?.xp) || 0, partidos: +(P.pelotari?.partidos) || 0, activo: p.id === PERFIL,
      aspecto: String(P.settings?.pelotari10 || '').replace(/[^a-z0-9]/g, ''), munecas: String(P.settings?.munecas || '').replace(/[^a-z]/g, ''), zapas: String(P.settings?.zapas || '').replace(/[^a-z]/g, ''), suelas: String(P.settings?.suelas || '').replace(/[^a-z]/g, ''), avatar: String(P.avatar || '').replace(/[^a-z0-9]/gi, '') }; });   // (y su pelotari: la sala del uno contra uno, game/salaDos.js)
}
/** Crea un perfil con ese nombre y lo deja como el que juega (falta recargar). Devuelve su número, o 0 si no se ha podido (ya hay MAX_PERFILES, sin almacén). */
export function creaPerfil(nombre) {
  try { const L = leeLista(); if (L.lista.length >= MAX_PERFILES) return 0; const id = Math.max(...L.lista.map(p => p.id)) + 1;
    localStorage.setItem(MARCA + pre(id) + 'perfil-v1', JSON.stringify({ v: 1, name: String(nombre || '') })); L.lista.push({ id, creado: Date.now() }); L.activo = id; localStorage.setItem(LISTA, JSON.stringify(L)); return id;
  } catch (e) { return 0; }
}
/** Deja ese perfil como el que juega (falta recargar). */
export function cambiaPerfil(id) { try { const L = leeLista(); if (!L.lista.some(p => p.id === id)) return false; L.activo = id; localStorage.setItem(LISTA, JSON.stringify(L)); return true; } catch (e) { return false; } }
/** Borra un perfil con todo lo suyo. El último que queda no se borra. Si era el que jugaba, pasa a jugar el primero de la lista (falta recargar). */
export function borraPerfil(id) {
  try { const L = leeLista(); if (L.lista.length < 2 || !L.lista.some(p => p.id === id)) return false;
    const fuera = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && deQuien(k) === id) fuera.push(k); }
    for (const k of fuera) localStorage.removeItem(k);
    L.lista = L.lista.filter(p => p.id !== id); if (L.activo === id) L.activo = L.lista[0].id; localStorage.setItem(LISTA, JSON.stringify(L)); return true;
  } catch (e) { return false; }
}
/** El nombre de este juego, para lo que se ve: el trinquete de la casa, lo que se comparte… */
export const JUEGO = PILOTA ? 'Herri Pilota' : 'Herriz Herri';
