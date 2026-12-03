'use client'

/**
 * FAREWELL — WORLD 01 "Sakura Memory Garden" (Kak Renny).
 * Taman sakura senja: torii di tepi kolam, lentera terapung, kupu-kupu,
 * kelopak berjatuhan (instanced), meja batu dengan amplop pesan interaktif.
 */

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import type { WorldSceneProps } from '../shared/types'
import { Realism, keyLightShadowProps } from '../shared/realism'
import { DnaStage } from '@/three-dna'
import WorldEnvironment from '../shared/WorldEnvironment'
import type { MessageDTO } from '@/lib/types'

/* ── palet ── */
const C = {
  blush: '#E8A0B4',
  blushDeep: '#D67E9A',
  cream: '#FFF6EC',
  plum: '#4A2B3A',
  sage: '#9CB89C',
  sageDeep: '#6E8A6E',
  water: '#7FB0B8',
  stone: '#8E86A0',
  wood: '#8A5A4F',
  gold: '#F5C868',
}

/* ── kamera per chapter ── */
const CAMS: Record<string, { pos: [number, number, number]; look: [number, number, number] }> = {
  welcome: { pos: [0.4, 2.3, 7.2], look: [0, 1.4, 0] },
  messages: { pos: [1.9, 1.6, 4.4], look: [0.3, 0.95, 0.9] },
  gallery: { pos: [-3.4, 2.1, 4.6], look: [-1.9, 0.5, -0.8] },
  music: { pos: [-2.1, 2.1, 3.4], look: [-2.7, 2.7, -1.4] },
  closing: { pos: [0.2, 6.6, 9.6], look: [0, 1.1, 0] },
}

/* ── material dianimasikan per-frame → module scope ── */
const sealMats = Array.from({ length: 4 }, () =>
  new THREE.MeshStandardMaterial({ color: '#D67E9A', emissive: '#E8A0B4', emissiveIntensity: 1.2, roughness: 0.4 })
)
const lanternMat = new THREE.MeshStandardMaterial({ color: '#FFB865', emissive: '#FFAA55', emissiveIntensity: 3.8 })
const waterMat = new THREE.MeshStandardMaterial({ color: C.water, transparent: true, opacity: 0.85, roughness: 0.15 })
const rippleMat = new THREE.MeshBasicMaterial({ color: '#F5E8EE', transparent: true, opacity: 0.35 })
const petalMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, side: THREE.DoubleSide })

function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/* ============================================================
   Kamera + atmosfer
   ============================================================ */

function CameraRig({ chapter, reducedMotion }: { chapter: string; reducedMotion: boolean }) {
  const look = useRef(new THREE.Vector3(0, 1.4, 0))
  const init = useRef(false)

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const camera = state.camera
    const cam = CAMS[chapter] ?? CAMS.welcome
    const d = THREE.MathUtils.damp
    if (reducedMotion) {
      camera.position.set(...cam.pos)
      look.current.set(...cam.look)
    } else {
      if (!init.current) {
        camera.position.set(cam.pos[0], cam.pos[1] + 3.4, cam.pos[2] + 2.5)
        init.current = true
      }
      const sway = Math.sin(state.clock.elapsedTime * 0.24) * 0.22
      camera.position.x = d(camera.position.x, cam.pos[0] + sway, 1.4, dt)
      camera.position.y = d(camera.position.y, cam.pos[1] + Math.sin(state.clock.elapsedTime * 0.32) * 0.08, 1.4, dt)
      camera.position.z = d(camera.position.z, cam.pos[2], 1.4, dt)
    }
    look.current.x = d(look.current.x, cam.look[0], 1.4, dt)
    look.current.y = d(look.current.y, cam.look[1], 1.4, dt)
    look.current.z = d(look.current.z, cam.look[2], 1.4, dt)
    camera.lookAt(look.current)
  })
  return null
}

/* ============================================================
   Pohon sakura bergoyang
   ============================================================ */

