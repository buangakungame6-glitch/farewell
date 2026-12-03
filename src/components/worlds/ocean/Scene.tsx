'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Chapter } from '@/lib/types'
import type { WorldSceneProps } from '../shared/types'
import { Realism, keyLightShadowProps } from '../shared/realism'
import { DnaStage } from '@/three-dna'
import WorldEnvironment from '../shared/WorldEnvironment'
import { Corals, GodRays, Grotto, Pebbles, Seabed, Seaweed } from './env'
import { Bubbles, FishSchool, Jellyfish, JELLY_SPOTS } from './life'
import { MessageBottles } from './messages'
import { useRadialTexture } from './util'

/**
 * FAREWELL — World 02 "Ocean of Memories" (Kak Wawa).
 * Mood: damai, jenaka, seperti mimpi. Dasar laut berpasir dengan fog teal,
 * terumbu stylized, sekolah ikan instanced, gelembung, tiga ubur-ubur (signature),
 * god rays aqua-emas, dan botol pesan terapung sebagai objek pesan interaktif.
 * Isi scene saja — WorldStage menyediakan <Canvas>.
 */

/** Posisi kamera per bab (damp λ≈1.4; reducedMotion → snap). */
const CAMERA: Record<Chapter, { pos: [number, number, number]; look: [number, number, number] }> = {
  // menyelam turun dari permukaan ke dasar
  welcome: { pos: [0, 4.6, 9.4], look: [0, 1.4, 0] },
  // dekat gugus botol pesan
  messages: { pos: [2.35, 2.6, 5.2], look: [2.35, 1.55, 1.4] },
  // menyusuri jalur terumbu (dengan drift lateral pelan)
  gallery: { pos: [-5.2, 3.0, 5.6], look: [-2.6, 1.3, -0.8] },
  // mendekati gua glow
  music: { pos: [-4.1, 2.15, 0.8], look: [-4.9, 1.2, -3.4] },
  // naik ke arah god rays
  closing: { pos: [0, 6.2, 7.0], look: [0, 11.5, -2.0] },
}

const INTRO_POS: [number, number, number] = [0, 12.8, 4.2]
const INTRO_LOOK: [number, number, number] = [0, 7.2, -1.2]

function CameraRig({ chapter, reducedMotion }: { chapter: Chapter; reducedMotion: boolean }) {
  const look = useRef(new THREE.Vector3(INTRO_LOOK[0], INTRO_LOOK[1], INTRO_LOOK[2]))
  const started = useRef(false)

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const cam = state.camera
    const target = CAMERA[chapter]

    if (!started.current) {
      started.current = true
      if (!reducedMotion) {
        // mulai dari atas permukaan air lalu menyelam turun
        cam.position.set(INTRO_POS[0], INTRO_POS[1], INTRO_POS[2])
        look.current.set(INTRO_LOOK[0], INTRO_LOOK[1], INTRO_LOOK[2])
      }
    }

    if (reducedMotion) {
      cam.position.set(target.pos[0], target.pos[1], target.pos[2])
      look.current.set(target.look[0], target.look[1], target.look[2])
      cam.lookAt(look.current)
      return
    }

    const t = state.clock.elapsedTime
    // geliat kamera mengikuti arus — halus, tidak pernah penuh
    const driftX = chapter === 'gallery' ? Math.sin(t * 0.07) * 1.15 : Math.sin(t * 0.1) * 0.2
    const driftY = chapter === 'closing' ? Math.sin(t * 0.06) * 0.35 : Math.sin(t * 0.13) * 0.1

    cam.position.x = THREE.MathUtils.damp(cam.position.x, target.pos[0] + driftX, 1.4, dt)
    cam.position.y = THREE.MathUtils.damp(cam.position.y, target.pos[1] + driftY, 1.4, dt)
    cam.position.z = THREE.MathUtils.damp(cam.position.z, target.pos[2], 1.4, dt)

    look.current.x = THREE.MathUtils.damp(look.current.x, target.look[0] + driftX * 0.45, 1.4, dt)
    look.current.y = THREE.MathUtils.damp(look.current.y, target.look[1] + driftY * 0.5, 1.4, dt)
    look.current.z = THREE.MathUtils.damp(look.current.z, target.look[2], 1.4, dt)
    cam.lookAt(look.current)
  })

  return null
}

export default function OceanScene(props: WorldSceneProps) {
  const { config, data, chapter, readIds, reducedMotion, isMobile, onOpenMessage } = props
  const messages = data?.messages ?? []

  const aquaGlow = useRadialTexture('rgba(127,224,221,0.95)', 'rgba(127,224,221,0)')
  const coralGlow = useRadialTexture('rgba(242,149,127,0.9)', 'rgba(242,149,127,0)')

  const fishCount = isMobile ? 50 : 120
  const bubbleCount = isMobile ? 40 : 80
  const pebbleCount = isMobile ? 14 : 26

  return (
    <>
      {/* DNA visual golden-dna: profil "underwater" — kabut laut teal pekat,
          matahari purnama dari atas, VOLUMETRIK berkas cahaya riil (ray-march
          shadow map) menembus air + bloom + grade. Dome langit tidak dipakai
          (dasar laut punya permukaan airnya sendiri). */}
      <DnaStage
        profile="underwater"
        isMobile={isMobile}
        sky={false}
        shadowRadius={14}
      />
      <Realism exposure={1} shadows={!isMobile} />
      <WorldEnvironment world="ocean" isMobile={isMobile} accent={config.palette.accent} />

      <CameraRig chapter={chapter} reducedMotion={reducedMotion} />

      {/* dasar laut & batuan */}
      <Seabed />
      <Pebbles count={pebbleCount} />
      <Corals isMobile={isMobile} reducedMotion={reducedMotion} />
      <Seaweed isMobile={isMobile} reducedMotion={reducedMotion} palette={config.palette} />
      <GodRays reducedMotion={reducedMotion} />
      <Grotto reducedMotion={reducedMotion} boost={chapter === 'music'} glowTex={coralGlow} />

      {/* kehidupan laut */}
      <FishSchool count={fishCount} reducedMotion={reducedMotion} palette={config.palette} />
      <Bubbles count={bubbleCount} reducedMotion={reducedMotion} />
      {JELLY_SPOTS.map((spot, i) => (
        <Jellyfish key={i} position={spot} phase={i * 2.1} mobile={isMobile} reducedMotion={reducedMotion} palette={config.palette} glowTex={aquaGlow} />
      ))}

      {/* objek pesan interaktif */}
      <MessageBottles messages={messages} readIds={readIds} reducedMotion={reducedMotion} onOpenMessage={onOpenMessage} palette={config.palette} glowTex={aquaGlow} />
    </>
  )
}
