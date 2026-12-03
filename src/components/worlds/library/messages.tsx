'use client'

/**
 * FAREWELL — WORLD 05 · objek pesan interaktif: empat buku menonjol dari rak.
 * Belum dibaca → menonjol jauh + punggung berdenyut hangat (material emisif
 * per-buku — tanpa mesh tambahan); dibaca → masuk rapi dan tenang.
 * Kosong → celah kosong + penanda buku tergeletak.
 */

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { MessageDTO } from '@/lib/types'
import { C, MSG_ROW_Y, leftShelfToWorld } from './lib'

const G_BOX = new THREE.BoxGeometry(1, 1, 1)

const M_BODY = new THREE.MeshLambertMaterial({ color: C.walnut })
const M_SPINE_GREEN = new THREE.MeshLambertMaterial({ color: C.inkGreen })
const M_SPINE_AMBER = new THREE.MeshLambertMaterial({ color: C.amber })
const M_RIBBON = new THREE.MeshLambertMaterial({ color: '#F5E8D0' })
const M_BOOKMARK = new THREE.MeshLambertMaterial({ color: C.amber })

/** punggung buku berdenyut — satu material per slot pesan (module scope) */
const SPINE_GLOW = Array.from({ length: 4 }, () =>
  new THREE.MeshLambertMaterial({ color: C.inkGreen, emissive: new THREE.Color('#F5D690'), emissiveIntensity: 0.6 })
)
const BODY_GLOW = Array.from({ length: 4 }, () => new THREE.MeshLambertMaterial({ color: C.walnut, emissive: new THREE.Color('#E8B968'), emissiveIntensity: 0.15 }))

/** slot local-x baris kedua rak kiri (4 buku) */
const MSG_SLOT_X = [-0.78, -0.26, 0.26, 0.78]
const FLUSH_Z = 0.12
const OUT_Z = 0.5
const BOOK_H = 0.68

interface ShelfMessageBooksProps {
  messages: MessageDTO[]
  readIds: string[]
  reducedMotion: boolean
  onOpenMessage: (id: string) => void
}

export function ShelfMessageBooks({ messages, readIds, reducedMotion, onOpenMessage }: ShelfMessageBooksProps) {
  if (messages.length === 0) return <EmptyGapMarker />
  return (
    <>
      {messages.slice(0, 4).map((m, i) => (
        <ShelfBook
          key={m.id}
          msg={m}
          read={readIds.includes(m.id)}
          index={i}
          reducedMotion={reducedMotion}
          onOpenMessage={onOpenMessage}
        />
      ))}
    </>
  )
}

interface ShelfBookProps {
  msg: MessageDTO
  read: boolean
  index: number
  reducedMotion: boolean
  onOpenMessage: (id: string) => void
}

function ShelfBook({ msg, read, index, reducedMotion, onOpenMessage }: ShelfBookProps) {
  const slot = MSG_SLOT_X[index % MSG_SLOT_X.length]
  const [baseX, baseZ] = leftShelfToWorld(slot, 0)
  const group = useRef<THREE.Group | null>(null)
  const hovered = useRef(false)
  const hoverAmt = useRef(0)
  const tRef = useRef(index * 1.3)

  useFrame((_, dRaw) => {
    const dt = Math.min(dRaw, 0.05)
    tRef.current += dt
    const t = tRef.current
    const target = hovered.current ? 1 : 0
    hoverAmt.current += (target - hoverAmt.current) * Math.min(1, dt * 9)

    const g = group.current
    if (g) {
      const targetZ = (read ? FLUSH_Z : OUT_Z) + hoverAmt.current * 0.06
      g.position.x += (baseX + targetZ - g.position.x) * Math.min(1, dt * 2.4)
      g.position.y = MSG_ROW_Y + BOOK_H / 2 + hoverAmt.current * 0.04
      g.rotation.y = read ? 0 : -0.08 + hoverAmt.current * -0.1
    }

    /* punggung berdenyut hangat bila belum dibaca; tenang bila sudah */
    const pulse = reducedMotion ? 0.85 : 0.7 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.2 + index * 1.9))
    SPINE_GLOW[index % 4].emissiveIntensity = read ? 0.15 : pulse * 1.35 * (1 + hoverAmt.current * 0.7)
    BODY_GLOW[index % 4].emissiveIntensity = read ? 0.05 : 0.32 + hoverAmt.current * 0.25
  })

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    hovered.current = true
    document.body.style.cursor = 'pointer'
  }
  const onOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    hovered.current = false
    document.body.style.cursor = 'auto'
  }
  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    onOpenMessage(msg.id)
  }

  const i = index % 4
  const spine = SPINE_GLOW[i]
  const body = BODY_GLOW[i]

  return (
    <group
      ref={group}
      position={[baseX + (read ? FLUSH_Z : OUT_Z), MSG_ROW_Y + BOOK_H / 2, baseZ]}
      onPointerOver={onOver}
      onPointerOut={onOut}
      onPointerDown={onDown}
    >
      {/* badan buku (buku itu sendiri = hitbox) */}
      <mesh geometry={G_BOX} material={body} scale={[0.2, BOOK_H, 0.36]} />
      {/* punggung aksen menyala */}
      <mesh geometry={G_BOX} material={spine} scale={[0.055, BOOK_H * 0.98, 0.36]} position={[0.13, 0, 0]} />
      {/* pita penanda menggantung */}
      <mesh geometry={G_BOX} material={M_RIBBON} scale={[0.03, 0.3, 0.055]} position={[0.09, 0.16, 0.2]} />
      {i % 2 === 1 && <mesh geometry={G_BOX} material={M_SPINE_AMBER} scale={[0.024, 0.1, 0.2]} position={[0.1, -0.2, 0.05]} />}
    </group>
  )
}

/** state kosong: celah kosong di rak + penanda buku tergeletak */
function EmptyGapMarker() {
  const [wx, wz] = leftShelfToWorld(0, 0)
  return (
    <group position={[wx + FLUSH_Z, MSG_ROW_Y + 0.012, wz]} rotation={[0, 0.35, 0]}>
      <mesh geometry={G_BOX} material={M_BOOKMARK} scale={[0.17, 0.008, 0.05]} />
      <mesh geometry={G_BOX} material={M_RIBBON} scale={[0.06, 0.006, 0.022]} position={[0.085, 0, 0.015]} />
    </group>
  )
}
