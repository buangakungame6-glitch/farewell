'use client'

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { WorldPalette } from '@/lib/world-config'
import { advanceWorldTime, mulberry32, setCursor } from './util'

/**
 * FAREWELL — World 02 "Ocean of Memories" (Kak Wawa).
 * Kehidupan laut: sekolah ikan instanced, gelembung loop, ubur-ubur (signature).
 */

/* ------------------------------------------------------------------ */
/* Geometri ikan stylized (badan + ekor + sirip, arah renang +z)        */
/* ------------------------------------------------------------------ */

function buildFishGeometry(): THREE.BufferGeometry {
  const body = new THREE.SphereGeometry(0.5, 10, 8)
  body.scale(0.42, 0.6, 1.15)
  const tail = new THREE.ConeGeometry(0.3, 0.55, 4)
  tail.rotateX(Math.PI / 2) // apex menghadap +z (depan)
  tail.scale(0.22, 1.05, 1)
  tail.translate(0, 0.02, -0.86)
  const dorsal = new THREE.ConeGeometry(0.16, 0.28, 4)
  dorsal.scale(0.2, 1, 0.7)
  dorsal.translate(0, 0.33, -0.05)
  const merged = mergeGeometries([body, tail, dorsal])
  if (merged) {
    body.dispose()
    tail.dispose()
    dorsal.dispose()
    return merged
  }
  return body // fallback teoretis — atribut ketiga geometry identik
}

/* ------------------------------------------------------------------ */
/* Sekolah ikan — InstancedMesh, path sinus berkelompok                */
/* ------------------------------------------------------------------ */

interface FishSpec {
  ox: number
  oy: number
  oz: number
  phase: number
  scale: number
  coral: boolean
}

export function FishSchool({ count, reducedMotion, palette }: { count: number; reducedMotion: boolean; palette: WorldPalette }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const geo = useMemo(() => buildFishGeometry(), [])
  const t = useRef(0)
  const tmp = useMemo(
    () => ({ now: new THREE.Vector3(), ahead: new THREE.Vector3(), dir: new THREE.Vector3(), look: new THREE.Vector3() }),
    [],
  )

  useEffect(() => () => geo.dispose(), [geo])

  const fish = useMemo<FishSpec[]>(() => {
    const rand = mulberry32(21)
    return Array.from({ length: count }, (_, i) => {
      const col = i % 7
      const row = Math.floor(i / 7)
      return {
        ox: (col - 3) * 0.52 + (rand() - 0.5) * 0.3,
        oy: (row - 2.2) * 0.3 + (rand() - 0.5) * 0.22,
        oz: (rand() - 0.5) * 1.3,
        phase: rand() * Math.PI * 2,
        scale: 0.26 + rand() * 0.16,
        coral: i % 9 === 0,
      }
    })
  }, [count])

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const color = new THREE.Color()
    fish.forEach((f, i) => m.setColorAt(i, color.set(f.coral ? palette.accent2 : i % 3 === 0 ? '#8FE3DF' : palette.accent)))
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [fish, palette])

  // pusat sekolah: lissajous pelan di kolom air
  const schoolCenter = (time: number, out: THREE.Vector3) => {
    out.set(Math.sin(time * 0.12) * 4.4, 2.3 + Math.sin(time * 0.2) * 0.6, Math.cos(time * 0.085) * 3.1 - 0.6)
  }

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    const m = mesh.current
    if (!m) return
    schoolCenter(time, tmp.now)
    schoolCenter(time + 0.45, tmp.ahead)
    tmp.dir.subVectors(tmp.ahead, tmp.now).normalize()
    for (let i = 0; i < fish.length; i++) {
      const f = fish[i]
      const jx = Math.sin(time * 1.7 + f.phase) * 0.14
      const jy = Math.cos(time * 1.3 + f.phase) * 0.1
      const jz = Math.sin(time * 1.1 + f.phase * 1.7) * 0.12
      dummy.position.set(tmp.now.x + f.ox + jx, tmp.now.y + f.oy + jy, tmp.now.z + f.oz + jz)
      // hadap arah renang sekolah
      tmp.look.copy(dummy.position).add(tmp.dir)
      dummy.lookAt(tmp.look)
      dummy.scale.setScalar(f.scale)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh key={count} ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <primitive object={geo} attach="geometry" />
      <meshStandardMaterial roughness={0.45} metalness={0.05} />
    </instancedMesh>
  )
}

/* ------------------------------------------------------------------ */
/* Gelembung — InstancedMesh naik dan loop                             */
/* ------------------------------------------------------------------ */

interface BubbleSpec {
  x: number
  z: number
  offset: number
  speed: number
  scale: number
  phase: number
}

const BUBBLE_TOP = 9.5

export function Bubbles({ count, reducedMotion }: { count: number; reducedMotion: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const t = useRef(0)

  const bubbles = useMemo<BubbleSpec[]>(() => {
    const rand = mulberry32(84)
    // emiter: gugus terumbu, gua, dan kolom ubur-ubur
    const emitters: [number, number][] = [
      [-3.6, 0.4],
      [-4.8, -3.2],
      [1.4, 1.6],
      [3.2, -0.8],
      [-0.6, 3.1],
    ]
    return Array.from({ length: count }, (_, i) => {
      const e = emitters[i % emitters.length]
      return {
        x: e[0] + (rand() - 0.5) * 1.6,
        z: e[1] + (rand() - 0.5) * 1.6,
        offset: rand() * BUBBLE_TOP,
        speed: 0.5 + rand() * 0.55,
        scale: 0.045 + rand() * 0.075,
        phase: rand() * Math.PI * 2,
      }
    })
  }, [count])

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    const m = mesh.current
    if (!m) return
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i]
      const y = ((time * b.speed + b.offset) % BUBBLE_TOP) + 0.15
      dummy.position.set(b.x + Math.sin(time * 1.6 + b.phase) * 0.14, y, b.z + Math.cos(time * 1.3 + b.phase) * 0.12)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(b.scale)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh key={count} ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial color="#CDF5F1" transparent opacity={0.38} roughness={0.15} emissive="#5BC8C5" emissiveIntensity={0.22} depthWrite={false} />
    </instancedMesh>
  )
}

