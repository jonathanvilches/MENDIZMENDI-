// A TODA CARRERA, LA CADERA NO BAJA DE MÁS (27 dic 2026, publicación 232). Hasta dónde puede bajar la cadera para un golpe —actors/glbChar.js, bajaAPor— según
// lo deprisa que corre el pelotari. Para pegar a la pelota baja, la cadera baja hasta 54 cm del suelo y hasta 44 cm de bajada (publicación 231: doblar las
// rodillas en vez de tumbar la espalda); y se pega frenando, a 1,5-4,7 m/s. Pero el gesto se arma antes, con el pelotari aún esprintando —hasta 8 m/s—, y con
// la cadera tan abajo las piernas de la carrera no caben: una vez de cada diez partidos a trompicones, la rodilla daba un bote de 34-36 m/s respecto a la
// cadera (prueba-ritmo, R5; falló la puerta de la 232). Por eso, por encima de 6 m/s valen los topes de antes de la 231 —62 cm del suelo, 36 de bajada— y la
// bajada de más entra de 6 a 3,5 m/s, al frenar. El saque, como siempre: 62 cm y hasta 44 de bajada.
// Aparte y sin nada del navegador, para que lo vigile una prueba sin partido: tools/baja-fija.mjs (en errores-fijos.mjs).
export const BAJA = { min: 0.62, minGolpe: 0.54, cad: 0.44, cadCorre: 0.36, v: [3.5, 6] };
/** { min: altura mínima de la cadera sobre el suelo; cad: bajada máxima }, en metros. v: lo que corre, en m/s; saque: el saque (SaqueG); sinV: como en la 231 */
export function topesBaja(v, saque = false, sinV = false) {
  if (saque) return { min: BAJA.min, cad: BAJA.cad };
  const k = sinV ? 0 : Math.min(1, Math.max(0, ((+v || 0) - BAJA.v[0]) / (BAJA.v[1] - BAJA.v[0])));
  return { min: BAJA.minGolpe + (BAJA.min - BAJA.minGolpe) * k, cad: BAJA.cad + (BAJA.cadCorre - BAJA.cad) * k };
}
// EL PIE QUE VA EN EL AIRE BAJA CON LA CADERA (28 dic 2026, publicación 234). Al bajar la cadera, los dos pies se devolvían a la altura que tenían. El que pisa, bien:
// se dobla la rodilla. Pero el que va en el aire, corriendo, lleva el talón atrás casi a la altura de la cadera: con esta 36-44 cm más abajo, el pie pasaba a 5 cm de la
// cadera y la rodilla daba la vuelta entera —de abajo a arriba en tres imágenes, 42-48 m/s; prueba-ritmo, R5: «Low:baja: rival RightLeg»—. Una persona que corre agachada
// lleva los pies más cerca del suelo: el que pisa se queda, y el otro baja con ella, más cuanto más alto va.
export const PIE = { suelo: 0.11, exp: 1.5 };   // (suelo: hasta qué altura del tobillo se cuenta que pisa, en m; exp: lo que tarda en ir bajando con la cadera al subir)
/** Cuánto se devuelve hacia arriba un pie al bajar la cadera h metros: entero si pisa, nada si va a la altura de la cadera. f y H: la altura del tobillo y la de la
 *  cadera sobre el suelo antes de bajarla. Si la cadera sube —h negativo—, entero: el pie se queda donde estaba */
export function devuelvePie(h, f, H) {
  if (!(h > 0) || !(H - PIE.suelo > 0.05)) return h;
  return h * Math.pow(1 - Math.min(1, Math.max(0, (f - PIE.suelo) / (H - PIE.suelo))), PIE.exp);
}
