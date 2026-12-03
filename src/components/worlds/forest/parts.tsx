'use client'

/**
 * FAREWELL — WORLD 04 "The Enchanted Forest" · pemandangan statis + idle motion.
 * Semua geometri & material dibuat sekali di level modul (hemat memori + draw call).
 * Objek berulang (anak tangga, rumput) memakai InstancedMesh.
 */

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { C, mulberry32 } from './lib'

/* ================= primitives bersama ================= */

const G_BOX = new THREE.BoxGeometry(1, 1, 1)
const G_PLANE = new THREE.PlaneGeometry(1, 1)
const G_CIRCLE = new THREE.CircleGeometry(1, 24)
const G_CYL = new THREE.CylinderGeometry(1, 1, 1, 12)
const G_CONE = new THREE.ConeGeometry(1, 1, 7)
const G_ICO = new THREE.IcosahedronGeometry(1, 0)
const G_DOME = new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)
const HERO_TRUNK = new THREE.CylinderGeometry(0.42, 0.6, 6, 9)
const HERO_ROOF = new THREE.ConeGeometry(1.32, 0.9, 4)
/** jendela rumah pohon — berkedip pelan lewat useFrame (dibuat sekali di modul) */
const WIN_MAT = new THREE.MeshStandardMaterial({ color: C.woodDark, emissive: new THREE.Color(C.glow), emissiveIntensity: 1.6, roughness: 0.6 })

function std(color: string, roughness: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness })
}

const M = {
  ground: std(C.ground, 1),
  dirt: std(C.dirt, 1),
  wood: std(C.wood, 0.85),
  woodLight: std(C.woodLight, 0.8),
  woodDark: std(C.woodDark, 0.9),
  mossDark: std(C.mossDark, 0.9),
  moss: std(C.moss, 0.85),
  mossLight: std(C.mossLight, 0.8),
  cream: std(C.cream, 0.8),
  paper: std(C.paper, 0.9),
  cover: std(C.cover, 0.55),
  gold: std(C.gold, 0.45),
  grass: std('#4E7A4C', 1),
  capStatic: new THREE.MeshStandardMaterial({ color: C.mushroom, emissive: C.mushroom, emissiveIntensity: 0.34, roughness: 0.65 }),
  /** blob-shadow lembut (pengganti shadow map — murah di semua perangkat) */
  blob: new THREE.MeshStandardMaterial({ color: '#000000', transparent: true, opacity: 0.3, depthWrite: false, roughness: 1 }),
}

/** bayangan lembut di tanah untuk objek penting */
export function Blob({ r, x = 0, z = 0 }: { r: number; x?: number; z?: number }) {
  return <mesh geometry={G_CIRCLE} material={M.blob} rotation={[-Math.PI / 2, 0, 0]} scale={[r, r, 1]} position={[x, 0.02, z]} />
}

/* ================= tanah + jalur ================= */

export function Ground() {
  return (
    <>
      <mesh geometry={G_CIRCLE} material={M.ground} rotation={[-Math.PI / 2, 0, 0]} scale={[27, 27, 1]} />
      {/* jalur tanah dari ujung jalur (kamera welcome) menuju glade */}
      <mesh geometry={G_PLANE} material={M.dirt} rotation={[-Math.PI / 2, 0, 0]} scale={[2.1, 13.6, 1]} position={[0.35, 0.015, 5.8]} />
    </>
  )
}

const STONES: Array<[number, number, number]> = [
  [-1.3, 10.9, 0.2],
  [1.55, 9.0, 0.32],
  [-1.45, 6.3, 0.5],
  [1.4, 3.7, 0.15],
  [-1.2, 1.0, 0.4],
]

export function Stones() {
  const rng = useMemo(() => mulberry32(21), [])
  return (
    <>
      {STONES.map(([x, z, r], i) => (
        <mesh
          key={i}
          geometry={G_ICO}
          material={M.mossDark}
          position={[x, r * 0.1, z]}
          scale={[r, r * 0.55, r * 0.85]}
          rotation={[rng() * 3, rng() * 3, rng() * 3]}
        />
      ))}
    </>
  )
}

/* ================= pohon stylized ================= */

export const HERO_POS: [number, number] = [-2.6, -3.4]

interface TreeDef {
  x: number
  z: number
  s: number
  kind: 'fir' | 'round' | 'hero'
}

