# Los gritos de la grada y los coros

Hechos para el juego el 29 de diciembre de 2026 con ElevenLabs (texto a voz, modelo eleven_v4), en la cuenta de pago del autor y a petición suya. Seis voces de la
herramienta, tres de hombre (h1, h2, h3) y tres de mujer (m1, m2, m3). No son la voz de nadie en particular.

- `gritos/<quién>.<palabra>.<voz>.mp3`: 45 nombres —los 22 de la plantilla, las estrellas por su nombre y las leyendas por su apellido— con «aupa», «vamos» y «venga», y con `_` los
  que no llevan nombre («¡Eutsi!», «¡Qué pelotazo!»…).
- `coros/<quién>.mp3`: la grada corea el nombre cuatro veces. Montado con las mismas voces de sus gritos, sin grabar nada más: `tools/sonidos/coro-nombres.mjs`.

Un pelotari nuevo en el juego necesita aquí sus gritos y su coro: lo vigila `tools/prueba-gritos.mjs` (G1).
