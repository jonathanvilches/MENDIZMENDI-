# LOS MOVIMIENTOS DE MESHY DE UN PERSONAJE (12 dic 2026), para jueces, botilleros y vecinos diseñados enteros en Meshy.
# Pide a Meshy, para el esqueleto que le puso tools/meshy-lamina-3d.py (3d/<nombre>-rigtask.json), varias animaciones de su
# biblioteca de una vez (action_ids: hasta 10; investigacion/gente-fronton/meshy-biblioteca-animaciones.json da los números) y
# baja un solo GLB con el personaje y un clip por animación, en el orden pedido y con el nombre de la biblioteca:
# 3d/<nombre>-anims.glb. Cuesta 3 créditos cada animación. Si ya está pedido (3d/<nombre>-animtask.json), no se vuelve a pagar:
# solo se espera y se baja.
# La clave de Meshy la pone el proxy de la sesión (Authorization: Bearer dummy); nunca se escribe ni se muestra.
# Uso: DIR=<carpeta de trabajo> python3 tools/meshy-animaciones.py juez:243,290,56 jueza:243,290,56 ...
import json, subprocess, time, os, sys
D = os.environ.get('DIR', os.getcwd()); os.chdir(D)
def api(method, path, body=None):
    cmd = ['curl', '-sS', '-m', '120', '-X', method, 'https://api.meshy.ai/openapi/v1/' + path, '-H', 'Authorization: Bearer dummy']
    if body is not None:
        cuerpo = f'/tmp/_meshy-anim-{os.getpid()}.json'; open(cuerpo, 'w').write(json.dumps(body)); cmd += ['-H', 'Content-Type: application/json', '--data-binary', '@' + cuerpo]
    out = subprocess.run(cmd, capture_output=True, text=True).stdout
    try: return json.loads(out)
    except Exception: return {'raw': out[:300]}
tareas = {}
for arg in sys.argv[1:]:
    n, ids = arg.split(':'); ids = [int(x) for x in ids.split(',') if x]
    tf = f'3d/{n}-animtask.json'
    if os.path.exists(tf): tareas[n] = json.load(open(tf))['result']; continue
    rf = f'3d/{n}-rigtask.json'
    if not os.path.exists(rf): print(n, 'sin esqueleto (falta', rf + ')', flush=True); continue
    r = api('POST', 'animations', {'rig_task_id': json.load(open(rf))['result'], 'action_ids': ids})
    print(time.strftime('%H:%M:%S'), n, 'pedido', ids, r, flush=True)
    if r.get('result'): json.dump({**r, 'action_ids': ids}, open(tf, 'w')); tareas[n] = r['result']
listo = set()
while len(listo) < len(tareas):
    for n, t in tareas.items():
        if n in listo: continue
        if os.path.exists(f'3d/{n}-anims.glb'): listo.add(n); continue
        d = api('GET', 'animations/' + t); st = d.get('status'); print(time.strftime('%H:%M:%S'), n, st, d.get('progress'), flush=True)
        if st == 'SUCCEEDED':
            res = d.get('result') or {}; url = res.get('animation_glb_url') or d.get('animation_glb_url')
            json.dump(d, open(f'3d/{n}-anim-estado.json', 'w'))
            subprocess.run(['curl', '-sS', '-o', f'3d/{n}-anims.glb', url]); listo.add(n)
        elif st in ('FAILED', 'CANCELED'): print(n, 'FALLO', d.get('task_error'), flush=True); listo.add(n)
    time.sleep(15)
print('TODO LISTO', flush=True)
