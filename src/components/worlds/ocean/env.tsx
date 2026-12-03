'use client'

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { WorldPalette } from '@/lib/world-config'
import { advanceWorldTime, mulberry32 } from './util'

/**
 * FAREWELL — World 02 "Ocean of Memories" (Kak Wawa).
 * Lingkungan dasar laut: pasir, terumbu stylized, rumput laut, god rays, gua glow.
 * Semua grid statis di-instances; motion halus via satu useFrame per komponen.
 */

/* ------------------------------------------------------------------ */
/* Dasar laut berpasir                                                 */
/* ------------------------------------------------------------------ */

const SAND = '#E9DCC5'
const SAND_DARK = '#D9C7A4'

export function Seabed() {
  return (
    <group>
      {/* piringan pasir luas */}
      <mesh position={[0, -0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[21, 52]} />
        <meshStandardMaterial color={SAND} roughness={1} metalness={0} />
      </mesh>
      {/* gumukan pasir (dunes) */}
      <mesh position={[-6.5, -0.42, 2.2]} scale={[5.2, 0.5, 3.4]} rotation={[0, 0.4, 0]}>
        <sphereGeometry args={[1, 16, 10]} />
        <meshStandardMaterial color={SAND_DARK} roughness={1} />
      </mesh>
      <mesh position={[4.8, -0.45, -3.6]} scale={[4.2, 0.42, 2.8]} rotation={[0, 1.1, 0]}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color={SAND_DARK} roughness={1} />
      </mesh>
      <mesh position={[1.2, -0.5, 5.6]} scale={[3.6, 0.36, 2.4]} rotation={[0, 2.2, 0]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color={SAND_DARK} roughness={1} />
      </mesh>
      {/* riak pasir stylized */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-1.4 + i * 1.9, -0.24, 3.4 + i * 0.9]} rotation={[-Math.PI / 2, 0, 0.3 * i]} scale={[1, 1, 0.09]}>
          <torusGeometry args={[1.5 - i * 0.28, 0.05, 5, 28]} />
          <meshStandardMaterial color="#CDB98F" roughness={1} transparent opacity={0.75} />
        </mesh>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Kerikil — instanced, statis                                         */
/* ------------------------------------------------------------------ */

export function Pebbles({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const rand = mulberry32(42)
    const color = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2
      const r = 2.2 + rand() * 12
      dummy.position.set(Math.cos(a) * r, -0.22 + rand() * 0.1, Math.sin(a) * r)
      dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3)
      dummy.scale.set(0.55 + rand() * 0.9, 0.4 + rand() * 0.5, 0.55 + rand() * 0.9)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
      m.setColorAt(i, color.set(rand() > 0.6 ? '#BFD9CF' : '#E2D2B4'))
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [count, dummy])

  return (
    <instancedMesh key={count} ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <icosahedronGeometry args={[0.11, 0]} />
      <meshStandardMaterial roughness={1} />
    </instancedMesh>
  )
}

/* ------------------------------------------------------------------ */
/* Terumbu karang stylized — dua InstancedMesh (kerucut koral + blob aqua) */
/* ------------------------------------------------------------------ */

interface CoralSpec {
  pos: [number, number, number]
  scale: [number, number, number]
  rot: [number, number, number]
  color: string
}

function coralLayouts(isMobile: boolean): { cones: CoralSpec[]; blobs: CoralSpec[] } {
  const rand = mulberry32(7)
  const cones: CoralSpec[] = []
  const blobs: CoralSpec[] = []
  const coneCount = isMobile ? 7 : 12
  const blobCount = isMobile ? 5 : 8
  const coralTints = ['#F2957F', '#F7B8A6', '#E07A5F', '#F2B29B']
  const aquaTints = ['#5BC8C5', '#7FD8D4', '#3FA8A4', '#8FE3DF']

  for (let i = 0; i < coneCount; i++) {
    // sebar di "jalur terumbu" (area galeri) + taburan pinggir
    const reef = i < coneCount * 0.65
    const a = reef ? -1.9 + rand() * 3.2 : rand() * Math.PI * 2
    const r = reef ? 2.2 + rand() * 3.4 : 6.5 + rand() * 7
    const x = reef ? -5.4 + rand() * 4.4 : Math.cos(a) * r
    const z = reef ? -2.6 + rand() * 5.4 : Math.sin(a) * r
    const h = 0.55 + rand() * 0.95
    cones.push({
      pos: [x, -0.05 + h * 0.28, z],
      scale: [0.75 + rand() * 0.7, h, 0.75 + rand() * 0.7],
      rot: [(rand() - 0.5) * 0.22, rand() * Math.PI, (rand() - 0.5) * 0.22],
      color: coralTints[Math.floor(rand() * coralTints.length)],
    })
  }
  for (let i = 0; i < blobCount; i++) {
    const reef = i < blobCount * 0.6
    const a = reef ? -1.2 + rand() * 2.6 : rand() * Math.PI * 2
    const r = reef ? 1.8 + rand() * 3 : 6 + rand() * 7
    const x = reef ? -4.9 + rand() * 4 : Math.cos(a) * r
    const z = reef ? -2 + rand() * 4.4 : Math.sin(a) * r
    const s = 0.4 + rand() * 0.5
    const sy = s * (0.7 + rand() * 0.5)
    blobs.push({
      // dudukan blob tepat di pasir (permukaan pasir ≈ -0.28)
      pos: [x, -0.26 + 0.34 * sy, z],
      scale: [s, sy, s],
      rot: [rand() * 0.4, rand() * Math.PI, rand() * 0.4],
      color: aquaTints[Math.floor(rand() * aquaTints.length)],
    })
  }
  return { cones, blobs }
}

export function Corals({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  const coneMesh = useRef<THREE.InstancedMesh>(null)
  const blobMesh = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const sway = useRef<THREE.Group>(null)
  const t = useRef(0)
  const { cones, blobs } = useMemo(() => coralLayouts(isMobile), [isMobile])

  useLayoutEffect(() => {
    const cm = coneMesh.current
    const bm = blobMesh.current
    const color = new THREE.Color()
    if (cm) {
      cones.forEach((c, i) => {
        dummy.position.set(...c.pos)
        dummy.rotation.set(...c.rot)
        dummy.scale.set(...c.scale)
        dummy.updateMatrix()
        cm.setMatrixAt(i, dummy.matrix)
        cm.setColorAt(i, color.set(c.color))
      })
      cm.instanceMatrix.needsUpdate = true
      if (cm.instanceColor) cm.instanceColor.needsUpdate = true
    }
    if (bm) {
      blobs.forEach((b, i) => {
        dummy.position.set(...b.pos)
        dummy.rotation.set(...b.rot)
        dummy.scale.set(...b.scale)
        dummy.updateMatrix()
        bm.setMatrixAt(i, dummy.matrix)
        bm.setColorAt(i, color.set(b.color))
      })
      bm.instanceMatrix.needsUpdate = true
      if (bm.instanceColor) bm.instanceColor.needsUpdate = true
    }
  }, [cones, blobs, dummy])

  // denyut arus sangat halus pada gugus terumbu
  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    if (sway.current) {
      sway.current.rotation.z = Math.sin(time * 0.32) * 0.008
      sway.current.rotation.x = Math.cos(time * 0.24) * 0.006
    }
  })

  return (
    <group ref={sway}>
      <instancedMesh key={`c${cones.length}`} ref={coneMesh} args={[undefined, undefined, cones.length]} frustumCulled={false}>
        <coneGeometry args={[0.22, 1, 6]} />
        <meshStandardMaterial roughness={0.75} />
      </instancedMesh>
      <instancedMesh key={`b${blobs.length}`} ref={blobMesh} args={[undefined, undefined, blobs.length]} frustumCulled={false}>
        <icosahedronGeometry args={[0.34, 1]} />
        <meshStandardMaterial roughness={0.6} flatShading />
      </instancedMesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Rumput laut — instanced, goyang sinus dari pangkal                  */
/* ------------------------------------------------------------------ */

interface BladeSpec {
  pos: [number, number, number]
  scale: number
  phase: number
  tint: string
}

export function Seaweed({ isMobile, reducedMotion, palette }: { isMobile: boolean; reducedMotion: boolean; palette: WorldPalette }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  // pangkal helai di y=0 — goyangan berputar dari dasar, bukan tengah helai
  const bladeGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.028, 0.055, 1.7, 5, 3)
    g.translate(0, 0.85, 0)
    return g
  }, [])
  const t = useRef(0)
  const blades = useMemo<BladeSpec[]>(() => {
    const rand = mulberry32(33)
    const count = isMobile ? 12 : 24
    const tints = ['#2E8F86', '#3AA79B', '#267F76', '#49B5A8']
    const list: BladeSpec[] = []
    // tiga rumpun di sekitar terumbu + satu rumpun dekat gua
    const clusters: [number, number][] = [[-4.2, 1.6], [-2.4, -1.8], [-0.6, 2.8], [-4.4, -2.6]]
    for (let i = 0; i < count; i++) {
      const c = clusters[i % clusters.length]
      list.push({
        pos: [c[0] + (rand() - 0.5) * 1.5, -0.2, c[1] + (rand() - 0.5) * 1.5],
        scale: 0.7 + rand() * 0.85,
        phase: rand() * Math.PI * 2,
        tint: tints[Math.floor(rand() * tints.length)],
      })
    }
    return list
  }, [isMobile])

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const color = new THREE.Color()
    blades.forEach((b, i) => m.setColorAt(i, color.set(b.tint)))
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [blades])

  useEffect(() => () => bladeGeo.dispose(), [bladeGeo])

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    const m = mesh.current
    if (!m) return
    for (let i = 0; i < blades.length; i++) {
      const b = blades[i]
      dummy.position.set(...b.pos)
      // goyangan sinus dua sumbu dari pangkal — terlihat seperti arus
      dummy.rotation.set(Math.sin(time * 0.9 + b.phase) * 0.17, b.phase, Math.cos(time * 0.72 + b.phase * 1.3) * 0.13)
      dummy.scale.set(b.scale, b.scale, b.scale)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh key={blades.length} ref={mesh} args={[undefined, undefined, blades.length]} frustumCulled={false}>
      <primitive object={bladeGeo} attach="geometry" />
      <meshStandardMaterial roughness={0.85} emissive={palette.accent} emissiveIntensity={0.06} />
    </instancedMesh>
  )
}

