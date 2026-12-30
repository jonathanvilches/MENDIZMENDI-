// LOS ESTILOS DE LAS PANTALLAS, TODOS Y EN SU ORDEN (30 dic 2026, limpieza a fondo). Cuando dos reglas pesan igual manda la hoja que va después, y ese orden salía de en qué
// archivo se pedía cada una: mover un «import» de sitio cambiaba pantallas que no tenían nada que ver. Ahora se decide aquí, y solo aquí. Las de las pantallas que se abren
// sueltas (el vuelo de entrada, el mando, la final) van con ellas; y las que cada pantalla de Herri Pilota pone al abrirse, en ui/estilo.js.
import './ui/motion.css';   // (las curvas y los tiempos del movimiento, los mismos en todo el juego: ui/motion.css)
import './ui/fonts.css';
import './hub/hub.css';
import './ui/sport.css';
import './ui/infocard.css';
import 'virtual:tema-verde.css';   // (el verde de Herri Pilota: las variables de cada color, solo con <html class="verde">; tools/tema-vite.mjs)
import './ui/cinetica.css';
import './ui/pausa-pueblo.css';   // (la pausa del pueblo con el diseño de las pantallas de juego)
import './hub/ventajas.css';
import './hub/didactico.css';
import './hub/fichas.css';
import './hub/inicio.css';
import './hub/galeria.css';
import './hub/consola.css';
import './hub/identidad.css';   // (la última hoja del menú: la identidad común manda sobre las demás)
import './ui/neon.css';   // (el borde de neón de los rótulos y las tarjetas, encima de todo: ui/neon.css)
import './ui/sinCajas.css';   // (las ventanas sin caja, sobre el fondo oscurecido: ui/sinCajas.css, el autor, 26 nov)
import './ui/cartas.css';
import './hub/pantalla-hub.css';   // (la pantalla de juego en el menú, sus secciones y Cómo jugar: la última, manda sobre las de arriba)
import './hub/torneos.css';   // (Torneos: las dos cartas de foto entera, la de pelota con una portada de los pelotaris nuevos)
import './hub/ajustes.css';   // (Perfil y Ajustes en tarjetas por tema, y Elige frontón con cartas de foto)
import './hub/barra-inicio.css';
import './hub/progreso.css';   // (Tu progreso: el panel de control de la partida)
import './ui/rotulo.css';
import './ui/saltar.css';   // («Saltar», el mismo botón en todos los pasos: ui/saltar.js)
import './ui/cartel.css';   // (el lienzo de las pantallas del partido: pelota/cartel.js)
import './ui/comienzo.css';   // (la carga, la ventana de antes, el material y el sorteo: pelota/comienzo.js)
import './ui/finPartido.css';   // (el final del partido: pelota/finPartido.js)
