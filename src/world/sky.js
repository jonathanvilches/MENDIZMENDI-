import * as THREE from 'three';
import { lerp, smoothstep } from '../util/math.js';
import { groundHeight } from './heightfield.js';
import { PILOTA } from '../util/clave.js';

// las sombras del sol se apagan poco a poco hacia el borde de su mapa (antes acababan de golpe en una raya: al andar o
// girar, esa raya pasaba por las casas y sus sombras aparecían y desaparecían)
{ const K = THREE.ShaderChunk, a = 'float getShadow( sampler2D shadowMap, vec2 shadowMapSize', r = 'return mix( 1.0, shadow, shadowIntensity );', i = K.shadowmap_pars_fragment.indexOf(a), j = K.shadowmap_pars_fragment.indexOf(r, i);
  if (i >= 0 && j > i) K.shadowmap_pars_fragment = K.shadowmap_pars_fragment.slice(0, j) + 'vec2 eg = min( shadowCoord.xy, 1.0 - shadowCoord.xy );\n\t\treturn mix( 1.0, shadow, shadowIntensity * smoothstep( 0.0, 0.14, min( eg.x, eg.y ) ) );' + K.shadowmap_pars_fragment.slice(j + r.length); }
// colores algo más vivos: el tono de cine (ACES) apaga los verdes, los rojos de las tejas y los colores de las fachadas;
// después de él se les devuelve un poco de saturación
{ const K = THREE.ShaderChunk, a = 'color = ACESOutputMat * color;';
  if (K.tonemapping_pars_fragment.includes(a)) K.tonemapping_pars_fragment = K.tonemapping_pars_fragment.replace(a, a + '\n\tcolor = max( mix( vec3( dot( color, vec3( 0.2126, 0.7152, 0.0722 ) ) ), color, 1.12 ), 0.0 );'); }
// el mundo del juego (pueblos, montes, frontones), en tonos pastel, más de verdad: el mismo tono de cine, con menos
// saturación (0,8 de la de los menús, que llevan el 1,12 de arriba) y las sombras un poco levantadas, como con el aire
// del valle. Lo usa solo el renderizador del juego (runtime.js, CustomToneMapping): el mapa, los menús y los retratos
// siguen con sus colores. (noviembre de 2026: los colores vivos se veían de juguete)
// (en Herri Pilota, además, el color como en una retransmisión buena: un poco más de contraste, las sombras tirando a frío y
// las luces a cálido. 29 dic 2026, el autor, con su lista de imagen: «Color grading». Lo justo: los colores medios, que son los
// de cada frontón, ajustados con su foto, no se mueven. Va en el tono, así que en el móvil sale igual y no cuesta otro dibujo)
const COLOR_PELOTA = `
	vec3 g = sqrt( color ); g = mix( g, g * g * ( 3.0 - 2.0 * g ), 0.14 ); float l = dot( g, vec3( 0.2126, 0.7152, 0.0722 ) );
	g += vec3( -0.002, 0.0, 0.003 ) * ( 1.0 - smoothstep( 0.05, 0.42, l ) ) + vec3( 0.006, 0.002, -0.007 ) * smoothstep( 0.62, 0.95, l );
	color = saturate( g ); color *= color;`;
{ const K = THREE.ShaderChunk, a = 'vec3 CustomToneMapping( vec3 color ) { return color; }';
  if (K.tonemapping_pars_fragment.includes(a)) K.tonemapping_pars_fragment = K.tonemapping_pars_fragment.replace(a, `vec3 CustomToneMapping( vec3 color ) {
	color = ACESFilmicToneMapping( color );
	color = mix( vec3( dot( color, vec3( 0.2126, 0.7152, 0.0722 ) ) ), color, 0.8 );
	color = saturate( color * 0.975 + vec3( 0.0075, 0.007, 0.008 ) );${PILOTA ? COLOR_PELOTA : ''}
	return color;
}`); }

