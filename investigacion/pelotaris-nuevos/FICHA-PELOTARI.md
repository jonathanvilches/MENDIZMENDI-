# Ficha del pelotari: todo lo aprendido, para generarlo de nuevo sin repetir fallos

El autor, 2 dic 2026: «hay que ir puliendo al máximo los detalles para poder luego replicar este pelotari» y «luego generaré de
nuevo el personaje entero». Esta ficha recoge cómo tiene que ser el pelotari nuevo y qué comprobar al recibirlo. El de ahora
(`pelotari_nuevo`, `pelotari_nuevo_rojo`) se ha ido arreglando a mano; lo que aquí se pide evita esos arreglos de raíz.

## 1. Cómo es (lo aprobado por el autor)

- **Estatura**: 1,80 m (en el juego, `MESHY_H` de `src/actors/glbChar.js`). Hombro a 1,48 m, rodilla a 0,48 m: con esas
  alturas decide el juego si un golpe es alto, de media altura o sotamano (`golpeDe`, `src/pelota/match.js`).
- **Cuerpo**: atlético, de pelotari profesional. **Espalda con músculo bajo la camiseta**: dorsales en V de las axilas a la
  cintura, relieve de omóplatos, lumbares a los lados de la columna (surco en el centro). Nada de arrugas horizontales.
- **Cara**: la de ahora (ojos grandes y abiertos, castaños; cejas marcadas; sonrisa suave; pelo castaño rizado). Se ve bien de
  frente, de tres cuartos y de perfil. Cuidar el borde del pelo con la frente: ahora queda un halo claro muy leve.
- **Camiseta**: de **una sola pieza**, ajustada, manga corta. **Corte recto** en las mangas (horizontal, perpendicular al
  brazo) y en el cuello (redondo, canalé recto y del mismo color). Color liso: **azul** (como el de ahora, #07448D aprox.) o
  **rojo Baiko #D0302C** (foto del autor), entera, cuello incluido. **Sin nombre ni número a la espalda** («No quiero nombres
  a la espalda»).
- **Pantalón** blanco largo, **zapatillas** blancas, **muñequeras** blancas, **esparadrapo** color carne en los dedos (como
  ahora: los tacos de pelota a mano).
- **Manos**: cinco dedos bien separados, pulgar libre; en reposo, abiertas y sueltas junto a los muslos.

## 2. La lámina (Higgsfield) para pasarla a 3D

- Cuatro vistas (frente, espalda, lado y tres cuartos), cuerpo entero, fondo liso, luz pareja sin sombras fuertes.
- Postura en A: brazos separados del tronco unos 30-45°, **dedos abiertos y separados**, piernas algo separadas, mirada al
  frente, ojos abiertos, boca cerrada.
- En la vista de espalda, que se lean los dorsales y el surco de la columna bajo la tela, y los cortes rectos de las mangas.
- Una lámina por color o una sola y luego el color de la camiseta en la textura (como se hizo con el rojo Baiko:
  `arreglos/rojo-baiko.mjs`).

## 3. El 3D (Meshy) y lo que NO puede traer

- **Una sola malla y una sola textura** para todo el cuerpo. El modelo de ahora lleva dos capas: la camiseta rehecha
  (material `cuerpo`, textura `hibrido-cuerpo`) encima del cuerpo antiguo de Meshy (material `Material_0.001`, textura
  `Image_0`). De ahí salieron todos los fallos:
  - la **línea de la espalda** a la altura de las axilas, donde la camiseta nueva acaba encima del tronco de antes;
  - la **franja clara del cuello**: la cara de dentro del cuello, blanca en la textura de Meshy, y el canto de arriba pintado
    con la mezcla de piel y tela;
  - el **tono azulado** del cuello del colorado, que venía del modelo azul de debajo.
- Sin bordes sueltos en la tela ni ropa con cara de dentro visible (cuello, mangas, bajo de la camiseta).
- En la textura, **borde camiseta–piel limpio**, sin la raya clara de mezcla ni dientes.
- Huesos de Mixamo (`mixamorig:…`, 56 huesos con los de giro `ArmTwist`/`ForeArmTwist` y los de **los cinco dedos con tres
  falanges**): así sirven tal cual todos los movimientos y los dedos (`src/actors/dedos.js`).
