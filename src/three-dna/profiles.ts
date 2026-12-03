/**
 * FAREWELL — DNA visual (port dari golden-dna-remotion v8.1, engine/core/profiles.js)
 * + profil khas FAREWELL untuk tiap dunia.
 * Satu profil = satu sumber kebenaran: arah/warna matahari, uniform langit, IBL,
 * fill hemisphere, konstanta aerial, warna kabut, dan default post.
 * LAPISAN DNA — profil dunia baru ditambah di sini.
 */

import * as THREE from 'three';
import { ENV, G, sunDir, setCelestialDirection, setSunColorUniform } from './env';
import { SKY_UNIFORMS } from './sky';
import { setFogProfile, clearAmbientVolumes } from './fog';

const deg = Math.PI / 180;

const SKY_BASELINE = Object.freeze({
  uSunI: 16.5, uSunDisc: 1, uCloudCover: 0.36, uCloudOpacity: 1.0,
  night: 0, stars: 0, moonDisc: 0, nebula: 0,
});

export interface ProfileDef {
  id: string;
  label: string;
  sun: { elevDeg: number; az: [number, number]; color: [number, number, number]; intensity: number };
  skySunIntensity: number;
  envIntensity: number;
  hemi: { sky: [number, number, number]; ground: [number, number, number]; intensity: number };
  fog: { color: [number, number, number]; base: number; params?: Record<string, number | number[]> };
  sky: {
    cloudCover?: number; cloudOpacity?: number; skyTint?: [number, number, number];
    night?: number; stars?: number; moonDisc?: number; moonColor?: [number, number, number];
    nebula?: number; sunDisc?: number;
  };
  post: Record<string, number>;
}