// texturas pintadas a mano en un lienzo: la luna con sus mares y su fase de hoy, su halo y niebla suave
// la fase de la luna del día de hoy (0 = nueva, 0,5 = llena), contada desde una luna nueva conocida (6-1-2000)
export function moonPhase(date = new Date()) { const syn = 29.530588853, d = (date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5; return ((d / syn) % 1 + 1) % 1; }
// la luna pintada: disco con oscurecimiento del borde, los mares en su sitio (Lluvias, Serenidad, Tranquilidad, Crisis,
// Fecundidad, Nubes y el gran Océano de las Tormentas), cráteres con su luz y los rayos de Tycho; la parte en sombra
// según la fase, con la luz cenicienta (la Tierra la ilumina un poco)
export function moonTex(phase = moonPhase()) {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), R = N * 0.44, C = N / 2;
  let s = 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  g.save(); g.beginPath(); g.arc(C, C, R, 0, Math.PI * 2); g.clip();
  const base = g.createRadialGradient(C - R * 0.2, C - R * 0.22, R * 0.05, C, C, R);
  base.addColorStop(0, '#fbf8ee'); base.addColorStop(0.7, '#ece6d4'); base.addColorStop(1, '#bdb6a2');
  g.fillStyle = base; g.fillRect(0, 0, N, N);
  // mares: manchas grises de borde suave, en su sitio aproximado (vista desde el hemisferio norte)
  const MARIA = [[-0.38, -0.32, 0.27], [0.12, -0.38, 0.17], [0.28, -0.1, 0.19], [0.62, -0.22, 0.11], [0.5, 0.18, 0.15], [-0.15, 0.32, 0.15], [-0.62, -0.02, 0.3], [-0.5, 0.42, 0.12], [0.02, -0.02, 0.1], [-0.08, -0.6, 0.12]];
  for (const [x, y, r] of MARIA) for (let k = 0; k < 46; k++) {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r * 0.85, rr = r * (0.22 + rnd() * 0.35), px = C + (x + Math.cos(a) * d) * R, py = C + (y + Math.sin(a) * d) * R;
    const gr = g.createRadialGradient(px, py, 0, px, py, rr * R); gr.addColorStop(0, 'rgba(124,122,116,0.13)'); gr.addColorStop(1, 'rgba(118,116,112,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, rr * R, 0, 7); g.fill();
  }
  // cráteres: pequeños y muchos, con el borde iluminado arriba a la izquierda y la sombra abajo
  for (let i = 0; i < 200; i++) {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()) * R * 0.97, x = C + Math.cos(a) * d, y = C + Math.sin(a) * d, r = 1 + rnd() * rnd() * rnd() * 16;
    const fore = 1 - (d / R) ** 2;   // cerca del borde se ven de lado (aplastados)
    g.save(); g.translate(x, y); g.rotate(a); g.scale(Math.max(0.35, Math.sqrt(fore)), 1);
    g.fillStyle = 'rgba(105,100,92,0.2)'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,248,0.38)'; g.lineWidth = Math.max(0.6, r * 0.2); g.beginPath(); g.arc(0, 0, r, 3.6, 5.4); g.stroke();
    g.restore();
  }
  // Tycho y sus rayos (abajo), Copérnico (izquierda)
  const ray = (cx, cy, n, L) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.283, l = L * (0.4 + rnd() * 0.6); g.strokeStyle = 'rgba(255,253,240,0.16)'; g.lineWidth = 1.5 + rnd() * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); g.stroke(); } g.fillStyle = 'rgba(255,255,250,0.85)'; g.beginPath(); g.arc(cx, cy, 5, 0, 7); g.fill(); };
  ray(C - R * 0.12, C + R * 0.7, 22, R * 0.9); ray(C - R * 0.36, C - R * 0.02, 12, R * 0.35);
  // la fase: la parte de noche, en sombra (con un poco de luz cenicienta), con el terminador curvo
  const ill = phase, k = Math.cos(ill * 2 * Math.PI);   // 1 nueva, -1 llena
  if (Math.abs(ill - 0.5) < 0.485) {
    g.fillStyle = 'rgba(14,20,40,0.86)'; g.beginPath();
    const waxing = ill < 0.5;   // creciente: iluminada a la derecha (hemisferio norte)
    // medio disco oscuro + elipse del terminador
    if (waxing) { g.arc(C, C, R + 2, Math.PI / 2, Math.PI * 1.5); g.ellipse(C, C, Math.abs(k) * (R + 2), R + 2, 0, Math.PI * 1.5, Math.PI / 2, k < 0); }
    else { g.arc(C, C, R + 2, -Math.PI / 2, Math.PI / 2); g.ellipse(C, C, Math.abs(k) * (R + 2), R + 2, 0, Math.PI / 2, Math.PI * 1.5, k < 0); }
    g.filter = 'blur(3px)'; g.fill(); g.filter = 'none';
  }
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function moonGlowTex() {
  // halo en dos capas: un resplandor cercano y una aureola amplia y tenue
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  let r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(225,232,255,0.6)'); r.addColorStop(0.12, 'rgba(210,222,255,0.32)'); r.addColorStop(0.35, 'rgba(190,205,250,0.1)'); r.addColorStop(1, 'rgba(190,205,250,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function mistTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 7; i++) { const x = 30 + Math.random() * 68, y = 44 + Math.random() * 40, rr = 26 + Math.random() * 26; const r = g.createRadialGradient(x, y, 0, x, y, rr); r.addColorStop(0, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
  // los bordes, a cero: si no, se veía el canto recto del recuadro (una franja de luz)
  g.globalCompositeOperation = 'destination-in'; g.save(); g.translate(64, 64); g.scale(1, 0.6);
  const m = g.createRadialGradient(0, 0, 0, 0, 0, 64); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.6, 'rgba(0,0,0,0.85)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = m; g.fillRect(-64, -110, 128, 220); g.restore(); g.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Paleta por hora del día: [hora, cenit, horizonte, sol color, sol intensidad, hemi cielo, hemi suelo, hemi int]
// (la luz del cielo y la del suelo, las de siempre: con una tierra parda y un cielo menos azul, en noviembre de 2026, los
// pueblos salían marrones y apagados, Ochagavía sobre todo)
// (de día, el sol algo más suave y el cielo da algo más de luz: sombras menos duras, con los tonos pastel)
const KEYS = [
  // noche de luna: azulada y misteriosa, pero con luz suficiente para ver el camino
  [0, '#0d1638', '#26365e', '#a8bcf4', 1.05, '#6a80c8', '#34405e', 1.2],
  [5, '#1b2450', '#4a4a70', '#9fb0ea', 0.9, '#5a6aa8', '#2a3048', 1.05],
  [6.3, '#4d6fb0', '#f3a978', '#ffb27a', 1.2, '#9fb4dc', '#5d5040', 0.55],
  [8, '#3f8fe0', '#bfe0f7', '#ffe3bd', 2.45, '#bfdcff', '#6d7a4a', 0.88],
  [12, '#2f7fdc', '#cfe8fb', '#fff1dc', 2.85, '#c9e2ff', '#72804f', 1.0],
  [16.5, '#3a86dc', '#d2e6f6', '#ffe6c2', 2.6, '#c4dcff', '#6f7b4c', 0.94],
  [18.4, '#5f7cc4', '#ffc493', '#ffb277', 2.2, '#c7c6e2', '#6d6048', 0.8],
  [19.3, '#3d4488', '#e0906f', '#ff9a66', 1.0, '#8f8fbf', '#3f3a3a', 0.62],
  [20.1, '#1c2458', '#6c4d6a', '#9aa4e0', 0.6, '#5a64a0', '#2a2c3e', 0.8],
  [21, '#0f1a40', '#2a3a64', '#a8bcf4', 1.05, '#6a80c8', '#34405e', 1.2],
  [24, '#0d1638', '#26365e', '#a8bcf4', 1.05, '#6a80c8', '#34405e', 1.2],
];
const KC = KEYS.map(k => ({ t: k[0], zen: new THREE.Color(k[1]), hor: new THREE.Color(k[2]), sun: new THREE.Color(k[3]), si: k[4], hs: new THREE.Color(k[5]), hg: new THREE.Color(k[6]), hi: k[7] }));

// El aire de cada tierra: sobre la paleta de la hora, cada familia de comarcas tiñe su cielo, su luz y su hora dorada.
// [cenit, horizonte, sol, cielo de relleno, suelo de relleno] son tintes (se multiplican); sol y relleno, cuánta luz;
// nubes, cuánto cielo cubren; bruma, cuánto se acerca el fondo; dorada, el color al que tira la luz con el sol bajo y
// cuánto (la hora dorada de la Ribera es naranja y larga; la del Pirineo, rosa y corta; la atlántica, pálida)
const AIRE = {
  atlantica: { zen: '#eef6f4', hor: '#f4faf6', sol: '#fff8ee', hs: '#f2faff', hg: '#eaffd8', si: 0.93, hi: 1.08, nubes: 0.62, bruma: 0.86, dorada: '#ffc9a6', dk: 0.5, dancho: 0.3 },
  pirenaica: { zen: '#e2ecff', hor: '#f0f6ff', sol: '#fffaf4', hs: '#e6f0ff', hg: '#f2f6f0', si: 1.05, hi: 0.96, nubes: 0.5, bruma: 1.16, dorada: '#ff9f90', dk: 0.6, dancho: 0.26 },
  media: { zen: '#f6f6ff', hor: '#fff8ea', sol: '#fff4e2', hs: '#fbf8f2', hg: '#fff2cf', si: 1.0, hi: 1.0, nubes: 0.5, bruma: 1.0, dorada: '#ffb869', dk: 0.6, dancho: 0.34 },
  ribera: { zen: '#fff6ee', hor: '#fff0d2', sol: '#ffedd0', hs: '#fff6e6', hg: '#ffe6b0', si: 1.08, hi: 0.98, nubes: 0.36, bruma: 0.92, dorada: '#ff9648', dk: 0.75, dancho: 0.42 },
};
for (const k in AIRE) { const A = AIRE[k]; for (const c of ['zen', 'hor', 'sol', 'hs', 'hg', 'dorada']) A[c] = new THREE.Color(A[c]); }
const FAMILIA = { bidasoa: 'atlantica', 'larraun-leitzaldea': 'atlantica', sakana: 'atlantica', pirineo: 'pirenaica', prepirineo: 'pirenaica', ribera: 'ribera', 'ribera-alta': 'ribera' };
/** La familia de aire de una comarca: atlantica, pirenaica, media o ribera. */
export const familiaAire = (comarca) => FAMILIA[comarca] || 'media';
// el crepúsculo: con el sol ya en el horizonte la luz es la del cielo, malva, que llega de todas partes
const CREP_SKY = new THREE.Color('#d8b4d2'), CREP_GND = new THREE.Color('#7c6878');

const UP = new THREE.Vector3(0, 1, 0), LIGHT_STEP = Math.PI / 600, MIST_GEO = new THREE.PlaneGeometry(1, 1);
const _sunQ = new THREE.Vector3(), _light = new THREE.Vector3(), _moon = new THREE.Vector3();   // (sin crear vectores en cada fotograma)
const _tin = new THREE.Color();
const FLOOD_SKY = new THREE.Color('#d8e4fb'), FLOOD_GND = new THREE.Color('#857f72'), FLOOD_SUN = new THREE.Color('#fff3df'), FLOOD_DIR = new THREE.Vector3(0.25, 1, 0.35).normalize();
// (bajo techo, la luz de los pabellones de verdad, más cálida: con el relleno azulado los cubiertos se veían fríos; el autor,
// 29 nov 2026: «los frontones así grandes se me quedan muy fríos»)
// (el partido de noche: partidoNoche)
const NOCHE = { cerca: 47, lejos: 98, negro: new THREE.Color('#050817'), cielo: new THREE.Color(PILOTA ? '#8e9ccf' : '#7d99ea'), suelo: new THREE.Color(PILOTA ? '#424250' : '#3c4160'), foco: new THREE.Color('#fff4dc') };   // (en Herri Pilota, la misma luz con la mitad de azul: las casas a oscuras se veían pintadas de azul marino)
const FLOOD_SKY_IN = new THREE.Color('#efe5d3'), FLOOD_GND_IN = new THREE.Color('#8e7c62'), FLOOD_SUN_IN = new THREE.Color('#ffe8c8');
/** El reloj de un partido que empieza a las «t»: dos horas y media de tarde en un cuarto de hora de juego, y nunca más de tres. De noche, de noche se queda */
export const relojPartido = (t) => ({ hasta: Math.max(t, t < 5 ? Math.min(5, t + 3) : Math.min(23.5, t + 3)), vel: 2.5 / 900 });
export class SkySystem {
  constructor(scene, renderer, quality, aire = 'media') {
    this.scene = scene; this.aire = AIRE[aire] || AIRE.media; this.aireId = AIRE[aire] ? aire : 'media';
    this.time = 9.5;
    this.reloj = null;   // (el del partido de pelota: { hasta, vel }, en horas y horas por segundo)
    this.speed = 24 / (16 * 60);   // un día dura 16 minutos de juego
    const geo = new THREE.SphereGeometry(2400, 48, 24);
    this.uniforms = {
      uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
      uTime: { value: 0 }, uNight: { value: 0 }, uCloud: { value: this.aire.nubes },
      // tormenta (weather.js): cielo cubierto de nubes negras y el relámpago que las ilumina hacia donde cae el rayo
      uStorm: { value: 0 }, uFlash: { value: 0 }, uFlashDir: { value: new THREE.Vector3(0, 1, 0) },
    };
    this.mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms, side: THREE.BackSide, depthWrite: false, fog: false, defines: quality === 'low' ? { LOWQ: 1 } : {},   // móvil: nubes con menos capas de ruido
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = vec4(p.xy, p.w * 0.99999, p.w); }`,
      fragmentShader: `
uniform vec3 uZen, uHor, uSunDir, uSunCol, uFlashDir; uniform float uTime, uNight, uCloud, uStorm, uFlash; varying vec3 vDir;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
#ifdef LOWQ
#define OCT 3
#else
#define OCT 5
#endif
float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<OCT;i++){ s+=a*vnoise(p); p*=2.03; a*=0.5; } return s; }
void main(){
  vec3 d = normalize(vDir);
  float h = clamp(d.y, -1.0, 1.0);
  float t = pow(clamp(h, 0.0, 1.0), 0.55);
  vec3 col = mix(uHor, uZen, t);
  col = mix(col, uHor * 0.8, smoothstep(0.0, -0.3, h));
  float sd = max(dot(d, normalize(uSunDir)), 0.0);
  col += uSunCol * (pow(sd, 8.0) * 0.25 + pow(sd, 90.0) * 0.6) * (1.0 - uNight * 0.7);
  float disc = smoothstep(0.9993, 0.9996, sd);
  col = mix(col, vec3(1.0, 0.97, 0.9) * 1.6, disc * (1.0 - uNight));
  // (la luna es su propio disco, con su fase: ver moonTex)
  // estrellas
  if (uNight > 0.01 && h > 0.0) {
    vec2 sp = d.xz / (d.y + 0.25) * 90.0;
    vec2 cell = floor(sp);
    float s = hash(cell);
    vec2 f = fract(sp) - 0.5 - (vec2(hash(cell+1.3), hash(cell+7.1)) - 0.5) * 0.6;
    float star = smoothstep(0.08, 0.0, length(f)) * step(0.965, s);
    star *= 0.6 + 0.4 * sin(uTime * 2.0 + s * 50.0);
    col += vec3(star) * uNight * smoothstep(0.0, 0.25, h);
  }
  // tormenta: el cielo que asoma entre las nubes también se apaga; el relámpago lo aclara
  float fd = max(dot(d, uFlashDir), 0.0);
  col = mix(col, vec3(0.16, 0.18, 0.22), uStorm * 0.75);
  col += vec3(0.45, 0.5, 0.65) * uFlash * (0.15 + 0.8 * pow(fd, 4.0));
  // nubes
  if (h > 0.0) {
    vec2 cp = d.xz / (d.y + 0.12) * 1.3 + vec2(uTime * 0.004, uTime * 0.0015);
    float n = fbm(cp * 1.4);
    float c = smoothstep(1.0 - uCloud, 1.0 - uCloud + 0.28, n);
#ifdef LOWQ
    float shade = n - (vnoise(cp * 1.4 + vec2(0.05, 0.08)) - 0.5) * 0.12;   // móvil: la sombra de la nube con un solo ruido
#else
    float shade = fbm(cp * 1.4 + vec2(0.05, 0.08));
#endif
    vec3 cc = mix(vec3(1.0), uHor * 0.9 + 0.1, 0.35) * (0.8 + 0.35 * (n - shade) * 3.0);
    cc = mix(cc, uSunCol * 1.2, pow(sd, 6.0) * 0.5);
    cc *= mix(1.0, 0.35, uNight);
    // nubes de tormenta: casi negras, con relieve (los bordes algo más claros) y encendidas por dentro con el rayo
    vec3 dark = vec3(0.11, 0.12, 0.15) * (0.7 + 0.9 * (n - shade) * 3.0 + 0.4 * n) * mix(1.0, 0.5, uNight);
    cc = mix(cc, dark, uStorm);
    cc += vec3(0.75, 0.8, 1.0) * uFlash * (0.2 + 1.7 * pow(fd, 6.0)) * (0.5 + n);
    col = mix(col, cc, c * smoothstep(0.0, 0.18, h) * mix(0.92, 1.0, uStorm));
  }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`,
    });
    this.dome = new THREE.Mesh(geo, this.mat);
    this.dome.frustumCulled = false;
    // el último de lo opaco: su profundidad es la del fondo (xyww), así que solo se calcula en los píxeles donde se ve
    // cielo; dibujado el primero, sombreaba la pantalla entera con sus nubes y luego el terreno y el pueblo lo tapaban
    this.dome.renderOrder = 1000;
    scene.add(this.dome);

    this.hemi = new THREE.HemisphereLight('#ffffff', '#444444', 0.8);
    scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#ffffff', 3);
    this.sun.castShadow = true;
    const sm = quality === 'low' || PILOTA ? 1024 : 2048;   // 3072 en alta costaba mucho y apenas se notaba; en Herri Pilota, el borde lo hace suave engine/sombraBlanda.js, y las figuras dan la suya aparte
    this.sun.shadow.mapSize.set(sm, sm);
    const S = this.shadowSize = quality === 'low' ? 38 : 55;
    Object.assign(this.sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 400 });
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = PILOTA ? 0.08 : 0.04;
    this.sun.shadow.radius = PILOTA ? 399 / 7 : 3;   // (el borde más ancho, a siete metros de lo que da la sombra: sombraBlanda.js)
    scene.add(this.sun, this.sun.target);
    this.fog = new THREE.Fog('#cfe8fb', 160 * this.aire.bruma, 1500 * this.aire.bruma);
    scene.fog = this.fog;
    this.sunDir = new THREE.Vector3();
    this.night = 0;
    // luna visible (en la dirección de su luz) y niebla baja que se arrastra entre prados y calles de noche
    this.moonPhase = moonPhase();
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex(this.moonPhase), transparent: true, depthWrite: false, fog: false, opacity: 0 }));
    this.moon.scale.setScalar(115); this.moon.renderOrder = -8; scene.add(this.moon);
    // halo suave alrededor de la luna (detrás del disco)
    this.moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonGlowTex(), transparent: true, depthWrite: false, fog: false, opacity: 0, blending: THREE.AdditiveBlending }));
    this.moonGlow.scale.setScalar(620); this.moonGlow.renderOrder = -9; scene.add(this.moonGlow);
    const mt = mistTex();
    this.mist = [];
    for (let i = 0; i < (quality === 'low' ? 10 : 18); i++) {
      // (de pie y girando solo a los lados: antes eran sprites que se inclinaban con la cámara y, al subirla o bajarla,
      // se veían como manchas de luz sobre el suelo)
      const s = new THREE.Mesh(MIST_GEO, new THREE.MeshBasicMaterial({ map: mt, color: '#c8d4ea', transparent: true, depthWrite: false, opacity: 0 }));
      const a = i / 18 * Math.PI * 2 * 3.1, r = 10 + (i * 37 % 60);
      s.userData.off = new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); s.scale.set(16 + (i % 4) * 5, 4 + (i % 3), 1);
      scene.add(s); this.mist.push(s);
    }
    this.tmp = { zen: new THREE.Color(), hor: new THREE.Color(), sun: new THREE.Color(), hs: new THREE.Color(), hg: new THREE.Color() };
  }
  sample(t) {
    let a = KC[0], b = KC[1];
    for (let i = 0; i < KC.length - 1; i++) if (t >= KC[i].t && t <= KC[i + 1].t) { a = KC[i]; b = KC[i + 1]; break; }
    const k = smoothstep(0, 1, (t - a.t) / (b.t - a.t || 1));
    const o = this.tmp;
    o.zen.copy(a.zen).lerp(b.zen, k); o.hor.copy(a.hor).lerp(b.hor, k); o.sun.copy(a.sun).lerp(b.sun, k);
    o.hs.copy(a.hs).lerp(b.hs, k); o.hg.copy(a.hg).lerp(b.hg, k);
    o.si = lerp(a.si, b.si, k); o.hi = lerp(a.hi, b.hi, k);
    const A = this.aire;
    o.zen.multiply(A.zen); o.hor.multiply(A.hor); o.sun.multiply(A.sol); o.hs.multiply(A.hs); o.hg.multiply(A.hg); o.si *= A.si; o.hi *= A.hi;
    return o;
  }
  // los focos del frontón: de noche, durante el partido, la cancha se ve siempre bien (flood es lo que se pide: 1 en el
  // partido; la luz llega a ella poco a poco, sin cambio de golpe)
  floodK() { const k = this.floodCur || 0; return k * k * (3 - 2 * k); }
  /** Luz de los focos: se aplica la última (después de la lluvia y la tormenta, que bajan la luz), así de noche la
   *  cancha se ve siempre bien. */
  /** Un tinte sobre la luz, la niebla y el cielo, a k (0 a 1), después de update y del tiempo: el final de los
   *  momotxorros de Altsasu, en rojo (townLeyendas.js, desde engine/runtime.js). Sin luces nuevas; cada fotograma parte
   *  de lo que acaba de calcular update, así que no se acumula */
  tinte(col, k) {
    if (!(k > 0)) return;
    this.fog.color.lerp(_tin.copy(col).multiplyScalar(0.3), k * 0.85);
    this.hemi.color.lerp(col, k * 0.55); this.hemi.groundColor.lerp(_tin.copy(col).multiplyScalar(0.25), k * 0.6);
    this.sun.color.lerp(col, k * 0.5); this.sun.intensity *= 1 - 0.45 * k; this.hemi.intensity *= 1 - 0.35 * k;   // (y más oscuro)
    this.uniforms.uZen.value.lerp(_tin.copy(col).multiplyScalar(0.1), k * 0.85);
    this.uniforms.uHor.value.lerp(_tin.copy(col).multiplyScalar(0.42), k * 0.85);
  }
  applyFlood() {
    const fk = this.floodK(); if (fk <= 0) { if (this._nieblaDia) this.partidoNoche(0); return; }
    // (cada frontón cubierto, con la luz de su foto si la tiene, luzSala: la de día de los ventanales del Erminea de Isaba,
    // neutra; la de los focos del Navarra Arena, cálida… el autor, 29 nov 2026: «si entra el sol, si no entra el sol»)
    const LZ = this.indoor ? this.luzSala : null;
    this.hemi.color.lerp(LZ?.cielo || (this.indoor ? FLOOD_SKY_IN : FLOOD_SKY), fk); this.hemi.groundColor.lerp(LZ?.suelo || (this.indoor ? FLOOD_GND_IN : FLOOD_GND), fk); this.hemi.intensity += ((LZ?.hemi ?? (this.indoor ? 1.3 : 1.55)) - this.hemi.intensity) * fk;   // (al aire libre, algo más de luz de relleno: las paredes que no miran a los focos no se quedan oscuras)
    this.sun.color.lerp(LZ?.sol || (this.indoor ? FLOOD_SUN_IN : FLOOD_SUN), fk); this.sun.intensity += ((LZ?.solK ?? 2.7) - this.sun.intensity) * fk;
    // (con los focos, sombras más suaves: son varios focos a la vez, y una sombra negra sobre la cancha se come la pelota)
    this.sun.shadow.intensity += (0.6 - this.sun.shadow.intensity) * fk;
    this.partidoNoche(this.nocturna && !this.indoor ? smoothstep(0.3, 0.95, this.night) * fk : 0);
    // (y en el frontón de tu pueblo, de los focos que le hayas puesto: su color —blanca, cálida o fría— y lo que dan; al aire libre, solo cuando mandan ellos, de noche. game/fronton.js, luzFoco)
    if (this.luzFoco) { const q = this.indoor ? fk : this.nocheK || 0, C = this.luzFoco; for (const l of [this.sun, this.hemi]) { l.color.r *= 1 + (C.r - 1) * q; l.color.g *= 1 + (C.g - 1) * q; l.color.b *= 1 + (C.b - 1) * q; } this.sun.intensity *= 1 + (C.k - 1) * q; }
  }
  /** EL PARTIDO DE NOCHE, CON LOS FOCOS (21 dic 2026, noche; el autor: «Añade todas las mejoras posibles al juego»): en Herri Pilota, en los
   *  frontones al aire libre (nocturna, game/fronton.js). Los focos ya daban la luz de día a todo, también al pueblo y a los montes de detrás, y de
   *  noche parecía mediodía. Ahora la cancha se ve igual de bien, con el relleno más azul, y lo de alrededor se va quedando a oscuras con la
   *  distancia: es la niebla de siempre, casi negra y empezando pasado el frontis; sin luces nuevas ni nada más que dibujar. k: de 0 a 1 */
  partidoNoche(k) {
    const F = this.fog; this.nocheK = k;
    if (k <= 0) { if (this._nieblaDia) { [F.near, F.far] = this._nieblaDia; this._nieblaDia = null; } return; }
    const B = this._nieblaDia ||= [F.near, F.far];
    F.near = B[0] + (NOCHE.cerca - B[0]) * k; F.far = B[1] + (NOCHE.lejos - B[1]) * k; F.color.lerp(NOCHE.negro, k);
    this.hemi.color.lerp(NOCHE.cielo, k); this.hemi.groundColor.lerp(NOCHE.suelo, k); this.hemi.intensity *= 1 - 0.42 * k;
    this.sun.color.lerp(NOCHE.foco, k); this.sun.intensity *= 1 - 0.04 * k; this.sun.shadow.intensity += (0.8 - this.sun.shadow.intensity) * k;
  }
  /** Otro aire sin rehacer el cielo: el de la tierra del frontón donde se juega (atlantica, pirenaica, media o ribera) y cuánto cielo cubren hoy las nubes. Sin nada, el de siempre */
  ponAire(id = null, nubes = null) {
    const casa = this._aireCasa ||= [this.aire, this.aireId], A = AIRE[id];
    this.aire = A ? { ...A, nubes: nubes ?? A.nubes } : casa[0]; this.aireId = A ? id : casa[1]; this.uniforms.uCloud.value = this.aire.nubes * (this.nubesVol || 1);
  }

  update(dt, focus, elapsed, frozen) {
    // (EL RELOJ DEL PARTIDO —22 dic 2026; el autor: «me parece bien que se haga de noche, pero luego no puede hacerse de día tan rápido. Un partido
    // puede durar 2, 3 horas»—. Medido: el día seguía corriendo al paso del pueblo, un día entero cada 16 minutos, y en un partido a 22 anochecía,
    // amanecía y volvía a anochecer. Mientras hay reloj —lo pone y lo quita game/fronton.js— manda él y no this.speed, que cualquiera cambia (los
    // ajustes lo volvían a poner en marcha): avanza a su paso y se para al llegar a su hora. La vigila tools/hora-partido.mjs)
    if (this.reloj) { if (!frozen && this.time < this.reloj.hasta) this.time = Math.min(this.reloj.hasta, this.time + dt * this.reloj.vel); }
    else if (!frozen) this.time = (this.time + dt * this.speed) % 24;
    const t = this.time;
    // Sol: sale por el este (+x) a las 6, pone por el oeste a las 19
    const dayF = (t - 6.2) / (19.4 - 6.2);
    const ang = dayF * Math.PI;
    const elev = Math.sin(ang);
    this.sunDir.set(Math.cos(ang), Math.max(elev, -0.3) * 0.95 + 0.05, -0.35).normalize();
    this.night = 1 - smoothstep(-0.12, 0.1, elev);
    // los focos del frontón (flood: 1 durante el partido) solo dan luz cuando falta: al anochecer y de noche. De día el
    // partido se juega con la luz del pueblo, la misma de antes de entrar (antes se encendían también a mediodía y, al
    // empezar y al acabar el partido, la luz de todo el pueblo cambiaba: un 30 % más clara, más blanca y desde arriba)
    // (a cubierto, en el frontón cerrado o en el Labrit, la luz del pabellón está siempre encendida, de día también)
    // (y durante el partido, la cancha siempre bien iluminada: los focos se van encendiendo en cuanto el sol baja, por la
    // mañana temprano y por la tarde, y de día siempre ayudan algo, que el frontis queda a contraluz. Antes solo se
    // encendían ya de noche y, al atardecer, se jugaba casi a oscuras)
    { const want = this.flood ? (this.indoor ? 1 : Math.max(smoothstep(0.15, 0.6, this.night), 1 - smoothstep(0.25, 0.6, elev), 0.55)) : 0, c = this.floodCur || 0; this.floodCur = want > c ? Math.min(want, c + dt / 2) : Math.max(want, c - dt / 2); }
    const s = this.sample(t);
    // la hora dorada de la comarca: con el sol bajo (al salir y al ponerse), su luz y el horizonte tiran a su color
    { const A = this.aire, d = this.dorada = (1 - smoothstep(0.04, A.dancho + 0.1, Math.max(0, elev))) * smoothstep(-0.1, 0.03, elev) * A.dk;
      if (d > 0.001) { s.sun.lerp(A.dorada, d * 0.7); s.hor.lerp(A.dorada, d * 0.35); s.hs.lerp(A.dorada, d * 0.22); } }
    // el crepúsculo: mientras el sol se esconde y la luna toma el relevo, la luz con dirección se apaga del todo y sube
    // la del cielo, malva (antes la luz saltaba de golpe del poniente a la luna, y unos minutos antes, con el sol
    // rasante y poca luz de cielo, el pueblo se quedaba casi negro bajo un cielo rosa)
    const crep = this.crep = 1 - smoothstep(0, 0.42, Math.abs(this.night - 0.5) * 2), rasante = (1 - smoothstep(0.02, 0.3, Math.max(0, elev))) * (1 - this.night);
    { const kc = Math.max(crep, rasante * 0.75);
      s.si *= 1 - crep; s.hi = s.hi * (1 - 0.15 * kc) + 1.55 * kc; s.hs.lerp(CREP_SKY, kc * 0.55); s.hg.lerp(CREP_GND, kc * 0.6); }
    this.uniforms.uZen.value.copy(s.zen); this.uniforms.uHor.value.copy(s.hor);
    this.uniforms.uSunDir.value.copy(this.sunDir); this.uniforms.uSunCol.value.copy(s.sun);
    this.uniforms.uTime.value = elapsed; this.uniforms.uNight.value = this.night;
    this.fog.color.copy(s.hor).lerp(s.zen, 0.12);
    this.hemi.color.copy(s.hs); this.hemi.groundColor.copy(s.hg); this.hemi.intensity = s.hi * 1.15;
    // Luz direccional: sol o luna
    // (la luz y sus sombras giran a pasitos de 0,3 grados y no un poco en cada imagen: si no, los bordes de las sombras
    // tiemblan sin parar mientras el sol se mueve)
    const angQ = Math.round(ang / LIGHT_STEP) * LIGHT_STEP, elevQ = Math.sin(angQ);
    const sunQ = _sunQ.set(Math.cos(angQ), Math.max(elevQ, -0.3) * 0.95 + 0.05, -0.35).normalize();
    const lightDir = this.night > 0.5 ? _light.set(-sunQ.x, Math.max(0.35, -sunQ.y), -sunQ.z).normalize() : _light.copy(sunQ);
    // (el sol que alumbra no baja de unos 15 grados aunque el del cielo ya toque el monte: con la luz rasante del todo,
    // el suelo y los tejados no recibían nada y las sombras cubrían el pueblo entero)
    if (this.night <= 0.5 && lightDir.y < 0.26) { lightDir.y = 0.26; lightDir.normalize(); }
    this.sun.color.copy(s.sun); this.sun.intensity = s.si;
    // focos (un partido de pelota de noche): la luz de la luna y la del cielo suben a la de unos focos blancos desde
    // arriba; sin luces nuevas (en el móvil, añadir luces rehace todos los sombreadores y da un tirón). Antes, de noche,
    // no se veía nada en el frontón
    const fk = this.floodK();
    // (floodDir: desde la contracancha y desde atrás, según cómo esté el frontón. En el partido, la luz viene sobre todo de
    // los focos también de día, aunque solo ayuden un poco: si no, con el sol detrás del frontis, el frontis y la pared
    // izquierda se quedaban a contraluz, casi negros, por mucha luz que hubiera en la cancha)
    const fkDir = this.flood ? Math.max(fk, Math.min(1, (this.floodCur || 0) / 0.55) * 0.85) : fk;
    if (fkDir > 0) lightDir.lerp(this.floodDir || FLOOD_DIR, fkDir).normalize();   // (la intensidad, en applyFlood: después de la lluvia)
    // sombras: nítidas al sol; con la luna, más suaves y claras (la noche no tiene sombras negras)
    this.sun.shadow.intensity = 1 - 0.45 * this.night;
    // el mapa de sombras: centrado algo por delante de la cámara (lo de detrás no se ve, y así el borde donde se acaban
    // las sombras queda lejos) y movido de texel en texel en el plano de la luz (si no, al andar, los bordes de las
    // sombras parpadean y se ven franjas que cambian)
    const S = this.shadowSize, ah = this.ahead, cx = focus.x + (ah ? ah.x * S * 0.45 : 0), cz = focus.z + (ah ? ah.z * S * 0.45 : 0);
    const texel = 2 * S / this.sun.shadow.mapSize.x, R = this._r || (this._r = new THREE.Vector3()), U = this._u || (this._u = new THREE.Vector3());
    R.crossVectors(UP, lightDir).normalize(); U.crossVectors(lightDir, R);
    const P = this._p || (this._p = new THREE.Vector3()); P.set(cx, focus.y, cz);
    const ru = Math.round(P.dot(R) / texel) * texel - P.dot(R), uu = Math.round(P.dot(U) / texel) * texel - P.dot(U);
    P.addScaledVector(R, ru).addScaledVector(U, uu);
    this.sun.position.copy(P).addScaledVector(lightDir, 150);
    this.sun.target.position.copy(P);
    this.dome.position.set(focus.x, focus.y > 600 ? focus.y : 0, focus.z);   // (en el Labrit, muy alto, el cielo va con él)
    // la luna: sale baja y anaranjada por el horizonte y, alta, blanca; el halo, más fuerte cuanto más llena
    const md = _moon.set(-this.sunDir.x, Math.max(0.16, -this.sunDir.y), -this.sunDir.z).normalize();
    this.moon.position.set(focus.x + md.x * 2000, focus.y + md.y * 2000, focus.z + md.z * 2000);
    const low = 1 - smoothstep(0.16, 0.45, md.y), lit = 0.5 - 0.5 * Math.cos(this.moonPhase * Math.PI * 2);
    this.moon.material.color.setRGB(1, 1 - 0.12 * low, 1 - 0.3 * low);
    this.moon.material.opacity = this.night; this.moon.visible = this.night > 0.02;
    this.moonGlow.position.copy(this.moon.position); this.moonGlow.material.opacity = this.night * (0.3 + 0.6 * lit); this.moonGlow.visible = this.moon.visible;
    this.moonGlow.material.color.setRGB(1, 1 - 0.1 * low, 1 - 0.25 * low);
    // (en el partido, con los focos, sin niebla; en el bosque, también de día: mistDay, weather.js)
    const mo = Math.max(this.night * 0.3, this.mistDay || 0) * (1 - fk), cam = this.camPos || focus;
    for (const s of this.mist) {
      s.visible = mo > 0.01; if (!s.visible) continue;
      const o = s.userData.off, drift = (elapsed * 0.6) % 140;
      let x = focus.x + o.x + drift, z = focus.z + o.y;
      x = focus.x + (((x - focus.x) + 70) % 140 + 140) % 140 - 70;          // la niebla rodea al jugador aunque se mueva
      s.position.set(x, groundHeight(x, z) + 0.9, z); s.rotation.set(0, Math.atan2(cam.x - x, cam.z - z), 0);
      const d = Math.hypot(cam.x - x, cam.z - z); s.material.opacity = mo * Math.min(1, Math.max(0, (d - 6) / 10));   // (pegada a la cámara, no: se apaga)
    }
  }
  clock() {
    const h = Math.floor(this.time), m = Math.floor((this.time - h) * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
}
