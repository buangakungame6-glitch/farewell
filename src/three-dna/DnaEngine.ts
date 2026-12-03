/**
 * FAREWELL — DNA visual — DnaEngine: mesin lingkungan yang menggabungkan seluruh
 * DNA (langit, matahari berbayang, IBL PMREM, kabut aerial, pipeline post) untuk
 * satu renderer+scene. Dipakai oleh <DnaStage> (R3F, dunia & Secret Room) dan
 * oleh Lobby Zacky (three.js murni). LAPISAN DNA.
 */

import * as THREE from 'three';
import { ensureFogInstalled } from './fog';
import { createSky, SKY_UNIFORMS } from './sky';
import { createSun, fitSunShadow, captureEnvironment } from './lighting';
import { Pipeline, DEFAULT_POST, type PostParams } from './post';
import { applyProfile, getProfile } from './profiles';
import { G, ENV } from './env';

export interface DnaQualityOpts {
  msaa: number;
  aoSamples: number;
  mips: number;
}

export const DNA_QUALITY: Record<'mobile' | 'desktop', DnaQualityOpts> = Object.freeze({
  mobile: { msaa: 0, aoSamples: 0, mips: 5 },
  desktop: { msaa: 4, aoSamples: 12, mips: 7 },
});

export interface DnaEngineOpts {
  profile: string;
  /** Tampilkan dome langit (false untuk interior/dasar laut yang punya cangkang sendiri). */
  sky?: boolean;
  quality?: 'mobile' | 'desktop';
  /** Radius frustum bayangan matahari (ukuran panggung dunia). */
  shadowRadius?: number;
  /** Multiplier tambahan ke kabut (di atas fogBase profil). */
  fogMultiplier?: number;
  shadowMapSize?: number;
  /** Override post (menang atas profil). */
  postOverrides?: Partial<PostParams>;
}

export class DnaEngine {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  sun: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  skyMesh: THREE.Mesh | null = null;
  pipeline: Pipeline;
  P: PostParams;
  fogMultiplier: number;
  quality: 'mobile' | 'desktop';
  shadowRadius: number;
  shadowMapSize: number;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, opts: DnaEngineOpts) {
    ensureFogInstalled();
    this.renderer = renderer;
    this.scene = scene;
    const quality = opts.quality ?? 'desktop';
    this.fogMultiplier = opts.fogMultiplier ?? 1;
    this.quality = quality;
    this.shadowRadius = opts.shadowRadius ?? 14;
    this.shadowMapSize = opts.shadowMapSize ?? (quality === 'mobile' ? 1024 : 2048);

    const Q = DNA_QUALITY[opts.quality ?? 'desktop'];
    this.pipeline = new Pipeline(renderer, {
      width: 1,
      height: 1,
      msaa: Q.msaa,
      aoSamples: Q.aoSamples,
      mips: Q.mips,
    });

    if (opts.sky ?? true) {
      this.skyMesh = createSky();
      scene.add(this.skyMesh);
    }

    if (!scene.fog) scene.fog = new THREE.FogExp2(new THREE.Color(0.45, 0.65, 0.9), 1.0);
    this.hemi = new THREE.HemisphereLight(0x8899bb, 0x223344, 0.0);
    this.hemi.name = 'dna-hemi';
    scene.add(this.hemi);
    this.sun = createSun(scene, { mapSize: this.shadowMapSize });
    this.pipeline.setSun(this.sun, (G.uSunDir.value as THREE.Vector3), G.uSunColor.value as THREE.Vector3);

    this.apply(opts.profile, opts.shadowRadius);
    this.P = this.buildPost(opts.postOverrides);
    renderer.toneMapping = THREE.NoToneMapping; // tonemap milik pipeline
  }

  /** Terapkan profil + fokus ulang matahari. */
  apply(profileId: string, shadowRadius?: number) {
    applyProfile(profileId, { scene: this.scene, sun: this.sun, hemi: this.hemi });
    fitSunShadow(this.sun, new THREE.Vector3(0, 0, 0), shadowRadius ?? this.shadowRadius);
    (this.scene.fog as THREE.FogExp2).density = ENV.fogBase * this.fogMultiplier;
    // Warna bersih renderer = warna kabut: scene tanpa langit/geometry tetap menyatu.
    const fog = this.scene.fog as THREE.FogExp2;
    this.renderer.setClearColor(fog.color, 1);
  }

  buildPost(overrides?: Partial<PostParams>): PostParams {
    const base = { ...DEFAULT_POST, ...(ENV.profilePost || {}) } as PostParams;
    if (this.quality === 'mobile') {
      base.aoStrength = 0;
      base.dof = false;
      base.sharpen = 0.1;
      base.godrays = Math.min(base.godrays, 0.18);
      base.vol = 0; // ray-march volumetrik terlalu berat di GPU ponsel
    }
    return { ...base, ...(overrides || {}) } as PostParams;
  }

  /** Ambil IBL dari langit prosedural (sekali per mount). */
  captureEnv(size = 256) {
    const skyScene = new THREE.Scene();
    skyScene.add(createSky());
    const env = captureEnvironment(this.renderer, skyScene, new THREE.Vector3(0, 2, 0), { size });
    if (this.scene.environment) (this.scene.environment as THREE.Texture).dispose?.();
    this.scene.environment = env;
    this.scene.environmentIntensity = ENV.envIntensity;
    return env;
  }

  setSize(w: number, h: number) {
    this.pipeline.setSize(w, h);
  }

  /** Maju waktu DNA (angin, awan, kilau bintang). */
  update(dt: number) {
    G.uTime.value += dt;
    const t = G.uTime.value;
    SKY_UNIFORMS.uCloudOffset.value.set(t * 0.004, t * 0.0016);
    this.pipeline.time = t;
  }

  /** Render satu frame penuh lewat pipeline DNA. */
  render(camera: THREE.Camera) {
    this.pipeline.renderFrame(this.scene, camera, this.P);
  }

  dispose() {
    if (this.skyMesh) {
      this.scene.remove(this.skyMesh);
      (this.skyMesh.geometry as THREE.BufferGeometry).dispose();
      (this.skyMesh.material as THREE.Material).dispose();
    }
    this.scene.remove(this.sun);
    this.scene.remove(this.sun.target);
    this.scene.remove(this.hemi);
    if (this.scene.environment) {
      (this.scene.environment as THREE.Texture).dispose?.();
      this.scene.environment = null;
    }
    this.pipeline.dispose();
  }
}

export { DEFAULT_POST } from './post';
export { PROFILES, PROFILE_IDS, getProfile } from './profiles';
export { G, ENV } from './env';
export { SKY_UNIFORMS } from './sky';
export { materials, std, phys, glow, patch, PROC } from './materials';
export type { PostParams } from './post';