function SakuraTree({ position, scale = 1, seed = 1 }: { position: [number, number, number]; scale?: number; seed?: number }) {
  const crown = useRef<THREE.Group>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (crown.current) {
      crown.current.rotation.z = Math.sin(t * 0.5 + seed) * 0.035
      crown.current.rotation.x = Math.cos(t * 0.35 + seed) * 0.02
    }
  })
  const r = rng(seed * 97)
  const clusters = Array.from({ length: 5 }, () => ({
    pos: [(r() - 0.5) * 2.4, 2.2 + r() * 1.5, (r() - 0.5) * 2.2] as [number, number, number],
    rad: 0.55 + r() * 0.5,
  }))
  return (
    <group position={position} scale={scale}>
      {/* batang */}
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.22, 0.34, 2.2, 10]} />
        <meshStandardMaterial color="#6B4A44" roughness={0.9} />
      </mesh>
      {/* dahan */}
      <mesh position={[0.5, 2.0, 0.2]} rotation={[0, 0, -0.5]}>
        <cylinderGeometry args={[0.07, 0.12, 1.4, 8]} />
        <meshStandardMaterial color="#6B4A44" roughness={0.9} />
      </mesh>
      <mesh position={[-0.45, 2.2, -0.1]} rotation={[0, 0, 0.55]}>
        <cylinderGeometry args={[0.06, 0.11, 1.3, 8]} />
        <meshStandardMaterial color="#6B4A44" roughness={0.9} />
      </mesh>
      {/* tajuk bunga bergoyang */}
      <group ref={crown} position={[0, 0, 0]}>
        {clusters.map((cl, i) => (
          <mesh key={i} position={cl.pos}>
            <icosahedronGeometry args={[cl.rad, 1]} />
            <meshStandardMaterial color={i % 2 ? C.blush : C.cream} roughness={0.75} />
          </mesh>
        ))}
        {/* kelopak kecil di tepi */}
        <mesh position={[0.9, 2.4, 0.7]} scale={[1, 0.7, 1]}>
          <icosahedronGeometry args={[0.34, 1]} />
          <meshStandardMaterial color={C.blushDeep} roughness={0.75} />
        </mesh>
      </group>
    </group>
  )
}

/* ============================================================
   Kolam + lentera terapung + torii
   ============================================================ */

function Pond() {
  const ripple = useRef<THREE.Mesh>(null)
  const lantern = useRef<THREE.Group>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (ripple.current) {
      const s = 1 + ((t * 0.35) % 1)
      ripple.current.scale.setScalar(s)
      const rippleMat = ripple.current.material as THREE.Material
      rippleMat.opacity = 0.35 * (1 - ((t * 0.35) % 1))
    }
    if (lantern.current) {
      lantern.current.position.y = 0.06 + Math.sin(t * 0.8) * 0.03
      lantern.current.rotation.y = t * 0.15
    }
  })
  return (
    <group position={[-1.9, 0, -0.8]}>
      {/* cekungan */}
      <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.3, 36]} />
        <meshStandardMaterial color="#5A6A72" roughness={0.9} />
      </mesh>
      {/* air */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.15, 36]} />
        <primitive object={waterMat} attach="material" />
      </mesh>
      {/* riak */}
      <mesh ref={ripple} position={[0.5, 0.05, 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.24, 0.3, 24]} />
        <primitive object={rippleMat} attach="material" />
      </mesh>
      {/* batu tepi */}
      {[
        [2.3, 0.1, 0.4],
        [1.8, 0.1, -1.4],
        [-1.5, 0.1, 1.7],
        [0.4, 0.1, 2.25],
        [-2.1, 0.1, -0.9],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} scale={[1, 0.6, 1]}>
          <icosahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color={C.stone} roughness={0.95} />
        </mesh>
      ))}
      {/* lentera terapung */}
      <group ref={lantern} position={[0.7, 0.06, 0.5]}>
        <mesh>
          <cylinderGeometry args={[0.16, 0.19, 0.22, 8]} />
          <meshStandardMaterial color="#C99D5F" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.1, 8]} />
          <primitive object={lanternMat} attach="material" />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <coneGeometry args={[0.14, 0.1, 8]} />
          <meshStandardMaterial color="#C99D5F" roughness={0.7} />
        </mesh>
        <pointLight position={[0, 0.2, 0]} intensity={2.2} color="#F5D6DE" distance={3.2} decay={2} />
      </group>
      {/* torii di tepi kolam */}
      <group position={[-1.4, 0, -1.9]} rotation={[0, 0.4, 0]}>
        <mesh position={[-0.65, 1.05, 0]}>
          <cylinderGeometry args={[0.11, 0.13, 2.1, 10]} />
          <meshStandardMaterial color="#B96A6E" roughness={0.75} />
        </mesh>
        <mesh position={[0.65, 1.05, 0]}>
          <cylinderGeometry args={[0.11, 0.13, 2.1, 10]} />
          <meshStandardMaterial color="#B96A6E" roughness={0.75} />
        </mesh>
        <mesh position={[0, 2.05, 0]}>
          <boxGeometry args={[1.9, 0.16, 0.2]} />
          <meshStandardMaterial color="#B96A6E" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.72, 0]}>
          <boxGeometry args={[1.6, 0.11, 0.17]} />
          <meshStandardMaterial color="#8A4A50" roughness={0.75} />
        </mesh>
        <mesh position={[0, 2.2, 0]} scale={[1, 0.5, 1]}>
          <boxGeometry args={[2.1, 0.1, 0.24]} />
          <meshStandardMaterial color="#8A4A50" roughness={0.75} />
        </mesh>
      </group>
    </group>
  )
}

