// PRIVACIDAD Y CRÉDITOS DE HERRI PILOTA (21 dic 2026; el autor, para subir el juego a las tiendas: «Revisa todo que sea legal»).
// Desde los Ajustes de Herri Pilota (web/pilotaAjustes.js), en la web y en la app de las tiendas:
//  · la privacidad, en lenguaje claro: no hay cuentas, ni anuncios, ni compras, ni datos personales; la partida se guarda
//    solo en el aparato (la política completa, tiendas/privacidad/index.html, dice lo mismo)
//  · de quién es cada cosa y con qué licencia. Las fotos de los frontones (CC BY y CC BY-SA de Wikimedia Commons) y las
//    tarjetas pintadas a partir de ellas piden nombrar a su autor y su licencia: salen del registro, legal/registro-licencias.csv,
//    así que un recurso nuevo apuntado allí sale aquí solo. La ortofoto y el mapa base del IGN (CC BY 4.0) piden su crédito;
//    three.js y qrcode-generator (MIT), llevar su aviso, que va en inglés tal cual.
import { ventanaEncima } from '../ui/encima.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera } from '../ui/pantalla.js';
import { isEU } from '../i18n.js';
import registro from '../../legal/registro-licencias.csv?fotos';   // (solo las filas de las fotos de aquí: vite.config.js, registroPilota)

const TIENDA = typeof __TIENDA__ !== 'undefined' && __TIENDA__;
// (las fotos con autor que nombrar: las de los frontones y las tarjetas de campeonato; las de dominio público, CC0, no lo piden)
function fotos() {
  const filas = registro.trim().split('\n').map(l => l.split(';'));
  const out = [];
  for (const [recurso = '', , autor = '', , licencia = ''] of filas) {
    if (!/^(Foto de frontón|Tarjeta de campeonato):/.test(recurso) || /^\s*(foto\s+)?CC0/i.test(licencia)) continue;
    const nombre = recurso.replace(/^[^:]+:\s*/, '').replace(/\s*\(src\/.*$/, '').replace(/\.(jpe?g|png|webp)$/i, '').trim();
    const quien = autor.replace(/^foto:\s*/i, '').replace(/,\s*pintada.*$/i, '').trim();
    out.push({ nombre, quien, licencia: licencia.trim(), tarjeta: /^Tarjeta/.test(recurso) });
  }
  return out;
}

const CSS = `
.lgl-medio{overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:12px;align-content:start;padding-bottom:6px;scrollbar-width:thin}
@media (orientation:portrait){.lgl-medio{grid-template-columns:minmax(0,1fr)}}
.lgl-medio ul{margin:0;padding:0 0 0 18px;display:flex;flex-direction:column;gap:7px;color:#e8e0ff;font:400 14px/1.4 var(--f-body,system-ui),sans-serif}
.lgl-medio li b{color:#fff;font-weight:700}
.lgl-fotos{columns:2 240px;column-gap:18px;margin:0;padding:0;list-style:none;color:#cfc3ea;font:400 12.5px/1.35 var(--f-body,system-ui),sans-serif}
.lgl-fotos li{break-inside:avoid;margin:0 0 6px}.lgl-fotos b{color:#fff;font-weight:700}
.lgl-mit{margin:0;color:#a898d4;font:400 11.5px/1.4 var(--f-body,system-ui),sans-serif}
`;
let puesto = false;
const css = () => { if (puesto) return; puesto = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); };

