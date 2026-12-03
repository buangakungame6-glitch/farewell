'use client'

/**
 * FAREWELL — WORLD 04 "The Enchanted Forest" (Kak Lydia).
 * Isi scene TANPA <Canvas> — WorldStage menyediakan kanvas.
 * Kamera default [0,2.4,8] fov 42; tiap bab punya shot sendiri,
 * transisi damped λ≈1.4 (reducedMotion → snap).
 */

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Chapter } from '@/lib/types'
import type { WorldSceneProps } from '../shared/types'
import { Realism, keyLightShadowProps } from '../shared/realism'
import { DnaStage } from '@/three-dna'
import WorldEnvironment from '../shared/WorldEnvironment'
import { C } from './lib'
import { Flowers, Grass, Ground, Mushrooms, Stones, Treehouse, Trees } from './parts'
import { FallingLeaves, Fireflies, SunShafts } from './particles'
import { MessageStumps } from './messages'

type Vec3 = [number, number, number]
interface Shot {
  pos: Vec3
  look: Vec3
}

const SHOTS: Record<Chapter, Shot> = {
  welcome: { pos: [0.4, 2.75, 11.6], look: [0.1, 2.0, 0.5] }, // dolly masuk dari ujung jalur
  messages: { pos: [0.7, 1.9, 5.7], look: [2.5, 1.05, 2.1] }, // dekat tunggul buku kenangan
  gallery: { pos: [-1.0, 2.05, 6.3], look: [-3.3, 0.9, 3.2] }, // glade berbunga
  music: { pos: [1.9, 3.1, -0.2], look: [-2.4, 4.4, -3.3] }, // dekat rumah pohon
  closing: { pos: [0.3, 2.35, 7.2], look: [0.0, 7.8, -3.0] }, // menoleh ke atas tajuk
}
const LAMBDA = 1.4
const damp = THREE.MathUtils.damp

function CameraRig({ chapter, reducedMotion }: { chapter: Chapter; reducedMotion: boolean }) {
  const look = useRef(new THREE.Vector3(...SHOTS.welcome.look))
  const intro = useRef(true)
  const t = useRef(0)

  useFrame((state, dRaw) => {
    const dt = Math.min(dRaw, 0.05)
    /* kamera milik kanvas — diakses dari state frame (bukan hook) agar bebas dimutasi */
    const camera = state.camera
    const shot = SHOTS[chapter]

    /* frame pertama: mulai sedikit lebih jauh agar welcome terasa dolly masuk */
    if (intro.current) {
      intro.current = false
      if (!reducedMotion) camera.position.set(shot.pos[0], shot.pos[1] + 0.55, shot.pos[2] + 3.4)
    }
    t.current += dt

    if (reducedMotion) {
      camera.position.set(shot.pos[0], shot.pos[1], shot.pos[2])
      look.current.set(shot.look[0], shot.look[1], shot.look[2])
    } else {
      /* napas kamera halus */
      const swayX = Math.sin(t.current * 0.31) * 0.05
      const swayY = Math.sin(t.current * 0.47 + 1.7) * 0.035
      camera.position.x = damp(camera.position.x, shot.pos[0], LAMBDA, dt)
      camera.position.y = damp(camera.position.y, shot.pos[1], LAMBDA, dt)
      camera.position.z = damp(camera.position.z, shot.pos[2], LAMBDA, dt)
      look.current.x = damp(look.current.x, shot.look[0] + swayX, LAMBDA, dt)
      look.current.y = damp(look.current.y, shot.look[1] + swayY, LAMBDA, dt)
      look.current.z = damp(look.current.z, shot.look[2], LAMBDA, dt)
    }
    camera.lookAt(look.current)
  })

  return null
}

export default function Scene({ config, data, chapter, readIds, reducedMotion, isMobile, onOpenMessage }: WorldSceneProps) {
  const messages = data?.messages ?? []

  return (
    <>
      {/* DNA visual golden-dna: profil "mistForest" — pagi berkabut, matahari
          hangat menembus tajuk + god rays lewat celah pohon + IBL langit. */}
      <DnaStage
        profile="mistForest"
        isMobile={isMobile}
        sky
        shadowRadius={13}
        fogMultiplier={1.0}
        overrides={{ godrays: isMobile ? 0 : 0.34, vol: isMobile ? 0 : 0.35, volDensity: 0.02, volHeight: 22, volMaxDist: 60 }}
      />
      <Realism exposure={1} shadows={!isMobile} />
      <WorldEnvironment world="forest" isMobile={isMobile} />
      {/* jendela rumah pohon */}
      <pointLight color={C.glow} intensity={12} distance={7} decay={2} position={[-1.7, 4.6, -2.65]} />
      {!isMobile && <pointLight color={C.glow} intensity={3} distance={4.5} decay={2} position={[2.5, 1.7, 2.1]} />}

      <CameraRig chapter={chapter} reducedMotion={reducedMotion} />

      {/* pemandangan */}
      <Ground />
      <Stones />
      <Trees isMobile={isMobile} reducedMotion={reducedMotion} />
      <Treehouse reducedMotion={reducedMotion} />
      <Mushrooms isMobile={isMobile} reducedMotion={reducedMotion} />
      <Grass isMobile={isMobile} />
      <Flowers isMobile={isMobile} />

      {/* atmosfer */}
      <SunShafts isMobile={isMobile} reducedMotion={reducedMotion} />
      <Fireflies chapter={chapter} isMobile={isMobile} reducedMotion={reducedMotion} />
      <FallingLeaves count={isMobile ? 16 : 40} reducedMotion={reducedMotion} />

      {/* objek pesan interaktif */}
      <MessageStumps messages={messages} readIds={readIds} reducedMotion={reducedMotion} onOpenMessage={onOpenMessage} />
    </>
  )
}