- Textura de 2048 px (y la versión ligera de 1024 en `src/assets/meshy/lod/`).

## 3b. Pelotaris nuevos (chicas y chicos): la línea aprobada (10 dic 2026)

El autor, con la lámina `laminas/chica-aprobada.jpg`: «Muchísimo mejor. Esa es la línea que tenemos que seguir para el resto de
pelotaris». Lo único que cambia de uno a otro es si es chica o chico y la etnia; todo lo demás, igual que el de rizos:

- **Gente joven, unos 20 años**, en el mismo estilo 3D que el de rizos (`pelotari_nuevo`). La piel es lisa: sin arrugas, sin surcos
  junto a la nariz, sin pecas y sin tendones en el cuello. Las mejillas son llenas, con la mandíbula y la barbilla suaves. Los ojos son
  grandes y castaños, de la misma forma que los del de rizos, con cejas naturales, la nariz pequeña y una sonrisa suave con la boca
  cerrada. El rubor es muy leve y el cuello normal, ni largo ni fino. Las primeras láminas de la chica salieron con cara de mayor, y el
  autor dijo: «La cara no me gusta nada… Son personas jóvenes».
- **Ropa del partido**: la camiseta Baiko 2025 azul de camuflaje con la raya dorada, el pantalón blanco, las zapatillas blancas con suela
  celeste y las muñequeras blancas.
- **Tacos**:
  - El acolchado va solo en la palma y en la cara de dentro de los dedos, por paneles, y sin salirse de la forma de la mano.
  - El dorso de la mano va sin nada, con la piel a la vista.
  - El dorso de los dedos lleva esparadrapo fino, sin acolchar, hasta la última falange.
  - No son manoplas. El autor mandó la foto de unos tacos de verdad.
- **Cómo se hizo**: con Higgsfield (gpt_image_2_6, 4K, 16:9), editando la lámina anterior. Se le pasa de referencia la figura de la carta
  del de rizos (`src/assets/pelotaris-nuevos/figura-pelotari-nuevo.webp`, pasada a PNG) y se pide cambiar solo la cara y el cuello, manteniendo todo lo
  demás. Nada pasa a Meshy sin el visto bueno de la lámina.
- **Después**: lo de 3c, paso a paso.

## 3c. Lo aprendido con la primera chica de Meshy: reglas para que salga bien a la primera (10 dic 2026)

El autor: «a partir de ahora genera todo con toda la información que tienes, para no volver a repetir y a repetir y gastar créditos en
balde». Con la primera chica (`pelotari_chica2`, de la lámina aprobada) salió bien la cara, pero el cuerpo dio tres problemas:

1. al cruzar el brazo por delante (en la derecha, el gancho, el saque y el besagain) **el húmero se metía en el pecho**;
2. Meshy le puso **los huesos de la columna y los pesos del tronco a su manera**;
3. el pelo y la piel de dentro del brazo **se pegaban al tronco**.

Ni pegarle el cuerpo del de rizos ni pegarle la cabeza en él vale. El trasplante (`tools/pelotari-genera.sh`) dio hombros de culturista y
la cabeza aplastada. Lo de pegar la cabeza lo rechazó el autor: «no quiero que le pegues la cabeza, quiero que lo generes de nuevo».
Cada pelotari se genera entero y luego pasa por las herramientas de abajo.

**La lámina** (se edita la aprobada; de referencia, la figura del de rizos):

