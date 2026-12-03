'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import type { Chapter } from '@/lib/types'
import type { WorldSceneProps } from '../shared/types'
import { Realism, keyLightShadowProps } from '../shared/realism'
import { DnaStage } from '@/three-dna'
import WorldEnvironment from '../shared/WorldEnvironment'
import { Terrain } from './terrain'
import { Volcano } from './volcano'
import { Sauropod, Stegosaur, Pterosaurs } from './dinosaurs'
import { Flora } from './flora'
import { AmberRelics, RELIC_CENTER } from './messages'
import { useRadialTexture } from './util'

/**
 * FAREWELL — World 03 "The Prehistoric Valley" (Kak Dea).
 * Mood: senja purba yang hangat — lembah ambar bercabang jalur batu,
 * gunung berapi berasap, sauropod berjalan pelan, stegosaur menyantai,
 * pterosaurus melingkar di langit, dan relik ambar sebagai objek pesan.
 * Isi scene saja — WorldStage menyediakan <Canvas>.
 */

/** Posisi kamera per bab (damp λ≈1.4; reducedMotion → snap). */
const CAMERA: Record<Chapter, { pos: [number, number, number]; look: [number, number, number] }> = {
  /* bidang rendah lebar: matahari senja, gunung, dan kawanan di langit */
  welcome: { pos: [0.5, 1.35, 11.8], look: [0.2, 2.9, -8] },
  /* dekat gugus relik ambar, sedikit dari samping */
  messages: { pos: [3.75, 1.85, 0.65], look: RELIC_CENTER },
  /* panorama tarik-mundur memuat sauropod yang berjalan */
  gallery: { pos: [-1.9, 4.6, 13.4], look: [-0.4, 1.8, -4.5] },
  /* dekat area stegosaurus dengan gunung berapi bercakap di belakang */
  music: { pos: [-2.2, 2.7, -4.6], look: [-6.2, 3.2, -13] },
  /* tarik-mundur lebar perlahan menutup lembah */
  closing: { pos: [0.9, 3.6, 16.8], look: [0.1, 2.9, -6] },
}

const INTRO_POS: [number, number, number] = [4.5, 6.4, 17.5]
const INTRO_LOOK: [number, number, number] = [0, 3.2, -10]
const LAMBDA = 1.4

function CameraRig({ chapter, reducedMotion }: { chapter: Chapter; reducedMotion: boolean }) {
  const look = useRef(new THREE.Vector3(INTRO_LOOK[0], INTRO_LOOK[1], INTRO_LOOK[2]))
  const tmpPos = useRef(new THREE.Vector3())
  const tmpLook = useRef(new THREE.Vector3())
  const started = useRef(false)

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const cam = state.camera
    const target = CAMERA[chapter]

    if (!started.current) {
      started.current = true
      if (!reducedMotion) {
        /* mulai dari atas-tepi lembah lalu turun — dolly masuk senja */
        cam.position.set(INTRO_POS[0], INTRO_POS[1], INTRO_POS[2])
        look.current.set(INTRO_LOOK[0], INTRO_LOOK[1], INTRO_LOOK[2])
      }
    }

    tmpPos.current.set(target.pos[0], target.pos[1], target.pos[2])
    tmpLook.current.set(target.look[0], target.look[1], target.look[2])

    if (reducedMotion) {
      cam.position.copy(tmpPos.current)
      look.current.copy(tmpLook.current)
      cam.lookAt(look.current)
      return
    }

    const t = state.clock.elapsedTime
    /* napas kamera — panorama pelan di bab wide, angin tipis di bab lain */
    const wide = chapter === 'welcome' || chapter === 'gallery' || chapter === 'closing'
    const driftX = wide ? Math.sin(t * 0.05) * 0.8 : Math.sin(t * 0.08) * 0.16
    const driftY = wide ? Math.sin(t * 0.06) * 0.1 : Math.sin(t * 0.11) * 0.07

    cam.position.x = THREE.MathUtils.damp(cam.position.x, tmpPos.current.x + driftX, LAMBDA, dt)
    cam.position.y = THREE.MathUtils.damp(cam.position.y, tmpPos.current.y + driftY, LAMBDA, dt)
    cam.position.z = THREE.MathUtils.damp(cam.position.z, tmpPos.current.z, LAMBDA, dt)

    look.current.x = THREE.MathUtils.damp(look.current.x, tmpLook.current.x + driftX * 0.4, LAMBDA, dt)
    look.current.y = THREE.MathUtils.damp(look.current.y, tmpLook.current.y + driftY * 0.4, LAMBDA, dt)
    look.current.z = THREE.MathUtils.damp(look.current.z, tmpLook.current.z, LAMBDA, dt)
    cam.lookAt(look.current)
  })

  return null
}

export default function AncientScene(props: WorldSceneProps) {
  const { config, data, chapter, readIds, reducedMotion, isMobile, onOpenMessage } = props
  const messages = data?.messages ?? []

  const glowTex = useRadialTexture('rgba(242,166,90,0.95)', 'rgba(242,166,90,0)')

  return (
    <>
      {/* DNA visual golden-dna: langit fisik senja vulkanik + kabut abu aerial
          + god rays + pipeline post. Profil "volcanicDusk" — dramatik purba. */}
      <DnaStage
        profile="volcanicDusk"
        isMobile={isMobile}
        sky
        shadowRadius={24}
        fogMultiplier={1.0}
        overrides={{ godrays: isMobile ? 0 : 0.22, aoStrength: 0.85 }}
      />
      <Realism exposure={1} shadows={!isMobile} />
      <WorldEnvironment world="ancient" isMobile={isMobile} />
      {/* cahaya titik relik ambar tetap lokal & nyata */}
      <pointLight position={[2.5, 2.3, -1.2]} color={config.palette.accent2} intensity={2.4} distance={11} decay={2} />
      {/* rim dingin dari sisi kamera — memisahkan siluet sauropod/stegosaur
          dari latar senja yang serba-oranye (tanpa ini keduanya menyatu). */}
      <directionalLight position={[7, 4.5, 10]} intensity={0.85} color="#7FA6C8" />

      <CameraRig chapter={chapter} reducedMotion={reducedMotion} />

      {/* lembah & horizon senja */}
      <Terrain glowTex={glowTex} isMobile={isMobile} />
      <Volcano isMobile={isMobile} reducedMotion={reducedMotion} />

      {/* penghuni purba */}
      <Sauropod reducedMotion={reducedMotion} />
      <Stegosaur reducedMotion={reducedMotion} />
      <Pterosaurs isMobile={isMobile} reducedMotion={reducedMotion} />

      {/* tumbuhan purba */}
      <Flora isMobile={isMobile} reducedMotion={reducedMotion} />

      {/* debu & kunang senja */}
      <Sparkles
        count={isMobile ? 40 : 90}
        color="#F2B366"
        size={2.2}
        speed={reducedMotion ? 0.03 : 0.22}
        opacity={0.42}
        scale={[18, 5, 15]}
        position={[1, 2.3, 2]}
      />
      <Sparkles
        count={isMobile ? 12 : 26}
        color="#F2B366"
        size={1.6}
        speed={reducedMotion ? 0.02 : 0.18}
        opacity={0.5}
        scale={[3.6, 2.6, 3.6]}
        position={[2.2, 1.5, -1.8]}
      />

      {/* objek pesan interaktif */}
      <AmberRelics messages={messages} readIds={readIds} reducedMotion={reducedMotion} onOpenMessage={onOpenMessage} glowTex={glowTex} />
    </>
  )
}
