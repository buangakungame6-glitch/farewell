'use client'

import { useCallback, useEffect, useState } from 'react'

/**
 * Prefers-reduced-motion & deteksi perangkat mobile.
 * Inisialisasi lazy (hanya dipakai komponen client dengan ssr:false),
 * listener memperbarui nilai saat berubah.
 */

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fn = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])
  return reduced
}

export function useIsMobile(): boolean {
  const isTouch = typeof window !== 'undefined' ? 'ontouchstart' in window : false
  const [mobile, setMobile] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.innerWidth < 768 || (isTouch && window.innerWidth < 1024)
  })
  const check = useCallback(() => {
    setMobile(window.innerWidth < 768 || (('ontouchstart' in window) && window.innerWidth < 1024))
  }, [])
  useEffect(() => {
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [check])
  return mobile
}
