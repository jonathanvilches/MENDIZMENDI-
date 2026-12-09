# Pelotaris nuevos (Meshy): estado y cómo retomarlo

Trabajo **parado el 18 de noviembre** a petición del autor, para seguir en otra ventana. Aquí está todo lo necesario
para continuar sin depender de la sesión en la que se hizo.

## Qué hay

| Quién | Archivo base | En el juego |
| --- | --- | --- |
| Chico | `base/chico-unido.glb` | Sí (`pelotari_nuevo`, `pelotari_nuevo_rojo`), con las reglas de piel **anteriores** |
| Chica de moño | `base/mono-unido.glb` | **No.** `pelotari_nueva*` del juego sigue siendo la chica anterior |
| Chica de coleta | `base/coleta-unido.glb` | **No.** `pelotari_nueva3*` del juego sigue siendo la chica anterior |

- `base/*-unido.glb`: el modelo de Meshy ya con huesos y con andar y correr (lo que deja `tools/meshy-rig-vecino.mjs`).
- `laminas/`: las láminas de cuatro vistas de las dos chicas (Higgsfield) de las que salió el 3D. El aspecto de las dos
  está **aprobado** por el autor.
- `mocap/tabar-izquierda-espejo.json`: el gancho de derecha (la izquierda de Tabar en espejo); el resto de golpes
  reales están en `investigacion/movimientos-reales/`.
- `tuberia.sh`: todos los pasos, del modelo base al archivo del juego.
- `diagnostico/`: guiones de comprobación (ver abajo).

Las tareas de Meshy de las chicas (por si aún se pueden volver a bajar; Meshy las borra a los pocos días):
moño `01a1ed6b-b3d9-7421-9ccc-3efc07a85428` (3D) y `01a1ed78-c21e-72e3-b6f9-4fe6973af847` (huesos);
coleta `01a1ed6b-34de-735d-ae48-df68f33d55b1` (3D) y `01a1ed78-d1e7-7178-b535-2ed75b4c1325` (huesos).
Una lámina nueva se pasa a 3D con huesos con `tools/meshy-lamina-3d.py` (unos 41 créditos de Meshy por personaje).

## Cómo se lanza

```bash
python3.13 -m venv /tmp/bl && /tmp/bl/bin/pip install bpy==5.2.3      # Blender como módulo de Python
export BLENDER_PY=/tmp/bl/bin/python TRABAJO=/tmp/pelotaris-nuevos
investigacion/pelotaris-nuevos/tuberia.sh base            # piel por calor y huesos de giro (unos minutos)
investigacion/pelotaris-nuevos/tuberia.sh golpes          # piel rígida y los seis golpes reales (lo más largo)
investigacion/pelotaris-nuevos/tuberia.sh render coleta   # fotogramas de la derecha y la izquierda para revisar
investigacion/pelotaris-nuevos/tuberia.sh glb             # escribe en src/assets: solo con todo revisado
```

Los modelos miran hacia −Y. Los golpes se revisan fotograma a fotograma y de cerca (render a 3× de la zona dudosa):
nada entra en el juego sin haberlo visto.

## Cuerpo nuevo para el movimiento (1 dic 2026)

El autor: «tienes que tener muy en cuenta el movimiento del hombro… cómo se estira la camiseta, la axila, el movimiento de
la mano. Todo tiene que ser perfecto», y que este cuerpo sea la base de todos los pelotaris que vengan. La piel rígida y la
piel por calor del modelo de Meshy no lo consiguen (su malla, de triángulos sueltos, no se dobla bien), así que el chico
(v5, sin faja, aprobado) se rehace sobre un **cuerpo base de MakeHuman** (CC0, malla en anillos en las articulaciones y
pesos de verdad) con la forma del aprobado, y la cabeza y las zapatillas del aprobado tal cual:

1. `tools/blender/cuerpo-base.py`: el cuerpo de MakeHuman (datos de mpfb2) con sus huesos de Mixamo.
2. `tools/blender/ajustar-cuerpo.py`: llevado a la forma y a las articulaciones del aprobado (esqueleto con dedos de
   `anat5/3-final.glb`), subdividido y pegado a su superficie.
