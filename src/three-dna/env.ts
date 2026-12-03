/**
 * FAREWELL — DNA visual (port dari golden-dna-remotion v8.1, engine/core/env.js).
 * Lingkungan global bersama: arah matahari/bulan, warna, uniform G bersama
 * (dipegang lewat referensi oleh semua shader/material), dan angin.
 * LAPISAN DNA — domain-agnostik, jangan diubah per scene.
 */

import * as THREE from 'three';

const deg = Math.PI / 180;

export const SUN_ELEVATION = 42.0 * deg;
export const SUN_AZ_DIR = new THREE.Vector2(-0.74, 0.67).normalize();

export const sunDir = new THREE.Vector3(
  SUN_AZ_DIR.x * Math.cos(SUN_ELEVATION),
  Math.sin(SUN_ELEVATION),
  SUN_AZ_DIR.y * Math.cos(SUN_ELEVATION),
).normalize();

export const ENV = {
  sunDir,
  sunColor: new THREE.Color().setRGB(1.0, 0.94, 0.84),
  sunIntensity: 8.2,
  skySunIntensity: 16.5,
  envIntensity: 1.05,
  exposure: 0.95,
  fogDensity: 1.0,
  fogBase: 1.0,
  profileId: 'clearDay',
  profilePost: null as Record<string, number> | null,
};

/** Geser arah cahaya langit (matahari siang / bulan malam) di tempat. */
export function setCelestialDirection(elevRad: number, azX: number, azZ: number) {
  sunDir.set(azX * Math.cos(elevRad), Math.sin(elevRad), azZ * Math.cos(elevRad)).normalize();
  G.uSunDir.value.copy(sunDir);
  return sunDir;
}

export function setSunColorUniform() {
  G.uSunColor.value.set(ENV.sunColor.r, ENV.sunColor.g, ENV.sunColor.b).multiplyScalar(ENV.sunIntensity);
}

/** Uniform global yang DIPEgang lewat referensi oleh semua shader ter-patch. */
export const G = {
  uTime: { value: 0 },
  uWindDir: { value: new THREE.Vector2(0.86, 0.51).normalize() },
  uWindStrength: { value: 1.65 },
  uSunDir: { value: sunDir.clone() },
  uSunColor: { value: new THREE.Vector3(ENV.sunColor.r, ENV.sunColor.g, ENV.sunColor.b).multiplyScalar(ENV.sunIntensity) },
  uFrame: { value: 0 },
  uShot: { value: -1 },
  uStoryAnchor: { value: 0.0 },
};

/** GLSL angin bersama; butuh uniform uTime, uWindDir, uWindStrength (disuntik patch()). */
export const WIND_GLSL = /* glsl */ `
vec3 windOffset(vec3 wp, float flex){
  float t = uTime;
  vec2 wd = uWindDir;
  float gust = 0.55 + 0.45 * sin(t * 0.48 + dot(wp.xz, wd) * 0.065) * sin(t * 0.29 + wp.x * 0.025);
  float sway = sin(t * 1.55 + dot(wp.xz, vec2(0.14, 0.12))) * 0.65 + sin(t * 2.4 + wp.y * 0.42 + wp.x * 0.31) * 0.35;
  float flutter = sin(t * 7.6 + dot(wp, vec3(2.1, 1.7, 2.9))) * 0.28 + sin(t * 11.8 + dot(wp, vec3(3.7, 2.3, 1.9))) * 0.14;
  vec3 o;
  o.xz = wd * (sway * 0.075 + gust * 0.065) * flex;
  o.y = flutter * 0.022 * flex;
  o.xz += vec2(flutter * 0.018, -flutter * 0.014) * flex;
  return o * uWindStrength;
}
`;
