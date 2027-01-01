// LA PANTALLA, DESPIERTA (1 ene 2027): si no se toca la pantalla —se juega con el móvil de mando o con un mando de consola—, el dispositivo la apaga al minuto, y si se está viendo
// en la tele, la tele se queda en negro. Mientras se juega así, no se apaga. Lo usan el juego (mando/control.js) y la página del mando (mando/movil.js).
// El navegador la suelta solo al irse a otra parte: al volver, se vuelve a pedir
let quiero = false, sello = null, pidiendo = false;
async function pide() {
  if (!quiero || sello || pidiendo || document.hidden) return; pidiendo = true;
  try { sello = await navigator.wakeLock?.request('screen') || null; sello?.addEventListener('release', () => { sello = null; }); } catch (e) { /* sin permiso o sin batería: se apaga como siempre */ }
  pidiendo = false; if (!quiero) suelta();
}
function suelta() { sello?.release().catch(() => { }); sello = null; }
export function pantallaDespierta(si) { if (quiero === si) return; quiero = si; if (si) pide(); else suelta(); }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', pide);