3. `tools/blender/pelotari-hibrido.py`: cabeza y zapatillas de Meshy soldadas al cuerpo (el cuello se corta por debajo
   del cuello de la camiseta, siguiendo su borde); pintura horneada del aprobado; línea dorada limpia; pesos del cuello
   alisados; la camiseta junto al cuello no sigue al cuello, a la clavícula ni al brazo.
4. `tools/blender/musculo-hombro.py`: un poco más de músculo en el hombro (el deltoides, 1,1 cm en lo más grueso; el
   autor: «los pelotaris tienen desarrollado muscularmente el hombro»).
5. `tools/blender/huesos-extra.py`: huesos de giro del brazo y del antebrazo, y el punto de giro del brazo subido 1,5 cm
   (estaba bajo: al subir el brazo, lo alto del hombro bajaba por debajo de la clavícula; el autor: «solo tenías que la
   rotación, subirla un poquito más»). Puede añadir un hueso de ayuda del deltoides (DELTOIDES=1), que el autor no quiso.
6. `tools/blender/pesos-mush.py`: los pesos del hombro y del codo, sacados del alisado que conserva el detalle («delta
   mush») en 53 posturas: así se doblan bien en cualquier postura, sin formas de corrección. El alisado parte de la
   mezcla de siempre (la de las matrices), no de la de volumen conservado: con esa, al subir o cruzar el brazo, la axila
   y la espalda salían como un globo. Con el brazo cruzado, el húmero va girado como lo cruza una persona, y el brazo no
   tira de la piel del omóplato.
7. `tools/blender/textura-axila.py`: la tela de debajo del brazo, que en reposo no se ve y al levantarlo sí, limpia (sin
   rayas, cuadros ni restos dorados; la línea dorada se apaga al entrar bajo el brazo).
8. `tools/blender/parpados.py`: los párpados para parpadear.
9. `tools/blender/pasar-animaciones.py`: los movimientos de otro esqueleto con los mismos nombres pasados a este (mismo
   giro en el mundo respecto al reposo). Los dedos, que el pelotari de siempre no tenía, van algo doblados hacia la
   palma, medida en la propia mano (antes se doblaban hacia el dorso: el autor, «los dedos se tuercen al revés»).
   Los golpes salen además sin saltos ni frenazos (el autor, 1 dic: «que todos los movimientos de golpeo a la pelota sean
   fluidos, que no haya ni parones ni nada»): las medias vueltas del brazo sobre su eje que trae la captura (177° en un
   fotograma en el gancho; idas y vueltas en la dejada y el golpe de izquierda) se quitan, y cada pose se mezcla con sus
   vecinas (¼, ½, ¼, dos veces) sin tocar la primera ni la última. Medido en brazo, antebrazo y mano: el giro más rápido
   pasa de 177° a 57° por fotograma y el mayor cambio de velocidad, de 167° a 23°.
   Los movimientos de Meshy (9 dic) llevan además dos cosas, porque su muñeco tiene el codo doblado en reposo y el brazo 7 cm
   más corto: el brazo y el antebrazo apuntan adonde apuntan en el origen, y con `CONTACTO` (`1`: todos los clips del archivo;
   `clip1,clip2`: solo esos) la mano que en el origen toca la cara o la otra mano va a ese mismo sitio, doblando el codo. Se
   pasan así: los diez de la biblioteca con `CONTACTO=Sit_and_Drink,Stand_and_Drink`, y aplaudir, secarse el sudor y secarse
   las manos con `CONTACTO=1`. Medido: al beber, la mano de 32 a 17 cm de la cabeza, como en Meshy; al aplaudir, las manos a
   6,9 cm, como en Meshy; al secarse las manos, de 2,2 cm (se metían una en otra) a 5,7, como en Meshy.

