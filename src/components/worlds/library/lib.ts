/**
 * FAREWELL — WORLD 05 "The Library of Memories" (Bu Evi) · util bersama.
 * Palet walnut/amber + konstanta rak + PRNG deterministik.
 */

export const C = {
  bg: '#241A12',
  walnut: '#5B4232',
  walnutDark: '#4A3826',
  amber: '#E8B968',
  paper: '#F0E6D2',
  inkGreen: '#3F5D4A',
  brass: '#C9A45A',
  floor: '#7D5F44',
  wall: '#5D4630',
  wallDeep: '#3A2C1E',
  brick: '#9C4A3C',
  cream: '#F2E8D5',
  glassWarm: '#F7E2B0',
} as const

export type Rng = () => number

/** PRNG deterministik (mulberry32) — deret buku identik antar render. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ================= konstanta rak buku ================= */

export const SHELF = {
  w: 7.0,
  h: 5.3,
  d: 0.62,
  /** y papan rak (pusat) */
  boards: [0.42, 1.42, 2.42, 3.42, 4.42],
} as const

export const LEFT_SHELF_X = -4.4
export const LEFT_SHELF_Z = 0.8
/** permukaan papan baris kedua rak kiri — tempat buku pesan menonjol */
export const MSG_ROW_Y = 1.455

/** rak kiri (rotY +π/2): local (x, z) → world (x, z). */
export function leftShelfToWorld(xl: number, zl: number): [number, number] {
  return [LEFT_SHELF_X + zl, LEFT_SHELF_Z - xl]
}

/** palet kulit buku — bobot lewat pengulangan warna */
export const BOOK_COLORS: string[] = [
  '#6B4A35',
  '#5B4232',
  '#7A5A40',
  '#8B6A4F',
  '#3F5D4A',
  '#4A6B55',
  '#9C4A3C',
  '#8B6A4F',
  '#F0E6D2',
  '#6B4A35',
  '#5B4232',
  '#4A6B55',
]