- **El cuerpo es el del de rizos**: la misma estatura, las mismas proporciones, la misma postura y la misma ropa.
  - **En los chicos**, también la misma corpulencia.
  - **En las chicas**, lo único que cambia es un poco menos de musculatura y corpulencia (el autor: «a las mujeres no darles tanta
    musculatura, tanta corpulencia y ya está»). Pero solo un poco: deportista profesional fuerte, con hombros, brazos y espalda
    casi como los del chico. La primera lámina salió con brazos de chica delgada y el autor dijo: «tiene muy poca musculación,
    tampoco tan poca, que sea casi como el chico, pero un pelín menos».
  - El **pecho, pequeño y plano**, como con una camiseta de compresión deportiva: no puede salir más que el del de rizos. Con 2 cm
    más, el brazo lo atravesaba.
  - **Las piernas, nada de culturista**: muslos y gemelos de deportista delgado, como los del de rizos o más finos, sin músculos
    marcados por el pantalón. En las chicas, más finas aún. La primera chica (`pelotari_nuevo_chica1`) salió con las piernas
    demasiado musculadas y el autor dijo: «tiene las piernas como extremadamente musculadas. No me termina de convencer… para los
    próximos, ten mucho cuidado con las piernas». En la lámina se pide así y se mira de frente y de lado antes de dar el OK.
- **Brazos en A, a 30-45° del tronco y sin tocar el costado en ninguna vista**: que se vea aire en la axila. Si no, Meshy pega la
  piel de dentro del brazo al tronco.
- **Pelo recogido o corto**: que no baje del cuello de la camiseta ni tape el cuello.
- **Cuello a la vista**, con el cuello redondo de la camiseta en su base.
- **La camiseta, siempre la azul.** La colorada no se genera: el juego dibuja las dos con el mismo patrón para todos (el autor: «todos
  tienen que tener la misma camiseta azul y roja, con el mismo patrón»).
- **Los tacos**, como en 3b.

**El 3D y las herramientas, en este orden** (cada una explica en su cabecera qué hace y por qué). **De un solo paso:**
`bash tools/pelotari-nuevo.sh <nombre>-rig.glb <nombre> <carpeta>`, después del paso 1, hace del 2 al 10 y saca los cuatro archivos del juego:

1. `DEDOS=1 tools/meshy-lamina-3d.py`: el 3D y los huesos con dedos, unos 41 créditos. Solo con el visto bueno de la lámina.
2. `tools/blender/meshy-dedos-completos.py`, `tools/blender/parpados.py`, renombrar las mallas a `cuerpo`, y `tools/blender/boca.py`.
3. `tools/pelotari-pecho.mjs`, solo si el pecho sale más que el del de rizos. Hay que medirlo.
4. La camiseta que dibuja el juego: `camiseta()` de `tools/pelotari-camiseta.mjs`, medida en la textura azul de Meshy. Ya trae el
   arreglo de la axila: la cara de dentro del brazo se mide con la manga.
5. `tools/pelotari-huesos.mjs`: los huesos de giro del brazo y el deltoides, como el de rizos. Con ellos el juego aparta los
   brazos del cuerpo.
6. `tools/pelotari-pesos-tronco.mjs`: corrige dos cosas de Meshy y las deja como el de rizos.
   - La columna. Meshy la pone más arriba: el pecho al 95 % de la cadera al hombro, cuando en el de rizos está al 85.
   - Los pesos del tronco. Meshy colgaba el pecho de las clavículas: 9 puntos en el hueso del pecho, frente a 3241 en el de rizos. Así
     el juego no podía medir el tronco y no apartaba los brazos.
7. `tools/pelotari-tacos.mjs`: los tacos en su textura.
8. `tools/pelotari-reposo.mjs`: de pie exactamente como el de rizos. Brazos, antebrazos, muslos y espinillas, girados lo justo para que
   apunten adonde los suyos en reposo, y la malla llevada con sus pesos. Meshy dejó a la primera chica con los muslos 7° más abiertos,
   las espinillas 5° más cerradas y los brazos 7° más pegados, y esa diferencia salía en cada fotograma de cada movimiento.
9. `tools/pelotari-colorada.mjs`: la colorada, que es la misma camiseta con los colores de la colorada del de rizos.
10. `tools/pelotari-clips.mjs`: todos los movimientos del de rizos en su esqueleto, el completo (2048) y el ligero (1024). Con los mismos
   instantes que los suyos (empiezan en 1/30 s: con un fotograma de más, andar y correr salían desfasados) y sin abrir los brazos
   (`CHOQUES=1` lo vuelve a hacer): el movimiento, idéntico.

