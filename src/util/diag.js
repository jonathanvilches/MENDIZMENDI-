// Lo que hace falta saber para arreglar un fallo en un móvil que no se puede probar aquí: qué versión tiene abierta, qué
// pantalla le da el navegador frente a la del aparato, si es la app instalada, si tiene «Reducir movimiento», el modo
// sencillo, la tarjeta gráfica y lo último que apuntó el mapa 3D al mirar si se veía (src/hub/mapa3d.js). Sale en
// Ajustes › Diagnóstico, para hacerle una captura y mandarla
import { clave } from './clave.js';
const K = clave('diag-mapa');
/** Apunta lo que ha visto el mapa 3D (lo último, nada más). */
export function apunta(d) { try { localStorage.setItem(K, JSON.stringify(d).slice(0, 6000)); } catch (e) { /* sin almacenamiento */ } }
const lee = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
/** Apunta una pérdida de la imagen (WebGL): cuántas van y dónde fue la última. */
export function apuntaPerdida(donde) { try { const n = +(lee(clave('perdidas')) || '0|').split('|')[0] + 1; localStorage.setItem(clave('perdidas'), `${n}|${new Date().toLocaleString()} · ${donde}`); if (/pelota/.test(donde)) marcaPelotaLigera(); } catch (e) { /* sin almacenamiento */ } }
// si en este aparato ya se ha perdido la imagen en un partido de pelota (o al prepararlo), los partidos van desde
// entonces aún más ligeros (src/game/fronton.js). Vale también lo apuntado antes de existir esta marca
// (16 dic 2026: marca nueva, sin contar las pérdidas apuntadas antes. Era para siempre y desde una pérdida de hace semanas
// —con el pueblo entero en la memoria y partidos mucho más pesados— el móvil seguía dibujando el partido a 1,2 y el
// público salía como manchas; el autor: «Calidad absoluta. Se ven fatal». Si vuelve a perderse la imagen en un partido, se
// apunta otra vez)
// (21 dic 2026: otra marca nueva, que además caduca a los 3 días. Con la de antes, un corte del 17 dic dejaba el iPhone del autor con el
// público reducido para siempre —menos gente moviéndose y más retratos planos—, y él: «me parece poco público. Se me queda un poco soso».
// Desde entonces el partido gasta bastante menos memoria —publicaciones 188 y 189—. Si vuelve a cortarse un partido, se marca otra vez)
// (2 ene 2027; el autor, con el aviso de Safari «ha generado problemas repetidamente»: «Hay que hacer todo lo posible para que el juego no se
// pare tantas veces». El aligerado ya no quita público —la grada sigue llena, fronton.js—, así que puede durar más donde hace falta: la marca
// lleva la cuenta de los cortes, «cuándo|veces». Un corte suelto, 3 días, como antes. Si el partido se vuelve a cortar antes de dos semanas
// —ese dispositivo no puede con el partido normal, y volver a él cada tres días era volver a cortarse—, 30 días. Dos apuntes seguidos, en
// menos de diez minutos, son el mismo corte —la imagen perdida y, al volver a abrir, el cierre— y cuentan una vez)
const KP = clave('pelota-ligera3'), DIA = 864e5;
const marca = () => { const [t, n] = String(lee(KP) || '').split('|'); return { t: +t || 0, n: Math.max(1, +n || 1) }; };
export const pelotaLigera = () => { const m = marca(); return m.t > 0 && Date.now() - m.t < (m.n >= 2 ? 30 : 3) * DIA; };
// (y si el juego se cortó de golpe en un partido —el iPhone, cuando se queda sin memoria, cierra la página sin avisar y la vuelve a abrir;
// 17 dic 2026, el autor: «he empezado a jugar un partido y se me ha reiniciado el juego»—: util/informe.js, apuntaCorte, lo marca aquí y
// el partido siguiente va también aligerado)
export function marcaPelotaLigera() { try { const m = marca(), hace = Date.now() - m.t, n = !(m.t > 0) || hace > 14 * DIA ? 1 : hace > 6e5 ? m.n + 1 : m.n; localStorage.setItem(KP, `${Date.now()}|${n}`); } catch (e) { /* sin almacenamiento */ } }
const version = () => (document.querySelector('script[type="module"][src*="assets/index-"]')?.getAttribute('src') || '').match(/index-([\w-]+)\.js/)?.[1] || 'desarrollo';
const instalada = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
// (lo último que apuntó el informe de la partida anterior, util/informe.js: dónde estaba y si se cerró bien o de golpe)
function anterior() {
  let r = null; try { r = JSON.parse(lee(clave('rastro')) || 'null'); } catch (e) { /* roto */ }
  if (!r?.lugar) return 'sin datos';
  const d = [r.lugar, `${r.t ?? '?'} s`, r.bien ? 'se cerró bien' : 'se cortó de golpe', r.perdida ? 'con la imagen perdida' : '',
    r.fps ? `${r.fps} fps` : '', r.triangulos ? `${Math.round(r.triangulos / 1000)} mil triángulos` : '', r.resolucion ? `×${r.resolucion}` : '',
    r.texturas ? `${r.texturas} texturas · ${r.geometrias} geometrías` : '', r.cuando ? new Date(r.cuando).toLocaleString() : ''];
  return d.filter(Boolean).join(' · ');
}
// los cortes de golpe de las últimas partidas (util/informe.js, apuntaCorte), el más reciente primero
function cortes() {
  let L = []; try { L = JSON.parse(lee(clave('cortes')) || '[]'); } catch (e) { /* roto */ }
  if (!L.length) return 'ninguno';
  return `${L.length} · ` + L.slice().reverse().map(r => [r.cuando ? new Date(r.cuando).toLocaleString() : '', r.lugar, `${r.t ?? '?'} s`, r.perdida ? 'imagen perdida' : '',
    r.memoria ? `${r.memoria} MB` : '', r.triangulos ? `${Math.round(r.triangulos / 1000)} mil triángulos` : '', r.texturas ? `${r.texturas} texturas` : ''].filter(Boolean).join(', ')).join(' | ');
}
let bateria = '';
try { navigator.getBattery?.().then(b => { const pon = () => { bateria = `${b.charging ? 'enchufado' : 'sin enchufar'} · ${Math.round(b.level * 100)} %`; }; pon(); b.addEventListener('chargingchange', pon); }).catch(() => { }); } catch (e) { /* sin batería */ }
// (la calidad con la que va el juego y la elegida en Ajustes, que en el iPhone no pasa de la baja: main.js)
const calidad = () => { let el = ''; try { el = JSON.parse(lee(clave('perfil-v1')) || '{}').settings?.quality || ''; } catch (e) { /* roto */ }
  const N = { low: 'baja', mid: 'media', high: 'alta' }; return `${N[window.__rt?.quality] || 'aún sin empezar'} · en Ajustes, ${N[el] || 'automática'}`; };
