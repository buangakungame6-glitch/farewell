'use client'

import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { groundHeight } from './terrain'
import { advanceWorldTime, mulberry32 } from './util'

/**
 * FAREWELL — World 03 "The Prehistoric Valley" (Kak Dea).
 * Tumbuhan purba: pakis raksasa (rantai bola gepeng menyusut melengkung di
 * atas batang pendek), sikas (batang bola menumpuk + mahkota daun kaku),
 * konifer araucaria (kerucut gepek gelap bertumpuk), jamur & embun ambar
 * bercahaya, serta capung kecil bersayap glow yang mengambang.
 * Semua posisi deterministik (seeded) dan berkurang di perangkat mobile.
 */

/* ================= geometri & material bersama (level modul) ================= */

const G_BALL = new THREE.SphereGeometry(1, 12, 10)
const G_CYL = new THREE.CylinderGeometry(1, 1, 1, 8)
const G_CONE = new THREE.ConeGeometry(1, 1, 6)
const G_BOX = new THREE.BoxGeometry(1, 1, 1)

const M = {
  trunk: new THREE.MeshStandardMaterial({ color: '#5A4630', roughness: 1 }),
  fernDark: new THREE.MeshStandardMaterial({ color: '#42582B', roughness: 0.95 }),
  fern: new THREE.MeshStandardMaterial({ color: '#54703A', roughness: 0.95 }),
  cycTrunk: new THREE.MeshStandardMaterial({ color: '#6B5138', roughness: 1 }),
  cycLeaf: new THREE.MeshStandardMaterial({ color: '#44602E', roughness: 0.95 }),
  conifer: new THREE.MeshStandardMaterial({ color: '#2A3B22', roughness: 1 }),
  coniferTrunk: new THREE.MeshStandardMaterial({ color: '#4A3626', roughness: 1 }),
  stem: new THREE.MeshStandardMaterial({ color: '#D8C9A8', roughness: 0.85 }),
  dew: new THREE.MeshStandardMaterial({ color: '#F5EAD3', emissive: '#F2A65A', emissiveIntensity: 1.1, roughness: 0.6 }),
  dragonBody: new THREE.MeshStandardMaterial({ color: '#3A2E1C', roughness: 0.8 }),
  dragonWing: new THREE.MeshStandardMaterial({
    color: '#F2B366',
    emissive: '#F2B366',
    emissiveIntensity: 0.7,
    roughness: 0.4,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  }),
}

/* ================= pakis raksasa ================= */

interface FernDef {
  x: number
  z: number
  s: number
  seed: number
}

const FERN_DEFS: FernDef[] = [
  { x: 5.4, z: -4.4, s: 1.5, seed: 3 },
  { x: -7.8, z: -6.2, s: 1.3, seed: 11 },
  { x: 5.6, z: 1.5, s: 1.25, seed: 7 },
  { x: -4.4, z: 1.9, s: 1.05, seed: 5 },
  { x: 3.7, z: 5.7, s: 1.35, seed: 9 },
  { x: -1.9, z: 8.1, s: 0.9, seed: 2 },
]

const FERN_ANGLES = 7 /* frond per pakis */
const FERN_FROND = 8 /* bola per frond */

function Fern({ def, index, reducedMotion }: { def: FernDef; index: number; reducedMotion: boolean }) {
  const g = useRef<THREE.Group>(null)
  const t = useRef(index * 1.3)

  /* goyangan angin sangat lembut pada seluruh mahkota */
  useFrame((_, delta) => {
    if (reducedMotion) return
    const time = advanceWorldTime(t, delta, false)
    const grp = g.current
    if (!grp) return
    grp.rotation.z = Math.sin(time * 0.4 + def.seed) * 0.028
    grp.rotation.x = Math.cos(time * 0.33 + def.seed) * 0.02
  })

  return (
    <group ref={g} position={[def.x, groundHeight(def.x, def.z), def.z]} scale={def.s}>
      {/* batang pendek */}
      <mesh geometry={G_CYL} material={M.trunk} scale={[0.085, 1.15, 0.085]} position={[0, 0.57, 0]} />
      {/* frond melengkung: bola gepeng menyusut di sepanjang kurva lengkung-dan-lengai */}
      {Array.from({ length: FERN_ANGLES }, (_, k) => {
        const a = (k / FERN_ANGLES) * Math.PI * 2 + def.seed * 0.13
        return (
          <group key={k} rotation={[0, a, 0]}>
            {Array.from({ length: FERN_FROND }, (_, j) => {
              const f = j / (FERN_FROND - 1)
              const x = 0.18 + f * 1.95
              const y = 1.1 + 1.05 * Math.sin(f * 1.95) - 1.6 * f * f
              const r = 0.16 * (1 - f * 0.72) + 0.02
              return (
                <mesh
                  key={j}
                  geometry={G_BALL}
                  material={(k + j) % 2 === 0 ? M.fern : M.fernDark}
                  position={[x, y, 0]}
                  scale={[r * 1.15, r * 0.32, r * 1.6]}
                />
              )
            })}
          </group>
        )
      })}
    </group>
  )
}

