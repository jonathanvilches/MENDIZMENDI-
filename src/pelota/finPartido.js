// EL FINAL DEL PARTIDO, UN CARTEL (30 dic 2026; el autor: «No me gusta absolutamente nada la página final del resumen del partido. Hay que darle una vuelta a ese diseño»).
// Era una hoja de datos: el resultado, pequeño; cuatro pestañas y filas de letra menuda sobre un fondo oscuro. Ahora, de un vistazo y a toda la pantalla: el azul contra el
// rojo, los pelotaris y el marcador enorme, cada cifra del color del suyo; debajo, lo que te llevas y los botones.
// Las cifras del partido, de dónde sale lo que te llevas y lo demás que se puede hacer (lo mejor, las fichas, compartir), en su vista: un toque en «Datos» y otro para volver.
// Aquí solo se arma la página con lo que le da el partido (match.js, endPanel); el lienzo, en pelota/cartel.js, y el estilo de lo suyo, en ui/finPartido.css.
import { esc } from '../util/html.js';
import { fondo, cabecera } from './cartel.js';
import { COURT } from './rules.js';
import { FEEL, TRINQ } from './physics.js';

const TXT = {
  es: { datos: 'Datos', vuelve: 'Resultado', xp: 'Experiencia', tx: 'Txanponak', asi: 'Tanto a tanto', donde: 'Dónde pegó cada uno', coronas: 'Coronas', lleva: 'Lo que te llevas' },
  eu: { datos: 'Datuak', vuelve: 'Emaitza', xp: 'Esperientzia', tx: 'Txanponak', asi: 'Tantoz tanto', donde: 'Bakoitzak non jo duen', coronas: 'Koroak', lleva: 'Zuretzat' },
};
const ESTRELLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5L2.6 9.4l6.5-.8z" stroke-linejoin="round"/></svg>';
const dec = (v) => v.toFixed(2).replace('.', ',');

// (los pelotaris de un lado: uno o, por parejas, los dos, el de delante primero)
const figuras = (lado, L) => `<div class="fp-fig ${lado}${L.figs.length > 1 ? ' dos' : ''}" aria-hidden="true">${L.figs.map(u => `<img src="${esc(u)}" alt="" decoding="async" draggable="false">`).join('')}</div>`;
const cifra = (lado, L) => `<div class="fp-n ${lado} ${L.col}"><b class="fp-tinte">${esc(L.n)}</b><span>${L.nombres.map(n => `<i style="--l:${Math.max(9, n.length)}">${esc(n)}</i>`).join('')}</span></div>`;

/** Lo que te llevas, en una línea: la experiencia, la barra del nivel y los txanponak. (Lo que sale de cada cosa, en los datos: el autor, 30 dic 2026, «demasiado elemento que ensucia».)
 *  P: { xp, sube, nivel (texto), barra (0-100), cualidades: [[clave, nombre, subida]], tx: [[de qué, cuántos]] } */
function premios(P, T) {
  if (!P) return '';
  const tot = P.tx.reduce((a, [, n]) => a + n, 0);
  return `<div class="fp-premios${P.sube ? ' sube' : ''}${tot ? '' : ' sin-tx'}"><p class="fp-xp"><b class="fp-tinte rosa">+${P.xp}</b><small>${T.xp}</small></p><p class="fp-nivel"><em>${esc(P.nivel)}</em><span class="fp-barra"><u style="--v:${P.barra}%"></u></span></p>
    ${tot ? `<p class="fp-tx"><b><i aria-hidden="true"></i>+${tot}</b><small>${T.tx}</small></p>` : ''}</div>`;
}
/** De dónde sale: los txanponak de cada cosa y lo que sube cada cualidad (en los datos) */
function desglose(P, T) {
  const q = P ? P.cualidades.filter(([, , s]) => s > 0) : [], uno = (n, v, k) => `<span${k ? ` data-q="${esc(k)}"` : ''}>${esc(n)} <b>+${v}</b></span>`; if (!q.length && !P?.tx.length) return '';
  return `<section class="fp-lleva"><h3>${T.lleva}</h3>${P.tx.length ? `<p>${P.tx.map(([n, v]) => uno(n, v)).join('')}</p>` : ''}${q.length ? `<p>${q.map(([k, n, s]) => uno(n, dec(s), k)).join('')}</p>` : ''}</section>`;
}