**En el juego, sus movimientos son los del de rizos tal cual** (`comoElDeRizos` en `src/actors/glbChar.js`, 10 dic 2026). Los golpes que
monta el juego (pelotaMoves.js) se ajustan a cada esqueleto: la mano al punto de contacto desde su cadera, los brazos que se apartan de su
cuerpo y de su cabeza… Con la chica, de hombros más estrechos, salían otros golpes, hasta 78° en el brazo de la izquierda. Ahora se montan
una sola vez sobre el de rizos y a cada nuevo se le pasan hueso a hueso: movimientos, posturas de armado y bajadas de cada golpe. Para eso,
su nombre va en `NUEVOS_COMO_RIZOS`. **Comprobación: `node tools/pelotari-compara.mjs <nombre>`** compara los 67 movimientos del juego,
fotograma a fotograma: con la chica y el chico, todos los tramos de brazos y piernas y los giros de pies, manos, cabeza, pecho y cadera a
0,0°. Lo que queda es el sitio de las juntas de la columna y del cuello, que Meshy pone a su manera, y los centímetros de su talla. Y el
vídeo de los tres a la vez: `tools/pelotari-video-iguales.mjs`.

**Comprobar en el juego** (cambiando sus archivos un momento por los del de rizos y devolviéndolos con `git checkout`):

- Que los brazos no se metan en el tronco en ningún golpe. `tools/pelotari-penetra.mjs` lo mide imagen a imagen en la malla y saca la
  foto del peor momento de cada golpe.
- Que la camiseta azul y la colorada sean iguales a las del de rizos, vistas una al lado de la otra.
- Que todo se vea bien a 1280×720 y a 844×390.
- Vídeos de los golpes para el autor.

## 3d. LA REGLA DESDE EL 10 DIC 2026, NOCHE: el cuerpo del de rizos y solo cambia la cabeza

El autor: «Para que simplemente lo único que tengas que cambiar sea la cabeza»; «La línea del cuello tiene que quedar perfecta. Da igual
el ángulo»; «que tenga la distancia que tendría un ser humano normal»; «Todos tienen que tener el mismo tamaño, la misma perspectiva y la
misma escala». Así salió la chica (`pelotari_nuevo_chica1`), la primera aprobada con este método.

- **De Meshy solo se usa la cabeza.** Cuerpo, camiseta, esqueleto, pesos y movimientos son los del de rizos tal cual (`NUEVOS_COMO_RIZOS`
  en `glbChar.js`: sus movimientos ya hechos, montados sobre él). Nada de retocar cuerpos ni camisetas de Meshy.
- **Un paso:** `node tools/pelotari-cabeza.mjs <de-rizos.glb> <meshy-con-boca.glb> <salida.glb> [PX]`, una vez con el azul
  (`src/assets/meshy/pelotari_nuevo.glb`) y otra con el colorado (`pelotari_nuevo_rojo.glb`), a 2048 para `meshy/` y a 1024 para
  `meshy/lod` y `meshy-1024`. Hace solo:
  1. la cabeza puesta por los ojos (escala 1,04) y **bajada lo que haga falta para que de la camiseta a la barbilla, delante, haya lo
     mismo que en el de rizos (6,7 cm)**: lo mide en el perfil de las dos mallas y lo dice («se baja la cabeza X cm»);
  2. el cuerpo cortado por el borde del cuello de la camiseta (6 mm por encima), y la cabeza 2,5 cm más arriba;
  3. entre los dos, una franja nueva cosida punto por punto a los dos bordes (sin rendijas), con su propia tira de piel en la textura
     (del tono del cuello del cuerpo abajo al de la cabeza arriba: sin rayas);
  4. **el cuello entero alisado**: del ribete hasta donde se abren la mandíbula, la nuca o la oreja, a cada ángulo una sola curva suave
     (sin escalones ni el ribete de la camiseta de Meshy), con normales sacadas de la propia curva (sin raya de luz);
  5. los párpados del nuevo, la piel del cuerpo del tono de la cara y la boca.
- **Comprobar SIEMPRE antes de meterlo** (en el laboratorio, `tools/pelotari-posturas.html`, y con los objetos sin recorte de cámara,
  `frustumCulled = false`, como en el juego): el cuello de cerca desde delante, los dos lados, la nuca y en diagonal, de pie y en gancho,
  golpe, carrera, pena, victoria y saludo (cámaras que siguen al hueso del cuello). Ni escalón, ni raya, ni rendija, ni color distinto.
  Y en un partido de verdad, a 1280×720 y 844×390.