/* ================= sikas ================= */

interface CycadDef {
  x: number
  z: number
  s: number
}

const CYCAD_DEFS: CycadDef[] = [
  { x: 1.15, z: -3.6, s: 1.05 },
  { x: 5.2, z: -1.3, s: 0.9 },
  { x: -3.2, z: -5.4, s: 1.0 },
  { x: -6.6, z: -8.4, s: 1.2 },
  { x: 3.9, z: 2.9, s: 0.8 },
]

function Cycad({ def, index, reducedMotion }: { def: CycadDef; index: number; reducedMotion: boolean }) {
  const g = useRef<THREE.Group>(null)
  const t = useRef(index * 2.1)

  useFrame((_, delta) => {
    if (reducedMotion) return
    const time = advanceWorldTime(t, delta, false)
    const grp = g.current
    if (!grp) return
    grp.rotation.z = Math.sin(time * 0.3 + def.s) * 0.02
    grp.rotation.x = Math.cos(time * 0.26 + def.s) * 0.014
  })

  return (
    <group ref={g} position={[def.x, groundHeight(def.x, def.z), def.z]} scale={def.s}>
      {/* batang bulbous: bola gepeng menumpuk makin ke atas makin kecil */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} geometry={G_BALL} material={M.cycTrunk} scale={[0.52 - i * 0.06, 0.3, 0.52 - i * 0.06]} position={[0, 0.18 + i * 0.4, 0]} />
      ))}
      {/* mahkota daun kaku mekar radial */}
      {Array.from({ length: 8 }, (_, k) => {
        const a = (k / 8) * Math.PI * 2 + def.s * 0.4
        return (
          <group key={k} rotation={[0, a, 0]}>
            <mesh geometry={G_CONE} material={M.cycLeaf} position={[0.55, 1.55, 0]} rotation={[0, 0, -0.66]} scale={[0.12, 1.2, 0.045]} />
          </group>
        )
      })}
      <mesh geometry={G_BALL} material={M.cycTrunk} scale={[0.2, 0.14, 0.2]} position={[0, 1.68, 0]} />
    </group>
  )
}

/* ================= konifer araucaria ================= */

interface ConiferDef {
  x: number
  z: number
  s: number
  seed: number
}

const CONIFER_DEFS: ConiferDef[] = [
  { x: -9.6, z: -5.8, s: 1.45, seed: 4 },
  { x: 9.9, z: -5.2, s: 1.3, seed: 8 },
  { x: -11.8, z: -13.2, s: 1.6, seed: 13 },
  { x: 11.2, z: -12.4, s: 1.5, seed: 6 },
  { x: -8.8, z: -18.6, s: 1.7, seed: 10 },
  { x: 9.2, z: -19.4, s: 1.75, seed: 16 },
  { x: -12.9, z: 4.6, s: 1.25, seed: 1 },
  { x: 13.1, z: 3.9, s: 1.15, seed: 3 },
  { x: -7.1, z: 9.9, s: 1.05, seed: 7 },
  { x: 7.6, z: 10.8, s: 1.0, seed: 5 },
]

const CONIFER_TIERS = 6