**En el juego, este cuerpo va con la mezcla de siempre, no con la de cuaterniones duales** (comprobado de cerca: con la
de volumen conservado se hinchan el hombro, el codo y las rodillas; los pesos están ajustados para la de siempre). Y los
huesos de giro se mueven en cada fotograma, porque los movimientos no los traen: el del brazo, la mitad al revés de lo que
gira el brazo sobre su eje; el del antebrazo, la mitad de lo que gira la mano.

**El hombro, con la piel de centros de giro** (el autor, 1 dic: «el hombro se aplasta»; y con la de cuaterniones duales
mezclada solo en el casquete, «bultos»). Con la piel de siempre, el casquete del deltoides —que va a medias con la
clavícula y con el brazo— se hunde hacia la articulación al subir el brazo: medido respecto a la cabeza del húmero, en el
gancho se queda en un 30 % de su distancia; con el brazo arriba por el lado, en un 66 %. La de cuaterniones duales no se
hunde pero hincha (globo), y mezclarla solo en el casquete hacía una bola con un pliegue alrededor. La solución es la de
Le y Hodgins (2016, «Real-time skeletal skinning with optimized centers of rotation»): cada punto gira con la mezcla de
los giros de sus huesos alrededor de su propio centro de giro —la media de la malla que va con los mismos huesos y en la
misma proporción—, que se mueve con la piel de siempre. Ni se hunde ni se hincha: el casquete se queda en un 91-95 % en
todas las poses. Se aplica en 26 cm alrededor de cada hombro; el resto del cuerpo, como siempre. Los centros se calculan
al cargar (unos 2 s). Código y visor en `visor/` (`cor.js`, la piel; `giros.js`, clavículas y huesos de giro;
`mov2.html` con `centros=1`).

**Las clavículas de los movimientos no valen para este cuerpo** (el autor, 1 dic: «hace movimientos raros y se le queda
como el hombro bajo»). Los movimientos del juego traen giros de clavícula sin sentido —en el gancho y el golpe por
arriba, hasta 130° sobre su propio eje; al andar y correr, las dos clavículas bajan 3,5 cm—, que en el pelotari de piel
rígida no se veían porque su clavícula no mueve piel. En este cuerpo retorcían y bajaban el hombro. En cada fotograma, el
brazo se queda con la orientación que trae el movimiento, la clavícula vuelve a su reposo y solo sube con el brazo, como
el omóplato (un cuarto de lo que el brazo se aparta de su reposo pasados 15°, respecto al pecho).

Pruebas: `tools/blender/hombro-prueba.py` (todo el recorrido del hombro, con el omóplato acompañando: un cuarto del giro
del brazo que pasa de 15°) y `tools/blender/cuerpo-prueba.py` (codo, muñeca, puño, tronco, cuello, sentadilla). Con
`GRIS=1`, la malla sin pintura; con `ANIM=salida.glb`, la secuencia como animación para verla con la piel del juego.

## Qué está arreglado (y comprobado en render de cerca)

En `tools/blender/piel-rigida.py` y `tools/blender/huesos-extra.py`:

- **Cara y mandíbula sin manchas al girar la cabeza.** Todo lo que queda por encima de la barbilla va entero con el
  hueso de la cabeza (antes había una tolerancia que dejaba miles de puntos de la cara repartidos con el pecho). La
  franja de transición se mide desde la barbilla de cada modelo: 4 cm de cuello por debajo, y sube hacia la nuca.
- **El cuello gira sobre su centro.** Meshy pone las articulaciones del cuello y la cabeza donde quiere (en la coleta,
  7 cm por delante; en el chico, 11,4 cm). `huesos-extra.py` las recoloca en el centro del cuello medido en la malla
  cuando se desvían más de 1,5 cm.
- **Cuello de la camiseta y nuca sin dientes ni solapas.** El pelo que cuelga se reconoce por detrás de la nuca medida y
  nunca se lleva puntos con color de ropa.
- **Punta de la coleta entera.** Detrás de la nuca, todo lo que está unido al pelo y no es ropa va con el pelo, aunque
  sea de un rubio más claro.

## Qué falta

