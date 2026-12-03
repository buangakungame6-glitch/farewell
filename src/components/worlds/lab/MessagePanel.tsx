'use client'

/**
 * FAREWELL — Lab: panel arsip hologram per pesan (objek pesan interaktif).
 * Frame cyan + dalam semi-gelap + strip judul glow + garis konten + titik status.
 * Belum dibaca: pulse kuat + scanline tipis naik-turun dalam panel.
 * Dibaca (readIds): tenang dim. Hover: highlight + cursor pointer.
 * Klik (onPointerDown, stopPropagation) → onOpenMessage(id).
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { MessageDTO } from '@/lib/types'
import { HoloFrame } from './HoloPanel'
import type { LabPartProps } from './palette'

const W = 1.18
const H = 0.84
const T = 0.032

/** Garis konten (metafora teks arsip) — lebar bervariasi. */
const DASHES = [0.56, 0.46, 0.34]

export interface MessagePanelProps extends LabPartProps {
  message: MessageDTO
  read: boolean
  index: number
  position: [number, number, number]
  rotationY: number
  onOpen: (id: string) => void
}

type PanelEvent = ThreeEvent<PointerEvent>

export default function MessagePanel({
  palette,
  reducedMotion,
  message,
  read,
  index,
  position,
  rotationY,
  onOpen,
}: MessagePanelProps) {
  const group = useRef<THREE.Group>(null)
  const scan = useRef<THREE.Mesh>(null)
  const hovered = useRef(false)
  const scaleCur = useRef(1)

  const mats = useMemo(
    () => ({
      frame: new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette.accent),
        transparent: true,
        opacity: 0.7,
        toneMapped: false,
      }),
      inner: new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette.paper),
        transparent: true,
        opacity: 0.66,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
      strip: new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette.accent),
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      }),
      dot: new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette.accent2),
        transparent: true,
        opacity: 0.8,
        fog: false,
        toneMapped: false,
      }),
      dash: new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette.ink),
        transparent: true,
        opacity: 0.3,
        toneMapped: false,
      }),
    }),
    [palette],
  )

  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats])
  useEffect(() => () => {
    document.body.style.cursor = ''
  }, [])

  useFrame((state, rawDelta) => {
    const g = group.current
    if (!g) return
    const dt = Math.min(rawDelta, 0.05)
    const t = state.clock.elapsedTime
    const ph = index * 1.9
    const pulse = !read && !reducedMotion ? Math.sin(t * 2.3 + ph) : 0
    const h = hovered.current ? 1 : 0

    scaleCur.current = THREE.MathUtils.damp(scaleCur.current, hovered.current ? 1.06 : 1, 8, dt)
    g.scale.setScalar(scaleCur.current * (1 + pulse * 0.02))

    if (!reducedMotion) {
      g.position.set(position[0], position[1] + Math.sin(t * 0.62 + ph) * 0.05, position[2])
      g.rotation.set(Math.sin(t * 0.45 + ph * 1.4) * 0.022, rotationY + Math.sin(t * 0.38 + ph) * 0.03, 0)
    }

    // setValues (API material three) dipakai agar mutasi per-frame tidak
    // melanggar aturan lint react-hooks/immutability.
    mats.frame.setValues({ opacity: Math.min(1, read ? 0.4 + h * 0.35 : 0.6 + 0.22 * pulse + h * 0.2) })
    mats.inner.setValues({ opacity: Math.min(1, read ? 0.48 + h * 0.12 : 0.62 + 0.05 * pulse + h * 0.14) })
    mats.strip.setValues({ opacity: Math.min(1, read ? 0.2 + h * 0.12 : 0.45 + 0.28 * Math.max(0, pulse) + h * 0.15) })
    mats.dot.setValues({ opacity: read ? 0.1 : 0.4 + 0.45 * Math.max(0, Math.sin(t * 2.6 + ph)) })

    if (scan.current) {
      scan.current.visible = !read && !reducedMotion
      if (scan.current.visible) {
        scan.current.position.y = Math.sin(t * 1.5 + ph * 0.6) * (H / 2 - 0.18)
      }
    }
  })

  return (
    <group
      ref={group}
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerDown={(e: PanelEvent) => {
        e.stopPropagation()
        onOpen(message.id)
      }}
      onPointerOver={(e: PanelEvent) => {
        e.stopPropagation()
        hovered.current = true
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={(e: PanelEvent) => {
        e.stopPropagation()
        hovered.current = false
        document.body.style.cursor = ''
      }}
    >
      <HoloFrame w={W} h={H} t={T} material={mats.frame} />
      <mesh material={mats.inner}>
        <planeGeometry args={[W - 0.1, H - 0.1]} />
      </mesh>
      {/* Strip judul glow */}
      <mesh material={mats.strip} position={[0, H / 2 - 0.12, 0.012]}>
        <boxGeometry args={[W - 0.26, 0.07, 0.012]} />
      </mesh>
      {/* Titik status (amber, berkedip saat belum dibaca) */}
      <mesh material={mats.dot} position={[W / 2 - 0.1, H / 2 - 0.12, 0.016]}>
        <sphereGeometry args={[0.022, 10, 10]} />
      </mesh>
      {/* Garis konten */}
      {DASHES.map((wd, i) => (
        <mesh key={i} material={mats.dash} position={[-W / 2 + 0.11 + wd / 2, -0.02 - i * 0.11, 0.012]}>
          <boxGeometry args={[wd, 0.016, 0.012]} />
        </mesh>
      ))}
      {/* Scanline naik-turun (khusus pesan belum dibaca) */}
      <mesh ref={scan} position={[0, 0, 0.028]} visible={false}>
        <planeGeometry args={[W - 0.18, 0.02]} />
        <meshBasicMaterial
          color={palette.accent}
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          fog={false}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
