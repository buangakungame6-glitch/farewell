/**
 * FAREWELL — WORLD 04 "The Enchanted Forest" (Kak Lydia) · util bersama.
 * Palet + PRNG deterministik agar layout scene stabil antar render.
 */

export const C = {
  bg: '#152218',
  ground: '#22301F',
  dirt: '#5C4A33',
  mossDark: '#3F6B3F',
  moss: '#5E8C5A',
  mossLight: '#7FAE76',
  glow: '#FFE38A',
  wood: '#6B4A35',
  woodLight: '#8A6A4F',
  woodDark: '#3A281C',
  mushroom: '#E9A0A0',
  cream: '#F2E8D5',
  paper: '#F2EBD9',
  cover: '#3F5D45',
  gold: '#C9A052',
} as const

export type Rng = () => number

/** PRNG deterministik (mulberry32) — layout identik di semua perangkat. */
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
