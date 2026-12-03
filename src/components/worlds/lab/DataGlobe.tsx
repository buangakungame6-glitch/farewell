'use client'

/**
 * FAREWELL — Lab: globe wireframe cyan di tengah-belakang lab.
 * Sphere wireframe berputar + ring data miring berputar (torus + notch +
 * dua titik orbit) + titik data kecil instanced di permukaan (fibonacci sphere).
 */
import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { LabPartProps } from './palette'

const GLOBE_POS: [number, number, number] = [0, 2.65, -6.4]
const GLOBE_R = 1.45
const RING_R = 2.05
const FULL_POINTS = 56

export interface DataGlobeProps extends LabPartProps {
  isMobile: boolean
}

export default function DataGlobe({ palette, reducedMotion, isMobile }: DataGlobeProps) {
  const outer = useRef<THREE.Group>(null)
  const core = useRef<THREE.Group>(null)
  const wire = useRef<THREE.Mesh>(null)
  const tilt = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const dotA = useRef<THREE.Mesh>(null)
  const dotB = useRef<THREE.Mesh>(null)
  const points = useRef<THREE.InstancedMesh>(null)

  const surface = useMemo(() => {
    const arr: THREE.Vector3[] = []
    for (let i = 0; i < FULL_POINTS; i++) {
      const k = i + 0.5
      const phi = Math.acos(1 - (2 * k) / FULL_POINTS)
      const theta = Math.PI * (1 + Math.sqrt(5)) * k
      arr.push(
        new THREE.Vector3(
          Math.cos(theta) * Math.sin(phi),
          Math.cos(phi),
          Math.sin(theta) * Math.sin(phi),
        ).multiplyScalar(GLOBE_R + 0.02),
      )
    }
    return arr.slice(0, isMobile ? 32 : FULL_POINTS)
  }, [isMobile])

  useLayoutEffect(() => {
    const m = points.current
    if (!m) return
    const mat = new THREE.Matrix4()
    const color = new THREE.Color()
    for (let i = 0; i < surface.length; i++) {
      mat.setPosition(surface[i])
      m.setMatrixAt(i, mat)
      color.set(i % 9 === 4 ? palette.accent2 : palette.accent)
      m.setColorAt(i, color)
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [surface, palette])

  useFrame((state, rawDelta) => {
    if (reducedMotion) return
    const dt = Math.min(rawDelta, 0.05)
    const t = state.clock.elapsedTime
    if (outer.current) outer.current.position.y = GLOBE_POS[1] + Math.sin(t * 0.5) * 0.06
    if (core.current) core.current.rotation.y += dt * 0.14
    if (wire.current) wire.current.rotation.y -= dt * 0.05
    if (spin.current) spin.current.rotation.y += dt * 0.32
    if (tilt.current) tilt.current.rotation.z = 0.3 + Math.sin(t * 0.22) * 0.05
    const aA = t * 0.55
    const aB = -t * 0.38 + 2.2
    if (dotA.current) dotA.current.position.set(Math.cos(aA) * RING_R, 0, Math.sin(aA) * RING_R)
    if (dotB.current) dotB.current.position.set(Math.cos(aB) * RING_R, 0, Math.sin(aB) * RING_R)
  })

  return (
    <group ref={outer} position={GLOBE_POS}>
      <group ref={core}>
        <mesh ref={wire}>
          <sphereGeometry args={[GLOBE_R, isMobile ? 16 : 24, isMobile ? 12 : 16]} />
          <meshBasicMaterial color={palette.accent} wireframe transparent opacity={0.3} toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.5, 16, 12]} />
          <meshBasicMaterial color={palette.accent} transparent opacity={0.14} toneMapped={false} />
        </mesh>
        <instancedMesh ref={points} args={[undefined, undefined, surface.length]} frustumCulled={false}>
          <sphereGeometry args={[0.032, 6, 6]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </instancedMesh>
      </group>
      <group ref={tilt} rotation={[1.05, 0, 0.3]}>
        <group ref={spin}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[RING_R, 0.016, 8, isMobile ? 64 : 96]} />
            <meshBasicMaterial color={palette.accent} transparent opacity={0.5} toneMapped={false} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a) => (
            <mesh key={a} position={[Math.cos(a) * RING_R, 0, Math.sin(a) * RING_R]}>
              <boxGeometry args={[0.06, 0.025, 0.025]} />
              <meshBasicMaterial color={palette.accent} toneMapped={false} />
            </mesh>
          ))}
        </group>
        <mesh ref={dotA}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color={palette.accent} toneMapped={false} />
        </mesh>
        <mesh ref={dotB}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshBasicMaterial color={palette.accent2} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}