1. **Sobaco y manga**: aleta y pliegue oscuro cuando los brazos se cruzan por delante al acabar el golpe (izquierda,
   fotogramas 41-47; derecha, 34-40, visto de cerca). Les pasa a los tres, también al chico que ya está en el juego.
2. **Muñequera**: algunos picos junto a la muñeca (izquierda, fotograma 47).
3. **Chico**: rehacerlo con estas reglas (su cabeza gira 11,4 cm fuera del centro del cuello).
4. Borde del cuello de la camiseta de la coleta: algo irregular ya en reposo; es de la textura del modelo.
5. Con todo lo anterior bien: `tuberia.sh glb`, poner las alturas en `MESHY_H` de `src/actors/glbChar.js`
   (`pelotari_nueva` 1,71 y `pelotari_nueva3` 1,69), actualizar el comentario de `src/pelota/estiloPelotari.js`, y
   comprobarlo en el estudio y en un partido antes de subirlo.

Reglas del autor que mandan aquí: el modelado tiene que ser perfecto; tronco, cuello y hombros en bloque firme; solo
giros que un cuerpo humano puede hacer; nada que se deforme.

## Guiones de comprobación (`diagnostico/`)

Todos con `$BLENDER_PY guion.py -- modelo.glb …`:

- `cabeza-fuera.py modelo.glb <altura de la barbilla>`: cuántos puntos de la cabeza no van enteros con su hueso (debe dar 0).
- `cabeza-mapa.py`, `cuello-ver.py`, `cuello-camiseta.py`: reparto de pesos en cabeza, cuello y cuello de la camiseta.
- `huesos-vs-malla.py`: distancia de las articulaciones de cuello y cabeza al centro del cuello de la malla.
- `punta-coleta.py`: con qué huesos va la punta de la coleta.
- `hoja-golpe.py`, `vueltas4.py`: hoja de fotogramas de un golpe y cuatro vistas del modelo.
- `montaje.py`: el vídeo comparado (grabación real, de espaldas y de lado) a partir de los fotogramas de `render`.

## La rótula del hombro (1 dic 2026, por la tarde)

Sobre el cuerpo del vídeo que gustó al autor («todos los movimientos están genial, pero el hombro se aplasta»), sin cambiar
el reparto de su piel:

- `tools/blender/rotula-hombro.py`: tres huesos de rótula en la cabeza del húmero, hijos de la clavícula, que giran ¼, ½ y
  ¾ de la dirección del brazo (sin su giro sobre el eje); el casquete del hombro (hasta unos 10 cm de la bola, de su altura
  hacia arriba) gira con ellos alrededor de la bola en vez de mezclarse en línea recta, que lo acortaba. Medido en personas
  reales (cuerpo 3D de Meta en el vídeo de abducción del autor): el grosor del deltoides por fuera de la bola apenas cambia
  al subir el brazo; en el pelotari bajaba hasta un 20 % (aplastado) y en otras posturas se abultaba. Y tres huesos de giro
  a lo largo del brazo: el giro del brazo sobre su eje va de nada junto al hombro a entero en el codo (antes se concentraba
  en la franja del hombro: la manga se retorcía como un trapo).
- `visor/giros-rotula.js`: los mueve en cada fotograma. Corrige además un fallo que venía de antes: el giro sobre el eje se
  contaba a veces por el lado largo (−20° salían como 340°) y el hueso de giro retorcía la piel media vuelta.
- `tools/blender/medir-deformacion.py`: cuánto se estira la piel en cada zona y movimiento, para comparar.
- La clavícula (en `visor/giros-rotula.js`) sube con el brazo según lo medido en personas reales: casi en su sitio con el
  brazo colgando, 14,5° más a 83° y 21,5° a 155°; se adelanta con el brazo por delante. Antes contaba desde la postura en
  cruz: con el brazo abajo bajaba el hombro 19° y arriba apenas lo subía (el autor: «se queda un poco bajo el hombro»).
