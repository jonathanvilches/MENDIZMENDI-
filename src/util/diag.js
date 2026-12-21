// Lo que hace falta saber para arreglar un fallo en un móvil que no se puede probar aquí: qué versión tiene abierta, qué
// pantalla le da el navegador frente a la del aparato, si es la app instalada, si tiene «Reducir movimiento», el modo
// sencillo, la tarjeta gráfica y lo último que apuntó el mapa 3D al mirar si se veía (src/hub/mapa3d.js). Sale en
// Ajustes › Diagnóstico, para hacerle una captura y mandarla
const K = 'herrizherri-diag-mapa';
/** Apunta lo que ha visto el mapa 3D (lo último, nada más). */
export function apunta(d) { try { localStorage.setItem(K, JSON.stringify(d).slice(0, 6000)); } catch (e) { /* sin almacenamiento */ } }
const lee = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
/** Apunta una pérdida de la imagen (WebGL): cuántas van y dónde fue la última. */
export function apuntaPerdida(donde) { try { const n = +(lee('herrizherri-perdidas') || '0|').split('|')[0] + 1; localStorage.setItem('herrizherri-perdidas', `${n}|${new Date().toLocaleString()} · ${donde}`); if (/pelota/.test(donde)) localStorage.setItem(KP, String(Date.now())); } catch (e) { /* sin almacenamiento */ } }
// si en este aparato ya se ha perdido la imagen en un partido de pelota (o al prepararlo), los partidos van desde
// entonces aún más ligeros (src/game/fronton.js). Vale también lo apuntado antes de existir esta marca
// (16 dic 2026: marca nueva, sin contar las pérdidas apuntadas antes. Era para siempre y desde una pérdida de hace semanas
// —con el pueblo entero en la memoria y partidos mucho más pesados— el móvil seguía dibujando el partido a 1,2 y el
// público salía como manchas; el autor: «Calidad absoluta. Se ven fatal». Si vuelve a perderse la imagen en un partido, se
// apunta otra vez)
// (21 dic 2026: otra marca nueva, que además caduca a los 3 días. Con la de antes, un corte del 17 dic dejaba el iPhone del autor con el
// público reducido para siempre —menos gente moviéndose y más retratos planos—, y él: «me parece poco público. Se me queda un poco soso».
// Desde entonces el partido gasta bastante menos memoria —publicaciones 188 y 189—. Si vuelve a cortarse un partido, se marca otra vez)
const KP = 'herrizherri-pelota-ligera3', DURA = 3 * 864e5;
export const pelotaLigera = () => { const t = +lee(KP); return t > 0 && Date.now() - t < DURA; };
// (y si el juego se cortó de golpe en un partido —el iPhone, cuando se queda sin memoria, cierra la página sin avisar y la vuelve a abrir;
// 17 dic 2026, el autor: «he empezado a jugar un partido y se me ha reiniciado el juego»—: util/informe.js, apuntaCorte, lo marca aquí y
// el partido siguiente va también aligerado)
export function marcaPelotaLigera() { try { localStorage.setItem(KP, String(Date.now())); } catch (e) { /* sin almacenamiento */ } }
const version = () => (document.querySelector('script[type="module"][src*="assets/index-"]')?.getAttribute('src') || '').match(/index-([\w-]+)\.js/)?.[1] || 'desarrollo';
const instalada = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
// (lo último que apuntó el informe de la partida anterior, util/informe.js: dónde estaba y si se cerró bien o de golpe)
function anterior() {
  let r = null; try { r = JSON.parse(lee('herrizherri-rastro') || 'null'); } catch (e) { /* roto */ }
  if (!r?.lugar) return 'sin datos';
  const d = [r.lugar, `${r.t ?? '?'} s`, r.bien ? 'se cerró bien' : 'se cortó de golpe', r.perdida ? 'con la imagen perdida' : '',
    r.fps ? `${r.fps} fps` : '', r.triangulos ? `${Math.round(r.triangulos / 1000)} mil triángulos` : '', r.resolucion ? `×${r.resolucion}` : '',
    r.texturas ? `${r.texturas} texturas · ${r.geometrias} geometrías` : '', r.cuando ? new Date(r.cuando).toLocaleString() : ''];
  return d.filter(Boolean).join(' · ');
}
// los cortes de golpe de las últimas partidas (util/informe.js, apuntaCorte), el más reciente primero
function cortes() {
  let L = []; try { L = JSON.parse(lee('herrizherri-cortes') || '[]'); } catch (e) { /* roto */ }
  if (!L.length) return 'ninguno';
  return `${L.length} · ` + L.slice().reverse().map(r => [r.cuando ? new Date(r.cuando).toLocaleString() : '', r.lugar, `${r.t ?? '?'} s`, r.perdida ? 'imagen perdida' : '',
    r.memoria ? `${r.memoria} MB` : '', r.triangulos ? `${Math.round(r.triangulos / 1000)} mil triángulos` : '', r.texturas ? `${r.texturas} texturas` : ''].filter(Boolean).join(', ')).join(' | ');
}
let bateria = '';
try { navigator.getBattery?.().then(b => { const pon = () => { bateria = `${b.charging ? 'enchufado' : 'sin enchufar'} · ${Math.round(b.level * 100)} %`; }; pon(); b.addEventListener('chargingchange', pon); }).catch(() => { }); } catch (e) { /* sin batería */ }
// (la calidad con la que va el juego y la elegida en Ajustes, que en el iPhone no pasa de la baja: main.js)
const calidad = () => { let el = ''; try { el = JSON.parse(lee('herrizherri-perfil-v1') || '{}').settings?.quality || ''; } catch (e) { /* roto */ }
  const N = { low: 'baja', mid: 'media', high: 'alta' }; return `${N[window.__rt?.quality] || 'aún sin empezar'} · en Ajustes, ${N[el] || 'automática'}`; };
/** Las filas del diagnóstico: [rótulo, valor] */
export function datos() {
  const f = [['Versión', `${version()} · ${typeof __VERSION__ !== 'undefined' ? __VERSION__ : 'desarrollo'} · ${location.hostname || 'archivo'}`],
    ['Ventana', `${innerWidth} × ${innerHeight} · página ${Math.round(document.documentElement.getBoundingClientRect().height)} · pantalla ${screen.width} × ${screen.height} · ×${devicePixelRatio}`],
    ['App instalada', instalada() ? 'sí' : 'no'],
    ['Reducir movimiento', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'sí' : 'no'],
    ['Modo sencillo', lee('herrizherri-sencillo') || 'no'], ['Calidad', calidad()], ['Arranques sin acabar', lee('herrizherri-arranque') || '0'],
    ['Imagen perdida', (lee('herrizherri-perdidas') || '0').replace('|', ' veces · la última, ') + (pelotaLigera() ? ' · partidos de pelota aligerados' : '')], ['La vez anterior', anterior()], ['Cortes recientes', cortes()]];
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
