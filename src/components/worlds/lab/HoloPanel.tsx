'use client'

/**
 * FAREWELL — Lab: panel hologram dekoratif.
 * Frame box tipis cyan transparan + isi semi-gelap; variant 'bars' memakai
 * bar-chart mini emissive lemah, variant 'spark' memakai sparkline drei <Line>.
 * Melayang (bobbing pelan + rotasi kecil) atau terpasang di dinding arsip.
 */
import { useEffect, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { mulberry32, type LabPartProps } from './palette'

export interface HoloPanelProps extends LabPartProps {
  variant: 'bars' | 'spark'
  position: [number, number, number]
  rotationY?: number
  seed: number
  size?: [number, number]
  /** Terpasang di dinding arsip (tanpa bobbing) vs melayang. */
  mounted?: boolean
}

/** Frame box tipis — dipakai bersama oleh panel dekoratif dan panel pesan. */
export function HoloFrame({
  w,
  h,
  t,
  material,
  children,
}: {
  w: number
  h: number
  t: number
  material?: THREE.Material
  children?: ReactNode
}) {
  const edges: Array<{ pos: [number, number, number]; size: [number, number, number] }> = [
    { pos: [0, h / 2 - t / 2, 0], size: [w, t, t] },
    { pos: [0, -(h / 2 - t / 2), 0], size: [w, t, t] },
    { pos: [w / 2 - t / 2, 0, 0], size: [t, h - 2 * t, t] },
    { pos: [-(w / 2 - t / 2), 0, 0], size: [t, h - 2 * t, t] },
  ]
  return (
    <group>
      {edges.map((e, i) => (
        <mesh key={i} material={material} position={e.pos}>
          <boxGeometry args={e.size} />
          {material ? null : children}
        </mesh>
      ))}
    </group>
  )
}

export default function HoloPanel({
  palette,
  reducedMotion,
  variant,
  position,
  rotationY = 0,
  seed,
  size = [1.05, 0.72],
  mounted = false,
}: HoloPanelProps) {
  const group = useRef<THREE.Group>(null)
  const [W, H] = size
  const iw = W - 0.24
  const ih = H - 0.36

  const mats = useMemo(() => {
    const frame = new THREE.MeshBasicMaterial({
      color: new THREE.Color(palette.accent),
      transparent: true,
      opacity: 0.55,
      toneMapped: false,
    })
    const inner = new THREE.MeshBasicMaterial({
      color: new THREE.Color(palette.paper),
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
    const bars = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0a2a22'),
      emissive: new THREE.Color(palette.accent),
      emissiveIntensity: 1,
      roughness: 0.4,
    })
    const amber = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2d2410'),
      emissive: new THREE.Color(palette.accent2),
      emissiveIntensity: 1.1,
      roughness: 0.4,
    })
    return { frame, inner, bars, amber }
  }, [palette])

  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats])

  const bars = useMemo(() => {
    const rng = mulberry32(seed)
    const n = 6
    const amberIndex = 2 + Math.floor(rng() * 3)
    return Array.from({ length: n }, (_, i) => ({
      x: -iw / 2 + (i + 0.5) * (iw / n),
      h: 0.16 + rng() * 0.84,
      amber: i === amberIndex,
    }))
  }, [seed, iw])

  const spark = useMemo(() => {
    const rng = mulberry32(seed + 5)
    const n = 8
    const pts: Array<[number, number, number]> = []
    for (let i = 0; i < n; i++) {
      const x = -iw / 2 + (i / (n - 1)) * iw
      const trend = i / (n - 1) - 0.5
      const y = trend * ih * 0.9 + (rng() - 0.5) * ih * 0.28
      pts.push([x, y, 0])
    }
    return pts
  }, [seed, iw, ih])

  useFrame((state) => {
    if (reducedMotion) return
    const t = state.clock.elapsedTime
    const breathe = Math.sin(t * 0.8 + seed) * 0.5 + 0.5
    // setValues (API material three) dipakai agar mutasi per-frame tidak
    // melanggar aturan lint react-hooks/immutability.
    mats.bars.setValues({ emissiveIntensity: 0.85 + breathe * 0.35 })
    mats.amber.setValues({ emissiveIntensity: 0.95 + breathe * 0.3 })
    if (group.current && !mounted) {
      group.current.position.y = position[1] + Math.sin(t * 0.55 + seed) * 0.07
      group.current.rotation.y = rotationY + Math.sin(t * 0.4 + seed * 0.7) * 0.05
      group.current.rotation.x = Math.sin(t * 0.45 + seed * 1.3) * 0.028
    }
  })

  const last = spark[spark.length - 1]

  return (
    <group ref={group} position={position} rotation={[0, rotationY, 0]}>
      <HoloFrame w={W} h={H} t={0.028} material={mats.frame} />
      <mesh material={mats.inner}>
        <planeGeometry args={[W - 0.08, H - 0.08]} />
      </mesh>
      {variant === 'bars' ? (
        <group>
          {bars.map((b, i) => (
            <mesh
              key={i}
              material={b.amber ? mats.amber : mats.bars}
              position={[b.x, -ih / 2 + (b.h * ih) / 2, 0.015]}
            >
              <boxGeometry args={[(iw / bars.length) * 0.44, b.h * ih, 0.03]} />
            </mesh>
          ))}
        </group>
      ) : (
        <group>
          <Line points={spark} color={palette.accent} lineWidth={1.5} transparent opacity={0.85} toneMapped={false} />
          <mesh position={[last[0], last[1], 0.02]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshBasicMaterial color={palette.accent2} transparent opacity={0.9} toneMapped={false} />
          </mesh>
        </group>
      )}
    </group>
  )
}
