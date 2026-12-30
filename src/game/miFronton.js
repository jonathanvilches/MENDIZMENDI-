// EL FRONTÓN DE TU PUEBLO, LA CUENTA (data/miFronton.js: las partes, sus precios y sus colores). Qué hay hecho, qué se puede hacer, lo que da cada partido en casa y cómo queda la cancha con
// ello. Se guarda en el perfil (profile().pelotari.fronton), con lo demás de cada uno. Sin pantalla: la suya es game/miFrontonPantalla.js; y la cancha la monta la misma pieza que todas
// (game/fronton.js, realVenue). Nada de lo que se compra da ventaja jugando: se ve, trae gente y la gente deja taquilla.
import { profile, saveProfile } from './profile.js';
import { PARTES, PALETAS, RANGOS, VECINOS, premioDe, pagaSede } from '../data/miFronton.js';

const parte = (id) => PARTES.find(p => p.id === id), entre = (v, a, b) => Math.max(a, Math.min(b, v)), tope = (p) => p.niveles.length - 1, TODO = PARTES.reduce((n, p) => n + tope(p), 0);
const objeto = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
function datos() { const P = profile(), p = P.pelotari ||= {}, d = p.fronton = objeto(p.fronton); d.pueblo = String(d.pueblo ?? ''); d.tierra ||= 'central'; for (const k of ['hecho', 'uso', 'color']) d[k] = objeto(d[k]); d.puesto = +d.puesto || 0; return d; }
/** Tu frontón: { pueblo, tierra, hecho: { pared: 0… } (lo comprado), uso: { pared: 0… } (lo puesto), color: { pared: 'verde'… }, obra: de 0 a 1, rango: su categoría (RANGOS), estreno: si aún no tiene pueblo } */
export function miFronton() {
  const d = datos(), hecho = {}, uso = {}, color = {};
  for (const p of PARTES) { hecho[p.id] = entre(d.hecho[p.id] | 0, 0, tope(p)); uso[p.id] = entre(d.uso[p.id] == null ? hecho[p.id] : d.uso[p.id] | 0, 0, hecho[p.id]); if (p.color) { const L = PALETAS[p.color[0]]; color[p.id] = (L.find(x => x.id === d.color[p.id]) || L[0]).id; } }
  // (lo que ya no se sostiene con lo que hay puesto —la tarima de madera, si se quita el techo—, a lo de antes: solo a la vista; lo comprado sigue siendo tuyo)
  for (let otra = true; otra;) { otra = false; for (const p of PARTES) if (uso[p.id] && Object.entries(p.niveles[uso[p.id]].pide || {}).some(([k, v]) => uso[k] < v)) { uso[p.id]--; otra = true; } }
  const obra = obrasHechas({ hecho })[0] / TODO; return { pueblo: d.pueblo, tierra: d.tierra, hecho, uso, color, obra, rango: categoriaDeObras(hecho), estreno: !d.pueblo, puesto: d.puesto };
}
/** La categoría a la que llega con esas obras: la última cuyas obras, y las de todas las de antes, están hechas. Cuenta lo comprado, no lo puesto: volver a los 30 metros no la baja */
const categoriaDeObras = (hecho) => { let n = 0; while (RANGOS[n + 1] && Object.entries(RANGOS[n + 1].pide).every(([k, v]) => hecho[k] >= v)) n++; return RANGOS[n]; };
/** Lo que le falta para la categoría siguiente: { rango: cuál, partes: [las que hay que arreglar], obras: cuántas en total }, o null si ya es la mejor */
export function paraSubir(F = miFronton()) {
  const R = RANGOS[RANGOS.indexOf(F.rango) + 1]; if (!R) return null;
  const partes = Object.keys(R.pide).filter(k => F.hecho[k] < R.pide[k]); return { rango: R, partes, obras: partes.reduce((n, k) => n + R.pide[k] - F.hecho[k], 0) };
}
/** ¿Se puede jugar ya en él, aunque sea de exhibición? */
export const seJuega = (F = miFronton()) => F.rango !== RANGOS[0];
/** La ronda de un campeonato que se juega en tu frontón, o -1. niveles: el del frontón que pide cada una, de menos a más (circuito.js, nivelesDe). Le toca la más importante de las que están a su altura */
export const rondaEnCasa = (niveles, F = miFronton()) => (F.pueblo ? niveles.reduce((r, n, i) => (n <= F.rango.nivel ? i : r), -1) : -1);
/** Cobra una ronda de campeonato jugada en tu frontón: lo que paga el campeonato y la taquilla. Devuelve lo cobrado */
export function cobraRonda(vale, quedan) { const P = profile(), tx = Math.round(pagaSede(vale, quedan) * (miFronton().rango.prima || 1)) + taquilla().tx; P.coins = (P.coins ?? 12) + tx; saveProfile(); return tx; }
/** Cuántas obras van hechas y cuántas hay: [hechas, todas] */
export const obrasHechas = (F = miFronton()) => [PARTES.reduce((n, p) => n + F.hecho[p.id], 0), TODO];
/** La siguiente obra de una parte: { n: el nivel, precio, falta: [las partes que van antes, con su nivel], llega: si te alcanza, quedan } o null si está acabada */
export function siguiente(id) {
  const P = parte(id), F = miFronton(), n = (F.hecho[id] ?? 0) + 1, L = P?.niveles[n]; if (!L) return null;
  const falta = Object.entries(L.pide || {}).filter(([k, v]) => F.hecho[k] < v).map(([k, v]) => ({ id: k, n: v })), tx = profile().coins ?? 12;
  return { n, precio: L.precio, falta, llega: tx >= L.precio, quedan: Math.max(0, L.precio - tx) };
}
/** La deja hecha y puesta, sin cobrar (la usa mejora; y será la entrada de una compra en la tienda del móvil, que ya viene pagada) */
export function hazObra(id, n) { const P = parte(id), d = datos(); if (!P || n !== (miFronton().hecho[id] ?? 0) + 1 || !P.niveles[n]) return false; d.hecho[id] = n; delete d.uso[id]; saveProfile(); return true; }
/** Hace la siguiente obra pagándola con txanponak, si se puede. Devuelve si se ha hecho */
export function mejora(id) {
  const S = siguiente(id); if (!S || S.falta.length || !S.llega) return false;
  const P = profile(), d = datos(); P.coins = (P.coins ?? 12) - S.precio; d.puesto += S.precio; return hazObra(id, S.n);
}
/** Pone uno de los niveles que ya son tuyos (volver a los 30 metros, quitar filas…) */
export function ponNivel(id, n) { const F = miFronton(); if (!parte(id) || !(n >= 0 && n <= F.hecho[id])) return false; datos().uso[id] = n | 0; saveProfile(); return true; }
/** ¿Se le puede dar color ya? */
export const conColor = (id, F = miFronton()) => { const P = parte(id); return !!P?.color && F.uso[id] >= P.color[1] && !(id === 'contra' && F.uso.contra === 3); };
export function ponColor(id, color) { const P = parte(id); if (!P?.color || !PALETAS[P.color[0]].some(x => x.id === color)) return false; datos().color[id] = color; saveProfile(); return true; }
export function ponPueblo(nombre, tierra) { const d = datos(); d.pueblo = String(nombre || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18); if (tierra) d.tierra = tierra; saveProfile(); return d.pueblo; }

