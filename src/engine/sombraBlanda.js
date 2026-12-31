// EL BORDE DE LAS SOMBRAS DEL SOL EN EL ORDENADOR, SUAVE Y GRADUAL (31 dic 2026; el autor: «Todas las sombras que sean suaves y graduales»). El filtro de three.js deja un borde de
// dieciséis centímetros, igual al pie del muro que a diez metros: una raya. Aquí el borde se abre según lo lejos que está lo que da la sombra: estrecho donde el muro toca el suelo y de
// más de un metro donde cae lo de arriba, como en el móvil (pelota/oclusion.js, SombraSol). Se miran los 36 puntos del mapa que rodean a cada uno, con un peso que se apaga poco a poco
// hacia fuera: sin grano ni escalones. Y doce de ellos —uno por fila y por columna, dos veces— dicen antes si hay algo que mirar: casi toda la imagen, toda al sol o toda a la sombra, se queda en esos doce.
// shadow.radius: cuánto se abre, 1 / (lo que hay que alejarse para el borde más ancho, en largos de la cámara de la sombra). Solo Herri Pilota. tools/prueba-sombras.mjs (S6)
import * as THREE from 'three';
import { PILOTA } from '../util/clave.js';

const FILTRO = `
	float faltaSol( sampler2D mapa, vec2 lado, vec2 punto, vec2 aqui, float z, vec2 sube ) { return z + dot( sube, punto - aqui ) - unpackRGBAToDepth( texture2D( mapa, ( punto + 0.5 ) / lado ) ); }
	float sombraBlanda( sampler2D mapa, vec2 lado, vec3 p, vec3 dX, vec3 dY, float abre ) {
		// (lo que sube la superficie de un punto del mapa al de al lado: sin contarlo, una cuesta se daría sombra a sí misma)
		float det = dX.x * dY.y - dX.y * dY.x; vec2 sube = abs( det ) < 1e-16 ? vec2( 0.0 ) : clamp( vec2( dY.y * dX.z - dX.y * dY.z, dX.x * dY.z - dY.x * dX.z ) / det / lado, -0.0009, 0.0009 );
		vec2 t = p.xy * lado - 0.5, b = floor( t * 0.5 ) - 2.0; ivec2 pares[6] = ivec2[6]( ivec2( 3, 2 ), ivec2( 0, 5 ), ivec2( 4, 1 ), ivec2( 1, 4 ), ivec2( 5, 0 ), ivec2( 2, 3 ) ); float n = 0.0;
		for ( int k = 0; k < 6; k ++ ) n += step( 0.0, faltaSol( mapa, lado, ( b + vec2( k, pares[k].x ) ) * 2.0, t, p.z, sube ) ) + step( 0.0, faltaSol( mapa, lado, ( b + vec2( k, pares[k].y ) ) * 2.0, t, p.z, sube ) );
		if ( n < 0.5 ) return 1.0; if ( n > 11.5 ) return 0.0;
		// (el borde ancho: seis por seis, saltando uno de cada dos; y, de paso, lo lejos que está lo que tapa)
		float ancho = 0.0, pa = 0.0, lejos = 0.0;
		for ( int j = 0; j < 6; j ++ ) for ( int i = 0; i < 6; i ++ ) { vec2 u = ( b + vec2( i, j ) ) * 2.0, d = ( u - t ) / 6.0, a = max( 1.0 - d * d, 0.0 ); a *= a; float w = a.x * a.y, f = faltaSol( mapa, lado, u, t, p.z, sube ), tapa = step( 0.0, f ); pa += w; ancho += w * tapa; lejos += w * tapa * f; }
		float abierto = clamp( lejos / max( ancho, 1e-5 ) * abre, 0.0, 1.0 ); ancho /= pa; if ( abierto > 0.999 ) return 1.0 - ancho;
		// (y de cerca, los dos estrechos, con todos los puntos)
		float medio = 0.0, justo = 0.0, pm = 0.0, pj = 0.0; b = floor( t ) - 2.0;
		for ( int j = 0; j < 6; j ++ ) for ( int i = 0; i < 6; i ++ ) { vec2 u = b + vec2( i, j ), d = u - t, a = max( 1.0 - d * d / 9.0, 0.0 ), c = max( 1.0 - d * d / 2.9, 0.0 ); a *= a; c *= c; float wm = a.x * a.y, wj = c.x * c.y, tapa = step( 0.0, faltaSol( mapa, lado, u, t, p.z, sube ) ); pm += wm; pj += wj; medio += wm * tapa; justo += wj * tapa; }
		medio /= pm; return 1.0 - ( abierto < 0.5 ? mix( justo / pj, medio, abierto * 2.0 ) : mix( medio, ancho, abierto * 2.0 - 1.0 ) );
	}
`;
if (PILOTA) { const K = THREE.ShaderChunk, cambia = (de, a) => { if (K.shadowmap_pars_fragment.split(de).length !== 2) throw new Error('sombraBlanda: el filtro de three.js ha cambiado'); K.shadowmap_pars_fragment = K.shadowmap_pars_fragment.replace(de, a); };
  const t = K.shadowmap_pars_fragment, i = t.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), j = t.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', i);
  if (i > 0 && j > i) cambia(t.slice(i, j), '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n\t\t\tshadow = sombraBlanda( shadowMap, shadowMapSize, shadowCoord.xyz, dX, dY, shadowRadius );\n\t\t');
  cambia('shadowCoord.z += shadowBias;', 'shadowCoord.z += shadowBias; vec3 dX = dFdx( shadowCoord.xyz ), dY = dFdy( shadowCoord.xyz );');
  cambia('float getShadow( sampler2D shadowMap, vec2 shadowMapSize', FILTRO + '\tfloat getShadow( sampler2D shadowMap, vec2 shadowMapSize'); }
