# Gente del frontón: jueces, botilleros (entrenadores) y vecinos del público

12 de diciembre de 2026. El autor: «quiero que diseñes tanto los jueces como los vecinos y los botilleros en Meshy y que tengan
sus propias animaciones. No es necesario que sean iguales que los pelotaris». Ya no van sobre el cuerpo del pelotari ni con manos
trasplantadas: cada uno se diseña entero (lámina de cuatro vistas → modelo de Meshy con huesos → animaciones de Meshy).

Orden de trabajo que pidió: **pelotaris, jueces y entrenadores; después, vecinos**.

## Reglas del autor

- «Las composiciones corporales de los seres humanos deben ser iguales entre unos y otros. La única diferencia que hay es si es
  hombre o mujer, o es una persona más mayor, o si es un niño… aplica un criterio lógico y normal».
- Las mujeres que no son pelotaris (jueza, botilleras, entrenadoras, espectadoras, vecinas), con cuerpo de mujer: «no es tan
  musculada como la del hombre».
- Manos de tamaño humano real («las manos de los jueces son enormes… medidas y escalas normales y reales»): en las láminas, la
  mano mide lo que la cara, de la barbilla al nacimiento del pelo.
- El antebrazo, «línea continua de la muñeca hasta el codo».
- Sin tacos: «Ni los jueces, ni los botilleros, ni los vecinos espectadores».
- También niñas, adolescentes (chico y chica) y vecinos de mediana edad (hombre y mujer).
- En el público, cuadrillas con camiseta azul o roja apoyando a su pelotari.
  - **Solo la camiseta** (13 dic): los de las cuadrillas llevan únicamente la camiseta de manga corta de los pelotaris, con los brazos
    desnudos (lo que asomaba de la manga larga de debajo va de piel, el color de sus manos). Y **más grupos de chicos y chicas**:
    algo más de la mitad de la grada es de cuadrilla, casi todos de quince años.
- La ropa, a criterio propio: «No tienes que seguir la misma vestimenta que llevan los que hay actualmente… lo que quieras». Y
  sin pañuelicos rojos: «No es necesario que lleven pañuelicos rojos» (a Arantxa se le quitó de la lámina).
- Pocos vecinos y muchos espectadores: «puedes crear un sistema para que luego sea muy sencillo cambiarles el color de la
  camiseta, el color del pelo, para que con pocos vecinos hagamos un montón de espectadores» (ver «Vestuario de los vecinos»).
- «Y que no haya dos vecinos iguales. Puedes cambiarles el color el pelo la chaqueta o los pantalones» (13 dic): hecho con
  `tools/tinte-publico.mjs` y `crowdSprites.js` `tinteDe`. Y después: «Ojo con los tamaños. No cambies los tamaños»: para que no
  se repitan, solo los colores. Lo aclaró luego: «que se note bien quiénes son personas adultas, personas mayores, niños,
  adolescentes… esa jerarquía, esa escala». Las alturas de cada vecino (`glbChar.js` MESHY_H) van ahora bien separadas por
  edades: niña 1,18 y niño 1,22; chica y chico de 15, 1,60 y 1,68; mujer y hombre de 50, 1,65 y 1,77; abuela y abuelo, 1,55
  y 1,67. Y de un espectador a otro de la misma figura, solo ±2,5 % (antes ±8 %), para que un niño grande no pase por un
  adolescente ni un adulto bajo por un abuelo.
- «Que aplaudan, que celebren tantos» (13 dic): los de cerca, con sus clips; los del fondo (retratos), con dos posturas más,
  sentados aplaudiendo con las manos abiertas y juntas, que se alternan unas tres veces por segundo durante el tanto
  (`crowdAnim.js` posturasRetrato y `crowd3d.js`). La celebración dura 2,6 s (4,6 en el último tanto).
- Aprovechar las animaciones de Meshy para rehacer aplausos, levantarse a celebrar y los gestos que hubo que forzar.
- Meshy, solo con el visto bueno del autor a cada lámina.

## Los diez tipos de cuerpo (`tabla-cuerpos.jpg`)

| Tipo | Altura | Lámina base |
|---|---|---|
| Niña | 1,30 m | `laminas/nina.jpg` |
| Niño | 1,36 m | `laminas/nino.jpg` |
| Chica adolescente | 1,62 m | `laminas/chica15.jpg` |
| Chico adolescente | 1,70 m | `laminas/chico15.jpg` |
| Mujer | 1,68 m | `laminas/jueza.jpg` |
| Hombre | 1,80 m | `laminas/juez.jpg` |
| Mujer de mediana edad | 1,66 m | `laminas/mujer50.jpg` |
| Hombre de mediana edad | 1,77 m | `laminas/hombre50.jpg` |
| Mujer mayor | 1,60 m | `laminas/abuela.jpg` |
| Hombre mayor | 1,72 m | `laminas/abuelo.jpg` |

