// EL CORO: varias personas corean a la vez el nombre del pelotari, «¡I-ña-ki! ¡I-ña-ki! ¡I-ña-ki!», hecho con las voces ya grabadas de sus gritos.
//   node tools/sonidos/coro-nombres.mjs nombre… [SAL=carpeta]     (nombre: como el de sus archivos en src/assets/gritos: inaki, maialen…)
// De cada «¡Aupa, Iñaki!» se queda el nombre: lo que tarda cada voz en llegar a él, LLEGA, medido con las transcripciones de seis tandas (error típico, 20 ms). Cada voz se casa
// sílaba a sílaba con la de referencia, se dobla con otras dos algo más graves y más agudas y se repite cuatro veces a compás, cada una con su pequeño adelanto o retraso.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
const G = new URL('../../src/assets/gritos/', import.meta.url).pathname, SAL = (process.env.SAL || new URL('../../src/assets/coros', import.meta.url).pathname) + '/', SR = 32000;
const LLEGA = { h1: 0.437, h2: 0.396, h3: 0.493, m1: 0.44, m2: 0.413, m3: 0.48 };
const pcm = (args, af) => { const b = execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args, ...(af ? ['-af', af] : []), '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); };
let sem = 7; const az = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }, gau = () => (az() + az() + az() - 1.5) / 0.75;
// (dónde está el nombre: archivo, desde qué segundo y cuánto dura)
const sitio = (clave) => { const f = `${G}${clave}.mp3`, D = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }), a = 0.025 + LLEGA[clave.split('.')[2]]; return { f, a, d: D - 0.2 - a }; };
const limpio = (x) => { const n = Math.round(SR * 0.02), m = Math.round(SR * 0.05); let p = 0; for (const s of x) p = Math.max(p, Math.abs(s)); for (let i = 0; i < x.length; i++) x[i] *= Math.min(1, i / n, (x.length - i) / m) / (p || 1); return x; };
// (A COMPÁS, SÍLABA CON SÍLABA: cada voz dice el nombre a su manera —una alarga la primera, otra la última— y todas juntas se emborronaban. Se casa cada una con la voz de
// referencia, momento a momento —el camino más corto entre sus timbres—, y se estira o se encoge por trozos, sin cambiarle el tono)
const HOP = Math.round(SR * 0.008), VEN = 1024, BAN = 22;
const TAB = Array.from({ length: BAN }, (_, k) => { const w = 2 * Math.PI * 180 * Math.pow(6000 / 180, k / (BAN - 1)) / SR, h = (i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / VEN); return [Float32Array.from({ length: VEN }, (_, i) => Math.cos(w * i) * h(i)), Float32Array.from({ length: VEN }, (_, i) => Math.sin(w * i) * h(i))]; });
const timbre = (x) => { const T = []; for (let c = 0; c < x.length; c += HOP) { const v = new Float32Array(BAN); for (let k = 0; k < BAN; k++) { let a = 0, b = 0; for (let i = 0; i < VEN; i++) { const s = x[c - VEN / 2 + i] || 0; a += s * TAB[k][0][i]; b += s * TAB[k][1][i]; } v[k] = Math.log(1e-3 + a * a + b * b); } T.push(v); }
  for (let k = 0; k < BAN; k++) { let m = 0; for (const v of T) m += v[k]; m /= T.length; let d = 0; for (const v of T) d += (v[k] - m) ** 2; d = Math.sqrt(d / T.length) || 1; for (const v of T) v[k] = (v[k] - m) / d; } return T; };
function casa(A, B) { const n = A.length, m = B.length, D = Array.from({ length: n }, () => new Float32Array(m).fill(1e9)), P = Array.from({ length: n }, () => new Uint8Array(m));
  const dist = (a, b) => { let s = 0; for (let k = 0; k < BAN; k++) s += (a[k] - b[k]) ** 2; return Math.sqrt(s); };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (Math.abs(i / n - j / m) > 0.24) continue; const c = dist(A[i], B[j]); if (!i && !j) { D[0][0] = c; continue; } const o = [i && j ? D[i - 1][j - 1] : 1e9, i ? D[i - 1][j] + 0.8 : 1e9, j ? D[i][j - 1] + 0.8 : 1e9], k = o.indexOf(Math.min(...o)); D[i][j] = c + o[k]; P[i][j] = k; }
  const M = new Float32Array(n), q = new Float32Array(n); let i = n - 1, j = m - 1; while (i >= 0 && j >= 0) { M[i] += j; q[i]++; if (!i && !j) break; const k = P[i][j]; if (k === 0) { i--; j--; } else if (k === 1) i--; else j--; } for (let a = 0; a < n; a++) M[a] /= q[a] || 1;
  const S = M.map((_, a) => { let s = 0, w = 0; for (let b = -5; b <= 5; b++) { const c = Math.min(n - 1, Math.max(0, a + b)); s += M[c]; w++; } return s / w; }); S[0] = 0; S[n - 1] = m - 1; return S; }
