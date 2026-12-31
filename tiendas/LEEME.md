# Herri Pilota en la App Store y en Google Play

Esta carpeta es la app de Herri Pilota para iPhone, iPad y Android. Es el mismo juego de la web, empaquetado con
[Capacitor](https://capacitorjs.com) 9: la web va **dentro** de la app (funciona sin conexión) y Capacitor la abre en la
vista web del móvil. Está pensada para que la suba cualquier persona con un Mac, siguiendo esta guía paso a paso, y para ir
sacando versiones nuevas cada vez que el juego mejore.

## Qué hay aquí

| Archivo o carpeta | Qué es |
|---|---|
| `preparar-web.mjs` | Compila la versión de las tiendas (`TIENDA=1`) en `www/` y le quita lo que es solo de Herriz Herri |
| `probar-web.mjs` | Prueba `www/` con las pruebas del juego y avisa si falta algún archivo |
| `nueva-version.mjs` | Sube el número de versión (Android e iOS a la vez) y prepara el texto de «Novedades» |
| `mover-a-paquete.mjs` | Antes del AAB de Google Play: pasa los recursos pesados al paquete de recursos |
| `version.json` | La versión de la app (la que ve la gente) y el número de compilación |
| `capacitor.config.json` | Nombre, identificador (`com.herripilota.app`), colores y pantalla de arranque |
| `android/` | Proyecto de Android Studio (con el paquete de recursos `android/recursos`) |
| `ios/` | Proyecto de Xcode (Swift Package Manager, sin CocoaPods) |
| `assets/`, `recursos-graficos/` | Icono y pantalla de arranque (y el programa que los hace) |
| `fichas/` | Textos de las tiendas (castellano, euskera, inglés), respuestas de los cuestionarios, capturas y novedades de cada versión |
| `privacidad/index.html` | La política de privacidad, para publicarla en una dirección web |
| `www/` | La web compilada (no se sube al repositorio: se hace con `preparar-web.mjs`) |

## En qué se diferencia de la web

El juego es el mismo en la web y en la app (el autor, 21 dic 2026: «Tiene que ser todo igual en todas las versiones»): las
mismas leyendas inventadas, la misma portada, el mismo icono, los mismos datos y los mismos créditos. La versión de las
tiendas sale del mismo código, con `__TIENDA__` encendido (`vite.config.js`), y solo cambia lo técnico:

- **Sin service worker, sin avisos de versión nueva, sin «Instalar» y sin el móvil como mando**: la app se actualiza
  desde la tienda y no manda a la web (normas 2.3.10 y 4.2 de Apple).
- **Envoltura nativa** (`src/web/nativo.js`): al salir de la app el partido se pausa y el sonido se calla; el botón «atrás»
  de Android hace lo mismo que Esc; vibración en los golpes; pantalla siempre encendida; sin barra de estado.
- **Siempre en horizontal** y a pantalla completa (Android: `MainActivity.java` y `AndroidManifest.xml`; iOS: `Info.plist`).
- **Privacidad**: el texto de «Privacidad y créditos» dice que la app funciona sin conexión (en la web, que no lleva rastreadores).
- **La tele** (31 dic 2026, aún sin hacer): una página web no puede mandar un juego en directo a la tele por su cuenta; una app de iPhone sí (una segunda pantalla por AirPlay). Hoy, en las dos, Ajustes › Imagen › «Jugar en la tele» dice cómo duplicar la pantalla.

## Lo que tiene que hacer el dueño del juego (no lo puede hacer otra persona por él)

1. **Cuenta de Apple Developer** (99 USD al año, unos 99 € en España; developer.apple.com/programs). A nombre del dueño:
   su nombre sale como vendedor en la App Store. Hace falta un Apple ID con verificación en dos pasos.
2. **Cuenta de Google Play Console** (25 USD, un solo pago; play.google.com/console). Si es una cuenta personal nueva,
   Google pide una **prueba cerrada con al menos 12 personas durante 14 días seguidos** antes de dejar publicar. Con una
   cuenta de empresa (necesita número D-U-N-S) no se pide.
3. **Invitar a quien suba la app** como usuario de las dos cuentas (App Store Connect › Usuarios y acceso, rol «App
   Manager»; Play Console › Usuarios y permisos, «Administrador»). Así la app siempre es del dueño, no de quien la sube.
4. **Un correo de soporte** para las fichas y la política de privacidad (sustituir `CORREO_DE_SOPORTE` en
   `privacidad/index.html` y en `fichas/ficha-tiendas.md`).
5. **Las licencias de Envato Elements para este proyecto**: la música y los sonidos están licenciados para el proyecto
   «Herrizherri». Para una app aparte hay que registrar cada elemento para el proyecto «Herri Pilota» (en Envato Elements,
   Descargas › cada elemento › «Licencia para un proyecto nuevo») y guardar los certificados. Lista en
   `src/assets/sonidos/LICENCIAS.md` y en `legal/tiendas-herri-pilota.md`.
6. ~~Decidir lo de la camiseta~~: hecho el 21 dic 2026, la camiseta es de diseño propio (franja horizontal en el pecho).

## Lo que hace falta en el ordenador

- Un **Mac** con **Xcode 26** o más nuevo (para iOS) y **Android Studio** (para Android; vale también en Windows o Linux).
- **Node.js 24** o más nuevo (`node -v`). La herramienta de Capacitor 9 no funciona con versiones anteriores.
- Para Android, el JDK que trae Android Studio (21).

## La primera vez

Desde la raíz del repositorio:

```bash
npm install                 # lo del juego
cd tiendas
npm install                 # lo de la app (Capacitor)
node preparar-web.mjs       # compila la versión de las tiendas en www/ (unos minutos; unos 600 MB)
node probar-web.mjs         # pruebas del juego sobre www/ (tienen que acabar en «bien» y sin archivos que falten)
npx cap sync                # copia www/ a los proyectos de Android y de iOS
```

## Android

**Probar en un móvil**: `npm run android` (compila, sincroniza y abre Android Studio) y ▶ con el móvil conectado. Así todo
va dentro de la app, que pesa unos 600 MB: para probar está bien.

**Firma de subida** (una sola vez): en Android Studio, Build › Generate Signed App Bundle › Create new… Guarda el archivo
`.jks` y sus contraseñas **en un sitio seguro y fuera del repositorio** (si se pierden, hay que pedir a Google cambiar la
clave). Luego crea `android/keystore.properties` (no se sube al repositorio):

```
storeFile=../ruta/a/herri-pilota-subida.jks
storePassword=…
keyAlias=subida
keyPassword=…
```

En Play Console, deja que Google guarde la clave de firma de la app (Play App Signing, la opción recomendada).

**El AAB para Google Play**: `npm run android:aab`. Compila, sincroniza, pasa los modelos, imágenes y sonidos al **paquete
de recursos** (`android/recursos`, «install-time»: Google lo instala a la vez que la app) y hace
`android/app/build/outputs/bundle/release/app-release.aab`. El módulo principal de un AAB no puede pasar de 200 MB; los
paquetes «install-time», de 1 GB entre todos. Para comprobar el AAB en un móvil antes de subirlo:
`bundletool build-apks --bundle=app-release.aab --output=hp.apks --local-testing` y `bundletool install-apks --apks=hp.apks`.

**En Play Console**:
1. Crear la app: nombre «Herri Pilota», idioma predeterminado castellano, juego, gratis.
2. Ficha de Play Store: textos de `fichas/ficha-tiendas.md`, icono de 512 (`fichas/graficos/icono-google-play-512.png`),
   gráfico de 1024×500 y capturas de `fichas/graficos/`.
3. Contenido de la app: política de privacidad (la dirección donde se publique `privacidad/index.html`), anuncios: no,
   seguridad de los datos y clasificación: respuestas en `fichas/ficha-tiendas.md`. Público objetivo: 13 años o más (no
   marcar «para niños» si no se quiere entrar en el programa de Familias, que pide más requisitos).
4. Prueba cerrada (12 personas, 14 días) → Producción.

## iOS

1. `npm run ios` (compila, sincroniza y abre Xcode).
2. En Xcode, el proyecto **App** › Signing & Capabilities: elegir el equipo (Team) de la cuenta del dueño. El identificador
   es `com.herripilota.app` (cámbialo antes de la primera subida si se quiere otro: después ya no se puede).
3. Probar en un iPhone de verdad (▶). Mirar sobre todo un partido entero: la memoria del iPhone es lo más delicado del juego.
4. Product › Archive › Distribute App › App Store Connect. Llega a **TestFlight** en unos minutos para probarla.
5. En **App Store Connect**: crear la app (nombre, idioma principal castellano, identificador), textos y capturas de
   `fichas/`, privacidad de la app: «Datos no recopilados», clasificación por edad (respuestas en `fichas/ficha-tiendas.md`),
   precio gratis, y enviar a revisión con las notas para el revisor de `fichas/ficha-tiendas.md`.
6. Recomendado: en «Precios y disponibilidad», **no** ofrecerla en Mac (está hecha para pantallas táctiles).

Lo de cifrado ya está contestado en `Info.plist` (`ITSAppUsesNonExemptEncryption = NO`). El permiso de la cámara lleva su
explicación (solo «Pelota en casa»; se procesa en el móvil).

## Actualizar la app (cada vez que el juego mejore)

El juego de la app sale del mismo código que la web: lo que se arregla o se añade en el juego entra en la app en la
siguiente versión, sin tocar nada de esta carpeta. Cada publicación de la web ya se prueba también como app
(`CLAUDE.md`, regla 8) y deja una línea en `fichas/novedades/pendientes.md`: al sacar versión, esas líneas pasan solas
al borrador de novedades.

```bash
cd tiendas
node nueva-version.mjs 1.1.0     # versión nueva (o sin número: misma versión, otra compilación)
#   → escribe las novedades en fichas/novedades/1.1.0.md (trae lo apuntado en pendientes.md)
node preparar-web.mjs            # compila el juego de ahora
node probar-web.mjs              # tiene que salir todo «bien» y sin archivos que falten
npx cap sync
npm run android:aab              # Android: el AAB nuevo → Play Console › Producción (o prueba) › Crear versión
#   iOS: Xcode › Product › Archive → App Store Connect › versión nueva
```

Si una carpeta de `src/assets` que hoy es solo de Herriz Herri pasa a usarse en Herri Pilota, se quita de la lista
`FUERA` de `preparar-web.mjs` (la prueba avisa: «Archivos que el juego pidió y no están en la app»). Si se cambia el
icono: `npm run iconos`. Si se añade un recurso de terceros (foto, música, modelo), se apunta en
`legal/registro-licencias.csv`: las fotos de frontones salen solas en «Privacidad y créditos».

## Antes de cada subida

- [ ] `node probar-web.mjs`: todo «bien» y ningún archivo que falte.
- [ ] Un partido entero en un iPhone y en un Android de verdad, saliendo a la pantalla de inicio en mitad (debe quedar en
      pausa y callado) y volviendo.
- [ ] Nada nuevo con nombres, caras o marcas de verdad (pelotaris, patrocinadores, clubes): `legal/tiendas-herri-pilota.md`.
- [ ] Novedades escritas en `fichas/novedades/<versión>.md`. En la primera subida (la 1.0.0) no hay novedades: deja
      `fichas/novedades/pendientes.md` sin líneas, que todo lo de antes ya va dentro.
- [ ] Capturas al día si ha cambiado mucho cómo se ve el juego.