const TREES: TreeDef[] = [
  { x: -2.6, z: -3.4, s: 1, kind: 'hero' },
  { x: 3.6, z: -3.1, s: 1.15, kind: 'fir' },
  { x: -5.4, z: 1.3, s: 0.95, kind: 'round' },
  { x: 5.7, z: 2.5, s: 0.8, kind: 'fir' },
  { x: -3.9, z: 5.9, s: 0.85, kind: 'fir' },
  { x: 3.2, z: 6.7, s: 1.0, kind: 'round' },
  { x: 0.7, z: -8.6, s: 1.35, kind: 'fir' },
]
/** pohon yang di-skip di perangkat mobile (background + pembingkai) */
const MOBILE_SKIP = new Set([3, 6])

export function Trees({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  return (
    <>
      {TREES.map((def, i) =>
        isMobile && MOBILE_SKIP.has(i) ? null : <Tree key={i} def={def} index={i} reducedMotion={reducedMotion} />
      )}
    </>
  )
}

function Tree({ def, index, reducedMotion }: { def: TreeDef; index: number; reducedMotion: boolean }) {
  const g = useRef<THREE.Group | null>(null)
  const rng = useMemo(() => mulberry32(100 + index), [index])
  const phase = index * 1.37

  /* idle: goyangan tajuk sangat lembut */
  useFrame((state) => {
    if (!g.current || reducedMotion) return
    const t = state.clock.elapsedTime
    g.current.rotation.z = Math.sin(t * 0.5 + phase) * 0.016 * def.s
    g.current.rotation.x = Math.cos(t * 0.38 + phase * 1.3) * 0.011 * def.s
  })

  if (def.kind === 'hero') {
    return (
      <group ref={g} position={[def.x, 0, def.z]}>
        <mesh geometry={HERO_TRUNK} material={M.wood} position={[0, 3, 0]} />
        {([1.9, 1.5, 1.12, 0.78] as const).map((r, k) => {
          const y = [4.7, 5.7, 6.55, 7.3][k]
          return (
            <mesh
              key={k}
              geometry={G_ICO}
              material={[M.mossDark, M.moss, M.moss, M.mossLight][k]}
              position={[(rng() - 0.5) * 0.7, y, (rng() - 0.5) * 0.7]}
              scale={[r, r * 0.82, r]}
              rotation={[rng() * 3, rng() * 3, 0]}
            />
          )
        })}
        <Blob r={2.3} />
      </group>
    )
  }

  const round = def.kind === 'round'
  const trunkH = round ? 3.3 : 2.5
  const trunkR = round ? 0.24 : 0.2
  const s = def.s
  return (
    <group ref={g} position={[def.x, 0, def.z]}>
      <mesh geometry={G_CYL} material={M.wood} scale={[trunkR * s, trunkH * s, trunkR * s]} position={[0, (trunkH * s) / 2, 0]} />
      {round
        ? [2.55, 3.25, 3.9].map((y, k) => {
            const r = [1.05, 0.8, 0.56][k]
            return (
              <mesh
                key={k}
                geometry={G_ICO}
                material={[M.mossDark, M.moss, M.mossLight][k]}
                position={[(rng() - 0.5) * 0.4 * s, y * s, (rng() - 0.5) * 0.4 * s]}
                scale={[r * s, r * 0.8 * s, r * s]}
                rotation={[rng() * 3, rng() * 3, 0]}
              />
            )
          })
        : [2.15, 2.95, 3.65].map((y, k) => {
            const r = [1.02, 0.78, 0.55][k]
            const h = [1.35, 1.15, 0.95][k]
            return <mesh key={k} geometry={G_CONE} material={[M.mossDark, M.moss, M.mossLight][k]} position={[0, y * s, 0]} scale={[r * s, h * s, r * s]} />
          })}
      <Blob r={(round ? 1.15 : 1.0) * s} />
    </group>
  )
}

/* ================= rumah pohon + tangga pita (signature) ================= */

const STAIR_COUNT = 21

/** rel heliks kayu mengikuti tangga pita */
function helixRail(radius: number, y0: number, y1: number): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = []
  const N = 44
  for (let i = 0; i <= N; i++) {
    const f = i / N
    const a = -1.05 + f * Math.PI * 2 * 1.18
    pts.push(new THREE.Vector3(Math.cos(a) * radius, y0 + f * (y1 - y0), Math.sin(a) * radius))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.026, 6, false)
}

