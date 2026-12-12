# Coordinación entre ventanas

Lo lee y lo actualiza cada ventana de Claude antes de empezar y antes de subir (ver `CLAUDE.md`). Corto y al día: lo que
ya no vale, se borra.

## Quién lleva qué

| Ventana | Lleva | Archivos suyos |
| --- | --- | --- |
| **Principal** (coordinación) | Juntar lo de todas, compilar y publicar la web; las cartas animadas y el rediseño de las pantallas del menú (Cómo jugar, pausa, menú y Torneos); las voces, de momento solo Otsagabia (el autor, 18 nov) | `docs/`, la rama `main`, `CLAUDE.md`, `COORDINACION.md`, `src/assets/voz/`, `src/game/vozVecinos.js`, `src/assets/frontones*/`, `src/ui/pantalla.js`, `public/videos/figuras/` |
| **Pelota · interfaz** (rótulos, animaciones de texto, carruseles, pantallas de frontón) | Todo lo que se ve encima del partido y los menús de pelota | `src/pelota/hud.js`, `src/pelota/vs.js`, `src/pelota/ficha.js`, `src/game/torneo.js`, `src/game/carrusel3d.js`, `entrega/interfaz-pelota/` |
| **Pelota · personajes** (los 10 pelotaris de siempre, público, jueces, vecinos del mismo estilo). **Desde el 2 dic, además, coordina todo** (el autor: «tú te encargas de coordinar todo»): junta, compila y publica, y si hace falta toca los archivos de otras | Modelos 3D y cómo se mueven | `src/actors/`, `src/assets/meshy*/`, `src/assets/chicas/`, `tools/blender/`, `tools/meshy-*`, `tools/chicas/` |
| **Otsagabia · locución** | Cerrada. Solo retoques de voces de Otsagabia si el autor los pide | `src/assets/voz/vecinos/ochagavia/`, `entrega/voces-ochagavia-pendientes.md` |
| **Auditoría · optimización** (24 nov, el autor: «auditoría completa para borrar archivos antiguos, mejorar texturas, lógica, identidad visual… que vaya más deprisa, que no se pare», y el código ordenado y el repositorio listo para pasarlo a un motor como Unity) | Medir y quitar parones, errores y peso; limpiar archivos viejos; ordenar el código y documentar cómo portarlo. En archivos de otras ventanas solo pide cambios aquí | `tools/auditoria-*`, `PORTAR.md`, `tools/exportar-*`, `tools/exportar/`, `exportar/`, `tools/trailer/`, `unity/` (el proyecto de Unity y su paquete), `.github/workflows/exportar-datos.yml`, `PRIVACIDAD.md`, `public/api/informe.js`, `README.md` (el mapa del repositorio para programadores) |
| Pelotaris nuevos de Meshy | **Parado** por el autor el 18 nov. Estado y cómo retomarlo: `investigacion/pelotaris-nuevos/LEEME.md` | `investigacion/pelotaris-nuevos/` |

## Listo para publicar

Lo que está en `master` y todavía no se ve en la web. Lo añade quien lo sube; lo borra quien publica.

## Peticiones entre ventanas

- **Aviso de Pelota · personajes (coordina) a Pelota · interfaz** (12 dic; el autor: «Revisa todo al detalle»). REVISIÓN DE CERCA DE LOS 16 PELOTARIS NUEVOS Y DE LAS OCHO PORTADAS. Tres arreglos: (1) a GARAZI (`pelotari_nuevo_chica4`) Meshy le había pintado de verde oliva el rizo de la frente: ahora es castaño; (2) a IÑIGO (`chico2`, «Tu pelotari») le salían de color carne tres puntas del pelo: ahora son del color del pelo. Los dos con `tools/pelotari-retoque-pelo.mjs` (nuevo), que repinta esos puntos en la textura de la cabeza antes de montarla; los nombres van en `RETOQUE_PELO` de `tools/pelotari-de-plantilla.sh`, así que sale solo al volver a montarlos. Solo cambian sus seis archivos de modelo cada uno; ni huesos ni altura. (3) En la portada de El Circuito (`src/assets/pelota/fondos/…/valles.webp`, los cuatro tamaños) las zapatillas de Xabier tenían la suela y unas rayas azules: ahora son blancas. Nada de código del juego. (4) La figura de carta de IÑAKI (`figura-pelotari-chico1.webp` y `-rojo.webp`) tenía la camiseta más oscura que las demás: igualada a mano, azul y colorada. Lo que queda apuntado sin arreglar (hace falta saldo de Meshy): Ane y Amaia salen serias en 3D. `investigacion/pelotaris-nuevos/FICHA-PELOTARI.md` («Mechones y puntas de otro color») y `PORTADAS.md` («Mirar también los pies»).
- **Aviso de Pelota · personajes (coordina) a quien lleve `src/game/fronton.js`** (12 dic; el autor: «los movimientos de los brazos de los jueces actuales se quedan con el brazo derecho hacia arriba. Y no funcionan así»). EL BRAZO DEL JUEZ SE QUEDABA ARRIBA PARA SIEMPRE: los gestos (`brazoJuez`, `indicaJuez`, `lanzaJuez`, `sostieneJuez`) giran el brazo encima de lo que deja la animación, pero el reposo de estos modelos no mueve esos huesos en cada fotograma, y lo girado seguía puesto al acabar (medido: la mano, 47 cm por encima del hombro tres segundos después de la falta; el del marcador, señalándolo). Ahora `reposaBrazo(j)` devuelve brazo y antebrazo a como los dejó la animación antes de los gestos y `anotaBrazo(j)` apunta cómo quedan después (en el bucle de cada fotograma, alrededor de los cuatro gestos). Y el gesto, más corto y de persona: `ALZA` de 2,2 a 1 s (sube en 0,2, aguanta 0,4 y baja), con el brazo algo abierto y adelantado y el codo un poco doblado; `INDICA` (señalar el marcador), de 2,1 a 1,5 s.
- **Aviso de Pelota · personajes (coordina) a Pelota · interfaz** (12 dic; el autor: «generas el nuevo pelotari… lo añades al videojuego y cambias donde salga toda su imagen»). LAS PORTADAS DEL MENÚ DE PELOTA, CON LOS PELOTARIS NUEVOS: en ocho de las veinte de `src/assets/pelota/fondos/` (`valles` —El Circuito—, `libre`, `frontones`, `retos`, `promesas`, `camara`, `coleccion` y `mano`) el pelotari de dentro ya es el nuevo del mismo nombre; el frontón, píxel a píxel como estaba (`tools/portada-pelotari.py`; el método y cuáles faltan, en `investigacion/pelotaris-nuevos/PORTADAS.md`). `src/game/torneo.js`: solo cambian sus números en `FIGURA` (el adulto es más alto: la cabeza queda más arriba). Las otras doce (Parejas, Cuatro y medio, Trinquete, Gran Txapela, las ferias…) siguen con el de antes hasta que haya créditos de Higgsfield (2 por portada).
- **Aviso de Pelota · personajes (coordina) a Pelota · interfaz** (12 dic). Tres pelotaris más de la plantilla con su modelo nuevo: Jokin (`pelotari_nuevo_chico8`), Nahia (`chica9`) y Miren (`chica10`). `src/pelota/estiloPelotari.js`: `DE_PLANTILLA` y `NUEVOS` los llevan; sus figuras de carta, en la carpeta (se registran solas). `src/actors/glbChar.js`: `NUEVOS_COMO_RIZOS` y `MESHY_H`. Quedan seis sin modelo (Julen, Ekaitz, Asier, Nerea, y Leire y Uxue por repetir: `chica7` y `chica8`): tienen ya la lámina y la figura de carta hechas (`investigacion/pelotaris-nuevos/laminas/` y `figuras/*-verde.png`), a falta de créditos de Meshy para el 3D.
- **Aviso de Pelota · personajes (coordina) a Pelota · interfaz** (12 dic). Seis pelotaris más de la plantilla con su modelo nuevo: Ander (`pelotari_nuevo_chico4`), Mikel (`chico5`), Aitor (`chico6`), Xabier (`chico7`), Amaia (`chica5`) e Irati (`chica6`). `src/pelota/estiloPelotari.js`: `DE_PLANTILLA` y `NUEVOS` los llevan; sus figuras de carta, en la carpeta (se registran solas). `src/actors/glbChar.js`: `NUEVOS_COMO_RIZOS` y `MESHY_H`. Leire y Uxue, hechas también, NO entran: su modelo de Meshy salió con manchas en la cara y hay que repetirlo (`chica7` y `chica8` quedan para ellas).
- **Aviso de Pelota · personajes (coordina) a Pelota · interfaz** (12 dic; el autor: «generas el nuevo pelotari… lo añades al videojuego y cambias donde salga toda su imagen, en la card, en diferentes paneles, animaciones»). Entran Iñigo, Unai, Oihana y Garazi con su modelo nuevo. IÑIGO ES «TU PELOTARI»: en la plantilla es el protagonista y no sale de rival, así que su modelo y su figura nuevos salen con la carta «Tu pelotari». `src/pelota/estiloPelotari.js`: `FIGURAS` se llena sola con los archivos `figura-pelotari-<modelo>[-rojo].webp` de la carpeta; `DE_PLANTILLA` y `NUEVOS` llevan los cuatro; `modoTuyo()`/`ponModoTuyo()` ('rizos': las cartas «Nuevo», el de rizos te llames como te llames; 'aspecto': la carta «Tu pelotari», el pelotari de la plantilla que es tu aspecto, si ya tiene modelo nuevo), `tuAspectoNuevo()`, y `figuraNuevo(color, nombre, tuyo, modo)` con un cuarto parámetro para pedir la tuya de una de las dos maneras. `src/ui/pelotariFig.js`: `tuAspectoId()` y `esTuNombre()` (lo que antes hacía `figId` por dentro), y la figura de tu nombre es la nueva de tu aspecto cuando juegas con «Tu pelotari». `src/game/torneo.js` («Elige tu pelotari»): la carta «Tu pelotari» lleva la figura nueva de tu aspecto y al elegirla se juega con los nuevos; las cartas «Nuevo» piden la del de rizos. `src/actors/glbChar.js`: `NUEVOS_COMO_RIZOS`, `CUELLO_MENOS` y `MESHY_H` con los cuatro.
- **Aviso de Pelota · personajes (coordina) a Pelota · interfaz** (12 dic; el autor: «la ilustración cuando hacemos un tanto… no están las animaciones actualizadas con las nuevas ilustraciones»; «cuando hacen un poco de float… el final de la cabeza se corta»; «en la versión escritorio… las características de cada jugador dentro de la card es como si se salieran»). `src/pelota/match.js`: en el rótulo del tanto (`hud.tanto`), con los pelotaris nuevos la figura es `figuraNuevo(color, nombre, tuyo)`, no `pelotariFig`. `src/ui/sport.css`: la figura de la carta respira desde la cabeza (`transform-origin: 50% 0`) y empieza un 2 % más abajo, para que el borde no le corte el pelo; el pie de la carta, a `.2` del ancho por abajo. `src/ui/sinCajas.css`: la cifra de las cualidades, de `.105` a `.088` del ancho de la carta (con `.105` las tres filas no cabían y la última caía sobre la punta del escudo; se veía sobre todo en El Circuito a 1280, 1920 y 2560 de ancho). Queda por repasar el resto de pantallas que aún pintan la figura antigua con `pelotariFig` (menú Jugar, liguilla, colección).
- **Aviso de Pelota · personajes (coordina) a Pelota · interfaz** (12 dic). Maialen, de la plantilla, con su modelo nuevo (el autor: «De momento seguimos generando más pelotaris»). `src/pelota/estiloPelotari.js`: `DE_PLANTILLA` lleva también Maialen → `pelotari_nuevo_chica2`; `NUEVOS.chica`, la segunda chica; `FIGURAS`, sus dos figuras de carta (`figura-pelotari-chica2.webp` y `-rojo.webp`, hechas con `tools/pelotari-figura.mjs`).
- **Aviso de Pelota · personajes (coordina) a Pelota · interfaz** (10 dic, noche). Cada pelotari de la plantilla, con su modelo nuevo en cuanto lo tiene (el autor: «para Herri Pilota serán todos los jugadores nuevos… súbelos a pelotaris para que se puedan elegir»). `src/pelota/estiloPelotari.js`: `DE_PLANTILLA` (nombre de la plantilla → modelo; hoy Ane → `pelotari_nuevo_chica1` e Iñaki → `pelotari_nuevo_chico1`), `tieneModeloNuevo(nombre)`, `eligeNuevo` mira primero el nombre y `figuraNuevo(color, nombre, tuyo)` da la figura del elegido. Las figuras de Ane e Iñaki son ya las ilustradas con los brazos cruzados, como la del de rizos. `src/game/torneo.js`: en «Elige tu pelotari» las cartas de la plantilla con modelo llevan su figura nueva (`img`) y, al elegirlas, `ponEstilo('nuevo')`; en el panel del torneo y en El Circuito, `nvC`/`nuevos` valen también con un elegido que tiene modelo, y la carta tuya pide `figuraNuevo(cYo, yp.name, true)`.
- **Aviso de Pelota · personajes (coordina) a Pelota · interfaz** (10 dic, noche). `src/pelota/estiloPelotari.js`: `NUEVOS.chico` lleva también el segundo chico (`pelotari_nuevo_chico1`), hecho con el cuerpo del de rizos y su cabeza, y `FIGURAS` su figura de carta.
- **Aviso de Pelota · personajes (coordina) a Pelota · interfaz** (10 dic, noche; el autor: «Pues ya lo tienes… añade esta chica y todos los
  jueces ya al juego»; «Añadimos también su tarjeta, su card, con su nombre y todo»). `src/pelota/estiloPelotari.js`: `NUEVOS.chica` lleva la
  chica nueva (`pelotari_nuevo_chica1`, hecha con el cuerpo del de rizos y solo su cabeza: `tools/pelotari-cabeza.mjs`) y `PARADOS` pasa a
  `false`; `FIGURAS` tiene su figura de carta (provisional, sacada del 3D) y `figuraNuevo` da la de la chica a las pelotaris chicas, por su
  nombre (`pelotariGirl`), como el partido.
- **Aviso de Pelota · personajes (coordina) a quien lleve `src/game/fronton.js`** (10 dic, noche; el autor: «los pelotaris son más grandes que
  los jueces… Todos tienen que tener el mismo tamaño, la misma perspectiva y la misma escala»). Los tres jueces, a `ALTO_JUEZ` (1,812, la del
  pelotari nuevo); antes, 1,76 y 1,70.
- **Aviso de Pelota · personajes (coordina) a quien lleve `src/game/fronton.js`** (10 dic; el autor: «uno de los jueces se gira hasta el
  marcador e indica hacia qué color va el tanto, si es hacia el rojo o hacia el azul»). `senalaJuez` recibe ahora el color del que gana
  el tanto y la cancha (`colors[e.winner]`, `fronton.court`). El juez más cercano al frontis, cuando acaba la señal de falta, se vuelve
  hacia el marcador (`j.mira`) y lo señala unos 2 s con el brazo derecho estirado hacia la fila de ese color, entre 12° y 36° sobre la horizontal
  y algo abierto hacia su lado, para que no le cruce la cara (`indicaJuez`, `INDICA`). Los azules van arriba y los colorados abajo. La señal de falta (`brazoJuez`) sigue igual.
- **Aviso de Pelota · personajes (coordina) a Pelota · interfaz** (10 dic; el autor, con dos capturas del iPhone: «Las imágenes salen
  descuadradas en las tarjetas y en la pantalla principal quiero eliminar esos bloques de leyendas y demás»). `web/pilota.js`: fuera de la
  portada los cuatro accesos (Campeonatos, Frontones, Leyendas, Retos: `hp-accesos`, sus imágenes, su CSS y su manejador); en vertical, el
  pie de la cabecera baja con el margen de seguridad. `ui/sport.css`, `.gx-card .gx-fig > img.pf`: la figura de la carta con ancho y
  posición explícitos, sin `translateX(-50%)` —Safari congelaba el desplazamiento a ancho 0 si la animación de respirar empezaba antes de
  cargar la imagen, y la figura salía media carta a la derecha—. En Chromium, la misma posición al píxel; en WebKit no se ha podido probar.
- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (10 dic; el autor: «la postura de volea, que veo que a veces le cuesta
  entrar el movimiento de volea»). Medido con un jugador de joystick (pelota cayendo hacia ti): el golpe que se preparaba no era el que
  salía —sotamanos a 1,2 m y voleas a la altura de la rodilla—. `game.js`, `contactoEn`: para ti, de aire, el contacto es donde la pelota
  pasa más cerca de ti (como `idealIn` v), no donde entra en tu alcance —en una pelota que cae, el primero estaba a 2,3 m y el golpe se
  daba a 1,2—; y ya a mano, tampoco la de ahora (`tuAire`). `match.js`: la volea y la sotamano de aire solo valen la una por la otra cerca
  de la altura que las separa —en la preparación (`prepAnt`, a menos de 15 cm de 1 m) y en `swingAnim` (de 0,75 a 1,25 m)—. La máquina
  no cambia (su contacto ya era el de `aireDe`/`mejorLuego`).
- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (10 dic; el autor: «No está bien cómo salen los jueces con los pelotaris.
  Salen todos en fila. Juez, pelotari, juez, pelotari. No se juntan de repente todos, no. Van andando todos y se paran en el centro»; su
  vídeo del 9 dic, `490a47bb…mov`). `match.js`, `empiezaCere`: la fila —juez del 7, pelotari azul (y su compañero), juez de la chapa,
  colorado— sale del fondo, 8 m por detrás de su sitio (`CERE.fila`), a 1,1 m uno de otro (`CERE.sep`), por la misma línea en la que se
  paran; `camCere` los sigue de lado mientras vienen; `manoChapa`, la mano del juez de en medio. `fronton.js`, `juecesCere('va')`: con
  `desde`, el juez sale de ahí (ya de cara adonde va) y anda al paso `v` de los pelotaris (`paseoJuez`, `P.v`); vuelve a su silla como antes.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (10 dic; el autor: «Cuando la pelota está en la pared, yo no veo que el
  jugador golpee con la mano izquierda. Tampoco veo que haga ganchos con la mano izquierda. Si la pelota va hacia la pared, golpeamos con
  la mano izquierda. Eso es una regla que tiene que ser sí o sí»). `game.js`: `PARED_IZQ = 1.8` y `enPared(x)` (no en la plaza); el golpe
  «pared» del repertorio, pegado a la pared de verdad (`y` 0,32-0,62: con `y` 0,2 entraba en la dos paredes de `strike` —`rawX < -0.7 &&
  aim.y < 0.3`— y botaba a 7 m de la pared) y con más peso; `AIRE.p` 0,42, `AIRE.gancho` 0,72 y `AIRE.pared` 0,75 (`aireDe`: la que viene
  alta por la pared antes del bote, de aire tres de cada cuatro y de gancho nueve de diez); y de aire nunca encima del otro (`libre` en
  `interceptFor`: con más juego de aire, `tools/pelota-estorbo.mjs` pasaba de 0,4 % a 2,1 %; ahora 0,7 %). Medido sin gráficos (12 partidos): los
  golpes a menos de 1,5 m de la pared pasan del 5 % al 20 % y los ganchos del 5 % al 7,6 % (un tercio junto a la pared). `match.js`: `golpeDe` con la izquierda en la pared
  sí o sí; la cortada allí, golpe de izquierda (no hay cortada de izquierda); `swingAnim` y `prepAnt` nunca se quedan con lo de la derecha en
  la pared. Comprobado en el juego: 2.160 de 2.160 casos junto a la pared, con la izquierda.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (10 dic; el autor: «revisa los golpes y cuando se prepara el pelotari para
  golpear. Y si sigue el joystick exactamente. Y que el pelotari intuya el movimiento para colocarse y preparar el golpe. Y que la pelota
  toque la mano al golpear. Toque los tacos»). Medido con un jugador de joystick (un partido sin piloto: va con la palanca a la pelota,
  carga, apunta y suelta). `game.js`: fuera la ayuda que torcía tu carrera hacia la pelota (`AYUDA_GIRO = 0`; hasta 7° en normal y 17° en
  iniciación): el pelotari va exactamente adonde apunta el joystick (error mediano 0,0-0,1°, respuesta en 0,1 s). `match.js`: el golpe se
  decide de cara al frontis (`armaPara`, `st.arma` y `swingAnim` con `yaw: Math.PI`, no el giro de la carrera) y con la carrera de solo
  0,35 s por delante; sin pulsar, se coloca también con `interceptFor` si aún no la tiene a tiro (`coloca` con `tcC`); lo preparado se
  mantiene mientras sea la misma jugada (`prepAnt`, mismas familias que `swingAnim`) salvo que la pelota se vaya al otro lado (40-70 cm); y
  en `swingAnim`, `otroLado` pasa de 25 a 40 cm. `glbChar.js` (mío): `pegaAMano` apoya la pelota en el taco de la palma —si lo primero que
  tocaba era un dedo, la corre hacia la muñeca—.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (10 dic, madrugada; el autor: «Haz auditoría general y corrección de
  errores»). `match.js`, el giro del cuerpo (`yaw`): si le toca y la pelota le llega en menos de 0,55 s (`contactoEn(who, 0.6)`,
  guardando y devolviendo `contactoP`), ya no corre de espaldas ni de lado (`P.atras` / `P.corre`): se planta de cara al frontis para
  pegar. Medido con `tools/pelota-golpe-mano.mjs` (SEED=7): el rival daba voleas corriendo hacia el fondo de espaldas, con la pelota a
  su espalda y la mano a 1,9 m de ella. Y en `swingAnim`, el golpe preparado no se mantiene si la pelota queda a más de 25 cm del lado
  de la otra mano (`otroLado`). `torneo.js`, el móvil de pie: `.pm-top-bar` con `flex:none` (la tarjeta de «Continuar» tapaba las
  pestañas a 390×844), el frontón sin rótulo hasta 440 px, y `.pm-fila>.pm-c` nunca más ancha que la pantalla (la carta de Frontones
  salía de 421 px en 390 y se cortaban sus rótulos). En horizontal y en el ordenador, igual que antes.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego y a quien lleve web/** (9 dic, noche; el autor: «he terminado un
  campeonato y se me ha reiniciado el juego»; «nos la pasa… como si la pelota saliera disparada de la mano… que haga un balanceo con
  el brazo»). `web/update.js`: la recarga sola por versión nueva ya no salta con la tarjeta de campeón (`.champ`) ni otra pantalla
  encima, ni con un partido o en los 2 min siguientes, y espera 30 s sin tocar (antes 6): era el «reinicio». `game.js`: `RITO_PIERDE`
  con `balanceo` y `llega` (úsalo en vez de `pasa + vuelo`) y la fase nueva `'balancea'` en `ritoPierdeEn`. `match.js`: `paseIK` (el
  brazo del que pasa: atrás y adelante como un péndulo, la suelta a la cintura), el que pasa de pie y suelto (`ritoDePie`), arco del
  pase más bajo, y el vigía del final (`vig.fin`) a cero al acabar el apretón (cortaba el baile y los mejores tantos).

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (9 dic, noche; el autor: «no está la presentación de los jugadores y
  el lanzamiento de la chapa con los jueces»; «al final del partido los jugadores no se dan la mano»; «saca directamente y no puedo
  dirigir el saque»; «tarda mucho entre tanto y tanto…»; «le cuesta mucho golpear con el brazo izquierdo… de la mitad hacia la
  izquierda»; y del cuello, «movimientos un poco extraños… demasiado largo»). Toqué `match.js`, `game.js` y `fronton.js`:
  - `match.js`: **ceremonia de salida** antes del sorteo (`empiezaCere`/`pasoCere`/`vuelveCere`/`finCere`, `this.cere`, `CERE`): los
    dos pelotaris y los jueces del 4 y del 7 van andando al centro, saludan, el del 4 enseña la chapa en su mano (`chapa.enMano`) y la
    echa; después cada uno vuelve andando y empieza el saque. **Apretón de manos al final** (`manosFin`/`pasoManos`/`manoIK`/`camManos`,
    `MANOS`): `finPartido` llama antes a `manosFin` y el resto pasó a `finPartido2`; mano de canto, palmas juntas, dedos `apreton`
    (`dedos.js`) y saludo del que gana. `st.apreton` y `saluda` admite un id. El vigía `sale` y el del final saben de las dos.
    Giro de los pelotaris yendo a su sitio: de cara adonde van (`S.v`, `P.speed`), sin el giro del ritual mientras andan.
  - `game.js`: `quiereGancho`/`GANCHO_PARED` (gancho de izquierda también con la pelota cerca de la pared izquierda), `MANO_MITAD`
    (`manoDe`: mitad izquierda, izquierda). **Saque**: con pase del rival o del juez, lo pulsado antes de tener la pelota no se guarda
    (`saquePend`) y el saque automático cuenta desde que la tienes (`enManoT`, 10 s). **Entre tantos más ágil**: `RITO_PIERDE`,
    `RITO_SAQUE`, `VUELTA_TANTO` y la pausa del tanto (2,1 → 1,7 s) más cortos.
  - `fronton.js`: los jueces andan (`paseoJuez`), enseñan la chapa (`sostieneJuez`) y `match.juecesCere(que, a)` para la ceremonia.
  - `glbChar.js`: el cuello 6 mm más corto (`CUELLO_MENOS`), miradas de entre tantos más tranquilas y topes de giro algo menores.
  Si tocáis algo de esto, avisad.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (9 dic, noche; el autor: «aplica todos los cambios… que el botillero
  se acerque a hablar, que pelotee y le pase la pelota al jugador antes del saque… al otro juego, al Erris… quitando todas las
  modificaciones que hemos hecho en el personaje»). En `match.js`, el saque como en la tele ya no depende del cuerpo nuevo: los dos
  botes y la carrerilla (`ritoDe`), el ritual del que ha perdido el tanto (`ritoPierde`: bota la pelota y se la pasa al que saca,
  con su plano de cerca) y el pase del juez (`g.pase`) van con cualquier pelotari GLB, también los de estilo explorador de
  Herrizherri: `conRito(who)` en vez de `nuevoDe(who)` en esos sitios (`window.__ritoSoloNuevo` lo deja como antes). Lo del cuerpo
  sigue con `nuevoDe` (alturas de los golpes en `golpeDe`, `CAM_NUEVO`). Los botilleros, su charla y la presentación ya eran de los
  dos juegos. Si tocáis el saque, avisad.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego y a quien lleve torneo.js, web/ y mando/** (9 dic, noche; el autor:
  «no tenemos puesto una sección de ajustes… el móvil como mando… Y la de pelota en casa»; «no me gusta nada la pantalla de jugar…
  se quedan libres como cuadrículas… las imágenes no están bien centradas»; «intenta que cuadren los módulos… Se monta el texto, que
  es algo que odio»; «si abrimos la aplicación desde el móvil no hace falta que aparezca el mando móvil»). He tocado:
  `torneo.js`, el menú de pelota (estilo D): el mosaico de «Jugar» con bloques iguales (seis en 3×2; de pie, 2 columnas; el de
  «Campeonatos» solo si hace falta para llenar la rejilla; ocho, en 4 columnas), el texto de cada bloque en una línea, y el encuadre
  del pelotari medido en cada bloque con su tamaño de verdad (`encuadra`, con `ResizeObserver`: los pies, justo encima del texto); el
  bloque de entrenamiento se llama «Entreno» y pone «Quedan N hoy»; y, solo en Herri Pilota (`HP_APP`), la rueda de Ajustes y, en el
  ordenador (`HP_MANDO`), el botón del móvil como mando, arriba a la derecha. NUEVO `web/pilotaAjustes.js`: los Ajustes de Herri
  Pilota (el mando, solo en el ordenador; sonido y comentaristas; idioma, repeticiones e instalar; calidad, textos grandes y
  contraste), guardados donde los de Herrizherri. `web/pilota.js`: la rueda en la portada, «Móvil como mando» junto a «Jugar» en el
  ordenador, el móvil de siempre que se conecta solo y la pregunta «¿Juegas con el móvil de mando?» una vez. `mando/mando.js`: el QR
  usa `document.baseURI` (desde herri-pilota/ llevaba a herri-pilota/mando/, que no existe) y `.mnd-ov` sube a z-index 30200
  (salía debajo de los menús de pelota, a 30000).

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (9 dic, noche; el autor: «la pelota tiene que golpear directamente en el
  taco. No puede haber ningún milímetro de distancia»; «la posición del golpeo y la posición de la palma de la mano con respecto al frontón
  es diferente en cada golpeo»). He tocado `match.js`, solo lo de la pelota en la mano: `IMAN`, `aTaco`, `bolaALaMano`, `bolaRepe` (en la
  repetición, la pelota pegada al taco en cada imagen del golpe y entera mientras dura esa imagen), `record` (marca del golpe `g`, y la
  pelota del saque `bd`/`es`), `golpeEn[who].s` (hacia dónde sale la pelota, en el mundo) y `st.sale`/`st.saleK` para el cuerpo
  (glbChar.js, `manoObj`: la palma mira hacia donde sale). Y, del juego, la MANO (el autor: «si yo redirijo el joystick hacia la derecha y
  voy de volea… se tiene que armar el brazo izquierdo… todas las pelotas que van hacia la derecha normalmente van a ser con la izquierda…
  Y todas las pelotas que están en la pared izquierda se golpean con el brazo izquierdo»): `game.js` `pideIzquierda(aim)` (joystick o
  plan hacia la derecha), `aimDe(who)` y `this.aimVivo` (lo que apuntas mientras mantienes el botón), y en `interceptFor` el pelotari se
  coloca con la pelota a su izquierda cuando apunta a la derecha; en `match.js`, `golpeQue` (con la izquierda si `pideIzquierda`; la
  cortada, con la derecha), `swingAnim` (le pasa la puntería) y `st.arma`. El autor matizó: «Sí que puedes hacer golpes con la derecha que
  vayan al ancho, pero bueno, la mayoría de veces utilizarás la izquierda»: `game.js` `IZQ_ANCHO` (0,8) e `izquierdaAncho(who, aim)` (tú,
  siempre que apuntas a la derecha; la máquina, 8 de cada 10), y en `golpeQue` si la pelota queda a más de 45 cm a tu derecha pega la
  derecha igualmente. Si tocáis esas funciones, avisad.

- **Aviso de Pelota · personajes (coordina)** (9 dic, noche): el SEGUNDO CHICO (`pelotari_nuevo2`) ya NO está (el autor: «No me gusta el nuevo
  pelotari… Prefiero el que teníamos antes»). Lo que se añadió para él se queda, porque servirá para los pelotaris nuevos que vengan con el
  cuerpo del de rizos: `modeloNuevo(color, chica, nombre, tuyo)` y `figuraNuevo(color, nombre, tuyo)` en `pelota/estiloPelotari.js`, y los
  nombres pasados en `match.js`, `torneo.js`, `fronton.js` y `townDeportes.js`. Con un solo chico, todos salen con él.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego y a quien lleve torneo.js** (9 dic, tarde; el autor: «intentaríamos
  modificar para tener diferentes pelotaris, para que no sean todos iguales»; «si ves que hay gestos como el de beber agua que están
  comprometidos… lo eliminamos»). Hay un SEGUNDO CHICO NUEVO (`pelotari_nuevo2` y `pelotari_nuevo2_rojo`: moreno, camiseta de Baiko,
  mismo esqueleto y movimientos que el primero). En `pelota/estiloPelotari.js`, `modeloNuevo(color, chica, nombre, tuyo)` y
  `figuraNuevo(color, nombre, tuyo)`: el tuyo siempre el primero; los demás, entre los otros, por su nombre (sin la coma ni la inicial
  añadida), para que su modelo y su carta coincidan. Cambiado en `src/pelota/match.js` (`cartaDe`: `figuraNuevo(color, p.name, !!p.you)`;
  y `BEBE_DESCANSO = false`: sin el trago en el descanso), `src/game/torneo.js` (las cartas del rival, con su nombre y `false`),
  `src/game/fronton.js` (`rigPelotari(…, tuyo)`, `true` en las dos llamadas del tuyo) y `src/game/townDeportes.js` (`figN`). Si añadís
  otra carta de un pelotari nuevo, pasad su nombre a `figuraNuevo`.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (9 dic, mediodía; el autor, con el pelotari de antes ya de vuelta:
  «Ajusta como corre. Como bebe agua. Movimientos involuntarios. Cuando se sienta hace movimientos raros. Revisa todo»). En
  `src/pelota/match.js`: `BEBE_DESCANSO = true` otra vez, ahora con el trago hecho en `glbChar.js` (`bebe`, `beberPost`): sentado,
  `side.rig.sienta(!!ch)` (sin los gestos de pie de entre tantos en la silla), `char.conBotella` mientras está sentado y un trago por
  descanso (tú a 1,3 s, el rival a 2,8), y `beberPost()` justo después de `posturaSentado`. Junto a `P.corre`, `P.atras`: corriendo
  hacia el fondo a más de 3 m/s se da la vuelta y corre de cara (hasta bajar de 2,2); antes corría de espaldas a más de 5 m/s. Y la
  pelota, oculta mientras están sentados en el descanso (se quedaba flotando a la altura de las cabezas).

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (9 dic, mañana; el autor: «cuando bebe agua hace movimientos muy
  raros, cuando se sienta hace movimientos muy raros»). En `src/pelota/match.js`, el beber sentado en el descanso queda parado con
  `BEBE_DESCANSO = false` (arriba del archivo); lo demás del descanso, como estaba.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (9 dic, noche). En el descanso, sentado, el pelotari base bebe de
  su botella: `src/pelota/match.js`, junto a `D.w[who]`, `doAct('bebeSentado')` una vez por descanso (tú al segundo, el rival a
  los 2,2 s), y en el bloque de sentados `D.brazos[who]`, que baja a 0 mientras bebe y vuelve a 1 al acabar; se lo pasa a
  `posturaSentado` (`src/pelota/botillero.js`) como `brazos`, que suelta los antebrazos de los muslos en esa medida.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (9 dic; el autor: «ampliar la cámara cuando el rival está peloteando
  la pelota antes de dárnosla a nosotros para el saque… luego ya iniciamos el saque»). En `src/pelota/match.js`, junto a `saqueRv`:
  `ritoRv` (con `ritoInfo()`: sacas tú y el rival bota y te la pasa) pone un plano de tres cuartos a su lado mientras la bota, que
  sigue la pelota en el pase y corta a la cámara de juego al recogerla; `detras`, `camFija` y `enPlano` lo respetan.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (8 dic, noche; el autor: «da la sensación de que no toca la mano…
  va un poco lenta la velocidad en la que sale de la mano»). En `src/pelota/match.js`: `this.tj`, el reloj del juego (no corre en la
  `parada`); `golpeEn[who].tj`; `bolaDeLaMano` cuenta con él, dura `IMAN.dura` 0,09 s, cae como (1−u)² y quita la parte del arrastre
  que va en el sentido de la pelota; la `parada` del pelotazo a tope es ahora `dt = 0` (0,06 s el tuyo, 0,04 el rival).

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (8 dic, noche; el autor: «Cuando van a sacar, la pelota la coge el que
  ha perdido el tanto y pelotea varias veces contra el suelo. Luego se la pasa a la persona que va a hacer el saque»; «El que va a
  restar el saque mira la pelota y hace un par de peloteos y se la pasa al que va a sacar»; «la recogida siempre es con una mano»).
  En `src/pelota/game.js`: `RITO_PIERDE`, `ritoPierdeEn` y `quienBota()`; en `serveWait`, con el ritual (`ritoPierde`, que pone
  match.js: mano a mano, sin herramienta y con los dos pelotaris nuevos), el que saca no tiene la pelota hasta que se la pasan
  (`enMano`): el saque pedido antes espera (`saquePend`) y la máquina saca 0,6 s después de recibirla. En `src/pelota/match.js`:
  `ritoInfo`, el que resta la mira, la bota dos veces y se la pasa en un arco suave; el que saca se vuelve, la recoge con la derecha y
  saca; sin el juez ni los botes del que saca, y siempre con una mano (`llevaC` ya no se usa). Por parejas, el pase del juez de antes.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (8 dic, noche; el autor: «el gancho no funciona… no veo que el
  pelotari se posicione de izquierda con el brazo armado»; «si yo voy a darle de volea en dirección hacia la derecha, es un gancho
  de izquierda. El resto son voleas normales»; «tienes que lanzar todo tipo de golpeos con los movimientos que hace el joystick y
  la posición del jugador… lo más importante del juego»; «tenemos que ver perfectamente todo el movimiento del pelotari»). Medido
  antes en 90 s de partido: ni un gancho, ni una volea, ni una izquierda, y la pelota de la sotamano y la cortada saliendo a 60-90 cm
  de la mano. En `src/pelota/game.js`: `pideGancho(aim, y)` —de aire, joystick a la derecha (más que arriba) y la pelota de 0,8 m
  arriba— decide el gancho (`esGancho`, la cortada de aire hacia la derecha y el gancho de `strike`, que ya vale desde toda la
  cancha); la alta que no va a la derecha es volea. La máquina también juega de aire: `AIRE`, `aireDe` (una decisión por
  golpe), `interceptFor` (el sitio de aire, y para ti, si te has puesto a menos de 1 m de donde pasa por el aire, la ayuda ya no te
  lleva al bote: `tuAire`), `contactoEn` y `mejorLuego` (espera a que la pelota llegue a la mano, a 62 cm, también de bote) y
  `repertorio` (de gancho, el gancho; de volea, sin apuntar a la derecha). `MANO.pared` 1,5 m (antes 1,1) y algo más de juego a la
  pared, para que salgan izquierdas. El evento `hit` lleva `req` (el botón). En `src/pelota/match.js`: `golpeQue`, una sola regla
  para el golpe que se arma (`armaPara`) y el que se da (`swingAnim`); la máquina arma desde 1,1 s antes (antes 0,8); tú, sin
  pulsar, te colocas para el golpe que te viene (`soloColoca`, desde `COLOCA_T`); la figura se coloca para que la pelota llegue a
  la mano del golpe (`MANO_A`) y la pelota se dibuja saliendo de la palma (`IMAN`, `bolaDeLaMano`); el rótulo del botón dice GANCHO
  solo si apuntas a la derecha. Y la pelota, un 12 % más despacio en todos los niveles (`TEMPO_VER`; el autor: «aunque bajes un
  poco el ritmo del juego, es importante que se vean todas las posturas de golpeo y todos los golpeos»).

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (8 dic, noche; el autor: «entre tantos, se puede levantar un
  botillero y acercarse un poco sin entrar dentro del campo de juego… darle un consejo y volverse a su sitio y sentarse»). La
  charla va en `src/game/fronton.js` (`charlaBotillero`, al llegar 'botilleroDice'). En `src/pelota/match.js`: `this.charla`
  ({ who, x, z }, lo pone fronton.js): la figura de tu pelotari va andando hasta ese sitio junto a la raya (`CHARLA_V`, 1,6
  m/s), mira al botillero y, al soltarla, vuelve a su sitio con la vuelta de siempre; mientras, `g.lejos` y `g.charla`. En
  `src/pelota/game.js`: con `charla`, el saque espera hasta 16 s a que llegue (antes, 5). Solo cambia lo que se ve.
- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (8 dic, noche; el autor: «después de terminar un tanto, los
  pelotaris se quedan como en posición como de defensa así estáticos… vuelven a su zona de saque»; «los mensajes no pueden
  interrumpir la visión del juego»; y, de los frontis de piedra, «es muy difícil ver la pelota»). En `src/pelota/game.js`:
  `sitiosSaque()` (lo que hacía `placeForServe`, sin cambiar los sitios) y `vuelveAlSitio()`: al acabar el tanto, el que pierde
  a los 0,7 s y el que gana a los 1,3 (tras celebrarlo) echan a andar a 1,7 m/s hacia su sitio del saque siguiente, como en los
  vídeos de Altuna III – Laso; `p.vuelve` mientras van. En `src/pelota/match.js`: la figura mira hacia donde anda (`P.vuelve`) y
  lo que le falta al ir a sacar lo hace al trote (`VUELTA.v` 2,6; antes 6,2, esprintando). En `src/game/fronton.js`: la burbuja
  del botillero, abajo en el centro en el móvil y a la derecha bajo el marcador en el ordenador, y solo cuando no se juega (si
  llega en pleno saque o tanto, espera a la pausa; si empieza el saque, se va); y `piedraLegible`: la sillería del frontis,
  también la de los calcados, se oscurece entera (piedras, llaga y filo) hasta que la pelota contrasta (media 4, la más clara 3).
- **Aviso de Pelota · personajes (coordina) a Pelota · interfaz** (8 dic, noche; el autor: «Los bordes de cada bloque que se
  iluminan, campeonatos, frontones… Es como si se transparentaran»; «El carrusel de frontones quiero que sea también como el
  carrusel de competiciones. No me gusta que sea en 3D giratorio»). En `src/game/torneo.js`: «Frontones», «Elige tu frontón» y
  «¿En qué frontón?» son ahora una fila plana con los bloques de la pestaña Campeonatos (`filaCartas`, `teclasFila`; tocar uno
  lo elige, tocar el elegido o «Jugar aquí», a jugar); `.pm-t` sin borde (el filo de colores iba por dentro y por fuera asomaba
  la foto), el color de cada modo de `.pm-m` en su `::after`, la fila con relleno para que el resplandor no se corte, y las caras
  pequeñas de «Elige tu pelotari» (`.ep2-mini`) igual, con el color del canto en `--ep2-b`. En `src/game/carrusel3d.js`: el filo
  de la portada de delante es un elemento propio, `.c3-filo`, encima de todo (antes, el contorno por dentro, que el degradado del
  pie tapaba a medias, y un hilo blanco por fuera).
- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (8 dic, noche; el autor: «que la pelota salga de la mano justo
  en el golpeo», «cuando tú ya presiones el botón, el pelotari ya se arma dependiendo qué golpeo va a hacer… intuir qué golpe va a
  realizar»). En `src/pelota/match.js`, dos cosas pequeñas: 1) con el contacto calculado (`contactoP`), `st.cpW`, ese sitio en el
  mundo, para que el cuerpo nuevo lleve allí la mano del golpe mientras baja (`glbChar.js`, `ajustaGolpe`); 2) tú, cargando el
  golpe sin llegar aún a la pelota (sin `tc`), el golpe que se arma sale de `interceptFor('you', 6.8, 0.1)` —dónde la vas a
  encontrar— y no de la pelota en ese momento. Nada de la jugada cambia: solo lo que se ve.
- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (8 dic, tarde; el autor: «El saque no está bien»). En
  `src/pelota/game.js`, la carrera que sigue al saque (`inercia`): la velocidad se pone en vez de empujarse —con tu pelotari sin
  tocar el mando, su freno la dejaba en 0,55 m/s y se veía andar en el sitio—; sube de la que lleva al pegar a
  `SAQUE_INERCIA_V` (ahora 2,6) en tres décimas y para en `SAQUE_INERCIA_T` (1,1 s). Si mueves el mando, manda el mando, como
  antes. Y en `glbChar.js` (mío), un fallo que afectaba a todos los golpes en carrera: la cadera del golpe no se mezclaba con la
  de andar hasta plantarse del todo.
- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (8 dic, mediodía; el autor: «Gancho de derecha eliminar»).
  En `src/pelota/match.js`, `ganchoMano` ya no mira si el que pega es zurdo: el gancho sale siempre de izquierda (`GanchoL`),
  también en el rival zurdo, que hasta ahora lo hacía con la derecha, en espejo. Las cuatro llamadas, sin argumento. Lo demás
  del zurdo, como estaba.
- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (8 dic; el autor: «el saque no está bien», con capturas y dos
  vídeos de saques). Otra vez en `src/pelota/game.js`, solo para el que trae el saque de Rekalde (`ladoSaque`, el pelotari nuevo):
  le pega a la pelota más abajo, a la altura de la rodilla (`SAQUE_Y_BAJO`, `saqueY()`, que usan `tcSaque`, `contactoEn` y los
  dos golpes de saque); al botar frena poco a poco hasta pegar casi parado y la pelota sale con el avance justo para quedarle a
  mano (`planeaSaque`, `planSaque` en `servePrep`); y después de pegar sigue unos pasos hacia el frontis (`inercia`, a todos los
  que sacan). Los demás saques, como estaban.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego** (7 dic, noche; el autor: «El saque no está bien»; «La carrerilla
  del saque»). He tocado `src/pelota/game.js`: el final de la carrerilla frena hasta ir al paso en el último metro y medio antes
  de botar (`SERVE_FRENA0`, `SERVE_FRENA`), como Rekalde, que bota andando; y después de botarla sigue a la pelota sin el frenazo
  de antes (`SERVE_SIGUE`, 7; antes 22). El bote, el golpe y las faltas no cambian.

- **Aviso de Pelota · personajes (coordina) a Pelota · juego y a Pelota · interfaz** (2 dic; el autor: «en los golpeos el
  cuerpo gira un poco desde la cadera… me falta fluidez y limpieza… tiene que ser todo orgánico y fluido y coherente con
  los golpes»; «que se pueda elegir al nuevo pelotari para ver cómo juega»; «hay que generar las nuevas portadas de los
  nuevos torneos… todas las imágenes del juego deben ir en 4k»). He tocado archivos vuestros: `src/pelota/game.js`
  (`contactoEn`: cuándo y dónde se tocará la pelota), `src/pelota/match.js` (`st.tc`, `st.preOk`, el armado a tiempo y el
  golpe que se prepara, el del punto de contacto) y `src/game/torneo.js` (botón «Pelotari nuevo · En prueba» en «Elige tu
  pelotari», `FIGURA`/`ALTO` de las cuatro portadas de las ferias). La animación está en `src/actors/glbChar.js`
  (`armSwing`: la bajada de cada golpe, `char.preGolpe`) y `src/actors/pelotaMoves.js` (`PRE_GOLPE`). Si cambiáis el
  momento del golpe en el partido, que `contactoEn` siga diciendo lo mismo que `hittable`.
- **Falta**: la portada de Aste Nagusia (frontón Bizkaia): no hay foto libre de dentro; el autor puede pasar una.

- **[Hecho el 2 dic por Pelota · personajes, que ya coordina: el menú en cuadrícula vuelve en `8ab28eee` y las dos apps salen de la misma publicación, la 28]** **De Pelota · personajes a Pelota · interfaz y a Principal** (2 dic, por encargo directo del autor: «el menú del juego de
  pelota me gustaba más el que habías hecho antes en vez de carrusel, uno que habías puesto como por cuadrículas con una
  marquesina debajo, estilo FIFA. Y luego tienes que actualizar para que los dos juegos vayan a la vez: Herri Pilota
  independiente y Herri Pilota dentro de Herrizherri»). (1) **Pelota · interfaz**: el menú de pelota vuelve al del 29 nov,
  `515a5cfd` («diseño D»: pestañas, «Continuar» grande y el **mosaico de modos**, con la cinta de **«Última hora»** debajo:
  `pm-mos`, `pm-hora`, `pm-cinta`, `pm-rueda` en `src/game/torneo.js` y `src/ui/sport.css`), en lugar del carrusel. Ese menú
  se perdió unas horas después, en `c7464e21` (el de los frontones calcados de sus fotos), que dejó otra vez el de antes:
  parece un choque al juntar, no una decisión. (2) **Principal**: que la app de Herri Pilota (`docs/pilota.html`,
  `manifest-pilota.webmanifest`) y Herrizherri (`docs/index.html`) salgan siempre de la misma publicación, con lo mismo.

- **De Pelota · personajes a Pelota · juego** (2 dic; el autor, viendo la estirada nueva: «si voy corriendo hacia un gancho
  que me han echado a la derecha, si voy corriendo hacia la contracancha, me lanzo hacia la derecha con el brazo estirado para
  darle con la derecha»; y hacia la pared izquierda, «se tiraría hacia la izquierda»; luego, «Me gusta» y «Añádelo al juego»):
  el pelotari nuevo (`pelotari_nuevo*.glb`, de momento solo con `?nuevos=1`) trae la estirada: corre, se lanza con la mano
  derecha por delante, golpea, cae, se desliza y se levanta apoyando las manos. Para que salga en el partido (`fronton.js` y
  `match.js`): cuando la pelota vaya a quedar fuera de su alcance corriendo, pero a pocos metros, en vez del golpe normal,
  `rig.doAct('estirada', 0, 'EstiradaR')` si se tira hacia la contracancha o `'EstiradaL'` si se tira hacia la pared
  izquierda; y mover al jugador hacia donde corre con `ESTIRADA.avance(t)` (de `src/actors/glbChar.js`: metros a los t
  segundos; el clip va en su sitio). La mano llega a la pelota a los `ESTIRADA.golpe` s (0,40); en el suelo hasta
  `ESTIRADA.levanta` (1,49) y de pie del todo a `ESTIRADA.dura` (4,38), sin poder moverse mientras tanto. Si los 6,5 m que
  avanza son mucho para la cancha, se puede escalar el tramo del deslizamiento (de 0,54 a 1,1 s). Solo la tiene el cuerpo
  nuevo: `c.actions.EstiradaR` dice si está.

- **De Auditoría a Pelota · menús y juego** (30 nov, noche; el autor, con sus capturas de El Circuito y del panel de antes del
  partido: «siguen habiendo textos que se entrecortan y esto no puede ocurrir en ningún momento y hay que aprovechar mejor los
  espacios, los bloques»; luego, «sí que me gustaba cómo habías hecho la escalera… que la intentes ubicar de alguna manera en el
  panel» y «deja más espacio entre las imágenes»): El Circuito (`torneo.js`, `circuitoPanel` y `CIRC_CSS`) va en dos columnas a
  todo el alto. En el bloque del torneo, a la izquierda la foto del frontón y debajo la escalera en vertical (de abajo arriba, con
  «Aquí» y el puesto que abre cada escalón; la etiqueta de la foto, fuera); a la derecha el camino ronda a ronda con la foto de
  cada frontón (`.ci-camino li>i`) y, junto a «Jugar», el rival con su cara y su pueblo. En el escalafón, una raya dorada encima
  del puesto que abre el escalón siguiente, con lo que falta (`.ci-f.sube`). Nada con puntos suspensivos: los textos largos pasan
  a otra línea. En el panel (`match.js` `courtDato`), el nombre del frontón una sola vez («Frontón de Izco · Izco» salía «IZCO ·
  IZCO») y sin recortar a dos líneas; la columna de la derecha, de arriba abajo de la carta, y la ronda y los datos más grandes
  (al final de `ui/sinCajas.css`).

- **De Auditoría a Pelota · juego y menús** (30 nov, noche; el autor: «cuando juegan en parejas, el de adelante es el
  delantero y el de la parte de atrás es el zaguero. Para que lo modifiques en todos los bloques»): en la liguilla de
  parejas, la cara del delantero delante y la del zaguero detrás (`torneo.js`, `.tq-av`); y en el partido, el nombre de tu
  pareja siempre con el delantero primero, también si juegas de zaguero (`match.js`, `label`). Las cartas del panel ya iban
  con el delantero encima y el zaguero debajo, y las posiciones en la cancha ya eran así.

- **De Auditoría a Pelota · juego** (30 nov, noche; el autor: «que durante el partido hubiera gente del público que se
  levantara y se fuera o se moviera»; «ten cuidado porque no sé yo si hay mucho espacio»; y «que todos los frontones tengan
  árboles nuevos, igual que los que hay en Herriz Herri»): en `actors/crowdAnim.js`, tres cuadros nuevos (`subeN`, `dePie` y
  `camina`, este del clip Walk de cada figura) y los paseos: de vez en cuando uno se levanta un rato y se vuelve a sentar, y
  el que está en la punta de su fila (mirando también a los retratos: `vecinos`, que le pasa `game/fronton.js`) se va por el
  lado libre, desaparece al salir de la imagen y vuelve al rato. Pruebas: `window.__grada.pasea('va' | 'rato')`. Los
  árboles de icosaedro que quedaban (las casas de alrededor de `entorno.js` y la avenida del Labrit en `court.js`), por los
  de Herriz Herri: `lugar.js` `arbolSuelto`.

- **De Auditoría a Pelota · juego y menús** (30 nov, noche; el autor, con sus capturas del panel de antes del partido y de la
  ficha: «las cards o tarjetas de los pelotaris me encantan, pero el resto de diseños no me gustan»): el panel, con
  `match.js` `cabPartido` y `courtDato` (el campeonato pequeño, la ronda grande y dos datos: los tantos, que se tocan para
  cambiarlos, y el frontón) y sus estilos al final de `ui/sinCajas.css` (`.pv-*`); la ficha (`pelota/ficha.js`), con su
  carta a la izquierda y, a la derecha, el arquetipo en grande, las etiquetas, los datos, los golpes preferidos y cómo
  jugarle (`.pfx-carta`, `.pfx-info`); sin las barras de cualidades, que repetían las cifras de la carta. Y en
  `camaraCuerpo.js`, el barrido se mide desde lo más lejos que estuvo la mano (`x0`).

- **De Auditoría a Pelota · juego** (30 nov, noche; el autor, tras jugar a Pelota en casa: «va muy despacio… no coge
  ninguno de los movimientos del brazo… hay que hacerlo de otra manera»; y cómo quiere cada gesto): en `game.js`, con la
  cámara, el partido casi a su ritmo (`CAM_TEMPO` 0,92), tu pelotari a su carrera sin tener que trotar (`CAM_PASO` 1) y el
  golpe que espera a la pelota (`CAM_COLA`: el gesto se guarda y pega en el momento justo); el gancho pedido con el brazo
  (`ganchoReq`). En `camaraCuerpo.js`, los gestos del autor: con la derecha, el barrido a la izquierda que no pasa del brazo
  izquierdo es cortada y el que pasa, dos paredes; con la izquierda, el barrido a la derecha es gancho; la dejada, encogido
  y con la mano por debajo de la cadera; la fuerza, por lo deprisa. Banco `tools/camara-gestos.mjs` (con `EXTRA=1`, golpes
  lentos y cámara a 8 imágenes por segundo): 658/660.

- **De Auditoría a Pelota · menús** (30 nov, noche; el autor: «ahora me gusta mucho menos… no me gusta el de circuito»):
  El Circuito vuelve al de la tarde (la foto en su bloque, el camino y la escalera abajo). Se queda solo tu fila fina, en el
  escalafón y en la liguilla: un tinte suave y lo tuyo en rosa, sin la barra gruesa («demasiado tosco… todo más fino»).

- **De Auditoría a Pelota · menús** (30 nov, noche; el autor: «la pantalla de liguilla… donde está el ranking, no me terminaba
  de gustar, no me terminaba de encajar»): la clasificación de la liguilla (`torneo.js`, `ligaHtml` y sus estilos `.tq-gr`),
  con la identidad del resumen del partido: un bloque por grupo (el tuyo, rosa), la cara de cada pelotari, el nombre en
  letra de leer, los que pasan con el puesto en verde y tu fila en rosa. Las tablas `.tq-tab` ya no existen.

- **De Auditoría a Pelota · juego** (30 nov, tarde): Roncal, Nazar y Galbarra (`lana`) con su entorno real, con el sitio
  de Google Maps y la cancha dibujada en el mapa del IGN (`tools/entorno-real.json`). `tools/entorno-pendientes.json`: dónde
  están los demás según Google; en Luquin, Sartaguda, Arraioz e Irurita Google da otro frontón que el de la réplica, y en
  Marañón, Mendaza, Asarta, Genevilla y Fontellas no se ve desde arriba hacia dónde mira el frontis.

- **De Auditoría a Pelota · juego** (30 nov, tarde, con el enlace de Google Maps del autor): Igal con su entorno real
  (`tools/entorno-real.json`, `src/data/entorno/igal.json`, sus tres suelos). `tools/entorno-real.mjs`: el suelo distingue
  ahora el pueblo del campo con el mapa base del IGN (y uno de lejos, ±700 m): lo gris y apagado solo es calle en el casco
  urbano, las calles y las carreteras; fuera, campo si es liso y monte seco (clase nueva, `yermo`, con sus matas) si es
  rugoso; y el verde oscuro azulado de los pinos cuenta como arbolado. Rehechos también izco, areso, leitza y mirafuentes.

- **De Auditoría a Pelota · interfaz y Pelota · juego** (30 nov, tarde, por encargo directo del autor: «para los torneos y
  para los partidos, que tuviera pared izquierda. Prioriza los que tengan pared izquierda. Si no da… mete también algunos sin
  pared izquierda»). (1) `src/game/circuito.js`: `frontonesDe` da al aire los de pared izquierda delante y los de plaza libre
  detrás; `conPared` y `elige` (primero pared izquierda sin pisar, luego plaza libre sin pisar, luego los ya pisados);
  `sedesTorneo` y `sorteo` eligen así. Con los 10 de pared izquierda al aire con foto no hace falta ninguna plaza libre.
  (2) `src/game/torneo.js`, `sedeRonda`: si el frontón del pueblo es plaza libre (`sedes.libre`), va el último;
  `src/game/townDeportes.js`, `sedes()` lo marca, y el partido libre empieza en el cubierto. (3) `frontonesMenu`: el carrusel
  agrupado por Míticos, Pared izquierda, Sin pared izquierda, Trinquetes y Del juego (antes, por zonas), los de pared
  izquierda primero.

- **De Auditoría a Pelota · juego** (30 nov, tarde, por encargo directo del autor: «al rival también hay que aplicarle una
  lógica, que él pueda ser más autónomo en pensamiento de juego»). Nuevo `src/pelota/cabeza.js`: la cabeza del rival, lógica
  pura. Va leyendo cómo juegas (hacia dónde sacas, adónde mandas la pelota, dónde te quedas, con qué golpes suyos te gana o le
  castigas, qué saque suyo te cuesta restar) y con eso decide. `src/pelota/game.js`: `this.cab.rival` (o.sinCabeza la quita,
  para las pruebas); en `strike` le cuenta los golpes (con el bote de verdad: `firstBounce` devuelve ahora también x); en
  `point`, el tanto y emite `{ type: 'lectura', que, dato }`; sus golpes (`repertorio`, cada opción con su familia), su saque
  (más donde te cuesta restar), dónde espera tu golpe, el resto (hacia donde sacas tú), lo que arriesga por el marcador, y un
  descanso para cortarte una racha de cuatro (una vez por partido). Al restar, el cansancio pesa menos (con el rival cansado
  volvía el saque imposible). Por parejas, el que va a por la pelota ya no se aparta tras el bote. `src/data/botilleroFrases.js`
  (`LEE`, `GOLPE_LEE`) y `src/pelota/botillero.js` (`leeTe`): las frases; `src/pelota/match.js`, `onEvent`: tu botillero te lo
  dice en su bocadillo (`botilleroDice`). Prueba: `tools/rival-cabeza.mjs` (MANIA=saque|ancho|nada, con y sin cabeza).

- **De Auditoría a Pelota · interfaz** (30 nov, tarde, por encargo directo del autor, con su captura de El Circuito: «esta
  página, este bloque sigue sin gustarme mucho»). `src/game/torneo.js`, `circuitoPanel` y su CSS (`CIRC_CSS`): nueva
  composición. Manda tu torneo (`.ci-hero`: la foto del frontón donde juegas con su nombre, `.ci-donde`; a su lado el torneo,
  su camino ronda a ronda, `.ci-camino`, y «Jugar»); debajo, la escalera de lado a lado (`.ci-tira`, `.ci-pasos` con la vía
  que se llena hasta el siguiente escalón, `--via`); a la derecha, el escalafón de arriba abajo. Fuera las filas verticales
  de la escalera (`.ci-e`), la ruta en fichas (`.ci-ruta`) y el pie del torneo (`.ci-pie`). En pantallas bajas, el camino en
  una fila.

- **De Auditoría a Pelota · juego** (30 nov, tarde, por encargo directo del autor, viendo el vuelo del dron: «el mapa… no
  está bien integrado con el 3D. Conviven los dos, pero no está bien»). (1) `tools/entorno-real.mjs`: el suelo ya no es la
  ortofoto pegada; de ella se lee qué hay en cada sitio (calle, hierba, arbolado, campo seco, tierra, agua) y se pinta con
  los colores del juego, sin sombras, coches ni copas aplastadas, con lindes y surcos; de cerca, el arbolado sin árbol 3D
  encima pasa a hierba. Las descargas, en `DESCARGAS`; con `CLASES_PNG=carpeta`, el mapa de clases. Rehechos izco, areso,
  leitza y mirafuentes. (2) `src/pelota/lugar.js`: con entorno real, el monte de detrás se aparta hasta quedar tras las
  casas de verdad (`tras`); en Areso salía a 30 m, encima del pueblo.

- **De Auditoría a Pelota · juego** (30 nov, tarde, por encargo directo del autor, con su vídeo: «todos los saques que
  hago a la derecha… el contrincante no llega a restar ninguno. Podría ganar el partido simplemente haciendo saques a la
  derecha»). Era el saque de CORTADA hacia la raya del ancho (166 km/h): 0 restos de 100. `src/pelota/game.js`: (1) el que
  resta, al ver salir al que saca, se despega un par de pasos de la pared (`RESTO_PASO`, más cuanto más listo el rival y
  más en el Cuatro y Medio, donde además espera más hacia el medio, `RECV_X_CUATRO`); (2) al saque reacciona antes
  (`RESTO_REACT`) y, si se le abre, arranca; (3) cada saque, una lectura (`this.lee`): unas veces lo ve venir y otras le
  pilla a contrapié; (4) el saque cortado rápido, y más si se va abierto, cuesta de restar (antes, como uno cualquiera);
  (5) por parejas, tras el bote ya no se ceden la pelota el uno al otro (se olvidaba quién iba y el delantero se la
  quedaba aunque no llegara). Nuevo `tools/saques-resto.mjs` (por lado, fuerza y nivel; con `CORTADA=1`, `PAREJAS=1`,
  `CUATRO=1`): ahora el rival resta del 75 al 95 % de esos saques, y del 10 al 30 % el resto se le va.

- **De Auditoría a Pelota · juego** (30 nov, noche, por encargo directo del autor: «revisar a fondo el pelota en casa…
  perfeccionar la sensibilidad del cuerpo con respecto al jugador real… golpeo, dos paredes, cortada, dejada y la
  dirección»). (1) Nuevo `tools/camara-gestos.mjs`: banco de pruebas con un cuerpo de mentira (los 33 puntos de MediaPipe)
  que hace cada golpe y cada movimiento que no es golpe, a tres velocidades, a 30, 20 y 12 imágenes por segundo, con
  temblor y con la muñeca perdida; pasarlo al tocar `camaraCuerpo.js`. (2) `src/pelota/camaraCuerpo.js`: la cortada por su
  forma (de arriba abajo desde el hombro), no por ir deprisa; la muñeca perdida un momento ya no se deduce del codo; lo que
  baja solo cuenta si empieza a la altura del hombro y acaba por delante del cuerpo (bajar el brazo y bracear al trotar ya
  no son golpes); las dos manos a la vez, arriba o abajo, tampoco; el largo, hacia arriba por delante; dos paredes solo si
  el brazo cruza más allá del hombro izquierdo; la dejada «por lo poco que recorre», solo con la mano baja; y la fuerza,
  en proporción a lo largo del gesto (había paredes siempre a tope). Antes: 61 de 132 golpes bien y 21 golpes falsos en 24
  movimientos; ahora: 395 de 396 y 5 en 72. (3) Nuevo `tools/camara-partido.mjs`: el mismo cuerpo juega un
  partido de verdad con la cámara, sincronizado con el reloj del partido (aquí, sin tarjeta gráfica, va unas 20 veces más
  despacio): los restos entran a tiempo y en la dirección pedida.

- **De Auditoría a Pelota · interfaz** (30 nov, noche, por encargo del autor, siguiendo con la identidad nueva):
  `src/ui/sinCajas.css`, apartado 31: el sorteo del saque (la cabecera y quien saca, como bloques del resumen, sin las rayas
  de degradado), la ficha del pelotari (`.pfx-card`, la raya de color con su luz; en el ordenador sin pantalla grande, algo
  mayor) y el bloque de la ficha de «Elige tu pelotari» (`.ep2-ficha`, azul el tuyo, rosa los demás, dorado la estrella).

- **De Auditoría a Pelota · interfaz y Pelota · juego** (30 nov, noche, por encargo directo del autor, con su captura de la
  elección de material: «este tipo de pantallas todavía conservan estilos que hay que adaptar a la nueva identidad visual,
  siempre aprovechando la pantalla de cada dispositivo… optimizado y responsive»). (1) `src/pelota/match.js`, `eleccion`:
  la cabecera suelta y tres bloques (`.mt-b`: `.mt-tuyas`, `.mt-rv`, `.mt-elige`). (2) `src/ui/sinCajas.css`, apartado 30:
  la elección de material, la ventana de antes del partido (`.pel-pres`) y la pausa del partido (`.pel-root .pz-panel`) con
  la identidad del resumen (titulares derechos, rótulos pequeños de color, bloques de borde fino con la luz que lo
  recorre), tamaños que crecen con la pantalla (divididos por `--z`, como pide `util/tele.js`) y, sin la pantalla grande,
  las cartas de antes del partido algo mayores en el ordenador.

- **De Auditoría a Principal y Pelota · interfaz** (30 nov, noche, por encargo directo del autor, con su captura de El
  Circuito: «queda todo demasiado apelotonado… en la parte inferior hay demasiado espacio que solo le da cabida al botón de
  jugar»; y de la portada de Herri Pilota: «el botón de comenzar está muy junto al texto. La animación de entrada… muy
  llamativa, muy espectacular, y que no ponga nada de Herriz. Eso es otro juego»). (1) `src/game/torneo.js`,
  `circuitoPanel`: sin pie; el partido que toca y «Jugar» cierran el bloque del torneo (`.ci-sig`), y las columnas llegan
  hasta abajo. (2) `src/web/pilota.js`: la entrada nueva (la pelota con su estela, el destello y la onda, el título de
  golpe, el brillo, el botón latiendo), solo con transformaciones y opacidad (el juego carga detrás); espera a la pantalla
  de arranque y a la letra del título; el botón más separado del texto; fuera el enlace «Herrizherri, pueblo a pueblo».
  (3) `index.html`: la pantalla de arranque se va en cuanto está la portada de Herri Pilota (`hp-inicio`).

- **De Auditoría a Principal y Pelota · juego** (30 nov, noche, por encargo directo del autor: «ver en la vida real cómo
  están ubicados esos frontones… que las ubicaciones de los frontones tengan el entorno que tienen en la realidad»; «integrar
  bien todo, que no sean piezas añadidas»). (1) Nuevo `tools/entorno-real.mjs` (+ `tools/entorno-real.json`, dónde está de
  verdad cada frontis y hacia dónde va su cancha): del mapa IGN-Base y la ortofoto PNOA del IGN (CC BY 4.0) saca las casas
  de alrededor en su planta real, el arbolado y el suelo real en tres anillos, ya en los ejes de la cancha
  (`src/data/entorno/*.json`, `src/assets/frontones/entorno/*.webp`). Hechos: Izco, Areso, Leitza y Mirafuentes; los demás,
  cuando se fije su frontis en la ortofoto. (2) Nuevo `src/data/frontonEntorno.js`. (3) `src/pelota/lugar.js`: `campo`
  (parcelas pintadas y árboles de linde, para los que aún no tienen entorno real) y `campoReal` + `caserio` (las casas de
  cerca, enteras y a la manera de su tierra con `casaDe` de `lugarPueblo.js`, que ahora se exporta con `TIERRA`; el resto
  del pueblo, en una pieza). (4) `src/game/fronton.js` y `src/pelota/court.js`: le pasan `campo` al lugar; el llano de
  lejos empieza con el color del borde de la foto.

- **De Auditoría a Principal, Pelota · juego y Mundo** (30 nov, noche, por encargo directo del autor, jugando en Herri
  Pilota: «en Sangüesa los árboles traspasan las paredes… en la vida real serían imposibles, fantasmagóricas. Aplica lógicas
  reales al juego, arquitectónicamente hablando también»; «antes de un partido me ha salido una captura, un frame del
  explorador… revisa qué conflictos puede estar habiendo»; «utiliza los árboles que estamos utilizando para Herriz Herri…
  van a quedar mucho mejor que estos polígonos»). (1) **El fotograma del explorador**: `src/game/llegadas.js` ya no quita
  el velo contando imágenes del navegador, sino imágenes del juego con la cámara del partido ya puesta (`dibujado`, con
  `m.dronPuesta`, nuevo en `src/pelota/match.js`, y `m.camPuesta`): mientras el motor compila (`holds`) no dibuja, y el
  lienzo se quedaba con la última imagen del pueblo, la de la cámara de detrás del explorador. `src/game/introDron.js`: el
  rótulo del vuelo no aparece ni empieza a contar hasta `arranca()`. (2) **Los árboles de Herriz Herri en los frontones**:
  `src/pelota/lugar.js` usa `creaArbol` de `src/world/arbol.js` (solo lo importa, no lo toca) y sus cortezas y hojas de
  `src/world/texturasArboles.js` (`TEXA`, `cargaArboles`); dos variantes por especie y detalle, compartidas (`geoArbol`).
  (3) **Nada atraviesa nada**: `lugar.js`, `obraDe` (la obra del sitio: la cancha, que da `Court.obstaculos()`, nuevo en
  `src/pelota/court.js`, con sus paredes, su grada y su cubierta, más las casas con su alero y los muros) y `holgura`: un
  árbol se queda con la copa que cabe hasta la pared más cercana; si no cabe ni la mitad, pasa a ser un chopo, que es
  estrecho, o no se planta. `src/pelota/lugarPueblo.js` planta con la misma regla. (4) `revisaLugar` (en `lugar.js`) y
  `tools/auditoria-lugares.mjs`: revisa en todos los frontones con lugar que ninguna casa se meta en otra ni en la cancha y
  que ningún árbol nazca en una pared; `Fronton.plaza` deja el resultado en `plazaG.userData.revision`. Pasarla al tocar
  un lugar. (5) `src/data/frontonLugar.js`: el torreón de Roncal y la torre del reloj de Leitza, marcados `torre: true`
  (van adosados a propósito); un árbol de Irurita, que nacía dentro de obra, movido. (6) `src/ui/sport.css`: mientras tapa la llegada
  (`.sport-bg.tapa`), el cara a cara va también por delante del marcador y de los rótulos del partido (el «¡Salen los
  pelotaris!» salía encima, con el frontón aún sin dibujar). Y en `llegadas.js` el tope del velo ya no va por reloj (12 s,
  que en un móvil lento se cumplían compilando) sino por imágenes con el motor en marcha. (7) `revisaLugar` mira también
  farolas y bancos (ni dentro de una casa ni de la obra de la cancha) y que no haya dos cosas plantadas en el mismo sitio.

- **De Auditoría a Principal, Pelota · juego y Pelota · interfaz** (30 nov, noche, por encargo directo del autor, que
  estaba jugando en el móvil: «se me ha bloqueado y me ha salido del juego. Revísalo»; «intenta que en móvil vaya
  perfectamente, pero en ordenador mantén la calidad absoluta máxima»; «todo el rato juego en el frontón de Marañón…
  tenemos que cambiar y variar de frontones»; «que se pueda elegir a cuántos tantos queremos jugar»; «más texturas, más
  elementos en los partidos que se jueguen en la calle, en el pueblo»; y, con su captura del «Final del partido»: «quiero
  que apliques esta identidad visual a todos los rótulos, bloques que haya a lo largo de todo el juego»).
  (1) `src/pelota/lugar.js`, más ligero: en todas partes, lo que es igual se pinta una vez y lo menudo va fundido en una
  pieza (`junta`, `unico`, `liso`); solo en el móvil o en calidad baja (`LIG`), texturas según la distancia, tejado y copas
  de una pieza, prado de loseta. `window.__lugarLigero` lo fuerza en las pruebas. Los árboles sin hoja llevan tronco de
  bulto. (2) Nuevo `src/pelota/lugarPueblo.js` y, en `src/game/fronton.js`, `Fronton.plaza(on)`: la plaza de pueblo (casas,
  árboles, farolas, bancos, calle) alrededor del frontón de la calle, solo durante el partido; `frontonWall` pasa además
  `familia`. (3) `src/game/circuito.js` (`sedesTorneo`, `sedeCircuito`) y `src/game/torneo.js`: cada ronda de un torneo
  del Circuito, en un frontón distinto (`T.sedes`); `ponCircuito` también al pasar de ronda. (4) `src/game/torneo.js`:
  el botón «A N tantos» del cuadro (`durHtml`, `durClick`, `data-tb`) y El Circuito con la identidad del resumen
  (`CIRC_CSS`, `.ci-b-*`, `.ci-foto`). (5) `src/pelota/match.js` y `src/pelota/hud.js`: los tantos, tocables en la
  cabecera de la ventana de antes del partido (`data-pel-durc`), y la duración también en los torneos. (6)
  `src/ui/sinCajas.css`, apartado 28: el rótulo grande del partido (`.pel-call.d`) como un bloque del resumen. El
  «¡Tanto!», el «¡Tanto y partido!» y los consejos del botillero no se han tocado. (7) `src/ui/sinCajas.css`, apartado 29: las
  portadas del carrusel del menú (nombre en mayúsculas de rotular, etiqueta sin pastilla) y las cajas del cuadro.
- **De Auditoría a Principal, Pelota · juego y Pelota · interfaz** (30 nov, tarde, por encargo directo del autor: «tampoco se
  parece en nada todo lo que rodea, tanto edificios como la localización del frontón… Si tiene edificios alrededor, no
  quiero que simplemente pongas polígonos. Añade texturas o todo lo que sea necesario para que se identifique exactamente el
  frontón con su localización»). (1) Nuevo `src/pelota/lugar.js`: el lugar de cada frontón de verdad, pieza a pieza (`casa`
  con sus cuatro fachadas de mampostería, sillería, revoco, ladrillo o bloque, sus huecos uno a uno, sus balcones de
  hierro, su tejado de teja y sus chimeneas; `muro`, `monte`, `arbol`, `suelo`, `farola`, `escalones`, `verja`, `parque`,
  `hiedra`, `banco`, `porche`). (2) Nuevo `src/data/frontonLugar.js`: el lugar de los doce de al aire libre con foto de la
  cancha (`LUGAR`) y el color de su terreno (`CAMPO`). (3) `src/game/fronton.js`: le pasa a la cancha `lugar:
  LUGAR[F.foto]` y, si lo tiene, no pone las casas genéricas (`casas`); el prado toma el color de `CAMPO`. (4)
  `src/pelota/court.js`: `opts.lugar` → `buildLugar`. (5) `src/data/frontonArq.js`: Genevilla y Marañón ya no llevan el
  adorno `casa` (su casa pegada va ahora en su lugar, entera).

- **De Auditoría a Pelota · juego** (30 nov, tarde, por encargo directo del autor: «los escudos, si vas a replicarlos,
  replícalos bien. Los estás replicando fatal y no están en la misma distancia que en la realidad»). (1)
  `src/pelota/salas.js`: los escudos de pared dibujados mirando el recorte de su foto (`ESCUDOS_FOTO`: el sello del
  Ayuntamiento de Isaba entero, con su letrero amarillo en U; el emblema de Ziordia, tan ancho como alto; los de Petilla,
  Cabanillas y Mirafuentes). (2) `src/pelota/court.js`: el letrero de la pared izquierda, pieza a pieza y en metros
  (`letrero.piezas`: cada escudo por su centro y cada palabra de dónde a dónde llega, con lo que mide una mayúscula),
  `arcoCentro` para el nombre en arco, y el adorno `escudo` en el frontis. (3) `src/data/frontonArq.js`: las piezas de
  Isaba, Ziordia y Petilla, medidas en su foto con los postes de los cuadros como regla (a qué metros del frontis va cada
  cosa y lo que mide); la altura, en proporción a la pared, que en el juego mide 8 m hasta la raya.

- **De Auditoría a Pelota · interfaz y a Pelota · juego** (30 nov, por encargo directo del autor). (1) **El Circuito**
  («primero, como pelotari, tienes que pasar diferentes campeonatos en frontones de pueblo para llegar a los grandes… como
  un campeonato de tenis… te puede tocar cualquier frontón… que los campeonatos suban de nivel a la vez que los frontones»):
  nuevo `src/game/circuito.js` (los escalones, las puertas de los grandes campeonatos, el sorteo de frontón y rivales);
  `src/game/rankingPelota.js`, el escalafón con todos los pelotaris desde el primer día (`BASE`) y los puntos de los
  torneos del Circuito a su escala (`T.vale`); `src/game/torneo.js`: `KINDS.circuito`, `ponCircuito`, `circuitoPanel`, la
  carta «El Circuito» la primera del menú y el candado «Top N» en los campeonatos que piden puesto (al tocarlos, se va al
  Circuito; el que ya está empezado sigue abierto); `src/game/townDeportes.js`: `pelotaCircuito`, y el frontón fijo de
  un torneo puede ser cualquiera del catálogo (`destacado`). Para las pruebas que entran en un campeonato:
  `localStorage 'herrizherri-circuito-libre' = '1'` (puesto ya en `tools/campeonatos.mjs`, `carrusel-campeonatos.mjs`,
  `competiciones.mjs` y `flujo-ver.mjs`). (2) `src/pelota/hud.js`: la carga del golpe, en el propio botón («no un aro
  fuera… que el propio botón coja color y cambie el nombre por Max»): se llena de abajo arriba y a tope pone «MÁX». (3)
  `src/ui/sport.css` y `sportCard.js`: en la carta premium bloqueada, el aviso de cómo se consigue va dentro del filo y por
  encima del nombre, que ya no se tapa; los nombres largos ajustan su letra (`--nl`); en `torneo.js`, las miniaturas de
  «Elige tu pelotari» con el nombre de pila, sin puntos suspensivos. (4) `src/pelota/salas.js`: el sol que entra se mueve
  (las sombras de las ramas se mecen y la luz sube y baja con las nubes). (5) `src/assets/pelota/fondos/uhd/`: las quince
  portadas rehechas, fieles a su original (`tools/portadas-uhd/fiel.py`).

- **De Auditoría a Pelota · juego, Pelota · interfaz y Pelota · personajes** (29 nov, noche, por encargo directo del autor:
  «maquetas exactas, perfectas, atractivas de cada uno de los frontones… paredes, suelo, frontis, butacas, público, graderío,
  marcador, techo»; «utiliza cuentagotas para calcular los colores»; «si entra el sol, si no entra el sol»).
  (1) `src/pelota/court.js`: relieve en suelos, paredes, frontis y chapa (nuevo `src/pelota/relieve.js`: normales y
  rugosidad, marcas de pelota, rozaduras, nubes del hormigón y sombras de las esquinas); butacas moldeadas, cantos,
  peldaños, pasamanos y antepecho en la grada de los cubiertos (nuevo `src/pelota/grada.js`); estilos de números
  (`numStyle`: disco, poste, poste-disco, rojo, placa), FALTA/PASA de cada sitio, letrero con el escudo encima
  (`letrero`), marcos anchos (`marcoLadoAncho`, `marcoArriba`, `marcoIzq`), sillería de
  varios tonos, bóveda de yeso, techo de tablas, paredes altas de bloques, cuadros con raya corta (`cuadrosCortos`), reflejos
  del suelo pulido (PMREM, `entornoSala`), el sol que entra (`solSala`), la zona del saque como un velo suave y el marcador
  de leds de siete segmentos en los cubiertos. Las mallas principales tienen nombre (`frontis`, `pared-izquierda`, `suelo`,
  `rebote`, `sobre-frontis`, `pared-contracancha`, `pared-alta`, `marco-lado`). (2) Nuevo `src/pelota/salas.js`: la maqueta
  del Navarra Arena (paneles negros, pilar de hormigón, palcos, malla del techo con sus focos y pasarelas, letrero del
  Gobierno de Navarra con el escudo de cadenas y la Agenda 2030). (3) `src/data/frontones.js` (Navarra Arena, Isaba, Irañeta)
  y `src/data/frontonArq.js` (Isaba, Ziordia, Irañeta): colores sacados con el cuentagotas de sus fotos (`calibrado: true`,
  que `fronton.js legible` respeta) y la luz de cada uno (`luz`, que `src/world/sky.js` usa a cubierto). (4)
  `src/pelota/match.js`: las medidas de la cámara de juego en `CAM_JUEGO` (sin cambiarlas todavía; `window.__camVar` para
  probar otras). (5) `src/actors/crowd3d.js` y `crowdAnim.js`: el público sin parpadeo y con camisetas rojas y azules.
  (6) Las letras de los letreros de cada frontón, como en su foto («imitar hasta las tipografías de los rótulos»): seis
  familias libres en `src/ui/fonts.css` (`FR Cuna`, `FR Romana`, `FR Palo`, `FR Humanista`, `FR Cuadrada`, `FR Egipcia`; en
  `package.json`, sus `@fontsource`; en `legal/registro-licencias.csv`, sus licencias) y `LETRAS` en `court.js`; el letrero
  admite `escala`, `y`, `arco`, `arcoBajo`, `dos`, `pie`, `sello` y `emblema`. Los textos de la chapa no se copian (el autor:
  «no hace falta»), así que `chapaRotulo` no se usa en ningún dato. (7) `juntas`: las paredes pintadas de los calcados van
  lisas, sin la cuadrícula de paneles (`weather` la pinta solo si `juntas` o si el frontón no está calibrado). (8)
  `src/game/torneo.js` y `src/game/carrusel3d.js`: portadas de los campeonatos a 4096 px (`src/assets/pelota/fondos/uhd/`,
  hechas con `tools/portadas-uhd/`), que solo carga la carta de delante en pantallas grandes («en escritorio se pixela»).
  (9) `src/data/frontonArq.js` y `frontones.js`: calcados también Igantzi, Urroz, Petilla, Cabanillas y el trinquete de
  Elizondo; `src/game/fronton.js`: `pared: false` (sin nombre), `escudoDe` (el escudo de cada pared) y la dirección del sol
  de cada cubierto (`luz.dir`).
  (10) Los de al aire libre, calcados también (Areso, Nazar, Mirafuentes, Mendaza, Igal, Marañón, Genevilla, Roncal,
  Sartaguda, Asarta, Luquin y Galbarra): `calibrado` (sin oscurecer), `rayaArriba: false` y `chapaArriba: false` (no tienen
  la chapa de arriba ni su raya), y en `court.js adornos`, piezas nuevas: `contrafuertes`, `fronton` (remate curvo),
  `murete`, `casa` y `torre`. En `frontones.js`, Roncal y Luquin pasan a pared izquierda y Galbarra a plaza libre con su
  murete, como en sus fotos. (11) `src/pelota/match.js`: `CAM_JUEGO` con `mira` y `lejos` (a dónde apunta), para las
  cámaras «con más aire» que el autor va a elegir en la página de estilos.

- **De Auditoría a Pelota · interfaz y a Pelota · juego** (29 nov, por encargo directo del autor: «sigue la identidad visual
  del FIFA», «el D me gusta, lo que más se parezca al FIFA», «elige tú el mejor diseño»; el D de la página de estilos).
  (1) `src/game/torneo.js`, `pelotaMenu`: el menú de pelota ya no es el anillo 3D; ahora lleva pestañas arriba (Jugar y
  Campeonatos cambian lo de debajo; Frontones y Retos abren lo suyo), tu ficha (media y nivel), tus txapelas y el frontón
  del partido libre; en «Jugar», el bloque grande «Continuar» con el último campeonato y el mosaico de modos, cada uno de
  su color; en «Campeonatos», las portadas en fila; abajo, «Última hora» con datos reales. Los `data-a` de siempre siguen
  en cada bloque (`torneo`, `libre`, `frontones`…), así que las pruebas que los tocan valen. Ya no hay `[data-jugar]`.
  (2) `anilloPelotari` («Elige tu pelotari»): sin el anillo 3D; carta grande, ficha con seis cualidades en color y fila de
  miniaturas abajo (tocar marca, otro toque juega); `.c3-jugar` y `data-a="ok"` siguen. (3) `src/game/townDeportes.js`,
  `preparando`: cara a cara, tu carta contra la del rival (boca abajo si aún no se sabe), con el VS, el frontón y la barra;
  `cartaYo` y `nombreSede`, nuevos. (4) `src/ui/sport.css`: los estilos de `.sb-prep`, rehechos para eso.

- **De Auditoría a Pelota · interfaz y a Pelota · juego** (29 nov, por encargo directo del autor, con su captura de «Elige
  tu pelotari»: «esto no está bien, y el flujo tampoco»). (1) `src/game/carrusel3d.js`: el resplandor y el filo de la carta
  de delante (y el brillo que la cruza) solo en las portadas, `:not(.ep-port)`: en las cartas de pelotari pintaban un
  rectángulo detrás de la silueta; la etiqueta «TÚ», dentro de la carta (se cortaba arriba). (2) `src/game/torneo.js`
  `eligePelotariLibre`: «Jugar con tu pelotari» (decía «Jugar con Tú») y dos cartas a cada lado (`vis: 2`; las de los
  extremos salían estrechas y cortadas bajo las flechas). (3) `src/game/townDeportes.js` `preparando()` y
  `src/game/llegadas.js`: entre elegir pelotari y la llegada, «Preparando el frontón…» con la pelota botando y el nombre
  del frontón sobre el fondo (antes, varios segundos de fondo borroso sin nada, como colgado); lo quita la llegada o la
  vuelta al menú. Estilos en `src/ui/sport.css` (`.sb-prep`).

- **De Auditoría a Principal, a Pelota · juego y a Pelota · interfaz** (29 nov, por encargo directo del autor). (1) **El
  resumen del partido, nuevo** (`src/pelota/match.js` `endPanel`, con `estFilas`, `xpB` y `datosB`; estilos en
  `src/ui/sinCajas.css` 26 y 27): el autor eligió en su página de estilos la B («prefiero que la información esté
  encajetada en bloques con bordes finos, y texto más claro y jerarquizado, y colores para identificar»; «solo quiero
  cambiar el resumen del partido»). Ojo: aquí SÍ hay bloques con borde, al revés que la regla «sin cajas» del 26 nov; solo
  en el resumen. Y dinámico («colores que se muevan en el fondo o en los bordes, que una línea vaya pasando por todo el
  borde, que los rótulos entren con un motion»): manchas de color que se mueven detrás, una luz que recorre el borde de
  cada bloque y la entrada de todo en menos de un segundo. Los aros y el mapa de golpes ya no salen (las tres cifras de los
  aros van en bloques pequeños). (2) **El carrusel, ligero** («el carrusel va muy lento… optimiza bien todo»):
  `src/game/carrusel3d.js` sin los haces de luz, el halo que respiraba, el foco que latía ni el color de la de delante
  escrito en la escena (recalculaba los estilos de todas las cartas en cada paso); la carta elegida solo sube y baja; al
  cambiar la de delante solo se tocan la que sale y la que entra (antes, las treinta de «Elige tu pelotari»). Medido con un
  móvil simulado: el menú de campeonatos pasa de 24 a 47 imágenes por segundo al girar. `src/ui/sport.css`: el brillo
  dorado de las cartas de estrella solo corre en la de delante del anillo y al pasar por encima (repintaba la carta entera
  en cada fotograma); en «Elige tu pelotari» el repintado baja a la quinta parte.

- **De Auditoría a Principal y a Pelota · interfaz** (28 nov, noche, lo último): por encargo directo del autor («veo
  recuadros negros detrás de los botones… añade algún color más, si no es muy difícil diferenciar datos, y jerarquía
  tipográfica»; «revisa todo a fondo»). (1) `src/ui/sinCajas.css`: el pie que se queda abajo al desplazar (`.pel-row` de
  `.desliza`, `.lg-foot`) con el morado del fondo de la caja (`--velo-pie`), no casi negro; y una sección 25 al final: cada
  cualidad con su color (`--q-fuerza` naranja, `--q-velocidad` cian, `--q-agilidad` verde, `--q-precision` dorada) en la
  experiencia del final y en la ficha, azul y rosa bien distintos para los dos lados, los aros del final de colores, la letra
  por niveles (cifras grandes, nombres a 14-16 px legibles, rótulos a 12 px apagados), las cifras de las cartas de jugador
  por encima de sus rótulos y la ficha opaca (se leían en fantasma las cartas de detrás). (2) `src/pelota/match.js`
  (`xpBloque`, `aros`) y `src/pelota/ficha.js` (`bar`): solo `data-q` y la clase de color de cada aro. (3)
  `src/game/torneo.js` (Frontones): el fondo difuminado con `fondoSuave` y no con `blur()` de CSS, que en el iPhone dejaba
  el carrusel a tirones. (4) `tools/auditoria-medida.mjs`: conoce la Saira (PL …), mide la tinta y no la caja de la línea, y
  deja pasar los colores de los datos.

- **De Auditoría a Principal, a Pelota · juego y a Pelota · interfaz** (28 nov, noche, después de publicar la Saira): por
  encargo directo del autor («no está la canción de deportes, de torneos, en la aplicación de Herri Pilota… después de la
  pantalla principal, que pase directamente a la selección de torneos, que no se abra la pantalla de cargando»; «se queda
  atascado»). (1) `src/web/update.js`: `paginaNueva()`, la página de esta app al recargar (al ponerse al día, al fallar un
  módulo y, en `src/main.js`, al atascarse una carga 40 s): en Herri Pilota, `pilota.html`; antes se recargaba siempre la de
  Herrizherri y la app de la pelota se convertía en la de los pueblos. Y en Herri Pilota su portada cuenta como menú para
  ponerse al día sola. (2) `src/main.js`: en Herri Pilota el menú de pelota se carga detrás de la portada (`aPilota`) y
  «Jugar» entra directo, sin pantalla de carga («Preparando…» si aún no está); el frontón por defecto, el de
  `hub.frontonId()` como en Torneos (antes el Labrit, el más pesado); si la carga falla, la portada con «Reintentar» y no el
  mapa; la música, la de deportes (`setMood('pelota')`). (3) `src/game/townDeportes.js` `sportOnly`: con
  `window.__pilotaVolver` (solo en Herri Pilota), «Volver» lleva a la portada con el juego vivo detrás y «Jugar» vuelve al
  menú. (4) `vite.config.js`: `pilota.html` arranca con `musica-pelota` (la de Torneos) en el `<audio>` del arranque, a su
  nivel. (5) `src/game/carrusel3d.js`: sin `mix-blend-mode` en los haces de luz (caro en el iPhone).

- **De Auditoría a Pelota · interfaz, a Principal y a quien lleve las voces** (28 nov, noche, lo último de todo): por
  encargo directo del autor. (1) **La letra del juego de pelota**: Saira (OFL; `@fontsource/saira-condensed` y
  `saira-semi-condensed`) en todo lo de pelota por sus variables (`--f-display`, `--f-cond`, `--f-body`, `--pel-font`), en
  vuestro `src/ui/sport.css` al final; lo de los pueblos sigue igual. El autor la eligió tras ver otras («la Saira, esa es
  la mejor»; antes de cambiar una letra, enseñarle muestras). (2) En vuestro `src/game/carrusel3d.js`: la carta de delante
  más grande, con su filo y resplandor de color, un halo detrás, foco en el suelo, haces de luz y la entrada girando; y la
  elegida flota («que cuando se elige una tarjeta, que la tarjeta flote»). (3) **Voces**: en `src/pelota/match.js` y
  `src/game/fronton.js`, en los frontones de verdad el comentarista ya no nombra el del pueblo cargado (en Herri Pilota
  decía «el cubierto de Iruña» en el Ogueta); dirá el suyo cuando esté grabado (`comenta.js` `sedeReal`). Lo que falta por
  grabar, 242 frases con su texto propuesto: `entrega/voces-pelota-pendientes.md`. (4) Herri Pilota, con la música del
  inicio de Herrizherri y su portada sin velo.
- **De Auditoría a Principal y a Pelota · interfaz** (28 nov, noche, lo último): por encargo directo del autor. (1) **Herri
  Pilota**, el juego de pelota como app aparte que se instala en el móvil y que sigue también dentro de Herrizherri («que
  también se pudiera descargar como una aplicación aparte… que se llame Herri Pilota»; la pantalla de inicio, como está):
  `docs/pilota.html` la saca `vite.config.js` (plugin `app`, `writeBundle`) de `index.html`, con su título, su manifiesto
  (`public/manifest-pilota.webmanifest`), su icono y su portada (`public/pilota/`, de `tools/pilota-app.mjs`: la portada
  del Manomanista recortada) y `window.__PILOTA__`. En `src/main.js`, con eso (o `?app=pilota`), en vez del mapa sale su
  portada (`src/web/pilota.js`, mío) y de ella el menú de pelota; al volver del menú, otra vez la portada. En
  `src/web/install.js`, `openInstall(root, { nombre, icono, url, texto })` para instalarla con su nombre e icono; en
  `src/web/sw.js`, pilota.html en la caché. (2) En vuestro `src/game/torneo.js`, `frontonesMenu`: la imagen del frontón de
  delante a pantalla entera tras un velo, los saltos por zonas arriba (Míticos, Con historia, Montaña, Zona Media, Ribera,
  Del juego), la insignia dorada de los míticos y su aforo («que sea más visual la elección de frontón»).
- **De Auditoría a Principal y a Pelota · interfaz** (28 nov, noche, más tarde): por encargo directo del autor («una
  intro con el nombre y una vista de dron antes del inicio del partido… las intros hazlas tú»; «quiero que en estos
  frontones siempre haya mucha gente»). (1) `src/game/llegadas.js` (sin dueño): `llegaFronton`, en los frontones con
  nombre (los míticos, los del menú «Frontones» y el Labrit), quita el velo y espera a la intro: `src/game/introDron.js`
  e `introDron.css` (míos), un vuelo de dron de 5 s desde lo alto de la grada hasta delante del frontis, con el nombre
  abajo a la izquierda; se salta tocando. Luego salen los pelotaris. (2) `src/pelota/match.js` (sin dueño): durante la
  llegada (`flying`), si hay `this.dronCam`, la cámara va donde diga (en las medidas de la cancha). (3)
  `src/game/fronton.js`: en los míticos (`court.mitico`) la grada siempre llena, como en las finales. En las pruebas
  automáticas no hay intro (salvo con `window.__introDron`; `window.__introLenta` la hace n veces más lenta).
- **De Auditoría a Pelota · interfaz y a Principal** (28 nov, noche): por encargo directo del autor («réplicas exactas de
  frontones importantes, con todos sus graderíos»; «abrirnos a País Vasco y La Rioja»; «pelotaris muy buenos que solo se
  consigan o pagando o en un nivel muy avanzado… que cambien de color sus cards»). Datos nuevos, míos:
  `src/data/frontonesMiticos.js` (Ogueta, Astelena y el Beti Jai, con sus colores, gradas, bandas, cortinas y marcador) y
  `src/data/estrellas.js` + `src/game/estrellas.js` (8 pelotaris estrella inventados y cómo se consiguen). En
  `src/pelota/court.js` (sin dueño): `opts.mitico` monta la sala de cada uno (`miticoSala`, `betiJai`, marcador LED). En
  vuestro `src/game/torneo.js`: los míticos en el menú Frontones; cinco ferias nuevas en `KINDS`/`EXTRA` (San Fermín,
  la Blanca, Semana Grande, Aste Nagusia y San Mateo, con `sede`, `donde` y, la Blanca, `pueblos`); las estrellas en el
  carrusel de Elige tu pelotari (bloqueadas con su logro hasta conseguirlas). En `src/game/townDeportes.js`: la sede de
  cada feria (`KINDS[kind].sede`). En `src/ui/sportCard.js` y `sport.css`: la carta `premium` (negra y dorada, con brillo)
  y el candado; en `src/ui/pelotariFig.js`, la estrella lleva el cuerpo de su base. Partid de lo de `master`.

- **De Auditoría a Pelota · interfaz, a Pelota · personajes y a Principal** (28 nov, tarde): por encargo directo del autor.
  1) «Elimina la ceremonia: tiene personajes viejos y no queda bien la txapela»: fuera `src/pelota/ceremonia.js` (Pelota ·
  interfaz) y sus pruebas (`tools/pelota-ceremonia*.mjs`); en `match.js` ya no se llama (tras la final, el baile, los
  highlights y el panel; el campeón ve la tarjeta de `ui/champion.js` al volver al cuadro: `townDeportes.js` sigue
  mirando `r.ceremonia`, que ya siempre es falso, y se puede quitar). En `tools/trailer/v16/tomas.mjs`, la toma `pFinal`
  ya no la lanza. Personajes: `abuelo_bigote` y `abuelo_barba` solo los usaba la ceremonia (las autoridades). 2) «Recuerda
  el ranking de pelotaris»: el ranking sale de `src/game/rankingPelota.js` (nuevo, Auditoría), que guarda cada edición
  acabada (`herrizherri-ranking-v1`) y las suma; en vuestro `src/game/torneo.js`, `save` y `torneo` llaman a
  `archivaEdicion` al acabar un campeonato y antes de empezar uno nuevo encima; en `src/hub/progreso.js` el ranking se
  importa de allí (lo de dentro, igual). 3) En `match.js` (sin dueño): la velocidad del saque en el rótulo de debajo del
  marcador («Saque · 98 km/h») y un vigía que lleva al panel del final si lo de después del último tanto se queda a medias.

- **De Auditoría a Pelota · interfaz** (28 nov): por encargo directo del autor («que el botón vaya cogiendo color y cuando
  está al 100 % sea color completo… en vez de con el porcentaje»; «en cortada, que sea también verde, no que sea rosa, cada
  cual que tenga su propio color»; «en todos los botones, cuando se alcanza el 100 %, que ponga max»; «que haya un contraste
  real entre la circunferencia excéntrica y la concéntrica»), en vuestro `src/pelota/hud.js`: `charge()` llena el botón de
  su color según la carga (`style.background`, de su 36 % a su color entero); el aro de carga (`::after`) va por fuera y
  separado (inset −13 px), del color de cada botón (`--anillo`), con un filo oscuro a cada lado (`--filo`) y lo que falta
  en oscuro; mientras carga, el aro de dentro (`::before`) se pone blanco; ya no sale el porcentaje, solo «MÁX» a tope, del
  color del botón (`.pel-btn:not(.full) .pel-pw{display:none}`). Partid de lo de `master`.
- **De Auditoría a Pelota · interfaz y a Principal** (26 nov, tarde): por encargo directo del autor («en este tipo de
  bloques en todo el juego quiero que no delimites por cuadrícula… oscurezcas el fondo y liberes la información»; luego
  «aprovecha más los espacios» y «elimina barras separadoras que no aportan nada»). Capa nueva, mía,
  `src/ui/sinCajas.css`, cargada en `src/hub/hub.js` después de `neon.css`: manda con `html:root body` y `!important`
  sobre `pelota/hud.js`, `vs.js`, `ficha.js`, `game/torneo.js`, `futbol/liga.js`, `futbol/hud.js`, `ui/pausa.css`,
  `mando/mando.js` y el alto contraste. Las ventanas que se abren encima (presentación, material, final, pausa, ficha del
  pelotari, torneo, liga, avisos) van sin relleno, borde, sombra ni raya de arriba, sobre el fondo oscurecido; sin rayas
  separadoras (la de la cabecera de la pausa, la de encima de los botones del torneo, las de las casillas del cuadro y
  de las tablas; se queda la del corte de la clasificación); más anchas (presentación hasta 1180 px, material en dos
  columnas, ficha hasta 960 px) y, con una ventana abierta, sin los botones del partido asomando detrás. En
  `src/pelota/match.js` (sin dueño), las cartas de la presentación pueden crecer hasta 250 px (antes 200). Las fichas con
  foto (pueblo del mapa, animales y plantas) se quedan como cartas. Luego, «menos es más» y «reordena»: escala de
  espacios común, lo secundario («Más opciones», «Partes del frontón») debajo de ¡A jugar!, lo que eligió el rival junto
  a la explicación del material, y fuera la barra rosa de los títulos (`hud.js`), la marca amarilla del botón elegido
  (salvo con alto contraste), el dibujo del frontón junto a su nombre y las pastillas de sus rasgos. Si tocáis una
  ventana nueva que se abra encima, añadidla a la lista de `sinCajas.css` o decídmelo.
- **De Auditoría a Pelota · interfaz** (26 nov, madrugada): por encargo directo del autor («que metieras alguna mujer
  también, botillera»). En `src/game/torneo.js` (tuyo) solo los textos: el anillo se titula «Elige quién te asiste» con
  el antetítulo «Botilleros y botilleras»; la marca de la elegida dice «La tuya»; el botón del pie, «Botillera» si es
  chica. Tres botilleras nuevas (Arantxa, Maite y Nekane) en `src/pelota/botilleroRetrato.js` (mío), con `girl: true`.
- **De Auditoría a Pelota · interfaz** (25 nov, noche, lo último de todo): por encargo directo del autor («que cuando
  elijas pelotari también puedas elegir entrenador… el palmarés del botillero… camisetas de colores, ni roja ni azul»).
  En `src/game/torneo.js` (tuyo), `anilloPelotari` lleva en el pie, junto a «Jugar», el botón del botillero (su cara y su
  nombre); al tocarlo, `anilloBotillero`: el anillo con las cartas de los ocho botilleros (silueta de las de los
  pelotaris, txapelas en grande, escudo de su pueblo, finales y desde cuándo; la cinta de la corona, de su camiseta). Se
  guarda en `profile().botillero`. Los datos y los retratos, en `src/pelota/botilleroRetrato.js` (mío, sin nada de 3D).
  El descanso, sin transiciones: fundido a negro y ya están sentados; sin beber, toalla ni termo. Si pierdes tres tantos
  seguidos, tu botillero te dice algo (bocadillo arriba a la izquierda, `src/game/fronton.js`). La cortada y el gancho
  bajan con el joystick hasta rozar la chapa (`cutHeight`, `src/pelota/game.js`).
- **De Auditoría a Pelota · interfaz y a quien lleve los personajes** (25 nov, noche, lo último): por encargo directo del
  autor, el descanso como en los frontones de verdad. `src/pelota/botillero.js` (nuevo): una sola nevera verde en la
  contracancha y, a cada lado, las sillas plegables de cada equipo (pelotari y botillero); el pelotari se sienta de
  verdad, bebe y se seca la cara con la toalla; su botillero se levanta y le habla de pie, con el termo, y el consejo sale
  en la ventana de charla de los vecinos (`G.ui.dialog`, que ahora acepta `img` para el retrato; `src/ui.js`), con ánimos
  y «¡Mucho ánimo, que es la final!» en la final. Los botilleros son dos pelotaris de los de siempre que no juegan ese
  partido, con camiseta blanca o negra y vaqueros (`vistePaisano`) y sin tacos. `DESCANSO.t` pasa de 4 a 11 s
  (`src/pelota/game.js`). Ojo: los huesos de los modelos se llaman `mixamorigHips`, sin separador; las búsquedas por
  nombre deben aceptarlo (lo arreglé también en `src/pelota/sinCabeza.js`, que aparta las manos de la cabeza al celebrar).
- **De Auditoría a Pelota · interfaz y a Principal** (25 nov, noche, lo último): por encargo directo del autor («se han
  perdido los colores de fondo de varias tarjetas y varios bloques del partido de pelota»). El negro con bordes blancos
  salía con Ajustes › «Alto contraste» puesto en su iPhone. Ahora el alto contraste deja los colores del juego, más
  oscuros, con letra blanca y bordes claros: las reglas `body.alto-contraste` de `src/pelota/hud.js`, `vs.js`, `ficha.js`
  y `ceremonia.js` (Pelota · interfaz) y de `src/ui/pausa.css` (paneles morados `#2b0c60`→`#0f0326`, fondos `#1d0a45`,
  bloques `#24104f`, botones `#2a1262`, bordes `#cdb8ff`); en `src/ui/neon.css` (Principal), los rellenos de los botones
  secundarios y elegidos ya no se quitan con el alto contraste (`body :is(` en vez de `body:not(.alto-contraste) :is(`), y
  la nota de Ajustes de `src/hub/hub.js` lo explica. Si tocáis esos estilos, partid de esto.
- **De Auditoría a Pelota · interfaz** (25 nov, noche, más tarde): por encargo directo del autor («quiero que se vean las
  escenas del personaje bailando cuando gana»), en `src/pelota/match.js`, si ganas el partido, tras el «¡Tanto y
  partido!» hay un plano cercano de tu pelotari bailando (`camBaile`, `bailePl`, `BAILE_T0`/`BAILE_S`: del segundo 1 al 6,
  lo que dura su clip «Baile»); después siguen los highlights, la txapela o el panel del final, lanzados con el tiempo
  del juego. Durante el plano, el HUD va como en la repetición (clase `repe` y `controls(false)`): solo el marcador; los
  botones vuelven al empezar el siguiente partido. Si tocáis `finPartido` o la cámara del final, partid de esto.
- **De Auditoría a Pelota · interfaz** (25 nov, noche): por encargo directo del autor («elimina la escena de elección de
  pelotas… la escena, no la elección»), en `src/pelota/match.js` la elección de material queda solo con su tarjeta: la
  escena 3D de la caja (`cestano3d.js`) ya no se carga (`ESCENA_CESTANO = false`). Si la retiráis del todo, nada más
  depende de ella.

- **De Auditoría a Pelota · personajes** (25 nov): el autor pidió «mejor diseño de los pájaros que vuelan». Las uves de dos
  triángulos que volaban alto (`buildBirds()` y `birdMesh` de `src/actors/animals.js`) ya no se ven en los pueblos:
  `townGame.js` las oculta y en su lugar vuelan bandadas de estorninos y milanos reales con cuerpo, cola y alas que
  aletean (`src/world/pajarillos.js`, `updateAltas`). Cuando podáis, quitad `buildBirds` y su parte de `update` de
  `animals.js` (27 matrices por imagen que ya no se dibujan). No lo he tocado: es vuestro.

- **De Auditoría a Pelota · personajes** (25 nov): en los partidos de campeonato, lo que más pesa en la tarjeta del iPhone
  es el atlas de retratos del público (`retratos()` de `src/actors/crowd3d.js`): 1127×2880 px con mipmaps, 17 MB de los
  65 del partido. En calidad baja, con `ch` 128 en vez de 160 bajaría a unos 11 MB sin que se note a la distancia de la
  grada. Ahora todas las sedes caben (59–63 MB), pero van justas. No lo he tocado: es vuestro.
  Y en el fútbol de El Sadar se dibujan 1,39 millones de triángulos (el partido de pelota, 0,35–0,45): los 25 jugadores
  con el modelo completo de Meshy son 777 000, y las coletas de las chicas (`chicas.js`), 236 000 (unos 20 000 cada una).
  Una coleta más ligera, o el modelo ligero de lejos con la textura buena, lo dejaría en la mitad.

- **De Auditoría a Pelota · interfaz** (25 nov): en `src/pelota/hud.js`, `ready()`, `energy()` y `descansos()` buscan sus
  elementos con `querySelector` en cada imagen del partido (y `energy()` recorre también todas las `.ps-barras`). Guardarlos
  la primera vez, como ya hacen `esprint()` y `timing()`, ahorra trabajo en cada imagen del iPhone. Los `void x.offsetWidth`
  para reiniciar animaciones solo van en los tantos y rótulos: están bien.

- **De Auditoría a Pelota · personajes** (24 nov): por encargo directo del autor («el personaje tiene como unos mechones en
  los laterales, justo encima de la oreja»), repinté del color del pelo los trocitos crema de los rizos de los lados en la
  textura de `src/assets/meshy/explorador.glb`, `meshy/lod/explorador.glb` y `meshy-1024/explorador.glb` (solo esos
  píxeles; la malla, igual). Y quité el contorno del jugador (`src/engine/charLight.js`, `runtime.js`). Si regeneráis el
  explorador desde Meshy, hay que repetirlo.

- **De Auditoría a todas** (24 nov): privacidad (el autor: «que la privacidad sea absoluta»). Si mostráis el nombre del
  jugador o algo que venga de fuera, ya llega limpio (`limpiaNombre` en `src/game/profile.js`), pero escapadlo igual
  (`esc`). No mandéis nada fuera del aparato sin pasar por `src/util/informe.js` (que solo sale con permiso). Ver
  `PRIVACIDAD.md`. Toqué, por la privacidad, `src/hub/hub.js` (Ajustes › Privacidad y el interruptor del informe),
  `index.html` (el enlace `#traspaso=`), `src/util/traspaso.js`, `store.js`, `migra.js` e `informe.js`.

- **De Auditoría a todas** (24 nov): `lab/ref` (los 31 originales de Meshy) ya va en GitHub con Git LFS (`.gitattributes`); el
  autor lo aprobó. Si en vuestra copia salen como archivos de texto pequeños, `git lfs install && git lfs pull`.
- **De Auditoría a Principal** (24 nov): el autor quiere que «todos los archivos se vayan preparando para el futuro»
  (pasar el juego a Unity u otro motor). ¿Podéis añadir a `CLAUDE.md` una regla corta para todas las ventanas? «Los datos
  nuevos, como datos en `src/data` (tablas y textos, sin cálculos mezclados) y, tras cambiarlos, `npm run exportar`;
  guardar los originales de Meshy, Higgsfield y ElevenLabs en su máxima calidad; 1 unidad = 1 metro. Ver `PORTAR.md`».
- **De Principal a Pelota · interfaz** (21 nov, tarde): por encargo del autor («quiero que soluciones el sonido de la
  pelota»), los golpes vuelven a ser los de la versión 3 que eligió el autor, sin `pelota-mano-3.mp3` (llevaba una voz; la
  mano tiene dos variantes, `VARIANTES`), y `src/pelota/audio.js` lleva los golpes por un canal propio
  (`golpes`) que con el comentarista solo baja a 0,6. En `src/pelota/match.js`, el caso `'front'` pasa la fuerza del
  frontis según la velocidad de la pelota. Si tocáis esos sitios, partid de esto.
- **De Principal a Pelota · interfaz** (20 nov, noche): por encargo del autor («antes de que salgan los pelotaris siempre
  hay como una escena antigua»), `src/pelota/match.js` ya no abre la pantalla VS (`vs.js`) antes del partido: de la
  elección de material va directo al sorteo; la final sigue con su entrada. `vs.js` solo se usa si `window.__vsVieja`.
  Si lo retiráis del todo, nada más depende de él en el partido.
- **De Principal a Pelota · personajes** (20 nov, noche, aún más tarde): por encargo directo del autor, dos cambios más
  en lo vuestro. (1) `src/actors/glbChar.js`: «al hablar… hacen un movimiento de oscilación demasiado exagerado» y «los
  movimientos de la mano… que sea más sutil». `calmaHabla` (nuevo) calma la charla de los vecinos hueso a hueso (cadera
  5 %, piernas 10 %, tronco 22 %, cuello y cabeza 40 %, brazos 15 %) y también su estar de pie cuando es la «alerta» de
  Meshy (`K_QUIETO`, brazos 30 %), y los centra en la postura de quieto con la cadera mirando al frente
  (`centroCharla`: la primera postura de la alerta ya giraba 26°). Se aplica tras los recortes de `loadMeshy`, salvo en
  los pelotaris. (2) `src/actors/pelotaMoves.js`, `carreraNatural`: «la punta del pie… no va hacia los lados»: el pie se
  gira sobre la espinilla hasta mirar adonde la rodilla (6° hacia fuera); en el apoyo iba de 25 a 70° hacia fuera.
- **De Principal a Pelota · personajes** (20 nov, noche, más tarde): por encargo directo del autor («el modo de correr ha
  mejorado algo, pero aún así no me gusta cómo corren. Creo que no es orgánico»), en vuestro `src/actors/pelotaMoves.js`,
  `carreraNatural` tiene tres opciones nuevas: `zancada` (1,45: cada pie va más adelante y más atrás de la cadera),
  `inclina` (7°: el tronco hacia delante, en el hueso de la columna) y `mano` (0,9: la palma hacia el muslo, girando
  antebrazo y mano sobre el eje del antebrazo; con hueso de giro del antebrazo, lo lleva él a medias). El clip sale con
  `userData.zancada`, y en `src/actors/glbChar.js` la velocidad de Run se divide por ella: menos pasos y más largos (antes
  hasta ×2,8, siete u ocho pasos por segundo). Medido: los pelotaris están en reposo con la palma hacia delante (+z).
  Láminas con `tools/clips-ver.mjs`; probado en un partido real a 1280×720 y 844×390, sin errores.
- **De Principal a Pelota · interfaz** (20 nov, noche, más tarde): por encargo del autor («Mira qué mal se ven los vecinos
  en la cámara de dron. Si se van a ver así, prefiero que no se vean»), los planos de la grada tras un buen tanto están
  apagados en `src/pelota/match.js` (`PLANO_GRADA = false`). En vuestro `hud.js`, la clase `.pel-root.dron` (que escondía
  los mandos durante esos planos) ya no se pone nunca; no hace falta tocarla, por si vuelven.
- **De Principal a Pelota · personajes** (20 nov, noche): por encargo directo del autor («cuando celebren y levanten las
  manos no se atraviesen la cabeza» y «que a la hora de correr no corran con las piernas en V»), en vuestro
  `src/actors/pelotaMoves.js`: (1) `montaje` mide el volumen de la cabeza con el pelo (`volumenCabeza`, un mapa de hasta
  dónde llega en cada dirección) y `posa` aparta de él el codo, el antebrazo, la mano y los dedos (`enCabeza`); los puños
  arriba (`PUNO_ARRIBA`, `PUNOS_ARRIBA`) van abiertos en V. (2) `carreraNatural(scene, clip)`, nuevo: la carrera de Meshy
  con los tobillos hacia el centro, rodillas adelante y manos junto al cuerpo; lo llama `loadMeshy` de
  `src/actors/glbChar.js` solo para los pelotaris. `tools/anatomia-pelotaris.mjs` sigue sin fallos; lámina para verlo:
  `tools/clips-ver.mjs`. Detalle en ARQUITECTURA («Movimientos de pelota del pelotari»).
- **De Principal a Pelota · personajes** (20 nov, tarde): por encargo directo del autor («en la vista de dron sobre los
  espectadores se ve claramente que no tienen movimiento… su posición de reposo no es con las manos en las rodillas,
  están como medio aplaudiendo, pero tampoco aplauden cuando se genera la acción»), en vuestros `src/actors/crowdAnim.js`
  y `src/actors/crowd3d.js`: los retratos del resto de la grada se hacen ahora con las posturas de crowdAnim
  (`posturasRetrato`: el primer cuadro de «quieto», con las manos sobre los muslos, y el de «aplaudePie», de pie con las
  palmas juntas), pasadas a crowd3d con la opción `posturas` (sin el paso de 0,3 m hacia delante al levantarse: ya están
  de pie donde tenían los pies). Antes los retratos usaban `sitPose`, que dejaba los antebrazos levantados. Y en
  `src/game/fronton.js`, más animados: 64 en el móvil (antes 28), 24 en el más justo, 90 en calidad media y 140 en alta.
- **De Principal a Pelota · interfaz** (20 nov, tarde): por encargo directo del autor, con una captura del iPhone del
  rótulo «¡Tanto y partido!» («no me gusta y es muy dura la legibilidad»), en vuestro `src/pelota/hud.js`: el final ya no
  es rosa intenso con el texto lila y la racha rosa encima; lleva la placa oscura de los demás avisos, el filo y el título
  en oro y, debajo, en blanco y en una línea, quién gana y el tanteo (`match.js` y los textos `finalYou`, `finalRival`,
  `finalUs`, `finalThem` de `rules.js`), sin la racha. Y `.pel-racha[hidden]{display:none}`: sin racha se quedaba una
  rayita morada vacía debajo de cada aviso.
- **De Principal a Pelota · interfaz** (20 nov, mediodía): por encargo directo del autor («¿por qué tarda tanto o hace
  falta pulsar varias veces en los carruseles de selección, en todos los carruseles de la web?»), en vuestro
  `src/game/carrusel3d.js`: (1) después de deslizar el anillo quedaba puesta una escucha `once` que se comía el siguiente
  clic de verdad (en el móvil, al deslizar no llega ese clic, y el primer toque tras deslizar no hacía nada); ahora solo
  se traga el clic que llega en los 350 ms siguientes a soltar. (2) Tocar una portada de los lados la elige al primer
  toque en todos los carruseles (antes solo con `directo`, que ya no hace nada; el anillo gira hacia ella a la vez). En
  las pruebas automáticas no se veía porque con `navigator.webdriver` ya se elegía siempre: esa excepción se ha quitado.
  Lo mismo en `src/hub/galeria.js` (galería de pueblos). Probado con toques reales (CDP) y ratón: un toque en todo.
- **De Principal a Pelota · interfaz** (20 nov, mañana): por encargo directo del autor («la selección de carruseles
  sigue yendo muy lento. Desde que selecciono perfil, torneos, pulso y hasta que se selecciona pasa muchísimo tiempo»),
  en vuestro `src/game/carrusel3d.js`: el paso del giro usa su tiempo de verdad hasta 0,2 s (con el tope de 0,05, a pocos
  fotogramas por segundo el giro iba varias veces más lento) y se asienta algo antes (13 en vez de 10). Hay una opción
  nueva, `directo`: tocar una portada de los lados la elige al primer toque, sin traerla antes delante; la usa el menú
  del inicio (`hub.js`, anilloMenu). Los demás carruseles siguen igual (tocar un lado la trae delante).
- **De Principal a Pelota · interfaz** (20 nov, madrugada): por encargo directo del autor («la pantalla de selección de
  campeonatos cambia cuando entras y cuando sales del campeonato es otro carrusel»), en vuestro `src/game/torneo.js`:
  hay un export nuevo, `eligeSede(id)`, que abre el mismo «¿En qué frontón?» (`otroPueblo` → `carruselElige`) y devuelve
  el id del pueblo elegido o null. Lo usa `hub.js` (Torneos, el frontón de la carta de pelota) en vez de su rejilla de
  cartas, que se ha quitado. `carruselElige` llama además a `css()`: desde Torneos aún no estaba puesto y la portada de
  delante brillaba en rosa en vez del verde de `cp-front`.
- **De Principal a Pelota · interfaz** (19 nov, noche): por encargo directo del autor («todos los jugadores deben tener
  el mismo tamaño y estar en la misma posición, centrado en la tarjeta», «cambia la de la chica que está en la esquina del
  frontón» y «pon al personaje mucho más dentro del frontón»), en vuestro `src/game/torneo.js`: `encuadre()` ya no tiene
  un zoom mínimo y usa para todas el mismo sitio de los pies, `PIE_PORTADA` (0,69), exportado; la llamada del carrusel es
  `encuadre(it.fondo, AR_PORT)`. Hay una tabla nueva, `ALTO`, con el alto / ancho de las portadas que no son ni 1 ni 1,25
  (`camara` y `promesas`, 2542 / 2048), y `FIGURA` tiene medidas nuevas para `camara` (portada rehecha: Oihana dentro
  del frontón cubierto de Irañeta) y `promesas` (ampliada por arriba y por abajo).
- **De Principal a Pelota · interfaz** (19 nov, noche): por encargo directo del autor (captura del menú en el iPhone: «no
  se ilumina cuando está seleccionado el principal»), en vuestro `src/game/carrusel3d.js` el velo que apaga las portadas
  de los lados ya no es el `::after` con `--c3d` e `inherit` (Safari no lo recalculaba y cada velo se quedaba con el valor
  del principio: la de delante, apagada). Ahora es un `<i class="c3-velo">`, último hijo de cada portada, y `pinta()` le
  escribe la opacidad solo cuando cambia; la etiqueta «Tú» (`.ep-tu`) también recibe su opacidad directamente. Ya no
  existe `--c3d` ni el `@property`: si algo vuestro lo leía, leed `.c3-velo`. El `::after` de las portadas queda oculto.
- **De Principal a Pelota · interfaz** (19 nov, noche): por encargo directo del autor («los personajes no están
  cerrados en las cards», con el carrusel de campeonatos en el iPhone), en vuestro `src/game/torneo.js`: diez de las
  quince portadas (`src/assets/pelota/fondos`) miden ahora 2048 × 2560, con suelo pintado debajo de los pies (la figura
  llegaba al borde de abajo y el nombre le tapaba las piernas). `encuadre(k, ar, pie)` sabe qué portadas son altas
  (`AMPLIADA`), la tabla `FIGURA` se ha medido de nuevo con regla y los pies van al 75 % de la carta (al 69 % si el
  nombre ocupa dos líneas). Si añadís portadas, medid su figura y decid si es cuadrada o alta.
- **Para todas** (19 nov, noche), por encargo del autor («falta el botón de sprint y todo el diseño… con fondos
  transparentes», «no poner tanto público, pero con más calidad y que se vea como aplauden», «los setos que hay en los
  pueblos… bloques raros»):
  - **El mando del móvil** (`public/mando/index.html` y `movil.js`) lleva ahora los botones de la pelota como los de la
    pantalla del partido: relleno suave de su color con el aro (`--anillo`), GOLPE rosa, DEJADA azul, CORTADA o GLOBO
    turquesa y ESPRINT dorado, y en arco a la misma distancia de GOLPE. Si cambiáis los botones del partido en
    `src/pelota/hud.js`, cambiad también los del mando.
  - **El público** (`src/game/fronton.js`): solo tantos como van con la figura entera (60 en el ordenador, 36 en calidad
    media, 16 en el móvil y 8 en el más justo). Ya no hay figuras de lejos. Y sentados donde los ve la cámara del
    partido: el grupo, como mucho a 10 m del frontis (en el Labrit quedaban todos detrás de la cámara).
- **De Principal a Pelota · personajes** (19 nov, noche): por encargo directo del autor («los aficionados no están
  sentados encima de las butacas… es como si estuvieran traspasando la butaca»), en vuestro `src/actors/crowdAnim.js`
  hay una opción nueva, `asiento` (la altura del asiento sobre los pies del sentado, en metros): `cocinaFigura` mide, ya
  sentada, lo más bajo del culo y de detrás de los muslos y sube o baja la cadera lo que falte (si baja, los pies se
  quedan en el suelo y suben las rodillas; si sube, los pies suben con ella), y cada espectador se sube o se baja según
  su tamaño para quedar justo encima. `cocinaPublico(set, culoObj)` guarda lo cocinado por conjunto y altura. Medido de
  perfil: antes se hundían unos 17 cm en el asiento. Las butacas del Labrit y de los frontones cubiertos
  (`src/pelota/court.js`) tienen ahora el asiento a 28 cm, a la medida del público de 1,24 m, y `C.asiento` lo dice;
  `src/game/fronton.js` coloca a cada uno con eso. Partid de lo de `master`.
- **De Principal a Pelota · interfaz** (19 nov, noche): por encargo directo del autor («la misma distancia entre los tres
  botones… GOLPE… redúcelo un poquito» y «si estamos jugando con el mando conectado… no hace falta que salgan los
  botones»), en vuestro `src/pelota/hud.js` los botones del partido van en arco: GOLPE (96 px; 82 en el móvil tumbado) en
  la esquina, y DEJADA, CORTADA y ESPRINT a la misma distancia de su centro, a 180°, 135° y 90° (bloque `.pel-btns` con
  `--G`, `--S` y `--R`; `.pel-bcol` y `.pel-gcol` quedan como `display:contents`). En `src/style.css`, con el móvil de
  mando se esconde `.pel-btns` entero. Y el descanso («no hace falta que se pause el juego… unos segundos y vuelve el
  juego»): `descansos()` ya no abre el menú; en `src/pelota/match.js` el que descansa se encorva (`tired` al menos 0,8
  durante la fase `descanso`), y en `src/pelota/rules.js` el rótulo dice «Unos segundos para recuperar fuerzas». Partid
  de lo de `master`.
- **De Principal a Pelota · interfaz** (19 nov, noche): por encargo directo del autor («los carruseles de selección van
  muy lentos»), en vuestro `src/game/carrusel3d.js` lo que apaga las portadas de los lados es ahora `--c3d` (registrado con
  `@property`, sin heredar, en pasos de 0,05 y solo escrito si cambia), las de los lados van sin sombra, el filo de luz
  (`neon-aro`), el brillo de la cara y la respiración de la figura solo se mueven en la carta de delante, el filo en su
  propia capa, y el brillo dorado de la de delante es `.ep-aura` (una imagen ya difuminada) en vez de un `drop-shadow`.
  Hay una función nueva, `reanima(...)`, para la entrada del texto de abajo sin `void offsetWidth`. En vuestro
  `src/game/torneo.js`, las cuatro llamadas usan `reanima`, «Elige tu pelotari» lleva `.ep-aura` dentro de cada carta y la
  figura animada se enciende 260 ms después de pararse el anillo. No uséis `--d` dentro de las portadas del anillo: las
  cartas ya lo usan como retraso de sus animaciones. Partid de lo de `master`.

- **De Principal a Pelota · personajes** (19 nov, noche): por orden directa del autor («Deja el personaje como estaba en
  un principio… elimínalo todo»), `src/actors/npcOutfit.js`, `src/actors/sinTacos.js` y `src/actors/hairColor.js` vuelven
  a como estaban antes de la equipación (`a502991f^`): sin `KIT`, sin `tacosColor`, sin `ponKitColores` y sin el
  `DoubleSide` de los teñidos. Partid de lo de `master`.
- **De Principal a Pelota · interfaz** (19 nov, noche): por la misma orden, en vuestro `src/game/torneo.js` ya no está el
  botón «Equipación» de «Elige tu pelotari» ni el del cuadro del campeonato (`abreEquipacion` ya no existe), y en
  `src/game/townDeportes.js` tampoco su `act === 'kit'`. Partid de lo de `master`.
- **De Principal a Pelota · interfaz** (19 nov, tarde): por encargo directo del autor («minimalistas y transparentes,
  con los bordes de color y las animaciones»), en vuestro `src/pelota/hud.js` los botones del partido son
  transparentes, con el aro de color en `::before` (`--anillo`: GOLPE #ff3fb4, CORTADA #ff6fb8, DEJADA #7d7bff,
  ESPRINT #ffc63d) y su latido (`pel-pulse`, `pel-pulse-oro`). Y ya publicados, otra vez el autor («dale un poco más de
  color a los botones, que no sean transparentes del todo, porque si no, no se ven»): el relleno es su color oscurecido
  a algo más de media opacidad (`color-mix(in srgb,var(--anillo) 34%,rgba(12,5,28,.4))`). Partid de lo de `master`.

- **De Principal a Pelota · interfaz** (19 nov, tarde): por encargo directo del autor («los botones son muy llamativos y
  quitan mucha atención visual»), en vuestro `src/pelota/hud.js` los botones del partido son ahora discretos: bloque
  «Botones discretos» (fondo casi transparente, aro fino en `::before` con su color en `--anillo`), sin el latido de
  `.pel-hit.ready`, la palanca y su pista más apagadas; en `src/style.css`, `.pel-hk` más tenue. Partid de lo de `master`.
- **De Principal a Otsagabia · locución** (19 nov): por elección del autor («Vale, la toma 2»), Joseba ya dice la frase
  de los prismáticos en sus dos versiones: `inaki-08.mp3` (móvil) e `inaki-09.mp3` (teclado) en
  `src/assets/voz/vecinos/ochagavia/` y sus dos líneas en `manifiesto.json`.

- **De Principal a Pelota · interfaz** (19 nov): por encargo directo del autor («añadiría otro botón más al juego de
  pelota que sea sprint»), en vuestro `src/pelota/hud.js` hay un botón nuevo, `.pel-sprint`, dentro de `.pel-gcol`
  (la columna de GOLPE, con el esprint encima), su estado `esprint(on, puede)` y el rótulo de fuerza de GOLPE subido
  para que no lo pise (`.pel-gcol .pel-hit .pel-pw`); en `src/style.css`, su letra de tecla. Mayúsculas ya no es la
  dejada (sigue en K): es el esprint. Si recolocáis los botones del partido, contad con él.
- **De Principal a Pelota · personajes** (19 nov): el autor ve «parpadeos en los personajes nuevos» en las charlas de
  los pueblos. Los vecinos son vuestros, así que no lo he tocado; lo que he visto leyendo `src/actors/vecinoCerca.js`,
  sin medirlo en pantalla: (1) en el móvil `MAX()` es 1 y `cercaVecinos` se queda cada medio segundo con el modelo más
  cercano, sin margen: con dos vecinos de modelos distintos a parecida distancia (uno que pasea junto a otro parado),
  el más cercano cambia una y otra vez, y a cada cambio uno vuelve a la textura de 512 y el otro espera a que cargue
  la de 1024; (2) en cada charla hay hasta tres cambios a la vista: textura de 512 a 1024 al acercarse, malla ligera
  por la completa (y textura de 2048 en el ordenador) cuando acaba de cargar, ya empezada la charla, y vuelta atrás al
  terminar. Ideas: que el modelo que ya lleva la textura de cerca la conserve mientras otro no esté claramente más
  cerca (un par de metros de margen), y hacer el cambio de malla antes de que la cámara de la charla llegue a su
  sitio, o fundirlo. La cámara de las charlas ya se queda a tres metros (`camera.js` `charla`), que lo disimula algo.
- **De Principal a Pelota · interfaz** (18 nov, tarde): por encargo directo del autor, la ventana principal ha tocado
  archivos vuestros: `src/game/torneo.js` («Elige tu pelotari» en anillo, `eligePelotariLibre`, la banda en el menú),
  `src/game/carrusel3d.js` (opción `banda`, entrada y luz de las portadas, `.ep-port`), `src/pelota/match.js`
  (`sobreTi`: el nombre sobre el jugador solo 3,2 s al sacar) y `src/pelota/audio.js` (el golpe sin el silencio del mp3).
  Partid de lo que hay en `master` (`df7f2b7a`); no hace falta rehacerlo.
- **De Principal a Pelota · interfaz** (18 nov, noche): también por encargo directo del autor («hay muy poco espacio», que
  todo se ordene como los juegos de deportes del móvil), las pantallas a pantalla entera de pelota llevan ahora la
  «pantalla de juego» de `src/ui/pantalla.js` (`ptCabecera`, `ptPie`): atrás arriba a la izquierda, contenido con aire y
  botón grande abajo a la derecha. Tocados `src/game/torneo.js` (menú, «Elige tu pelotari», «Elige tu frontón»,
  Frontones y el cuadro, que ya no lleva «Salir» abajo) y `src/game/carrusel3d.js` (fuera `.c3-barra`). Las pantallas
  nuevas, con esa cabecera y ese pie; está explicado en `ARQUITECTURA.md` («La pantalla de juego»). También el fútbol
  (`src/futbol/liga.js`: `head(…, atras)` y sin «Salir» ni «Volver» abajo) y el inicio (`src/hub/consola.css`: `--hud-b`
  entero en el móvil tumbado y el menú en nueve columnas).
- **De Principal a Pelota · personajes**: las figuras animadas de las cartas están rehechas desde las figuras nuevas, las
  22 (`public/videos/figuras/`, `src/ui/videos.js`). Si cambiáis el dibujo de un pelotari, avisad aquí: su animada hay
  que rehacerla.
  Los vecinos y su calidad son vuestros (el autor, 18 nov: «los vecinos los están haciendo en otro chat»).

## Última publicación

- 12 dic (101), la hizo Pelota · personajes, que coordina (el autor: «Revisa todo al detalle»): hasta el commit de esta publicación. LA FIGURA DE CARTA DE IÑAKI, con la camiseta del mismo azul (y del mismo colorado) que las demás: era la primera que se hizo y salió más oscura. Igualada a mano sobre la propia figura, sin gastar créditos. Vista en «Elige tu pelotari» a 1280×720 y 844×390 y en la web compilada.
- 12 dic (100), la hizo Pelota · personajes, que coordina (el autor: «Revisa todo al detalle»): hasta el commit de esta publicación. REVISIÓN DE CERCA DE TODO LO NUEVO, con tres arreglos: el rizo de la frente de GARAZI, que Meshy había pintado de verde oliva, ya es castaño; las tres puntas del pelo de IÑIGO («Tu pelotari») que salían de color carne, del color del pelo (`tools/pelotari-retoque-pelo.mjs`, nuevo, desde `tools/pelotari-de-plantilla.sh`); y las zapatillas de Xabier en la portada de El Circuito, blancas (tenían suela azul). Repasado: las 17 figuras de carta de azul y de colorado; la cara de los 17 modelos de cerca; el cuello de los 16 de la plantilla de colorado, por los cuatro lados (sin raya ni escalón); las cabezas y los pies de las ocho portadas nuevas; un partido con cada uno de los 16 y con «Tu pelotari» (cada uno carga su modelo, sin errores), Garazi e Iñigo a 1280×720 y 844×390; un partido de pelota en Herriz Herri (Lumbier), sin errores; y en la web compilada, Garazi a 844×390 e Iñigo a 1280×720. Apuntado sin arreglar, porque hace falta saldo: Ane y Amaia salen serias en 3D (Meshy, 40 créditos cada una); la figura de carta de Iñaki, más oscura que las demás (Higgsfield, 1,25); algún mechón claro bajo el flequillo de Unai (apenas se ve). Saldos: Meshy 21, Higgsfield 0,5.
- 12 dic (99), la hizo Pelota · personajes, que coordina (el autor: «los jueces actuales se quedan con el brazo derecho hacia arriba. Y no funcionan así»): hasta el commit de esta publicación. EL JUEZ BAJA EL BRAZO: al cantar una falta se quedaba con el brazo levantado el resto del partido, y el que señalaba el marcador, señalándolo (`src/game/fronton.js`, `reposaBrazo` y `anotaBrazo`). Ahora levanta el brazo un segundo, con el codo algo doblado, y lo baja; señalar el marcador dura segundo y medio. Medido en partido (la mano vuelve por debajo del hombro al acabar) y visto de frente y de lado; partidos a 1280×720 y 844×390, sin errores.
- 12 dic (98), la hizo Pelota · personajes, que coordina (el autor: «cambias donde salga toda su imagen, en la card, en diferentes paneles»): hasta el commit de esta publicación. LAS PORTADAS DEL MENÚ, CON LOS PELOTARIS NUEVOS: toda la pestaña «Jugar» (El Circuito, Partido libre, Frontones, Retos, Entreno, Pelota en casa y Pelotaris) y el Manomanista llevan ya al pelotari adulto nuevo dentro de su frontón, que no cambia. Faltan las otras doce de «Campeonatos» (Higgsfield se ha quedado en 0,5 créditos; son 2 por portada). Visto en el menú a 1280×720 y 844×390, las dos pestañas, sin errores.
- 12 dic (97), la hizo Pelota · personajes, que coordina (el autor: «No pares hasta generar todos los pelotaris, jueces y botilleros perfectos, sin fallos»): hasta el commit de esta publicación. TRES PELOTARIS MÁS DE LA PLANTILLA CON SU MODELO NUEVO: Jokin, Nahia y Miren (`pelotari_nuevo_chico8`, `chica9` y `chica10`, de azul y de colorado), cada uno con su figura de carta. Con ellos son 16 de los 22 de la plantilla (más el de rizos). Faltan Julen, Ekaitz, Asier, Nerea, Leire y Uxue: tienen lámina y figura de carta, pero Meshy se ha quedado sin créditos (21; un personaje son 40) y su 3D espera a la recarga. Visto en el laboratorio (cara y cuello de cerca) y en partido a 1280×720 y 844×390 (elegirlos, jugar y el rótulo del tanto), sin errores.
- 12 dic (96), la hizo Pelota · personajes, que coordina (el autor: «No pares hasta generar todos los pelotaris, jueces y botilleros perfectos, sin fallos»): hasta el commit de esta publicación. SEIS PELOTARIS MÁS DE LA PLANTILLA CON SU MODELO NUEVO: Ander, Mikel, Aitor, Xabier, Amaia e Irati (`pelotari_nuevo_chico4` a `chico7`, `chica5` y `chica6`, de azul y de colorado), cada uno con su figura de carta. Con ellos son 14 de los 22 de la plantilla (más el de rizos). Leire y Uxue no entran: su modelo salió con manchas en la cara y hay que repetirlo. Visto en el laboratorio (cara y cuello de cerca) y en partido a 1280×720 y 844×390 (elegirlos, jugar y el rótulo del tanto), sin errores.
- 12 dic (95), la hizo Pelota · personajes, que coordina (el autor: «No pares hasta generar todos los pelotaris, jueces y botilleros perfectos»; «generas el nuevo pelotari… lo añades al videojuego y cambias donde salga toda su imagen… y cuando termines pasas al siguiente»): hasta el commit de esta publicación. IÑIGO, UNAI, OIHANA Y GARAZI, DE LA PLANTILLA, CON SU MODELO NUEVO (`pelotari_nuevo_chico2`, `chico3`, `chica3` y `chica4`, de azul y de colorado: el cuerpo y los movimientos del de rizos y solo su cabeza) y su figura de carta. IÑIGO ES «TU PELOTARI»: su carta en «Elige tu pelotari» lleva su figura nueva y con ella se juega con él; las cartas «Nuevo» siguen con el de rizos. La coleta de Garazi, entera, y el cuello de los cuatro, sin escalón (`tools/pelotari-cabeza.mjs`). Visto en el laboratorio (cuello de cerca, de azul y de colorado) y en partido a 1280×720 y 844×390 (elegirlos, jugar y el rótulo del tanto).
- 12 dic (94), la hizo Pelota · personajes, que coordina (el autor: «la ilustración cuando hacemos un tanto… actualiza todo»; «el final de la cabeza se corta»; «las características… es como si se salieran de las cards. Tiene que ser todo súper responsive»): hasta el commit de esta publicación. EL RÓTULO DEL TANTO, con la ilustración nueva del pelotari; LAS CARTAS, sin cabeza cortada al respirar y con las cualidades dentro en todos los tamaños (El Circuito a 1280, 1920 y 2560 de ancho). Visto en «Elige tu pelotari» y El Circuito a 844×390, 1280×720, 1920×1080 y 2560×1440, y El Circuito también en la web compilada. El vestuario del público (colores por espectador) NO va: está aparcado en la rama `claude/vestuario-publico-17970693666234` hasta tener los vecinos nuevos.
- 12 dic (93), la hizo Pelota · personajes, que coordina (el autor: «De momento seguimos generando más pelotaris»): hasta el commit de esta publicación. MAIALEN, DE LA PLANTILLA, CON SU MODELO NUEVO (`pelotari_nuevo_chica2`, de azul y de colorado: el cuerpo, el esqueleto y los movimientos del de rizos y solo su cabeza) y su figura de carta (`tools/pelotari-figura.mjs`); y ANE con la cabeza de su lámina nueva. Vistas en el laboratorio (cuello de cerca) y en un partido a 1280×720 y 844×390, y Maialen también en la web compilada. Los jueces, botilleros y vecinos nuevos (diseñados enteros en Meshy, con animaciones propias) están en láminas, a la espera del visto bueno del autor: `investigacion/gente-fronton/LEEME.md`.
- 10 dic, noche (92), la hizo Pelota · personajes, que coordina (el autor: «De momento sube lo que esté generado a la web ya. Súbelos a pelotaris para que se puedan elegir… Y no te olvides generar con Highfield las portadas para las cards»; «para Herri Pilota serán todos los jugadores nuevos»): hasta el commit de esta publicación. ANE E IÑAKI, DE LA PLANTILLA, CON SU MODELO NUEVO: en «Elige tu pelotari» sus cartas llevan las figuras nuevas, ilustradas con los brazos cruzados como la del de rizos (Higgsfield, de azul y de colorado), y al elegirlos se juega con la chica nueva (Ane) o con el segundo chico (Iñaki), y de rival salen con el suyo (`DE_PLANTILLA` en `src/pelota/estiloPelotari.js`; `src/game/torneo.js`). Visto en la web compilada a 1280×720 y 844×390: cartas, panel y partido, sin errores.
- 10 dic, noche (91), la hizo Pelota · personajes, que coordina (el autor: «Tenemos que ser más ágiles diseñando pelotaris… y subiéndolos al juego… Y tienen que quedar perfectos»): hasta el commit de esta publicación. EL SEGUNDO CHICO (`pelotari_nuevo_chico1`, de azul y de colorado) con el método de la cabeza, y LA CHICA mejorada: el corte justo en el borde de la camiseta (sin la tira de piel del cuerpo, que dejaba una línea clara sobre el ribete) y la piel del cuerpo del color exacto de la cara con su luz (en las pieles oscuras salía un aro naranja). En Herri Pilota, con los nuevos, los chicos que no son el tuyo salen con él; su carta, con su figura (provisional, del 3D). Probado: partidos con la chica y con el chico a 1280×720 y 844×390, sin errores.
- 10 dic, noche (90), la hizo Pelota · personajes, que coordina (el autor: «Pues ya lo tienes… añade esta chica y todos los jueces ya al juego. Lo primero, públicalo»; «Añadimos también su tarjeta»; «los pelotaris son más grandes que los jueces… Todos tienen que tener el mismo tamaño»): hasta el commit de esta publicación. LA CHICA NUEVA (`pelotari_nuevo_chica1`, de azul y de colorado), hecha con el método nuevo: el cuerpo, la camiseta, el esqueleto y todos los movimientos del de rizos tal cual, y solo su cabeza, cosida por el cuello de la camiseta, con el cuello alisado de una sola curva y del largo del de rizos (`tools/pelotari-cabeza.mjs`; la regla, en la ficha, 3d). En Herri Pilota, con los nuevos, las pelotaris chicas salen con ella, y su carta lleva su figura (provisional, sacada del 3D). JUECES: vuelve el juez nuevo de la 88 junto a la jueza, y los tres a la escala de los pelotaris (1,812). Probado: partido con la chica en la web compilada a 1280×720 y 844×390, sin errores.
- 10 dic, noche (89), la hizo Pelota · personajes, que coordina (el autor: «Hay muchísimos errores… No podemos meter estos personajes en el juego»): hasta el commit de esta publicación. FUERA DEL JUEGO la chica, el segundo chico y el juez nuevo de la 88: el ajuste de pelotaris (`src/pelota/estiloPelotari.js`) y el juez (`juez_hombre`), como antes de la 88, y sus archivos fuera de la carpeta (siguen en el historial). Los que vengan, con el cuerpo del de rizos y solo su cabeza. Probado: partido en Herri Pilota a 1280×720 y 844×390, sin errores.
- 10 dic (88), la hizo Pelota · personajes, que coordina (el autor: «quiero también un vídeo de la chica jugando en pleno partido. O súbelo también a la web para que yo pueda jugar»): hasta el commit de esta publicación. PELOTARIS NUEVOS hechos con el cuerpo, la camiseta y todos los movimientos del de rizos (`tools/pelotari-nuevo.sh`, de un paso): la chica (`pelotari_nuevo_chica1`) y un segundo chico (`pelotari_nuevo_chico1`), de azul y de colorado. En Herri Pilota, las pelotaris chicas salen con la chica y los chicos que no son el tuyo, con el chico nuevo (aviso a Pelota · interfaz: `estiloPelotari.js`). Las cartas siguen con la figura del de rizos. JUECES: el juez nuevo (polo verde; andar, correr y señalar) en lugar del de antes; la jueza, con su cuerpo y solo movimientos de juez, y el polo del mismo verde; en cada tanto, el juez más cercano al frontis señala en el marcador el color que gana. Los rizos de la nuca del de rizos, del color del pelo. Probado: Herri Pilota en la web compilada, partido con la chica de rival, a 1280×720 y 844×390, sin errores.
- 10 dic (87), la hizo Pelota · personajes, que coordina (el autor: «en el cuello no puedes dejar esa línea blanca que has generado»): hasta el commit de esta publicación. CUELLO (`tools/pelotari-camiseta.mjs`): dentro de la tira del cuello quedaba el escalón del reborde de Meshy y la luz le daba como un filo claro y deshilachado; ahora la tira se ve lisa (se alisa hacia dónde mira la tela, sin mover los puntos: movidos, el borde salía en dientes y el estampado se estiraba). Y la rayita de la garganta —la costura entre dos trozos de la textura, 2 cm a un lado del centro— desaparece: la piel del cuello toma la media de su alrededor en el cuerpo, de los dos trozos a la vez. Los cuatro modelos regenerados. Probado: de cerca, azul y colorado; Herri Pilota entera en la web compilada, a 1280×720 y 844×390.
- 10 dic (86), la hizo Pelota · personajes, que coordina (el autor: «Como tienes acceso a la tienda Baiko, mira cómo está la camiseta… y aplica el diseño… tiene que quedar igual»; «ese cuello no puede quedar así, es un horror»; «los pectorales son más anchos que los dorsales»; «dale un pelín más de grosor a la muñequera, porque parece piel»; «el corte de la camiseta con el pantalón… y toda la parte de los glúteos»; y las dos capturas del iPhone): hasta el commit de esta publicación. CAMISETA DE BAIKO 2025, sin marcas, dibujada por el juego píxel a píxel (`src/actors/camisetaReal.js`, nuevo; datos de `tools/pelotari-camiseta.mjs`): azul de la tienda (o rojo), camuflaje digital de puntos de 1,5 mm cada 2,8 mm medido en sus fotos, en manchas alargadas, del cuello a la raya y hasta la costura de las mangas, estampado en la tela —paneles de delante y de detrás con la costura recta en los costados y los hombros—; la raya dorada de 1 cm hasta las mangas; nítido de cerca y de lejos. CUELLO redondo con su tira de canalé de 1,5 cm de ancho constante, puesto en el reborde que trae la malla (la raya clara de la garganta era ese reborde, que quedaba sobre la piel) y sin manchas en la piel del cuello. MUÑEQUERAS de tela: canalé y rizo, borde nítido, 2,5 mm de grosor y su sombrita. BAJO Y MANGAS: la tela cae suelta, unos milímetros por encima del pantalón y del brazo, con su sombra. DORSALES más anchos que el pecho, en V hasta la cintura, sin bulto en la cadera (`espaldaCuerpo.js`, V_LAT 0,2; mirados también en derecha, gancho, volea, saque y celebración); el surco de la columna se apaga antes del bajo; el PANTALÓN, tenso de un glúteo al otro y por encima del pliegue, sin la raja marcada (`pantalonLiso`). Los datos de la camiseta, con 16 bits (el ligero pasa de 2,9 a 3,3 MB). PORTADA sin los bloques de accesos y FIGURAS de las cartas sin descuadrarse en el iPhone (aviso a Pelota · interfaz). Probado: de cerca y a media distancia, de azul y de colorado; Herri Pilota entera en la web compilada, a 1280×720 y 844×390.
- 10 dic (85), la hizo Pelota · personajes, que coordina (el autor: «una revisión general de la forma del cuerpo del pelotari… los músculos de la espalda o la arruga de la axila, cómo se estira la camiseta… O la postura de volea, que veo que a veces le cuesta entrar… y lo preparamos ya para crear también nuevos pelotaris»): hasta el commit de esta publicación. CAMISETA (`tools/pelotari-camiseta.mjs`): al pintar la de juego se copiaban los brillos pálidos de la camiseta del base —con el brazo arriba salían trozos blancos en el costado y la raya tenía el borde deshilachado—; ahora solo sus colores vivos (relativo a lo saturada que es ella), la raya se acaba donde la piel ya va con el brazo (no sube hacia la axila) y la manga no tiene filo blanco; los cuatro modelos regenerados (azul y colorado, completo y ligero; el ligero lo llevan los rivales y, en Herri Pilota, también tu pelotari). ESPALDA (`espaldaCuerpo.js`, `espaldaMusculos`): el surco de la columna, los lomos de los riñones y los omóplatos marcados bajo la camiseta al cargar el modelo, con la luz sin costuras. VOLEA (aviso a Pelota · juego): medido con un jugador de joystick, se preparaba una sotamano y salía a 1,2 m, o una volea a la altura de la rodilla: el contacto para ti, de aire, es ahora donde la pelota pasa más cerca (`contactoEn`) y la volea y la sotamano solo valen la una por la otra cerca de 1 m; en tres partidos, todas tus voleas con el golpe que se preparaba. PELOTARIS NUEVOS: `tools/pelotari-genera.sh` saca los cuatro modelos desde sus fuentes del historial de git (idénticos byte a byte) y pasa un modelo nuevo de Meshy (BASE, BASE_ROJO, NOMBRE) por el mismo esqueleto, movimientos y arreglos. Las arrugas de la axila (`arrugasAxila.js`) siguen apagadas: aún no parecen tela. Probado: partido entero en la web compilada (portada › partido › resumen › portada, sin errores), 1280×720 y 844×390; pruebas de pelota con los mismos fallos de antes (humano, golpe-manual, energía 1, saque 4).
- 10 dic (84), la hizo Pelota · personajes, que coordina (el autor: «No está bien cómo salen los jueces con los pelotaris. Salen todos en fila. Juez, pelotari, juez, pelotari. No se juntan de repente todos, no. Van andando todos y se paran en el centro. Puedes revisarlo en un vídeo que te mandé»): hasta el commit de esta publicación. Con su vídeo del 9 dic (la fila parada de cara al público, con los jueces de verde entre los pelotaris): los cuatro salen del fondo de la cancha en fila —juez, pelotari azul, juez de la chapa, pelotari colorado—, andan juntos al mismo paso, con la cámara siguiéndolos de lado, y se paran en el centro, en fila, de cara al público; luego saludan, el juez de en medio echa la chapa y cada uno vuelve a su sitio. Antes cada uno salía de su sitio y se juntaban de golpe. En Herri Pilota y en Herrizherri. Visto en el ordenador (1280×720) y en el móvil tumbado (844×390).

- 10 dic (83), la hizo Pelota · personajes, que coordina (el autor: «Cuando la pelota está en la pared, yo no veo que el jugador golpee con la mano izquierda. Tampoco veo que haga ganchos con la mano izquierda. Si la pelota va hacia la pared, golpeamos con la mano izquierda. Eso es una regla que tiene que ser sí o sí»): hasta el commit de esta publicación. LA REGLA: a menos de 1,8 m de la pared izquierda, todos los golpes con la izquierda —preparado y golpe, le quede la pelota donde le quede; la cortada allí, golpe de izquierda—; de aire y alta, el gancho de izquierda. Comprobada en 2.160 casos y en partidos con imagen (todos los de la pared, con la izquierda). EL JUEGO EN LA PARED: el golpe «a la pared» de la máquina salía a dos paredes y casi nunca se jugaba pegado a la pared (5 % de los golpes); ahora va pegado a ella (20 %). GANCHOS: la pelota alta que viene por la pared, casi siempre de gancho, y más juego de aire (de 5 % a 7,6 % de los golpes, un tercio junto a la pared), sin cogerla nunca encima del otro. Visto en el ordenador (1280×720) y en el móvil tumbado (844×390).

- 10 dic (82), la hizo Pelota · personajes, que coordina (el autor: «revisa los golpes y cuando se prepara el pelotari para golpear. Y si sigue el joystick exactamente. Y que el pelotari intuya el movimiento para colocarse y preparar el golpe. Y que la pelota toque la mano al golpear. Toque los tacos»): hasta el commit de esta publicación. Medido con un jugador de joystick nuevo (un partido sin piloto: va con la palanca, carga, apunta y suelta). JOYSTICK: fuera la ayuda que torcía la carrera hacia la pelota; el pelotari va exactamente adonde apuntas (error mediano 0,0-0,1°, responde en 0,1 s). PREPARACIÓN: el golpe se decide de cara al frontis, como se pega, y no según hacia dónde corre; se coloca en cuanto se ve adónde va la pelota (1 s antes del golpe), con el botón pulsado se pone con la pelota del lado de la mano que prepara, y no cambia de golpe a medio armar (antes 2 de cada 9 golpes; ahora 1 de 18). TACOS: la pelota se apoya en el taco de la palma (en la derecha tocaba antes el anular); en todos los golpes, pegada a la mano. Visto en el ordenador (1280×720) y en el móvil tumbado (844×390).

- 10 dic, madrugada (81), la hizo Pelota · personajes, que coordina (el autor: «Haz auditoría general y corrección de errores»): hasta el commit de esta publicación. AUDITORÍA: Herri Pilota de punta a punta (portada › Frontones › Míticos › partido entero con la salida de los jueces, la chapa, el apretón de manos y el resumen › vuelta a la portada) sin errores en la página ni en la consola; El Circuito, dos torneos seguidos, sin errores; los menús en siete tamaños (375×667, 390×844, 768×1024, 844×390, 932×430, 1280×720, 1920×1080); y un partido medido golpe a golpe (`tools/pelota-golpe-mano.mjs`, SEED=7). ARREGLOS: el rival se planta de cara al frontis medio segundo antes de pegar (corriendo hacia el fondo daba la volea de espaldas, con la pelota a su espalda y la mano a 1,9 m; ahora, en todos los golpes, la pelota pegada a la mano); y en el móvil de pie, las pestañas del menú de pelota ya no quedan tapadas por la tarjeta de «Continuar» y la carta de Frontones cabe en la pantalla. Visto en el ordenador (1280×720) y en el móvil tumbado (844×390).

- 9 dic, noche (80), la hizo Pelota · personajes, que coordina (el autor: «he terminado un campeonato y se me ha reiniciado el juego»; «nos la pasa… como si la pelota saliera disparada de la mano… que haga un balanceo con el brazo»; «no quiero movimientos que no correspondan a los movimientos de un ser humano»; «revisa que esté todo hecho»): hasta el commit de esta publicación. REINICIO: la recarga sola por versión nueva saltaba con la tarjeta de campeón delante; ya no con pantallas encima, partidos ni en los 2 min siguientes. PASE: de pie, el brazo como un péndulo, la suelta a la cintura. VIGÍA del final: ya no corta el baile y los mejores tantos tras el apretón. Probado: final de campeonato entero (FIN ok), ceremonia en Herri Pilota y en Herriz Herri, saque que no sale solo pulsando durante los botes, pelota en la mano en 18 de 19 golpes (queda una volea del rival a 2 m, SEED=7 imagen 1317). Visto en 1280×720 y 844×390 (la web compilada).

- 9 dic, noche (79), la hizo Pelota · personajes, que coordina (el autor: «no está la presentación de los jugadores y el lanzamiento de la chapa con los jueces»; «al final del partido los jugadores no se dan la mano»; «saca directamente y no puedo dirigir el saque»; «tarda mucho entre tanto y tanto»; «el cuello… demasiado largo»; y una foto: «así es un apretón de manos»): hasta el commit de esta publicación. SALIDA: antes del sorteo, los dos pelotaris y los jueces del 4 y del 7 van andando al centro, saludan a la grada, el juez enseña la chapa en su mano y la echa, y vuelven andando; sin marcador mientras tanto. FINAL: se dan la mano en el centro —palma con palma, de canto, los dedos rodeando la mano del otro— y el que gana saluda a la grada. SAQUE: ya no sale solo tras el pase del rival; el automático, a los 10 s de tener la pelota. ENTRE TANTOS: más ágil (vuelta, botes y pase). Gancho de izquierda junto a la pared izquierda y mano izquierda en la mitad izquierda; de cara adonde andan; cuello 6 mm más corto y miradas más tranquilas; la cámara nunca dentro del botillero o los jueces. Visto en 1280×720 y 844×390 (la web compilada).

- 9 dic, noche (78), la hizo Pelota · personajes, que coordina (el autor: «aplica todos los cambios… al otro juego, al Erris… quitando todas las modificaciones que hemos hecho en el personaje»): hasta el commit de esta publicación. En Herrizherri, el saque como en Herri Pilota con sus pelotaris de siempre: el que ha perdido el tanto bota la pelota y se la pasa al que saca (con el plano de cerca), los dos botes y la carrerilla, y el pase del juez; los botilleros, su charla y la presentación ya eran de los dos. Auditoría de estabilidad del partido de Herrizherri, 110 s a 844×390: sin problemas ni errores.
- 9 dic, noche (77), la hizo Pelota · personajes, que coordina (el autor: «no tenemos puesto una sección de ajustes… el móvil como mando»; «no me gusta nada la pantalla de jugar… Se monta el texto»; «tiene que ser responsive en todos los dispositivos móviles»): hasta el commit de esta publicación. La pelota pegada al taco de la mano en cada golpe, la mano en cuna y la muñeca y el codo sin torcerse; la izquierda (gancho al aire) para las pelotas a la derecha; los Ajustes de Herri Pilota (el móvil como mando solo en el ordenador, sonido, idioma, repeticiones, imagen), el móvil como mando a un toque desde la portada y el menú, y el menú Jugar con bloques iguales y cada pelotari entero. Visto en 15 tamaños, de 360×740 a 1920×1080, de pie y tumbado.
- 9 dic, noche (76), la hizo Pelota · personajes, que coordina (el autor: «Haz una revisión general y corrige todos los errores que veas en el cuerpo»): hasta el commit de esta publicación. REVISIÓN: herramienta nueva que mide la piel del cuerpo entero en cada postura —un partido de 40 s y los 57 gestos sueltos, 2.652 posturas— y marca dónde se aplasta (menos del 40 % de su área) o se estira (más del doble), por zonas (`tools/pelotari-deformacion.mjs`), y su visor, que la pinta por colores junto a la imagen real (`tools/pelotari-deformacion-ver.mjs`). AXILAS: la piel de la bóveda de la axila iba un 90 % con el brazo y la del costado de golpe con el pecho; con el brazo abierto o arriba, el costado y la raya de la camiseta subían hacia la axila. Ahora el paso del tronco al brazo se reparte por toda la bóveda, alisado por la superficie de la piel y con más deltoides cerca del fondo (`tools/pelotari-axilas.mjs`, AXILAS=1): en los hombros, la piel estirada un 36-50 % menos y la aplastada un 20 % menos. ENTREPIERNA: en el centro se pasaba de una pierna a la otra en 7 mm y, al abrir las piernas en una zancada, esa costura se estiraba hasta 78 veces; ahora la piel de la línea del centro —delante, abajo y al final de la raja del culo— se reparte entre las dos piernas en 7 cm (`tools/pelotari-culo.mjs`): el pico, de 78 a 15 veces. Los cuatro modelos regenerados (azul, colorado y ligeros). Prueba de calidad del partido (SEED=7, 45 s), igual que en la 75: el movimiento no cambia.
- 9 dic, noche (75), la hizo Pelota · personajes, que coordina (el autor: «veo en algunos planos que tiene el cuello muy largo, en otros es como si mirara hacia arriba y se quedara sin nuca prácticamente. Hay que revisar cómo está el cuello, cómo se mueve, cómo funciona toda la biomecánica del cuello»; «hay que intentar pulir los movimientos de pelota»): hasta el commit de esta publicación. CUELLO: los dos huesos del cuello estaban delante del cuello —a 2 cm por delante de la garganta, el de la cabeza en la esquina de la barbilla—, y la cabeza giraba sobre la barbilla: mirando arriba la garganta se estiraba («cuello muy largo») y la nuca bajaba 11-13 cm hasta clavarse en la camiseta («sin nuca»). Ahora (`tools/pelotari-cuello.mjs`, NUCA=1 en `tools/pelotari-trasplante.mjs`, medido en la malla) el del cuello está en la base, sobre la columna (7 cm más atrás), y el de la cabeza donde el cráneo se apoya en ella (7 cm más atrás y 3 más arriba); la piel del cuello repartida de abajo arriba (la de bajo la barbilla y la nuca bajo el pelo va con la cabeza). En el juego (`glbChar.js`, `miraPelota`): arriba hasta 60° y abajo 45°, la mitad el cuello y la mitad la cabeza; las miradas de entre tantos, sobre el horizonte (agachado, «al frente» era mirar al suelo). MOVIMIENTOS: la cadera baja y sube con peso fuera de la carrera —un muelle sobre su altura entera y las rodillas ponen el resto— (`_pisaSuelo`); en la parada del pelotazo (el tiempo quieto) nada se pone de golpe —las piernas del golpe entraban del 44 al 90 % y la cadera bajaba 10 cm en una imagen; la cabeza volvía a la animación—; la cabeza sigue la pelota en dos tiempos (sin latigazos cuando el rival pega) y con la pelota a la espalda no oscila de un hombro al otro. Prueba de calidad del partido (SEED=7, 45 s): saltos de cadera de más de 2 cm/img², de 207 a 61 (los que quedan, el rebote de la carrera), el peor de 9,5 a 3,6; tirones de más de 40, de 5 a 3; sin tirones en el cuello; pies que resbalan, 0; suelo y paredes, 0.
- 9 dic, noche (74), la hizo Pelota · personajes, que coordina (el autor: «no se tiene que doblar, se tiene que mantener el hombro tal cual… soluciónalo»; «los ojos tampoco están bien… No sé si al final funcionan el movimiento de las pestañas, apertura y cerrar ojos»): hasta el commit de esta publicación. HOMBRO: el modelo no tenía hueso de deltoides y con el brazo arriba la piel del hombro se plegaba en «V»; ahora lleva uno en cada lado (`tools/pelotari-deltoides.mjs`: hijo de la clavícula, en la articulación, que el juego gira la mitad que el brazo —`girosCuerpo.js`, ya preparado—) y la piel de alrededor de la articulación va en parte con él: la vuelta se reparte en dos mitades y el hombro conserva su forma redonda en la celebración, los golpes, el saque y la carrera. OJOS: los párpados medio cerrados y cerrados comparten la malla y la herramienta del cuello los subía dos veces (2,4 cm en vez de 1,2): al parpadear no tapaban el ojo; arreglado en `tools/pelotari-trasplante.mjs` y comprobado en partido (abierto, medio, cerrado, medio, abierto). Visto en partido a 1280×720 y 844×390.
- 9 dic, noche (73), la hizo Pelota · personajes, que coordina (el autor: «Cuando levanta los brazos en la celebración… es como si se quedara sin hombros»; «que el personaje pudiera girar el cuello hacia la derecha, hacia la izquierda, hacia arriba y hacia abajo. Y hacia atrás»; «Continúa con todo lo que nos falta… Hombros, cuello, arrugas de axilas, pelo y la figura de su carta»): hasta el commit de esta publicación. HOMBROS: con el brazo por encima de la cabeza el hombro sube como en una persona (`girosCuerpo.js`: 26° a 122°, 37° a 155° y 46° a 180°; antes 16,5°, 21,5° y 24°, y el brazo arrancaba 5 cm más arriba en vez de 10: parecía salir del pecho). CUELLO (`glbChar.js`, `miraPelota`): sigue la pelota hasta 75° a cada lado, 70° arriba y 50° abajo, también a su espalda hasta el tope, con el cuello llevando el 40 % del giro; y entre tantos, sin gesto, mira a otro sitio cada 1,5-4 s (a los lados, arriba con la cabeza atrás, abajo, al frente; sentado, más tranquilo). COSTURAS de la textura sin rayas claras en el nacimiento del pelo, las patillas y el cuello de la camiseta (`tools/pelotari-bordes.mjs`). FIGURAS de la carta con la camiseta nueva, azul y colorada (Higgsfield, 1,5 créditos, aprobados por el autor). Visto en partido a 1280×720 y 844×390.
- 9 dic, noche (72), la hizo Pelota · personajes, que coordina (el autor: «No me gusta el nuevo pelotari… Prefiero el que teníamos antes… Fallaba lo del culo y lo de la espalda»; «el personaje que tenemos actualmente con todos los movimientos, pero arreglando la parte del culo que está mal, con la camiseta nueva»): hasta el commit de esta publicación. Fuera el segundo chico: todos con el de rizos (con su cuello de 1,2 cm más). El culo, sin el pliegue blanco al agacharse: los pesos de la piel detrás de la pelvis, simétricos y suaves (`tools/pelotari-culo.mjs`; antes la pierna derecha mandaba el triple que la izquierda en el centro). La camiseta nueva —celeste con camuflaje y la raya blanca, y la colorada igual en rojo— pintada sobre su textura sin tocar la malla (`tools/pelotari-camiseta.mjs`), con la raya recta y de borde suave y los bordes con la piel y el pantalón limpios. Visto en partido a 1280×720.
- 9 dic, tarde (71), la hizo Pelota · personajes, que coordina (el autor: «intentaríamos modificar para tener diferentes pelotaris, para que no sean todos iguales»; «es como si le faltara cuello»; con 3,5 cm, «demasiado cuello, no tiene sentido»; «Cuando lo tengas, introdúcelo en el juego para verlo en persona y verlo en movimiento»): hasta el commit de esta publicación. Un SEGUNDO CHICO en Herri Pilota (`pelotari_nuevo2`, azul y colorado): el pelotari base de la camiseta de Baiko puesto sobre el esqueleto y los movimientos del de ahora (`tools/pelotari-trasplante.mjs`), con la espalda y el culo limpios (`tools/pelotari-limpieza.mjs`); tú sigues con el de rizos y los rivales salen con el otro, cada uno con su figura en la carta. Los dos, con 1,2 cm más de cuello (de 3,7 a 4,9 cm entre la base del cuello y la cabeza). Fuera el trago del descanso y el gesto de los brazos en cruz al perder un tanto (quedan la cabeza baja y las manos en las rodillas). Visto en partido a 1280×720 y 844×390.
- 9 dic, mediodía (70), la hizo Pelota · personajes, que coordina (el autor: «Ahora revisa los golpes, que hacen movimientos raros»; «Quiero un video con los movimientos»; «no tienes en claro cómo una persona humana bebe agua»): hasta el commit de esta publicación. Golpes: después de pegar, el brazo sigue suelto y vuelve a la guardia por delante, sin plantarse delante de la cara (`pelotaMoves.js`, `sigueSuelto`, en derecha, izquierda, golpe alto y saque); no cambia de mano a mitad del armado ni pasa de derecha a sotamano justo antes del contacto; sin el salto de cadera al cambiar de golpe (el que se va se pinta en la misma imagen, `glbChar.js`, `yaFuera`), y los fundidos que se cortan a medias parten del peso que llevaban (`GlbChar.play`, para todos los personajes). El trago del descanso, como bebe una persona sentada: se incorpora, el codo abajo y hacia fuera, la muñeca por debajo de la botella (cogida por la mitad de arriba), la botella por delante de la cara de 15° a 45° y la cabeza atrás (`beberPost`, `_beber` con `culo`, `polo` y `muneca`; `__beberViejo`, como antes). Página `public/pruebas/pelotari/` con el vídeo de todos los movimientos de frente y de lado y el de los golpes en el partido. Medido (SEED=3, 40 s): peor salto de cadera de 19,4 a 8,2 cm/img²; tirones de golpes de más de 25, de 39 a 32. Humo de `docs/` (los dos vídeos, Herri Pilota 844×390 hasta el menú y portada 1280×720, sin errores).
- 9 dic, mediodía (69), la hizo Pelota · personajes, que coordina (el autor: «No me gusta nada de nada de nada»; «Vuelve a mejorar lo que teníamos»; y luego «Ajusta como corre. Como bebe agua. Movimientos involuntarios. Cuando se sienta hace movimientos raros. Revisa todo»): hasta el commit de esta publicación. Vuelve el PELOTARI DE ANTES (el de la 66, azul y colorado, con sus figuras de las cartas). Corre a su paso: el ritmo sale de lo que avanza el pie de cada clip (`glbChar.js`, `velocidadPaso`); a 5 m/s, unos 4 pasos por segundo en vez de casi 6 con el pie patinando, y de andar a correr a 2,3 m/s. Hacia el fondo deprisa se da la vuelta y corre de cara (`match.js`, `P.atras`). Sentado en el descanso: sin los gestos de pie de entre tantos (`GlbRig.sienta`), respiración a su ritmo, su botella en la derecha y un trago hecho a medida (`bebe`, `beberPost`, la boca buscada en su malla). La pelota, oculta mientras están sentados, y el plano de la charla no se va al campo si el botillero no está en su sitio. Vídeo: `public/pruebas/pelotari/`. Medido (SEED=3, 40 s): tirones de correr de 17,0 a 10-11, los de más de 40 de 7 a 1-2. Visto a 1280×720 y 844×390; humo de `docs/` (vídeo, Herri Pilota 844×390 y portada 1280×720, sin errores).
- 9 dic, mañana (68), la hizo Pelota · personajes, que coordina (el autor: «está peor que nunca… cuando bebe agua hace movimientos muy raros, cuando se sienta hace movimientos muy raros»; «tienes que tener como referencia el modelo 3D que te pasé para extraer de ahí todos los movimientos»; «mándame un vídeo… y lo subes a la web para poder verlo en movimiento»): hasta el commit de esta publicación. Fuera del partido los gestos de Meshy de cuerpo entero (grito, pisotón, puño y brazos arriba, secarse el sudor y las manos) y el beber sentado del descanso; vuelven los gestos de antes. Y una página con el vídeo de la primera pasada de los movimientos de la animación 3D de Unai Laso en el pelotari base, lado a lado: `public/pruebas/laso/` (sale en `docs/pruebas/laso/`). Humo de `docs/`: la página del vídeo y Herri Pilota 844×390, sin errores.
- 9 dic, noche (67), la hizo Pelota · personajes, que coordina (el autor: «Cuando lo tengas perfecto lo añades al juego para probar»): hasta el commit de esta publicación. El PELOTARI BASE en Herri Pilota, de azul y de colorado: cuerpo de una sola malla, la mano anatómica con los cinco dedos separados que se doblan, las manos con tacos de la lámina aprobada, la muñequera aparte, párpados que parpadean y boca que se abre al gritar y celebrar; 35 movimientos (los golpes de siempre y 13 de Meshy); celebra con el puño o los brazos arriba, grita o da un pisotón al fallar, aplaude y se seca el sudor o las manos entre tantos, y en el descanso bebe sentado de su botella (el tapón en los labios). Sus cartas, con su figura sacada del juego. Además, el brazo derecho que ya no se queda a medio armar en la espera, el plano de cerca del rival mientras bota la pelota antes de pasártela para sacar, la pelota que sale de la palma con su velocidad y el botillero que ya no se duplica al sentarse. Probado: de cerca (beber, gestos, cartas) y en partido a 1280×720 y 844×390; calidad del partido igual que antes con otra semilla; humo de `docs/` (Herri Pilota 844×390 del menú al partido con el nuevo y Herrizherri 1280×720, sin errores).
- 8 dic, noche (66), la hizo Pelota · personajes, que coordina (el autor, con un vídeo de la repetición: «al final se le acaba torciendo el pie… esto no puede ocurrir»; el ritual del saque; «la recogida siempre es con una mano»): hasta el commit de esta publicación. El pie ya no se tuerce: el tobillo, con sus topes humanos en cada imagen (`glbChar.js`, `_tobillos`; antes se pasaba hasta 27°); el ritual del saque del que resta (la mira, dos botes y se la pasa al que saca, que la recoge con una mano); el saque siempre con una mano. Prueba de calidad del partido (SEED=7): tirones 12,9 de media, ninguno de más de 80, ningún pie que resbala, ninguno dentro del suelo; humo de `docs/` (portada y Herri Pilota abren sin errores).
- 8 dic, noche (65), la hizo Pelota · personajes, que coordina (el autor: «el gancho no funciona… Estos golpes no aparecen en el juego cuando se está jugando»; «si yo voy a darle de volea en dirección hacia la derecha, es un gancho de izquierda. El resto son voleas normales»; «tienes que lanzar todo tipo de golpeos con los movimientos que hace el joystick y la posición del jugador»; «aunque bajes un poco el ritmo del juego, es importante que se vean todas las posturas de golpeo y todos los golpeos»; «que el cursor sea una pelota, solo… en el juego de Herri Pilota»): hasta `53e36dd8`. Los golpes salen del joystick y del sitio: de volea a la derecha, gancho de izquierda; las demás voleas, volea; la máquina también juega de aire (en 120 s de partido ya salen ganchos, voleas e izquierdas, antes ninguno); tu pelotari se coloca para el golpe que le viene antes de pulsar y, al pulsar, arma ese golpe; si te pones donde la pelota pasa por el aire, la ayuda ya no te lleva al bote; la pelota sale dibujada desde la palma (a 5-6 cm en casi todos los golpes; antes la sotamano y la cortada, a 60-90); la pelota, un 12 % más despacio, y el armado y el final del golpe algo más largos; el cursor de pelota solo en Herri Pilota. Probado a 1280×720 y 844×390; prueba de calidad del partido (SEED=7): tirones 13,4 de media, ninguno de más de 80, ningún pie que resbala; lógica de los frontones (todos los partidos acaban; sigue el fallo de siempre del suelo mojado); humo de `docs/` (portada y Herri Pilota abren sin errores; cursor de pelota solo en Herri Pilota).
- 8 dic, noche (64), la hizo Pelota · personajes, que coordina (el autor: «y que cuando muevas el ratón la pelota gire»; «Publica todo para que le eche un vistazo y pueda jugar»): hasta `05b443ea`. El cursor de pelota rueda al mover el ratón: una vuelta por su contorno, hacia donde va. Humo de `docs/` (portada y Herri Pilota abren sin errores).
- 8 dic, noche (63), la hizo Pelota · personajes, que coordina (el autor: «cuando estemos en el ordenador… quiero que el cursor sea una pelota. Y cuando cambiamos de opciones, de un cuadro a otro o navegamos, la pelota gira»): hasta `b1c52927`. En el ordenador, con ratón, el cursor es la pelota del juego (`src/ui/cursorPelota.js`, cargado en `src/main.js`): gira al pasar de una opción a otra y al navegar con el teclado, se encoge al pulsar, en los campos de texto el cursor de escribir y, quieta unos segundos encima del juego, se esconde. En el móvil y la tableta, nada cambia. Probado a 1280×720 y 844×390; humo de `docs/` (portada y Herri Pilota abren sin errores).
- 8 dic, noche (62), la hizo Pelota · personajes, que coordina (el autor: «entre tantos, se puede levantar un botillero y acercarse un poco sin entrar dentro del campo de juego… darle un consejo y volverse a su sitio y sentarse»; «Cuando tengas todo actualizado y revisado, me avisas para verlo en el juego»): hasta `90a2575d`. La charla con tu botillero entre tantos: se levanta, va hasta la raya sin pisar la cancha, tu pelotari se acerca andando y le escucha de pie y relajado, le da el consejo (su gesto de hablar y su burbuja, con el plano de los dos) y vuelve a su silla a sentarse; el saque espera. Como mucho una vez cada tres tantos; si no se puede, la burbuja sola. Probado a 1280×720 y 844×390; humo de `docs/` (portada y Herri Pilota abren sin errores).
- 8 dic, noche (61), la hizo Pelota · personajes, que coordina (el autor: «Avísame cuando esté todo subido y actualizado… revisa todo, actualízalo y lo subes»; de las piernas, «es como si no tuviera flexibilidad en las piernas, ni en las rodillas, ni en los tobillos»; del saque, «no lleva la pelota agarrada en la mano»; «los pelotaris se quedan como en posición como de defensa así estáticos»; de los frontis de piedra, «es muy difícil ver la pelota»; de los botilleros, «entorpecen la visión de la barra superior»; «Los bordes de cada bloque que se iluminan… Es como si se transparentaran»; «El carrusel de frontones… No me gusta que sea en 3D giratorio»): hasta `7df72088`. Piernas con flexión al moverse (rodillas y tobillos doblados) y sin las posturas abiertas; la pelota del saque pegada a la palma; al acabar el tanto, los dos vuelven andando a su sitio, mirando hacia donde van, como en los vídeos de Altuna III – Laso; frontis de sillería oscurecidos lo justo para que la pelota contraste; la burbuja del botillero abajo (móvil) o a la derecha bajo el marcador (ordenador) y solo en las pausas; «Frontones», «Elige tu frontón» y «¿En qué frontón?» en fila plana como la de Campeonatos; y los filos de los bloques elegidos, hasta el canto, sin foto asomando. Probado a 1280×720 y 844×390; prueba de calidad del partido (SEED=7): tirones 14,3 de media, ninguno de más de 80, ningún pie que resbala; humo de `docs/` (portada y Herri Pilota abren sin errores).
- 8 dic, noche (60), la hizo Pelota · personajes, que coordina (el autor: «subes todos los golpes para que pueda jugar en el juego y comprobarlos durante el juego»): hasta `33eb6e03`. Los golpes del pelotari nuevo: base más asentada (tronco más derecho y rodillas más dobladas, con la animación 3D de Unai Laso de referencia); el gancho de izquierda como en esa animación y con la mano derecha suelta; el saque sencillo, con la pelota agarrada y el brazo izquierdo relajado; y en el partido, la pelota saliendo de la mano (la palma a 23 cm de media del sitio del golpe, antes 51-58), el golpe armado según la jugada al pulsar, a su ritmo natural y entero hasta el final (match.js, apuntado en Peticiones). Probado: la sonda de contacto y la prueba de calidad del partido con la misma semilla (tirones 14,5 de media, ninguno de más de 80, ningún pie que resbala); humo de la web compilada (Herri Pilota 844×390 con partido y Herrizherri 1280×720, sin errores).
- 8 dic, tarde (59), la hizo Pelota · personajes, que coordina (el autor: «El saque no está bien»): hasta `6ca4c54b`. El saque del pelotari nuevo, agachado desde que bota, sin el tronco cayendo de golpe al armar (un fallo de glbChar.js que afectaba a todos los golpes en carrera: la cadera del golpe no entraba hasta plantarse del todo), la cadera más baja al pegar, corriendo de verdad unos pasos después (game.js, apuntado en Peticiones) y con los brazos sueltos. Probado: el saque en el partido con una sonda fotograma a fotograma y grabado de cerca; la prueba de calidad del partido con la misma semilla, con y sin el arreglo de la cadera (algo mejor con él); humo de la web compilada (Herri Pilota 844×390 con partido y Herrizherri 1280×720, sin errores).
- 8 dic, mediodía (58), la hizo Pelota · personajes, que coordina (el autor: «Gancho de derecha eliminar»): hasta `cad9ca37`. Ya no hay gancho de derecha: el gancho sale siempre de izquierda, también en el rival zurdo (match.js, apuntado en Peticiones); y el vídeo de los golpes, sin él. Probado: humo de la web compilada (Herri Pilota 844×390 con partido y Herrizherri 1280×720, sin errores).
- 8 dic, mañana (57), la hizo Pelota · personajes, que coordina (el autor: «No hay gancho de derecha y el saque no está bien»; del gancho y de otras posturas, con capturas, «Está mal», «Estas posturas están mal»; del saque, «cuando botas la pelota el cuerpo gira un poco más hacia la contracancha y luego se vuelve para golpear», y dos vídeos de saques): hasta `ef2bf94b`. Los golpes salen y vuelven a una guardia natural (manos delante, palmas hacia dentro), no a la espera con los brazos abiertos; el saque del pelotari nuevo con un giro claro hacia la contracancha al botar, el último paso apoyado antes de armar, agachado y pegando a la altura de la rodilla, el brazo acabando arriba, sin el frenazo al botar y siguiendo unos pasos después de pegar (game.js, apuntado en Peticiones). Probado: humo de la web compilada (Herri Pilota 844×390 con partido y Herrizherri 1280×720, sin errores), el saque en el partido con una sonda y la misma semilla del partido.
- 7 dic, noche (56), la hizo Pelota · personajes, que coordina (el autor: «Ni el gancho está bien. Antes estaba bien. El saque no está bien»; «Los únicos golpes que había que mejorar están saque y el de derecha e izquierda»; «Las piernas están muy estáticas»): hasta `751cfe34`. El gancho y los demás golpes hechos a mano, como estaban; la derecha y la izquierda con los pies más abiertos, un paso hacia el frontis al bajar el brazo, la cadera más baja que pasa el peso adelante y el pie de atrás que se levanta de talón; el saque andando mientras bota y con una zancada de 46 cm al pegar, y la carrerilla que frena hasta ir al paso antes de botar (game.js, apuntado en Peticiones); la cabeza que sigue a la pelota puede mirar arriba. Probado: humo de la web compilada (Herri Pilota 844×390 con partido y Herrizherri 1280×720, sin errores), partido con semilla con y sin los pasos y los golpes de cerca y en partido a 1280×720 y 844×390.
- 7 dic, noche (55), la hizo Pelota · personajes, que coordina (el autor: «seguir mejorando el cuello y que el golpe sea más fluido… mucho cuidado con la posición de las piernas»; «El saque, que tenías que perfeccionarlo mucho más. La carrerilla del saque y el golpeo»): hasta `2e7d7673`. Los golpes del pelotari nuevo más fluidos (el esqueleto de los vídeos, alisado en el tiempo), el cuello con tope suave (la cabeza, como mucho 27° sobre el pecho en la derecha) y las rodillas que siguen a la punta del pie, que ya no se abre 60° (`pelotaMoves.js`). El saque: la carrerilla sin parón al pasar de andar a correr (`glbChar.js`, `play`, por el mismo paso), sin la postura de llevar la pelota encima del golpe, el brazo izquierdo de contrapeso como Rekalde y el derecho que sigue hacia el frontis. En partido con la misma semilla: sin tirones de más de 80 (el peor, 58), saltos del cuerpo como mucho de 14 cm/img² (antes 26), sin resbalones. Probado: Herri Pilota a 844×390 hasta el partido y Herrizherri a 1280, sin errores. Entrega: `entrega/movimientos-reales/todos-los-golpes-7dic-noche.mp4`.
- 7 dic, noche (54), la hizo Pelota · personajes, que coordina (el autor, con su captura del móvil: «El botón está muy apretado. Revisa UX UI de esta pantalla»): hasta `83264bad`. El Circuito en el móvil tumbado: dónde se juega y lo que da ganarlo, en una sola línea; el VS, algo menor; y más hueco sobre «Jugar», que ya no toca el camino de los escalones, también con la franja de abajo del iPhone (`torneo.js`, `circuitoPanel` y su CSS). Comprobado a 844×390, 844×362 y 1280×720, al empezar, con una ronda jugada y con el torneo terminado. Probado: Herri Pilota a 844×390 hasta el partido y Herrizherri a 1280, sin errores.
- 7 dic, noche (53), la hizo Pelota · personajes, que coordina (el autor: «El de derecha, bueno, no está mal, pero el de izquierda no está bien. Por favor, céntrate»; «añadir movilidad al cuello, porque si no se te deforma… Tiene un ligero movimiento, pero no se deforma»): hasta `5d2a6f20`. La izquierda del pelotari nuevo es la derecha calcada en espejo, con el pie derecho delante (ningún vídeo trae una izquierda entera y limpia; la de Altuna III de la tele salía rota y no entra). El cuello no se deforma: en los golpes, el cuello y la cabeza sumados como mucho lo que gira una persona sin forzar, un tercio el cuello y el resto la cabeza (`cuelloSano`, `pelotaMoves.js`); en el partido, la cabeza que sigue a la pelota no pasa de 60° sobre el pecho (`glbChar.js`). Comprobado de cerca (el cuello en cuatro vistas) y en partido con la misma semilla: sin tirones de más de 80. Probado: Herri Pilota a 844×390 hasta el partido y Herrizherri a 1280, sin errores.
- 7 dic, noche (52), la hizo Pelota · personajes, que coordina (el autor: «No me gusta nada de nada»; «Imita los golpes de las referencias. Hay que calcar los golpes. Movimientos de todas las partes del cuerpo»): hasta `28e69fd7`. La derecha y la izquierda del pelotari nuevo son el esqueleto de Tabar tal cual (la grabación que pasó el autor el 18 nov; la izquierda, la suya y no la derecha en espejo) y el saque, el de Rekalde del vídeo que pasó el autor (`investigacion/movimientos-reales/rekalde-saque.json`, nuevo en `tools/golpes-reales.mjs`); todo el cuerpo, fotograma a fotograma y a su ritmo, sin los retoques de antes (`pelotaMoves.js`, LOS GOLPES CALCADOS). Comprobado con la misma cámara que cada vídeo, parte por parte, y en partido con la misma semilla: sin tirones de más de 80, nada dentro del suelo ni de las paredes, sin resbalones. Probado: Herri Pilota a 844×390 hasta el partido y Herrizherri a 1280×720, sin errores.
- 7 dic, noche (51), la hizo Pelota · personajes, que coordina (el autor: «Has imitado los golpes pero con otro ángulo»; «golpea la pelota como de lateral, le debería golpear más de frente… mirando de frente al frontis. Solo en el saque quizá te gires un poco»; y, ante un intento de rehacerlos a mano, «Has empeorado un montón. Hazlo todo de nuevo»): hasta `1724b3d0`. La derecha, la izquierda y el saque del pelotari nuevo son los del vídeo, los mismos, pero la cadera —y con ella el tronco, los brazos y la cabeza— gira hacia el frontis mientras baja el brazo: la derecha pega con el pecho de cara al frontis (antes, 36° hacia la pared de la derecha), como la volea; el saque, girado solo unos 12°; el armado sigue de lado y los pies, donde estaban (`pelotaMoves.js`, `deFrente`). En el partido, pegando, el cuerpo ya no se gira hacia donde va a correr: toca `src/pelota/match.js`, de Pelota · juego, solo en el giro del cuerpo. Medido en partido con la misma semilla (`tools/pelotari-calidad-partido.mjs`, `SEED=7`), frente a lo publicado: tirones de media 14,5 → 11,2 y ninguno de más de 80, saltos de la cadera de más de 2 cm/img² 574 → 393, nada dentro del suelo ni de las paredes, sin resbalones. Probado: Herri Pilota a 844×390 hasta el partido y Herrizherri a 1280×720, sin errores; los tres golpes, de frente, de lado y por detrás.
- 7 dic, tarde (50), la hizo Pelota · personajes, que coordina (el autor: «Perfecciona los movimientos al máximo. Hasta que no puedas más»; «Y lo que esté para publicar, lo publicas»): hasta `0e92f79b`. El movimiento del pelotari nuevo, medido imagen a imagen en partido con `tools/pelotari-calidad-partido.mjs` (ahora con `SEED`, el mismo peloteo para comparar): la estirada sin el tirón del brazo (159 → 26 grados por imagen²: las manos fuera de la cabeza las saca el propio cuerpo antes de alisar y girando el brazo desde el hombro; toqué `src/pelota/match.js` y `src/pelota/sinCabeza.js`, de Pelota · juego: el partido ya no llama a `sinCabeza` para el cuerpo nuevo y `sinCabeza` tiene la opción `hombro`); la cadera sin saltos (el cuerpo con un muelle y cada pie con su pierna: el que se metería en el suelo sube doblando la rodilla y el de apoyo baja estirándola; saltos de más de 5 cm/img² de 67 a 11); con un golpe en marcha, el pie pisa del todo solo lo que manden las piernas del golpe; el lamento espera a que se pare. Probado: 25 y 40 s de partido y la estirada forzada (nada dentro del suelo ni de las paredes, ningún tirón de más de 80), el vídeo de cerca (`entrega/movimientos-reales/partido-de-cerca-7dic-tarde.mp4`) y el humo de la web compilada (partido de Herri Pilota a 844×390 y Herrizherri a 1280×720, sin errores).
- 7 dic, tarde (49), la hizo Pelota · personajes, que coordina (el autor: «no me termina de encajar las tarjetas del circuito… tiene que haber una simetría, un orden, una coherencia visual»; «el botón de jugar del inicio no me gustan los bordes blancos»; «el jugador al sacar no toca el suelo, va como levitando… En ningún momento se puede ni levitar ni traspasar ninguna de las paredes ni del suelo del frontón»; «Y lo que esté para publicar, lo publicas»): hasta `c5e5ada0`. El Circuito con simetría (toqué `src/game/torneo.js`, de Pelota · interfaz: `CIRC_CSS` y `circuitoPanel`): arriba el título y enfrente tu puesto; en medio tu carta y la del rival a la misma distancia del centro, con el partido centrado entre las dos; abajo tu camino a primera en línea; acabado el torneo, tu puesto en grande enfrente de tu carta. El botón «Jugar» de la portada sin bordes blancos (era el aro del enfoque). Los pies del pelotari nuevo firmes en el suelo y nada dentro de las paredes (`_pisaSuelo` y `_sinParedes` en glbChar.js; toqué `src/pelota/match.js`, de Pelota · juego: `st.paredes`, las paredes del frontón para el cuerpo). Probado: El Circuito al empezar, con una ronda y acabado a 844×390, 1280×720 y 390×844; la portada a 1280×720, 844×390 y 390×844; 40 s de partido con `tools/pelotari-paredes-partido.mjs` (nada en el suelo ni en las paredes; el pie, en el aire solo en 21 de 2.400 imágenes, corriendo y como mucho 3 cm); el humo de la web compilada (partido de Herri Pilota a 844×390 y Herrizherri a 1280×720, sin errores).
- 7 dic, mediodía (48), la hizo Pelota · personajes, que coordina (el autor: «El botón amarillo de jugar creo que no va muy acorde a la identidad visual»; «Y lo que esté para publicar, lo publicas»): hasta `7c9a4e19`. El botón «Jugar» de la portada de Herri Pilota con el degradado de rosa a morado del resto del juego, en vez del amarillo. Probado: la portada a 1280×720, 844×390 y 390×844 y el humo de la web compilada (partido de Herri Pilota a 844×390 y Herrizherri a 1280×720, sin errores).
- 7 dic, mañana (47), la hizo Pelota · personajes, que coordina (el autor: «Y lo que esté para publicar, lo publicas»): hasta `7ceaa2dd`. El Circuito con las cartas y la información clara; el movimiento nuevo del pelotari nuevo (piernas de verdad en los golpes, la derecha y el saque con un solo paso, sin vuelcos ni tirones, la espera viva, la cabeza que sigue a la pelota y los pies que no patinan); y la portada y el icono de Herri Pilota con las caras nuevas de las cinco leyendas. Probado: el humo de la web compilada (partido de Herri Pilota a 844×390 y Herrizherri a 1280×720, sin errores), la portada y El Circuito compilados a 844×390 y 1280×720.
- 6 dic, noche (46), la hizo Pelota · personajes, que coordina (el autor: «Actualiza y sube todo a la web. Revisa fallos»; antes, «Rehaz las once leyendas igual, que se parezcan», «cambia el icono… que se vean todos los pelotaris», de El Circuito «Esta no me gusta nada», «utiliza otras imágenes… acuérdate del borde. Que sea todo la misma identidad», «se me queda sosa de diseño», y «hay que entrenar para mejorar habilidades. Desarrolla esta función del juego»): hasta `2e634b81`. Las once primeras leyendas rehechas con «el parecido primero» (las diecisiete en el mismo estilo). El icono de Herri Pilota con las cinco leyendas enteras y el arranque en morado. El Circuito desde cero (toqué `src/game/torneo.js`, de Pelota · interfaz): el próximo partido grande, cara a cara con el pelotari nuevo de azul y de colorado, sin cajas ni bordes, con la foto del frontón presente a la izquierda, halos y focos del color de cada uno; al lado, tu camino a primera, la barra de lo que falta y los tres del escalafón. El entrenamiento, nuevo (`src/game/entrenamiento.js`, `entrena` en `pelotariProgreso.js`, `pelotaEntreno` en `townDeportes.js` y el modo en el mosaico del menú): las cuatro cualidades con su ejercicio (velocidad con el peloteo, precisión con la diana, agilidad con las dejadas y fuerza en el gimnasio), tres al día, y la pantalla de lo que ha subido. Repaso de fallos: los cuatro accesos de la portada, El Circuito en euskera (corregido «Hurrengoa: Herria»), de pie, con la oferta de las empresas y de «Jugar» al cuadro del torneo, sin errores. Probado: la web compilada, Herri Pilota de la portada al partido a 844×390, Herrizherri a 1280×720 y el entrenamiento entero (menú, pantalla, gimnasio, resultado y el ejercicio de velocidad hasta el frontón) a 1280×720, 844×390 y 390×844, sin errores.
- 6 dic, noche (45), la hizo Pelota · personajes, que coordina (el autor: «hay que mejorar la página de aterrizaje del juego. Y actualizar la página de circuito»; «buscar las fotos de los pelotaris que falten y crear las imágenes»; «busca las que faltan»; «una imagen con los pelotaris leyendas como las portadas del FIFA»; «están dos páginas hay que mejorar el diseño y calidad»): hasta `5743359a`. Las diecisiete leyendas con su figura: Bengoetxea VI, Gallastegui, Arretxe y Eugi en el estilo de las siete primeras, y Azkarate, Retegi I, Galarza III, Lajos, Atano X y Nagore con «el parecido primero» (2k, varias fotos, ojos y cara a tamaño real; entrega/leyendas/LEEME.md). La portada de Herri Pilota, nueva: las leyendas posando juntas como en las portadas del FIFA, nítida en el móvil, con lo nuevo y cuatro accesos directos (campeonatos, frontones, leyendas y retos). El Circuito (toqué `src/game/torneo.js`, de Pelota · interfaz: `circuitoPanel` y `CIRC_CSS`): la foto del frontón de la ronda, desenfocada, de fondo; la ronda que toca, más ancha, con su aro y «Te toca»; las jugadas, con su marca verde; cara a cara al pie; y la cara de cada uno en el escalafón. Probado: las cartas de las diez leyendas nuevas, la portada (1280×720, 844×390 y 390×844) y El Circuito al empezar y con una ronda ganada (1280×720 y 844×390); la web compilada: Herri Pilota de la portada al partido a 844×390 y Herrizherri a 1280×720, sin errores.
- 6 dic, noche (44), la hizo Pelota · personajes, que coordina (el autor: «actualiza y sube todo al juego»): hasta `40bc5b8e`. La derecha y la izquierda del pelotari nuevo sacadas de los partidos y de la técnica de Tabar (armado con tiempo, brazo arriba y atrás, tronco inclinado, golpe de lado y final arriba hacia el frontis), el saque desde más cerca de la contracancha y casi todo con la derecha; los frontones con pared vivida, banderitas, barandilla en la grada, marcador de leds al aire libre y, en los cubiertos, puerta con salida, extintor y altavoces. Probado: la web compilada, Herri Pilota a 844×390 hasta un partido y Herrizherri a 1280×720, sin errores.
- 6 dic (43), la hizo Pelota · personajes, que coordina (el autor: «están todos los movimientos revisados de los golpes y la cámara y todo lo que sacaste del vídeo de los partidos»; «sigue con lo que falta»): hasta `6ba8c443`. Lo de los partidos de Altuna III (investigacion/partido-altuna-laso-2025.md): el pelotari nuevo bota la pelota dos veces antes de sacar, corre tres o cuatro pasos y saca con el golpe de Altuna sacado del vídeo; el juez del 4 le pasa la pelota al que va a sacar; cuando saca el rival, el primer plano de frente mientras bota la pelota; en las repeticiones, la cámara de abajo junto al frontis que sigue al pelotari; el rival se coloca como los profesionales (de 9,7 a 6,9 pelotazos por tanto, como en la semifinal); y Bengoetxea VI entre las leyendas. El de estilo explorador saca como siempre. Probado: el saque imagen a imagen y con la cámara del juego a 1280×720 y 844×390, el pase del juez, una repetición con la cámara nueva, 4 min de peloteo con el piloto automático y la pantalla de Leyendas con las diecisiete; la web compilada, servida comprimida, Herri Pilota de la portada al partido y Herrizherri hasta un pueblo, a 844×390, sin errores.
- 6 dic (42), la hizo Pelota · personajes, que coordina (el autor: «revisa todo y actualiza y optimiza los dos juegos»; «mira tú cuál se parece más y los subes al juego»; «busca más pelotaris leyenda e iconos»; «que se lean bien los nombres de los pelotaris»): hasta `20010555`. Las siete leyendas con su cara dibujada en la carta; nueve leyendas más (Azkarate, Retegi I, Gallastegui, Eugi, Galarza III, Lajos, Atano X, Arretxe y Nagore) y sus fichas en euskera; los nombres de las miniaturas, enteros y legibles; los dos juegos bajan mucho menos al abrir (Herri Pilota, de 36 a 13 MB hasta la portada, que sale en 3 s; Herrizherri, de 18 a 9 hasta el mapa y de 42 a 25 al entrar en un pueblo); y todo lo de la revisión de la letra del 5 dic (menú de Herriz Herri y pelota en los dos idiomas, Escape en Retos y en el cuadro, el final del pueblo, la portada de Herri Pilota de pie). Probado: la web compilada, servida comprimida, Herri Pilota de la portada al partido y Herrizherri hasta un pueblo con sus vecinos, a 844×390 y 1280×720, sin errores; Leyendas y «Elige tu pelotari» a 844×390, 667×375, 1280×720 y 390×844.
- 5 dic (41), la hizo Pelota · personajes, que coordina (el autor: «se para cada vez que termino un partido»; «cuando aplaude no lo hace bien. Y cuando celebra tampoco… No hace falta aplauso»; «todos los golpeos… más orgánicos… añade movimiento en el codo»; «no me gusta el borde que pones en los bloques»; «se corta la información»): hasta `30b46601`. Al ganar, el pelotari nuevo celebra durante todo el plano con los puños cerrados (antes se quedaba quieto cinco segundos); sus gestos rehechos con todo el cuerpo y sin aplauso; el codo trabaja en los golpes (arma doblado, latigazo, se estira al pegar) con más giro de cadera y tronco; El Circuito sin cajas ni bordes y sin nada cortado en ningún móvil; la portada de Herri Pilota siempre por encima del menú. El de estilo explorador, sin tocar. Probado: el final de un partido ganado de punta a punta (celebración, panel y vuelta al menú), hojas de cada gesto y de cada golpe con el ángulo del codo medido, El Circuito en 4 estados × 9 tamaños sin nada cortado ni montado, la portada con el menú montado detrás; la web compilada: Herri Pilota y Herrizherri a 844×390 y 1280×720, y herri-pilota/ con su manifiesto, sin errores.
- 5 dic (40), la hizo Pelota · personajes, que coordina (el autor: «en pelota hay campeonato de primera y campeonato de segunda… tenemos que ganar campeonatos en segunda para pasar a primera… y si nos ficha alguna empresa», con empresas «inventadas»; «la página de circuitos no está bien, no me gusta nada, y cuando vas pasando campeonatos no es responsive»; y la ilustración de Perpetua Saragueta): hasta `b88af8d5`. Segunda y primera: todo el Circuito es de segunda y su último escalón, el Manomanista de Segunda (desde el puesto 12); el campeón elige entre dos empresas inventadas (Ezkerra Pilota y Botea) y pasa a primera, que abre los grandes campeonatos. El Circuito, rehecho desde cero: la escalera en una tira, las rondas en fila con la foto de cada frontón, el rival y «Jugar» siempre a la vista y el escalafón al lado; en vertical, en una columna. Perpetua Saragueta, con su ilustración. Probado: El Circuito en todos sus estados (recién empezado, Manomanista de Segunda a medias, la oferta, la firma y ya en primera) a 844×390, 1280×720 y 390×844, los campeonatos cerrados en el menú, la ficha de Perpetua a 844×390 y 1280×720; la web compilada: Herri Pilota de la portada al menú y Herrizherri hasta el mapa, a 844×390 y 1280×720, y herri-pilota/ con su manifiesto, sin errores.
- 3 dic (39), la hizo Pelota · personajes, que coordina (el autor: «que se pueda identificar claramente entre un golpeo normal, una cortada, una volea, un gancho y una dejada… que en el juego veamos todos los golpeos completos»; «en la mayoría de golpes el pelotari se prepara como para darle de volea»; «el sonido de la pelota va con retardo»; «se tira muy fácil… sigo creyendo que traspasa el suelo»; «tenemos que meter a esta señora [Perpetua Saragueta] en Herrizherri»): hasta `2b4e7c27`. Pelotari nuevo: cada golpe entero (armado, impacto, seguimiento y vuelta), recorrido para que el impacto caiga al tocar la pelota; posturas como sus referencias (la derecha de Tabar), cortada nueva, armado según la jugada y al pulsar el botón; la máquina pega a la altura de la rodilla; estirada solo si no se llega y sin manos bajo el suelo; el sonido del bote, a su hora; Perpetua Saragueta en Mujeres de Navarra. El de estilo explorador, sin tocar. Probado: golpes en partido de cerca (derecha, sotamano, cortada, gancho, volea) y la estirada a ras de suelo; partido a 844×390; la web compilada: Herri Pilota de la portada al menú y Herrizherri hasta el mapa, a 844×390 y 1280×720, y herri-pilota/ con su manifiesto, sin errores.
- 2 dic (38), la hizo Pelota · personajes, que coordina (el autor: «El enlace que me has pasado al final es Errid y no lo puedo guardar independientemente del juego»): hasta `a35bf74e`. Herri Pilota tiene su propia dirección, `herri-pilota/`, con su manifiesto y su alcance, para que el navegador la instale como app aparte aunque Herrizherri ya esté instalada (antes `pilota.html` caía dentro del alcance de Herrizherri y Chrome abría esa); `pilota.html` lleva ahora a `herri-pilota/`. Probado: la web compilada, `pilota.html` → `herri-pilota/` con su manifiesto («Herri Pilota», alcance `/herri-pilota/`, icono que carga) y la portada de Herri Pilota a 1280×720 y 844×390, sin errores; Herrizherri hasta el mapa.
- 2 dic (37), la hizo Pelota · personajes, que coordina (el autor: «salen en muchas ocasiones con los ojos cerrados»; «no veo el frontón entero»; «ponle su nombre… y una imagen… para que se quede en el dock, el icono»; «que sea un frontón en vez de un mundo y un pelotari en vez de un explorador»; «que sea verde», «no que el protagonismo se lo lleve el verde»): hasta `fe46dd0b`. Pelotari nuevo con los ojos abiertos (los párpados se veían siempre: ahora solo al parpadear); cámara de Herri Pilota con el frontón entero a la vista (12,5 m detrás, 7,2 de alto, 44°); icono nuevo de Herri Pilota (el pelotari pegando de derecha sobre un frontón de plaza en miniatura, fondo verde suave) en el Dock, el escritorio, el iPhone y Android. Probado: ojos en partido (párpados 12-15 imágenes de 600), la cámara a 1280×720 y 844×390; la web compilada: Herri Pilota de la portada al menú y Herrizherri hasta el mapa, a 844×390 y 1280×720, sin errores.
- 2 dic (36), la hizo Pelota · personajes, que coordina (el autor: «que la parte de atrás sea dorsal, sea músculo, añade músculo si necesitas»; «De momento vamos a esperar a que termines de pulir todo y luego generaré de nuevo el personaje entero»): hasta `e0a84f60`. Pelotaris nuevos (azul y colorado, y sus versiones ligeras): espalda con dorsales en V, omóplatos y lumbares (solo hacia fuera, hasta 1 cm); la arruga de las axilas ya no se marca; mangas con el corte recto también junto a la axila. Probado: de cerca con luz rasante por detrás, y en partido de Herri Pilota a 1280×720 y 844×390; la web compilada: Herri Pilota de la portada al menú y Herrizherri hasta el mapa, a 844×390 y 1280×720, sin errores.
- 2 dic (35), la hizo Pelota · personajes, que coordina (el autor: «el corte de la manga y cuello que sea recto. Viene de la línea antigua»): hasta `53bbf35f`. Pelotaris nuevos (azul y colorado, y sus versiones ligeras): el borde de las mangas, un corte recto (el plano del borde de siempre en el modelo 3D); en el cuello, sin la raya clara (el canto de arriba y la cara de dentro, del color de la tela, con el borde por una curva lisa) y, en el colorado, sin el tono azulado. Probado: de cerca (cuello de frente, de lado y por detrás, y mangas) y en partido de Herri Pilota a 1280×720 y 844×390; la web compilada: Herri Pilota de la portada al menú y Herrizherri hasta el mapa, a 844×390 y 1280×720, sin errores.
- 2 dic (34), la hizo Pelota · personajes, que coordina (el autor: «la numeración de la pared izquierda, en perspectiva con los pelotaris, no está bien [...] asegúrate que es una perspectiva totalmente real»; «solo quiero que el cuerpo se eche hacia adelante cuando es sprint»; «me cuesta ver los movimientos reales de golpeo, de gancho»; «el golpe sale tarde de la mano. Hay un retardo»): hasta `046e16ad`. Herri Pilota: cámara de juego con objetivo largo (34° y a 9 m, antes 50° y a 5,9: en el móvil tumbado era un gran angular que estiraba la pared izquierda), que se sigue moviendo; números de la pared a su medida real (disco de 30 cm a 2,08 m); el cuerpo echado hacia delante solo con esprint, si no carrera recta; tras pegar, el pelotari acaba el gesto antes de correr; y el brazo pega cuando sale la pelota, no al pulsar. Probado: partido de Herri Pilota a 1280×720 y 844×390 (cámara, números y golpes imagen a imagen); la web compilada: Herri Pilota de la portada al menú y Herrizherri hasta el mapa, a 844×390 y 1280×720, sin errores.
- 2 dic (33), la hizo Pelota · personajes, que coordina (el autor: «No quiero nombres a la espalda»; «Que se mueva la cámara me gusta. Es más dinámico»): hasta `ebc7accc`. En los partidos de pelota, los pelotaris ya no llevan el nombre en la espalda; la cámara sigue moviéndose como estaba. Los golpes, con su nombre de pelota en una sola tabla (pelotaMoves.js, GOLPES). Probado: la espalda de cerca a 1280×720 y el partido de Herri Pilota a 844×390; la web compilada: Herri Pilota de la portada al menú y Herrizherri hasta el mapa, a 844×390 y 1280×720, sin errores.
- 2 dic (32), la hizo Pelota · personajes, que coordina (el autor: «El de rojo la camiseta no es del todo roja», «Es este rojo», «Tiene que eliminar simplemente la arruga de la espalda y que sea liso», «la imagen en la card se queda pequeña», «en partido la cámara hace movimientos raros. Y al sacar el pelotari no agarra la pelota con la mano»; «Y subes todo antes de que se me acaben los créditos»): hasta `4819d9da`. El pelotari nuevo de colorado lleva la camiseta entera en el rojo de Baiko (#D0302C), en la carta y en el 3D; la espalda de los dos, sin la arruga; las cartas «Prueba», con la figura más grande; en Herri Pilota la cámara va más cerca y fija (sin los vaivenes); al sacar, la mano se queda cerrada sobre la pelota; el lamento nuevo al fallar, solo en el cuerpo nuevo. Probado: el saque de cerca, partido de Herri Pilota a 1280×720 y 844×390; la web compilada: Herri Pilota de la portada al menú y Herrizherri hasta el mapa, a 844×390 y 1280×720, sin errores.
- 2 dic (31), la hizo Pelota · personajes, que coordina (el autor: «Sube todo actualizado»; antes, «en HERRIZHERRI se juegue con los pelotaris estilo explorador y que en HERRI PILOTA con los nuevos jugadores», «adapta el frontón y las pelotas a los nuevos jugadores», «si se queda muy lejos el pelotari acerca la cámara», «solo añade los nuevos azul y rojo», «atraviesa el suelo con las manos», «que golpee la pelota antes de caer al suelo»): hasta `c2c1ee94`. Herriz Herri juega siempre con los de siempre; Herri Pilota, con los nuevos: en «Elige tu pelotari», dos cartas «Prueba» (el nuevo de azul y el de colorado, con su figura sacada del modelo, brazos cruzados, ilustrado con Higgsfield a partir de su modelo; la camiseta colorada, entera roja) y el rival con la otra camiseta; con otra carta, los de siempre. En Herri Pilota la pelota mide 12 cm (antes 20) y la cámara va más cerca y se acerca si tu pelotari se queda lejos. Pelotari nuevo: golpes claros, gancho con la cadera y las dos manos, estirada que pega en el aire, manos y pies sin atravesar el suelo, y el brazo que no pega del gancho con la izquierda ya no se queda quieto. Probado: partido de Herri Pilota con los dos nuevos (azul y colorado) a 1280×720 y 844×390, «Elige tu pelotari» y el panel de antes del partido en las dos medidas; la web compilada: Herri Pilota de la portada al menú y Herrizherri hasta el mapa, a 844×390 y 1280×720.
- 2 dic (30), la hizo Pelota · personajes, que coordina (el autor: «recuerda actualizar luego el juego con todo lo nuevo incluido el nuevo pelotari para testear como juega»): hasta `2307b42a`. El pelotari nuevo se elige en «Elige tu pelotari» y en Ajustes («Pelotari nuevo · En prueba»); los golpes con la bajada antes del contacto y la cadera por delante; después de pegar la palma gira hacia fuera y abajo (en el cuerpo nuevo, solo en la muñeca, sin pliegues), y en la espera las manos quedan sueltas junto a los muslos; mecánica de un cuerpo de verdad (muñeca recta, tobillo con sus topes, brazos fuera del tronco); las cinco portadas de las ferias (con la de Aste Nagusia en el Bizkaia) y la de Pelota en casa, a 4K y con el pelotari en el estilo de las demás. Probado en la web compilada: Herri Pilota de la portada al menú y Herrizherri hasta el mapa, a 844×390 y 1280×720, sin errores.
- 2 dic (29), la hizo Pelota · personajes, que coordina (el autor: «que los bloques tengan borde por todo, no solo en el lado izquierdo»; y «cuidado que no te caga la tipografía»): hasta `d02c2cf9`. En el menú de pelota, cada casilla con un borde de su color alrededor en vez de la franja de la izquierda, y los nombres a su tamaño. Probado en la web compilada, con la letra del juego: Herri Pilota de la portada al menú y Herrizherri hasta el mapa, a 844×390 y 1280×720, sin errores.
- 2 dic (28), la hizo Pelota · personajes, que coordina desde hoy (el autor: «el menú del juego de pelota me gustaba más el que habías hecho antes… por cuadrículas con una marquesina debajo, estilo FIFA. Y luego tienes que actualizar para que los dos juegos vayan a la vez»): hasta `8ab28eee`. El menú de pelota vuelve a la cuadrícula estilo FIFA con «Última hora» debajo (con El Circuito y los campeonatos con candado) y el pelotari nuevo en prueba con `?nuevos=1`. Herri Pilota (`pilota.html`) y Herrizherri (`index.html`) salen de esta misma compilación. Probado en la web compilada: Herri Pilota de la portada al menú y Herrizherri hasta el mapa, a 844×390 y 1280×720, sin errores. El saque nuevo (brazos estirados, golpe propio, sin parpadeos) espera a que el autor lo vea.
- 1 dic (27), la hizo la ventana de Auditoría (el autor, con sus capturas de El Circuito y del panel de antes del partido: «textos que se entrecortan… aprovechar mejor los espacios»; la escalera, «que la intentes ubicar en el panel»; «como dos bordes en la parte superior»): hasta `c2025f7f`. El Circuito en dos columnas (la foto con la escalera en vertical debajo, el camino con la foto de cada frontón, el rival con su cara y la raya del escalón siguiente en el escalafón) y el panel con un solo borde, la columna de la derecha a todo el alto y el frontón sin repetir. Probado: El Circuito y el panel a 844×390 y 1280×720 y el humo de la web.
- 30 nov (26), la hizo la ventana de Auditoría (el autor: «el de adelante es el delantero y el de atrás el zaguero»): hasta `222b4295`. Parejas con el delantero delante y primero. Probado: la liguilla de parejas a 844×390 y 1280×720 y el humo de la web.
- 30 nov (25), la hizo la ventana de Auditoría (el autor: el panel de antes del partido y la ficha «no me gustan»; la letra con jerarquía; Pelota en casa con sus gestos; público que se mueve; árboles nuevos en todos los frontones): hasta `e26c07b9`. El panel y la ficha nuevos con la carta, la liguilla y el escalafón con jerarquía de letra, Pelota en casa (golpe que espera a la pelota, ritmo normal, barridos, gancho y dejada), el público que se levanta o se va por la punta de su fila y los árboles de Herriz Herri. Probado: panel y ficha a 844×390 y 1280×720, el banco de gestos (658/660), un partido con cámara (4 de 4 golpes dentro), la grada de López y el humo de la web.
- 30 nov (24), la hizo la ventana de Auditoría (el autor: «no me gusta el de circuito»): hasta `526f243e`. El Circuito vuelve al de la tarde, con tu fila fina. Probado: 844×390 y 1280×720; web sin errores.
- 30 nov (23), la hizo la ventana de Auditoría (el autor, con El Circuito: «la página que no me termina de encajar»; «todo más fino, más minimalista»): hasta `51bd8461`. El Circuito con la foto de fondo, caras y el camino en una vía; tu fila fina en el escalafón y la liguilla. Probado: 844×390 y 1280×720; web sin errores.
- 30 nov (22), la hizo la ventana de Auditoría (el autor: «la pantalla de liguilla… no me terminaba de encajar»): hasta `936476ce`. La clasificación de la liguilla con caras y en bloques. Probado: Desafío de los Valles y Parejas a 844×390 y 1280×720; web sin errores.
- 30 nov (21), la hizo la ventana de Auditoría: hasta `0ed9e0a9`. Roncal, Nazar y Galbarra con su entorno real (sitio de Google Maps y cancha dibujada en el mapa del IGN). Probado: los tres desde la cancha y desde el dron; web sin errores.
- 30 nov (20), la hizo la ventana de Auditoría: hasta `d8f1722f`. Igal con su entorno real (con el enlace del autor) y el suelo de los frontones reales distinguiendo el pueblo del monte. Probado: Igal desde la cancha, la repetición y el dron (1280×720 y 844×390) y los suelos de los cinco; web sin errores.
- 30 nov (19), la hizo la ventana de Auditoría: hasta `cd75cdcd`. Primero los frontones de pared izquierda en El Circuito, los campeonatos y el partido libre; el carrusel de frontones, agrupado por pared. Probado: diez sorteos del Circuito (todos en frontones de pared izquierda) y el carrusel en 1280×720 y 844×390; web sin errores.
- 30 nov (18), la hizo la ventana de Auditoría: hasta `ba5395a4`. El rival con cabeza propia (lee cómo juegas, cambia de plan y tu botillero te avisa) y, al restar, menos peso del cansancio. Probado: `tools/rival-cabeza.mjs`, `tools/saques-resto.mjs`, todas las modalidades con el piloto y los avisos en un partido de verdad (1280×720 y 844×390); web sin errores.
- 30 nov (17), la hizo la ventana de Auditoría: hasta `13414f7d`. El suelo de los frontones con entorno real, pintado como el resto del juego (sin la foto aérea), el monte de Areso detrás del pueblo y El Circuito con la composición nueva. Probado: los cuatro frontones desde el dron (ordenador y móvil), El Circuito en 1280×720 y 844×390; web sin errores.
- 30 nov (16), la hizo la ventana de Auditoría: hasta `506ffdf3`. El rival resta los saques de cortada hacia la derecha (antes, ninguno). Probado: `tools/saques-resto.mjs` y un partido de verdad en Lumbier; web sin errores.
- 30 nov (15), la hizo la ventana de Auditoría: hasta `2058331f`. La portada de Herri Pilota sin el brillo del título (dejaba un rectángulo blanco). Probado: la portada grabada en la app compilada.
- 30 nov (14), la hizo la ventana de Auditoría: hasta `5761584e`. Pelota en casa: golpes, dirección, cortada, dejada y fuerza mucho más fieles (banco `tools/camara-gestos.mjs`: 395/396 golpes bien, 5 falsos en 72 movimientos). Probado: el banco y el humo de la web.
- 30 nov (13), la hizo la ventana de Auditoría: hasta `7fd8fc85`. El sorteo, la ficha del pelotari y «Elige tu pelotari» con la identidad nueva. Probado en 844×390 y 1280×720 y el humo de la web.
- 30 nov (12), la hizo la ventana de Auditoría: hasta `32e11271`. La elección de material, la ventana de antes del partido y la pausa, con la identidad del resumen y a la medida de cada pantalla. Probado: las tres en 844×390, 1280×720, 1440×900 y 1920×1080, y el humo de la web compilada.
- 30 nov (11), la hizo la ventana de Auditoría: hasta `0a782e66`. La portada de Herri Pilota con su entrada nueva y sin el enlace a Herrizherri; El Circuito sin pie, con «Jugar» dentro del bloque del torneo. Probado: la portada grabada en la app compilada (pilota.html), El Circuito en móvil y ordenador y el humo de la web.
- 30 nov (10), la hizo la ventana de Auditoría: hasta `3e942c34`. El entorno real (IGN) de Izco, Areso, Leitza y Mirafuentes, y el campo de alrededor en los demás frontones. Probado: los cuatro y Mendaza en el móvil (vista de dron y de juego), la revisión de obra de los 17 lugares, el Circuito de punta a punta y el humo de la web compilada.
- 30 nov (9), la hizo la ventana de Auditoría: hasta `184f9a52`. El cara a cara de antes del partido tapa también los rótulos hasta que el frontón está dibujado (grabado con una carga de 30 s: ni rótulos encima ni imagen del pueblo), y la revisión de obra mira farolas y bancos. Probado: la grabación de la llegada en un torneo, los 17 lugares y el humo de la web compilada.
- 30 nov (8), la hizo la ventana de Auditoría (el autor, en Herri Pilota: «los árboles traspasan las paredes… aplica lógicas reales»; «me ha salido un frame del explorador»; «utiliza los árboles de Herriz Herri»): hasta `384ab1fb`. El velo de antes del partido se quita con el partido ya dibujado; los árboles de los frontones son los del mundo y ninguno atraviesa paredes, gradas ni cubiertas; revisión de obra de los 17 lugares (`tools/auditoria-lugares.mjs`). Probado: Sangüesa en móvil y ordenador, Marañón, la grabación de la ida y la vuelta del partido en el Circuito, el Circuito de punta a punta, el partido de 5 minutos en móvil y el humo de la web compilada.
- 30 nov (7), la hizo la ventana de Auditoría (el autor: «esta identidad visual en todos los rótulos y bloques»): hasta `9d2588ee`. La identidad del resumen, también en las portadas del menú de pelota y en el cuadro del torneo. Probado: el menú y el cuadro en móvil y ordenador, el Circuito de punta a punta y el humo de la web compilada.
- 30 nov (6), la hizo la ventana de Auditoría (el autor, jugando en el móvil: «se me ha bloqueado y me ha salido del juego»; «todo el rato juego en el frontón de Marañón»; «que se pueda elegir a cuántos tantos»; «más texturas, más elementos en los partidos de calle»; «esta identidad visual en todos los rótulos y bloques»): hasta `3d9a9654`. El entorno de los frontones, con la mitad de piezas (y en el móvil, menos de la mitad de textura); la plaza de pueblo en los partidos de calle; un frontón por ronda en el Circuito; el botón de los tantos; y El Circuito y el rótulo de salida con la identidad del resumen. Probado: tres partidos seguidos en modo móvil sin que crezca la memoria, la prueba de estabilidad de 300 s, el Circuito de punta a punta, cinco pueblos con su plaza (móvil y ordenador) y el humo de la web compilada.
- 30 nov (5), la hizo la ventana de Auditoría (el autor: «quiero réplicas exactas de cada frontón»): hasta `824401e8`. El lugar de cinco frontones más, los de al aire libre con foto de fuera (Izco, Arraioz con su prado, sus plátanos y su iglesia, Irurita, Fontellas y Leitza con su casa consistorial). Probado: cada uno desde dos sitios, con el partido empezado, y el humo de la web compilada.
- 30 nov (4), la hizo la ventana de Auditoría (el autor: «tampoco se parece en nada todo lo que rodea… no quiero que simplemente pongas polígonos. Añade texturas… que se identifique exactamente el frontón con su localización»): hasta `c6df2ca0`. El lugar de los doce frontones al aire libre con foto de la cancha (Mirafuentes, Areso, Igal, Galbarra, Nazar, Mendaza, Genevilla, Asarta, Marañón, Roncal, Sartaguda y Luquin): sus casas de al lado con su piedra, su revoco, su teja, sus ventanas y sus balcones, los muros, el monte, los árboles y el prado, en vez de las filas de casas genéricas. Probado: cada uno desde tres sitios, cuatro de ellos dentro del partido a 1280×720 y 844×390, la estabilidad del partido (300 s, sin problemas) y el humo de la web compilada.
- 30 nov (3), la hizo la ventana de Auditoría (el autor: «los escudos, si vas a replicarlos, replícalos bien… no están en la misma distancia que en la realidad»): hasta `78e82b2b`. Los escudos de pared de Isaba, Ziordia, Petilla, Cabanillas y Mirafuentes, dibujados mirando su foto y colocados con sus medidas (a qué metros del frontis va cada pieza y lo que mide). Probado: cada uno al lado de su foto desde el mismo sitio, en el partido a 1280×720 y 844×390, la estabilidad del partido (210 s, sin problemas) y el humo de la web compilada.
- 30 nov (2), la hizo la ventana de Auditoría (el autor: «un sistema único… de poder clasificarte para los grandes campeonatos»; «que el propio botón coja color y ponga Max»; «en las cards la información sobresale»; «que la superresolución no deforme»; «los reflejos del sol se tienen que mover»): hasta `69dfa002`. El Circuito, la carga del golpe en el botón, las cartas premium sin desbordes, las portadas fieles a su original y el sol que se mueve. Probado: las cuentas del Circuito (nueve torneos seguidos), su pantalla a 844×390 y 1280×720, un partido suyo de verdad hasta el saque, la estabilidad a 844×390 y el humo de la web compilada.
- 30 nov, madrugada, la hizo la ventana de Auditoría (el autor: «vete construyendo cada frontón tranquilamente y con cada detalle replicado al máximo»; «vete subiendo todo a la web»): hasta `ecab6801`. Los doce de al aire libre con foto de la cancha, calcados (colores sin oscurecer, piedra, rayas, números, contrafuertes, remates, la casa pegada de Marañón y Genevilla, la torre de Asarta, el murete de Galbarra), y retoques en Ziordia, Irañeta y el Navarra Arena. Probado: estabilidad a 844×390, cuatro frontones sin calcar al lado y el humo de la web compilada. La cámara «con más aire» espera la elección del autor en la página de estilos.
- 29 nov, noche (4), la hizo la ventana de Auditoría (el autor: «maquetas exactas, perfectas, atractivas de cada uno de los frontones»; «utiliza cuentagotas»; «imitar hasta las tipografías de los rótulos»; «en escritorio las imágenes de Manomanista, 4½, Parejas… se pixelan»; «vete subiendo todo a la web»): hasta `c7464e21`. Relieve en suelos y paredes; el Navarra Arena, Isaba, Ziordia, Irañeta, Igantzi, Urroz, Petilla, Cabanillas y el trinquete de Elizondo con los colores, los números, los letreros y la letra de sus fotos (y el sol de Irañeta); portadas a 4096 px para escritorio. Probado: estabilidad del partido a 844×390 y a 1280×720, los míticos y un cubierto sin calcar al lado, y el humo de la web compilada. Siguen en curso los de al aire libre y la cámara «con más aire» (se elegirá en la página de estilos).
- 29 nov (3), la hizo la ventana de Auditoría (el autor: «sigue la identidad visual del FIFA», «elige tú el mejor diseño», «el D me gusta, lo que más se parezca al FIFA»): hasta `515a5cfd`. El menú de pelota con pestañas, «Continuar» y el mosaico de modos, y «Última hora» abajo; «Elige tu pelotari» con la carta grande, la ficha en colores y la fila para marcar (sin el anillo 3D, que iba lento); «Preparando» con tu carta contra la del rival. Probado: partido libre y campeonato de la portada al partido, a 844×390 y 1280×720, y la estabilidad del partido (170 s) sin problemas.
- 29 nov (2), la hizo la ventana de Auditoría (el autor, con su captura: «esto no está bien, y el flujo tampoco»): hasta `9e523fed`. «Elige tu pelotari» sin el rectángulo detrás de la carta, «Jugar con tu pelotari», dos cartas por lado, y «Preparando el frontón…» en vez del fondo vacío antes del partido.
- 29 nov, la hizo la ventana de Auditoría (el autor: «solo quiero cambiar el resumen del partido» y la B de su página de estilos; «tiene que ser muy dinámico»; «hay mucho aire»; «el carrusel va muy lento… optimiza bien todo»): hasta `c803cfe7`. El resumen del partido nuevo, en bloques con bordes finos, colores y movimiento, y el carrusel mucho más ligero.
- 28 nov, noche (6), la hizo la ventana de Auditoría (el autor: «revisa todo a fondo para que funcione perfectamente»; «veo recuadros negros detrás de los botones… añade algún color más… y jerarquía tipográfica»): hasta `63439d4f`. Sin la franja negra detrás de los botones de los paneles, cada dato de pelota con su color, la letra por niveles, la ficha opaca y el fondo de Frontones sin desenfoque caro. Revisado: los 56 frontones, Herri Pilota de punta a punta (portada, Frontones, un mítico, intro, partido, final y vuelta), Torneos de Herrizherri, el final de un campeonato y la prueba larga de partido.
- 28 nov, noche (5), la hizo la ventana de Auditoría (el autor: «no está la canción de deportes, de torneos, en la aplicación de Herri Pilota»; «que pase directamente a la selección de torneos, que no se abra la pantalla de cargando»; «se queda atascado»): hasta `5c6578f0`. Herri Pilota con la música de Torneos, el menú de pelota cargado detrás de la portada (sin pantalla de carga), «Volver» a la portada con el juego vivo, las recargas a `pilota.html` y no a Herrizherri, y el frontón por defecto más ligero.
- 28 nov, noche (4), la hizo la ventana de Auditoría: hasta `00928991`. La letra Saira en todo el juego de pelota; el carrusel de campeonatos más grande y vistoso, con la carta elegida flotando; el comentarista sin nombrar los frontones que no tienen su frase grabada; Herri Pilota con la música del inicio de Herrizherri y su portada sin velo. Probado: humo sin errores y la estabilidad del partido a 844×390.
- 28 nov, noche (3), la hizo la ventana de Auditoría (el autor: «que sea más visual la elección de frontón»; «que se pudiera descargar como una aplicación aparte… que se llame Herri Pilota»; «vete subiendo todo a la web»): Herri Pilota en `pilota.html` (su portada, su icono y su botón de instalar), y el menú de Frontones con la imagen de fondo, las zonas y los míticos en dorado. Probado: los 56 frontones se montan sin errores; Herri Pilota de la portada al menú de pelota y de vuelta a 1280×720 y 844×390; humo sin errores y la estabilidad del partido a 844×390.
- 28 nov, noche (2), la hizo la ventana de Auditoría (el autor: «añades los frontones al juego todos»; «las intros hazlas tú»; «quiero que en estos frontones siempre haya mucha gente»; «vete subiendo todo a la web»): hasta `d8a57ae5`. Cuatro míticos más con sus cartas (el Bizkaia, el Beotibar, el del Club Deportivo y el Jai Alai de Gernika); el Navarra Arena con su sala propia, por las fotos del autor; la intro de dron con el nombre antes del partido en los frontones con nombre (`game/introDron.js`); y los míticos siempre llenos. Probado: la final de la Aste Nagusia en el Bizkaia entera, el vuelo a 1280×720 y 844×390, humo sin errores y la estabilidad del partido a 844×390.
- 28 nov, noche, la hizo la ventana de Auditoría (el autor: «vete haciendo lo que dependa de ti»): los detalles de las fotos en los Frontones de verdad (court.js `adornos`: los pilares de piedra de Nazar, el pelotari pintado de Asarta, el remate escalonado de Fontellas, los muros de Izco; el marcador `etxekoa` de Arraioz; los cubiertos abiertos por la grada, con pilares y el campo, de Bidaurreta y Allo, `abierto`). Pasadas la prueba de humo y la de estabilidad (844×390, 120 s).
- 28 nov, tarde (3), la hizo la ventana de Auditoría (el autor: «revisa todos los frontones para replicar exactamente los reales; graderíos y todos los detalles»): revisados los 46 del menú Frontones y los 4 míticos, cada uno al lado de su foto. Las plazas libres ya no llevan una iglesia inventada: el frontis suelto entre las casas del pueblo, con la red donde la tiene la foto (entorno.js `casas`, court.js `opts.casas` y `redPlaza`; frontonArq.js `red`, `aire`, `entorno`); los de pared izquierda al aire libre, también en su pueblo y no en un prado. Corregidos en data/frontones.js Urroz (cubierto, con su pared blanca y las amarillas), Olazti (cubierto) y Areso (pared izquierda verde y frontis de piedra), y los letreros de verdad de la pared (Isaba «Frontón Erminea», Ziordia «Ziordiko Udala», Petilla). Pasadas la prueba de humo, la de estabilidad (844×390, 120 s; la primera vez se acabó el tiempo en el descanso tras un peloteo largo, la segunda entera) y un partido en la plaza de Nazar.
- 28 nov, tarde (2), la hizo la ventana de Auditoría (el autor: «el suelo es diferente y faltan muchísimas más gradas», con otra foto del Atano III): el suelo de placas grandes, oscuro, gastado y con brillo (`sala.suelo`); la grada lateral de 27 filas (15 de butacas y 12 de la grada alta); y al fondo, el rebote azul más bajo con la salida y la cristalera y, encima, la grada roja hasta el techo, con su red delante hasta los 8,5 m en los que rebota la pelota (`sala.rebote`, `sala.gradaFondo`, `court.js gradaFondo`). Pasadas la prueba de humo, la de estabilidad (844×390, 120 s) y la final de la Semana Grande con el pabellón lleno, hasta el final.
- 28 nov, tarde, la hizo la ventana de Auditoría (el autor, con tres fotos de dentro del Atano III): el Atano III de Donostia, réplica de sus fotos (pared izquierda gris marengo con el escudo y «Donostia Kirola», todo lo de encima azul, frontis casi negro con su filo blanco, «LUZE» y «MOTZ», marcador pequeño de leds, techo de retícula, butacas naranjas con las tres primeras filas negras y la grada alta con barandilla); en `pelota/court.js`, lo que lo permite para cualquier mítico (`salto`, `filas2`, `rayas`, `marcadorAncho`/`marcadorY`/`ledColor`, `marcoLado: 'fino'`, techo `reticula`, rótulos sobre el frontis y escudo a la izquierda). La Semana Grande se juega ya en él. Pasadas la prueba de humo, la de estabilidad (844×390, 120 s) y la final de la Semana Grande hasta el final.
- 28 nov, mediodía, la hizo la ventana de Auditoría (el autor: «seguimos construyendo todos los frontones con réplicas exactas, añadiendo todos los torneos»; «vete subiendo todo a la web»): hasta `280cff36`. Los frontones míticos (`data/frontonesMiticos.js`, `pelota/court.js` `miticoSala`, `rotulo` y `betiJai`): Ogueta, Astelena y el Beti Jai, con sus imágenes en el menú Frontones; las ferias de San Fermín, la Blanca, Semana Grande, Aste Nagusia y San Mateo; los ocho pelotaris estrella con carta premium y candado. Pasadas la prueba de humo, la de estabilidad de la pelota (844×390, 120 s; la primera vez, un peloteo larguísimo no llegó al descanso; la segunda, entera) y la final de la Blanca (en Ogueta) y la de Semana Grande (sin su frontón aún), las dos hasta el final.
- 26 nov, noche (28.ª), la hizo la ventana de Auditoría (el autor: «me gustaría que los botilleros siguieran el juego con la cabeza»; «que la cámara no se acerque tanto cuando se hablan entre pelotari y botillero… se ve toda la imperfección de la malla»): hasta `530af3c9`. Los botilleros sentados giran solo la cabeza hacia la pelota, suave y sin pasar de lo que gira un cuello (`fronton.js`, cabezaQueMira y sigueBola: el cuello se gira en el sombreador de la figura quieta, sin tocar el modelo). En la charla del descanso, la cámara encuadra a los dos de cuerpo entero con aire alrededor (`match.js`): objetivo de 44° en vez de 26°, a la misma distancia de antes; alejarla sin más la metía entre el público. Prueba de estabilidad, 844×390 y 120 s: pasa.
- 26 nov, noche (27.ª), la hizo la ventana de Auditoría (el autor: «no deformes el modelado… no modifiques el botillero»; «no hagas movimientos raros de cabeza… movimientos humanos, coherentes y lógicos»; «no quiero que pongas de botillero a un vecino, quiero que sea una persona normal… como una persona que has puesto del público»; «durante el partido… que estén sentados viendo el partido»; «quita a la señora mayor»): hasta `293cbd12`. Los botilleros son personas del público (aficion_*), tal cual: mientras se juega, sentados en su silla con la postura de reposo de la grada (`crowdAnim.js`, posturasRetrato); en el descanso, en negro, se cambian por la figura de pie y llegan andando con su propio «Walk» hasta delante de su pelotari, y la charla se abre cuando ya han llegado (`match.js`, botLlegado). Nada de huesos, cabeza ni manos; fuera la ropa pintada, las manos cosidas y las posturas inventadas (`botillero.js`). El pelotari sentado ya no gira la cabeza hacia el botillero. Cinco botilleros (sin la señora mayor), con retratos nuevos. Prueba de estabilidad, 844×390 y 120 s: pasa (una primera vuelta no llegó al descanso por un peloteo larguísimo del piloto automático; la segunda, limpia).
- 26 nov, noche (26.ª), la hizo la ventana de Auditoría (el autor, con una grabación del iPhone: «estaba parpadeando todo. Los botilleros se movían la cabeza continuamente, todo vibraba, no podía jugar»; «el juego de pelota no puede fallar en ningún momento»): hasta `69407a5c`. En `pelota/match.js`, sin descanso «on» salía null en vez de false y en cada fotograma se ponía y quitaba la clase `charla` (sin marcador ni botones) y la cámara se recolocaba de golpe; ahora `on`, `charla` y `enPlano` son siempre verdadero o falso. Prueba nueva, `tools/auditoria-pelota-estable.mjs`: juega un partido solo (saque, peloteo, tantos, descanso con la charla y vuelta al juego) y mira fotograma a fotograma que nada parpadee ni vibre, que los botones estén a la vista y que no haya errores; con la versión anterior lo detecta y con esta pasa, también sobre la web compilada. **Quien toque la pelota, que la pase antes de publicar.** Prueba de humo sin errores.
- 26 nov, noche (25.ª), la hizo la ventana de Auditoría (el autor: «no quiero las manos en la cintura… coge las manos del explorador sanferminero», «las cortadas se van casi hasta el cuadro 7… más a ras de chapa, igual que las dos paredes», «mejorar el control del gancho de izquierda»): hasta `a20cb201`. Botilleros con las manos del sanferminero, cosidas al hueso de la mano, y la suya recogida en la muñeca (`fronton.js`, `manosSanfermin`, `ponManos`; `botillero.js`, `vistePaisano`, `aBoPalma`, `sinMano`); cortada del cuadro 2 al 5 y a ras de chapa con el joystick abajo (`pelota/game.js`, `cutHeight`, `cutMaxZ`); gancho siempre a la pared y sin irse largo; dos paredes rasa con el joystick abajo (`game.js`; `physics.js`, `twoWallsTo` con `minFront`). Prueba de humo sin errores.
- 26 nov, noche (24.ª), la hizo la ventana de Auditoría (el autor: botilleros, «Elige tu material», encuadres; «el botillero delante del pelotari», «las manos no son normales», «no quiero amarillo con verde», «pantallas de las que no puedo salir», «más visual… barras, aros», «el rótulo de último tanto estaba cortado»): hasta `5435e79c`. Charla del descanso frente a frente y sin la otra pareja detrás (`match.js`, `planoCharla`, `ocultaRival`; `botillero.js`, `sillasDe`, `posturaDePie`, `pulgar`); manos del botillero del color de su brazo (`fronton.js`, `pielDelBrazo`) y ropa pintada sin escalones (`vistePaisano`); final con aros y barras (`match.js`, `aros`, `estBloque`, `xpBloque`; sección 29 de `ui/sinCajas.css`); X en la elección de material y Esc como salida de las ventanas del partido. Desde `ui/sinCajas.css` se tapan cosas de `pelota/hud.js` (rótulo `.pel-call h3`, presentación) y de `ui/pausa.css` (colores de `.pz-res`). Prueba de humo sin errores.
- 26 nov, noche (23.ª), la hizo la ventana de Auditoría (el autor: «no puedo entrar en el juego»): hasta `d19c66fc`. Si al entrar en un pueblo falla la descarga de una parte del juego (archivos de la versión anterior, con la página abierta desde antes de publicar), se carga la nueva y se entra en el mismo pueblo (`src/web/update.js`, `recargaPorModulo`; en `src/main.js`, en el `catch` de `play`). Prueba de humo y entrada desde la ficha sin errores.
- 26 nov, noche (22.ª), la hizo la ventana de Auditoría (el autor: «No me gusta lo del consejo»; de tres propuestas eligió quitarlo): hasta `034d1270`. La carga de un pueblo, sin consejo ni nombre del sitio de la lámina (`src/main.js`); en la pelota y la pasaka sigue el «¿Sabías que…?». Prueba de humo sin errores.
- 26 nov, noche (21.ª), la hizo la ventana de Auditoría (el autor: «El consejo y la otra parte que se vea mejor o unifícalo y mejora el diseño»; «Las misiones en las cards no se ven bien. Están cortadas»): hasta `35307acd`. Galería de pueblos: el nombre y Jugar en la misma fila y las misiones debajo a todo el ancho (`galeria.css`; ninguna de las 39 cartas cortada a 844×390, 740×360, 390×844, 1280×720 y 1920×1080, iconos de 20 a 26 px). Pantalla de carga: el consejo y el sitio de la lámina en un solo bloque arriba a la derecha (`src/ui.js`, `src/style.css`). Prueba de humo sin errores.
- 26 nov, noche (20.ª), la hizo la ventana de Auditoría (el autor, con capturas: «Hay que corregir estos diseños. Bloques ajustados textos y imágenes»; «No me gusta la línea horizontal del nombre de comarca. Es un juego no una web»): hasta `919350f5`. Perfil: la figura a la altura exacta del bloque de tu nombre (`ENCUADRE_HERO` en `src/hub/hub.js`, `ajustes.css`); galería de pueblos: nombre y misiones juntos y el botón Jugar centrado a su lado (`galeria.css`); torneo de pelota: la comarca solo si no se llama como el pueblo (`frontonBox`); ficha del pueblo con el móvil tumbado: la portada del alto que queda, con las pastillas enteras (`fichas.css`, personaje entero en 8 pueblos a 844×390 y 740×360); fuera la raya delante del nombre de comarca (`fichas.css` y la pantalla de carga en `src/style.css`). Vistas a 1280×720, 844×390 y 390×844; prueba de humo sin errores.
- 26 nov, noche (19.ª), la hizo la ventana de Auditoría (el autor: «Quiero calidad en las figuras de pantalla. Y soluciona lo demás menos lo de las voces»): hasta `8d113000`. Las 44 figuras animadas de los pelotaris también al doble (640 × 960, `public/videos/figuras/hd/`, ampliadas con Real-ESRGAN sin generar nada nuevo; `tools/auditoria-figuras-hd/`): `src/ui/videos.js` elige la de 320, la del doble o la fija nítida, sin estirar nunca, y si una no carga pone la fija. En la pantalla VS del móvil, animadas y nítidas. Productos, Historia y Euskera, en el anillo del menú del juego, detrás de Oficios (`src/hub/hub.js`).
- 26 nov, noche (18.ª), la hizo la ventana de Auditoría (el autor: «Haz todo lo que esté en tu mano»): hasta `336f0d1f`. Olite: Palacio Real con escalinatas, impostas y torre nueva, y Santa María orientada a la plaza con portada gótica de arquivoltas, estatuas, gablete y rosetón; esa portada sale también en las demás iglesias góticas (vista en Lesaka). Archivos de `src/world/` (civic, monuments, monumentosReales, townBuilder).
- 26 nov, noche (17.ª), la hizo la ventana de Auditoría (el autor, con capturas: «Y faltan los fondos», «Aquí faltan espacios»; «Haz todo lo que esté en tu mano»): hasta `a52eea95`. Las cajas con su fondo morado de carta y filo sutil, y el frontón a la vista detrás de las ventanas del partido; aire dentro de los bloques del Perfil; flechas en Productos, Historia y Euskera; ficha del pelotari entera también en 667 × 375 (secciones 23 y 24 de `src/ui/sinCajas.css`).
- 26 nov, noche (16.ª), la hizo la ventana de Auditoría (el autor: «Quiero cajas pero líneas muy sutiles… pero aprovechando los espacios»; «Revisa todo a fondo. Cada página, línea, bloque»): hasta `15f2c534`. Cajas con filo casi transparente en ventanas y bloques de página, a lo ancho y sin caja dentro de caja; Ventajas en columnas, Leyendas en retícula en el móvil, mapa de yacimientos fijo, Láminas sin hueco, ficha del pelotari entera en el móvil (secciones 15 a 22 de `src/ui/sinCajas.css`).
- 26 nov, tarde (15.ª), la hizo la ventana de Auditoría (el autor: «Si», a quitar el recuadro de las tarjetas del Perfil como en el resto del juego): hasta `04a77c1c`. Perfil y ajustes sin cajas: tarjetas, ficha del jugador, lo que llevas y desplegables sueltos sobre el fondo oscuro (sección 14 de `src/ui/sinCajas.css`).
- 26 nov, tarde (14.ª), la hizo la ventana de Auditoría (el autor: «la iconografía de selección de juego, de modo y ajustes que sea de la misma identidad… para selección de ajustes y demás me gustan planos, para lo demás 3D», con permiso de «Vete subiendo todo a la web»): hasta `b38f89d2`. Iconos de ajustes y de selección de modo en línea blanca, como los de la pausa (`src/ui/iconosLinea.js`, mío): Perfil y ajustes, «Cómo jugar» y «Mando del móvil» del menú y las etiquetas de modo de Torneos. Lo demás (sellos, cartas, contadores, carrusel del menú) sigue en 3D; el carrusel del menú, en 3D por decisión del autor («Opción A sin duda»).
- 26 nov, tarde (13.ª), la hizo la ventana de Auditoría (el autor: «no delimites por cuadrícula… oscurezcas el fondo y liberes la información… aprovecha más los espacios… elimina barras separadoras… reordena… menos es más», con permiso de «Vete subiendo todo a la web»): hasta `8c69766f`. Las ventanas que se abren encima (presentación, material, final, pausa, ficha del pelotari, torneo, liga, avisos) sin caja ni sombra sobre el fondo oscurecido, con más aire, en mejor orden y sin rayas ni iconos que repiten (`src/ui/sinCajas.css`).
- 26 nov (12.ª), la hizo la ventana de Auditoría (el autor: «que las conversaciones tengan sentido. Que vaya con el juego… el botillero del rival choca con la cabeza del pelotari», con permiso de «Vete subiendo todo a la web»): hasta `e55569fd`.
- 26 nov (11.ª), la hizo la ventana de Auditoría (el autor: «el botillero del rival tiene que estar en la misma posición que nuestro botillero… todo tiene que ser coherente», con permiso de «Vete subiendo todo a la web»): hasta `50e41468`.
- 26 nov, madrugada (10.ª), la hizo la ventana de Auditoría (el autor: «que metieras alguna mujer también, botillera… los botilleros traspasan mobiliarios… durante el partido los botilleros siguen el partido con atención», con permiso de «Vete subiendo todo a la web»): hasta `46976aca`.
- 25 nov, noche (9.ª), la hizo la ventana de Auditoría (el autor, sobre la pelota: elegir botillero, descanso, cortada y fondos de las tarjetas, con permiso de «Vete subiendo todo a la web»): `master` hasta `0b6783d6`. En «Elige tu pelotari», el botón de tu botillero junto a «Jugar» abre el anillo de los ocho botilleros (cartas con txapelas, escudo de su pueblo, finales y desde cuándo; camisetas de colores, nunca rojas ni azules); el descanso, con fundido a negro y ya sentados, sin beber, toalla ni termo; tras tres tantos perdidos seguidos tu botillero te dice unas palabras; la cortada y el gancho bajan hasta rozar la chapa. Fondos de las tarjetas de la pelota revisados con «Alto contraste» (menú, elegir pelotari y botillero, VS, partido, pausa): todos con su morado. Visto a 1280×720 y 844×390; prueba de humo de `docs/` sin errores.
- 25 nov, noche (8.ª), la hizo la ventana de Auditoría (el autor, sobre el descanso de la pelota, con dos fotos de partidos de verdad, con permiso de «Vete subiendo todo a la web»): `master` hasta `418c33a7`. En el descanso, una sola nevera verde en la contracancha con las sillas plegables negras de cada equipo a los lados; el pelotari se sienta de verdad, bebe y se seca la cara con la toalla; su botillero (un pelotari distinto de los que juegan, con camiseta blanca o negra, vaqueros y sin tacos) se levanta, le habla de pie con el termo y su consejo sale en la ventana de charla, con ánimos y, en la final, «¡Mucho ánimo, que es la final!». Arreglada la búsqueda de huesos que dejaba sin efecto la postura sentada y el apartado de las manos de la cabeza. Lo de Olite que aún no está revisado se quedó fuera. Visto a 1280×720 y 844×390; prueba de humo de `docs/` sin errores.
- 25 nov, noche (7.ª), la hizo la ventana de Auditoría (el autor, sobre la pelota: colores perdidos, aplauso en el saque del último tanto y golpe de la mano, con permiso de «Vete subiendo todo a la web»): `master` hasta `3aaa5bde`. Con Ajustes › «Alto contraste», las tarjetas y bloques del partido mantienen sus morados (antes, negro con bordes blancos); en el tanto que puede acabar el partido, la grada aplaude desde que el pelotari va a sacar hasta el golpe del saque; el golpe de la mano es la palmada contra los tacos que eligió el autor. Lo de Olite que aún no está revisado se quedó fuera. Prueba de humo de `docs/` sin errores.
- 25 nov, noche (6.ª), la hizo la ventana de Auditoría (el autor: «Añade más detalles a las casas, las iglesias, los monasterios, las catedrales… más texturas», con permiso de «Vete subiendo todo a la web»): `master` hasta `670c49f3`. Iglesias y conventos de los pueblos reales con contrafuertes, cornisa con canecillos, óculos y portada de arquivoltas; iglesias con pináculos y gárgolas (góticas), ventanas del ábside, reloj de sol y óculo; la catedral de Tudela con rosetón y un claustro de arquería (antes, ocho columnas sueltas en la hierba); casas con rejas de forja y farol de pared (no en iPhone). Presupuesto: Estella 584 mil triángulos y 401 llamadas, Olite 649 mil y 496, Tudela 576 mil y 409. Visto a 1280×720 y 844×390; prueba de humo de `docs/` sin errores.
- 25 nov, noche (5.ª), la hizo la ventana de Auditoría (el autor: «Seguimos mejorando», con permiso de «Vete subiendo todo a la web»): `master` hasta `3344ef75`. Pueblos reales: las iglesias y conventos que en los datos van como nave (San Juan Bautista en la plaza de los Fueros de Estella, conventos de Estella, Olite, Sangüesa, Tafalla, Viana, Javier y Marcilla) llevan campanario con campanas y reloj; antes parecían almacenes. Visto a 1280×720 y 844×390; prueba de humo de `docs/` sin errores.
- 25 nov, noche (4.ª), la hizo la ventana de Auditoría (el autor: «Vete subiendo todo a la web»): `master` hasta `d11e7890`. Pelota: si ganas el partido, tras el «¡Tanto y partido!» un plano cercano de tu pelotari bailando (unos 5 s, de tres cuartos, con el rival al fondo y sin botones; solo el marcador) y luego los highlights. Visto a 1280×720 y 844×390; prueba de humo de `docs/` sin errores.
- 25 nov, noche (3.ª), la hizo la ventana de Auditoría (el autor: «Vete subiendo todo a la web»): `master` hasta `9334a0d8`. Rocas bien asentadas en las laderas de todos los pueblos y parajes (tumbadas con la pendiente, sin hueco por el lado de abajo) y, en la pelota, la elección de material sin la escena 3D de la caja (queda la tarjeta). Probada en el móvil tumbado (844×390): el mapa carga sin errores.
- 25 nov, noche (2.ª), la hizo la ventana de Auditoría (el autor: «Vete subiendo todo a la web»): `master` hasta `95aca841`. Bardenas como en las fotos del autor: Castildetierra sobre su cerro acarcavado (sin borde apoyado en el llano), cabezos en pirámide con barrancos en V, color dorado, barro cuarteado a rodales, matas en las hondonadas y casetas de una planta. Probada en el móvil tumbado (844×390): el mapa carga sin errores; Bardenas, 215.000 triángulos.
- 25 nov, noche, la hizo la ventana de Auditoría (el autor: «Vete subiendo todo a la web»): `master` hasta `3c58cb5b`. Bardenas rehechas, casas con detalles curvos, vidrieras y puertas en los monumentos, monumentos y casas bien asentados, revisión de casas, iglesias, castillos y frontones, y pueblos con más verde, nubes con volumen, sombras en las ventanas de noche, pájaros nuevos y ropa tendida al viento. Probada en el móvil tumbado (844×390): el mapa carga sin errores.
- 25 nov, tarde, la hizo la ventana de Auditoría (el autor: «sí», publicar): `master` hasta `7d26b4dc`. La roca de la isla también por pasos (sus anillos): el peor trabajo de una imagen al tocar una comarca, unos 30 ms. Probada en el móvil tumbado (844×390): el mapa carga sin errores y la isla sube entera.
- 25 nov, mediodía, la hizo la ventana de Auditoría (el autor: «sí», publicar): `master` hasta `65763e25`. La isla del mapa sin parones al tocar una comarca (vídeo del iPhone de las 09:43): las texturas de detalle se leen en otro hilo y se suben a trozos, y el contorno ampliado, la losa, la roca y el relieve fino se hacen por pasos; el peor parón, de 0,38 s a 0,06 s. Vista la isla subiendo en el móvil tumbado (844×390) y en el ordenador (1280×720), sin errores.
- 25 nov, la hizo la ventana de Auditoría (el autor: «publica todo»): `master` hasta `84ee516c`. iPhone: los 39 pueblos y parajes dentro del presupuesto (rocas que comparten forma, el primer dibujo tapado sin lo lejano, recorte de texturas cada 2 s, El Sadar más ligero) y más fluidos (la escena ya no recoloca lo quieto ni lo lejano en cada imagen; peces); las 9 sedes de campeonato dentro de 65 MB (el Labrit, de 69 a 63); se vuelve a entrar en los campeonatos; la cámara del fútbol sin recolocar la página en cada imagen; Palacio Real de Olite y castillo de Javier sobre su planta real; privacidad (informe solo con permiso), material didáctico con más aire, explorador sin la línea rota. Probada en el móvil tumbado (844×390): el mapa carga sin errores.
- 24 nov, tarde, la hizo la ventana de Auditoría (el autor: «publica los arreglos de la isla flotante»): `master` hasta `9bfa354d`. La isla flotante sin parones al elegir comarca ni al pasar de una a otra (se hace por pasos y la búsqueda del borde va por una rejilla), sin tirones en el vuelo de dron (las texturas de cerca se suben cuando la cámara está quieta); la montura con arreos (silla, cabezada y riendas); y el código sin funciones que nada usaba.
- 23 nov, noche (tarde), la hizo la ventana del tráiler: fuera las casas, las ovejas y los islotes de Higgsfield (al autor no le gustan: «elimínalo y déjalo como estaba»). Otsagabia y el mapa, como antes.
- 23 nov, noche, la hizo la ventana del tráiler (el autor pidió verlo en el juego): `master` hasta `b868745c`. En Otsagabia, caserío, casa de piedra y borda hechos en 3D con Higgsfield y tres ovejas latxas, junto al camino del río a la salida del crucero; en el mapa, tres islotes flotantes de Higgsfield alrededor del Pirineo cuando sube; el humo al despegarse la comarca; en el encierro, Fermín como el original (cabeza a su tamaño y talla del explorador).
- 23 nov, madrugada, la hizo la ventana principal: `master` hasta `0f020592`. La entrega de la txapela con la pantalla
  gigante del frontón y las autoridades aplaudiendo (la txapela ya no la atraviesa el pelo); en Progreso, el ranking de
  pelotaris por puntos tipo ATP con una pestaña por competición; y la elección de material con la caja de pelotas en 3D.
- 22 nov, noche (tarde), la hizo la ventana principal: `master` hasta `7bdd9d29`. Fuera «Por dentro»: los oficios de antes y las láminas de cómo se hacen las cosas, juntos en una sola sección «Oficios» del menú, con pestañas; «Verlo paso a paso» en vez de «Verlo por dentro» en las misiones y las fichas.
- 22 nov, noche, la hizo la ventana principal: `master` hasta `c13dcfa9`. El 4½ mucho más ganable (rival más blando solo en esa modalidad, `CUATRO.AYUDA`); fuera el bote que zumbaba (`pelota-bote-3`) y los pájaros, grillos, búhos y animales del pueblo que sonaban durante los partidos; números y rayas de la pared izquierda más finos y equilibrados; en Altsasu, al acabar la misión, los momotxorros salen alrededor del jugador y corren con él hasta la plaza.
- 22 nov, tarde, la hizo la ventana principal: `master` hasta `b27e8024`. Narrador (Salva) en las láminas del queso, el rosado, el espárrago y el piquillo; las otras nueve con pasos, con su guion y subtítulos que pasan solos hasta grabar sus voces; el visor de láminas con fondo opaco también en ordenadores con gráfica floja.