/** Las filas del diagnóstico: [rótulo, valor] */
export function datos() {
  const f = [['Versión', `${version()} · ${typeof __VERSION__ !== 'undefined' ? __VERSION__ : 'desarrollo'} · ${location.hostname || 'archivo'}`],
    ['Ventana', `${innerWidth} × ${innerHeight} · página ${Math.round(document.documentElement.getBoundingClientRect().height)} · pantalla ${screen.width} × ${screen.height} · ×${devicePixelRatio}`],
    ['App instalada', instalada() ? 'sí' : 'no'],
    ['Reducir movimiento', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'sí' : 'no'],
    ['Modo sencillo', lee(clave('sencillo')) || 'no'], ['Calidad', calidad()], ['Arranques sin acabar', lee(clave('arranque')) || '0'],
    ['Imagen perdida', (lee(clave('perdidas')) || '0').replace('|', ' veces · la última, ') + (pelotaLigera() ? ' · partidos de pelota aligerados' : '')], ['La vez anterior', anterior()], ['Cortes recientes', cortes()]];
  let m = null; try { m = JSON.parse(lee(K) || 'null'); } catch (e) { /* roto */ }
  if (m) {
    f.push(['Mapa 3D', `${m.ve ? 'se ve' : 'no se ve'} · ${m.cuando || ''} · ${m.gpu || ''} · lienzo ${m.lienzo || ''}${m.intento ? ' · intento ' + m.intento : ''}${m.ligero ? ' · ligero' : ''}`]);
    for (const p of m.malos || []) f.push(['Sombreador', `${p.nombre}: ${p.log}`]);
  } else f.push(['Mapa 3D', 'aún sin mirar']);
  // (en el portátil, sin el cargador, Windows frena la gráfica y el procesador: el juego puede ir a la mitad)
  if (bateria) f.push(['Batería', bateria]);
  f.push(['Sonido', sonido()]);
  f.push(['Navegador', navigator.userAgent]);
  return f;
}
// (cómo está el sonido: si en el iPhone no se oye nada, con esta fila se sabe si el contexto está parado, si la música
// está esperando un toque o si el comentarista se ha quedado colgado)
function sonido() {
  try {
    const S = window.__sound, c = S?.pistas?.cur, V = window.__game?.pelotaMatch?.voz;
    return [`contexto ${S?.ctx?.state || 'sin crear'}`, `sesión ${navigator.audioSession?.type || 'no hay'}`,
      `música ${S?.musicOn === false ? 'quitada' : c ? `${c.n} ${c.estado}${c.a.paused ? ', parada' : ''}` : 'ninguna'}`,
      `volumen ${S?.musicBus ? S.musicBus.gain.value.toFixed(2) : '–'}`, V ? `voz ${V.habla_ ? 'hablando' : 'callada'}` : ''].filter(Boolean).join(' · ');
  } catch (e) { return 'no se sabe'; }
}
