/**
 * FAREWELL — DNA visual (port dari golden-dna-remotion v8.1, engine/core/sky.js).
 * Langit physical single-scattering Rayleigh/Mie/ozone (gaya Nishita), awan
 * altocumulus yang diterangi melalui atmosfer, piringan matahari HDR,
 * malam: bintang + bulan berkawah, luar angkasa: nebula prosedural.
 * Dome mengikuti kamera aktif. LAPISAN DNA — jangan diubah per scene.
 */

import * as THREE from 'three';
import { NOISE } from './glsl';
import { G, ENV } from './env';

export const SKY_UNIFORMS = {
  uSunI: { value: ENV.skySunIntensity },
  uSunDisc: { value: 1.0 },
  uCloudCover: { value: 0.36 },
  uCloudOpacity: { value: 1.0 },
  uCloudScale: { value: 0.85 },
  uCloudOffset: { value: new THREE.Vector2(0, 0) },
  uGroundColor: { value: new THREE.Vector3(0.1, 0.1, 0.11) },
  uSkyTint: { value: new THREE.Vector3(1.0, 1.0, 1.0) },
  uNight: { value: 0.0 },
  uStars: { value: 0.0 },
  uMoonDisc: { value: 0.0 },
  uMoonColor: { value: new THREE.Vector3(0.72, 0.8, 1.0) },
  uNebula: { value: 0.0 },
};