export const PROFILES: Record<string, ProfileDef> = {
  /* ══ Profil asli golden-dna ══ */
  clearDay: {
    id: 'clearDay',
    label: 'Clear Day',
    sun: { elevDeg: 42.0, az: [-0.74, 0.67], color: [1.0, 0.94, 0.84], intensity: 8.2 },
    skySunIntensity: 16.5,
    envIntensity: 1.05,
    hemi: { sky: [0.5, 0.58, 0.72], ground: [0.3, 0.3, 0.3], intensity: 0.0 },
    fog: { color: [0.45, 0.65, 0.9], base: 1.0, params: {} },
    sky: { cloudCover: 0.36, cloudOpacity: 1.0, skyTint: [1, 1, 1], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 1 },
    post: { exposure: 0.95 },
  },
  cityDay: {
    id: 'cityDay',
    label: 'City Day',
    sun: { elevDeg: 38.0, az: [-0.52, 0.42], color: [1.0, 0.95, 0.86], intensity: 7.6 },
    skySunIntensity: 15.0,
    envIntensity: 1.0,
    hemi: { sky: [0.52, 0.6, 0.74], ground: [0.3, 0.3, 0.3], intensity: 0.5 },
    fog: { color: [0.5, 0.66, 0.88], base: 0.55, params: { groundDensity: 0.0003, airDensity: 0.00022, sunGlowStrength: 0.32, heightFalloff: 60 } },
    sky: { cloudCover: 0.42, cloudOpacity: 0.9, skyTint: [1, 1, 1], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 1 },
    post: { exposure: 1.02, bloom: 0.055, bloomRadius: 0.85, bloomThreshold: 0.0, saturation: 1.05, contrast: 1.04, highlightWarmth: 0.12 },
  },
  cityNight: {
    id: 'cityNight',
    label: 'City Night',
    sun: { elevDeg: 48.0, az: [-0.45, 0.55], color: [0.62, 0.72, 1.0], intensity: 2.4 },
    skySunIntensity: 1.2,
    envIntensity: 0.82,
    hemi: { sky: [0.22, 0.3, 0.48], ground: [0.1, 0.085, 0.07], intensity: 1.0 },
    fog: { color: [0.038, 0.06, 0.11], base: 0.55, params: { heightFalloff: 55, groundDensity: 0.00032, airDensity: 0.00022, sunGlowColor: [0.45, 0.58, 0.85], sunGlowStrength: 0.22, mieG: 0.7 } },
    sky: { cloudCover: 0.3, cloudOpacity: 0.4, skyTint: [1, 1, 1], night: 1.0, stars: 0.9, moonDisc: 1.0, moonColor: [0.72, 0.8, 1.0], nebula: 0, sunDisc: 0 },
    post: { exposure: 1.38, bloom: 0.09, bloomRadius: 1.0, bloomThreshold: 1.35, saturation: 1.06, contrast: 1.06, highlightWarmth: 0.12, vignette: 0.34 },
  },
  deepNight: {
    id: 'deepNight',
    label: 'Deep Night',
    sun: { elevDeg: 55.0, az: [-0.3, 0.62], color: [0.56, 0.68, 1.0], intensity: 2.1 },
    skySunIntensity: 1.0,
    envIntensity: 0.72,
    hemi: { sky: [0.18, 0.25, 0.42], ground: [0.08, 0.07, 0.06], intensity: 1.0 },
    fog: { color: [0.028, 0.045, 0.09], base: 0.46, params: { heightFalloff: 55, groundDensity: 0.00032, airDensity: 0.00022, sunGlowColor: [0.42, 0.55, 0.85], sunGlowStrength: 0.18, mieG: 0.7 } },
    sky: { cloudCover: 0.24, cloudOpacity: 0.32, skyTint: [1, 1, 1], night: 1.0, stars: 1.0, moonDisc: 1.0, moonColor: [0.7, 0.78, 1.0], nebula: 0, sunDisc: 0 },
    post: { exposure: 1.5, bloom: 0.09, bloomRadius: 1.05, bloomThreshold: 1.3, saturation: 1.03, contrast: 1.07, highlightWarmth: 0.04, vignette: 0.36 },
  },
  blueHour: {
    id: 'blueHour',
    label: 'Blue Hour',
    sun: { elevDeg: 26.0, az: [-0.55, 0.5], color: [0.58, 0.7, 1.0], intensity: 1.5 },
    skySunIntensity: 2.2,
    envIntensity: 0.7,
    hemi: { sky: [0.16, 0.22, 0.38], ground: [0.06, 0.07, 0.1], intensity: 0.6 },
    fog: { color: [0.07, 0.1, 0.17], base: 0.55, params: { heightFalloff: 58, groundDensity: 0.00034, airDensity: 0.00024, sunGlowColor: [0.55, 0.62, 0.85], sunGlowStrength: 0.22, mieG: 0.72 } },
    sky: { cloudCover: 0.34, cloudOpacity: 0.5, skyTint: [1, 1, 1], night: 0.62, stars: 0.45, moonDisc: 0.4, moonColor: [0.72, 0.8, 1.0], nebula: 0, sunDisc: 0 },
    post: { exposure: 1.22, bloom: 0.09, bloomRadius: 0.95, bloomThreshold: 1.0, saturation: 1.05, contrast: 1.05, highlightWarmth: 0.0 },
  },
  ruralMorning: {
    id: 'ruralMorning',
    label: 'Rural Morning',
    sun: { elevDeg: 16.0, az: [-0.62, 0.5], color: [1.0, 0.86, 0.66], intensity: 7.0 },
    skySunIntensity: 13.0,
    envIntensity: 0.95,
    hemi: { sky: [0.5, 0.58, 0.72], ground: [0.3, 0.26, 0.22], intensity: 0.5 },
    fog: { color: [0.7, 0.73, 0.68], base: 0.55, params: { heightFalloff: 58, groundDensity: 0.00034, airDensity: 0.0002, sunGlowColor: [1.0, 0.8, 0.55], sunGlowStrength: 0.45, mieG: 0.8 } },
    sky: { cloudCover: 0.5, cloudOpacity: 0.85, skyTint: [1, 1, 1], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 1 },
    post: { exposure: 1.0, bloom: 0.05, bloomRadius: 0.85, bloomThreshold: 0.0, saturation: 1.04, contrast: 1.03, highlightWarmth: 0.22 },
  },
  mountainAfternoon: {
    id: 'mountainAfternoon',
    label: 'Mountain Afternoon',
    sun: { elevDeg: 34.0, az: [-0.55, -0.45], color: [1.0, 0.95, 0.85], intensity: 7.8 },
    skySunIntensity: 15.0,
    envIntensity: 1.0,
    hemi: { sky: [0.5, 0.58, 0.72], ground: [0.28, 0.28, 0.27], intensity: 0.45 },
    fog: { color: [0.5, 0.66, 0.88], base: 0.55, params: { heightFalloff: 62, groundDensity: 0.00036, airDensity: 0.0002, sunGlowColor: [1.0, 0.9, 0.72], sunGlowStrength: 0.38, mieG: 0.76 } },
    sky: { cloudCover: 0.4, cloudOpacity: 0.9, skyTint: [1, 1, 1], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 1 },
    post: { exposure: 1.0, bloom: 0.055, bloomRadius: 0.85, bloomThreshold: 0.0, saturation: 1.05, contrast: 1.04, highlightWarmth: 0.14 },
  },
  goldenHour: {
    id: 'goldenHour',
    label: 'Golden Hour',
    sun: { elevDeg: 8.0, az: [-0.7, 0.55], color: [1.0, 0.72, 0.45], intensity: 6.5 },
    skySunIntensity: 12.0,
    envIntensity: 0.9,
    hemi: { sky: [0.55, 0.45, 0.4], ground: [0.3, 0.24, 0.2], intensity: 0.5 },
    fog: { color: [0.8, 0.62, 0.44], base: 0.85, params: { heightFalloff: 55, groundDensity: 0.00046, airDensity: 0.00032, sunGlowColor: [1.0, 0.62, 0.3], sunGlowStrength: 0.62, mieG: 0.82 } },
    sky: { cloudCover: 0.45, cloudOpacity: 0.9, skyTint: [1.02, 0.98, 0.95], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 1 },
    post: { exposure: 1.0, bloom: 0.07, bloomRadius: 0.9, bloomThreshold: 0.0, saturation: 1.06, contrast: 1.04, highlightWarmth: 0.3 },
  },
  sunset: {
    id: 'sunset',
    label: 'Sunset',
    sun: { elevDeg: 2.5, az: [-0.72, 0.52], color: [1.0, 0.55, 0.3], intensity: 5.5 },
    skySunIntensity: 10.0,
    envIntensity: 0.85,
    hemi: { sky: [0.55, 0.38, 0.36], ground: [0.28, 0.2, 0.18], intensity: 0.5 },
    fog: { color: [0.75, 0.48, 0.36], base: 0.8, params: { heightFalloff: 52, groundDensity: 0.00044, airDensity: 0.0003, sunGlowColor: [1.0, 0.5, 0.22], sunGlowStrength: 0.7, mieG: 0.84 } },
    sky: { cloudCover: 0.5, cloudOpacity: 0.95, skyTint: [1.04, 0.96, 0.93], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 1 },
    post: { exposure: 1.0, bloom: 0.08, bloomRadius: 0.9, bloomThreshold: 0.0, saturation: 1.08, contrast: 1.05, highlightWarmth: 0.34 },
  },
  interior: {
    id: 'interior',
    label: 'Interior / Studio',
    sun: { elevDeg: 45.0, az: [0.3, 0.6], color: [1.0, 0.97, 0.92], intensity: 5.0 },
    skySunIntensity: 6.0,
    envIntensity: 0.85,
    hemi: { sky: [0.62, 0.64, 0.68], ground: [0.35, 0.34, 0.33], intensity: 0.7 },
    fog: { color: [0.42, 0.44, 0.48], base: 0.15, params: {} },
    sky: { cloudCover: 0.2, cloudOpacity: 0.3, skyTint: [1, 1, 1], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 1 },
    post: { exposure: 1.0, bloom: 0.05, bloomRadius: 0.8, bloomThreshold: 0.0, saturation: 1.02, contrast: 1.03, highlightWarmth: 0.04 },
  },
  space: {
    id: 'space',
    label: 'Deep Space',
    sun: { elevDeg: 26.0, az: [0.62, 0.55], color: [1.0, 0.97, 0.92], intensity: 6.5 },
    skySunIntensity: 30.0,
    envIntensity: 0.55,
    hemi: { sky: [0.14, 0.16, 0.24], ground: [0.05, 0.06, 0.09], intensity: 0.35 },
    fog: { color: [0.0, 0.0, 0.0], base: 0.0, params: { groundDensity: 0.0, airDensity: 0.0, sunGlowStrength: 0.0 } },
    sky: { cloudCover: 0.0, cloudOpacity: 0.0, skyTint: [1, 1, 1], night: 0, stars: 1.0, moonDisc: 0, nebula: 1.0, sunDisc: 1 },
    post: { exposure: 1.2, bloom: 0.08, bloomRadius: 0.9, bloomThreshold: 1.25, saturation: 1.05, contrast: 1.08, highlightWarmth: 0.0 },
  },

  /* ══ Profil khas FAREWELL (satu per dunia + lobby + ruang rahasia) ══ */

  // Sakura Memory Garden — senja jepang lembut, matahari hampir terbenam.
  sakuraSunset: {
    id: 'sakuraSunset',
    label: 'Sakura Sunset',
    sun: { elevDeg: 9.0, az: [-0.30, -0.95], color: [1.0, 0.62, 0.4], intensity: 5.8 },
    skySunIntensity: 13.5,
    envIntensity: 0.98,
    hemi: { sky: [0.5, 0.4, 0.44], ground: [0.26, 0.2, 0.2], intensity: 0.55 },
    fog: { color: [0.72, 0.5, 0.46], base: 0.7, params: { heightFalloff: 55, groundDensity: 0.0058, airDensity: 0.0042, sunGlowColor: [1.0, 0.56, 0.3], sunGlowStrength: 0.62, mieG: 0.8 } },
    sky: { cloudCover: 0.3, cloudOpacity: 0.85, skyTint: [1.05, 0.98, 0.96], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 1 },
    post: { exposure: 1.06, bloom: 0.13, bloomRadius: 0.95, bloomThreshold: 0.0, saturation: 1.16, contrast: 1.08, highlightWarmth: 0.32, vignette: 0.32, godrays: 0.16 },
  },

  // Ancient / purba — senja vulkanik berkabut abu, dramatik.
  volcanicDusk: {
    id: 'volcanicDusk',
    label: 'Volcanic Dusk',
    sun: { elevDeg: 3.5, az: [0.26, -0.96], color: [1.0, 0.46, 0.22], intensity: 5.2 },
    skySunIntensity: 9.5,
    envIntensity: 0.92,
    hemi: { sky: [0.42, 0.3, 0.26], ground: [0.18, 0.12, 0.1], intensity: 0.9 },
    fog: { color: [0.55, 0.3, 0.2], base: 1.05, params: { heightFalloff: 60, groundDensity: 0.0052, airDensity: 0.0038, sunGlowColor: [1.0, 0.42, 0.16], sunGlowStrength: 0.8, mieG: 0.86 } },
    sky: { cloudCover: 0.55, cloudOpacity: 1.0, skyTint: [1.06, 0.94, 0.88], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 1 },
    post: { exposure: 1.04, bloom: 0.09, bloomRadius: 0.95, bloomThreshold: 0.0, saturation: 1.08, contrast: 1.06, highlightWarmth: 0.36, vignette: 0.34 },
  },

  // Forest — pagi berkabut, berkas cahaya lewat pepohonan.
  mistForest: {
    id: 'mistForest',
    label: 'Mist Forest Morning',
    sun: { elevDeg: 24.0, az: [-0.28, -0.96], color: [1.0, 0.9, 0.72], intensity: 6.4 },
    skySunIntensity: 12.5,
    envIntensity: 1.0,
    hemi: { sky: [0.44, 0.54, 0.5], ground: [0.16, 0.2, 0.15], intensity: 0.8 },
    fog: { color: [0.6, 0.68, 0.6], base: 1.35, params: { heightFalloff: 60, groundDensity: 0.0052, airDensity: 0.0038, sunGlowColor: [1.0, 0.88, 0.62], sunGlowStrength: 0.55, mieG: 0.8 } },
    sky: { cloudCover: 0.55, cloudOpacity: 0.95, skyTint: [0.98, 1.0, 0.97], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 1 },
    post: { exposure: 1.02, bloom: 0.075, bloomRadius: 0.9, bloomThreshold: 0.0, saturation: 1.05, contrast: 1.04, highlightWarmth: 0.18, vignette: 0.3, godrays: 0.3 },
  },

  // Ocean — dasar laut dangkal; berkas cahaya turun dari permukaan.
  underwater: {
    id: 'underwater',
    label: 'Underwater Shallows',
    sun: { elevDeg: 62.0, az: [-0.3, 0.4], color: [0.78, 0.92, 0.9], intensity: 3.4 },
    skySunIntensity: 4.0,
    envIntensity: 0.86,
    hemi: { sky: [0.16, 0.42, 0.45], ground: [0.04, 0.12, 0.12], intensity: 1.3 },
    fog: { color: [0.035, 0.13, 0.17], base: 5.5, params: { heightFalloff: 90, groundDensity: 0.0085, airDensity: 0.004, sunGlowColor: [0.6, 0.85, 0.9], sunGlowStrength: 0.55, mieG: 0.78 } },
    sky: { cloudCover: 0.0, cloudOpacity: 0.0, skyTint: [1, 1, 1], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 0 },
    post: { exposure: 1.18, bloom: 0.1, bloomRadius: 1.0, bloomThreshold: 0.4, saturation: 1.06, contrast: 1.05, highlightWarmth: 0.0, vignette: 0.42, godrays: 0.42, vol: 0.8, volDensity: 0.02, volHeight: 26, volMaxDist: 70, volNoise: 0.6 },
  },

  // Library — interior hangat senja, cahaya jendela.
  libraryWarm: {
    id: 'libraryWarm',
    label: 'Library Warm Interior',
    sun: { elevDeg: 18.0, az: [-0.42, 0.62], color: [1.0, 0.82, 0.6], intensity: 4.2 },
    skySunIntensity: 9.0,
    envIntensity: 0.9,
    hemi: { sky: [0.4, 0.36, 0.32], ground: [0.22, 0.18, 0.15], intensity: 0.55 },
    fog: { color: [0.3, 0.24, 0.2], base: 0.3, params: { heightFalloff: 40, groundDensity: 0.011, airDensity: 0.003, sunGlowColor: [1.0, 0.78, 0.5], sunGlowStrength: 0.3, mieG: 0.76 } },
    sky: { cloudCover: 0.3, cloudOpacity: 0.6, skyTint: [1.05, 0.98, 0.92], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 1 },
    post: { exposure: 1.12, bloom: 0.075, bloomRadius: 0.9, bloomThreshold: 0.3, saturation: 1.06, contrast: 1.05, highlightWarmth: 0.28, vignette: 0.36, aoStrength: 0.9, aoRadius: 4.0 },
  },

  // Lab — malam laboratorium, neon & hologram.
  labNight: {
    id: 'labNight',
    label: 'Lab Night',
    sun: { elevDeg: 50.0, az: [0.4, 0.6], color: [0.5, 0.64, 0.95], intensity: 1.9 },
    skySunIntensity: 1.1,
    envIntensity: 0.78,
    hemi: { sky: [0.14, 0.2, 0.34], ground: [0.06, 0.07, 0.1], intensity: 1.05 },
    fog: { color: [0.02, 0.028, 0.05], base: 0.4, params: { heightFalloff: 45, groundDensity: 0.008, airDensity: 0.0028, sunGlowColor: [0.4, 0.55, 0.9], sunGlowStrength: 0.2, mieG: 0.7 } },
    sky: { cloudCover: 0.2, cloudOpacity: 0.3, skyTint: [1, 1, 1], night: 1.0, stars: 0.6, moonDisc: 0.0, moonColor: [0.7, 0.78, 1.0], nebula: 0, sunDisc: 0 },
    post: { exposure: 1.34, bloom: 0.12, bloomRadius: 1.05, bloomThreshold: 0.85, saturation: 1.08, contrast: 1.07, highlightWarmth: 0.0, vignette: 0.4, aoStrength: 1.0, aoRadius: 4.0 },
  },

  // Secret Room — malam bintang hangat, bulan purnama.
  secretNight: {
    id: 'secretNight',
    label: 'Secret Room Night',
    sun: { elevDeg: 52.0, az: [-0.36, 0.55], color: [0.72, 0.78, 0.95], intensity: 1.9 },
    skySunIntensity: 1.3,
    envIntensity: 0.68,
    hemi: { sky: [0.16, 0.2, 0.33], ground: [0.09, 0.08, 0.08], intensity: 0.95 },
    fog: { color: [0.055, 0.05, 0.075], base: 0.35, params: { heightFalloff: 45, groundDensity: 0.009, airDensity: 0.003, sunGlowColor: [0.55, 0.62, 0.85], sunGlowStrength: 0.2, mieG: 0.72 } },
    sky: { cloudCover: 0.22, cloudOpacity: 0.35, skyTint: [1, 1, 1], night: 1.0, stars: 1.0, moonDisc: 1.0, moonColor: [0.78, 0.82, 0.95], nebula: 0, sunDisc: 0 },
    post: { exposure: 1.32, bloom: 0.105, bloomRadius: 1.0, bloomThreshold: 0.95, saturation: 1.06, contrast: 1.06, highlightWarmth: 0.06, vignette: 0.38, aoStrength: 0.95, aoRadius: 4.5 },
  },

  // Lobby Zacky — interior faksi hangat, sore terang.
  lobbyWarm: {
    id: 'lobbyWarm',
    label: 'Lobby Warm Afternoon',
    sun: { elevDeg: 34.0, az: [-0.44, 0.62], color: [1.0, 0.88, 0.7], intensity: 3.6 },
    skySunIntensity: 8.0,
    envIntensity: 0.85,
    hemi: { sky: [0.5, 0.48, 0.5], ground: [0.3, 0.26, 0.23], intensity: 0.85 },
    fog: { color: [0.085, 0.075, 0.07], base: 0.5, params: { heightFalloff: 40, groundDensity: 0.012, airDensity: 0.0035, sunGlowColor: [1.0, 0.85, 0.62], sunGlowStrength: 0.25, mieG: 0.75 } },
    sky: { cloudCover: 0.3, cloudOpacity: 0.7, skyTint: [1.03, 0.99, 0.94], night: 0, stars: 0, moonDisc: 0, nebula: 0, sunDisc: 1 },
    post: { exposure: 1.14, bloom: 0.075, bloomRadius: 0.88, bloomThreshold: 0.5, saturation: 1.06, contrast: 1.06, highlightWarmth: 0.2, vignette: 0.32, aoStrength: 0.95, aoRadius: 4.5 },
  },
};