- **La altura** (`MESHY_H`): la de su caja, medida igual que el de rizos (1,812 con sus rizos): con el mismo cuerpo, la misma escala. Y el
  mismo `CUELLO_MENOS` que él (0,006).
- **Jueces y pelotaris, a la misma escala** (`ALTO_JUEZ` en `fronton.js`, 1,812).
- **La carta**: su figura en `src/assets/pelotaris-nuevos/` y en `FIGURAS` (`estiloPelotari.js`); las chicas la sacan por el nombre.
  Cómo se hace (12 dic, la de Maialen): se pide a Higgsfield (gpt_image_2_6, 2:3, 1k, calidad alta, 1,25 créditos) con dos referencias —la
  figura de otro pelotari nuevo sobre fondo liso y la lámina del pelotari— y fondo verde croma liso; `tools/pelotari-figura.mjs` recorta
  el verde y la deja en webp de 512×768 con transparencia. La colorada sale de la azul con `--rojo` (sin generar otra). La imagen de
  partida se guarda en `figuras/`.
- **Lo que pide a Meshy**: solo una buena cabeza (pelo por encima de media nuca; cara con párpados y boca). El cuerpo da igual.
- **De principio a fin, un pelotari cada vez** (12 dic 2026; el autor: «generas el nuevo pelotari… lo añades al videojuego y cambias
  donde salga toda su imagen, en la card, en diferentes paneles, animaciones, y cuando termines pasas al siguiente»):
  `bash tools/pelotari-de-plantilla.sh <nombre> <modelo> <trabajo>` hace los dedos, párpados y boca, monta la cabeza de azul y de
  colorado a 2048 y a 1024, deja los cuatro archivos en su sitio y da su altura; su cabecera lleva los nueve pasos (lámina, Meshy,
  montaje, registrarlo, figura de carta, verlo, subirlo y publicarlo). `DESDE=3` vuelve a montar solo la cabeza.
- **Coletas, barbillas y lo que cuelga de la cabeza** (12 dic 2026, con Iñigo y Garazi). El corte del cuello quitaba todo lo que quedaba
  por debajo y lejos del cuello: a Garazi le cortaba la coleta a ras de la nuca y a Iñigo, la punta de la barbilla; y el borde de ese
  trozo se tomaba por el del cuello, de modo que la cabeza se cosía a él y salía un escalón alrededor del cuello. Ahora
  `tools/pelotari-cabeza.mjs`: (1) de lo que el corte quitaría, solo se va el cuerpo; los pedazos que cuelgan de la cabeza se conservan
  enteros (lo dice: «un pedazo que cuelga de ella… se conserva entero»); (2) el borde que se cose es el que da la vuelta entera al
  cuello; (3) el grosor del cuello se mide sin la coleta que cuelga por detrás; (4) la franja de piel coge su color solo de la piel del
  cuello (con la coleta castaña salía un parche del color del pelo en la nuca); (5) el pelo de la nuca y lo que cuelga llevan todo su
  peso en el hueso de la cabeza (la coleta gira con ella). **Qué mirar en la salida del guion**: «1 lazo(s) de borde» en la cabeza y
  pocos pasos de «cremallera» (unos 10; más de 30 es señal de borde mal cogido). Aun así, mejor láminas con el pelo recogido y la
  coleta corta, sin tocar el cuello ni la espalda.
