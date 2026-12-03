/**
 * FAREWELL — DNA visual (port dari golden-dna-remotion v8.1, engine/core/fog.js).
 * Aerial perspective + kabut ketinggian, di-patch ke DALAM shader material mana
 * pun (aktif via scene.fog = FogExp2). God rays terlihat konsisten.
 * Volume ambient (IBL attenuation) untuk interior. LAPISAN DNA.
 */

import * as THREE from 'three';
import { sunDir } from './env';

export interface FogParamsShape {
  heightFalloff: number;
  groundDensity: number;
  airDensity: number;
  sunGlowColor: number[];
  sunGlowStrength: number;
  mieG: number;
}

export const FOG_BASELINE = Object.freeze({
  heightFalloff: 65.0,
  groundDensity: 0.00042,
  airDensity: 0.00026,
  sunGlowColor: [1.0, 0.92, 0.78],
  sunGlowStrength: 0.42,
  mieG: 0.76,
} as FogParamsShape);

export const FOG_PARAMS: FogParamsShape = { ...FOG_BASELINE };

function f(x: number) {
  return Number(x).toFixed(6);
}

interface AmbientVolume {
  min: [number, number, number];
  max: [number, number, number];
  tint: [number, number, number];
  soft?: number;
}

let AMBIENT_VOLUMES: AmbientVolume[] = [];
export function setAmbientVolumes(list: AmbientVolume[]) {
  AMBIENT_VOLUMES = list.slice(0, 48);
  installFog();
}
export function clearAmbientVolumes() {
  if (AMBIENT_VOLUMES.length) {
    AMBIENT_VOLUMES = [];
    installFog();
  }
}
export function getAmbientVolumes() {
  return AMBIENT_VOLUMES.slice();
}

export function setFogProfile(patch: Partial<FogParamsShape> = {}) {
  Object.assign(FOG_PARAMS, FOG_BASELINE);
  FOG_PARAMS.sunGlowColor = FOG_BASELINE.sunGlowColor.slice();
  for (const k of Object.keys(FOG_BASELINE) as (keyof FogParamsShape)[]) {
    if (patch[k] !== undefined) FOG_PARAMS[k] = patch[k] as never;
  }
  installFog();
}
export function getFogParams() {
  return { ...FOG_PARAMS };
}

function ambientGLSL() {
  const V = AMBIENT_VOLUMES;
  if (!V.length) return 'vec3 ambientVolume(vec3 p){ return vec3(1.0); }';
  const v3 = (a: number[]) => `vec3(${f(a[0])}, ${f(a[1])}, ${f(a[2])})`;
  return `
  const int NAV = ${V.length};
  const vec3 AV_MIN[NAV] = vec3[](${V.map((v) => v3(v.min)).join(', ')});
  const vec3 AV_MAX[NAV] = vec3[](${V.map((v) => v3(v.max)).join(', ')});
  const vec4 AV_VAL[NAV] = vec4[](${V.map((v) => `vec4(${f(v.tint[0])}, ${f(v.tint[1])}, ${f(v.tint[2])}, ${f(v.soft ?? 0.5)})`).join(', ')});
  vec3 ambientVolume(vec3 p){
    vec3 r = vec3(1.0);
    for (int i = 0; i < NAV; i++){
      vec3 c = (AV_MIN[i] + AV_MAX[i]) * 0.5;
      vec3 h = (AV_MAX[i] - AV_MIN[i]) * 0.5;
      vec3 q = abs(p - c) - h;
      float sd = length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
      float w = 1.0 - smoothstep(-AV_VAL[i].w, AV_VAL[i].w, sd);
      r *= mix(vec3(1.0), AV_VAL[i].rgb, w);
    }
    return r;
  }`;
}

const LIGHTS_MAPS_ORIG = THREE.ShaderChunk.lights_fragment_maps;
// PCF stabil secara temporal: rotasi Vogel diganti tetap (anti kedip saat kamera bergerak).
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment
  .split('float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;')
  .join('float phi = 0.785;');

let _installed = false;