export function Treehouse({ reducedMotion }: { reducedMotion: boolean }) {
  const [hx, hz] = HERO_POS
  const stairs = useRef<THREE.InstancedMesh | null>(null)
  const rails = useMemo(() => [helixRail(0.66, 0.95, 3.8), helixRail(1.06, 0.95, 3.8)], [])
  useEffect(
    () => () => {
      rails.forEach((r) => r.dispose())
    },
    [rails]
  )

  /* anak tangga spiral (instanced) */
  useLayoutEffect(() => {
    const mesh = stairs.current
    if (!mesh) return
    const d = new THREE.Object3D()
    for (let i = 0; i < STAIR_COUNT; i++) {
      const a = -1.0 + i * 0.52
      const y = 0.42 + i * 0.16
      d.position.set(Math.cos(a) * 0.86, y, Math.sin(a) * 0.86)
      d.rotation.set(0, -a - Math.PI / 2, 0)
      d.scale.set(0.55, 0.05, 0.24)
      d.updateMatrix()
      mesh.setMatrixAt(i, d.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [])

  /* jendela hangat berkedip pelan */
  useFrame((state) => {
    if (reducedMotion) {
      WIN_MAT.emissiveIntensity = 1.6
      return
    }
    const t = state.clock.elapsedTime
    WIN_MAT.emissiveIntensity = 1.55 + Math.sin(t * 1.25) * 0.2
  })

  return (
    <group position={[hx, 0, hz]}>
      {/* platform + pagar */}
      <mesh geometry={G_CYL} material={M.woodLight} scale={[1.45, 0.16, 1.45]} position={[0, 3.55, 0]} />
      <mesh geometry={G_CYL} material={M.woodLight} scale={[1.28, 0.028, 1.28]} rotation={[Math.PI / 2, 0, 0]} position={[0, 3.97, 0]} />
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2
        return <mesh key={i} geometry={G_BOX} material={M.woodLight} scale={[0.06, 0.42, 0.06]} position={[Math.cos(a) * 1.28, 3.77, Math.sin(a) * 1.28]} />
      })}
      {/* badan rumah + atap limas lumut */}
      <mesh geometry={G_BOX} material={M.wood} scale={[1.5, 1.25, 1.3]} position={[0.25, 4.26, -0.55]} />
      <mesh geometry={HERO_ROOF} material={M.moss} rotation={[0, Math.PI / 4, 0]} position={[0.25, 5.34, -0.55]} />
      {/* pintu lengkung + gagang */}
      <mesh geometry={G_BOX} material={M.woodDark} scale={[0.4, 0.6, 0.05]} position={[0.05, 3.94, 0.12]} />
      <mesh geometry={G_CYL} material={M.woodDark} scale={[0.2, 0.05, 0.2]} rotation={[Math.PI / 2, 0, 0]} position={[0.05, 4.24, 0.12]} />
      <mesh geometry={G_CYL} material={M.gold} scale={[0.02, 0.02, 0.02]} position={[-0.08, 3.88, 0.16]} />
      {/* jendela emissive hangat */}
      <mesh geometry={G_BOX} material={WIN_MAT} scale={[0.26, 0.26, 0.05]} position={[-0.45, 4.3, 0.12]} />
      <mesh geometry={G_BOX} material={WIN_MAT} scale={[0.26, 0.26, 0.05]} position={[0.62, 4.3, 0.12]} />
      <mesh geometry={G_CYL} material={WIN_MAT} scale={[0.13, 0.05, 0.13]} rotation={[0, 0, Math.PI / 2]} position={[1.03, 4.25, -0.55]} />
      {/* tangga pita: anak tangga instanced + dua rel heliks */}
      <instancedMesh ref={stairs} args={[undefined, undefined, STAIR_COUNT]} geometry={G_BOX} material={M.woodLight} />
      <mesh geometry={rails[0]} material={M.woodDark} />
      <mesh geometry={rails[1]} material={M.woodDark} />
    </group>
  )
}

/* ================= barisan jamur glow ================= */

const MUSHROOMS: Array<{ x: number; z: number; s: number; pulse: boolean }> = [
  { x: 1.62, z: 4.7, s: 0.85, pulse: false },
  { x: 1.45, z: 3.75, s: 1.1, pulse: true },
  { x: 1.7, z: 2.8, s: 0.75, pulse: false },
  { x: 1.5, z: 1.85, s: 1.25, pulse: false },
  { x: 1.68, z: 0.9, s: 0.9, pulse: true },
  { x: 1.42, z: -0.05, s: 1.05, pulse: false },
  { x: 1.6, z: -1.1, s: 0.8, pulse: true },
]