- **Mechones y puntas de otro color** (12 dic 2026, con Garazi e Iñigo; revisión de caras de cerca). A Garazi, Meshy le pintó de verde
  oliva el rizo suelto de la frente; a Iñigo, de color carne tres puntas del pelo de pincho. De lejos no se ve; en el primer plano del
  saque, sí. Se pasó por alto al publicarlos porque entonces solo se miró el cuello. `tools/pelotari-retoque-pelo.mjs` los repinta del
  color del pelo en la textura de la cabeza, conservando luz y sombra, antes de montarla: por tono (`30 75 0.3`, el oliva de Garazi) o por
  altura (`--piel-sobre=0.70`: lo que tenga color de piel por encima de donde nace el pelo; `--alturas` enseña dónde nace; solo vale
  con pelo oscuro, que el rubio se confunde con la piel). Los nombres y sus valores van en `RETOQUE_PELO` de
  `tools/pelotari-de-plantilla.sh` (paso 2b), así que salen solos al volver a montar. **En el paso 7 hay que mirar la CARA de cerca
  —frente y tres cuartos, de azul y de colorado—, no solo el cuello.** Lo que no arregla: mechones claros a la altura de la frente
  (Unai tiene alguno bajo el flequillo; se confunden con la frente que asoma entre el pelo) y las caras serias (Ane, Amaia), que son de
  Meshy y se arreglan repitiendo el modelo.
- **La camiseta de la figura de carta, del mismo azul en todas** (12 dic 2026, revisión). La de Iñaki, la primera que se hizo, salió
  con la camiseta más oscura (tono 207°, luz 0,79; las de los demás chicos, 204° y 0,91) y el dibujo de camuflaje menos marcado. Se
  igualó a mano sobre la propia figura, sin generar otra: en lo que es azul de camiseta, tono −3,3°, la luz general de 0,79 a 0,905 y
  el dibujo (lo que se aparta de la luz general) reforzado ×1,7 y algo más azul marino; la colorada se sacó de ahí con la misma cuenta
  que `tools/pelotari-figura.mjs --rojo`. Para comprobarlo en una figura nueva: la mediana del azul de la camiseta debe andar por
  204°–207° de tono y 0,85–0,91 de luz.
- **Iñigo es «Tu pelotari»** (12 dic 2026). En la plantilla es el protagonista y no sale de rival: su modelo nuevo (`pelotari_nuevo_chico2`)
  sale con la carta «Tu pelotari» de «Elige tu pelotari», que lleva su figura nueva. Las dos cartas «Nuevo» siguen siendo el de rizos, te
  llames como te llames. `src/pelota/estiloPelotari.js`: `modoTuyo()` ('rizos' o 'aspecto'), `tuAspectoNuevo()`; el aspecto, el de
  siempre (`tuAspectoId()` en `src/ui/pelotariFig.js`: el elegido en Ajustes; sin elegir, Iñigo, o Garazi si el avatar es chica).
- **Los modelos de la plantilla** (`DE_PLANTILLA`): Ane chica1, Iñaki chico1, Maialen chica2, Iñigo chico2, Unai chico3, Oihana chica3,
  Garazi chica4, Ander chico4, Mikel chico5, Aitor chico6, Xabier chico7, Jokin chico8, Amaia chica5, Irati chica6, Nahia chica9 y
  Miren chica10. `chica7` y `chica8` quedan para
  Leire y Uxue, **por repetir**: sus modelos de Meshy (12 dic 2026) salieron con manchas claras en la cara —rebordes pálidos en los ojos,
  rayas en la frente y las mejillas—, que vienen de Meshy, no del montaje (se ven igual en su modelo sin tocar). Las dos llevan el pelo
  rizado, con rizos sobre la frente: a Meshy se le da mal. **Para las láminas: la frente despejada, el pelo liso o recogido y sin
  mechones sobre la cara**; y pedir la sonrisa bien clara («a clearly visible closed-mouth smile with the corners of the mouth turned
  up»): Amaia salió seria.
- **Mirar la cara de cerca antes de darlo por bueno**: de frente y en tres cuartos, a pantalla casi completa (ni manchas ni rebordes
  claros en los ojos ni rayas). Si la mancha ya está en el modelo de Meshy sin tocar, no se arregla en el montaje: se repite.

## 4. Movimientos que tiene que llevar

El modelo de ahora trae estos clips: `Walk`, `Run`, `Sprint`, `LateralR`, `LateralL`, `EstiradaR`, `EstiradaL`, `Fist`, los
golpes de vídeo `Real_Hit(L)`, `Real_High(L)`, `Real_Gancho(L)`, `Real_Volea(L)`, `Real_Dejada(L)` y `Anim_Fuerte`,
`Anim_Arriba`, `Anim_Lateral`, `Slash`. Con el mismo esqueleto se pueden **pasar del modelo de ahora al nuevo** sin rehacerlos.
Los golpes del juego se arman además por posturas en `src/actors/pelotaMoves.js` (tabla `GOLPES`, con su nombre de pelota) y
glbChar.js los ajusta al cargar (palma, mecánica del cuerpo, dedos, suelo).

