/**
 * FAREWELL — <DnaStage>: pemasangan DNA visual ke dalam Canvas R3F dunia.
 * Menyediakan langit fisik, matahari berbayang, IBL PMREM, kabut aerial profil,
 * dan mengambil alih loop render dengan pipeline post lengkap (SSAO, god rays,
 * bloom, grade ACES/AgX, vignette, grain). Semua dunia FAREWELL memakai ini.
 *
 * Pemakaian: <DnaStage profile="sakuraSunset" isMobile={…}> …isi dunia… </DnaStage>
 */

'use client'

import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { DnaEngine, type PostParams } from './DnaEngine'

export interface DnaStageProps {
  /** ID profil lingkungan (lihat three-dna/profiles.ts). */
  profile: string
  /** Deteksi ponsel → tier kualitas mobile (tanpa MSAA/AO, bloom ramping). */
  isMobile?: boolean
  /** Tampilkan dome langit fisik (default true; false untuk interior/dasar laut). */
  sky?: boolean
  /** Radius frustum bayangan — kira-kira radius panggung dunia (default 14). */
  shadowRadius?: number
  /** Multiplier tambahan ke kabut (default 1). */
  fogMultiplier?: number
  /** Override parameter post (menang atas profil). */
  overrides?: Partial<PostParams>
  children?: ReactNode
}

export default function DnaStage({
  profile,
  isMobile = false,
  sky = true,
  shadowRadius = 14,
  fogMultiplier = 1,
  overrides,
  children,
}: DnaStageProps) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const size = useThree((s) => s.size)
  const camera = useThree((s) => s.camera)
  const overridesRef = useRef(overrides)
  overridesRef.current = overrides

  const engine = useMemo(
    () =>
      new DnaEngine(gl, scene, {
        profile,
        sky,
        quality: isMobile ? 'mobile' : 'desktop',
        shadowRadius,
        fogMultiplier,
      }),
    // profil/ukuran berubah → dunia baru dimuat; engine dibangun ulang.
    [gl, scene, profile, sky, isMobile, shadowRadius, fogMultiplier],
  )

  /* IBL dari langit + tone mapping milik pipeline (sekali per engine). */
  useEffect(() => {
    engine.captureEnv()
    gl.toneMapping = THREE.NoToneMapping
    return () => {
      engine.dispose()
    }
  }, [engine, gl])

  /* Ukuran pipeline mengikuti drawing buffer kanvas. */
  useEffect(() => {
    const db = gl.getDrawingBufferSize(new THREE.Vector2())
    engine.setSize(Math.max(1, db.x), Math.max(1, db.y))
    // terapkan override post termutakhir
    if (overridesRef.current) engine.P = engine.buildPost(overridesRef.current)
  }, [engine, gl, size])

  /* Prioritas 1 → R3F mematikan render otomatis; frame dirender lewat DNA. */
  useFrame((_state, dt) => {
    engine.update(Math.min(dt, 0.05))
    engine.render(camera)
  }, 1)

  return <>{children}</>
}