export function Mushrooms({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  const list = isMobile ? MUSHROOMS.slice(0, 5) : MUSHROOMS
  const mats = useRef<Array<THREE.MeshStandardMaterial | null>>([])

  /* beberapa topi berdenyut lembut */
  useFrame((state) => {
    if (reducedMotion) {
      for (let i = 0; i < mats.current.length; i++) {
        const m = mats.current[i]
        if (m) m.emissiveIntensity = 0.6
      }
      return
    }
    const t = state.clock.elapsedTime
    for (let i = 0; i < mats.current.length; i++) {
      const m = mats.current[i]
      if (m) m.emissiveIntensity = 0.42 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.8 + i * 1.9))
    }
  })

  return (
    <>
      {list.map((mk, i) => {
        const stemH = 0.34 * mk.s
        return (
          <group key={i} position={[mk.x, 0, mk.z]}>
            <mesh geometry={G_CYL} material={M.cream} scale={[0.07 * mk.s, stemH, 0.07 * mk.s]} position={[0, stemH / 2, 0]} />
            <mesh geometry={G_DOME} scale={[0.19 * mk.s, 0.15 * mk.s, 0.19 * mk.s]} position={[0, stemH, 0]} rotation={[0, i * 0.7, 0]}>
              {mk.pulse ? (
                <meshStandardMaterial color={C.mushroom} emissive={C.mushroom} emissiveIntensity={0.4} roughness={0.65} ref={(el) => { mats.current[i] = el }} />
              ) : (
                <meshStandardMaterial color={C.mushroom} emissive={C.mushroom} emissiveIntensity={0.34} roughness={0.65} />
              )}
            </mesh>
          </group>
        )
      })}
    </>
  )
}

/* ================= rumput (instanced) ================= */

export function Grass({ isMobile }: { isMobile: boolean }) {
  const count = isMobile ? 30 : 80
  const ref = useRef<THREE.InstancedMesh | null>(null)

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const d = new THREE.Object3D()
    const rng = mulberry32(33)
    let placed = 0
    let guard = 0
    while (placed < count && guard++ < count * 10) {
      const a = rng() * Math.PI * 2
      const r = 2.2 + rng() * 9.3
      const x = Math.cos(a) * r
      const z = Math.sin(a) * r + 2
      if (Math.abs(x) < 1.3 && z > -1.5 && z < 12.8) continue /* jalur */
      if (Math.hypot(x - 2.5, z - 2.1) < 1.5) continue /* area tunggul */
      if (x > 1.0 && x < 2.3 && z > -1.8 && z < 5.6) continue /* barisan jamur */
      const h = 0.55 + rng() * 0.95
      d.position.set(x, h / 2, z)
      d.rotation.set((rng() - 0.5) * 0.2, rng() * Math.PI, (rng() - 0.5) * 0.2)
      d.scale.set(0.05, h, 0.05)
      d.updateMatrix()
      mesh.setMatrixAt(placed, d.matrix)
      placed++
    }
    mesh.count = placed
    mesh.instanceMatrix.needsUpdate = true
  }, [count])

  return <instancedMesh key={count} ref={ref} args={[undefined, undefined, count]} geometry={G_CONE} material={M.grass} frustumCulled={false} />
}

/* ================= glade berbunga (bab gallery) ================= */

const FLOWER_COLORS = [C.glow, C.mushroom, '#F5F0DC']

export function Flowers({ isMobile }: { isMobile: boolean }) {
  const count = isMobile ? 12 : 22
  const stems = useRef<THREE.InstancedMesh | null>(null)
  const heads = useRef<THREE.InstancedMesh | null>(null)

  useLayoutEffect(() => {
    const s = stems.current
    const hd = heads.current
    if (!s || !hd) return
    const d = new THREE.Object3D()
    const rng = mulberry32(57)
    const col = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2
      const r = rng() * 1.55
      const x = -3.3 + Math.cos(a) * r
      const z = 3.3 + Math.sin(a) * r * 0.85
      const h = 0.18 + rng() * 0.14
      d.position.set(x, h / 2 + 0.02, z)
      d.rotation.set(0, rng() * Math.PI, (rng() - 0.5) * 0.2)
      d.scale.set(0.016, h, 0.016)
      d.updateMatrix()
      s.setMatrixAt(i, d.matrix)
      d.position.set(x, h + 0.045, z)
      d.rotation.set(rng() * 3, rng() * 3, 0)
      d.scale.setScalar(0.045 + rng() * 0.03)
      d.updateMatrix()
      hd.setMatrixAt(i, d.matrix)
      hd.setColorAt(i, col.set(FLOWER_COLORS[Math.floor(rng() * FLOWER_COLORS.length)]))
    }
    s.instanceMatrix.needsUpdate = true
    hd.instanceMatrix.needsUpdate = true
    if (hd.instanceColor) hd.instanceColor.needsUpdate = true
  }, [count])

  return (
    <>
      <instancedMesh key={`s${count}`} ref={stems} args={[undefined, undefined, count]} geometry={G_CYL} material={M.moss} frustumCulled={false} />
      <instancedMesh key={`h${count}`} ref={heads} args={[undefined, undefined, count]} geometry={G_ICO} frustumCulled={false}>
        <meshStandardMaterial color="#ffffff" emissive={C.glow} emissiveIntensity={0.4} roughness={0.7} />
      </instancedMesh>
    </>
  )
}
