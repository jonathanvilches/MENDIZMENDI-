// LOS ICONOS DE LOS BOTONES, UNOS SOLOS (22 dic 2026; el autor, con dos capturas de su móvil haciendo de mando: «hay iconos que son viejos, hay que
// unificar toda la identidad visual. Hay que poner todos los iconos iguales tanto en el mando como en el juego»). La pausa y la pelota iban con los
// iconos 3D de madera y cuero de antes, junto al reloj del descanso, que ya era de línea. Ahora, los botones del partido, los del mando del móvil
// (public/mando/movil.js, que no pasa por el compilador y lleva su copia, idéntica) y la pasaka salen de aquí: 24×24, trazo blanco de 2,5 con las
// puntas redondas, la misma familia que la pausa y los ajustes. Que las dos copias sean iguales lo vigila tools/iconos-iguales.mjs
export const TRAZO = {
  pause: '<path d="M8 5v14M16 5v14"/>',
  menu: '<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h15" stroke-width="2.8"/>',
  descanso: '<path d="M9.6 2.7h4.8M12 2.7v3M18.2 6.4l1.5 1.5" stroke-width="2.4"/><circle cx="12" cy="13.6" r="8" fill="#fff" stroke="none"/><path d="M12 9.3v4.3l2.8 1.7" stroke="#10201a" stroke-width="2.2"/>',
  pelota: '<circle cx="12" cy="12" r="9.2" fill="#fff" stroke="none"/><path d="M7 5.3c2.6 4 2.6 9.4 0 13.4M17 5.3c-2.6 4-2.6 9.4 0 13.4" stroke="#10201a" stroke-width="1.7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  hand: '<path d="M8 12.5V6.2a1.4 1.4 0 0 1 2.8 0V11M10.8 10.5V4.8a1.4 1.4 0 0 1 2.8 0v5.7M13.6 10.8V6.2a1.4 1.4 0 0 1 2.8 0V14c0 3.6-2 6-5 6-2.6 0-3.8-1.2-5-3.4l-1.8-3.2a1.4 1.4 0 0 1 2.3-1.5L8 13.4"/>',
  slide: '<path d="M2.5 17.5h11M10.5 14.5l3 3-3 3"/><circle cx="19" cy="17.5" r="2.3"/>',
  globo: '<path d="M3.5 18.5C5.5 8 14 4.5 18.8 11"/><circle cx="19.3" cy="14.6" r="2.3"/>',
  sprint: '<path d="M6 6.5l5.5 5.5L6 17.5M12.5 6.5l5.5 5.5-5.5 5.5"/>',
  shoot: '<circle cx="15" cy="12" r="5"/><path d="M3.5 9.5h5M2.5 12h6M3.5 14.5h5"/>',
  pass: '<path d="M5.5 18.5L18.5 5.5"/><path d="M10 5.5h8.5V14"/>',
  swap: '<path d="M4.5 9h14l-3.5-3.5M19.5 15h-14l3.5 3.5"/>',
  tackle: '<circle cx="16.5" cy="12" r="3.5"/><path d="M11 12H3.5M6.5 9l-3 3 3 3"/>',
  dive: '<path d="M4 18c3.5-6.5 8.5-9.5 14-9.5"/><circle cx="19" cy="8.5" r="2"/>',
};
/** El icono de un botón, para meterlo en el HTML */
export const trazo = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZO[k]}</svg>`;
