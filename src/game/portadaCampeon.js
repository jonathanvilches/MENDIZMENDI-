// Lo que cuenta la portada de «El Frontis» (ui/portadaDiario.js) cuando ganas un campeonato: el titular, la entradilla, tu camino hasta la
// final y las fotos, todo sacado del campeonato que acabas de jugar (game/torneo.js). El autor, 22 dic 2026: «Y pone X jugador, campeón
// del Manomanista, del Parejas, del Cuatro y Medio, lo que sea. Y sale esa imagen recibiendo la txapela».
import { KINDS, categoriaCamp, nombreCamp } from './torneo.js';
import { caraDe, colorNuevo } from '../pelota/estiloPelotari.js';
import { isEU, tr } from '../i18n.js';
import { CON_FOTO, fotoCampeon } from './campeonFotos.js';

const claveDe = (nombre, tuyo) => (/^pelotari_nuevo/.test(caraDe(nombre, tuyo)) ? caraDe(nombre, tuyo).replace(/^pelotari_nuevo_?/, '') || 'nuevo' : '');
/** Qué fotos llevan los campeones: la tuya y, por parejas, también la de tu compañero, que nunca es la misma (el autor: «cuidado con el
 *  parejas, que se repite el jugador y está mal»). Vacío si alguna falta */
function clavesDe(nombres, color) {
  const K = nombres.map((n, i) => claveDe(n, i === 0)), dos = K.length > 1;
  if (dos && K[1] === K[0]) { const chica = /^chica/.test(K[0]); K[1] = CON_FOTO.find(k => k !== K[0] && /^chica/.test(k) === chica) || ''; }
  return K.every(k => fotoCampeon(dos ? 'par' : 'solo', k, color)) ? K : [];
}
// (y → e delante de i-: «Amaia e Irati»)
const yEs = (a, b) => `${a} ${/^h?i(?![aeou])/i.test(b) ? 'e' : 'y'} ${b}`, corto = (n) => String(n || '').split(',')[0].trim();
const juntos = (L, eu) => (L.length > 1 ? (eu ? `${corto(L[0])} eta ${corto(L[1])}` : yEs(corto(L[0]), corto(L[1]))) : corto(L[0]));
const nombresDe = (P) => P?.mates || [P?.name || ''];
// (como se dice en la calle: «campeón del Manomanista de Segunda», «del Cuatro y Medio de Aficionados», «de la Feria de San Mateo»)
const COMO = { mano: 'del Manomanista', parejas: 'del Parejas', cuatro: 'del Cuatro y Medio', trinquete: 'del Trinquete', sanfermin: 'de San Fermín', blanca: 'de la Blanca', semanagrande: 'de la Semana Grande',
  astenagusia: 'de Aste Nagusia', sanmateo: 'de San Mateo', comarcas: 'de Comarcas', promesas: 'de Promesas del Cuatro y Medio' };
const deQue = (T, full) => (COMO[T.kind] ? COMO[T.kind] + (categoriaCamp(T) ? ` de ${categoriaCamp(T).es}` : '') : `${/^(Feria|Copa|Gran Txapela|Liga)/.test(full) ? 'de la' : 'del'} ${full}`);
const RONDA = { es: { 'Octavos de final': 'Octavos', 'Cuartos de final': 'Cuartos', Semifinales: 'Semifinal' }, eu: { 'Octavos de final': 'Zortzirenak', 'Cuartos de final': 'Laurdenak', Semifinales: 'Finalerdia', Final: 'Finala' } };
const rondaDe = (n, eu) => { const j = /jornada (\d+)/i.exec(n || ''); return j ? (eu ? `${j[1]}. jardunaldia` : `Jornada ${j[1]}`) : RONDA[eu ? 'eu' : 'es'][n] || tr(n); };
const NUM = ['', 'primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava', 'novena', 'décima'];

/** Todo lo que lleva la portada (menos el fondo y el sonido) del campeonato T, recién ganado; null si no hay foto de quien lo ganó.
 *  txapelas: cuántas llevas, con esta; color: el de tu camiseta en la final */
export function datosPortada(T, { txapelas = 1, color = T?.tuColor || colorNuevo() } = {}) {
  const C = T?.players?.[T.champion], yo = T?.players?.findIndex(p => p.you), K = KINDS[T?.kind] || KINDS.mano; if (!C?.you || !T.past?.length) return null;
  const quien = nombresDe(C), dos = quien.length > 1, claves = clavesDe(quien, color); if (!claves.length) return null; const fotos = claves.map(k => fotoCampeon(dos ? 'par' : 'solo', k, color));
  const eu = isEU(), ella = claves.every(k => /^chica/.test(k));   // (campeona o campeonas)
  // (tus partidos, de la primera ronda a la final: contra quién y cómo quedaron)
  const mios = (T.past || []).flatMap(R => R.matches.filter(m => m.s && (m.a === yo || m.b === yo)).map(m => ({ ronda: R.name, contra: T.players[m.a === yo ? m.b : m.a], s: m.a === yo ? m.s : [m.s[1], m.s[0]] })));
  const fin = mios.at(-1), rival = juntos(nombresDe(fin.contra), eu), nb = '\u00a0', n = Math.max(1, txapelas);
  const nombres = juntos(quien, eu), full = K.full || K.name;
  const titular = eu ? `${nombres}, ${dos ? 'txapeldunak' : 'txapelduna'}` : `${nombres}, ${dos ? (ella ? 'campeonas' : 'campeones') : ella ? 'campeona' : 'campeón'} ${deQue(T, full)}`;
  const final = `${fin.s[0]}–${fin.s[1]}`;
  const entradilla = eu
    ? (dos ? `Finala ${final} irabazi eta txapela jantzi dute.` : n === 1 ? `Finala ${final} irabazi eta bere lehen txapela jantzi du.` : `Finala ${final} irabazi du, eta ${n} txapela ditu jada.`)
    : `${dos ? 'Ganan' : 'Gana'} la final a ${rival} por ${final.replace('–', `${nb}a${nb}`)}. ${dos ? `Es la ${NUM[n] || n + '.ª'} txapela de ${corto(quien[0])}.` : `Se pone la ${NUM[n] || n + '.ª'} txapela de su carrera.`}`;
  return { id: `${T.comarca || ''}:${T.kind}:${T.edition || 1}`, claves, color, quien, fotos, titular, entradilla, seccion: categoriaCamp(T) ? nombreCamp(T, eu) : tr(full), camino: mios.slice(-4).map(m => ({ ronda: rondaDe(m.ronda, eu), rival: juntos(nombresDe(m.contra), eu), marcador: `${m.s[0]}–${m.s[1]}` })) };
}