/** Abre «Privacidad y créditos» encima de los Ajustes. Devuelve una promesa que se cumple al cerrarla. */
export function abrirLegalPilota() {
  css();
  const T = (es, eu) => (isEU() ? eu : es);
  const priv = [
    T('<b>Sin cuentas, sin anuncios y sin compras.</b> Herri Pilota no pide tu nombre real, ni correo, ni teléfono.', '<b>Konturik, iragarkirik eta erosketarik gabe.</b> Herri Pilotak ez dizu benetako izena, posta edo telefonoa eskatzen.'),
    T('<b>Tu partida se queda en este dispositivo:</b> el nombre de tu pelotari, tu progreso, tus cartas y tus ajustes. No se manda a ningún sitio ni se comparte con nadie.', '<b>Zure partida gailu honetan geratzen da:</b> zure pelotariaren izena, aurrerapena, kartak eta ezarpenak. Ez da inora bidaltzen eta ez da inorekin partekatzen.'),
    TIENDA ? T('<b>Funciona sin conexión.</b> El juego no se conecta a internet ni lleva rastreadores.', '<b>Konexiorik gabe dabil.</b> Jokoa ez da internetera konektatzen eta ez du jarraitzailerik.')
      : T('<b>Sin rastreadores.</b> El juego se descarga de su página y, después, funciona sin conexión. El móvil como mando y el partido contra un amigo solo usan internet si los abres tú: a tu amigo le llegan el nombre de tu perfil y cómo es tu pelotari, y nada se guarda fuera de vuestros dispositivos.', '<b>Jarraitzailerik gabe.</b> Jokoa bere orritik deskargatzen da eta, gero, konexiorik gabe dabil. Mugikorrak aginte gisa eta lagun baten aurkako partidak zuk irekitzen badituzu bakarrik erabiltzen dute internet: zure profilaren izena eta zure pilotaria nolakoa den iristen zaizkio lagunari, eta ezer ez da zuen gailuetatik kanpo gordetzen.'),
    T('<b>La cámara, solo en «Pelota en casa» y si le das permiso:</b> la imagen se mira dentro del dispositivo para seguir tus movimientos. No se graba ni se envía.', '<b>Kamera, «Pilota etxean» atalean bakarrik eta baimena ematen badiozu:</b> irudia gailuaren barruan aztertzen da zure mugimenduak jarraitzeko. Ez da grabatzen eta ez da bidaltzen.'),
    T('<b>Para borrarlo todo,</b> borra los datos de la app (o los de esta página en el navegador).', '<b>Dena ezabatzeko,</b> ezabatu aplikazioaren datuak (edo orri honenak nabigatzailean).'),
  ];
  const cred = [
    T('<b>Juego, diseño y textos:</b> el autor de Herri Pilota. Los pelotaris, las leyendas, los botilleros, los jueces y el público son inventados.', '<b>Jokoa, diseinua eta testuak:</b> Herri Pilotaren egilea. Pelotariak, kondairak, botilleroak, epaileak eta ikusleak asmatuak dira.'),
    T('<b>Ilustraciones y figuras:</b> creadas por el autor con herramientas de inteligencia artificial.', '<b>Irudiak eta figurak:</b> egileak sortuak, adimen artifizialeko tresnekin.'),
    T('<b>Personajes 3D:</b> hechos con Meshy (meshy.ai) y adaptados para el juego.', '<b>3Dko pertsonaiak:</b> Meshyrekin (meshy.ai) eginak eta jokorako egokituak.'),
    T('<b>Voces de los comentaristas:</b> grabadas por el autor y generadas con ElevenLabs para el juego.', '<b>Esatarien ahotsak:</b> egileak grabatuak eta ElevenLabsekin sortuak jokorako.'),
    T('<b>Gritos de la grada y charanga:</b> generados con ElevenLabs para el juego. Las rancheras son nuevas: no son versiones de ninguna canción.', '<b>Harmailako oihuak eta txaranga:</b> ElevenLabsekin sortuak jokorako. Rantxerak berriak dira: ez dira inongo abestiren bertsioak.'),
    T('<b>Música, público y efectos:</b> de Envato Elements, con licencia solo para este juego («Sport» de rvstudio, «Crowd Cheering and Applauding» de GameChestAudio y otros). No se pueden usar fuera del juego. Los golpes de la pelota, hechos con código para el juego.', '<b>Musika, ikusleak eta efektuak:</b> Envato Elementsekoak, joko honetarako bakarrik lizentziatuak («Sport», rvstudio; «Crowd Cheering and Applauding», GameChestAudio eta beste batzuk). Ezin dira jokotik kanpo erabili. Pilotaren kolpeak, kodearekin eginak.'),
    T('<b>Entorno de los frontones:</b> mapa base y ortofoto del © Instituto Geográfico Nacional (IGN-Base y PNOA, CC BY 4.0, scne.es), dibujados con los colores del juego.', '<b>Frontoien ingurua:</b> © Instituto Geográfico Nacionalaren oinarrizko mapa eta ortoargazkia (IGN-Base eta PNOA, CC BY 4.0, scne.es), jokoaren koloreekin marraztuak.'),
    T('<b>Escudos de los pueblos:</b> dibujados para el juego a partir de su descripción oficial.', '<b>Herrien armarriak:</b> jokorako marraztuak, deskribapen ofizialetik abiatuta.'),
    T('<b>Letras:</b> Barlow, Barlow Condensed, Saira Condensed, Saira Semi Condensed, Alfa Slab One, Lilita One, Michroma, Nunito, Open Sans y Suez One (SIL Open Font License 1.1); Arimo y Tinos (Apache 2.0).', '<b>Letrak:</b> Barlow, Barlow Condensed, Saira Condensed, Saira Semi Condensed, Alfa Slab One, Lilita One, Michroma, Nunito, Open Sans eta Suez One (SIL Open Font License 1.1); Arimo eta Tinos (Apache 2.0).'),
    T('<b>Programas:</b> three.js (© 2010-2025 three.js authors) y qrcode-generator (© 2009 Kazuhiko Arase), con licencia MIT.', '<b>Programak:</b> three.js (© 2010-2025 three.js authors) eta qrcode-generator (© 2009 Kazuhiko Arase), MIT lizentziarekin.'),
  ];
  const F = fotos();
  const r = lgPanel(`${ptCabecera({ a: 'cerrar', atras: T('Volver', 'Itzuli'), kicker: 'Herri Pilota', titulo: T('Privacidad y créditos', 'Pribatutasuna eta kredituak') })}
    <div class="pt-medio lgl-medio">
      <section class="ajh-b"><h3 class="ajh-h"><b>${T('Privacidad', 'Pribatutasuna')}</b></h3><ul>${priv.map(t => `<li>${t}</li>`).join('')}</ul></section>
      <section class="ajh-b"><h3 class="ajh-h"><b>${T('Créditos', 'Kredituak')}</b></h3><ul>${cred.map(t => `<li>${t}</li>`).join('')}</ul>
        ${F.length ? `<p class="ajh-nota">${T('Fotos de frontones de Wikimedia Commons (las tarjetas de campeonato están pintadas a partir de ellas y llevan su misma licencia):', 'Wikimedia Commonseko frontoien argazkiak (txapelketa-txartelak haietatik margotuak daude eta lizentzia bera dute):')}</p>
        <ul class="lgl-fotos">${F.map(f => `<li><b>${esc(f.nombre)}</b>${f.tarjeta ? T(' (tarjeta)', ' (txartela)') : ''}: ${esc(f.quien)} · ${esc(f.licencia)}</li>`).join('')}</ul>` : ''}
        <p class="lgl-mit" data-notr>Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.</p></section>
    </div>`);
  r.firstElementChild.classList.add('pt-pant', 'aj-hp');
  r.style.zIndex = '30150';   // (encima de los Ajustes, a 30 100)
  return new Promise((res) => {
    const cierra = () => { removeEventListener('keydown', tecla, true); lgFuera(r); res(); };
    const tecla = (e) => { if (e.key === 'Escape' && ventanaEncima() === r) { e.stopImmediatePropagation(); e.preventDefault(); cierra(); } };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => { if (e.target.closest('[data-a="cerrar"]')) cierra(); });
  });
}
