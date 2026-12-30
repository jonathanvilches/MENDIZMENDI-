// EL MARCADOR DE LA PARED, el del frontis y el de la pared derecha del Labrit: dos filas, los azules y los colorados, con sus tantos. Cada frontón, con el suyo (sala.marcador):
// de leds, de pantalla, el de casa y fuera del Baztan, el de tablilla o, sin más, el del juego. Los nombres van solos, sin el pueblo entre paréntesis, y siempre enteros (29 dic
// 2026; el autor: «En los marcadores electrónicos de los pueblos no hace falta que pongas entre paréntesis el pueblo de donde viene la persona porque si no se corta y queda
// mal»): se cortaban por la letra que tocara, «UNAI (LEKUN». Ahora bajan de letra o pasan a dos líneas, como en el marcador de la pantalla (nombresMarcador.js)
import { verdeDe } from '../ui/temaVerde.js';
import { encajaNombres } from './nombresMarcador.js';
const COND = '"MZ Cond", "Arial Narrow", Arial, sans-serif', GRANDE = '"MZ Display", "Lilita One", Nunito, Arial, sans-serif', ROTULO = '"Lilita One", Nunito, Arial, sans-serif', TIZA = 'Georgia, "Times New Roman", serif';

/** Los dos nombres, a la misma letra. fuente: (px) => la del lienzo; letra: la más grande; max y alto: el sitio de cada uno. Devuelve pinta(i, x, y): el de la fila i, desde x (o centrado) y a media altura y */
function nombres(d, lados, { fuente, letra, max, alto }) {
  d.font = fuente(100);
  const { letra: px, lados: L } = encajaNombres(lados.map(l => l.nombre), [max, max], { letra, alto, minima: letra * 0.6, ancho: (t) => d.measureText(t.toLocaleUpperCase()).width / 100 });
  return (i, x, y) => { d.font = fuente(px); L[i].forEach((t, k) => d.fillText(t.toLocaleUpperCase(), x, y + (k - (L[i].length - 1) / 2) * px * 1.04)); };
}
/** Una cifra de siete segmentos, con los apagados que se adivinan, como las de verdad */
function siete(d, x, y, w, h, cifra, color) {
  const S = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }[cifra] || '', t = w * 0.17, m = t * 0.5;
  const P = { a: [x + m, y, w - 2 * m, t], b: [x + w - t, y + m, t, h / 2 - m], c: [x + w - t, y + h / 2, t, h / 2 - m], d: [x + m, y + h - t, w - 2 * m, t], e: [x, y + h / 2, t, h / 2 - m], f: [x, y + m, t, h / 2 - m], g: [x + m, y + h / 2 - t / 2, w - 2 * m, t] };
  for (const [k, r] of Object.entries(P)) { const on = S.includes(k); d.shadowBlur = on ? 14 : 0; d.shadowColor = color; d.globalAlpha = on ? 1 : 0.09; d.fillStyle = color; d.fillRect(...r); }
  d.globalAlpha = 1; d.shadowBlur = 0;
}