/** La gente que cabe y lo que deja en la taquilla un partido en tu frontón: con más sitio, y más a gusto —butacas, techo, calefacción, luz para jugar de noche, vestuarios para que venga
 *  gente buena—, más; y un gran pabellón, por lo que tiene de más —la gente que llena las gradas nuevas, los palcos, las pantallas, las luces—, hasta el triple. { gente, tx } */
export function taquilla(F = miFronton()) {
  const u = F.uso, niv = (id) => parte(id).niveles[u[id]], de = (id, a, b) => entre((u[id] - a) / (b - a), 0, 1), filas = niv('grada').filas, ancho = 11.7 + niv('ancho').metros + filas * 0.8;
  const gente = Math.round((filas ? filas * niv('medida').metros * 1.45 : niv('medida').metros * 2.3) / 10 + niv('fondo').filas * ancho * 1.3 / 10) * 10 + niv('palcos').gente;
  const gusto = de('asiento', 0, 3) * 0.3 + de('techo', 0, 2) * 0.3 + de('calor', 0, 2) * 0.12 + de('focos', 0, 3) * 0.14 + de('vestuario', 0, 2) * 0.08 + de('marcador', 0, 2) * 0.06;
  const grande = entre((gente - 460) / 1700, 0, 1) * 0.5 + de('palcos', 0, 2) * 0.12 + de('pantallas', 0, 2) * 0.12 + de('cintas', 0, 2) * 0.08 + de('calor', 2, 3) * 0.06 + de('vestuario', 2, 3) * 0.05 + de('banda', 0, 2) * 0.04 + de('cortina', 0, 1) * 0.03;
  return { gente, tx: Math.round(2 + 10 * Math.min(1, gente / 460) + 18 * gusto + 60 * grande) };
}
/** Cobra la taquilla de un partido jugado en casa. Devuelve lo cobrado */
export function cobraTaquilla() { const P = profile(), t = taquilla().tx; P.coins = (P.coins ?? 12) + t; saveProfile(); return t; }

