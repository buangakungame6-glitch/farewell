'use client'

/**
 * FAREWELL — layar pembuka. Tipografi huruf-per-huruf + garis emas.
 * Ada failsafe agar splash tidak pernah mengunci aplikasi bila GSAP gagal
 * menyelesaikan timeline (mis. tab throttled / device sedang berat).
 */

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const LETTERS = 'FAREWELL'.split('')
const BOOT_FAILSAFE_MS = 4200

export default function BootScreen({ onComplete }: { onComplete: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const finishedRef = useRef(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    let fallbackTimer: number | undefined

    const finish = () => {
      if (finishedRef.current) return
      finishedRef.current = true
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer)
      setDone(true)
      onComplete()
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish })
      tl.fromTo(
        '.boot-letter',
        { y: 26, opacity: 0, rotateX: -40 },
        { y: 0, opacity: 1, rotateX: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out' },
        0.1
      )
        .fromTo('.boot-rule', { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power2.inOut' }, 0.4)
        .fromTo('.boot-sub', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 0.9)
        .to({}, { duration: 0.5 })
    }, rootRef)

    // Jangan biarkan layar pembuka menjadi titik macet permanen.
    fallbackTimer = window.setTimeout(finish, BOOT_FAILSAFE_MS)

    return () => {
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer)
      ctx.revert()
    }
  }, [])

  return (
    <div
      ref={rootRef}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#141019] transition-opacity duration-500 ${done ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      aria-hidden={done}
    >
      <div className="flex gap-[0.06em] perspective-[600px]" role="img" aria-label="FAREWELL">
        {LETTERS.map((l, i) => (
          <span key={i} className="boot-letter font-display text-[clamp(2.6rem,9vw,5.5rem)] leading-none text-[#F7F0E3] tracking-tight">
            {l}
          </span>
        ))}
      </div>
      <div className="boot-rule mt-6 h-px w-48 bg-gradient-to-r from-transparent via-[#E8B968] to-transparent" />
      <p className="boot-sub font-hand mt-5 text-xl text-[#E8B968]/80">pertemuan boleh usai, kebaikan tak pernah selesai</p>
    </div>
  )
}