function Conifer({ def, index, reducedMotion }: { def: ConiferDef; index: number; reducedMotion: boolean }) {
  const g = useRef<THREE.Group>(null)
  const t = useRef(index * 0.9)

  useFrame((_, delta) => {
    if (reducedMotion) return
    const time = advanceWorldTime(t, delta, false)
    const grp = g.current
    if (!grp) return
    grp.rotation.z = Math.sin(time * 0.25 + def.seed) * 0.012
  })

  return (
    <group ref={g} position={[def.x, groundHeight(def.x, def.z), def.z]} scale={def.s}>
      <mesh geometry={G_CYL} material={M.coniferTrunk} scale={[0.15, 1.5, 0.15]} position={[0, 0.75, 0]} />
      {/* tingkat kerucut gepek makin ke atas makin sempit, offset sedikit acak */}
      {Array.from({ length: CONIFER_TIERS }, (_, i) => {
        const rr = 2.1 * (1 - i / (CONIFER_TIERS + 0.5))
        const ox = Math.sin(def.seed + i * 2.1) * 0.12
        const oz = Math.cos(def.seed + i * 1.7) * 0.12
        return <mesh key={i} geometry={G_CONE} material={M.conifer} position={[ox, 1.05 + i * 0.82, oz]} scale={[rr, 0.95, rr * 0.85]} />
      })}
    </group>
  )
}

/* ================= jamur ambar bercahaya ================= */

interface ShroomDef {
  x: number
  z: number
  s: number
  pulse: boolean
}

const SHROOM_DEFS: ShroomDef[] = [
  { x: -0.4, z: 5.2, s: 1.0, pulse: false },
  { x: 3.1, z: 3.9, s: 0.85, pulse: true },
  { x: -0.2, z: 1.1, s: 0.75, pulse: false },
  { x: 3.4, z: -0.3, s: 0.9, pulse: true },
  { x: 1.0, z: -2.8, s: 0.8, pulse: false },
  { x: 4.8, z: -2.4, s: 1.1, pulse: true },
]

function AmberShrooms({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  const list = isMobile ? SHROOM_DEFS.slice(0, 4) : SHROOM_DEFS
  const mats = useRef<Array<THREE.MeshStandardMaterial | null>>([])
  const t = useRef(0)

  /* beberapa topi berdenyut hangat pelan */
  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    for (let i = 0; i < list.length; i++) {
      const m = mats.current[i]
      if (!m) continue
      const pulse = 0.5 + 0.5 * Math.sin(time * 1.7 + i * 1.9)
      m.emissiveIntensity = SHROOM_DEFS[i].pulse ? 0.55 + 0.5 * pulse : 0.45
    }
  })

  return (
    <>
      {list.map((d, i) => {
        const h = 0.3 * d.s
        return (
          <group key={i} position={[d.x, groundHeight(d.x, d.z), d.z]}>
            <mesh geometry={G_CYL} material={M.stem} scale={[0.055 * d.s, h, 0.055 * d.s]} position={[0, h / 2, 0]} />
            <mesh geometry={G_BALL} position={[0, h, 0]} scale={[0.17 * d.s, 0.11 * d.s, 0.17 * d.s]}>
              <meshStandardMaterial
                ref={(el: THREE.MeshStandardMaterial | null) => { mats.current[i] = el }}
                color="#D98E3F"
                emissive="#F2A65A"
                emissiveIntensity={0.5}
                roughness={0.6}
              />
            </mesh>
          </group>
        )
      })}
    </>
  )
}

/* ================= titik embun ambar (instanced, statis) ================= */

