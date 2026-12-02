# La versión con el otro brazo: la animación en espejo (cada hueso hace lo que hacía su pareja del otro lado, reflejado)
import sys, os, json, numpy as np
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
info = json.load(open(f'{src}/info.json')); hu = info['hu']
def mat(a): return np.array(a, dtype=np.float64).reshape(4, 4).T
def lista(M): return M.T.reshape(-1).tolist()
pareja = {h: (h.replace('Left', '@').replace('Right', 'Left').replace('@', 'Right')) for h in hu}
S = np.diag([-1.0, 1, 1, 1]); M0 = {h: mat(m) for h, m in zip(hu, info['m0'])}
nuevo = []
for fr in info['m']:
    W = {h: mat(m) for h, m in zip(hu, fr)}
    nuevo.append([lista(S @ W[pareja[h]] @ np.linalg.inv(M0[pareja[h]]) @ S @ M0[h]) for h in hu])
info['m'] = nuevo; info['clip'] = info.get('clip', '') + ' (espejo)'
json.dump(info, open(f'{dst}/info.json', 'w'))
for f in ('reposo.bin', 'index.bin', 'si.bin', 'sw.bin', 'reposo-piel.bin'):
    if os.path.exists(f'{src}/{f}') and not os.path.exists(f'{dst}/{f}'): os.symlink(os.path.abspath(f'{src}/{f}'), f'{dst}/{f}')
print('espejo', dst, len(nuevo), 'fotogramas')
