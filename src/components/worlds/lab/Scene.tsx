'use client'

/**
 * FAREWELL — World 06 "The Future Laboratory" (Bidang SANTIS).
 * Lab arsip kenangan berteknologi tinggi: lantai grid neon berdenyut,
 * globe wireframe data, kolom partikel naik, kapsul arsip tengah,
 * panel hologram dekoratif + dinding arsip, dan panel pesan interaktif.
 * Isi scene TANPA <Canvas> — WorldStage menyediakan Canvas & kamera default.
 */
import type { WorldSceneProps } from '../shared/types'
import { Realism, keyLightShadowProps } from '../shared/realism'
import { DnaStage } from '@/three-dna'
import WorldEnvironment from '../shared/WorldEnvironment'
import CameraRig from './CameraRig'
import NeonGrid from './NeonGrid'
import LabWalls from './LabWalls'
import DataGlobe from './DataGlobe'
import HoloPanel from './HoloPanel'
import ArchiveWall from './ArchiveWall'
import DataColumns from './DataColumns'
import ArchiveCapsule from './ArchiveCapsule'
import MessageArc from './MessageArc'

interface FloaterConfig {
  variant: 'bars' | 'spark'
  position: [number, number, number]
  rotationY: number
  seed: number
}

/** Panel hologram dekoratif melayang (desktop 4, mobile 3). */
const FLOATERS: FloaterConfig[] = [
  { variant: 'bars', position: [3.4, 3.0, -1.8], rotationY: -0.3, seed: 11 },
  { variant: 'spark', position: [-3.1, 3.35, -3.4], rotationY: 0.35, seed: 23 },
  { variant: 'spark', position: [4.9, 2.5, -4.9], rotationY: -0.52, seed: 37 },
  { variant: 'bars', position: [6.6, 3.6, -6.6], rotationY: -0.78, seed: 51 },
]

export default function Scene(props: WorldSceneProps) {
  const { config, data, chapter, readIds, reducedMotion, isMobile, onOpenMessage } = props
  const palette = config.palette
  const floaters = isMobile ? FLOATERS.slice(0, 3) : FLOATERS

  return (
    <>
      {/* DNA visual golden-dna: profil "labNight" — malam lab; langit malam
          bintang hanya untuk IBL. Bloom neon & hologram mekar, SSAO menegaskan
          kolom & kapsul. */}
      <DnaStage
        profile="labNight"
        isMobile={isMobile}
        sky={false}
        shadowRadius={12}
        fogMultiplier={1.1}
      />
      <Realism exposure={1} shadows={!isMobile} />
      <WorldEnvironment world="lab" isMobile={isMobile} accent={palette.accent} />
      <pointLight position={[0, 2.5, 2.4]} intensity={26} distance={15} decay={2} color={palette.accent} />
      <pointLight position={[0, 3.9, -4.2]} intensity={34} distance={14} decay={2} color={palette.accent} />

      <NeonGrid palette={palette} reducedMotion={reducedMotion} chapter={chapter} />
      <LabWalls palette={palette} reducedMotion={reducedMotion} />
      <DataGlobe palette={palette} reducedMotion={reducedMotion} isMobile={isMobile} />
      <ArchiveWall palette={palette} reducedMotion={reducedMotion} />
      <DataColumns palette={palette} reducedMotion={reducedMotion} isMobile={isMobile} />
      <ArchiveCapsule palette={palette} reducedMotion={reducedMotion} isMobile={isMobile} />
      {floaters.map((f) => (
        <HoloPanel
          key={f.seed}
          palette={palette}
          reducedMotion={reducedMotion}
          variant={f.variant}
          position={f.position}
          rotationY={f.rotationY}
          seed={f.seed}
        />
      ))}

      <MessageArc
        palette={palette}
        reducedMotion={reducedMotion}
        messages={data?.messages ?? []}
        readIds={readIds}
        onOpenMessage={onOpenMessage}
      />

      <CameraRig chapter={chapter} reducedMotion={reducedMotion} isMobile={isMobile} />
    </>
  )
}
