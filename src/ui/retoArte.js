// LOS DIBUJOS DE LOS RETOS DEL FRONTÓN (peloteo, diana, dejadas): los usan sus cartas en «Retos» (game/torneo.js) y la ventana de antes de jugarlos (pelota/match.js).
// Con volumen y luz, como el resto del juego (el autor, 30 dic 2026: «No quiero tampoco colores muy planos, que haya buenos degradados»): el frontis con su
// foco arriba, el suelo que se pierde, la chapa encendida, la pelota redonda con su sombra y lo que hay que hacer, brillando. Los degradados llevan nombre
// (ra-…) y son los mismos en los tres: repetidos en la página, da igual cuál se coja.
const TINTAS = `<defs><linearGradient id="ra-pared" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a45ff"/><stop offset=".55" stop-color="#43199c"/><stop offset="1" stop-color="#240a5c"/></linearGradient>`
  + `<radialGradient id="ra-foco" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#d9c2ff" stop-opacity=".75"/><stop offset="1" stop-color="#b48cff" stop-opacity="0"/></radialGradient>`
  + `<linearGradient id="ra-suelo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c22a8"/><stop offset="1" stop-color="#1a0748" stop-opacity="0"/></linearGradient>`
  + `<linearGradient id="ra-chapa" x1="0" x2="1"><stop offset="0" stop-color="#ff4fb8"/><stop offset=".5" stop-color="#ff9ad8"/><stop offset="1" stop-color="#c23bff"/></linearGradient>`
  + `<linearGradient id="ra-oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#ffc94d"/><stop offset="1" stop-color="#ff8f3a"/></linearGradient>`
  + `<radialGradient id="ra-halo"><stop offset="0" stop-color="#ffd166" stop-opacity=".55"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>`
  + `<radialGradient id="ra-bola" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fffefa"/><stop offset=".55" stop-color="#ece8dd"/><stop offset="1" stop-color="#a9a597"/></radialGradient></defs>`;
const SVG = (d) => `<svg viewBox="0 0 120 112" aria-hidden="true">${TINTAS}${d}</svg>`;
// (la cancha: el frontis de frente, con su chapa, y el suelo que viene hacia quien mira)
const CANCHA = '<path d="M18 80H102L118 112H2Z" fill="url(#ra-suelo)"/><rect x="18" y="6" width="84" height="76" rx="3" fill="url(#ra-pared)"/><rect x="18" y="6" width="84" height="76" rx="3" fill="url(#ra-foco)"/><rect x="18" y="73" width="84" height="5" fill="url(#ra-chapa)"/>';
const BOLA = (x, y, r = 7.5) => `<ellipse cx="${x + 2}" cy="${y + 3}" rx="${r}" ry="${r * 0.9}" fill="#0a0220" fill-opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#ra-bola)"/><path d="M${x - r * 0.72} ${y - r * 0.45}q${r * 0.72} ${r * 0.6} ${r * 1.44} 0M${x - r * 0.72} ${y + r * 0.45}q${r * 0.72} ${-r * 0.6} ${r * 1.44} 0" stroke="#8a6a44" stroke-width="1.1" fill="none"/>`;
const VUELO = (d, tinta = '#fff', o = 0.8) => `<path d="${d}" fill="none" stroke="${tinta}" stroke-opacity="${o}" stroke-width="2.6" stroke-dasharray="1 6" stroke-linecap="round"/>`;
export const RETO_ART = {
  peloteo: SVG(`${CANCHA}<circle cx="60" cy="40" r="30" fill="url(#ra-halo)"/>${VUELO('M26 106 Q40 52 56 42')}${VUELO('M64 42 Q82 54 96 106', '#ffd166', 1)}<path d="M96 106l-7.5 -5.5M96 106l3 -9" stroke="#ffd166" stroke-width="2.6" stroke-linecap="round"/>${BOLA(60, 40, 9)}`),
  diana: SVG(`${CANCHA}<circle cx="64" cy="38" r="36" fill="url(#ra-halo)"/><circle cx="64" cy="38" r="22" fill="#1c0650" fill-opacity=".45" stroke="url(#ra-oro)" stroke-width="5"/><circle cx="64" cy="38" r="12" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.4"/><circle cx="64" cy="38" r="5" fill="url(#ra-chapa)"/>${VUELO('M22 110 Q34 74 48 54')}${BOLA(52, 49)}`),
  dejada: SVG(`${CANCHA}<rect x="10" y="96" width="100" height="3.4" rx="1.7" fill="url(#ra-oro)"/><ellipse cx="66" cy="88" rx="24" ry="8" fill="url(#ra-halo)"/>${VUELO('M52 62 Q58 78 64 88 Q70 78 76 86')}${BOLA(52, 62)}`),
};