- `tools/blender/manga-anillo.py`: la manga, pintada algo más larga por debajo del brazo (en diagonal, hasta 5 cm), como
  una camiseta: con el brazo levantado asomaba la piel de la cara interna hasta la axila (una V) y, con el brazo cruzado,
  el brazo por detrás como por un agujero. Pintada píxel a píxel, con el dobladillo limpio.

## En el juego (2 dic 2026)

El autor, con la estirada aprobada: «Añádelo al juego. Y quiero ver cómo coge la pelota para sacar», y «puede mover los
dedos para agarrar la pelota en el saque».

- `tools/pelotari-cuerpo-glb.mjs` hace el GLB del juego (`src/assets/meshy/pelotari_nuevo*.glb`, y en `lod/` con
  `PX=1024`): la camiseta lisa (`tools/blender/camiseta-lisa.py`), el colorado (`COLOR=rojo`) y los movimientos nuevos
  sacados de los cálculos: `Sprint`, `LateralR` / `LateralL` (pasos de lado) y `EstiradaR` / `EstiradaL` (`estirada/`).
- En `src/actors/glbChar.js` («cuerpo nuevo»): la piel de centros de giro en los hombros (`src/actors/pielCentros.js`,
  copia de `visor/cor.js`), las clavículas y los huesos de giro movidos en cada fotograma (`src/actors/girosCuerpo.js`,
  copia de `visor/giros.js`), sprint por encima de 5,6 m/s, pasos de lado y la estirada (`doAct('estirada')`; para el
  partido, `ESTIRADA`).
- Los dedos (`src/actors/dedos.js`, `dedosConHuesos`): con huesos de verdad. La pelota del saque, en el hueco de la mano
  y cada dedo cerrado hasta tocarla; al botarla se suelta; armando el golpe y golpeando, la mano abierta (las posturas
  cuentan desde el dedo recto: el modelo trae los dedos curvados en reposo).
- Se ve con `?nuevos=1` (`src/pelota/estiloPelotari.js`: `PARADOS` sigue en true hasta que el autor diga).
- El saque, grabado en un partido: `node tools/pelotari-nuevo-saque.mjs carpeta 1280 720` (o `844 390`).
- Pendiente: el `lod/` pesa 3 MB (el de antes, 0,9): las mallas de párpados son rejillas de 33.000 vértices por ojo
  (`tools/blender/parpados.py`), y simplificarlas una vez hechas apenas baja nada; hay que hacerlas menos finas en origen.

## El saque y la manga en el partido (2 dic 2026)

El autor, con el vídeo de un entrenamiento de Erik Jaka: «el brazo derecho de saque debe estirarse más, no tan recogido.
Y el brazo izquierdo hace un movimiento raro», y «hay fallos en la camiseta».

- El saque tiene armado y golpe propios (`src/actors/pelotaMoves.js`: `SAQUE_ARMA`, `IMPACTO_S`, `SIGUE_S`, `FIN_S`,
  `LADO_S`, `BAJA_S` y el clip `SaqueG`; `glbChar.js` lo usa cuando el partido pide «Low» viniendo de armar el saque).
  Las manos se ajustan con `tools/pelotari-posturas.mjs` (visor sin partido: postura o instante de un clip, fotos y
  medidas; con `R`/`L` coloca cada brazo en una dirección desde su hombro).
- La manga rota en tiras era del juego, no del modelo: `girosCuerpo.js` contaba a veces el giro del brazo por el lado
  largo (el arreglo de `visor/giros-rotula.js` no había pasado a la copia del juego).
- Un partido entero, con la cámara y el marcador del juego: `node tools/pelotari-nuevo-partido.mjs carpeta 1280 720 60`.

## La espalda y las axilas, rehechas (5 dic 2026)

