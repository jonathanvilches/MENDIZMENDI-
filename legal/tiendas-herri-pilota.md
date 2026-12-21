# Herri Pilota en las tiendas: revisión legal

**Borrador del equipo, no es asesoramiento jurídico.** Revisión hecha el 21 de diciembre de 2026 para subir Herri Pilota a
la App Store y a Google Play (el autor: «Revisa todo que sea legal»). Parte de `legal/estado-legal.md` y del registro
`legal/registro-licencias.csv`, y mira lo que ha entrado desde entonces. Lo técnico de la app: `tiendas/LEEME.md`.

Verde: resuelto o sin problema. Ámbar: lo tiene que hacer o decidir el dueño antes de enviar. Rojo: no se puede enviar así.

## Resuelto (verde)

Desde el 21 dic 2026 la web y la app llevan lo mismo (el autor: «Tiene que ser todo igual en todas las versiones»): lo de
esta tabla vale para las dos, salvo lo técnico de las normas de Apple.

| Tema | Qué había | Qué lleva ahora (web y app) |
|---|---|---|
| Leyendas de la pelota | 17 pelotaris de verdad con su nombre, su pueblo, su palmarés y, siete de ellas, su cara dibujada. Usar el nombre o la imagen de una persona en un producto que se distribuye necesita su consentimiento (derecho a la propia imagen, LO 1/1982) | 17 leyendas inventadas (`src/data/leyendas.js`), con el mismo juego (base, cualidades y golpe), sin figura propia; las figuras con cara de las de verdad ya no se cargan, y lo que cada jugador tenía guardado pasa a la inventada de su fila |
| Portada | Cinco leyendas reconocibles | Cinco pelotaris inventados, dos de ellas mujeres, a 4096 px (`leyendas.webp`) |
| Icono | Recorte de esa portada | El pelotari del juego en un frontón de pueblo (`investigacion/herri-pilota/icono-hp.png`), también el de la web |
| «¿Sabías que…?» | Tres datos con el nombre de un pelotari de verdad | Fuera (los demás datos, de historia, se quedan) |
| Créditos | No había créditos en Herri Pilota: faltaban los de las fotos CC BY y CC BY-SA y las tarjetas pintadas a partir de ellas («falta el crédito» en el registro), el del IGN (CC BY 4.0) y los avisos MIT | «Privacidad y créditos» en los Ajustes (`src/web/pilotaLegal.js`), también en la web. Las fotos salen del registro: lo que se apunte allí sale solo |
| Privacidad | — | Sin cuentas, anuncios, compras, rastreadores ni conexión. Política en tres idiomas (`tiendas/privacidad/index.html`); en la app, «Datos no recopilados» |
| Cámara («Pelota en casa») | — | Permiso con su explicación (iOS y Android); la imagen se procesa en el aparato y no se graba ni se envía |
| Normas de Apple 2.3.10 y 4.2 | La web ofrece instalar, descargar y el móvil como mando (que abre la web) | Nada de eso en la app; el juego va entero dentro (no es una web envuelta) |
| Letras | — | SIL OFL 1.1 y Apache 2.0: se pueden incluir en una app |
| Escudos | — | Dibujados para el juego a partir de la descripción oficial (blasón) |
| Frontones con nombre | — | Nombres de lugar y modelos propios; las fotos, con crédito. Entorno con datos del IGN (CC BY 4.0), acreditado |
| Pelotaris, botilleros, jueces, público, estrellas | — | Inventados (`src/data/estrellas.js` ya lo decía) |
| Camisetas en 3D | — | Sin logotipos, patrocinadores ni dorsales (desde octubre de 2026). Ver ámbar 2 por el diseño |
| Clasificación | — | Sin violencia, apuestas ni compras: 4+ (Apple) y PEGI 3 (Google). Los sobres de leyendas se abren con monedas que se ganan jugando: no son cajas de botín de pago |

## Lo que tiene que hacer o decidir el dueño (ámbar)

1. **Licencias de Envato Elements para «Herri Pilota».** La música («Sport» de rvstudio), el público, los aplausos, el
   abucheo, los sonidos de los botones y los pasos están licenciados para el proyecto «Herrizherri». Herri Pilota en las
   tiendas es otro producto: hay que registrar cada elemento para el proyecto «Herri Pilota» (Envato Elements › Descargas ›
   «Licencia para un proyecto nuevo», con la suscripción activa) y guardar los certificados. Varios ya estaban sin
   certificado (`src/assets/sonidos/LICENCIAS.md`, «pendiente»). Sin esto no se debe enviar.
2. **El diseño de la camiseta.** La camiseta de los pelotaris copia a propósito el diseño de juego de Baiko de 2025
   (camuflaje de puntos en el pecho y raya dorada), sin sus marcas. Un diseño no registrado está protegido en la UE durante
   tres años desde que se enseña, contra las copias. Dos salidas: **(a)** pedir a Baiko permiso por escrito (es
   publicidad para ellos), o **(b)** un diseño propio para la versión de las tiendas: en el 3D es un cambio de código
   (`src/actors/camisetaReal.js`), pero la portada y las figuras de las cartas habría que rehacerlas (créditos de imagen).
3. **Condiciones de las herramientas de IA.** Confirmar que los personajes de Meshy, las imágenes de Higgsfield y
   ElevenLabs y las voces de ElevenLabs se hicieron con planes de pago que permiten el uso comercial, y guardar una copia
   fechada de sus condiciones (ya pendiente en `estado-legal.md`).
4. **El nombre.** Buscar «Herri Pilota» en la OEPM y en la EUIPO (y que esté libre en las dos tiendas) antes de lanzar.
5. **Vendedor.** Con una cuenta personal, Apple y Google enseñan el nombre real del dueño como vendedor (y Google, la
   dirección si alguna vez se cobra). Para que salga un nombre comercial hace falta una cuenta de empresa (con D-U-N-S).
6. **Correo de soporte** en la política de privacidad y en las fichas (`CORREO_DE_SOPORTE`, `RESPONSABLE`).

Riesgo bajo, para saberlo: los nombres de los campeonatos (mano a mano, parejas, Cuatro y Medio) y de las fiestas son los de
la modalidad o el evento; el directorio de frontones de frontons.net se usa solo para datos (amarillo en el registro).

## La web

La web sigue con las leyendas de verdad, su portada y su icono: es la misma cuestión de derechos de imagen, con menos
exposición. Si se quiere, la web puede pasar a las inventadas cambiando una línea (`src/data/leyendas.js`).

## Para cada versión nueva

Antes de subir una versión: nada nuevo con nombres, caras, voces o marcas de verdad; todo recurso de terceros apuntado en
`legal/registro-licencias.csv` (las fotos salen solas en los créditos); y si entra música o sonidos nuevos de Envato,
licenciados para «Herri Pilota».