/** La cancha desde arriba, una sola para los dos: el frontis a la izquierda, la pared arriba y una mancha donde pegó cada pelotazo, del color de cada uno. G: { you, rival } ([[x, z]]) */
function cancha(G, you, rival, T) {
  const W = COURT.W, Z = COURT.REBOTE, k = 10, X = (z) => (Math.min(Z, Math.max(0, z)) * k).toFixed(1), Y = (x) => ((Math.min(W / 2, Math.max(-W / 2, x)) + W / 2) * k).toFixed(1);
  const rayas = Array.from({ length: Math.floor(COURT.L / COURT.CUADRO) + 1 }, (_, i) => i * COURT.CUADRO).map(z => `<line x1="${X(z)}" y1="0" x2="${X(z)}" y2="${W * k}" stroke="rgba(255,255,255,.16)"/>`).join('');
  const roja = (z) => `<line x1="${X(z)}" y1="0" x2="${X(z)}" y2="${W * k}" stroke="#ff4d6d" stroke-width="1.2" stroke-dasharray="4 3"/>`, tono = (L) => L.col === 'rojo' ? '#ff5668' : '#5b8cff';
  const lado = (id, L, D) => `<radialGradient id="fp-m-${id}"><stop offset="0" stop-color="${tono(L)}" stop-opacity=".55"/><stop offset="1" stop-color="${tono(L)}" stop-opacity="0"/></radialGradient>${D.map(([x, z]) => `<circle cx="${X(z)}" cy="${Y(x)}" r="11" fill="url(#fp-m-${id})"/>`).join('')}`;
  const punto = (L, D) => D.map(([x, z]) => `<circle cx="${X(z)}" cy="${Y(x)}" r="2.3" fill="${L.col === 'rojo' ? '#ffb3bb' : '#bcd2ff'}"/>`).join('');
  return `<svg viewBox="-3 -3 ${Z * k + 6} ${W * k + 6}" role="img" aria-label="${esc(`${T.donde}: ${[[you, G.you], [rival, G.rival]].map(([L, D]) => `${L.nombres.join(' · ')}, ${D.length}`).join('; ')}`)}">
    <rect width="${Z * k}" height="${W * k}" fill="rgba(255,255,255,.07)"/>${rayas}${FEEL.tipo === 'trinquete' ? roja(TRINQ.SAQUE) : roja(COURT.FALTA) + roja(COURT.PASA)}${lado('you', you, G.you)}${lado('rival', rival, G.rival)}${punto(you, G.you)}${punto(rival, G.rival)}
    <path d="M0 -1.5V${W * k + 1.5}" stroke="#fff" stroke-width="3"/><path d="M0 0H${Z * k}" stroke="rgba(255,255,255,.7)" stroke-width="2.4"/></svg>`;
}

// (los nombres de un lado: en una línea o, de pie, uno debajo del otro)
const unoAUno = (L) => L.nombres.map(n => `<i>${esc(n)}</i>`).join('');

