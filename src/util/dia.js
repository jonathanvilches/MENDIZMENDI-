// LAS FECHAS, EN LOS DOS IDIOMAS (22 dic 2026). En euskera no se le piden al navegador: muchos no lo traen y las escribían en inglés («December 20»).
const MES = ['urtarrila', 'otsaila', 'martxoa', 'apirila', 'maiatza', 'ekaina', 'uztaila', 'abuztua', 'iraila', 'urria', 'azaroa', 'abendua'];
const SEM = ['igandea', 'astelehena', 'asteartea', 'asteazkena', 'osteguna', 'ostirala', 'larunbata'];
/** «22 de diciembre» o «abenduaren 22a». d: la fecha (Date o milisegundos); anio y semana: también el año y el día de la semana */
export function diaEscrito(d, eu = false, { anio = false, semana = false } = {}) {
  try { const f = new Date(d), n = f.getDate(), y = f.getFullYear(); if (isNaN(f)) return '';
    if (!eu) return new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', ...(anio ? { year: 'numeric' } : {}), ...(semana ? { weekday: 'long' } : {}) }).format(f);
    // (2026ko, 2025eko; el 11 y el 31, hamaika, ya acaban en a)
    return `${semana ? SEM[f.getDay()] + ', ' : ''}${anio ? y + ([1, 5, 10, 15].includes(y % 20) ? 'eko ' : 'ko ') : ''}${MES[f.getMonth()]}ren ${n}${n === 11 || n === 31 ? '' : 'a'}`;
  } catch (e) { return ''; }
}