const ESTILOS = {
  // (el de leds, el negro de cifras rojas del Ogueta: el nombre, en matriz de puntos)
  led(d, W, H, L, { led = '#ff3a1a' }) {
    d.fillStyle = '#060606'; d.fillRect(0, 0, W, H); d.strokeStyle = '#2a2a2a'; d.lineWidth = 10; d.strokeRect(5, 5, W - 10, H - 10);
    const pon = nombres(d, L, { fuente: (px) => `700 ${px}px "Courier New", monospace`, letra: 44, max: 258, alto: 96 });
    L.forEach((l, i) => { const y = i ? H / 2 + 6 : 10; d.fillStyle = i ? '#d03a2f' : '#2f6fd0'; d.fillRect(20, y + 30, 14, 64);
      d.fillStyle = '#e8e4da'; d.textBaseline = 'middle'; d.textAlign = 'left'; pon(i, 50, y + 62);
      d.fillStyle = 'rgba(0,0,0,.55)'; for (let yy = y + 14; yy < y + 112; yy += 4) d.fillRect(50, yy, 262, 1.5);   // (la rejilla de la matriz de puntos)
      const s = String(Math.min(99, l.tantos)).padStart(2, '0'); siete(d, W - 190, y + 18, 70, 104, s[0], led); siete(d, W - 104, y + 18, 70, 104, s[1], led); });
  },
  // (el de pantalla, la tele de Astelena debajo del pelotari pintado: oscura, con el tanteo como en las retransmisiones)
  tv(d, W, H, L) {
    d.fillStyle = '#0a0c10'; d.fillRect(0, 0, W, H); const gr = d.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1d2a44'); gr.addColorStop(1, '#0b1220'); d.fillStyle = gr; d.fillRect(10, 10, W - 20, H - 20);
    const pon = nombres(d, L, { fuente: (px) => `700 ${px}px ${COND}`, letra: 50, max: 300, alto: 96 });
    L.forEach((l, i) => { const y = i ? H / 2 + 16 : 28, col = i ? '#d03a2f' : '#2f6fd0'; d.fillStyle = col; d.fillRect(26, y, 18, 100); d.fillStyle = 'rgba(255,255,255,.08)'; d.fillRect(44, y, W - 70, 100);
      d.fillStyle = '#ffffff'; d.textBaseline = 'middle'; d.textAlign = 'left'; pon(i, 62, y + 52);
      d.fillStyle = col; d.fillRect(W - 136, y, 110, 100); d.fillStyle = '#ffffff'; d.font = `800 84px ${COND}`; d.textAlign = 'center'; d.fillText(String(l.tantos), W - 81, y + 54); });
  },
  // (el videomarcador del gran pabellón de tu pueblo: el morado del juego y, en cada fila, el color de su pelotari, que se funde; arriba, el pueblo)
  video(d, W, H, L, { titulo = '' }) {
    const F = d.createLinearGradient(0, 0, W, H); F.addColorStop(0, '#2a1160'); F.addColorStop(0.55, '#170a38'); F.addColorStop(1, '#0c0620'); d.fillStyle = F; d.fillRect(0, 0, W, H);
    d.fillStyle = '#e9dcff'; d.textAlign = 'center'; d.textBaseline = 'middle'; d.font = `700 30px ${COND}`; d.fillText(titulo, W / 2, 28);
    const pon = nombres(d, L, { fuente: (px) => `700 ${px}px ${COND}`, letra: 58, max: 330, alto: 100 });
    L.forEach((l, i) => { const y = i ? 172 : 54, col = i ? '232,46,64' : '40,120,255', G = d.createLinearGradient(0, 0, W, 0); G.addColorStop(0, `rgba(${col},.95)`); G.addColorStop(0.45, `rgba(${col},.42)`); G.addColorStop(0.8, `rgba(${col},.16)`); G.addColorStop(1, `rgba(${col},.55)`); d.fillStyle = G; d.fillRect(0, y, W, 106);
      d.fillStyle = '#ffffff'; d.textAlign = 'left'; pon(i, 30, y + 55); d.font = `800 104px ${COND}`; d.textAlign = 'right'; d.fillText(String(l.tantos), W - 28, y + 58); });
  },
  // (el de los frontones de pueblo del Baztan, como el de Arraioz de su foto: blanco, con el nombre del pueblo arriba y los de casa, ETXEKOA, y los de fuera, KANPOKOA, cada uno con sus tantos)
  etxekoa(d, W, H, L, { titulo = '' }) {
    d.fillStyle = '#f4f3ef'; d.fillRect(0, 0, W, H); d.strokeStyle = '#2a3b6e'; d.lineWidth = 10; d.strokeRect(5, 5, W - 10, H - 10);
    d.fillStyle = '#2a3b6e'; d.fillRect(5, 5, W - 10, 62); d.fillStyle = '#ffffff'; d.font = `800 44px ${COND}`; d.textAlign = 'center'; d.textBaseline = 'middle'; d.fillText(titulo, W / 2, 38);
    const pon = nombres(d, L, { fuente: (px) => `700 ${px}px ${COND}`, letra: 28, max: 232, alto: 44 });
    L.forEach((l, i) => { const cx = W / 4 + i * W / 2; d.fillStyle = i ? '#2f5fb5' : '#c8322c'; d.font = `800 30px ${COND}`; d.fillText(i ? 'KANPOKOA' : 'ETXEKOA', cx, 92);
      d.fillStyle = '#1b1d22'; d.fillRect(cx - 80, 112, 160, 120); d.fillStyle = '#ffffff'; d.font = `800 96px ${COND}`; d.fillText(String(l.tantos), cx, 176);
      d.fillStyle = '#3a3d44'; pon(i, cx, 256); });
    d.fillStyle = '#2a3b6e'; d.fillRect(W / 2 - 2, 76, 4, H - 90);
  },
  // (el de tablilla de los frontones antiguos, el Beti Jai: negro, con su marco de madera y los nombres y los tantos pintados en blanco, de letra de rótulo)
  tabla(d, W, H, L) {
    d.fillStyle = '#6b4126'; d.fillRect(0, 0, W, H); d.fillStyle = '#16191a'; d.fillRect(14, 14, W - 28, H - 28);
    d.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) d.fillRect(14 + (i * 97) % (W - 40), 14 + (i * 53) % (H - 40), 20 + (i * 31) % 60, 2);   // (el polvo de tiza, siempre igual)
    d.fillStyle = '#c9b48a'; d.fillRect(14, H / 2 - 2, W - 28, 4);
    const pon = nombres(d, L, { fuente: (px) => `700 ${px}px ${TIZA}`, letra: 52, max: 280, alto: 100 });
    L.forEach((l, i) => { const y = i ? H / 2 + 4 : 12; d.fillStyle = i ? '#d8402f' : '#3f78d8'; d.beginPath(); d.arc(44, y + 62, 13, 0, Math.PI * 2); d.fill();
      d.fillStyle = '#f2ede0'; d.textBaseline = 'middle'; d.textAlign = 'left'; pon(i, 70, y + 64); d.font = `700 110px ${TIZA}`; d.textAlign = 'right'; d.fillText(String(l.tantos), W - 34, y + 68); });
  },
  // (el del juego: morado, con los tantos grandes)
  juego(d, W, H, L) {
    d.fillStyle = verdeDe('#0b0618'); d.fillRect(0, 0, W, H); d.fillStyle = verdeDe('#1c1238'); d.fillRect(0, H / 2 - 2, W, 4);
    const pon = nombres(d, L, { fuente: (px) => `400 ${px}px ${GRANDE}`, letra: 58, max: 300, alto: 110 });
    L.forEach((l, i) => { const y = i ? H / 2 + 10 : 14; d.fillStyle = i ? verdeDe('#e8247c') : '#4b3cff'; d.fillRect(12, y, 16, 120); d.fillStyle = '#ffffff'; d.textBaseline = 'middle'; d.textAlign = 'left'; pon(i, 44, y + 62);
      d.fillStyle = i ? verdeDe('#ff9fcd') : '#b9b2ff'; d.font = `400 104px ${GRANDE}`; d.textAlign = 'right'; d.fillText(String(l.tantos), W - 22, y + 66); });
    d.strokeStyle = verdeDe('#ff2bd6'); d.lineWidth = 6; d.strokeRect(3, 3, W - 6, H - 6);
  },
  // (la pantalla de la pared derecha del Labrit)
  labrit(d, W, H, L) {
    d.fillStyle = '#101418'; d.fillRect(0, 0, W, H);
    const pon = nombres(d, L, { fuente: (px) => `900 ${px}px ${ROTULO}`, letra: 50, max: 336, alto: 92 });
    L.forEach((l, i) => { const y = i ? 138 : 22; d.fillStyle = i ? '#d03a2f' : '#2f6fd0'; d.fillRect(14, y, 18, 92); d.fillStyle = '#f2f2ea'; d.textAlign = 'left'; d.textBaseline = 'middle'; pon(i, 46, y + 48);
      d.fillStyle = '#ffd23c'; d.font = `900 76px ${ROTULO}`; d.textAlign = 'right'; d.fillText(String(l.tantos), W - 16, y + 50); });
  },
};
/** Pinta en `lienzo` el marcador del estilo que toque. lados: [{ nombre, tantos }, { nombre, tantos }], los azules y los colorados; led: el color de las cifras; titulo: el del Baztan */
export function pintaMarcador(lienzo, estilo, lados, mas = {}) { (ESTILOS[estilo] || ESTILOS.juego)(lienzo.getContext('2d'), lienzo.width, lienzo.height, lados, mas); }