export const PROFILE_IDS = Object.keys(PROFILES);

export function getProfile(id: string) {
  const p = PROFILES[id];
  if (!p) throw new Error(`Profil lingkungan tak dikenal: "${id}". Terdaftar: ${PROFILE_IDS.join(', ')}.`);
  return p;
}

function v3(a: number[], target: { set(x: number, y: number, z: number): unknown }) {
  target.set(a[0], a[1], a[2]);
}

export function resetEnvironment() {
  ENV.sunColor.setRGB(1.0, 0.94, 0.84);
  ENV.sunIntensity = 8.2;
  ENV.skySunIntensity = 16.5;
  ENV.envIntensity = 1.05;
  ENV.exposure = 0.95;
  ENV.fogDensity = 1.0;
  ENV.fogBase = 1.0;
  ENV.profileId = 'clearDay';
  ENV.profilePost = null;
  setCelestialDirection(42.0 * deg, -0.74, 0.67);
  setSunColorUniform();
  SKY_UNIFORMS.uSunI.value = SKY_BASELINE.uSunI;
  SKY_UNIFORMS.uSunDisc.value = SKY_BASELINE.uSunDisc;
  SKY_UNIFORMS.uCloudCover.value = SKY_BASELINE.uCloudCover;
  SKY_UNIFORMS.uCloudOpacity.value = SKY_BASELINE.uCloudOpacity;
  SKY_UNIFORMS.uSkyTint.value.set(1, 1, 1);
  SKY_UNIFORMS.uNight.value = 0;
  SKY_UNIFORMS.uStars.value = 0;
  SKY_UNIFORMS.uMoonDisc.value = 0;
  SKY_UNIFORMS.uMoonColor.value.set(0.72, 0.8, 1.0);
  SKY_UNIFORMS.uNebula.value = 0;
  setFogProfile({});
  clearAmbientVolumes();
}

