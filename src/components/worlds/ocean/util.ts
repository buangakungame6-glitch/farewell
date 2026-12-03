'use client'

import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import * as THREE from 'three'

/**
 * FAREWELL — World 02 "Ocean of Memories" (Kak Wawa).
 * Util lokal dunia laut: PRNG deterministik, tekstur glow radial, kursor.
 * Duplikasi sadar dari pola util dunia lain demi batas kepemilikan file.
 */

/** PRNG deterministik — komposisi terumbu/rumput stabil antar render. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Tekstur radial lembut (CanvasTexture) untuk sprite glow & kabut —
 * pengganti postprocessing bloom yang terlarang oleh budget performa.
 */
export function useRadialTexture(inner: string, outer: string): THREE.Texture {
  const tex = useMemo(() => {
    const size = 128
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (ctx) {
      const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
      grad.addColorStop(0, inner)
      grad.addColorStop(0.38, inner)
      grad.addColorStop(1, outer)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, size, size)
    }
    return new THREE.CanvasTexture(canvas)
  }, [inner, outer])

  useEffect(() => () => tex.dispose(), [tex])
  return tex
}

/** Ganti kursor halaman — dipakai objek interaktif (botol/ubur-ubur). */
export function setCursor(cursor: string): void {
  if (typeof document !== 'undefined') document.body.style.cursor = cursor
}

/** Waktu dunia yang membeku saat reducedMotion (tanpa snap mendadak). */
export function advanceWorldTime(t: RefObject<number>, delta: number, reduced: boolean): number {
  t.current += reduced ? 0 : Math.min(delta, 0.05)
  return t.current
}
