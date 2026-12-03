'use client'

/**
 * FAREWELL — WORLD 04 · atmosfer: kunang-kunang, sun shafts, daun jatuh.
 * Kunang memakai <Sparkles> drei (shader titik — murah), daun InstancedMesh.
 */

import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import type { Chapter } from '@/lib/types'
import { C, mulberry32 } from './lib'

const damp = THREE.MathUtils.damp

/* ================= kunang-kunang ================= */

export function Fireflies({ chapter, isMobile, reducedMotion }: { chapter: Chapter; isMobile: boolean; reducedMotion: boolean }) {
  const g = useRef<THREE.Group | null>(null)

  useFrame((_, dRaw) => {
    const grp = g.current
    if (!grp || reducedMotion) return
    const dt = Math.min(dRaw, 0.05)
    /* bab closing: kawanan naik ke tajuk */
    const target = chapter === 'closing' ? 1.8 : 0
    grp.position.y = damp(grp.position.y, target, 0.5, dt)
    grp.rotation.y += dt * 0.012
  })

  return (
    <group ref={g}>
      <Sparkles
        count={isMobile ? 80 : 200}
        color={C.glow}
        size={2.4}
        speed={reducedMotion ? 0.04 : 0.32}
        opacity={0.5}
        scale={[16, 6.5, 15]}
        position={[0, 3.1, 0]}
      />
      {/* konsentrasi kecil di sekitar rumah pohon */}
      <Sparkles
        count={isMobile ? 14 : 30}
        color={C.glow}
        size={1.7}
        speed={reducedMotion ? 0.03 : 0.22}
        opacity={0.55}
        scale={[2.8, 2.4, 2.8]}
        position={[-2.1, 4.4, -2.9]}
      />
    </group>
  )
}

/* ================= sun shafts ================= */

interface ShaftDef {
  pos: [number, number, number]
  rotY: number
  rotZ: number
  w: number
  h: number
  o: number
}

const SHAFTS: ShaftDef[] = [
  { pos: [-3.2, 5.1, -1.6], rotY: 0.35, rotZ: 0.42, w: 1.3, h: 9.6, o: 0.1 },
  { pos: [-0.8, 5.3, 0.9], rotY: -0.25, rotZ: 0.38, w: 1.0, h: 9.0, o: 0.08 },
  { pos: [2.6, 5.0, -2.3], rotY: 0.15, rotZ: 0.45, w: 1.6, h: 9.8, o: 0.06 },
  { pos: [4.3, 5.3, 1.6], rotY: -0.4, rotZ: 0.4, w: 0.9, h: 8.6, o: 0.07 },
]

const G_PLANE = new THREE.PlaneGeometry(1, 1)

export function SunShafts({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  const mats = useRef<Array<THREE.MeshStandardMaterial | null>>([])
  const meshes = useRef<Array<THREE.Mesh | null>>([])
  const list = isMobile ? SHAFTS.slice(0, 3) : SHAFTS

  /* bergerak sangat pelan: opacity bernapas + kemiringan bergeser */
  useFrame((state) => {
    if (reducedMotion) return
    const t = state.clock.elapsedTime
    for (let i = 0; i < list.length; i++) {
      const m = mats.current[i]
      if (m) m.opacity = list[i].o * (0.82 + 0.18 * Math.sin(t * 0.24 + i * 1.4))
      const mesh = meshes.current[i]
      if (mesh) mesh.rotation.z = list[i].rotZ + Math.sin(t * 0.06 + i * 0.9) * 0.03
    }
  })

  return (
    <group>
      {list.map((s, i) => (
        <mesh key={i} ref={(el) => { meshes.current[i] = el }} geometry={G_PLANE} position={s.pos} rotation={[0, s.rotY, s.rotZ]} scale={[s.w, s.h, 1]}>
          <meshStandardMaterial
            ref={(el) => { mats.current[i] = el }}
            color="#000000"
            emissive={C.glow}
            emissiveIntensity={1.5}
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

/* ================= daun jatuh ================= */

const G_LEAF = new THREE.PlaneGeometry(0.16, 0.12)
const LEAF_COLORS = ['#5E8C5A', '#7FAE76', '#A9C46B', '#C9A052']

interface Leaf {
  x: number
  z: number
  y: number
  speed: number
  spin: [number, number, number]
  phase: number
}

/** cache level-modul — bebas dimutasi dari useFrame (bukan nilai hook) */
const LEAVES_CACHE = new Map<number, Leaf[]>()

function leavesFor(count: number): Leaf[] {
  let arr = LEAVES_CACHE.get(count)
  if (!arr) {
    const rng = mulberry32(84)
    arr = Array.from({ length: count }, () => ({
      x: (rng() - 0.5) * 18,
      z: -4 + rng() * 15,
      y: 0.4 + rng() * 6.5,
      speed: 0.22 + rng() * 0.3,
      spin: [0.4 + rng() * 1.2, 0.3 + rng() * 1.0, 0.5 + rng() * 1.4],
      phase: rng() * Math.PI * 2,
    }))
    LEAVES_CACHE.set(count, arr)
  }
  return arr
}

const LEAF_DUMMY = new THREE.Object3D()

export function FallingLeaves({ count, reducedMotion }: { count: number; reducedMotion: boolean }) {
  const ref = useRef<THREE.InstancedMesh | null>(null)

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    /* daun diambil dari cache modul DI DALAM efek (bukan saat render) agar bebas dimutasi */
    const leaves = leavesFor(count)
    const d = new THREE.Object3D()
    const rng = mulberry32(9)
    const col = new THREE.Color()
    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i]
      if (reducedMotion) lf.y = 0.03 /* daun sudah tergeletak tenang */
      d.position.set(lf.x, lf.y, lf.z)
      d.rotation.set(lf.phase, lf.phase * 1.3, lf.phase * 0.7)
      d.updateMatrix()
      mesh.setMatrixAt(i, d.matrix)
      mesh.setColorAt(i, col.set(LEAF_COLORS[Math.floor(rng() * LEAF_COLORS.length)]))
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [count, reducedMotion])

  useFrame((state, dRaw) => {
    const mesh = ref.current
    if (!mesh || reducedMotion) return
    const leaves = leavesFor(count)
    const dt = Math.min(dRaw, 0.05)
    const t = state.clock.elapsedTime
    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i]
      lf.y -= lf.speed * dt
      if (lf.y < 0.03) {
        lf.y = 6.2 + Math.random() * 2.4
        lf.x = (Math.random() - 0.5) * 18
        lf.z = -4 + Math.random() * 15
      }
      LEAF_DUMMY.position.set(lf.x + Math.sin(t * 0.7 + lf.phase) * 0.35, lf.y, lf.z + Math.cos(t * 0.5 + lf.phase) * 0.3)
      LEAF_DUMMY.rotation.set(lf.phase + t * lf.spin[0], lf.phase * 1.3 + t * lf.spin[1], lf.phase * 0.7 + t * lf.spin[2])
      LEAF_DUMMY.updateMatrix()
      mesh.setMatrixAt(i, LEAF_DUMMY.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh key={count} ref={ref} args={[undefined, undefined, count]} geometry={G_LEAF} frustumCulled={false}>
      <meshStandardMaterial side={THREE.DoubleSide} roughness={0.9} color="#ffffff" />
    </instancedMesh>
  )
}
