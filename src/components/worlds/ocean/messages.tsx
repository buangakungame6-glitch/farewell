'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { MessageDTO } from '@/lib/types'
import type { WorldPalette } from '@/lib/world-config'
import { advanceWorldTime, setCursor } from './util'

/**
 * FAREWELL — World 02 "Ocean of Memories" (Kak Wawa).
 * Objek pesan interaktif: botol pesan terapung (kaca teal + gabus + gulungan kertas).
 * Belum dibaca → bergetar halus + glow berdenyut; sudah dibaca → tenang.
 * Kosong → botol kosong terbenam di pasir sebagai penanda tematik.
 */

const CLUSTER: [number, number, number] = [2.35, 1.55, 1.45]

/** Susunan gugus botol (maks 4 pesan) — busur menghadap kamera "messages". */
const SPOTS: [number, number, number][] = [
  [CLUSTER[0] - 1.0, CLUSTER[1] - 0.15, CLUSTER[2] + 0.65],
  [CLUSTER[0], CLUSTER[1] + 0.1, CLUSTER[2] + 0.15],
  [CLUSTER[0] + 0.95, CLUSTER[1] - 0.1, CLUSTER[2] - 0.25],
  [CLUSTER[0] + 0.25, CLUSTER[1] + 0.05, CLUSTER[2] - 0.95],
]

interface BottleGroupProps {
  messages: MessageDTO[]
  readIds: string[]
  reducedMotion: boolean
  onOpenMessage: (id: string) => void
  palette: WorldPalette
  glowTex: THREE.Texture
}

export function MessageBottles({ messages, readIds, reducedMotion, onOpenMessage, palette, glowTex }: BottleGroupProps) {
  if (messages.length === 0) {
    return <EmptyBottle reducedMotion={reducedMotion} />
  }
  return (
    <>
      {messages.slice(0, 4).map((msg, i) => (
        <MessageBottle
          key={msg.id}
          msg={msg}
          index={i}
          base={SPOTS[i % SPOTS.length]}
          read={readIds.includes(msg.id)}
          reducedMotion={reducedMotion}
          onOpenMessage={onOpenMessage}
          palette={palette}
          glowTex={glowTex}
        />
      ))}
    </>
  )
}

interface BottleProps {
  msg: MessageDTO
  index: number
  base: [number, number, number]
  read: boolean
  reducedMotion: boolean
  onOpenMessage: (id: string) => void
  palette: WorldPalette
  glowTex: THREE.Texture
}

function MessageBottle({ msg, index, base, read, reducedMotion, onOpenMessage, palette, glowTex }: BottleProps) {
  const group = useRef<THREE.Group>(null)
  const glow = useRef<THREE.SpriteMaterial>(null)
  const scrollMat = useRef<THREE.MeshStandardMaterial>(null)
  const hover = useRef(false)
  const hoverScale = useRef(1)
  const t = useRef(0)
  const phase = index * 1.83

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
    hoverScale.current = THREE.MathUtils.damp(hoverScale.current, hover.current ? 1.18 : 1, 4, Math.min(delta, 0.05))
    const s = hoverScale.current

    // terapung naik-turun berkelompok + oleng pelan
    let x = base[0] + Math.sin(time * 0.4 + phase) * 0.06
    let y = base[1] + Math.sin(time * 0.65 + phase) * 0.1
    const z = base[2] + Math.cos(time * 0.5 + phase * 1.4) * 0.05
    if (!read) {
      // belum dibaca: getaran halus memancing sorotan
      x += Math.sin(time * 9 + phase) * 0.022
      y += Math.sin(time * 7.5 + phase * 2) * 0.014
    }
    g.position.set(x, y, z)
    g.rotation.set(0.14 + Math.sin(time * 0.43 + phase) * 0.05, phase + Math.sin(time * 0.3 + phase) * 0.14, Math.sin(time * 0.5 + phase) * 0.07)
    g.scale.setScalar(s)

    const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + phase)
    if (glow.current) {
      glow.current.opacity = read ? 0.09 + (hover.current ? 0.08 : 0) : 0.3 + pulse * 0.22 + (hover.current ? 0.12 : 0)
    }
    if (scrollMat.current) {
      scrollMat.current.emissiveIntensity = read ? 0.12 : 0.35 + pulse * 0.55
    }
  })

  return (
    <group ref={group} position={base} onPointerOver={onOver} onPointerOut={onOut} onPointerDown={onDown}>
      {/* badan kaca teal transparan */}
      <mesh>
        <cylinderGeometry args={[0.105, 0.165, 0.5, 12]} />
        <meshStandardMaterial color={palette.accent} transparent opacity={0.42} roughness={0.12} depthWrite={false} />
      </mesh>
      {/* leher */}
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.06, 0.085, 0.15, 10]} />
        <meshStandardMaterial color={palette.accent} transparent opacity={0.42} roughness={0.12} depthWrite={false} />
      </mesh>
      {/* gabus */}
      <mesh position={[0, 0.43, 0]}>
        <cylinderGeometry args={[0.055, 0.062, 0.09, 10]} />
        <meshStandardMaterial color="#C7A16B" roughness={0.9} />
      </mesh>
      {/* gulungan kertas di dalam */}
      <mesh position={[0, -0.03, 0]}>
        <cylinderGeometry args={[0.058, 0.058, 0.36, 10]} />
        <meshStandardMaterial ref={scrollMat} color="#F2EEDC" emissive={palette.glow} emissiveIntensity={0.4} roughness={0.85} />
      </mesh>
      {/* glow berdenyut (belum dibaca) / tenang (sudah) */}
      <sprite position={[0, 0.05, 0]} scale={[1.55, 1.55, 1]}>
        <spriteMaterial ref={glow} map={glowTex} color={palette.glow} transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </sprite>
    </group>
  )
}

/** Penanda saat belum ada pesan: botol kosong tergeletak di pasir. */
function EmptyBottle({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null)
  const t = useRef(0)

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    const g = group.current
    if (!g) return
    // pasir tidak bergerak — cukup kilau aliran air tipis di mulut botol
    g.rotation.y = 0.6 + Math.sin(time * 0.25) * 0.03
  })

  return (
    <group ref={group} position={[2.35, 0.22, 1.5]} rotation={[0, 0.6, 1.25]}>
      <mesh>
        <cylinderGeometry args={[0.105, 0.165, 0.5, 12]} />
        <meshStandardMaterial color="#5BC8C5" transparent opacity={0.4} roughness={0.14} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.06, 0.085, 0.15, 10]} />
        <meshStandardMaterial color="#5BC8C5" transparent opacity={0.4} roughness={0.14} depthWrite={false} />
      </mesh>
      {/* mulut botol terbuka ke arah arus — kosong, tanpa gulungan */}
      <mesh position={[0, 0.44, 0]}>
        <torusGeometry args={[0.058, 0.012, 6, 14]} />
        <meshStandardMaterial color="#BFDAD2" roughness={0.5} />
      </mesh>
      {/* gundukan pasir penutup */}
      <mesh position={[-0.32, -0.2, 0]} scale={[0.5, 0.18, 0.5]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color="#DCCBA8" roughness={1} />
      </mesh>
    </group>
  )
}
