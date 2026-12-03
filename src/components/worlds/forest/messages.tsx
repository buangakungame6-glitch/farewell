'use client'

/**
 * FAREWELL — WORLD 04 · objek pesan interaktif: Buku Kenangan di atas tunggul kayu.
 * Belum dibaca → glow emas berdenyut; dibaca → tenang; kosong → buku tertutup.
 */

import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { MessageDTO } from '@/lib/types'
import { C } from './lib'
import { Blob } from './parts'

const damp = THREE.MathUtils.damp

const G_BOX = new THREE.BoxGeometry(1, 1, 1)
const G_CIRCLE = new THREE.CircleGeometry(1, 24)
const G_CYL = new THREE.CylinderGeometry(1, 1, 1, 12)

const M_STUMP = new THREE.MeshStandardMaterial({ color: C.wood, roughness: 0.9 })
const M_STUMP_TOP = new THREE.MeshStandardMaterial({ color: C.woodLight, roughness: 0.85 })
const M_COVER = new THREE.MeshStandardMaterial({ color: C.cover, roughness: 0.55 })
const M_SPINE = new THREE.MeshStandardMaterial({ color: C.gold, roughness: 0.45 })
const M_RIBBON = new THREE.MeshStandardMaterial({ color: C.mushroom, roughness: 0.8 })
const M_PAGES = new THREE.MeshStandardMaterial({ color: C.paper, roughness: 0.9 })
/** hitbox tak terlihat untuk area klik lega */
const M_HIT = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, color: '#000000' })

/** pool level-modul (maks 4 buku pesan) — material animasi per-buku, bebas dimutasi useFrame */
const PAGE_MATS = Array.from({ length: 4 }, () => new THREE.MeshStandardMaterial({ color: C.paper, emissive: new THREE.Color(C.glow), emissiveIntensity: 0.3, roughness: 0.9 }))
const HALO_MATS = Array.from(
  { length: 4 },
  () =>
    new THREE.MeshStandardMaterial({
      color: '#000000',
      emissive: new THREE.Color(C.glow),
      emissiveIntensity: 1.6,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    })
)

/** tunggul disusun melengkung kecil menghadap kamera bab messages. */
function stumpArc(n: number): Array<[number, number]> {
  const cx = 2.5
  const cz = 2.1
  return Array.from({ length: n }, (_, i) => {
    const k = n === 1 ? 0 : i / (n - 1) - 0.5
    return [cx + k * 2.3, cz - Math.abs(k) * 0.55]
  })
}

interface MessageStumpsProps {
  messages: MessageDTO[]
  readIds: string[]
  reducedMotion: boolean
  onOpenMessage: (id: string) => void
}

export function MessageStumps({ messages, readIds, reducedMotion, onOpenMessage }: MessageStumpsProps) {
  if (messages.length === 0) return <EmptyStump />
  const positions = stumpArc(messages.length)
  return (
    <>
      {messages.map((m, i) => (
        <MessageStump
          key={m.id}
          msg={m}
          read={readIds.includes(m.id)}
          index={i}
          pos={positions[i]}
          reducedMotion={reducedMotion}
          onOpenMessage={onOpenMessage}
        />
      ))}
    </>
  )
}

interface StumpProps {
  msg: MessageDTO
  read: boolean
  index: number
  pos: [number, number]
  reducedMotion: boolean
  onOpenMessage: (id: string) => void
}

