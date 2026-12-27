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