// (estira: la salida sigue la medida de la referencia; cada trocito se busca donde mejor empalma con el anterior)
function estira(x, mapa, largo) { const W = Math.round(SR * 0.032), H2 = W >> 1, B = Math.round(SR * 0.007), y = new Float32Array(largo + W); let ant = null;
  for (let o = 0; o < largo; o += H2) { const u = o / largo * (mapa.length - 1), a = Math.floor(u), f = u - a; let c = Math.round((mapa[a] * (1 - f) + (mapa[a + 1] ?? mapa[a]) * f) * HOP);
    if (ant != null) { let mej = -1e9, cc = c; for (let d = -B; d <= B; d += 4) { let s = 0; for (let i = 0; i < H2; i += 4) s += (x[c + d + i] || 0) * (x[ant + H2 + i] || 0); if (s > mej) { mej = s; cc = c + d; } } c = cc; }
    for (let i = 0; i < W; i++) y[o + i] += (x[c + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / W)); ant = c; }
  return y.subarray(0, largo); }
const nombres = process.argv.slice(2); if (!nombres.length) { console.log('¿Qué nombres?'); process.exit(1); }
fs.mkdirSync(SAL, { recursive: true });
// (la sala: una cola corta de ecos, para que suenen lejos y juntos)
const ECO = new Float32Array(Math.round(SR * 0.42)); for (let i = Math.round(SR * 0.012); i < ECO.length; i++) ECO[i] = gau() * Math.exp(-i / SR / 0.08) * 0.0095;
for (const q of nombres) {
  const claves = fs.readdirSync(G).filter(f => f.startsWith(q + '.') && f.endsWith('.mp3')).map(f => f.replace('.mp3', '')), L = claves.map(sitio), ds = L.map(l => l.d).sort((a, b) => a - b), dur = Math.max(0.56, ds[ds.length >> 1]);
  const X = L.map(l => limpio(pcm(['-ss', l.a.toFixed(3), '-t', l.d.toFixed(3), '-i', l.f]))), ref = L.reduce((m, l, i) => (Math.abs(l.d - dur) < Math.abs(L[m].d - dur) ? i : m), 0), TR = timbre(X[ref]), largo = Math.round(dur * SR);
  const voces = []; X.forEach((x, k) => { const y = estira(x, casa(TR, timbre(x)), largo), tmp = `${SAL}_${q}-${k}.f32`; fs.writeFileSync(tmp, Buffer.from(y.slice().buffer));
    for (const tono of [1, 0.94 - az() * 0.02, 1.06 + az() * 0.02]) voces.push({ m: claves[k].includes('.m'), x: limpio(tono === 1 ? y.slice() : pcm(['-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', tmp], `rubberband=pitch=${tono.toFixed(4)}`)), g: tono === 1 ? 1 : 0.6, des: gau() * 0.014 }); fs.rmSync(tmp); });
  // (hombres y mujeres, igual de fuertes entre todos)
  const nm = voces.filter(v => v.m).length, nh = voces.length - nm; for (const v of voces) v.g *= v.m ? Math.sqrt(voces.length / 2 / nm) : Math.sqrt(voces.length / 2 / nh);
  const paso = dur + 0.2, N = Math.round(SR * (0.08 + paso * 4 + 0.5)), y = new Float32Array(N);
  for (let r = 0; r < 4; r++) for (const v of voces) { const g = v.g * [0.72, 0.9, 1, 1][r] * (0.85 + az() * 0.3), i0 = Math.max(0, Math.round(SR * (0.06 + r * paso + v.des + gau() * 0.012))); for (let i = 0; i < v.x.length && i0 + i < N; i++) y[i0 + i] += v.x[i] * g; }
  const z = new Float32Array(N); for (let i = 0; i < N; i++) { const s = y[i]; if (Math.abs(s) < 1e-4) continue; for (let k = 0, M = Math.min(ECO.length, N - i); k < M; k++) z[i + k] += s * ECO[k]; }
  let p = 0, e = 0; for (let i = 0; i < N; i++) { y[i] = y[i] * 0.7 + z[i]; e += y[i] * y[i]; } const k = 0.16 / Math.sqrt(e / N); for (let i = 0; i < N; i++) { y[i] = Math.tanh(y[i] * k); p = Math.max(p, Math.abs(y[i])); }
  const tmp = `${SAL}_${q}.f32`; fs.writeFileSync(tmp, Buffer.from(y.buffer));
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', tmp, '-af', `lowpass=f=6500,volume=${(0.84 / p).toFixed(3)},afade=t=out:st=${(N / SR - 0.4).toFixed(2)}:d=0.4`, '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '64k', `${SAL}${q}.mp3`]); fs.rmSync(tmp);
  console.log(`${q}: ${voces.length} voces (${nh} h, ${nm} m) · nombre ${dur.toFixed(2)} s · ${(N / SR).toFixed(1)} s`);
}
