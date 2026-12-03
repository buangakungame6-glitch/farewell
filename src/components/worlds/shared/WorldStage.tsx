'use client'

/**
 * FAREWELL — WorldStage: satu Canvas per dunia aktif.
 * DPR adaptif, error boundary per scene, dynamic import per worldKey.
 */

import { Suspense, Component, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { Canvas } from '@react-three/fiber'
import type { WorldSceneProps } from './types'
import type { WorldKey } from '@/lib/world-config'
import { useReducedMotion, useIsMobile } from './hooks'
import type { Chapter, MessageDTO, GalleryItemDTO, MusicDTO } from '@/lib/types'

const SCENES: Record<WorldKey, React.ComponentType<WorldSceneProps>> = {
  sakura: dynamic(() => import('../sakura/Scene'), { ssr: false }),
  ocean: dynamic(() => import('../ocean/Scene'), { ssr: false }),
  ancient: dynamic(() => import('../ancient/Scene'), { ssr: false }),
  forest: dynamic(() => import('../forest/Scene'), { ssr: false }),
  library: dynamic(() => import('../library/Scene'), { ssr: false }),
  lab: dynamic(() => import('../lab/Scene'), { ssr: false }),
}

interface SceneErrorBoundaryState {
  failed: boolean
}

class SceneErrorBoundary extends Component<{ children: ReactNode }, SceneErrorBoundaryState> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.warn('[FAREWELL] Scene dunia gagal merender, mode tenang diaktifkan:', err)
  }
  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}

export interface WorldStageProps {
  worldKey: WorldKey
  sceneProps: Omit<WorldSceneProps, 'reducedMotion' | 'isMobile'>
}

export default function WorldStage({ worldKey, sceneProps }: WorldStageProps) {
  const reducedMotion = useReducedMotion()
  const isMobile = useIsMobile()
  const Scene = SCENES[worldKey]

  return (
    <div className="absolute inset-0" aria-hidden>
      <SceneErrorBoundary>
        <Canvas
          dpr={[1, isMobile ? 1.5 : 1.75]}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          camera={{ position: [0, 2.4, 8], fov: 42, near: 0.1, far: 120 }}
          style={{ background: sceneProps.config.palette.bg }}
          resize={{ offsetSize: true }}
          /* DNA visual: tonemap & AA berada di pipeline post (three-dna), jadi
             renderer flat + tanpa MSAA kanvas (MSAA di render target pipeline). */
          flat
          /* Bayangan PCF di desktop (diset 'percentage' — PCFShadowMap; satu-satunya
             mode yang depth texture-nya bisa disampling volumetrik oleh pipeline DNA,
             sementara tetap halus via sun.shadow.radius). Dimatikan di ponsel. */
          shadows={isMobile ? false : 'percentage'}
        >
          <Suspense fallback={null}>
            <Scene {...sceneProps} reducedMotion={reducedMotion} isMobile={isMobile} />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>
    </div>
  )
}

export type { WorldData } from './types'
export type { Chapter, MessageDTO, GalleryItemDTO, MusicDTO } from '@/lib/types'