Cada personaje nuevo sale de la lámina de su tipo (se le cambian la cabeza y la ropa y se le deja el cuerpo): así todos los de un
tipo tienen la misma composición.

## Personajes

- **Jueces** (`hoja-jueces.jpg`): juez y jueza, polo verde, pantalón largo negro y zapatos negros.
- **Botilleros** (`hoja-botilleros.jpg`), con su aspecto de siempre (`src/pelota/botilleroRetrato.js`): Patxi (hombre de mediana
  edad: txapela, barba, jersey verde), Koldo (hombre mayor: txapela, bigote blanco, chaleco gris sobre camisa de cuadros),
  Arantxa (mujer de mediana edad: melena ondulada y sudadera amarilla, ya sin pañuelo), Nekane (mujer: media melena rubia, jersey
  naranja) y Ainhoa (mujer: moño alto, cazadora vaquera).
- **Vecinos** (`hoja-vecinos.jpg`): por ahora, los ocho tipos que no son los jueces.

Las láminas originales (3840 × 2160) están en Higgsfield, modelo `gpt_image_2_6`, 4K, 16:9, calidad alta (3,25 créditos cada una):

| Lámina | Trabajo de Higgsfield |
|---|---|
| juez (manos corregidas) | `0f6fb891-2773-4278-908d-698aadf94e0f` |
| jueza | `b9f87cf5-f8dd-4993-8c25-946df9632fdf` |
| patxi | `32a4af66-08b2-443b-8b5c-5873fb604b09` |
| koldo | `89d0efe2-c62b-4b2b-a610-4f6c6b4a008c` |
| arantxa (sin pañuelo) | `e4f7c32d-57ef-4c48-98a3-1b84e0e065fb` |
| nekane | `ac2c4204-dfc0-4db0-8551-ac4bde3ab93a` |
| ainhoa | `67954ef0-56fd-4830-b38c-21d5b668aa97` |
| nina | `60e8379f-2e11-4d96-8dd4-97645e834fac` |
| nino | `affeeccd-73b3-4b2f-bc71-c77c9f1c1377` |
| chica15 | `f0ca5600-78c9-4da6-b79a-b8cbdd6a3f62` |
| chico15 | `8c9ecadf-3fe8-4a1e-b3d5-66e77f33bc8d` |
| mujer50 | `de3faa32-4070-4135-b1a1-53bc5e1b9588` |
| hombre50 | `cc240f2d-747f-4b0f-b3de-81d54e0e5c34` |
| abuela | `c30f1ae3-d200-4630-9dde-4fc102e70b13` |
| abuelo | `3376ea1f-9d57-4eac-9229-0d27d58ce934` |

Las de los pelotaris Iñigo, Unai, Oihana y Garazi (el cuerpo del de rizos y solo su cabeza), en
`../pelotaris-nuevos/laminas/`: `6c292abe-9b46-419b-baa5-446f2ebf908e`, `861df40b-4f03-46fa-a5c7-565b6ad529c5`,
`813842a4-58a2-459a-9d9a-3a47d31f823b` y `a27f2500-28b8-468d-9410-c2e72e956298`.

## Hecho (12 dic 2026, noche)

El juez, la jueza y los cinco botilleros, en Meshy (40 créditos cada uno) con sus movimientos de la biblioteca (3 cada uno), y en el juego,
**solo en Herri Pilota** (en Herriz Herri, con los muñecos de estilo explorador, siguen los de siempre):

- Cómo se hacen: `DIR=<trabajo> DEDOS=1 python tools/meshy-lamina-3d.py juez:1.80 …` (modelo y huesos), `DIR=<trabajo> python3
  tools/meshy-animaciones.py juez:243,290,56 …` (sus animaciones, todas en un archivo) y `bash tools/gente-de-meshy.sh <nombre> <trabajo>
  <salida.glb> <nombres de los clips>` (dedos, párpados y su andar, su correr y sus animaciones en un solo GLB con la textura a 1024;
  `tools/juez-clips.mjs` con CLIPS, que pasa también los dedos y con «*k» acelera un clip). Los identificadores de Meshy, en
  `../pelotaris-nuevos/meshy-tareas.md`.