/* ------------------------------------------------------------------ */
/* God rays — kerucut aqua-emas transparan dari permukaan              */
/* ------------------------------------------------------------------ */

interface RaySpec {
  pos: [number, number, number]
  radius: number
  height: number
  color: string
  tilt: [number, number, number]
  phase: number
  opacity: number
}

export function GodRays({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null)
  const mats = useRef<THREE.MeshStandardMaterial[]>([])
  const t = useRef(0)
  const rays = useMemo<RaySpec[]>(
    () => [
      { pos: [-2.6, 9.2, -1.2], radius: 1.7, height: 13, color: '#5BC8C5', tilt: [0.05, 0, 0.09], phase: 0, opacity: 0.07 },
      { pos: [0.9, 10, -3.4], radius: 2.3, height: 15, color: '#8FE0DC', tilt: [-0.06, 0, -0.05], phase: 1.4, opacity: 0.055 },
      { pos: [3.6, 8.8, 0.8], radius: 1.3, height: 12, color: '#5BC8C5', tilt: [0.03, 0, -0.08], phase: 2.8, opacity: 0.06 },
      { pos: [-0.6, 9.6, 2.6], radius: 1.9, height: 14, color: '#E9D9A8', tilt: [-0.04, 0, 0.06], phase: 4.1, opacity: 0.05 },
    ],
    [],
  )

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    const g = group.current
    if (!g) return
    g.children.forEach((child, i) => {
      const ray = rays[i]
      if (!ray) return
      child.rotation.z = ray.tilt[2] + Math.sin(time * 0.06 + ray.phase) * 0.03
      child.rotation.x = ray.tilt[0] + Math.cos(time * 0.05 + ray.phase) * 0.02
    })
    mats.current.forEach((mat, i) => {
      const ray = rays[i]
      if (mat && ray) mat.opacity = ray.opacity + Math.sin(time * 0.18 + ray.phase) * 0.012
    })
  })

  return (
    <group ref={group}>
      {rays.map((ray, i) => (
        <mesh key={i} position={ray.pos} rotation={ray.tilt}>
          <coneGeometry args={[ray.radius, ray.height, 12, 1, true]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) mats.current[i] = m
            }}
            color={ray.color}
            transparent
            opacity={ray.opacity}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            fog={false}
          />
        </mesh>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Gua glow (musik) — lengkung batu + kristal + cahaya koral berdenyut  */
/* ------------------------------------------------------------------ */

export function Grotto({ reducedMotion, boost, glowTex }: { reducedMotion: boolean; boost: boolean; glowTex: THREE.Texture }) {
  const light = useRef<THREE.PointLight>(null)
  const crystalMats = useRef<THREE.MeshStandardMaterial[]>([])
  const halo = useRef<THREE.SpriteMaterial>(null)
  const t = useRef(0)
  const base = new THREE.Vector3(-4.9, 1.05, -3.4)

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.85)
    const target = (boost ? 3.4 : 1.7) + pulse * (boost ? 1.6 : 0.8)
    if (light.current) light.current.intensity = target
    crystalMats.current.forEach((m) => {
      if (m) m.emissiveIntensity = 0.55 + pulse * 0.6
    })
    if (halo.current) halo.current.opacity = (boost ? 0.34 : 0.2) + pulse * 0.08
  })

  return (
    <group position={[base.x, 0, base.z]} rotation={[0, 0.62, 0]}>
      {/* lengkungan gua (setengah torus terbenam) */}
      <mesh position={[0, -0.1, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[1.55, 0.52, 10, 16, Math.PI]} />
        <meshStandardMaterial color="#0B3B4A" roughness={1} flatShading />
      </mesh>
      {/* batu penjaga */}
      <mesh position={[-2.1, 0.25, 0.5]} scale={[0.8, 0.62, 0.9]} rotation={[0.2, 0.5, 0.15]}>
        <icosahedronGeometry args={[0.8, 1]} />
        <meshStandardMaterial color="#0B3B4A" roughness={1} flatShading />
      </mesh>
      <mesh position={[2, 0.2, -0.4]} scale={[0.7, 0.5, 0.8]} rotation={[0.1, 0.9, -0.2]}>
        <icosahedronGeometry args={[0.7, 1]} />
        <meshStandardMaterial color="#0E4455" roughness={1} flatShading />
      </mesh>
      {/* kristal-kristal glow di mulut gua */}
      {(
        [
          { p: [0, 0.42, -0.15], s: [0.34, 0.72, 0.34], r: [0, 0.4, 0.08] },
          { p: [-0.55, 0.28, 0.42], s: [0.22, 0.5, 0.22], r: [0, 1.2, -0.14] },
          { p: [0.6, 0.24, 0.3], s: [0.18, 0.4, 0.18], r: [0, 2.1, 0.1] },
        ] as const
      ).map((c, i) => (
        <mesh key={i} position={[c.p[0], c.p[1], c.p[2]]} scale={[c.s[0], c.s[1], c.s[2]]} rotation={[c.r[0], c.r[1], c.r[2]]}>
          <octahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) crystalMats.current[i] = m
            }}
            color="#7FE0DD"
            emissive="#7FE0DD"
            emissiveIntensity={0.8}
            roughness={0.25}
            flatShading
          />
        </mesh>
      ))}
      {/* cahaya hangat di dalam gua */}
      <pointLight ref={light} position={[0, 1.15, 0]} color="#F2957F" intensity={1.8} distance={10} decay={2} />
      <sprite position={[0, 1.15, 0]} scale={[2.9, 2.9, 1]}>
        <spriteMaterial ref={halo} map={glowTex} color="#F2957F" transparent opacity={0.24} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </sprite>
    </group>
  )
}