function MessageStump({ msg, read, index, pos, reducedMotion, onOpenMessage }: StumpProps) {
  const book = useRef<THREE.Group | null>(null)
  const hovered = useRef(false)
  const hover = useRef(0)
  const t = useRef(index * 1.7)

  /* pastikan kursor kembali normal saat komponen dilepas */
  useEffect(() => () => { document.body.style.cursor = '' }, [])

  useFrame((_, dRaw) => {
    const dt = Math.min(dRaw, 0.05)
    t.current += dt
    hover.current = damp(hover.current, hovered.current ? 1 : 0, 9, dt)

    const b = book.current
    if (b) {
      b.position.y = 0.79 + (reducedMotion ? 0 : Math.sin(t.current * 1.1 + index) * 0.012)
      b.scale.setScalar(1 + hover.current * 0.09)
      if (!reducedMotion) b.rotation.y = -0.35 + Math.sin(t.current * 0.55 + index) * 0.02
    }

    const pulse = read ? 0.16 : reducedMotion ? 0.5 : 0.32 + 0.55 * (0.5 + 0.5 * Math.sin(t.current * 2.1 + index * 2.2))
    /* material diakses langsung dari scope modul (bukan alias lokal) */
    PAGE_MATS[index % PAGE_MATS.length].emissiveIntensity = pulse + hover.current * 0.45

    const haloBase = read ? 0.04 : reducedMotion ? 0.14 : 0.12 + 0.09 * (0.5 + 0.5 * Math.sin(t.current * 2.1 + index * 2.2))
    HALO_MATS[index % HALO_MATS.length].opacity = haloBase + hover.current * 0.16
  })

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    hovered.current = true
    document.body.style.cursor = 'pointer'
  }
  const onOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    hovered.current = false
    document.body.style.cursor = ''
  }
  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    onOpenMessage(msg.id)
  }

  return (
    <group position={[pos[0], 0, pos[1]]}>
      {/* tunggul kayu */}
      <mesh geometry={G_CYL} material={M_STUMP} scale={[0.4, 0.72, 0.4]} position={[0, 0.36, 0]} />
      <mesh geometry={G_CYL} material={M_STUMP_TOP} scale={[0.41, 0.045, 0.41]} position={[0, 0.74, 0]} />
      <Blob r={0.62} />

      {/* buku kenangan terbuka */}
      <group ref={book} position={[0, 0.79, 0]} rotation={[0, -0.35, 0]}>
        <mesh geometry={G_BOX} material={PAGE_MATS[index % PAGE_MATS.length]} scale={[0.29, 0.026, 0.4]} position={[-0.15, 0.045, 0]} rotation={[0, 0, 0.16]} />
        <mesh geometry={G_BOX} material={PAGE_MATS[index % PAGE_MATS.length]} scale={[0.29, 0.026, 0.4]} position={[0.15, 0.045, 0]} rotation={[0, 0, -0.16]} />
        <mesh geometry={G_BOX} material={M_COVER} scale={[0.32, 0.018, 0.44]} position={[-0.165, 0.005, 0]} rotation={[0, 0, 0.16]} />
        <mesh geometry={G_BOX} material={M_COVER} scale={[0.32, 0.018, 0.44]} position={[0.165, 0.005, 0]} rotation={[0, 0, -0.16]} />
        <mesh geometry={G_BOX} material={M_SPINE} scale={[0.06, 0.05, 0.44]} position={[0, 0.02, 0]} />
        <mesh geometry={G_BOX} material={M_RIBBON} scale={[0.045, 0.012, 0.16]} position={[0.19, 0.075, 0.02]} />
        {/* area klik lebih besar daripada visual */}
        <mesh
          geometry={G_BOX}
          material={M_HIT}
          scale={[0.95, 0.6, 0.85]}
          position={[0, 0.1, 0]}
          onPointerOver={onOver}
          onPointerOut={onOut}
          onPointerDown={onDown}
        />
      </group>

      {/* halo lembut di atas & belakang buku */}
      <mesh geometry={G_CIRCLE} material={HALO_MATS[index % HALO_MATS.length]} position={[0, 1.28, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.62, 0.62, 1]} />
      <mesh geometry={G_CIRCLE} material={HALO_MATS[index % HALO_MATS.length]} position={[0, 1.02, 0.44]} scale={[0.58, 0.58, 1]} />
    </group>
  )
}

/** state kosong: tunggul dengan buku kosong tertutup (penanda tematik) */
function EmptyStump() {
  return (
    <group position={[2.5, 0, 2.1]}>
      <mesh geometry={G_CYL} material={M_STUMP} scale={[0.4, 0.72, 0.4]} position={[0, 0.36, 0]} />
      <mesh geometry={G_CYL} material={M_STUMP_TOP} scale={[0.41, 0.045, 0.41]} position={[0, 0.74, 0]} />
      <Blob r={0.62} />
      <mesh geometry={G_BOX} material={M_COVER} scale={[0.52, 0.05, 0.38]} position={[0, 0.79, 0]} rotation={[0, -0.3, 0]} />
      <mesh geometry={G_BOX} material={M_PAGES} scale={[0.48, 0.042, 0.34]} position={[0, 0.835, 0]} rotation={[0, -0.3, 0]} />
      <mesh geometry={G_BOX} material={M_COVER} scale={[0.52, 0.05, 0.38]} position={[0, 0.878, 0]} rotation={[0, -0.28, 0]} />
      <mesh geometry={G_BOX} material={M_RIBBON} scale={[0.05, 0.012, 0.14]} position={[0.14, 0.905, 0.1]} />
    </group>
  )
}
