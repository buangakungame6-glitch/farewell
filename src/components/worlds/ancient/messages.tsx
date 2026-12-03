'use client'

import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { MessageDTO } from '@/lib/types'
import { advanceWorldTime, setCursor } from './util'

/**
 * FAREWELL — World 03 "The Prehistoric Valley" (Kak Dea).
 * Objek pesan interaktif: RELIK AMBAR — kapsul telur ambar bercahaya dengan
 * kenangan terawetkan di dalamnya (sepasang siluet gelap kecil).
 * Belum dibaca → denyut kuat + melayang + berputar pelan; sudah dibaca →
 * redup tenang; kosong → DeadRelic: telur batu retak tanpa cahaya.
 * Mengikuti pola objek pesan interaktif dunia lain (hover scale-damp, setCursor,
 * onOpenMessage di pointerdown).
 */

const AMBER = '#F2A65A'
const AMBER_CORE = '#F5EAD3'
const INK = '#2A1B10'
const DEAD_GRAY = '#6E635A'
const CRACK = '#3A342E'

/** Gugus relik ambar (maks 4 pesan) di sekitar [2.2, 1.3, -1.8]. */
const RELIC_SPOTS: Array<[number, number, number]> = [
  [1.72, 1.12, -1.42],
  [2.62, 0.92, -1.34],
  [1.92, 1.56, -2.26],
  [2.86, 1.32, -2.32],
]

/** Titik tengah gugus — target kamera bab messages. */
export const RELIC_CENTER: [number, number, number] = [2.28, 1.22, -1.84]

/* ================= geometri & material statis (level modul) ================= */

const G_EGG = new THREE.SphereGeometry(0.24, 20, 16)
const G_CORE = new THREE.SphereGeometry(0.115, 14, 10)
const G_BUG = new THREE.SphereGeometry(1, 8, 6)
const G_SHARD = new THREE.IcosahedronGeometry(1, 0)
const G_CIRCLE = new THREE.CircleGeometry(1, 20)
const G_CRACK = new THREE.BoxGeometry(1, 1, 1)

const M_BUG = new THREE.MeshStandardMaterial({ color: INK, roughness: 0.9 })
const M_LEAF = new THREE.MeshStandardMaterial({ color: '#31411F', roughness: 0.9 })
const M_STONE = new THREE.MeshStandardMaterial({ color: DEAD_GRAY, roughness: 0.95 })
const M_CRACK = new THREE.MeshStandardMaterial({ color: CRACK, roughness: 1 })
const M_BLOB = new THREE.MeshStandardMaterial({ color: '#000000', transparent: true, opacity: 0.3, depthWrite: false, roughness: 1 })
const M_HIT = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, color: '#000000' })

/* ================= komponen AmberRelics ================= */

interface AmberRelicsProps {
  messages: MessageDTO[]
  readIds: string[]
  reducedMotion: boolean
  onOpenMessage: (id: string) => void
  glowTex: THREE.Texture
}

export function AmberRelics({ messages, readIds, reducedMotion, onOpenMessage, glowTex }: AmberRelicsProps) {
  if (messages.length === 0) {
    return <DeadRelic position={RELIC_CENTER} reducedMotion={reducedMotion} />
  }
  return (
    <>
      {messages.slice(0, 4).map((msg, i) => (
        <AmberRelic
          key={msg.id}
          msg={msg}
          index={i}
          base={RELIC_SPOTS[i % RELIC_SPOTS.length]}
          read={readIds.includes(msg.id)}
          reducedMotion={reducedMotion}
          onOpenMessage={onOpenMessage}
          glowTex={glowTex}
        />
      ))}
    </>
  )
}

interface AmberRelicProps {
  msg: MessageDTO
  index: number
  base: [number, number, number]
  read: boolean
  reducedMotion: boolean
  onOpenMessage: (id: string) => void
  glowTex: THREE.Texture
}

