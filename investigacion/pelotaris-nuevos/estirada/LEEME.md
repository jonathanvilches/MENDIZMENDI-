# La estirada del pelotari nuevo (1 dic 2026)

El autor: «si voy corriendo hacia un gancho que me han echado a la derecha, si voy corriendo hacia la contracancha, me
lanzo hacia la derecha con el brazo estirado para darle con la derecha… la mano derecha por delante para golpear la
pelota»; hacia la pared izquierda, «se tiraría hacia la izquierda»; y «vigila el apoyo para subirse otra vez, para
empujarse y levantarse». Aprobada con «Me gusta» y ya dentro de `src/assets/meshy/pelotari_nuevo*.glb` (clips
`EstiradaR` y `EstiradaL`).

Corre a 8 m/s, se impulsa, vuela con la mano derecha por delante, golpea a los 0,40 s, cae sobre pecho y cadera, se
desliza, clava las manos en el suelo y se levanta. Cómo la usa el juego: `ESTIRADA` en `src/actors/glbChar.js`.

## Cadena (con el Python de Blender o cualquiera con numpy y scipy)

```
python bvh-a-crudo.py meshy-caida.bvh crudo-slide_right crudo-t2m          # la caída de Meshy (texto a movimiento, 3 créditos)
python compone-estirada2.py crudo-RunFast crudo-estirada2 crudo-t2m          # sprint + vuelo + suelo propios; se levanta con la caída al revés
python brazo-estirado.py crudo-estirada2 crudo-estirada2_a Right 0.10        # el brazo derecho: estirado, golpe de abajo y acompañamiento
MODO=apoyo python brazo-estirado.py crudo-estirada2_a crudo-estirada5 Left   # el izquierdo, delante para caer y apoyarse
python apoyo-manos.py crudo-estirada5 crudo-estirada6                       # las manos clavadas en el suelo al levantarse
python espejo-crudo.py crudo-estirada6 crudo-estirada6L                      # hacia la pared izquierda
```

Y al GLB del juego, con `tools/pelotari-cuerpo-glb.mjs` (`CLIPS="EstiradaR=crudo-estirada6/info.json@58-321,EstiradaL=…"`:
desde el medio fotograma 58, que la carrera de antes ya la hace el juego).

Los crudos de entrada (`crudo-RunFast`, la carrera rápida de Meshy pasada al pelotari, y `crudo-slide_right`, que solo
pone el esqueleto) salen de la tubería del hombro: cada hueso, su giro en el mundo en cada medio fotograma (`info.json`).
Pesan decenas de MB y no están en el repositorio. `padres.json`: el padre de cada hueso; `bvh.py`: lector de BVH.