// JUGAR BIEN DA DINERO PARA EL FRONTÓN (29 dic 2026; el autor: «si ganas muchos partidos también seguidos y vas subiendo poco a poco, vas generando dinero para construir el frontón que quieres y si
// das buenos resultados, estás jugando bien, puede que los vecinos te den también algo de dinero para que puedas construir tu frontón… para que sea más diferente a otros juegos»). Un partido
// ganado da 30 txanponak; cada victoria seguida, 5 más —hasta 30—; y en segunda y en primera, 10 y 20 más. Y el pueblo, que lo ve: cada victoria, y más si es de campeonato o encadenada, anima a los
// vecinos, y cuando están ilusionados hacen una colecta, cada vez un poco mayor. Una derrota los enfría un poco; quitar, no quita nada.
const POR_RACHA = 5, TOPE_RACHA = 30, POR_CATEGORIA = { aficionados: 0, segunda: 10, primera: 20 }, ILUSION = 6;
/** Lo que da un partido: { tx (en total), racha: lo que va por las victorias seguidas, categoria: lo que va por tu categoría } */
export function dineroPartido({ gana, racha = 0, cat = 'aficionados' }) {
  const r = gana ? Math.min(TOPE_RACHA, POR_RACHA * Math.max(0, racha - 1)) : 0, c = gana ? POR_CATEGORIA[cat] || 0 : 0; return { tx: (gana ? 30 : 12) + r + c, racha: r, categoria: c };
}
/** Los vecinos, tras un partido: si les ha llegado la ilusión, su colecta ya cobrada, { tx, quien, dice (de data/miFronton.js, VECINOS) }; si no, null */
export function colecta({ gana, racha = 0, cat = 'aficionados', campeonato = false }) {
  const P = profile(), d = datos(), g = d.vecinos = { va: 0, veces: 0, total: 0, ...objeto(d.vecinos) };
  g.va = Math.max(0, g.va + (gana ? 1 + (campeonato ? 1 : 0) + (racha >= 3 ? 1 : 0) : -1)); if (!gana || g.va < ILUSION) return null;
  const V = VECINOS[g.veces % VECINOS.length], tx = 40 + 10 * Math.min(g.veces, 6) + 2 * (POR_CATEGORIA[cat] || 0); g.va = 0; g.veces++; g.total += tx; g.nueva = tx; P.coins = (P.coins ?? 12) + tx; saveProfile(); return { ...V, tx };
}
/** La última colecta que aún no se ha visto en la pantalla del frontón, { tx, quien, dice }, o null. Se cuenta una vez */
export function colectaNueva() { const g = datos().vecinos; if (!g?.nueva) return null; const tx = g.nueva; g.nueva = 0; saveProfile(); return { ...VECINOS[(g.veces - 1) % VECINOS.length], tx }; }

/** El premio de un campeonato ganado, para el frontón de tu pueblo: según lo que vale la txapela (T.vale; los que no lo dicen, como los grandes). Devuelve lo cobrado */
export function cobraPremio(vale) { const P = profile(), tx = premioDe(vale); P.coins = (P.coins ?? 12) + tx; saveProfile(); return tx; }
/** ¿Hay alguna obra que ya se pueda pagar? (el aviso del menú) */
export const hayObra = () => PARTES.some(p => { const S = siguiente(p.id); return S && S.llega && !S.falta.length; });

