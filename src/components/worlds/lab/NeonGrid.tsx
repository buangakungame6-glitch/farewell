'use client'

/**
 * FAREWELL — Lab: lantai grid neon.
 * Plane gelap + dua gridHelper custom (garis dasar #1E2A2E, garis terang
 * cyan tiap 4 unit). Grid terang berdenyut sangat pelan — signature dunia;
 * chapter closing menyalakannya lebih terang sejenak (surge + baseline naik).
 */
import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Chapter } from '@/lib/types'
import { FLOOR_COLOR, GRID_LINE, type LabPartProps } from './palette'

const PULSE_SPEED = 0.42 // rad/s — periode ~15 dtk, sangat pelan
const DAMP_LAMBDA = 1.4

export interface NeonGridProps extends LabPartProps {
  chapter: Chapter
}

export default function NeonGrid({ palette, reducedMotion, chapter }: NeonGridProps) {
  const base = useRef<THREE.GridHelper>(null)
  const bright = useRef<THREE.GridHelper>(null)
  const intensity = useRef(1)
  const surge = useRef(0)
  const prevChapter = useRef<Chapter>(chapter)

  useLayoutEffect(() => {
    for (const g of [base.current, bright.current]) {
      if (!g) continue
      const m = g.material as THREE.LineBasicMaterial
      m.transparent = true
      m.toneMapped = false
    }
  }, [])

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const t = state.clock.elapsedTime

    if (prevChapter.current !== chapter) {
      if (chapter === 'closing') surge.current = 1
      prevChapter.current = chapter
    }

    const target = chapter === 'closing' ? 1.35 : 1
    intensity.current = reducedMotion
      ? target
      : THREE.MathUtils.damp(intensity.current, target, DAMP_LAMBDA, dt)
    surge.current *= Math.exp(-dt * 1.1)
    if (surge.current < 0.001) surge.current = 0

    const pulse = reducedMotion ? 1 : 0.78 + 0.22 * Math.sin(t * PULSE_SPEED)
    const boost = 1 + 0.3 * (intensity.current - 1) + surge.current * 0.55

    const baseMat = base.current?.material as THREE.LineBasicMaterial | undefined
    if (baseMat) baseMat.setValues({ opacity: Math.min(1, 0.8 * boost) })
    const brightMat = bright.current?.material as THREE.LineBasicMaterial | undefined
    if (brightMat) brightMat.setValues({ opacity: Math.min(1, (0.34 * pulse + 0.08) * boost) })
  })

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[46, 46]} />
        <meshStandardMaterial color={FLOOR_COLOR} roughness={0.92} metalness={0.25} />
      </mesh>
      <gridHelper ref={base} args={[44, 44, GRID_LINE, GRID_LINE]} />
      <gridHelper ref={bright} args={[44, 11, palette.accent, palette.accent]} position={[0, 0.005, 0]} />
    </group>
  )
}