function AmberRelic({ msg, index, base, read, reducedMotion, onOpenMessage, glowTex }: AmberRelicProps) {
  const group = useRef<THREE.Group>(null)
  const core = useRef<THREE.Mesh>(null)
  const coreMat = useRef<THREE.MeshStandardMaterial>(null)
  const shellMat = useRef<THREE.MeshStandardMaterial>(null)
  const halo = useRef<THREE.SpriteMaterial>(null)
  const hover = useRef(false)
  const hoverScale = useRef(1)
  const t = useRef(0)
  const phase = index * 1.9

  useEffect(() => () => setCursor('auto'), [])

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    hover.current = true
    setCursor('pointer')
  }
  const onOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    hover.current = false
    setCursor('auto')
  }
  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    onOpenMessage(msg.id)
  }

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    const g = group.current
    if (!g) return
    hoverScale.current = THREE.MathUtils.damp(hoverScale.current, hover.current ? 1.28 : 1, 4, Math.min(delta, 0.05))

    /* melayang lembut + berputar pelan */
    g.position.set(base[0], base[1] + Math.sin(time * 0.5 + phase) * 0.07, base[2] + Math.cos(time * 0.42 + phase) * 0.05)
    g.rotation.y = time * 0.3
    g.scale.setScalar(hoverScale.current)

    const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + phase)
    if (!read) {
      /* belum dibaca: ambar berdenyut kuat (0.7 — 1.8) */
      if (coreMat.current) coreMat.current.emissiveIntensity = 1.5 + 2.2 * pulse
      if (core.current) core.current.scale.setScalar(1 + pulse * 0.1)
      if (halo.current) halo.current.opacity = 0.22 + 0.32 * pulse + (hover.current ? 0.12 : 0)
      if (shellMat.current) shellMat.current.emissiveIntensity = 0.28 + 0.3 * pulse
    } else {
      /* sudah dibaca: redup tenang */
      if (coreMat.current) coreMat.current.emissiveIntensity = 0.9 + (hover.current ? 0.3 : 0)
      if (core.current) core.current.scale.setScalar(1)
      if (halo.current) halo.current.opacity = 0.1 + (hover.current ? 0.08 : 0)
      if (shellMat.current) shellMat.current.emissiveIntensity = 0.22
    }
  })

  return (
    <>
      {/* bayangan lembut di tanah (statis, tak ikut melayang) */}
      <mesh geometry={G_CIRCLE} material={M_BLOB} rotation={[-Math.PI / 2, 0, 0]} position={[base[0], 0.04, base[2]]} scale={[0.42, 0.42, 1]} />
      <group ref={group} position={base} onPointerOver={onOver} onPointerOut={onOut} onPointerDown={onDown}>
        {/* inti ambar bercahaya */}
        <mesh ref={core} geometry={G_CORE}>
          <meshStandardMaterial ref={coreMat} color={AMBER_CORE} emissive={AMBER} emissiveIntensity={0.9} roughness={0.3} />
        </mesh>
        {/* siluet kenangan terawetkan: serangga purba & daun kecil */}
        <mesh geometry={G_BUG} material={M_BUG} position={[0.03, 0.05, 0.1]} scale={[0.05, 0.035, 0.045]} />
        <mesh geometry={G_BUG} material={M_LEAF} position={[-0.05, -0.04, 0.08]} scale={[0.045, 0.02, 0.06]} />
        {/* cangkang telur ambar translusen (scale telur [1, 1.25, 1]) */}
        <mesh geometry={G_EGG} scale={[1, 1.25, 1]}>
          <meshStandardMaterial ref={shellMat} color={AMBER} emissive={AMBER} emissiveIntensity={0.3} transparent opacity={0.5} roughness={0.18} depthWrite={false} />
        </mesh>
        {/* halo sprite ambar hangat */}
        <sprite scale={[1.65, 1.9, 1]}>
          <spriteMaterial ref={halo} map={glowTex} color={AMBER} transparent opacity={0.26} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
        </sprite>
        {/* area klik lebih besar daripada visual */}
        <mesh geometry={G_EGG} material={M_HIT} scale={[1.9, 2.3, 1.9]} />
      </group>
    </>
  )
}

/* ================= penanda kosong: telur batu retak ================= */

function DeadRelic({ position, reducedMotion }: { position: [number, number, number]; reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null)
  const t = useRef(0)

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    if (group.current) group.current.rotation.y = time * 0.1
  })

  return (
    <group ref={group} position={position}>
      {/* telur batu kelabu tanpa cahaya, sedikit miring */}
      <mesh geometry={G_EGG} material={M_STONE} scale={[1, 1.25, 1]} rotation={[0.14, 0, 0.1]} />
      {/* retakan tipis menempel di permukaan */}
      <mesh geometry={G_CRACK} material={M_CRACK} position={[0.02, 0.1, 0.215]} rotation={[0, 0, 0.2]} scale={[0.012, 0.16, 0.012]} />
      <mesh geometry={G_CRACK} material={M_CRACK} position={[-0.05, -0.04, 0.222]} rotation={[0, 0, -0.35]} scale={[0.01, 0.12, 0.01]} />
      {/* serpihan relik mati di sekitar */}
      {(
        [
          [0.3, -0.28, 0.18],
          [-0.34, 0.22, -0.2],
          [0.12, 0.4, 0.3],
          [-0.18, -0.42, -0.12],
        ] as const
      ).map((p, i) => (
        <mesh
          key={i}
          geometry={G_SHARD}
          material={M_STONE}
          position={[p[0], p[1], p[2]]}
          scale={0.05 + (i % 3) * 0.014}
          rotation={[i * 1.2, i * 0.9, i * 0.6]}
        />
      ))}
      {/* bayangan lembut di tanah */}
      <mesh geometry={G_CIRCLE} material={M_BLOB} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04 - position[1], 0]} scale={[0.4, 0.4, 1]} />
    </group>
  )
}
