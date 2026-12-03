/**
 * FAREWELL — DNA visual (port dari golden-dna-remotion v8.1, engine/core/lighting.js).
 * Matahari directional berbayang + fokus frustum bayangan + capture IBL PMREM
 * dari langit prosedural. LAPISAN DNA.
 */

import * as THREE from 'three';
import { ENV, sunDir } from './env';
import { SKY_UNIFORMS } from './sky';

export function createSun(scene: THREE.Scene, { mapSize = 2048 } = {}) {
  const sun = new THREE.DirectionalLight(ENV.sunColor.clone(), ENV.sunIntensity);
  sun.name = 'dna-sun';
  sun.castShadow = true;
  sun.shadow.mapSize.set(mapSize, mapSize);
  sun.shadow.bias = -0.00015;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 4.0; // penumbra lembut (hanya berlaku pada PCFShadowMap)
  const cam = sun.shadow.camera;
  cam.near = 1;
  cam.far = 900;
  scene.add(sun);
  scene.add(sun.target);
  sun.userData.baseDir = sunDir.clone();
  fitSunShadow(sun, new THREE.Vector3(0, 0, 0), 90);
  return sun;
}

/** Pas frustum bayangan mengelilingi bola (center, radius). */
export function fitSunShadow(sun: THREE.DirectionalLight, center: THREE.Vector3, radius: number) {
  const d = sunDir.clone();
  sun.position.copy(center).addScaledVector(d, 400);
  sun.target.position.copy(center);
  sun.target.updateMatrixWorld();
  const cam = sun.shadow.camera;
  cam.left = -radius;
  cam.right = radius;
  cam.top = radius;
  cam.bottom = -radius;
  cam.near = 400 - radius * 1.6;
  cam.far = 400 + radius * 1.6;
  if (cam.near < 1) cam.near = 1;
  cam.updateProjectionMatrix();
  sun.shadow.needsUpdate = true;
}

/** Render cubemap dari `scene` (atau langit saja) → PMREM environment texture. */
export function captureEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  position: THREE.Vector3,
  { size = 256, near = 0.5, far = 5000, hideSunDisc = true } = {},
) {
  const rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: false });
  const cubeCam = new THREE.CubeCamera(near, far, rt);
  cubeCam.position.copy(position);
  const prevDisc = SKY_UNIFORMS.uSunDisc.value;
  if (hideSunDisc) SKY_UNIFORMS.uSunDisc.value = 0.0;
  const prevTarget = renderer.getRenderTarget();
  cubeCam.update(renderer, scene);
  renderer.setRenderTarget(prevTarget);
  SKY_UNIFORMS.uSunDisc.value = prevDisc;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromCubemap(rt.texture).texture;
  pmrem.dispose();
  rt.dispose();
  return env;
}
