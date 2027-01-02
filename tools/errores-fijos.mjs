// LOS ERRORES FIJOS, SIN NAVEGADOR (el autor, 20 dic 2026: «hay errores que se repiten. Por favor, ancla los errores para que no vuelvan a
// pasar. Soluciónalos y márcalos como fijos»). Pasa, una detrás de otra, las pruebas que vigilan cada error ya arreglado —la lista entera,
// con lo que vigila cada una, está en ERRORES-FIJOS.md— y dice cuáles fallan. Las de pantalla (prueba-botones, prueba-final, prueba-fijos y
// prueba-carga) van aparte, con la web compilada servida en el puerto 5190 (CLAUDE.md, regla 5).
// Uso: node tools/errores-fijos.mjs        Acaba con «fijos: todo correcto» o con la lista de las que fallan.
import { spawnSync } from 'child_process';
const PRUEBAS = [
  // [archivo, argumentos, cómo se reconoce que ha ido bien, qué error vigila]
  ['tools/sin-declarar.mjs', [], /sin declarar \[\]/, 'nombres sin declarar: el juego parado al acabar cada partido (publicación 179) y el banco de los talleres'],
  ['tools/pelota-acierto.mjs', ['fijo'], /Todo correcto/, 'acertar a la pelota con el botón (20 dic)'],
  ['tools/pelota-no-se-para.mjs', ['2'], /sin parones: todo correcto/, 'ningún partido se queda parado, se juegue como se juegue: a solas, por parejas, sin tocar nada y a lo loco (31 dic)'],
  ['tools/pelota-repeticion.mjs', [], /repetición: todo correcto/, 'la repetición no deja fuera de la imagen a uno de los dos pelotaris al acercarse al golpe que decide (31 dic)'],
  ['tools/pelota-rey.mjs', [], /Todo correcto/, 'El rey de la pista: rotación, coronas y saque retenido'],
  ['tools/comentario-tapa.mjs', [], /comentario que tapa código: \[\]/, 'ninguna línea de src/ ni de las pruebas con código detrás de un comentario: el pie que no seguía su sitio al dar el paso (24 dic)'],
  ['tools/pelota-saque-falta.mjs', [], /saque con falta y pasa: todo correcto/, 'tu saque puede ser falta (flojo y hacia abajo) o pasa (a tope y hacia arriba); con el joystick quieto, nunca (24 dic)'],
  ['tools/pelota-golpe-largo.mjs', [], /potencia: todo correcto/, 'tu golpe a tope bota pasado el cuadro 7 y, bien dado y un poco hacia arriba, llega al rebote; el de la máquina no cambia (24 dic); y con la palanca arriba del todo no se va del frontón: la pared de atrás no atrapa lo que le pasa por encima (26 dic)'],
  ['tools/pelota-guia.mjs', [], /guía: todo correcto/, '«Cómo se golpea», en dibujos: los diez golpes, en los dos idiomas, con sus botones y sus teclas'],
  ['tools/pelota-misiones.mjs', [], /misiones: todo correcto/, 'las misiones de hoy y los logros: tres distintas cada día, que se puedan cumplir y solo una vez'],
  ['tools/pelota-repite.mjs', [], /repite: todo correcto/, 'repetir siempre el mismo golpe no gana el partido: la dejada, una y otra vez, ganaba el 95 % de los tantos (22 dic)'],
  ['tools/pelota-super.mjs', ['30'] /* (30 partidos y no 12: con 12 salen unos 45 súper golpes y uno de más o de menos fuera cruza el 10 %; 23 dic 2026) */, /súper golpe: todo correcto/, 'el súper golpe: se llena en los peloteos largos, sale con el botón y nunca se va fuera'],
  ['tools/reglas-test.mjs', [], /Todo correcto/, 'el reglamento: faltas, pasas, rebote'],
  ['tools/pelota-cortada-cruce.mjs', [], null, 'la cortada cruzada'],
  ['tools/pelota-dejada.mjs', [], null, 'la dejada'],
  ['tools/pelota-frontones-juego.mjs', [], /Todo correcto/, 'el juego en todos los frontones (medidas del reglamento)'],
  ['tools/pelota-estorbo.mjs', [], /Todo correcto/, 'el estorbo entre pelotaris'],
  ['tools/pelota-cualidades.mjs', [], /Todo correcto/, 'las cualidades se notan: con fuerza media o alta, a tope y con la palanca arriba llega al rebote; pegada a la pared el rival falla más; al lento le pillan las dejadas (26 dic: daba «0 de 27» y nadie la pasaba)'],
  ['tools/rival-cabeza.mjs', [], /con cabeza/, 'el rival con pensamiento de juego propio'],
  ['tools/pelota-caras.mjs', [], /caras: todo correcto/, 'nadie sale repetido: ni tu compañero ni un rival con la cara del pelotari con el que juegas (22 dic)'],
  ['tools/aligera-glb.mjs', ['comprueba'], /modelos: sin párpados/, 'los modelos, sin los párpados que el juego no usa: 61 MB de más que el móvil se bajaba (23 dic)'],
  ['tools/pelota-retratos.mjs', [], /retratos: todo correcto/, 'los retratos del marcador y del botillero: centrados y con aire alrededor (23 dic)'],
  ['tools/mide-caras.mjs', ['comprueba'], /caras: todo correcto/, 'todas las caras de los pelotaris, igual de grandes en su círculo (23 dic)'],
  ['tools/pelota-cita.mjs', [], /cita: todo correcto/, 'la cita: el juego y el cuerpo, el mismo instante de golpe; soltando pronto, espera a la pelota (23 dic)'],
  ['tools/pelota-plantada.mjs', [], /plantada: todo correcto/, 'la máquina, plantada para un gancho o una volea, no se va corriendo a por el bote en el último medio segundo (28 dic)'],
  ['tools/pelota-gancho.mjs', [], /gancho: todo correcto/, 'el joystick a la derecha: de aire, gancho; tras el bote, cortada al ancho (22 dic); y del cuadro 5 hacia atrás, ni gancho ni volea (23 dic)'],
  ['tools/hora-partido.mjs', [], /hora: todo correcto/, 'la hora del partido: anochece, pero no amanece; dos o tres horas (22 dic)'],
  ['tools/iconos-iguales.mjs', [], /iconos: todo correcto/, 'los iconos, los mismos en el mando y en el juego; fuera los viejos de madera (22 dic)'],
  ['tools/pelota-botillero.mjs', [], /botillero: todo correcto/, 'el botillero: sin parada entre tantos, una burbuja antes del saque, a cuento y sin repetirse (22 dic)'],
  ['tools/separados.mjs', [], /separados: todo correcto/, 'los dos juegos, cada uno con lo suyo: todo lo que se guarda pasa por clave() (22 dic)'],
  ['tools/oclusion-llano.mjs', [], /mal \[\]/, 'la sombra de los rincones no recorre el llano entero, solo lo que cae en su rejilla: «Tu frontón», un segundo parado en cada elección (2 ene 2027)'],
  ['tools/ligero-dura.mjs', [], /mal \[\]/, 'el partido aligerado de después de un cierre dura 3 días, y 30 si el juego se vuelve a cerrar antes de dos semanas (2 ene 2027)'],
  ['tools/perfiles-fijo.mjs', [], /perfiles: todo correcto/, 'varios perfiles en el mismo aparato: cada uno guarda lo suyo, lo del aparato es de todos y el traspaso lleva la partida del que juega (27 dic)'],
  ['tools/textos-fijos.mjs', [], /textos: todo correcto/, 'palabras que el autor no quiere en los textos del juego: «dispositivo», nunca «aparato» (27 dic)'],
  ['tools/baja-fija.mjs', [], /baja: todo correcto/, 'a toda carrera, la cadera no baja para un golpe más que antes de la 231: la rodilla daba un bote (27 dic)'],
  ['tools/arco-fijo.mjs', [], /arco: todo correcto/, 'la mano, de la pelota a su golpe, por un arco alrededor del hombro y no por una recta que pase a su lado: el brazo daba la vuelta de un latigazo (28 dic)'],
  ['tools/encima-fija.mjs', [], /^encima \[\]$/m, 'qué ventana está encima —Escape, «atrás», el mando—, decidido en un solo sitio (28 dic)'],
  // (28 dic 2026: las pruebas sueltas de las reglas del juego, al día con lo que ha ido pidiendo el autor; sin estar en esta lista se quedaron viejas)
  ['tools/pelota-direccion.mjs', [], /Todo correcto/, 'el joystick manda: de la pared izquierda a la raya, en orden, y la pelota da donde dice la diana'],
  ['tools/pelota-golpe-manual.mjs', [], /Todo correcto/, 'pegar con el botón: a tiempo, pronto y tarde; de aire, volea; con el joystick a la derecha, gancho'],
  ['tools/pelota-potencia.mjs', [], /Todo correcto|0 fallos/, 'más carga, más largo; la cortada y la dejada, por encima de la chapa'],
  ['tools/pelota-energia.mjs', [], /Todo correcto/, 'los golpes caros y esprintar cansan; entre tantos se recupera poco'],
  ['tools/pelota-cansancio.mjs', [], /Todo correcto/, 'los descansos: los pide quien gana el tanto, recuperan energía y se descuentan'],
  ['tools/pelota-saque.mjs', [], /Todo correcto/, 'el saque: desde el 6 y en carrera, y casi nunca es tanto directo'],
  ['tools/pelota-perfil.mjs', [], /Todo correcto/, 'cada pelotari juega más su golpe preferido, el que dice su ficha'],
  ['tools/vuelo-fijo.mjs', [], /vuelo: todo correcto/, 'las cuentas de los golpes, de un salto por el aire: dan lo mismo que paso a paso y ningún fotograma carga con 20.000 (28 dic)'],
  ['tools/estilos-pesados.mjs', [], /estilos pesados: \[\]/, 'ninguna regla de estilo que haga repasar la página entera con cada tanto, rótulo o aviso: la imagen parada de 8 a 20 ms (28 dic)'],
  ['tools/contraste-de-verdad.mjs', [], /contraste de verdad: \[\]/, 'las pruebas que dicen mirar con «Alto contraste», que es como juega el autor, lo encienden de verdad (30 dic)'],
  ['tools/estilos-orden.mjs', [], /orden de estilos \[\]/, 'los estilos, siempre en el mismo orden, se entre por donde se entre: los Ajustes con más hueco si se abrían desde la portada (30 dic)'],
  ['tools/sin-usar.mjs', [], /sin usar \[\]/, 'nada que sobre en src/: ni archivos, ni funciones, ni estilos que no use nadie (30 dic)'],
  ['tools/sede-fija.mjs', [], /sedes: todo correcto/, 'el frontón de cada ronda de un campeonato: cada uno mejor que el anterior, y mejores en segunda y en primera; las ferias, en el suyo (29 dic)'],
  ['tools/suelos-limpios.mjs', [], /^mal \[\]$/m, 'el suelo de alrededor de los frontones, sin restos de la foto aérea: ni manchas ni sombras sueltas (29 dic)'],
  ['tools/parejas-datos.mjs', [], /parejas: todo correcto/, 'el campeonato de Parejas, abierto desde el primer día, con rivales de tu altura y sin parejas en el escalafón, que es de uno en uno (29 dic)'],
  ['tools/torneos-datos.mjs', [], /torneos: todo correcto/, 'los torneos de siempre, abiertos desde el primer día: todos suman para subir a segunda y a primera; y jugar bien da dinero para tu frontón (29 dic)'],
  ['tools/publicado-fijo.mjs', [], /publicado: todo correcto/, 'en public/, solo lo que usa el juego: ni páginas de prueba ni nadie de verdad (30 dic)'],
  ['tools/viejos-fuera.mjs', [], /viejos: todo correcto/, 'los pelotaris antiguos no vuelven, y los 22 de ahora tienen su figura y su modelo, de azul y de rojo (30 dic)'],
  ['tools/tienda-fija.mjs', [], /Todo correcto/, 'la app de las tiendas a la par: leyendas inventadas, versión e identificador'],
  ['tools/verde-fijo.mjs', [], /verde: todo correcto/, 'Herri Pilota en verde: el enchufe puesto, el compilador en su sitio y ningún morado suelto (24 dic)'],
];
const mal = [];
for (const [f, args, bien, que] of PRUEBAS) {
  const t0 = Date.now(), r = spawnSync(process.execPath, [f, ...args], { encoding: 'utf8', timeout: 15 * 60 * 1000, maxBuffer: 64 * 1024 * 1024 });
  const out = (r.stdout || '') + (r.stderr || ''), fallos = (out.match(/^\s*FALLO\b/gm) || []).length;
  const ok = r.status === 0 && !fallos && !/Error:|FALLOS?\s*[:=]\s*[1-9]|MAL:\s*[1-9]/.test(out) && (!bien || bien.test(out));
  console.log(`${ok ? 'OK   ' : 'FALLA'} ${f.replace('tools/', '').padEnd(26)} ${((Date.now() - t0) / 1000).toFixed(0).padStart(4)} s  · ${que}`);
  if (!ok) { mal.push(f); console.log(out.split('\n').filter(l => /FALLO|Error|MAL|sin declarar|fallan?/i.test(l)).slice(0, 8).map(l => '        ' + l.slice(0, 200)).join('\n')); }
}
console.log(mal.length ? `fijos: FALLAN ${mal.length} — ${mal.join(', ')}` : 'fijos: todo correcto');
process.exit(mal.length ? 1 : 0);
