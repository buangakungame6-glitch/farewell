'use client'

/**
 * FAREWELL — WORLD 05 · atmosfer: debu berkilau pelan + shaft cahaya sore.
 */

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { C } from './lib'

const G_PLANE = new THREE.PlaneGeometry(1, 1)

/* ================= debu berkilau ================= */

export function Dust({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  return (
    <group>
      <Sparkles
        count={isMobile ? 30 : 60}
        color={C.amber}
        size={1.6}
        speed={reducedMotion ? 0.02 : 0.16}
        opacity={0.32}
        scale={[8, 4.4, 12]}
        position={[0, 2.3, 0.5]}
      />
      {/* debu lebih padat di jalur cahaya jendela */}
      <Sparkles
        count={isMobile ? 8 : 16}
        color={C.amber}
        size={1.3}
        speed={reducedMotion ? 0.02 : 0.12}
        opacity={0.3}
        scale={[3.4, 3.4, 3]}
        position={[0.4, 1.9, -3.6]}
      />
    </group>
  )
}

/* ================= shaft cahaya sore dari jendela ================= */

interface ShaftDef {
  pos: [number, number, number]
  rotX: number
  w: number
  h: number
  o: number
}

const SHAFTS: ShaftDef[] = [
  { pos: [0.45, 1.7, -3.3], rotX: -0.55, w: 2.6, h: 6.6, o: 0.05 },
  { pos: [0.95, 1.5, -3.0], rotX: -0.5, w: 1.7, h: 5.8, o: 0.035 },
]

export function LightShafts({ reducedMotion }: { reducedMotion: boolean }) {
  const mats = useRef<Array<THREE.MeshStandardMaterial | null>>([])

  useFrame((state) => {
    if (reducedMotion) return
    const t = state.clock.elapsedTime
    for (let i = 0; i < SHAFTS.length; i++) {
      const m = mats.current[i]
      if (m) m.opacity = SHAFTS[i].o * (0.84 + 0.16 * Math.sin(t * 0.3 + i * 1.2))
    }
  })

  return (
    <group>
      {SHAFTS.map((s, i) => (
        <mesh key={i} geometry={G_PLANE} position={s.pos} rotation={[s.rotX, 0, 0]} scale={[s.w, s.h, 1]}>
          <meshStandardMaterial
            ref={(el) => { mats.current[i] = el }}
            color="#000000"
            emissive={C.amber}
            emissiveIntensity={1.4}
            transparent
            opacity={s.o}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
            fog={false}
          />
        </mesh>
      ))}
    </group>
  )
}
