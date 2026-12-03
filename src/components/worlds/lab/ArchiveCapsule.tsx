'use client'

/**
 * FAREWELL — Lab: unit kapsul arsip di tengah lab.
 * Box transparan cyan (opacity 0.25) + rangka kawat (edges) berisi partikel
 * instanced kecil berputar; denyut lembut pada shell, skala, dan edge.
 */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mulberry32, type LabPartProps } from './palette'

const CAPSULE_POS: [number, number, number] = [0, 1.22, 1.35]
const CAPSULE_SIZE: [number, number, number] = [1.5, 1.35, 1.0]

interface OrbitParticle {
  r: number
  y: number
  speed: number
  phase: number
}

export interface ArchiveCapsuleProps extends LabPartProps {
  isMobile: boolean
}

const _mat = new THREE.Matrix4()
const _v = new THREE.Vector3()

function applyOrbits(mesh: THREE.InstancedMesh | null, orbits: OrbitParticle[], t: number) {
  if (!mesh) return
  for (let i = 0; i < orbits.length; i++) {
    const p = orbits[i]
    const a = p.phase + t * p.speed
    _v.set(Math.cos(a) * p.r, p.y + Math.sin(t * 1.3 + p.phase) * 0.05, Math.sin(a) * p.r * 0.62)
    _mat.setPosition(_v)
    mesh.setMatrixAt(i, _mat)
  }
  mesh.instanceMatrix.needsUpdate = true
}

export default function ArchiveCapsule({ palette, reducedMotion, isMobile }: ArchiveCapsuleProps) {
  const group = useRef<THREE.Group>(null)
  const mesh = useRef<THREE.InstancedMesh>(null)
  const count = isMobile ? 48 : 96

  const shellMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(palette.accent),
        transparent: true,
        opacity: 0.25,
        roughness: 0.18,
        metalness: 0.1,
        side: THREE.DoubleSide,
        emissive: new THREE.Color(palette.accent),
        emissiveIntensity: 0.35,
      }),
    [palette.accent],
  )
  const edgeMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette.accent),
        transparent: true,
        opacity: 0.6,
        toneMapped: false,
      }),
    [palette.accent],
  )
  const boxGeo = useMemo(() => new THREE.BoxGeometry(...CAPSULE_SIZE), [])
  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(boxGeo), [boxGeo])

  useEffect(
    () => () => {
      boxGeo.dispose()
      edgeGeo.dispose()
      shellMat.dispose()
      edgeMat.dispose()
    },
    [boxGeo, edgeGeo, shellMat, edgeMat],
  )

  const orbits = useMemo(() => {
    const rng = mulberry32(99)
    return Array.from({ length: count }, () => ({
      r: 0.12 + rng() * 0.46,
      y: (rng() - 0.5) * 1.05,
      speed: (0.25 + rng() * 0.85) * (rng() > 0.5 ? 1 : -1),
      phase: rng() * Math.PI * 2,
    }) satisfies OrbitParticle)
  }, [count])

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const color = new THREE.Color()
    for (let i = 0; i < orbits.length; i++) {
      color.set(i % 7 === 2 ? palette.accent2 : palette.accent)
      m.setColorAt(i, color)
    }
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    applyOrbits(m, orbits, 0)
  }, [orbits, palette])

  useFrame((state) => {
    if (reducedMotion) return
    const t = state.clock.elapsedTime
    applyOrbits(mesh.current, orbits, t)
    const beat = Math.sin(t * 1.15)
    if (group.current) {
      group.current.position.y = CAPSULE_POS[1] + Math.sin(t * 0.6) * 0.05
      group.current.scale.setScalar(1 + beat * 0.02)
    }
    // setValues (API material three) dipakai agar mutasi per-frame tidak
    // melanggar aturan lint react-hooks/immutability.
    shellMat.setValues({ opacity: 0.22 + beat * 0.05, emissiveIntensity: 0.3 + beat * 0.12 })
    edgeMat.setValues({ opacity: 0.5 + beat * 0.12 })
  })

  return (
    <group ref={group} position={CAPSULE_POS}>
      <mesh material={shellMat} geometry={boxGeo} />
      <lineSegments geometry={edgeGeo} material={edgeMat} />
      <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[0.032, 6, 6]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} fog={false} />
      </instancedMesh>
    </group>
  )
}
