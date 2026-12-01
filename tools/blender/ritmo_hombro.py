# EL RITMO DEL HOMBRO: cómo se mueven la clavícula y el omóplato cuando se mueve el brazo (1 dic 2026). Lo usan las pruebas
# de Blender y, con los mismos números, el juego (giros.js). Los movimientos del juego solo traen la orientación del húmero
# respecto al tronco; el resto del complejo del hombro se calcula de ella, como en una persona:
#
#  ARTICULACIONES (tools/blender/hombro-huesos.py)
#   - esternoclavicular (SC): la clavícula gira sobre el esternón: se eleva y se adelanta o retrasa;
#   - acromioclavicular (AC): el omóplato gira sobre la punta de la clavícula: rotación hacia arriba y basculación posterior;
#   - escapulotorácica: no es una articulación de verdad: el omóplato resbala sobre las costillas, y aquí sale de las dos
#     anteriores (la clavícula lo lleva y él gira en su punta);
#   - glenohumeral (GH): el húmero gira en la glena; es lo que queda de la orientación que trae el movimiento.
#
#  RITMO ESCAPULOHUMERAL (Inman 1944; McClure 2001; Ludewig 2009). Con θ lo que el brazo sube desde colgando:
#   - hasta 10° el omóplato apenas se mueve; de 10 a 40° entra poco a poco; después, de cada 5° del brazo, 2 son del bloque
#     del hombro: 170° = 112° de la glenohumeral + 58° del omóplato;
#   - esos 58°: la mitad la pone la clavícula elevándose sobre el esternón y la otra mitad el omóplato girando en el acromion,
#     sobre la perpendicular a su plano (que va 35° por delante del de la espalda);
#   - el omóplato bascula hacia atrás al subir el brazo (hasta unos 17°: la punta de abajo se pega a las costillas) y la
#     clavícula se retrasa (hasta unos 19°);
#   AJUSTADO A LO MEDIDO (1 dic 2026): con el modelo de cuerpo 3D de Meta (Higgsfield, «3D Body») sobre siete fotogramas
#   de la abducción del vídeo del autor, a la talla de nuestro pelotari, la cabeza del húmero sube 4,8 cm a 83°, 5,4 a 122°
#   y 7,2 a 155°, y se va hacia dentro 0,7, 1,4 y 3,1 cm. Con estos números sube 3,7, 6,1 y 8,1 y se va 0,9, 1,9 y 3,0;
#   - con el brazo por delante, la clavícula se adelanta (protracción, hasta 16°, y 10° más si cruza el pecho); con el brazo
#     atrás, se retrasa (hasta 12°).
import math, os
from mathutils import Vector, Quaternion
RAMPA_DESDE = float(os.environ.get('RAMPA_DESDE', '10'))
def rampa(theta):
    """grados del brazo desde colgando -> grados 'útiles' para el ritmo: 0 hasta RAMPA_DESDE (10°), entrada suave durante
    30° y luego lineal (ajustado a lo medido: el hombro ya ha subido 2,6 cm con el brazo a 42°)"""
    t0 = RAMPA_DESDE
    if theta <= t0: return 0.0
    if theta < t0 + 30: return (theta - t0) ** 2 / 60
    return theta - t0 - 15
K_ARRIBA_AC, K_ELEV_SC, K_BASC, K_RETR = (float(os.environ.get(k, d)) for k, d in (('K_ARRIBA_AC', '0.20'), ('K_ELEV_SC', '0.20'), ('K_BASC', '0.12'), ('K_RETR', '0.13')))
def componentes(d1, lado_x, abajo, delante):
    d1 = d1.normalized(); fuera = Vector((lado_x, 0, 0)) if abajo.z else None
    th = math.degrees(d1.angle(abajo)); g = rampa(th); s = math.sin(math.radians(th))
    f = d1.dot(delante)
    return th, dict(arriba_ac=K_ARRIBA_AC * g, elev_sc=K_ELEV_SC * g, basc=K_BASC * g,
                    horiz_sc=((16 * f + 10 * max(0.0, -d1.dot(Vector((lado_x, 0, 0))))) * s if f >= 0 else 12 * f * s) - K_RETR * g)
def ritmo(d1, SC, AC, lado_x, abajo=Vector((0, 0, -1)), delante=Vector((0, -1, 0))):
    """d1: dirección del húmero (mundo); SC, AC: las articulaciones en reposo (mundo). Devuelve (giro de la clavícula sobre
    SC, giro del omóplato sobre AC), los dos en el mundo, y las componentes en grados."""
    arriba = -abajo; fuera = Vector((lado_x, 0, 0)); th, c = componentes(d1, lado_x, abajo, delante)
    cl = AC - SC; clh = (cl - arriba * cl.dot(arriba)).normalized()
    ee = clh.cross(arriba).normalized()
    if (Quaternion(ee, 0.1) @ cl).dot(arriba) < cl.dot(arriba): ee = -ee          # (eleva la punta de la clavícula)
    ev = arriba.copy()
    if (Quaternion(ev, 0.1) @ cl).dot(delante) < cl.dot(delante): ev = -ev        # (la adelanta)
    q_cl = Quaternion(ev, math.radians(c['horiz_sc'])) @ Quaternion(ee, math.radians(c['elev_sc']))
    lp = (fuera * math.cos(math.radians(35)) + delante * math.sin(math.radians(35))).normalized()   # (a lo largo del omóplato)
    n = lp.cross(arriba).normalized()
    if (Quaternion(n, 0.1) @ abajo).dot(fuera) < 0: n = -n                        # (rotación hacia arriba: la punta de abajo, hacia fuera)
    t = lp.copy()
    if (Quaternion(t, 0.1) @ arriba).dot(delante) > 0: t = -t                     # (basculación posterior: lo de arriba, hacia atrás)
    q_sc = Quaternion(t, math.radians(c['basc'])) @ Quaternion(n, math.radians(c['arriba_ac']))
    return q_cl, q_sc, th, c
