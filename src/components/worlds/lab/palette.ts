/**
 * FAREWELL — World 06 "The Future Laboratory" (Bidang SANTIS).
 * Konstanta scene lab: warna struktur non-palet, kamera per chapter, RNG deterministik.
 * Warna palet (grafit/cyan/aksen) selalu dibaca dari world-config key 'lab'
 * melalui props config — tidak diduplikasi di sini.
 */
import type { Chapter } from '@/lib/types'
import type { WorldPalette } from '@/lib/world-config'

/** Garis grid dasar (warna garis lab, di luar palet dunia). */
export const GRID_LINE = '#1E2A2E'
/** Lantai grafit. */
export const FLOOR_COLOR = '#101619'
/** Dinding lab gelap. */
export const WALL_COLOR = '#0A1013'

export interface LabView {
  pos: [number, number, number]
  look: [number, number, number]
}

const VIEWS: Record<Chapter, LabView> = {
  welcome: { pos: [0, 2.75, 9.8], look: [0, 1.55, -1.4] },
  messages: { pos: [0, 2.05, 6.6], look: [0, 1.95, -0.9] },
  gallery: { pos: [-3.0, 2.35, 1.9], look: [-8.3, 2.2, -4.3] },
  music: { pos: [2.7, 3.05, -2.4], look: [0, 2.7, -6.4] },
  closing: { pos: [0, 4.8, 12.8], look: [0, 1.2, -2.0] },
}

/** Viewport sempit (mobile): mundur agar subjek tetap masuk frame. */
const MOBILE_VIEWS: Partial<Record<Chapter, LabView>> = {
  messages: { pos: [0, 2.1, 8.4], look: [0, 1.95, -0.9] },
  gallery: { pos: [-2.2, 2.3, 4.9], look: [-8.3, 2.2, -4.3] },
  closing: { pos: [0, 4.9, 15.5], look: [0, 1.2, -2.0] },
}

export function viewFor(chapter: Chapter, isMobile: boolean): LabView {
  if (isMobile) return MOBILE_VIEWS[chapter] ?? VIEWS[chapter]
  return VIEWS[chapter]
}

/** Posisi boot: rendah dekat lantai, lalu naik mundur menampakkan lab. */
export const BOOT_POS: [number, number, number] = [0, 0.8, 3.4]
export const BOOT_LOOK: [number, number, number] = [0, 1.1, -1.0]

/** Props umum untuk setiap bagian scene lab. */
export interface LabPartProps {
  palette: WorldPalette
  reducedMotion: boolean
}

/** PRNG deterministik (mulberry32) agar layout stabil antar render. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