Lo pulido que ya vale para el nuevo:
- **Carrera** recta y normal; el cuerpo echado hacia delante solo con esprint (`Sprint`).
- **Golpe sin retardo**: el brazo pega cuando sale la pelota; tras pegar, acaba el gesto unas tres décimas antes de correr.
- **Estirada** que pega en el aire, antes de caer. **Saque** con la pelota cogida en la mano hasta botarla.
- Nada atraviesa el suelo (manos y pies), en todos los clips.
- **Piernas de verdad en todos los golpes** (6 dic): los hechos a mano (volea, gancho, dejada, cortada, besagain, sotamano,
  bote pronto, dejada de abajo) llevan el paso, el peso y la cadera del golpe alto de Erik Jaka, a su ritmo
  (`piernasReales` y `PIERNAS_REALES` en `src/actors/pelotaMoves.js`); la derecha, un solo paso largo y bajo del pie de
  delante, sin la carrera del saque (`pasoDerechaReal`). Van por el esqueleto: valen tal cual para cualquier pelotari nuevo.
- **Sin tirones** (6 dic): el plano del codo sigue al del fotograma anterior, como mucho 18° por fotograma (`codoSeguido`: con el
  brazo casi recto saltaba y el húmero giraba hasta 164° de golpe), y una pasada final alisa en cada hueso de los golpes lo que
  cambie de golpe la velocidad de giro (`alisaTirones`, `alisaClip` en glbChar.js). Se mide con `tools/pelotari-tirones.mjs`:
  ningún golpe pasa de 30° por fotograma² (antes, el saque 177, el gancho 152, la derecha 110).
- **Sin tirones en el partido** (7 dic, de madrugada): medidos en partidos jugados con `tools/pelotari-tirones-partido.mjs`.
  El golpe entra a su ritmo (al 60 % de lo que falta para tocar la pelota, entre 5 y 14 por segundo) y sale en un quinto de
  segundo, con arranque y frenada suaves; el ritmo al que se recorre el golpe cambia sin saltos y, después de pegar, el brazo
  sigue con la velocidad que traía (antes se frenaba en seco en el contacto); y al final de cada imagen, en el cuerpo nuevo,
  el hueso que se sale de golpe de su movimiento solo recorre parte del salto (`_sinTirones` en glbChar.js; cerca del
  contacto, con el doble de margen). En 40 s de partido: de 24-43 momentos de más de 40° y hasta 9 de más de 80°, a 9 y 0.
- **La cabeza sigue a la pelota** (7 dic): el cuello un tercio y la cabeza el resto, como mucho 70°, suave; entre tantos o con la
  pelota a la espalda vuelve a lo suyo (`miraPelota` en glbChar.js; el partido le pasa la pelota en `st.bola`, match.js).
- **Espera viva** (6 dic): sobre las puntas, rebote corto, el peso de un pie al otro, tronco, codos, muñecas y cabeza, cada
  cosa a su ritmo en un bucle de 2,4 s (`Ready` de `MOVS_NUEVO`).