export const SKY_GLSL = /* glsl */ `
${NOISE}
const float Re = 6360e3;
const float Ra = 6420e3;
const vec3 bR = vec3(5.802e-6, 13.558e-6, 33.1e-6);
const vec3 bO = vec3(0.650e-6, 1.881e-6, 0.085e-6);
const float bM = 11e-6;
const float Hr = 7994.0;
const float Hm = 1200.0;
const float gM = 0.78;

vec2 raySphere(vec3 ro, vec3 rd, float r){
  float b = dot(ro, rd); float c = dot(ro, ro) - r * r; float d = b * b - c;
  if (d < 0.0) return vec2(-1.0); d = sqrt(d); return vec2(-b - d, -b + d);
}
vec3 sunTransmittance(vec3 p, vec3 sun){
  vec2 t = raySphere(p, sun, Ra);
  float L = max(t.y, 0.0);
  float odR = 0.0, odM = 0.0;
  const int NL = 8;
  for (int j = 0; j < NL; j++){
    float s = (float(j) + 0.5) / float(NL);
    float tt = L * s * s; float dt = L * 2.0 * s / float(NL);
    float h = length(p + sun * tt) - Re;
    if (h < -50.0) return vec3(0.0);
    h = max(h, 0.0);
    odR += exp(-h / Hr) * dt; odM += exp(-h / Hm) * dt;
  }
  return exp(-(bR * odR + bO * odR * 2.0 + bM * 1.1 * odM));
}
vec3 atmosphere(vec3 dir, vec3 sun, float sunI, out vec3 transmit){
  vec3 ro = vec3(0.0, Re + 60.0, 0.0);
  vec2 t = raySphere(ro, dir, Ra);
  float L = t.y;
  vec2 tg = raySphere(ro, dir, Re);
  if (tg.x > 0.0) L = tg.x;
  const int N = 20;
  vec3 sumR = vec3(0.0), sumM = vec3(0.0);
  float odR = 0.0, odM = 0.0;
  for (int i = 0; i < N; i++){
    float s = (float(i) + 0.5) / float(N);
    float tt = L * s * s; float dt = L * 2.0 * s / float(N);
    vec3 p = ro + dir * tt;
    float h = max(length(p) - Re, 0.0);
    float hr = exp(-h / Hr) * dt; float hm = exp(-h / Hm) * dt;
    odR += hr; odM += hm;
    vec3 tl = sunTransmittance(p, sun);
    vec3 tv = exp(-(bR * odR + bO * odR * 2.0 + bM * 1.1 * odM));
    vec3 att = tl * tv;
    sumR += att * hr; sumM += att * hm;
  }
  transmit = exp(-(bR * odR + bO * odR * 2.0 + bM * 1.1 * odM));
  float mu = dot(dir, sun);
  float pR = 3.0 / (16.0 * 3.14159265) * (1.0 + mu * mu);
  float g2 = gM * gM;
  float pM = 3.0 / (8.0 * 3.14159265) * ((1.0 - g2) * (1.0 + mu * mu)) / ((2.0 + g2) * pow(1.0 + g2 - 2.0 * gM * mu, 1.5));
  return sunI * (sumR * bR * pR + sumM * bM * pM);
}

uniform float uNight;
uniform float uStars;
uniform float uMoonDisc;
uniform vec3 uMoonColor;
uniform float uNebula;

float starCell(vec3 d, float density, float sharp, float thr){
  vec3 sp = d * density;
  vec3 id = floor(sp);
  vec3 fr = fract(sp) - 0.5;
  float rnd = n_hash13(id);
  if (rnd < thr) return 0.0;
  vec3 off = vec3(n_hash13(id + 1.3), n_hash13(id + 2.7), n_hash13(id + 4.1)) - 0.5;
  vec2 q = fr.xy - off.xy * 0.6;
  float dist2 = dot(q, q) + (fr.z - off.z * 0.6) * (fr.z - off.z * 0.6) * 0.15;
  float mag = fract(rnd * 57.31);
  return exp(-dist2 * sharp) * (0.30 + 0.70 * mag);
}

vec3 nightStars(vec3 d, float time){
  float horizonMask = smoothstep(-0.02, 0.14, d.y);
  float s = 0.0;
  s += starCell(d, 340.0, 160.0, 0.9855) * 1.15;
  s += starCell(d + 4.7, 260.0, 130.0, 0.9795) * 1.7;
  s += starCell(d - 2.3, 105.0, 220.0, 0.9725) * 3.2;
  float twinkle = 0.82 + 0.18 * sin(time * 2.1 + n_hash13(floor(d * 46.0)) * 40.0);
  return vec3(0.82, 0.90, 1.10) * s * horizonMask * twinkle;
}

vec3 moonDisc(vec3 d, vec3 moonDir, float time){
  float cosA = dot(d, moonDir);
  float ang = acos(clamp(cosA, -1.0, 1.0));
  float R = 0.017;
  vec3 col = vec3(0.0);
  if (ang < R * 1.05) {
    float m = 1.0 - smoothstep(R * 0.96, R, ang);
    float r = clamp(ang / R, 0.0, 1.0);
    float limb = 1.0 - 0.42 * (1.0 - sqrt(max(1.0 - r * r, 0.0)));
    float crat = n_fbm3(d * 240.0, 3) * 0.5 + 0.5;
    float mare = smoothstep(0.52, 0.78, n_fbm3(d * 60.0 + 9.0, 3) * 0.5 + 0.5) * 0.35;
    vec3 surface = uMoonColor * (0.62 + 0.38 * crat) * (1.0 - mare);
    col += surface * m * limb * 11.0;
  }
  col += uMoonColor * exp(-ang * 42.0) * 0.55;
  col += uMoonColor * exp(-ang * 8.5) * 0.085;
  return col;
}

vec3 spaceColor(vec3 d, vec3 sun, float sunI, float disc, float time){
  vec3 col = vec3(0.0045, 0.0065, 0.013);
  vec3 q = d * 2.35;
  float n1 = n_fbm3(q + vec3(3.1, 0.0, 7.7), 4);
  float n2 = n_fbm3(q * 1.83 - vec3(1.3, 5.2, 0.0), 4);
  float neb = smoothstep(0.34, 0.74, n1) * smoothstep(0.28, 0.68, n2 * 0.75 + 0.25);
  vec3 nebA = vec3(0.30, 0.11, 0.38);
  vec3 nebB = vec3(0.06, 0.20, 0.30);
  col += mix(nebB, nebA, clamp(n2 * 0.8 + 0.3, 0.0, 1.0)) * neb * 2.1;
  col *= 1.0 - 0.45 * smoothstep(0.48, 0.88, n_fbm3(q * 3.1 + 11.0, 4));
  float band = exp(-pow(d.y * 2.4 + 0.25 * d.x - 0.18, 2.0) * 9.0);
  col += vec3(0.10, 0.11, 0.16) * band * 0.55;
  col += nightStars(d, time) * 1.6;
  col += starCell(d * 1.0 + 13.7, 420.0, 260.0, 0.955) * vec3(1.0, 1.0, 1.05) * 1.4;
  float cosA = dot(d, sun);
  float ang = acos(clamp(cosA, -1.0, 1.0));
  float R = 0.006;
  if (disc > 0.0) {
    float m = 1.0 - smoothstep(R * 0.9, R, ang);
    col += vec3(1.0, 0.98, 0.94) * m * sunI * 260.0 * disc;
    col += vec3(1.0, 0.99, 0.95) * exp(-ang * 90.0) * sunI * 0.28 * disc;
  }
  return col;
}

uniform float uCloudCover;
uniform float uCloudOpacity;
uniform float uCloudScale;
uniform vec2 uCloudOffset;

float cloudDensity(vec2 p){
  vec2 q = p * uCloudScale;
  float cov = n_fbm(q * vec2(0.16, 0.28) + 2.0, 4) * 0.5 + 0.5;
  cov = smoothstep(1.0 - uCloudCover - 0.12, 1.0 - uCloudCover + 0.28, cov);
  vec2 w = vec2(n_snoise(q * 0.8 + 5.2), n_snoise(q * 0.8 + 1.3)) * 0.22;
  vec2 c1 = n_worley(q * 2.4 + w * 2.0);
  float puff = 1.0 - c1.x * 1.2;
  vec2 c2 = n_worley(q * 6.3 + w * 5.0 + 9.0);
  puff = puff * 0.72 + (1.0 - c2.x) * 0.38;
  float detail = n_fbm(q * 11.0 + w * 4.0, 2) * 0.12;
  float d = cov * (puff + detail) - 0.36;
  return clamp(d * 2.6, 0.0, 1.0);
}

vec3 skyColor(vec3 dir, vec3 sun, float sunI, float disc){
  vec3 d = dir;
  float below = smoothstep(0.0, -0.08, d.y);
  d.y = max(d.y, 0.0005);
  d = normalize(d);
  vec3 tr;
  vec3 col = atmosphere(d, sun, sunI, tr);
  vec3 sunCol = sunTransmittance(vec3(0.0, Re + 60.0, 0.0), sun);

  float cosA = dot(d, sun);
  float ang = acos(clamp(cosA, -1.0, 1.0));
  float R = 0.0095;
  if (disc > 0.0) {
    float m = 1.0 - smoothstep(R * 0.92, R, ang);
    float r = clamp(ang / R, 0.0, 1.0);
    float limb = 1.0 - 0.6 * (1.0 - sqrt(max(1.0 - r * r, 0.0)));
    col += sunCol * m * limb * sunI * 700.0 * disc;
    col += sunCol * sunI * 0.9 * exp(-ang * 60.0) * disc;
  }

  if (dir.y > 0.003) {
    float Hc = 2600.0;
    float tc = Hc / d.y;
    vec2 cp = (d.xz * tc) / 1000.0 + uCloudOffset;
    float den = cloudDensity(cp);
    if (den > 0.001) {
      vec2 sd = normalize(sun.xz + 1e-5);
      float od = cloudDensity(cp + sd * 0.06) * 0.6 + cloudDensity(cp + sd * 0.16) * 1.0
               + cloudDensity(cp + sd * 0.34) * 1.0 + cloudDensity(cp + sd * 0.65) * 0.8;
      float shadow = exp(-od * 1.15);
      vec3 sunAtCloud = sunTransmittance(vec3(0.0, Re + Hc, 0.0), sun) * vec3(1.0, 0.84, 0.64);
      float mu = dot(d, sun);
      float g1 = 0.65, g2 = -0.2;
      float hg1 = (1.0 - g1*g1) / pow(1.0 + g1*g1 - 2.0*g1*mu, 1.5);
      float hg2 = (1.0 - g2*g2) / pow(1.0 + g2*g2 - 2.0*g2*mu, 1.5);
      float phase = mix(hg2, hg1, 0.5) / 12.566;
      float powder = 1.0 - exp(-den * 3.0);
      vec3 lit = sunAtCloud * sunI * 0.16 * (phase * 7.0 + 0.3) * (shadow * 0.9 + 0.1) * (0.4 + 0.6 * powder);
      lit += sunAtCloud * sunI * 0.1 * pow(max(mu, 0.0), 10.0) * (1.0 - den) * 3.0;
      vec3 trz;
      vec3 zen = atmosphere(vec3(0.0, 1.0, 0.0), sun, sunI, trz);
      vec3 amb = zen * 0.95 + col * 0.2;
      vec3 ccol = lit + amb * (0.35 + 0.5 * (1.0 - den));
      float alpha = smoothstep(0.0, 0.55, den) * uCloudOpacity;
      float fade = exp(-tc / 52000.0);
      alpha *= smoothstep(0.003, 0.06, d.y);
      ccol = mix(col, ccol, fade);
      col = mix(col, ccol, alpha);
    }
  }
  col = mix(col, col * 0.55 + vec3(0.0), below);
  return col;
}
`;