/** La ficha de tu frontón, como las de data/frontones.js: con ella lo monta realVenue. El id lleva todo lo que se ve, para que se vuelva a montar al cambiar algo. obra: lo que no tienen los
 *  demás frontones (pelota/court.js, opts.obra) */
export function fichaMiFronton(F = miFronton()) {
  const u = F.uso, hex = (id) => { const p = parte(id); return PALETAS[p.color[0]].find(x => x.id === F.color[id]).hex; }, niv = (id) => parte(id).niveles[u[id]], viejo = u.pared === 0;
  const muro = u.pared >= 2 ? hex('pared') : u.pared === 1 ? '#8f8c84' : '#7f786d', tinta = u.numeros ? hex('numeros') : '#d8d2c2', ab = u.abajo ? hex('abajo') : viejo ? '#5f594f' : '#4c4842', ar = u.arriba ? hex('arriba') : null, cerrado = u.techo >= 2;
  const look = {
    frontis: muro, wall: muro, cap: ar || muro, stone: null, brick: false, chapa: ab, chapaMetal: u.abajo === 1, chapaArriba: !!ar, chapaAlta: ar, altaMetal: u.arriba === 1, rayaArriba: !!ar, rayaIzq: ar || tinta, rayaFrontis: ar || tinta,
    floor: u.suelo === 3 ? hex('suelo') : ['#77736a', '#85837d', '#76746d'][u.suelo], brillo: u.suelo >= 2 && cerrado, contra: u.contra >= 2 ? hex('contra') : u.contra === 1 ? '#8c8983' : '#8a7755', ...(u.contra === 3 ? { parquet: true } : {}),
    line: tinta, mark: tinta, numeros: tinta, numStyle: 'propio', poste: u.numeros === 0 ? { remate: 'nada', alto: 0.9, saque: 1.2 } : u.numeros === 1 ? { alto: 1.35, saque: 1.6, ancho: 0.06, remate: 'num', num: 0.3 } : { alto: 1.5, saque: 1.8, ancho: 0.08, remate: 'disco', r: 0.15, num: 0.2, numColor: '#23262a', falta: { tipo: 'placa', lado: -1, alto: 0.2, tinta: '#23262a' } },
    desgaste: [1, 0.35, 0.15, 0.05][u.pared], desgasteIzq: [1, 0.35, 0.15, 0.05][u.pared], marcas: [1.3, 0.9, 0.8, 0.6][u.pared], nubes: [1.2, 0.6, 0.45, 0.3][u.suelo], grietas: u.suelo === 0 ? 1 : 0, tierra: u.contra === 0, sinChapa: u.abajo === 0, colchon: u.abajo === 2, colchonArriba: u.arriba === 2,
    seat: hex('asiento'), seat2: hex('asiento'), luz: hex('focos'), roof: u.techo === 1 ? 'wood' : null,
    techo: hex('techo'), banda: hex('banda'), cortina: hex('cortina'), cintas: hex('cintas'), ...(u.banda === 2 ? { letrero: { piezas: [{ dibujo: 'propio', z: 18, y: 5.7, alto: 3.1 }] } } : {}),   // (con el nombre en la pared de encima, en la izquierda solo el escudo, más grande)
  };
  const colores = PARTES.filter(p => p.color).map(p => F.color[p.id].slice(0, 3)).join('');
  return { id: `mio-${PARTES.map(p => u[p.id]).join('')}-${colores}-${F.tierra}-${F.pueblo}`, mio: true, nombre: 'Frontón de ' + (F.pueblo || 'tu pueblo'), lugar: F.pueblo || 'Tu pueblo', comarca: null, tipo: 'izquierda', cubierto: cerrado, tierra: F.tierra,
    pared: u.pared >= 2 && F.pueblo ? F.pueblo.toUpperCase() : false, look,
    obra: { largo: niv('medida').metros, contra: niv('ancho').metros, filas: niv('grada').filas, asiento: u.asiento, marcador: ['nada', 'etxekoa', 'led'][u.marcador], focos: u.focos, vestuario: u.vestuario, calor: u.calor,
      ...(u.techo > 2 ? { alto: niv('techo').alto, fondo: u.fondo, palcos: u.palcos, pantallas: u.pantallas, banda: u.banda, cortina: u.cortina } : {}), ...(u.cintas ? { cintas: u.cintas } : {}) } };
}
