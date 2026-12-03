import type { WorldConfig } from '@/lib/world-config'
import type { Chapter, MessageDTO, GalleryItemDTO, MusicDTO } from '@/lib/types'

/**
 * FAREWELL — kontrak scene dunia (docs/SYSTEM_ARCHITECTURE.md).
 * Setiap dunia mengekspor default komponen isi scene TANPA <Canvas> —
 * WorldStage menyediakan Canvas, DPR adaptif, dan error boundary.
 */

export interface WorldData {
  messages: MessageDTO[]
  gallery: GalleryItemDTO[]
  music: MusicDTO
}

export interface WorldSceneProps {
  /** Identitas dunia (palet, copywriting, skin) dari world-config.ts */
  config: WorldConfig
  /** Data dunia dari API (messages hanya published) */
  data: WorldData | null
  /** Bab aktif — scene memindahkan kamera mengikuti bab */
  chapter: Chapter
  /** Id pesan yang sudah dibaca penerima (untuk state visual objek pesan) */
  readIds: string[]
  reducedMotion: boolean
  isMobile: boolean
  /** Klik objek pesan interaktif → buka overlay pembaca */
  onOpenMessage: (id: string) => void
}

export interface SceneModule {
  default: React.ComponentType<WorldSceneProps>
}