export function createSky() {
  const geo = new THREE.SphereGeometry(4800, 48, 24);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uSunDir: G.uSunDir,
      uTime: G.uTime,
      ...SKY_UNIFORMS,
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){
        vDir = normalize(position);
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * p;
        gl_Position.z = gl_Position.w * 0.99999;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      uniform float uTime;
      uniform float uSunI;
      uniform float uSunDisc;
      uniform vec3 uSkyTint;
      varying vec3 vDir;
      ${SKY_GLSL}
      void main(){
        vec3 d = normalize(vDir);
        vec3 c;
        if (uNebula > 0.001) {
          c = spaceColor(d, normalize(uSunDir), uSunI, uSunDisc, uTime);
        } else {
          c = skyColor(d, normalize(uSunDir), uSunI, uSunDisc) * uSkyTint;
          if (uNight > 0.001) {
            vec3 nightZenith = vec3(0.010, 0.020, 0.052);
            vec3 nightHorizon = vec3(0.048, 0.078, 0.150);
            float hmix = pow(1.0 - clamp(d.y, 0.0, 1.0), 2.4);
            vec3 night = mix(nightZenith, nightHorizon, hmix);
            c = mix(c, night, uNight);
            c += nightStars(d, uTime) * uStars;
            c += moonDisc(d, normalize(uSunDir), uTime) * uMoonDisc;
          }
        }
        gl_FragColor = vec4(c, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: true,
    fog: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'sky';
  mesh.frustumCulled = false;
  mesh.renderOrder = 1000;
  mesh.onBeforeRender = (_r, _s, cam) => {
    mesh.position.copy(cam.position);
    mesh.updateMatrixWorld();
  };
  return mesh;
}
