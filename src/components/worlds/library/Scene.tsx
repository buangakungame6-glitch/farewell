'use client'

/**
 * FAREWELL — WORLD 05 "The Library of Memories" (Bu Evi).
 * Perpustakaan klasik dengan cahaya sore hangat: dua rak buku penuh,
 * tangga kayu, meja baca dengan lampu banker hijau (signature), jendela
 * sore besar, dan empat buku pesan yang menonjol dari rak.
 * Versi ringan: material Lambert + buku merged per kelompok warna —
 * ramah GPU lemah dan software renderer.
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
import { Desk, Ladder, Room, Rug, Shelves, WindowView } from './parts'
import { Dust, LightShafts } from './particles'
import { ShelfMessageBooks } from './messages'

const SHOTS: Record<Chapter, { pos: [number, number, number]; look: [number, number, number] }> = {
  welcome: { pos: [-1.4, 1.7, -0.2], look: [1.0, 1.15, -2.6] },
  messages: { pos: [-2.95, 1.62, 1.85], look: [-4.1, 1.5, 0.85] },
  gallery: { pos: [-0.75, 1.72, -0.3], look: [1.05, 1.0, -2.55] },
  music: { pos: [-0.45, 1.85, -3.2], look: [0.1, 2.5, -5.9] },
  closing: { pos: [0, 2.4, 12.4], look: [0, 1.95, -2.2] },
}

function CameraRig({ chapter, reducedMotion }: { chapter: Chapter; reducedMotion: boolean }) {
  const look = useRef(new THREE.Vector3(...SHOTS.welcome.look))
  useFrame((state, dRaw) => {
    const dt = Math.min(dRaw, 0.05)
    const camera = state.camera
    const shot = SHOTS[chapter]
    const d = THREE.MathUtils.damp
    if (reducedMotion) {
      camera.position.set(shot.pos[0], shot.pos[1], shot.pos[2])
      look.current.set(shot.look[0], shot.look[1], shot.look[2])
    } else {
      camera.position.x = d(camera.position.x, shot.pos[0], 1.4, dt)
      camera.position.y = d(camera.position.y, shot.pos[1], 1.4, dt)
      camera.position.z = d(camera.position.z, shot.pos[2], 1.4, dt)
      look.current.x = d(look.current.x, shot.look[0], 1.4, dt)
      look.current.y = d(look.current.y, shot.look[1], 1.4, dt)
      look.current.z = d(look.current.z, shot.look[2], 1.4, dt)
    }
    camera.lookAt(look.current)
  })
  return null
}

export default function Scene({ config, data, chapter, readIds, reducedMotion, isMobile, onOpenMessage }: WorldSceneProps) {
  const messages = data?.messages ?? []
  return (
    <>
      {/* DNA visual golden-dna: profil "libraryWarm" — interior kayu hangat;
          tanpa dome langit (interitor tertutup), SSAO kuat menegaskan sudut-sudut
          rak, bloom lembut pada lampu banker. */}
      <DnaStage
        profile="libraryWarm"
        isMobile={isMobile}
        sky={false}
        shadowRadius={9}
        fogMultiplier={1.2}
      />
      <Realism exposure={1} shadows={!isMobile} />
      <WorldEnvironment world="library" isMobile={isMobile} />
      {/* lampu ruang baca hangat tetap nyata (bukan sekadar emisif) */}
      <pointLight color="#E8B968" intensity={16} distance={13} decay={1.8} position={[0, 3.0, -2.6]} />
      <pointLight color="#E8B968" intensity={12} distance={11} decay={1.8} position={[0, 3.2, 5.5]} />

      <CameraRig chapter={chapter} reducedMotion={reducedMotion} />

      {/* ruang & furnitur */}
      <Room isMobile={isMobile} />
      <Shelves isMobile={isMobile} />
      <Ladder />
      <Desk reducedMotion={reducedMotion} />
      <WindowView reducedMotion={reducedMotion} />
      <Rug />

      {/* atmosfer */}
      <LightShafts reducedMotion={reducedMotion} />
      <Dust isMobile={isMobile} reducedMotion={reducedMotion} />

      {/* objek pesan interaktif */}
      <ShelfMessageBooks messages={messages} readIds={readIds} reducedMotion={reducedMotion} onOpenMessage={onOpenMessage} />
    </>
  )
}