/* ============================================================
   Meja batu + amplop pesan interaktif
   ============================================================ */

function EnvelopeMessages({ messages, readIds, onOpenMessage }: { messages: MessageDTO[]; readIds: string[]; onOpenMessage: (id: string) => void }) {
  const envs = useRef<Record<string, THREE.Group | null>>({})
  const hover = useRef<Record<string, boolean>>({})

  useFrame((state) => {
    const t = state.clock.elapsedTime
    messages.forEach((m, i) => {
      const g = envs.current[m.id]
      if (!g) return
      const unread = !readIds.includes(m.id)
      // melayang pelan; belum dibaca: bergetar halus
      const jitter = unread ? Math.sin(t * 6 + i * 2.1) * 0.018 : 0
      g.position.y = 1.06 + Math.sin(t * 1.1 + i * 1.4) * 0.05 + jitter
      g.rotation.y = -0.35 + i * 0.22 + Math.sin(t * 0.6 + i) * 0.05
      const hov = hover.current[m.id] ? 0.06 : 0
      g.position.x = 0.3 + i * 0.62 + hov
      // segel berdenyut bila belum dibaca
      const mat = sealMats[i] ?? sealMats[0]
      mat.emissiveIntensity = unread ? 1.1 + Math.sin(t * 2.6 + i * 1.9) * 0.55 : 0.18
    })
  })

  if (messages.length === 0) {
    return (
      <group>
        {/* empty state: amplop kosong berdebu tergeletak */}
        <mesh position={[0.55, 0.84, 0.85]} rotation={[-Math.PI / 2 + 0.14, 0.4, 0]}>
          <boxGeometry args={[0.42, 0.3, 0.02]} />
          <meshStandardMaterial color="#B8A8A8" roughness={0.9} />
        </mesh>
      </group>
    )
  }

  return (
    <group>
      {/* meja batu rendah */}
      <mesh position={[0.55, 0.62, 0.85]}>
        <cylinderGeometry args={[1.15, 1.3, 0.22, 18]} />
        <meshStandardMaterial color={C.stone} roughness={0.95} />
      </mesh>
      <mesh position={[0.55, 0.28, 0.85]}>
        <cylinderGeometry args={[0.5, 0.62, 0.5, 14]} />
        <meshStandardMaterial color="#7A7288" roughness={0.95} />
      </mesh>
      {/* kelopak di meja */}
      <mesh position={[0.1, 0.735, 1.3]} rotation={[-Math.PI / 2, 0.4, 0]}>
        <planeGeometry args={[0.08, 0.06]} />
        <meshStandardMaterial color={C.blush} roughness={0.7} />
      </mesh>

      {messages.map((m, i) => (
        <group
          key={m.id}
          ref={(o) => {
            envs.current[m.id] = o
          }}
          position={[0.3 + i * 0.62, 1.06, 0.85]}
          rotation={[0.1, -0.35 + i * 0.22, 0]}
          onPointerDown={(e) => {
            e.stopPropagation()
            onOpenMessage(m.id)
          }}
          onPointerOver={(e) => {
            e.stopPropagation()
            hover.current[m.id] = true
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            hover.current[m.id] = false
            document.body.style.cursor = 'auto'
          }}
        >
          {/* badan amplop */}
          <mesh>
            <boxGeometry args={[0.42, 0.3, 0.025]} />
            <meshStandardMaterial color={C.cream} roughness={0.8} />
          </mesh>
          {/* lipatan depan */}
          <mesh position={[0, 0.0, 0.014]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.42, 0.15, 0.012]} />
            <meshStandardMaterial color="#F2E4D4" roughness={0.8} />
          </mesh>
          {/* segel lilin */}
          <mesh position={[0.08, 0.02, 0.026]}>
            <cylinderGeometry args={[0.05, 0.05, 0.02, 12]} />
            <primitive object={sealMats[i] ?? sealMats[0]} attach="material" />
          </mesh>
          {/* surat yang menjulur */}
          <mesh position={[-0.03, 0.17, 0]}>
            <boxGeometry args={[0.3, 0.18, 0.01]} />
            <meshStandardMaterial color="#FFF6EC" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ============================================================
   Kelopak berjatuhan (instanced)
   ============================================================ */

function PetalFall({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const seeds = useRef(
    Array.from({ length: count }, (_, i) => ({
      x: (Math.sin(i * 12.9898) * 43758.5453) % 1 * 14 - 7,
      z: (Math.sin(i * 78.233 + 4) * 12543.987) % 1 * 8 - 4,
      y: ((Math.sin(i * 43.7 + 2) * 9821.33) % 1) * 8,
      speed: 0.35 + ((Math.sin(i * 91.7) * 4231.7) % 1) * 0.5,
      phase: (Math.sin(i * 17.3) * 9999.7) % 6.28,
      rot: (Math.sin(i * 55.1) * 7777.7) % 6.28,
    }))
  )
  const dummy = useRef(new THREE.Object3D())
  const color = useRef(new THREE.Color())

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const m = mesh.current
    if (!m) return
    const t = state.clock.elapsedTime
    seeds.current.forEach((s, i) => {
      s.y -= s.speed * dt
      if (s.y < 0) {
        s.y = 7.5 + (i % 3)
      }
      const drift = Math.sin(t * 0.7 + s.phase) * 0.6
      dummy.current.position.set(s.x + drift, s.y, s.z + Math.cos(t * 0.5 + s.phase) * 0.4)
      dummy.current.rotation.set(s.rot + t * 0.9, s.rot + t * 0.6, s.rot + t * 1.1)
      dummy.current.updateMatrix()
      m.setMatrixAt(i, dummy.current.matrix)
    })
    m.instanceMatrix.needsUpdate = true
    // warna gradasi blush→putih
    for (let i = 0; i < count; i++) {
      const mix = (i % 7) / 7
      color.current.setRGB(1, 0.72 + mix * 0.25, 0.78 + mix * 0.21)
      m.setColorAt(i, color.current)
    }
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <circleGeometry args={[0.052, 7]} />
      <primitive object={petalMat} attach="material" />
    </instancedMesh>
  )
}

/* ============================================================
   Kupu-kupu
   ============================================================ */

function Butterflies() {
  const a = useRef<THREE.Group>(null)
  const b = useRef<THREE.Group>(null)
  const wingA = useRef<THREE.Group>(null)
  const wingB = useRef<THREE.Group>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (a.current) {
      a.current.position.set(Math.sin(t * 0.5) * 2.6, 1.6 + Math.sin(t * 0.9) * 0.4, Math.cos(t * 0.7) * 1.8 + 0.4)
      a.current.rotation.y = t * 0.5
    }
    if (b.current) {
      b.current.position.set(Math.cos(t * 0.4 + 2) * 2.2, 2.1 + Math.sin(t * 0.7 + 1) * 0.3, Math.sin(t * 0.55 + 1) * 2.0)
      b.current.rotation.y = -t * 0.4
    }
    if (wingA.current) wingA.current.rotation.z = Math.sin(t * 12) * 0.7
    if (wingB.current) wingB.current.rotation.z = Math.sin(t * 13 + 1) * 0.7
  })
  const wing = (color: string) => (
    <group>
      <mesh position={[0.09, 0, 0]} rotation={[0, 0.2, 0.2]}>
        <planeGeometry args={[0.18, 0.13]} />
        <meshStandardMaterial color={color} roughness={0.6} side={THREE.DoubleSide} transparent opacity={0.92} />
      </mesh>
      <mesh position={[-0.09, 0, 0]} rotation={[0, -0.2, -0.2]}>
        <planeGeometry args={[0.18, 0.13]} />
        <meshStandardMaterial color={color} roughness={0.6} side={THREE.DoubleSide} transparent opacity={0.92} />
      </mesh>
    </group>
  )
  return (
    <group>
      <group ref={a}>
        <mesh scale={[1, 1.4, 1]}>
          <capsuleGeometry args={[0.015, 0.08, 4, 6]} />
          <meshStandardMaterial color={C.plum} />
        </mesh>
        <group ref={wingA}>{wing(C.gold)}</group>
      </group>
      <group ref={b}>
        <mesh scale={[1, 1.4, 1]}>
          <capsuleGeometry args={[0.015, 0.08, 4, 6]} />
          <meshStandardMaterial color={C.plum} />
        </mesh>
        <group ref={wingB}>{wing(C.blush)}</group>
      </group>
    </group>
  )
}

/* ============================================================
   SCENE
   ============================================================ */

export default function Scene({ chapter, reducedMotion, isMobile, data, readIds, onOpenMessage }: WorldSceneProps) {
  const messages = data?.messages ?? []
  return (
    <group>
      <CameraRig chapter={chapter} reducedMotion={reducedMotion} />

      {/* DNA visual golden-dna: langit fisik senja + matahari berbayang + IBL
          dari langit + kabut aerial + pipeline post (bloom lentera, grade film).
          Profil "sakuraSunset" — senja jepang lembut, matahari nyaris terbenam. */}
      <DnaStage
        profile="sakuraSunset"
        isMobile={isMobile}
        sky
        shadowRadius={12}
        fogMultiplier={0.9}
        overrides={{ godrays: isMobile ? 0 : 0.16 }}
      />
      <Realism exposure={1} shadows={!isMobile} />
      <WorldEnvironment world="sakura" isMobile={isMobile} />
      {/* lentera tetap punya cahaya nyata sendiri (bukan sekadar emisif) */}
      <ambientLight intensity={0.18} color="#E8C8D8" />

      {/* tanah taman */}
      <mesh position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[16, 48]} />
        <meshStandardMaterial color={C.sage} roughness={1} />
      </mesh>
      {/* rumput kecil */}
      {Array.from({ length: isMobile ? 26 : 48 }).map((_, i) => {
        const r1 = (Math.sin(i * 12.9 + 7) * 43758.5) % 1
        const r2 = (Math.sin(i * 78.2 + 3) * 12345.6) % 1
        return (
          <mesh key={i} position={[r1 * 12 - 6, 0.08, r2 * 8 - 4]} scale={[1, 1 + (i % 3) * 0.4, 1]}>
            <coneGeometry args={[0.045, 0.2, 5]} />
            <meshStandardMaterial color={i % 3 ? C.sageDeep : C.sage} roughness={1} />
          </mesh>
        )
      })}

      {/* komposisi taman */}
      <SakuraTree position={[-2.8, 0, -1.6]} scale={1.15} seed={3} />
      <SakuraTree position={[2.9, 0, -2.0]} scale={0.92} seed={7} />
      <Pond />
      <EnvelopeMessages messages={messages} readIds={readIds} onOpenMessage={onOpenMessage} />
      <Butterflies />
      <PetalFall count={isMobile ? 140 : 320} />

      {/* fireflies senja */}
      <Sparkles count={isMobile ? 40 : 90} scale={[12, 4, 8]} position={[0, 2, 0]} size={2.4} speed={0.32} color="#F5D6DE" opacity={0.6} />

      {/* lampion kecil di batang pohon (music chapter anchor) */}
      <group position={[-2.8, 1.8, -1.2]}>
        <mesh rotation={[0, 0, 0.1]}>
          <cylinderGeometry args={[0.01, 0.01, 0.5, 4]} />
          <meshStandardMaterial color="#8A5A4F" />
        </mesh>
        <mesh position={[0.12, -0.32, 0]}>
          <cylinderGeometry args={[0.12, 0.15, 0.24, 8]} />
          <primitive object={lanternMat} attach="material" />
        </mesh>
        <pointLight position={[0.12, -0.32, 0]} intensity={2.0} color="#F5D6DE" distance={3.8} decay={2} />
      </group>
    </group>
  )
}
