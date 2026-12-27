import{O as e,d as t}from"./three-DDHYs8re.js";var n={value:new e(1,1,1)},r=new Set,i=new e(1,1,1),a=new e;function o(e,t){e.userData.fillK=t,r.add(e),e.emissive.copy(n.value).multiplyScalar(t),u(e)}var s={value:0},c=`
#if NUM_DIR_LIGHTS > 0
  if (uPintura > 0.0) {
    float pNL = dot(geometryNormal, directionalLights[0].direction), pS = max(pNL, 0.0);
    float pQ = 0.5 * smoothstep(0.0, 0.14, pS) + 0.3 * smoothstep(0.4, 0.54, pS) + 0.2 * smoothstep(0.78, 0.9, pS);
    reflectedLight.directDiffuse *= mix(1.0, pQ / max(pS, 0.06), uPintura);
    float pF = 1.0 - saturate(dot(geometryNormal, geometryViewDir));
    reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * (pF * pF * pF * smoothstep(-0.25, 0.5, pNL) * 0.16 * uPintura);
  }
#endif`;function l(e){!e.uniforms.uPintura&&e.fragmentShader.includes(`#include <lights_fragment_end>`)&&(e.uniforms.uPintura=s,e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uPintura;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>`+c))}function u(e){if(e.userData.pintado||!e.isMeshStandardMaterial)return;e.userData.pintado=!0;let t=e.onBeforeCompile;e.onBeforeCompile=function(e,n){t?.call(this,e,n),l(e)};let n=e.customProgramCacheKey?.bind(e);e.customProgramCacheKey=()=>(n?n():``)+`|pintura`}var d=e=>e.replace(/varying vec2 v(Map|EmissiveMap)Uv;/g,`centroid varying vec2 v$1Uv;`),f=`
vec4 mzTex(sampler2D s, vec2 uv) {
  vec2 sz = vec2(textureSize(s, 0)), dx = dFdx(uv), dy = dFdy(uv);
  float l = 0.5 * log2(max(max(dot(dx * sz, dx * sz), dot(dy * sz, dy * sz)), 1e-8)), lmax = max(0., log2(sz.x) - 9.);
  float k = exp2(min(0., lmax - l));
  return textureGrad(s, uv, dx * k, dy * k);
}`,p=new WeakSet;function m(e){if(!e.map||p.has(e))return e;p.add(e);let n=e.onBeforeCompile;e.onBeforeCompile=function(e,r){n?.call(this,e,r),e.vertexShader=e.vertexShader.replace(`#include <uv_pars_vertex>`,d(t.uv_pars_vertex)),e.fragmentShader=e.fragmentShader.replace(`#include <uv_pars_fragment>`,d(t.uv_pars_fragment)).replace(`#include <common>`,`#include <common>`+f).replace(`#include <map_fragment>`,t.map_fragment).replace(`#include <emissivemap_fragment>`,t.emissivemap_fragment).replace(`texture2D( map, vMapUv )`,`mzTex( map, vMapUv )`).replace(`texture2D( emissiveMap, vEmissiveMapUv )`,`mzTex( emissiveMap, vEmissiveMapUv )`)};let r=e.customProgramCacheKey?.bind(e);return e.customProgramCacheKey=()=>(r?r():``)+`|nitido`,e.needsUpdate=!0,e}function h(e){n.value.copy(e||i),s.value=+!!e;for(let e of r)e.emissive.copy(n.value).multiplyScalar(e.userData.fillK)}var g=2.2;function _(e,t,n,r){e.copy(t.color).multiplyScalar(t.intensity).add(a.copy(n.color).multiplyScalar(n.intensity*.5)).multiplyScalar((1-.4*r)/g);let i=Math.max(e.r,e.g,e.b);return i>1&&e.multiplyScalar(1/i),e}var v=new e(`#ffb866`);function y(e,t){return t>.001&&e.add(a.copy(v).multiplyScalar(.7*t)),e}var b=`
uniform vec3 uCharFill;`,x=e=>{e.uniforms.uCharFill=n};export{l as a,x as c,y as i,h as n,m as o,o as r,_ as s,b as t};