'use client'

/**
 * FAREWELL — kit pencahayaan realistis bersama (semua dunia + Ruang Rahasia).
 *
 * 1. <Realism exposure shadows /> — dipasang DI DALAM scene (bukan di luar),
 *    karena isinya harus berada dalam satu commit yang sama dengan mesh-mesh
 *    dunia agar traversal shadow menangkap semuanya.
 *    - exposure: menyetel gl.toneMappingExposure (ACES Filmic tetap dipakai,
 *      hanya diangkat/diturunkan per dunia agar gelap-terangnya terbaca layak).
 *    - shadows: sekali jalan — aktifkan castShadow/receiveShadow pada mesh
 *      solid; mesh transparan (air, partikel, hologram) & material unlit
 *      (MeshBasicMaterial) dilewati; InstancedMesh hanya menerima bayangan
 *      (memproyeksikan ratusan instance itu mahal).
 *
 * 2. Key light tiap dunia memakai props shadow-* (lihat Scene masing-masing):
 *    mapSize 1024, ortho bounds seukuran panggung, bias kecil anti-acne.
 */

import { useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/** Ukuran peta bayangan key light (1024 = aman untuk GPU menengah). */
export const KEY_SHADOW_MAP_SIZE: [number, number] = [1024, 1024]

/** Props shadow standar untuk directionalLight key per dunia. */
export function keyLightShadowProps(bounds: number, far = 50) {
  return {
    'shadow-mapSize': KEY_SHADOW_MAP_SIZE,
    'shadow-camera-left': -bounds,
    'shadow-camera-right': bounds,
    'shadow-camera-top': bounds,
    'shadow-camera-bottom': -bounds,
    'shadow-camera-near': 0.5,
    'shadow-camera-far': far,
    'shadow-bias': -0.0004,
    'shadow-normalBias': 0.04,
  } as Record<string, number | [number, number]>
}

export interface RealismProps {
  /** toneMappingExposure dunia ini (ACES Filmic; 1 = bawaan). */
  exposure?: number
  /** Aktifkan traversal cast/receive shadow pada mesh solid. */
  shadows?: boolean
}

export function Realism({ exposure = 1, shadows = true }: RealismProps) {
  const scene = useThree((s) => s.scene)

  /* exposure dunia — disetel dari useFrame (objek state R3F boleh dimutasi di sana);
     Canvas dunia baru selalu mulai dari exposure bawaan 1 */
  useFrame((state) => {
    if (state.gl.toneMappingExposure !== exposure) {
      state.gl.toneMappingExposure = exposure
    }
  })

  /* flag shadow — dijalankan sekali setelah seluruh graph dunia terpasang */
  useEffect(() => {
    if (!shadows) return
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh & { isMesh?: boolean }
      if (!mesh.isMesh) return
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      const solid = mats.every(
        (m) =>
          m != null &&
          !m.transparent &&
          m.opacity === 1 &&
          !(m as THREE.MeshBasicMaterial).isMeshBasicMaterial,
      )
      if (!solid) return
      const instanced = (obj as THREE.InstancedMesh).isInstancedMesh === true
      mesh.castShadow = !instanced
      mesh.receiveShadow = true
    })
  }, [scene, shadows])

  return null
}