export function installFog() {
  _installed = true;
  const s = sunDir;
  const P = FOG_PARAMS;
  THREE.ShaderChunk.fog_pars_vertex = /* glsl */ `
#ifdef USE_FOG
  varying vec3 vFogWorldPos;
#endif
`;
  THREE.ShaderChunk.fog_vertex = /* glsl */ `
#ifdef USE_FOG
  {
    vec4 _fw = vec4( transformed, 1.0 );
    #ifdef USE_BATCHING
      _fw = batchingMatrix * _fw;
    #endif
    #ifdef USE_INSTANCING
      _fw = instanceMatrix * _fw;
    #endif
    _fw = modelMatrix * _fw;
    vFogWorldPos = _fw.xyz;
  }
#endif
`;
  THREE.ShaderChunk.fog_pars_fragment = /* glsl */ `
#ifdef USE_FOG
  uniform vec3 fogColor;
  varying vec3 vFogWorldPos;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
  ${ambientGLSL()}
  vec3 applyAerial(vec3 col, vec3 wpos, vec3 camPos, float densMul){
    const vec3 SUN = vec3(${f(s.x)}, ${f(s.y)}, ${f(s.z)});
    const float H = ${f(P.heightFalloff)};
    const float D0 = ${f(P.groundDensity)};
    const float DA = ${f(P.airDensity)};
    vec3 V = wpos - camPos;
    float dist = length(V);
    vec3 dir = V / max(dist, 1e-4);
    float y0 = camPos.y;
    float dy = V.y;
    float hfac = abs(dy) > 0.01 ? (exp(-max(y0, -5.0) / H) - exp(-max(y0 + dy, -5.0) / H)) * H / dy : exp(-max(y0, -5.0) / H);
    float od = (D0 * hfac + DA) * dist * densMul;
    float T = exp(-od);
    float mu = dot(dir, SUN);
    const float g = ${f(P.mieG)};
    float hg = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * mu, 1.5) / 12.566;
    vec3 sunGlow = vec3(${f(P.sunGlowColor[0])}, ${f(P.sunGlowColor[1])}, ${f(P.sunGlowColor[2])}) * ${f(P.sunGlowStrength)};
    float toward = pow(max(mu, 0.0) * 0.5 + 0.5, 3.0);
    vec3 amb = mix(fogColor, fogColor * vec3(1.55, 1.12, 0.72), toward);
    vec3 inscatter = amb + sunGlow * min(hg * 4.0, 1.6) * (0.55 + 0.45 * smoothstep(300.0, 3000.0, dist));
    inscatter *= (ambientVolume(camPos) + ambientVolume(wpos)) * 0.5;
    return col * T + inscatter * (1.0 - T);
  }
#endif
`;
  THREE.ShaderChunk.lights_fragment_maps = LIGHTS_MAPS_ORIG + /* glsl */ `
#ifdef USE_FOG
  {
    vec3 _av = ambientVolume(vFogWorldPos);
    #if defined( RE_IndirectDiffuse )
      iblIrradiance *= _av;
      irradiance *= _av;
    #endif
    #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
      radiance *= _av;
      #ifdef USE_CLEARCOAT
        clearcoatRadiance *= _av;
      #endif
    #endif
  }
#endif
`;
  THREE.ShaderChunk.fog_fragment = /* glsl */ `
#ifdef USE_FOG
  #ifdef FOG_EXP2
    gl_FragColor.rgb = applyAerial(gl_FragColor.rgb, vFogWorldPos, cameraPosition, fogDensity);
  #else
    gl_FragColor.rgb = applyAerial(gl_FragColor.rgb, vFogWorldPos, cameraPosition, 1.0);
  #endif
#endif
`;
}

/** Pastikan patch terpasang (idempotent) — panggil sebelum material pertama dikompilasi. */
export function ensureFogInstalled() {
  if (!_installed) installFog();
}

/** GLSL aerial untuk ShaderMaterial custom (langit, air...). */
export function aerialGLSL() {
  return THREE.ShaderChunk.fog_pars_fragment;
}
