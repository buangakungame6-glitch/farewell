'use client'

/**
 * FAREWELL — veil transisi hangat antar fase.
 * Selalu ter-render (opacity 0 default), dikendalikan GSAP.
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useApp } from '@/lib/store'

export default function TransitionVeil() {
  const veil = useApp((s) => s.veil)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    if (veil.active) {
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out', overwrite: true })
    } else {
      gsap.to(el, { opacity: 0, duration: 0.55, ease: 'power2.inOut', overwrite: true })
    }
  }, [veil.active])

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-40 pointer-events-none flex items-center justify-center opacity-0"
      style={{ background: 'radial-gradient(circle at 50% 60%, #f7e6c8 0%, #b98d5e 55%, #241a12 100%)' }}
    >
      {veil.label && <p className="font-hand text-2xl text-[#4A2B1A] drop-shadow-sm px-6 text-center">{veil.label}</p>}
    </div>
  )
}