- **Jueces**: `src/assets/meshy/lod/juez_nuevo.glb` y `jueza_nueva.glb` (clips Idle3, Wave1 —1,36 veces más deprisa, para caber en los 2,4 s
  que el juego da a cada saludo—, Chat, Walk, Run). `src/actors/glbChar.js`, `MESHY_BY.juez_nuevo`; `src/game/fronton.js`, `JUECES` y
  `ALTO_JUECES`: el juez a 1,80 y la jueza a 1,68. Levantar el brazo en la falta, señalar el marcador, echar la chapa y pasar la pelota
  siguen siendo del juego, encima.
- **Botilleros**: `src/assets/meshy/lod/botillero_<nombre>.glb` (clips Sentado, Idle3, Habla, Habla2, Aplaude, Lamenta, Walk, Run);
  `src/pelota/botilleroRetrato.js`, `meshy`; `src/game/fronton.js`: sentado en su silla, otra copia del modelo con su «Chair Sit Idle»
  (`sentadoNuevo`: se coloca por sus huesos, las caderas sobre el asiento), aplaude cuando su pelotari gana el tanto y a veces se
  lamenta cuando lo pierde (`reaccionaBotilleros`); en el descanso llega andando y le habla con las manos unos segundos.
- **Las sillas del descanso**, en Herri Pilota a 44 cm (`ASIENTO_Y`, `src/pelota/botillero.js`): a 31, la medida de los muñecos de
  antes, un adulto quedaba con las rodillas por las orejas. La postura sentada de los pelotaris se apoya sola en el asiento que haya.
- No se pidieron los movimientos de levantarse y sentarse: «que no se vea cómo se sienta o cómo se levanta» (el autor, 25 nov).

## Cambio (13 dic 2026): los jueces, con el cuerpo de los pelotaris

El autor, de los jueces de Meshy: «no tienen ni la forma de andar ni la proporción de los pelotaris… Y andan como a trompicones. No me
gustan, no los quiero. Hay que poner otro tipo de jueces». Fuera `juez_nuevo` y `jueza_nueva`. Ahora, en Herri Pilota:

- **El cuerpo del de rizos** —el de los 22 pelotaris, con su esqueleto, su altura (1,80 y 1,79) y sus movimientos— con **su cabeza**, la de
  su modelo de Meshy (`bash tools/pelotari-de-plantilla.sh juez|jueza …`), y **vestidos de juez** con `tools/juez-de-pelotari.mjs`: la camiseta
  del juego lisa y verde (sin camuflaje ni raya), sin muñequeras, pantalón y zapatos negros y las manos sin tacos (lo amarillo de la mano, de
  su piel, con su luz y sin los cantos de las cintas).
- Archivos: `src/assets/meshy/lod/pelotari_nuevo_juez.glb` y `pelotari_nuevo_jueza.glb` (solo la versión ligera); `glbChar.js`,
  `NUEVOS_COMO_RIZOS` y `MESHY_H`; `npcGlb.js`, sin el tinte del pelo (copiaba los materiales y la copia perdía la camiseta); `fronton.js`,
  `JUECES` y `ALTO_JUECES`. En la salida ya no saludan a la grada (su saludo era el puño del pelotari).
- En Herriz Herri siguen `juez_hombre` y `juez_mujer`.

## Movimientos de cada uno

Decididos mirando lo que hace hoy cada uno en el partido (`src/game/fronton.js`) y la biblioteca de animaciones de Meshy
(`meshy-biblioteca-animaciones.json`, 804 animaciones; entre paréntesis, su número). Andar y correr vienen con los huesos de cada
modelo, sin coste.

### Jueces

| Qué hace en el juego | Movimiento |
|---|---|
| De pie junto a la cancha, atento | Idle 3 (243), de pie relajado con los brazos caídos |
| Salir andando al centro y volver a su sitio | su andar de Meshy |
| Saludar al público en la salida | Wave One Hand (290) |
| Hablar con el pelotari | Stand and Chat (56) |
| Cantar falta o pasa | levantar el brazo un momento y bajarlo. **Hecho el 12 dic (publicación 99)**: un segundo, con el codo algo doblado. El fallo de verdad era que el brazo no volvía a bajar («se quedan con el brazo derecho hacia arriba»): el reposo del modelo no mueve esos huesos y el giro del gesto se quedaba puesto. Vale también para los jueces nuevos (`reposaBrazo` y `anotaBrazo`, `src/game/fronton.js`) |
| Señalar en el marcador el color del tanto | girarse y señalar, breve: 1,5 s (hecho el 12 dic) |
| Echar la chapa y pasar la pelota al que saca por debajo | lo de hoy (la mano la lleva el juego) |

### Botilleros (entrenadores)