/* ------------------------------------------------------------------ */
/* Ubur-ubur — signature dunia laut                                    */
/* ------------------------------------------------------------------ */

interface JellyProps {
  position: [number, number, number]
  phase: number
  mobile: boolean
  reducedMotion: boolean
  palette: WorldPalette
  glowTex: THREE.Texture
}

export function Jellyfish({ position, phase, mobile, reducedMotion, palette, glowTex }: JellyProps) {
  const group = useRef<THREE.Group>(null)
  const dome = useRef<THREE.Mesh>(null)
  const tent = useRef<THREE.InstancedMesh>(null)
  const halo = useRef<THREE.SpriteMaterial>(null)
  const hover = useRef(false)
  const hoverScale = useRef(1)
  const tentSpeed = useRef(1)
  const tBob = useRef(0)
  const tTent = useRef(0)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const TENTACLES = mobile ? 5 : 6
  const BALLS = mobile ? 5 : 7
  const total = TENTACLES * BALLS

  useEffect(
    () => () => setCursor('auto'),
    [],
  )

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05)
    // saat disorot: dome membesar & tentakel melambat (damp halus)
    hoverScale.current = THREE.MathUtils.damp(hoverScale.current, hover.current ? 1.16 : 1, 4, d)
    tentSpeed.current = THREE.MathUtils.damp(tentSpeed.current, hover.current ? 0.28 : 1, 3, d)
    const tb = advanceWorldTime(tBob, d, reducedMotion)
    const tt = (tTent.current += reducedMotion ? 0 : d * tentSpeed.current)

    const g = group.current
    if (g) {
      // naik-turun pelan + jelajah horizontal tipis
      g.position.y = position[1] + Math.sin(tb * 0.34 + phase) * 0.34
      g.position.x = position[0] + Math.sin(tb * 0.06 + phase * 1.3) * 0.55
      g.position.z = position[2] + Math.cos(tb * 0.045 + phase) * 0.4
      g.rotation.y = tb * 0.07 + phase
    }
    const dm = dome.current
    if (dm) {
      // kontraksi dome lembut saat "berenang"
      const contract = 1 + Math.sin(tt * 1.5 + phase) * 0.055
      dm.scale.set(contract * hoverScale.current, (2 - contract) * hoverScale.current, contract * hoverScale.current)
    }
    if (halo.current) {
      halo.current.opacity = 0.16 + Math.sin(tt * 1.2 + phase) * 0.06 + (hover.current ? 0.1 : 0)
    }
    const tm = tent.current
    if (tm) {
      for (let j = 0; j < TENTACLES; j++) {
        const angle = (j / TENTACLES) * Math.PI * 2
        for (let k = 0; k < BALLS; k++) {
          const droop = k * 0.16
          const sway = Math.sin(tt * 1.25 + k * 0.55 + j * 1.9 + phase) * 0.07 * (0.4 + k * 0.3)
          const sway2 = Math.cos(tt * 1.1 + k * 0.5 + j * 1.3 + phase) * 0.07 * (0.4 + k * 0.3)
          dummy.position.set(
            Math.cos(angle) * 0.3 + sway,
            -0.16 - droop + Math.sin(tt * 0.85 + k + j) * 0.035,
            Math.sin(angle) * 0.3 + sway2,
          )
          dummy.scale.setScalar(0.05 * (1 - k * 0.08) * hoverScale.current)
          dummy.updateMatrix()
          tm.setMatrixAt(j * BALLS + k, dummy.matrix)
        }
      }
      tm.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group ref={group} position={position}>
      {/* dome transparan — interaktif */}
      <mesh
        ref={dome}
        onPointerOver={(e) => {
          e.stopPropagation()
          hover.current = true
          setCursor('pointer')
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          hover.current = false
          setCursor('auto')
        }}
      >
        <sphereGeometry args={[0.55, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color={palette.accent}
          transparent
          opacity={0.55}
          roughness={0.3}
          side={THREE.DoubleSide}
          depthWrite={false}
          emissive={palette.glow}
          emissiveIntensity={0.3}
        />
      </mesh>
      {/* organ dalam */}
      <mesh position={[0, 0.06, 0]} scale={[1, 1.5, 1]}>
        <sphereGeometry args={[0.15, 12, 10]} />
        <meshStandardMaterial color={palette.paper} emissive={palette.accent2} emissiveIntensity={0.5} roughness={0.5} />
      </mesh>
      {/* rantai bola tentakel — instanced */}
      <instancedMesh key={total} ref={tent} args={[undefined, undefined, total]} frustumCulled={false}>
        <sphereGeometry args={[1, 6, 5]} />
        <meshStandardMaterial color="#BDEDE9" roughness={0.4} emissive={palette.glow} emissiveIntensity={0.18} />
      </instancedMesh>
      {/* halo lembut */}
      <sprite position={[0, 0.1, 0]} scale={[1.9, 1.9, 1]}>
        <spriteMaterial ref={halo} map={glowTex} color={palette.glow} transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </sprite>
    </group>
  )
}

export const JELLY_SPOTS: [number, number, number][] = [
  [-2.6, 3, -2.4],
  [1.7, 3.7, -4.5],
  [-0.4, 4.4, 3.3],
]
