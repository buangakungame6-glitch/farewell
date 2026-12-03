'use client'

/**
 * FAREWELL — Ruang Rahasia (pemilihan dunia versi statis).
 * Malam berlampu hangat dengan para penghuni yang hidup:
 * kucing headset ungu, burung hantu ukulele, blob jellyfish, T-rex berhoodie.
 */

import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { Room } from './Room'
import { DnaStage } from '@/three-dna'
import { Cat, Owl, Dino, JellyBlob } from './Characters'
import { LoginTitle } from './LoginForm'
import StaticRecipientPicker from './StaticRecipientPicker'
import { behavior, setPointer, pokeAttention } from '@/lib/store'
import type { UnlockedRecipient } from '@/lib/secure-content'

/** Doodle tangan putih: nada musik, bintang, kilau. */
function Doodles() {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden>
      <svg className="absolute left-[12%] top-[22%] floaty-1" width="22" height="28" viewBox="0 0 24 30" fill="none">
        <path d="M9 24c0-3 3-4 5-4.5V5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
        <circle cx="14" cy="4.5" r="3.2" stroke="#fff" strokeWidth="1.4" opacity="0.5" />
      </svg>
      <svg className="absolute left-[8%] top-[58%] floaty-2" width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M10 1l2.4 6.7L19 10l-6.6 2.3L10 19l-2.4-6.7L1 10l6.6-2.3z" fill="#fff" opacity="0.35" />
      </svg>
      <svg className="absolute right-[14%] top-[30%] floaty-3" width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M12 2v6M12 16v6M2 12h6M16 12h6" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" />
        <circle cx="12" cy="12" r="3" fill="#fff" opacity="0.4" />
      </svg>
      <svg className="absolute right-[9%] bottom-[34%] floaty-1" width="18" height="22" viewBox="0 0 18 24" fill="none">
        <path d="M6 4c4-2 8 0 8 3 0 4-6 5-6 9" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity="0.4" />
        <circle cx="8" cy="18" r="2.6" stroke="#fff" strokeWidth="1.3" opacity="0.4" />
      </svg>
      <svg className="absolute left-[24%] bottom-[30%] floaty-3" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 0l1.8 6.2L16 8l-6.2 1.8L8 16l-1.8-6.2L0 8l6.2-1.8z" fill="#F7E8C8" opacity="0.3" />
      </svg>
    </div>
  )
}

export default function SecretRoom({ onSuccess }: { onSuccess: (result: UnlockedRecipient) => void }) {
  const pointerTimer = useRef<number | null>(null)

  const handlePointer = (e: React.PointerEvent) => {
    // Posisi pointer dalam koordinat lokal ruang (aman saat layar diputar
    // di mode landscape paksa — offsetX/Y mengikuti transform CSS).
    const el = e.currentTarget as HTMLElement
    const localX = typeof e.nativeEvent.offsetX === 'number' ? e.nativeEvent.offsetX : 0
    const localY = typeof e.nativeEvent.offsetY === 'number' ? e.nativeEvent.offsetY : 0
    const x = localX / Math.max(1, el.clientWidth) * 2 - 1
    const y = -(localY / Math.max(1, el.clientHeight) * 2 - 1)
    setPointer(x, y)
    if (e.pointerType === 'touch') {
      pokeAttention(x, y)
    }
    void behavior
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#141019]" onPointerMove={handlePointer}>
      {/* 3D room */}
      <div className="absolute inset-0">
        <Canvas
          dpr={[1, 1.75]}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          camera={{ position: [0, 1.75, 5.9], fov: 46, near: 0.1, far: 60 }}
          resize={{ offsetSize: true }}
          /* DNA visual: tonemap/AA di pipeline post → renderer flat + PCF shadow
             (depth texture PCF bisa disampling SSAO/volumetrik pipeline). */
          flat
          shadows="percentage"
        >
          <Suspense fallback={null}>
            {/* DNA visual golden-dna: profil "secretNight" — malam bintang hangat
                + bulan; IBL langit malam, bloom lampu string, SSAO interior. */}
            <DnaStage profile="secretNight" sky={false} shadowRadius={8} overrides={{ aoStrength: 0.9 }} />
            <Room />
            {/* Para penghuni — masing-masing punya sudut melayang sendiri saat pura-pura cuek */}
            <Cat position={[-2.35, 0, 0.9]} />
            <Owl position={[-0.85, 0, -0.55]} />
            <Dino position={[1.9, 0, 0.65]} />
            <JellyBlob
              position={[0.55, 1.05, 0.35]}
              color="#7EC8E3"
              headphones
              scale={1}
              seed={0}
              wander={[0.55, 0.18, -0.25]}
              nosy={[-0.15, -0.05, 0.5]}
            />
            <JellyBlob
              position={[3.05, 0.62, 1.55]}
              color="#9BD7B5"
              headphones={false}
              scale={0.55}
              seed={1.7}
              wander={[0.35, 0.24, -0.4]}
              nosy={[-0.6, 0.05, 0.3]}
            />
            <JellyBlob
              position={[-3.15, 0.55, 1.8]}
              color="#F2B8A0"
              headphones={false}
              scale={0.48}
              seed={3.3}
              wander={[-0.32, 0.12, -0.5]}
              nosy={[0.65, 0.08, 0.3]}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Atmosfer & doodle */}
      <div aria-hidden className="absolute inset-0 fw-grain fw-vignette pointer-events-none z-10" />
      <Doodles />

      {/* UI login — judul di atas, form di bawah-tengah */}
      <div className="absolute inset-0 z-30 flex flex-col items-center justify-between pt-[7vh] pb-[6vh] px-4">
        <LoginTitle />
        <StaticRecipientPicker onSuccess={onSuccess} />
      </div>

      <p className="absolute bottom-3 inset-x-0 text-center micro-label text-white/20 z-30">
        FAREWELL — DIBUAT DENGAN PERHATIAN
      </p>
    </div>
  )
}