/** Las cifras del partido. D: { filas: [[nombre, tuya, suya, '%'?]], golpes: { you, rival }, log: [{ you, rival, w }], clave, clasif: [[nombre, coronas, tú?]] } */
function datos(D, you, rival, T, P) {
  const filas = D.filas.map(([n, a, b, u = ''], i) => { const m = Math.max(a, b, 1); return `<div class="fp-fila" style="--i:${i}"><b class="${a >= b ? 'mas' : ''}">${a}${u && `<small>${u}</small>`}</b><span>${esc(n)}</span><b class="${b >= a ? 'mas' : ''}">${b}${u && `<small>${u}</small>`}</b>
    <i class="${you.col}" style="--v:${Math.round(100 * a / m)}%"></i><i class="${rival.col}" style="--v:${Math.round(100 * b / m)}%"></i></div>`; }).join('');
  // (tanto a tanto: cada columna, un tanto; hacia arriba si ibas por delante y hacia abajo si iba el otro, tan alta como la ventaja. La raya del empate, donde la dejan las dos mayores ventajas: llena siempre su alto)
  const V = D.log.map(x => x.you - x.rival), arriba = Math.max(0, ...V), tope = Math.max(1, arriba + Math.max(0, ...V.map(v => -v)));
  // (en el rey de la pista no hay un partido que seguir tanto a tanto: cada uno es contra otro)
  const asi = !D.clasif && D.log.length > 1 ? `<section class="fp-asi"><h3>${T.asi}</h3>${D.clave ? `<p>${esc(D.clave)}</p>` : ''}<div class="fp-tira" style="--cero:${Math.round(100 * arriba / tope)}%" aria-hidden="true">${D.log.map((x, i) => { const d = x.you - x.rival; return `<i class="${d > 0 ? `a ${you.col}` : d < 0 ? `b ${rival.col}` : 'x'}" style="--h:${Math.round(100 * Math.abs(d) / tope)}%;--i:${i}"></i>`; }).join('')}</div></section>` : '';
  const G = D.golpes, hay = G.you.length + G.rival.length > 0;
  return `<section class="fp-datos${D.clasif ? ' rey' : ''}"><header><b class="${you.col}">${unoAUno(you)}</b><span><b class="${you.col}">${esc(you.n)}</b><b class="${rival.col}">${esc(rival.n)}</b></span><b class="${rival.col}">${unoAUno(rival)}</b></header>
    <div class="fp-filas">${filas}</div>
    ${D.clasif ? `<section class="fp-clasif"><h3>${T.coronas}</h3>${D.clasif.map(([n, c, yo], i, C) => `<p${yo ? ' class="yo"' : ''}><span>${esc(n)}</span><b>${c}</b><i style="--v:${Math.round(100 * c / Math.max(1, ...C.map(x => x[1])))}%"></i></p>`).join('')}</section>`
      : hay ? `<section class="fp-cancha"><h3>${T.donde}</h3>${cancha(G, you, rival, T)}</section>` : ''}
    ${asi}${desglose(P, T)}</section>`;
}

/** La página. o: { lang, comp, titulo, you, rival (cada lado: { col, n, nombres, figs }; en un reto, sin rival), reto ({ de, estrellas, aria, notas }),
 *  premios, datos, extras ([[atributo, texto, oculto?]]), seguir, otra (el texto de cada botón; otra, si se puede repetir) } */
export function finPartido(o) {
  const T = TXT[o.lang === 'eu' ? 'eu' : 'es'], { you, rival, reto } = o;
  const marca = reto ? `<div class="fp-reto"><b class="fp-tinte">${esc(you.n)}<small>/${esc(reto.de)}</small></b>${reto.estrellas != null ? `<div class="fp-estrellas" role="img" aria-label="${esc(reto.aria)}">${[0, 1, 2].map(i => `<i class="${i < reto.estrellas ? 'on' : ''}" style="--i:${i}">${ESTRELLA}</i>`).join('')}</div>` : ''}${reto.notas.map(n => `<p>${esc(n)}</p>`).join('')}</div>`
    : `<div class="fp-marca">${cifra('you', you)}${cifra('rival', rival)}</div>`;
  const D = o.datos ? datos(o.datos, you, rival, T, o.premios) : '';
  return `<div class="fp ${reto ? 'solo' : you.nombres.length > 1 ? 'par' : ''}" data-ve="cartel">
    ${fondo(you.col, rival?.col)}
    ${rival ? figuras('rival', rival) : ''}${figuras('you', you)}
    <section class="fp-cartel">${cabecera(o.comp, o.titulo)}${marca}</section>${D}
    <footer class="fp-pie">${premios(o.premios, T)}<div class="fp-bts"><div class="fp-mas">${D ? `<button type="button" data-fp-ve aria-pressed="false"><span>${T.datos}</span><span>${T.vuelve}</span></button>` : ''}${o.extras.map(([a, t, oculto]) => `<button type="button" ${a}${oculto ? ' hidden' : ''}>${esc(t)}</button>`).join('')}</div>
      <div class="fp-sigue">${o.otra ? `<button type="button" class="pel-go alt" data-pel-again>${esc(o.otra)}</button>` : ''}<button type="button" class="pel-go" data-pel-cont>${esc(o.seguir)}</button></div></div></footer></div>`;
}
/** Del cartel a los datos y vuelta (el botón, b) */
export function cambiaVista(b) {
  const f = b.closest('.fp'), d = f.dataset.ve !== 'datos'; f.dataset.ve = d ? 'datos' : 'cartel'; b.setAttribute('aria-pressed', String(d));
}
