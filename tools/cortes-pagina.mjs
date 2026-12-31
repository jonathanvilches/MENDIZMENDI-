// NADA CORTA EL FONDO (30 dic 2026). El autor: «si hay líneas, colores, todas las transiciones tienen que ser muy suaves, muy fluidas, muy orgánicas. Nada de cortes bruscos». La sala del uno contra
// uno tenía el azul y el rojo partidos por una raya blanca; y El Circuito y Entrenamiento, una banda oscura en diagonal: el destello que cruza las pantallas viejas (gx-sweep), parado encima.
// Se pasa a la página (p.evaluate(CORTES)) y dice cada fondo grande de la pantalla de encima que cambia de color de golpe:
//  · un degradado con dos colores distintos en el mismo sitio (o a menos de 4 px, o del 1 %);
//  · una banda torcida que no llega a los dos lados y que no acaba en transparente.
// Uso: import { CORTES } from './cortes-pagina.mjs'. Lo usa tools/prueba-idavuelta.mjs, en cada entrada del menú.
export const CORTES = () => {
  const raiz = [...document.querySelectorAll('.lg-root:not(.out)')].filter(e => e.getClientRects().length).at(-1); if (!raiz) return [];
  const partes = (s) => { const out = []; let d = 0, c = ''; for (const x of s) { if (x === '(') d++; if (x === ')') d--; if (x === ',' && !d) { out.push(c.trim()); c = ''; } else c += x; } if (c.trim()) out.push(c.trim()); return out; };
  const color = (t) => { const m = /rgba?\(([^)]+)\)/.exec(t); if (!m) return null; const v = m[1].split(/[\s,/]+/).filter(Boolean).map(Number), a = v[3] ?? 1; return [v[0] * a, v[1] * a, v[2] * a, 255 * a]; };
  // (dónde cae un color: en tanto por uno del largo —L, en píxeles—; sin número, null)
  const sitio = (t, L) => { const r = t.replace(/rgba?\([^)]+\)/, ''), pc = /(-?[\d.]+)%/.exec(r), px = [...r.matchAll(/([+-]?)\s*(-?[\d.]+)px/g)].reduce((s, m) => s + (m[1] === '-' ? -1 : 1) * Number(m[2]), 0); return pc || /px/.test(r) ? (pc ? Number(pc[1]) / 100 : 0) + px / L : null; };
  const lejos = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i]))), malos = [];
  for (const e of raiz.querySelectorAll('*').length < 4000 ? [raiz, ...raiz.querySelectorAll('*')] : [raiz]) for (const ps of [null, '::before', '::after']) {
    const cs = getComputedStyle(e, ps); if ((ps && cs.content === 'none') || cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.08) continue; const im = cs.backgroundImage; if (im === 'none') continue;
    const q = ps ? null : e.getBoundingClientRect(), w = ps ? parseFloat(cs.width) || 0 : q.width, h = ps ? parseFloat(cs.height) || 0 : q.height; if (w < innerWidth * 0.2 || h < innerHeight * 0.6) continue;
    const quien = `${(e.className?.baseVal ?? e.className ?? '').toString().trim().split(/\s+/).slice(0, 2).join('.') || e.tagName}${ps || ''}`;
    const TM = partes(cs.backgroundSize);   // (un dibujo pequeño que se repite o una raya fina no son el fondo; y un punto de unos píxeles, una chispa, tampoco)
    for (const [k, capa] of partes(im).entries()) { const mide = (TM[k % TM.length] || 'auto').split(' '), px = (v, t) => !v || /auto|cover|contain/.test(v) ? t : /%/.test(v) ? parseFloat(v) / 100 * t : parseFloat(v); const tw = px(mide[0], w), th = px(mide[1] || 'auto', h); if (tw < innerWidth * 0.2 || th < innerHeight * 0.5) continue; const m = /^(repeating-)?(linear|radial|conic)-gradient\((.*)\)$/s.exec(capa); if (!m || m[1]) continue; const P = partes(m[3]), L = m[2] === 'linear' ? Math.max(tw, th) : Math.min(tw, th);
      const T = P.map(t => ({ c: color(t), s: sitio(t, L) })).filter(t => t.c); for (let i = 1; i < T.length; i++) if (T[i].s != null && T[i - 1].s != null && T[i].s - T[i - 1].s < Math.max(0.01, 4 / L) && lejos(T[i].c, T[i - 1].c) > 20 && (m[2] === 'linear' || T[i].s * L > 12)) { malos.push(`${quien}: dos colores pegados al ${Math.round(T[i].s * 100)} %`); break; }
      const t = /matrix\(([^)]+)\)/.exec(cs.transform)?.[1].split(',').map(Number), recto = m[2] === 'linear' && !/^(-?[\d.]+deg|to )/.test(P[0]) || /^(0|180)deg/.test(P[0]); if (t && Math.abs(t[2]) > 0.05 && w < innerWidth && recto && T.some(x => x.c[3] > 25)) malos.push(`${quien}: una banda torcida con el canto a la vista`); } }
  return [...new Set(malos)];
};