| Qué hace en el juego | Movimiento |
|---|---|
| Sentado en su silla durante el tanto | Chair Sit Idle Male (33) / Female (32) |
| Levantarse entre tantos | Sit to Stand Transition Male (53) / Female (52) |
| Andar hasta la raya y volver | su andar de Meshy |
| Aconsejar al pelotari | Talk with Right Hand Open (314) y Talk with Hands Open (313) |
| Volver a sentarse | Stand to Sit Transition Male (57) |
| Aplaudir un tanto desde la silla | Sitting Clap (354) |
| Lamentar un tanto perdido | Sit Hands on Head Lean Back (356) |
| De pie, esperando | Idle 3 (243) |

### Vecinos del público

| Qué hace en el juego | Movimiento |
|---|---|
| Sentado mirando el partido | Chair Sit Idle Male (33) / Female (32); alguno, Sit on Chair Arms Crossed (364) |
| Aplaudir sentado | Sitting Clap (354) |
| Animar sentado | Sit Cheer with Left Hand (300), Sit Shout Hands on Mouth (358) |
| Levantarse a aplaudir y sentarse | Stand Clap and Sit Down (299) |
| Levantarse a celebrar y sentarse | Stand Cheer and Sit Down (305) |
| Lamentarse | Sit Hands on Head Lean Back (356) |
| Llegar, irse | su andar de Meshy (los mayores, Elderly Shaky Walk, 553, si el suyo queda demasiado ágil) |

Las animaciones se compran una vez por tipo (un juego para hombre y otro para mujer) y se pasan a los demás de su tipo, que
llevan el mismo esqueleto de Meshy.

## Vestuario de los vecinos: pocos modelos, muchos espectadores

Pedido por el autor. Con los diez tipos de cuerpo basta: a cada vecino de la grada se le cambia el color de la prenda de arriba,
del pelo y del pantalón, y sale gente distinta sin generar más modelos.

- **Zonas de cada modelo.** Una herramienta saca, una sola vez por modelo, una imagen de zonas del tamaño de su textura: rojo =
  prenda de arriba, verde = pelo, azul = pantalón o falda. Las zonas salen de los huesos (lo que mueve la cabeza y no es piel es
  pelo; lo que mueven tronco y brazos y no es piel, la prenda de arriba; lo que mueven las piernas, el pantalón).
- **Teñido en el juego.** El material de cada vecino cambia el color de cada zona por el suyo y conserva la luz y las arrugas de
  la textura (se cambia el tono, no el sombreado). Cuesta lo mismo dibujar un vecino teñido que uno sin teñir.
- **Paletas.** Prenda de arriba: una docena de colores de calle, más el rojo y el azul de los dos pelotaris para las cuadrillas
  (grupos de cuatro a seis sentados juntos con el mismo color). Pelo: negro, castaño oscuro, castaño, rubio y pelirrojo; en los
  mayores, gris y blanco. Pantalón: vaquero, azul marino, gris, beis y marrón.
- **Cuentas.** 10 modelos × 12 prendas × 4 pelos × 4 pantalones: casi dos mil combinaciones.
- Las láminas de los vecinos llevan prendas lisas, sin estampados ni letras, para que el teñido quede limpio.

## Costes

- Lámina: 3,25 créditos de Higgsfield.
- Modelo de Meshy con huesos: unos 41 créditos.
- Animación de Meshy: **3 créditos cada una** (confirmado el 12 dic 2026 con «Idle 3» sobre el juez de prueba). Se pide con
  `POST /openapi/v1/animations {rig_task_id, action_id}` (la tarea de huesos del personaje y el número del movimiento) y se recoge en
  `GET /openapi/v1/animations/<id>`: da `animation_glb_url` (el personaje entero con sus 65 huesos —dedos incluidos— y un solo clip,
  «Armature|<nombre>|baselayer»; Idle 3 dura 10 s) y `animation_fbx_url`. Cada clip se pasa al modelo del personaje con
  `tools/meshy-rig-vecino.mjs`, como andar y correr. Va ligada a la tarea de huesos: si el personaje se repite, sus animaciones también.
- Un personaje entero de Meshy (modelo, textura y huesos): **40 créditos** (medido el 12 dic 2026 con quince pelotaris).

## Lo que se descartó

- Los jueces con el cuerpo del de rizos y las manos de su Meshy trasplantadas (`tools/pelotari-manos.mjs`): manos enormes (la de
  Meshy medía 22,5 cm, un 12,5 % de la altura; lo real, un 10,8 %), quiebro en el antebrazo y postura rígida. El autor: «un
  auténtico horror». Queda la herramienta, sin usar.