export interface ApplyProfileTargets {
  scene?: THREE.Scene | null;
  sun?: THREE.DirectionalLight | null;
  hemi?: THREE.HemisphereLight | null;
}

/** Terapkan profil ke satu engine instance — panggil sebelum material dikompilasi. */
export function applyProfile(id: string, { scene = null, sun = null, hemi = null }: ApplyProfileTargets = {}) {
  const P = getProfile(id);
  resetEnvironment();

  const az = P.sun.az;
  const len = Math.hypot(az[0], az[1]) || 1;
  setCelestialDirection(P.sun.elevDeg * deg, az[0] / len, az[1] / len);
  ENV.sunColor.setRGB(P.sun.color[0], P.sun.color[1], P.sun.color[2]);
  ENV.sunIntensity = P.sun.intensity;
  if (sun) {
    sun.color.copy(ENV.sunColor);
    sun.intensity = ENV.sunIntensity;
    sun.userData.baseDir = sunDir.clone();
  }
  setSunColorUniform();

  ENV.skySunIntensity = P.skySunIntensity;
  SKY_UNIFORMS.uSunI.value = P.skySunIntensity;
  SKY_UNIFORMS.uSunDisc.value = P.sky.sunDisc ?? 1;
  SKY_UNIFORMS.uCloudCover.value = P.sky.cloudCover ?? 0.36;
  SKY_UNIFORMS.uCloudOpacity.value = P.sky.cloudOpacity ?? 1.0;
  v3(P.sky.skyTint ?? [1, 1, 1], SKY_UNIFORMS.uSkyTint.value);
  SKY_UNIFORMS.uNight.value = P.sky.night ?? 0;
  SKY_UNIFORMS.uStars.value = P.sky.stars ?? 0;
  SKY_UNIFORMS.uMoonDisc.value = P.sky.moonDisc ?? 0;
  v3(P.sky.moonColor ?? [0.72, 0.8, 1.0], SKY_UNIFORMS.uMoonColor.value);
  SKY_UNIFORMS.uNebula.value = P.sky.nebula ?? 0;

  ENV.envIntensity = P.envIntensity;
  if (scene) scene.environmentIntensity = P.envIntensity;
  if (hemi) {
    v3(P.hemi.sky, hemi.color);
    v3(P.hemi.ground, hemi.groundColor);
    hemi.intensity = P.hemi.intensity ?? 0;
  }

  ENV.fogBase = P.fog.base ?? 1.0;
  if (scene && scene.fog) (scene.fog as THREE.FogExp2).color.setRGB(P.fog.color[0], P.fog.color[1], P.fog.color[2]);
  setFogProfile((P.fog.params || {}) as never);

  ENV.profileId = P.id;
  ENV.profilePost = { ...(P.post || {}) };
  return P;
}