- **Los pies, firmes en el suelo** (7 dic; el autor: «el jugador al sacar no toca el suelo, va como levitando… En ningún momento
  se puede ni levitar ni traspasar»): en cada imagen del partido, lo más bajo de la suela de los dos pies queda justo en el
  suelo; el cuerpo baja o sube desde la cadera lo que falte, sin tocar la postura (`_pisaSuelo` en glbChar.js). Menos en lo que
  vuela de verdad: la carrera entre zancadas, la estirada, el salto de celebrar y el de rodillas (`PIES_AIRE`). Antes, en el
  saque, los dos pies quedaban de 3 a 10 cm en el aire al armar y 4 cm al botar la pelota. Se mide con
  `tools/pelotari-paredes-partido.mjs`, que mira también las paredes: ni la mano, ni la cabeza, ni el pie más allá de la pared
  izquierda o del frontis.
  Desde la tarde del 7 dic, el cuerpo sigue lo que le toca con un muelle de una décima y lo que falta lo pone cada pierna
  (`_muevePie`, como el pie con cinemática inversa de los juegos): el pie que se metería en el suelo sube doblando la rodilla y
  el de apoyo que quedaría en el aire baja estirándola (solo andando o parado); el cuerpo entero, solo si hace falta más de
  8 cm. Así la cadera ya no da saltos al mezclar dos posturas de piernas. Con un golpe en marcha, el pie pisa del todo solo lo
  que manden las piernas del golpe (`_gePiernas`): corriendo, las de la carrera vuelan entre zancadas.
- **Movimiento sin tirones, medido en partido** (7 dic; el autor: «Perfecciona los movimientos al máximo. Hasta que no puedas
  más»): `tools/pelotari-calidad-partido.mjs` (con `SEED=7` siempre el mismo peloteo, para comparar un cambio con otro) mide,
  imagen a imagen y en los dos pelotaris, los tirones de cada hueso (grados por imagen²), los saltos de la cadera, el pie que
  resbala, el suelo y las paredes. Al recibir el modelo nuevo, pasarlo: ningún tirón de más de 80, la cadera sin saltos de
  más de 8 cm por imagen², nada dentro del suelo ni de las paredes. Lo que dejan ver la carrera (rodillas 20-25) y el impacto
  (el brazo, hasta 56) es de un cuerpo de verdad.
- **Pies y tobillos** (7 dic, medidos con `tools/pelotari-pies.mjs` contra el pelotari de pie con los pies planos): en ningún
  golpe se mete el pie en el suelo (0,5 cm como mucho), el tobillo se dobla como mucho 30° hacia arriba y 17° hacia abajo,
  los dedos hasta 39° sobre la punta y el pie plano no resbala más de 1,3 cm por imagen. Al recibir el modelo nuevo, pasarlo
  igual: si el tobillo pasa de 35° o el pie se mete, es el esqueleto o el pesado de la piel, no los movimientos.

## 5. Qué comprobar al recibirlo (antes de meterlo en el juego)

1. **Espalda con luz rasante** desde detrás y de lado: sin líneas ni pliegues; los dorsales, visibles.
2. **Cuello y mangas de cerca** (de frente, de lado y por detrás): corte recto, sin franjas claras ni motas.
3. **Cara** con los párpados de parpadear ocultos (`Eyelid_*`): ojos abiertos, sin halos en el pelo.
4. **Manos** en la espera y cerradas sobre la pelota en el saque.
5. **Todos los golpes** (armado, contacto y salida) y la estirada, con las dos manos; y sus números: `tools/pelotari-tirones.mjs`
   (ninguno de más de 30) y `tools/pelotari-pies.mjs` (como en el apartado 4).
6. **Partido de Herri Pilota** a 1280×720 y 844×390.
7. **Beber, aplaudir y secarse** de cerca: la botella en la mano que bebe (de pie, la izquierda; sentado en el descanso, la
   derecha), con el tapón en los labios y el culo levantado; las manos que se juntan al aplaudir y al secarse sin meterse una
   en otra (pasadas con `CONTACTO`: `investigacion/pelotaris-nuevos/LEEME.md`, paso 9).

## 6. Arreglos hechos al modelo de ahora (por si el nuevo trae algo parecido)

Los guiones, en `arreglos/` (se lanzan con Node desde la raíz del repositorio):
- `rojo-baiko.mjs`: la camiseta en el rojo de Baiko sin tocar piel, labios ni párpados.
- `cuello.mjs`: el cuello del colorado, de su color.
- `espalda6.mjs`: el borde suelto de la camiseta de la espalda, pegado al tronco.
- `corte2.mjs`: corte recto de mangas (plano que sigue el borde en 3D) y del cuello (curva lisa; el canto y la cara de dentro,
  del color de la tela).
- `espalda-musculo.mjs`: músculo en la espalda (solo hacia fuera) y la luz de la franja de las axilas alisada.