El autor: «tanto la espalda como los hombros tienen que quedar perfectos… compara un cuerpo de un ser humano actual, normal,
con la musculatura, la camiseta y todo»; «al ser deportistas, están medianamente musculados». Medido en el GLB del juego: el
cuerpo de MakeHuman, al pegarse a la estatua de Meshy (`ajustar-cuerpo.py`), copió la franja de la camiseta del Baiko como un
escalón que rodea el tronco a la altura de las axilas (por detrás, con la tela doblada debajo), un pliegue en uve del cuello a
las axilas y una espalda plana como una tabla; detrás de cada axila quedó un corte abierto de unos 10 cm (las rajas que se
abrían al subir el brazo). Está así desde el primer GLB del cuerpo nuevo (`d39c06df`).

`arreglos/espalda-anatomica.mjs` lo arregla en el propio GLB (los cuatro: `pelotari_nuevo`, `pelotari_nuevo_rojo` y sus `lod/`):
cose los cortes con triángulos, vuelve a tender la espalda (de encima de la cadera al cuello, entre las axilas) y una franja
de 5 cm alrededor de la costura como la superficie más lisa que empalma con lo de alrededor, le pone la anatomía de un
deportista con camiseta ajustada (surco de la columna, lumbares, omóplatos, curva de las costillas, dorsales en uve, redondo
mayor, séptima vértebra; relieves de 2 a 5 mm), reparte la piel de esa zona sin saltos y limpia en la textura el ribete claro
del bajo de las mangas. Brazos, pecho, cuello y cabeza, sin tocar. El pecho, por delante, no: probado, la misma técnica
pellizca la tela junto al pecho. Lo que se probó y no valía (pesos alisados en el juego, centros de giro ampliados, soldar
costuras al cargar) se quitó del juego: eran parches encima de una malla mal hecha.

Después, en el mismo día (el autor: «y que la musculatura sea perfecta»), el script hace además, siempre en el GLB:

- **La musculatura**, músculo a músculo, cada uno con su sitio y su contorno de anatomía (en vez de los relieves de antes):
  pectorales mayores en abanico con su borde de abajo y el surco del esternón; el vientre un poco hacia dentro, para que la
  camiseta caiga del pecho; trapecios del cuello al hombro; surco de la columna y séptima vértebra; erectores; infraespinoso y
  supraespinoso en cada omóplato; redondo mayor; y dorsales en uve. Va de 3 a 10 mm, suavizado como lo deja una camiseta
  ajustada. Se probó a copiar el relieve del deportista de MakeHuman (MPFB, `maxmuscle`), pero ajustado a este cuerpo dejaba
  marcas en las axilas.
- **El pecho**: a la altura de los pezones, la estatua dejó dos nudos de malla, con triángulos diminutos doblados, que se veían
  como dos medias lunas. Se deshacen y se tienden lisos en un círculo de 2,2 cm.
- **La piel de alrededor de las axilas**, sin escalones. Al subir el brazo salían una raya vertical en el costado y un escalón
  en la silueta. Venía del corte a cuatro huesos por punto: en el costado se pasaba de golpe del Spine1 al Spine2. Ahora se
  hace así:
  - en 14 cm alrededor de cada axila (sin el hueco cosido), la piel se acerca poco a poco a la de sus vecinos;
  - el giro del brazo pasa al brazo;
  - el peso que sobra va al hueso vecino en el esqueleto, en vez de repartirse entre todos.
- **El cuello de la camiseta**: el borde con la piel del cuello está en la pieza de la cabeza, pintado a escalones. Ahora es una
  curva lisa con el canalé de 1,6 cm debajo. La piel de encima ya no tiene la raya clara. El fondo de la textura alrededor
  del cuello está rellenado, porque en la costura de delante se colaban grises.
- **Los bajos de las mangas**:
  - los texels de tela a menos de 5 mm del bajo ya no se quedan sin repintar;
  - el costado del tronco junto al brazo ya no se pinta del dobladillo;
  - los triángulos que cosen los cortes de las axilas cogen la textura de su sitio. Antes salían un diente azul bajo la manga y
    una raya clara por el brazo.
- **Agujeros de tres puntos**: se cierran juntando sus puntos.
- **La luz**: las normales de todo el cuerpo salen otra vez de sus caras. En el borde de lo rehecho salía una mancha con
  contorno.
