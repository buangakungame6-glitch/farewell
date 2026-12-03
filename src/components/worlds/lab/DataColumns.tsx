'use client'

/**
 * FAREWELL — Lab: kolom partikel data naik (hujan terbalik).
 * Instanced kecil emissive cyan naik dan reset ke dasar; beberapa aksen amber.
 * Desktop 120 / mobile 60 partikel — distribusi deterministik per kolom.
 */
import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mulberry32, type LabPartProps } from './palette'

const COLUMNS: Array<[number, number]> = [
  [-8.2, -6.8],
  [-5.6, -8.4],
  [8.3, -5.9],
  [5.4, -8.7],
  [-9.6, -1.2],
  [9.7, -0.6],
  [-7.2, 3.9],
  [7.6, 3.2],
]
const MOBILE_COLUMN_IDX = [0, 2, 4, 5, 6]
const TOP_MIN = 4.6
const TOP_VAR = 1.8

interface ColumnParticle {
  colX: number
  colZ: number
  ox: number
  oz: number
  /** fraksi tinggi per detik — satu siklus naik penuh ~6–16 dtk. */
  speed: number
  phase: number
  top: number
}

export interface DataColumnsProps extends LabPartProps {
  isMobile: boolean
}

const _mat = new THREE.Matrix4()
const _v = new THREE.Vector3()

function applyMatrices(mesh: THREE.InstancedMesh | null, particles: ColumnParticle[], t: number) {
  if (!mesh) return
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]
    const y01 = (p.phase + t * p.speed) % 1
    _v.set(
      p.colX + p.ox + Math.sin(t * 0.6 + p.phase * 6.283) * 0.04,
      0.15 + y01 * p.top,
      p.colZ + p.oz,
    )
    _mat.setPosition(_v)
    mesh.setMatrixAt(i, _mat)
  }
  mesh.instanceMatrix.needsUpdate = true
}

export default function DataColumns({ palette, reducedMotion, isMobile }: DataColumnsProps) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const count = isMobile ? 60 : 120

  const particles = useMemo(() => {
    const rng = mulberry32(4242)
    const cols = isMobile ? MOBILE_COLUMN_IDX.map((i) => COLUMNS[i]) : COLUMNS
    return Array.from({ length: count }, (_, i) => {
      const [colX, colZ] = cols[i % cols.length]
      return {
        colX,
        colZ,
        ox: (rng() - 0.5) * 0.9,
        oz: (rng() - 0.5) * 0.9,
        speed: 0.06 + rng() * 0.1,
        phase: rng(),
        top: TOP_MIN + rng() * TOP_VAR,
      } satisfies ColumnParticle
    })
  }, [count, isMobile])

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const color = new THREE.Color()
    for (let i = 0; i < particles.length; i++) {
      color.set(i % 8 === 3 ? palette.accent2 : palette.accent)
      m.setColorAt(i, color)
    }
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    applyMatrices(m, particles, 0)
  }, [particles, palette])

  useFrame((state) => {
    if (reducedMotion) return
    applyMatrices(mesh.current, particles, state.clock.elapsedTime)
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[0.03, 0.16, 0.03]} />
      <meshBasicMaterial
        color="#ffffff"
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        fog={false}
        toneMapped={false}
      />
    </instancedMesh>
  )
}
