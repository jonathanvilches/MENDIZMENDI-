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
| Icono | Recorte de esa portada | Los cinco pelotaris inventados de la portada, en cuadrado (`tools/pilota-icono-monta.py`), también en la web |
| «¿Sabías que…?» | Tres datos con el nombre de un pelotari de verdad | Fuera (los demás datos, de historia, se quedan) |
| Créditos | No había créditos en Herri Pilota: faltaban los de las fotos CC BY y CC BY-SA y las tarjetas pintadas a partir de ellas («falta el crédito» en el registro), el del IGN (CC BY 4.0) y los avisos MIT | «Privacidad y créditos» en los Ajustes (`src/web/pilotaLegal.js`), también en la web. Las fotos salen del registro: lo que se apunte allí sale solo |
| Privacidad | — | Sin cuentas, anuncios, compras, rastreadores ni conexión. Política en tres idiomas (`tiendas/privacidad/index.html`); en la app, «Datos no recopilados» |
| Cámara («Pelota en casa») | — | Permiso con su explicación (iOS y Android); la imagen se procesa en el aparato y no se graba ni se envía |
| Normas de Apple 2.3.10 y 4.2 | La web ofrece instalar, descargar y el móvil como mando (que abre la web) | Nada de eso en la app; el juego va entero dentro (no es una web envuelta) |
| Letras | — | SIL OFL 1.1 y Apache 2.0: se pueden incluir en una app |
| Escudos | — | Dibujados para el juego a partir de la descripción oficial (blasón) |
| Frontones con nombre | — | Nombres de lugar y modelos propios; las fotos, con crédito. Entorno con datos del IGN (CC BY 4.0), acreditado |
| Pelotaris, botilleros, jueces, público, estrellas | — | Inventados (`src/data/estrellas.js` ya lo decía) |
| Camisetas | Copiaban el diseño de juego de Baiko de 2025 (camuflaje de puntos y raya dorada) | Diseño propio desde el 21 dic 2026: franja horizontal en el pecho, más oscura y con filo blanco, en el 3D (`src/actors/camisetaReal.js`), el público, las figuras de las cartas, las portadas y la portada de entrada. Sin logotipos, patrocinadores ni dorsales |
| Clasificación | — | Sin violencia, apuestas ni compras: 4+ (Apple) y PEGI 3 (Google) con los criterios de antes; ver el punto 5 del repaso del 28 de diciembre. Los sobres de leyendas se abren con monedas que se ganan jugando: no son cajas de botín de pago |

## Lo que tiene que hacer o decidir el dueño (ámbar)

1. **Licencias de Envato Elements para «Herri Pilota».** La música («Sport» de rvstudio), el público, los aplausos, el
   abucheo, los sonidos de los botones y los pasos están licenciados para el proyecto «Herrizherri». Herri Pilota en las
   tiendas es otro producto: hay que registrar cada elemento para el proyecto «Herri Pilota» (Envato Elements › Descargas ›
   «Licencia para un proyecto nuevo», con la suscripción activa) y guardar los certificados. Varios ya estaban sin
   certificado (`src/assets/sonidos/LICENCIAS.md`, «pendiente»). Sin esto no se debe enviar.
2. ~~**El diseño de la camiseta.**~~ Resuelto el 21 dic 2026: el autor eligió un diseño propio («Sí, cambia el camuflaje por un
   diseño propio», «Quiero una franja en el pecho horizontal»). Ya no queda nada del diseño de Baiko en el juego ni en las imágenes.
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

Desde el 21 de diciembre la web lleva las mismas leyendas, portada e icono inventados que la app (`tools/tienda-fija.mjs` lo vigila).

## Repaso del 28 de diciembre de 2026 (el autor: «Y que a nivel legal esté todo en orden»)

Lo que ha entrado desde el 21 no trae personas, caras ni marcas de verdad. Sigue abierto, por orden de importancia:

1. **El repositorio de GitHub es público (ámbar, para la web y para las tiendas).** Cualquiera puede bajarse el código, las ilustraciones y los modelos, y
   también la música y los sonidos de Envato como archivos sueltos, cuando su licencia es para usarlos dentro del juego. GitHub Pages con repositorio privado pide un plan de pago; la otra
   salida es dejar el trabajo en un repositorio privado y publicar la web compilada en otro sitio. Lo decide el dueño.
   Probado el 28 de diciembre: al ponerlo en privado, GitHub quitó la página y el juego estuvo caído hasta volver a hacerlo público. Al reactivarla, en Settings › Pages, la carpeta es
   **/docs**; con «/ (root)» el montaje falla. Aplazado por el dueño («Lo haré más adelante»).
2. **Envato (ámbar, también para la web ya publicada).** Sin certificado: la música del partido («Sport»), el abucheo y los efectos del 10 de noviembre (`src/assets/sonidos/LICENCIAS.md`). Y los que sí lo tienen son
   para el proyecto «Herrizherri».
3. **Privacidad de la web (ámbar).** La web publicada no enlaza ninguna política y la de `tiendas/privacidad` dice que el juego «no se conecta a servidores propios ni de terceros»: es verdad en la app, pero no en la web cuando
   se usa el móvil como mando (PeerJS, los de reserva y los STUN de Google y Cloudflare ven la dirección IP). Hace falta una versión para la web que lo diga, con el responsable y el correo del dueño.
4. **Condiciones de Meshy, Higgsfield y ElevenLabs (ámbar).** Igual que el 21: falta confirmar el plan con uso comercial y guardar copia fechada. No existe `legal/terminos/`.
5. **Clasificación por edad: puede que no sea PEGI 3.** Desde junio de 2026 PEGI mira también cómo engancha el juego: las misiones diarias apuntan a PEGI 7, y los objetos al azar de pago, a PEGI 16
   (pegi.info; leído en resúmenes, hay que confirmarlo en el texto oficial al rellenar el cuestionario). Aquí hay «Misiones de hoy», «Sorteo del día» y sobres. Regla: **las txanponak no se venden nunca por dinero**; si se
   vendieran, los sobres pasarían a ser objetos al azar de pago.
6. **El nombre.** Buscar en la OEPM y la EUIPO el del juego y también «Manomanista», que sale como nombre de campeonato en los textos y en las voces: no se ha podido comprobar desde aquí si es marca de alguien.
7. **Vendedor, correo de soporte y responsable:** como el 21.

**Si algún día se juega en línea** (pedido el 28 de diciembre, aparcado): solo entre amigos con código, sin chat ni desconocidos, con un apodo y sin cuentas; servidor en la Unión Europea; lo que se guarde del campeonato, con
fecha de borrado; y antes de publicarlo, cambiar la política de privacidad y las fichas de las dos tiendas («Datos no recopilados» puede dejar de ser verdad).

## Para cada versión nueva

Antes de subir una versión: nada nuevo con nombres, caras, voces o marcas de verdad; todo recurso de terceros apuntado en
`legal/registro-licencias.csv` (las fotos salen solas en los créditos); y si entra música o sonidos nuevos de Envato,
licenciados para «Herri Pilota».
