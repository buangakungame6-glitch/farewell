'use client'

/**
 * FAREWELL — Lab: dinding lab gelap + strip garis horizontal cyan tipis
 * (cylinder pipih panjang, emissive lemah yang bernapas pelan).
 */
import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { WALL_COLOR, type LabPartProps } from './palette'

interface StripDef {
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  length: number
}

/** Strip dinding: cylinder pipih — sumbu panjang X (rot z 90°) atau Z (rot x 90°). */
const STRIPS: StripDef[] = [
  { position: [0, 4.35, -11.28], rotation: [0, 0, Math.PI / 2], scale: [0.5, 1, 1], length: 19 },
  { position: [0, 0.16, -11.28], rotation: [0, 0, Math.PI / 2], scale: [0.5, 1, 1], length: 19 },
  { position: [-11.28, 4.35, -3.0], rotation: [Math.PI / 2, 0, 0], scale: [1, 1, 0.5], length: 14 },
  { position: [11.28, 4.35, -3.0], rotation: [Math.PI / 2, 0, 0], scale: [1, 1, 0.5], length: 14 },
]

export default function LabWalls({ palette, reducedMotion }: LabPartProps) {
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#07231d'),
        emissive: new THREE.Color(palette.accent),
        emissiveIntensity: 0.8,
        roughness: 0.5,
      }),
    [palette.accent],
  )
  useEffect(() => () => material.dispose(), [material])

  useFrame((state) => {
    if (reducedMotion) return
    const t = state.clock.elapsedTime
    const breathe = Math.sin(t * 0.5) * 0.5 + 0.5
    // setValues (API material three) dipakai agar mutasi per-frame tidak
    // melanggar aturan lint react-hooks/immutability.
    material.setValues({ emissiveIntensity: 0.72 + breathe * 0.28 })
  })

  return (
    <group>
      <mesh position={[0, 4.5, -11.5]}>
        <planeGeometry args={[48, 12]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={1} metalness={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-11.5, 4.5, -3.0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[26, 12]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={1} metalness={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[11.5, 4.5, -3.0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[26, 12]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={1} metalness={0} side={THREE.DoubleSide} />
      </mesh>
      {STRIPS.map((s, i) => (
        <mesh key={i} material={material} position={s.position} rotation={s.rotation} scale={s.scale}>
          <cylinderGeometry args={[0.05, 0.05, s.length, 10, 1]} />
        </mesh>
      ))}
    </group>
  )
}