function DewDots({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const d = new THREE.Object3D()
    const rng = mulberry32(41)
    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2
      const rr = 1.2 + rng() * 6.5
      d.position.set(2.2 + Math.cos(a) * rr * 0.9, 0.06 + rng() * 0.9, -1.8 + Math.sin(a) * rr)
      d.scale.setScalar(0.03 + rng() * 0.025)
      d.updateMatrix()
      mesh.setMatrixAt(i, d.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [count])

  return <instancedMesh key={count} ref={ref} args={[undefined, undefined, count]} geometry={G_BALL} material={M.dew} frustumCulled={false} />
}

/* ================= capung kecil bersayap glow ================= */

interface DragonDef {
  x: number
  y: number
  z: number
  seed: number
}

const DRAGON_DEFS: DragonDef[] = [
  { x: 1.1, y: 1.5, z: 3.6, seed: 0.9 },
  { x: 4.6, y: 1.9, z: -2.6, seed: 2.4 },
]

function Dragonfly({ def, index, reducedMotion }: { def: DragonDef; index: number; reducedMotion: boolean }) {
  const g = useRef<THREE.Group>(null)
  const wings = useRef<Array<THREE.Group | null>>([])
  const t = useRef(index * 3.1)

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    const grp = g.current
    if (!grp) return
    /* mengambang: wandering kecil + kepakan cepat */
    grp.position.set(
      def.x + Math.sin(time * 0.55 + def.seed) * 0.65,
      def.y + Math.sin(time * 1.25 + def.seed) * 0.22,
      def.z + Math.cos(time * 0.42 + def.seed) * 0.55
    )
    grp.rotation.y = Math.sin(time * 0.37 + def.seed) * 1.4
    const fl = Math.sin(time * 9 + def.seed) * 0.38
    if (wings.current[0]) wings.current[0].rotation.z = fl
    if (wings.current[1]) wings.current[1].rotation.z = -fl
  })

  return (
    <group ref={g} position={[def.x, def.y, def.z]}>
      {/* badan & ekor ramping sumbu x */}
      <mesh geometry={G_CYL} material={M.dragonBody} rotation={[0, 0, Math.PI / 2]} scale={[0.02, 0.52, 0.02]} />
      <mesh geometry={G_BALL} material={M.dragonBody} position={[0.28, 0.01, 0]} scale={0.035} />
      {/* mata glow kecil */}
      <mesh geometry={G_BALL} material={M.dragonWing} position={[0.28, 0.05, 0.04]} scale={0.018} />
      <mesh geometry={G_BALL} material={M.dragonWing} position={[0.28, 0.05, -0.04]} scale={0.018} />
      {/* dua pasang sayap tipis glow (kiri & kanan) */}
      <group ref={(el: THREE.Group | null) => { wings.current[0] = el }} position={[-0.01, 0.04, 0.06]}>
        <mesh geometry={G_BOX} material={M.dragonWing} position={[0.13, 0, 0.03]} rotation={[0, -0.5, 0]} scale={[0.3, 0.006, 0.08]} />
        <mesh geometry={G_BOX} material={M.dragonWing} position={[-0.09, 0, 0.02]} rotation={[0, 0.6, 0]} scale={[0.26, 0.006, 0.075]} />
      </group>
      <group ref={(el: THREE.Group | null) => { wings.current[1] = el }} position={[-0.01, 0.04, -0.06]}>
        <mesh geometry={G_BOX} material={M.dragonWing} position={[0.13, 0, -0.03]} rotation={[0, 0.5, 0]} scale={[0.3, 0.006, 0.08]} />
        <mesh geometry={G_BOX} material={M.dragonWing} position={[-0.09, 0, -0.02]} rotation={[0, -0.6, 0]} scale={[0.26, 0.006, 0.075]} />
      </group>
    </group>
  )
}

function Dragonflies({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  const list = isMobile ? DRAGON_DEFS.slice(0, 1) : DRAGON_DEFS
  return (
    <>
      {list.map((d, i) => (
        <Dragonfly key={i} def={d} index={i} reducedMotion={reducedMotion} />
      ))}
    </>
  )
}

/* ================= komponen Flora ================= */

interface FloraProps {
  isMobile: boolean
  reducedMotion: boolean
}

export function Flora({ isMobile, reducedMotion }: FloraProps) {
  const ferns = isMobile ? FERN_DEFS.slice(0, 4) : FERN_DEFS
  const cycads = isMobile ? CYCAD_DEFS.slice(0, 4) : CYCAD_DEFS
  const conifers = isMobile ? CONIFER_DEFS.slice(0, 6) : CONIFER_DEFS
  return (
    <group>
      {ferns.map((d, i) => (
        <Fern key={`f${i}`} def={d} index={i} reducedMotion={reducedMotion} />
      ))}
      {cycads.map((d, i) => (
        <Cycad key={`c${i}`} def={d} index={i} reducedMotion={reducedMotion} />
      ))}
      {conifers.map((d, i) => (
        <Conifer key={`k${i}`} def={d} index={i} reducedMotion={reducedMotion} />
      ))}
      <AmberShrooms isMobile={isMobile} reducedMotion={reducedMotion} />
      <DewDots count={isMobile ? 9 : 16} />
      <Dragonflies isMobile={isMobile} reducedMotion={reducedMotion} />
    </group>
  )
}
