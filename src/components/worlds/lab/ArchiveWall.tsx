'use client'

/**
 * FAREWELL — Lab: dinding arsip (chapter gallery).
 * Rak di dinding kiri dengan panel bar data — target kamera chapter gallery.
 */
import { useMemo } from 'react'
import * as THREE from 'three'
import HoloPanel from './HoloPanel'
import type { LabPartProps } from './palette'

const RACK_X = -8.15
const RACK_Y = 2.28
const PANELS: Array<{ z: number; seed: number }> = [
  { z: -2.2, seed: 7 },
  { z: -4.1, seed: 19 },
  { z: -6.0, seed: 31 },
]

export default function ArchiveWall({ palette, reducedMotion }: LabPartProps) {
  const railMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette.accent),
        transparent: true,
        opacity: 0.3,
        toneMapped: false,
      }),
    [palette.accent],
  )
  const accentMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette.accent2),
        transparent: true,
        opacity: 0.6,
        toneMapped: false,
      }),
    [palette.accent2],
  )

  return (
    <group>
      {PANELS.map((p) => (
        <HoloPanel
          key={p.seed}
          palette={palette}
          reducedMotion={reducedMotion}
          variant="bars"
          position={[RACK_X + 0.12, RACK_Y, p.z]}
          rotationY={Math.PI / 2}
          seed={p.seed}
          size={[1.5, 1.02]}
          mounted
        />
      ))}
      {/* Rel rak: tiang vertikal + rel horizontal, garis cyan redup. */}
      <mesh material={railMat} position={[RACK_X, RACK_Y, -1.3]}>
        <boxGeometry args={[0.05, 3.4, 0.05]} />
      </mesh>
      <mesh material={railMat} position={[RACK_X, RACK_Y, -6.9]}>
        <boxGeometry args={[0.05, 3.4, 0.05]} />
      </mesh>
      <mesh material={railMat} position={[RACK_X, RACK_Y + 1.5, -4.1]}>
        <boxGeometry args={[0.05, 0.05, 5.8]} />
      </mesh>
      <mesh material={railMat} position={[RACK_X, RACK_Y - 1.35, -4.1]}>
        <boxGeometry args={[0.05, 0.05, 5.8]} />
      </mesh>
      {/* Aksen kecil amber di puncak rak arsip. */}
      <mesh material={accentMat} position={[RACK_X, RACK_Y + 1.75, -4.1]}>
        <boxGeometry args={[0.04, 0.04, 6.0]} />
      </mesh>
    </group>
  )
}
