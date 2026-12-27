// Llevar la partida de un sitio a otro: todo lo que el juego guarda en el navegador (el perfil, los torneos, la liga, el
// valle de Salazar…) en un código de texto que se copia aquí y se pega allí. Sirve para pasar de la app antigua de Vercel
// a la de GitHub Pages (public/mudanza.html la manda sola, en #traspaso=, y la recoge index.html antes de arrancar) o de un
// aparato a otro (Perfil › Llevar tu partida). Cada app de la pantalla de inicio del iPhone guarda lo suyo aparte: por eso
// también se puede pegar a mano. Lo propio de cada aparato (su gráfica, el diagnóstico, el mando, el modo sencillo, la
// vista corta y la calidad gráfica elegida) no viaja: la Alta puesta en un ordenador, llevada al iPhone, le hacía perder
// la imagen en los partidos de pelota.
// (el mismo formato que mudanza.html e index.html: «HZ0:» y el JSON en base64 para direcciones, sin comprimir)
import { clave, nombreDe } from './clave.js';
// (el código lleva las claves con la marca de siempre, «herrizherri-», sea del juego que sea; al guardarlas, cada juego les pone la suya: clave.js)
// (Y DE QUIEN JUEGA —27 dic 2026, varios perfiles—: viaja la partida del perfil que está jugando, con sus nombres de siempre, y al traerla se cambia la de quien
// juega; las de los demás perfiles ni viajan ni se tocan. clave.js, nombreDe)
const CODIGO = 'herrizherri-', PERFIL = CODIGO + 'perfil-v1', enCodigo = (k) => { const n = nombreDe(k); return n == null ? null : CODIGO + n; }, aqui = (k) => clave(k.slice(CODIGO.length));
const FUERA = /^herrizherri-(propia|migrado|perfiles|gpu|diag-mapa|rastro|arranque|perdidas|web|version|volver|cubre|mando.*|sencillo|vista-corta|aviso-grafica|pelota-ligera\d*|informe|cortes)$/;
// (un código puede venir de cualquiera: lo que trae se guarda sin < ni >, para que ningún texto suyo —el nombre, el de un
// equipo…— pueda colarse como código al enseñarlo, y con un tamaño máximo)
const MAX = 3e6;
const sinMarcas = (x) => typeof x === 'string' ? x.replace(/[<>]/g, '') : Array.isArray(x) ? x.map(sinMarcas)
  : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [sinMarcas(k), sinMarcas(v)])) : x;
const limpio = (v) => { try { return JSON.stringify(sinMarcas(JSON.parse(v))); } catch (e) { return sinMarcas(v); } };
// (dentro del perfil, los ajustes de la gráfica de cada aparato)
const DEL_APARATO = ['quality', 'qualityAuto', 'slowPc'];
const sinAparato = (perfil, de = null) => { try { const p = JSON.parse(perfil), s = p.settings ||= {}, o = de ? JSON.parse(de).settings || {} : {};
  for (const k of DEL_APARATO) { if (k in o) s[k] = o[k]; else delete s[k]; } return JSON.stringify(p); } catch (e) { return perfil; } };

const b64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const deB64 = (t) => { const b = atob(t.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };

/** El código de la partida de aquí (o '' si no hay nada guardado). */
export function codigoPartida() {
  const d = {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), c = k && enCodigo(k); if (c && !FUERA.test(c)) d[c] = localStorage.getItem(k); } } catch (e) { return ''; }
  if (d[PERFIL]) d[PERFIL] = sinAparato(d[PERFIL]);
  return d[PERFIL] ? 'HZ0:' + b64(new TextEncoder().encode(JSON.stringify(d))) : '';
}

/** Lo que trae un código: { claves, nombre } o null si no es un código del juego. */
export function leePartida(codigo) {
  const m = /HZ0:([A-Za-z0-9_-]+)/.exec(String(codigo || '').replace(/\s+/g, ''));
  if (!m || m[1].length > MAX) return null;
  try {
    const d = JSON.parse(new TextDecoder().decode(deB64(m[1])));
    if (!d || typeof d !== 'object' || typeof d[PERFIL] !== 'string') return null;
    const claves = Object.entries(d).filter(([k, v]) => /^herrizherri-[a-z0-9-]+$/.test(k) && !FUERA.test(k) && typeof v === 'string').map(([k, v]) => [k, limpio(v)]);
    let nombre = ''; try { nombre = String(JSON.parse(d[PERFIL]).name || '').replace(/[<>]/g, ''); } catch (e) { }
    return { claves, nombre };
  } catch (e) { return null; }
}

/** Cambia la partida de aquí por la del código (lo de antes se quita) y devuelve si se ha podido. Los ajustes de la
 *  gráfica de este aparato se quedan los suyos. */
export function traePartida(codigo) {
  const p = leePartida(codigo); if (!p) return false;
  try {
    const mio = localStorage.getItem(aqui(PERFIL));
    p.claves = p.claves.map(([k, v]) => [k, k === PERFIL ? sinAparato(v, mio) : v]);
    const viejas = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), c = k && enCodigo(k); if (c && !FUERA.test(c)) viejas.push(k); }
    for (const k of viejas) localStorage.removeItem(k);
    for (const [k, v] of p.claves) localStorage.setItem(aqui(k), v);
    return true;
  } catch (e) { return false; }
}
