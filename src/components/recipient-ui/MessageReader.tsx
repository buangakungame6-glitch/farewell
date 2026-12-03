'use client'

/**
 * FAREWELL — MessageReader v2: surat tidak pernah "muncul begitu saja".
 * Setiap dunia membuka wadahnya sendiri lebih dulu, lalu surat benar-benar
 * keluar dari dalamnya (menyesuaikan tema dunia):
 *   letter      — amplop pecah segel lilin → flap terbuka → surat naik.
 *   bottle      — sumbat botol pop → gulungan surat naik dari leher botol.
 *   amber-relic — telur ambar bergetar → retak → cangkang terbelah → surat bercahaya keluar.
 *   forest-book / library-book — buku tertutup → sampul membuka → surat terangkat dari antar halaman.
 *   holo-panel  — kapsul memindai → kaca hologram mengembang → panel terwujud.
 */

import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import type { MessageDTO } from '@/lib/types'
import type { ReadingSkin } from '@/lib/world-config'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

function formatDate(iso: string | null): string {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
  } catch {
    return ''
  }
}

const SKIN_LABEL: Record<ReadingSkin, string> = {
  letter: 'SURAT KENANGAN',
  bottle: 'PESAN DARI DASAR LAUT',
  'amber-relic': 'RELIK AMBAR PURBA',
  'forest-book': 'BUKU RIMBA',
  'library-book': 'BAB PERPUSTAKAAN',
  'holo-panel': 'ARSIP KENANGAN',
}

/** Partikel peluncur per dunia (kelopak / gelembung / debu ambar / kunang / mote / piksel). */
const PARTICLES: Record<ReadingSkin, { n: number; style: React.CSSProperties }> = {
  letter: { n: 5, style: { background: '#F0A8B8', borderRadius: '70% 70% 70% 0', width: 9, height: 9 } },
  bottle: { n: 5, style: { background: 'rgba(233,252,250,0.55)', border: '2px solid rgba(127,224,221,0.9)', width: 9, height: 9 } },
  'amber-relic': { n: 7, style: { background: '#FFD98C', boxShadow: '0 0 10px 2px rgba(255,190,90,0.9)', width: 7, height: 7 } },
  'forest-book': { n: 4, style: { background: '#FFE38A', boxShadow: '0 0 10px 3px rgba(255,227,138,0.9)', width: 6, height: 6 } },
  'library-book': { n: 5, style: { background: 'rgba(201,181,143,0.95)', width: 5, height: 5 } },
  'holo-panel': { n: 6, style: { background: '#4FE3C1', borderRadius: 2, boxShadow: '0 0 8px 2px rgba(79,227,193,0.8)', width: 6, height: 6 } },
}

export function MessageReader({
  message,
  skin,
  accentColor,
  index,
  total,
  onClose,
  onPrev,
  onNext,
}: {
  message: MessageDTO
  skin: ReadingSkin
  accentColor: string
  index: number
  total: number
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const vesselRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const frontRef = useRef<HTMLDivElement>(null)
  const flapRef = useRef<HTMLDivElement>(null)
  const sealRef = useRef<HTMLDivElement>(null)
  const corkRef = useRef<HTMLDivElement>(null)
  const neckFrontRef = useRef<HTMLDivElement>(null)
  const eggRef = useRef<HTMLDivElement>(null)
  const crackRef = useRef<SVGPathElement>(null)
  const crack2Ref = useRef<SVGPathElement>(null)
  const shellLRef = useRef<HTMLDivElement>(null)
  const shellRRef = useRef<HTMLDivElement>(null)
  const eggGlowRef = useRef<HTMLDivElement>(null)
  const pagesRef = useRef<HTMLDivElement>(null)
  const coverLRef = useRef<HTMLDivElement>(null)
  const coverRRef = useRef<HTMLDivElement>(null)
  const glassRef = useRef<HTMLDivElement>(null)
  const scanRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    /* Escape (atau Enter saat fokus di luar kontrol) menutup surat — aksesibilitas dialog */
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      } else if (e.key === 'ArrowLeft' && index > 0) {
        onPrev()
      } else if (e.key === 'ArrowRight' && index < total - 1) {
        onNext()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose, onPrev, onNext, index, total])

  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = gsap.context(() => {
      const shell = shellRef.current
      if (!shell) return

      if (reduced) {
        gsap.set(vesselRef.current, { display: 'none' })
        gsap.fromTo(shell, { opacity: 0 }, { opacity: 1, duration: 0.35 })
        gsap.fromTo('.reader-sec', { opacity: 0 }, { opacity: 1, duration: 0.3 })
        return
      }

      const tl = gsap.timeline()
      const rise = { y: 130, scale: 0.45, opacity: 0 }
      try {
      /* helper dev: memungkinkan QA menggeser playhead dari konsol (hanya non-production) */
      if (process.env.NODE_ENV !== 'production') {
        ;(window as unknown as { __fwSeek?: (t: number) => void }).__fwSeek = (t: number) => tl.time(t)
      }

      /* semua wadah terlihat dulu, surat tersembunyi di dalamnya */
      gsap.set(shell, { ...rise, transformOrigin: '50% 92%' })
      gsap.set('.reader-sec', { opacity: 0, y: 14 })

      const particles = Array.from(vesselRef.current?.querySelectorAll<HTMLElement>('.rv-p') ?? [])

      /** ledakan partikel kecil saat surat naik */
      const burst = (at: number) => {
        particles.forEach((p, i) => {
          const dx = (i - particles.length / 2) * 26 + (i % 2 ? 14 : -10)
          tl.fromTo(
            p,
            { opacity: 0, x: 0, y: 0, left: '50%', top: '38%', scale: 0.6 },
            { opacity: 1, x: dx, y: -70 - (i % 3) * 26, scale: 1, duration: 0.45, ease: 'power2.out' },
            at,
          )
          tl.to(p, { opacity: 0, y: '-=34', duration: 0.5, ease: 'power1.in' }, at + 0.45)
        })
      }

      /** surat keluar & mekar, lalu wadah mundur terkalahkan */
      const emerge = (t1: number, s1: number, t2: number) => {
        tl.to(shell, { y: 24, scale: s1, opacity: 1, duration: t2 - t1, ease: 'power2.out' }, t1)
        tl.to(shell, { y: 0, scale: 1, duration: 0.5, ease: 'power2.inOut' }, t2)
      }
      const vesselExit = (at: number) => {
        tl.to(vesselRef.current, { opacity: 0, y: 24, duration: 0.45, ease: 'power1.in' }, at)
        tl.to(glowRef.current, { opacity: 0, duration: 0.3 }, at)
      }
      const contentIn = (at: number) => {
        tl.to('.reader-sec', { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out' }, at)
      }

      if (skin === 'letter') {
        /* amplop: segel pecah → flap membuka → surat naik */
        tl.fromTo(sealRef.current, { scale: 1 }, { scale: 1.16, duration: 0.1, ease: 'power1.out' }, 0.1)
        tl.to(
          sealRef.current,
          { scale: 0, rotation: 150, y: -26, opacity: 0, duration: 0.34, ease: 'back.in(1.6)' },
          0.22,
        )
        tl.to(flapRef.current, { rotationX: -172, duration: 0.5, ease: 'power2.inOut' }, 0.34)
        tl.to(glowRef.current, { opacity: 0.45, duration: 0.3 }, 0.5)
        emerge(0.72, 0.7, 1.26)
        burst(0.8)
        vesselExit(1.3)
        contentIn(1.5)
      } else if (skin === 'bottle') {
        /* botol: sumbat bergoyang → pop → gulungan naik dari leher botol */
        tl.fromTo(corkRef.current, { y: 0 }, { y: -4, duration: 0.12, ease: 'power1.out' }, 0.12)
        tl.to(corkRef.current, { y: 0, duration: 0.12 }, 0.26)
        tl.to(corkRef.current, { y: -5, duration: 0.12 }, 0.4)
        tl.to(
          corkRef.current,
          { y: -86, rotation: 64, opacity: 0, duration: 0.5, ease: 'power2.in' },
          0.52,
        )
        tl.to(glowRef.current, { opacity: 0.55, duration: 0.3 }, 0.6)
        emerge(0.78, 0.6, 1.32)
        burst(0.86)
        tl.to(neckFrontRef.current, { opacity: 0, duration: 0.4 }, 1.35)
        vesselExit(1.42)
        contentIn(1.6)
      } else if (skin === 'amber-relic') {
        /* telur ambar: bergetar → retak → cangkang terbelah → surat bercahaya keluar */
        tl.fromTo(eggRef.current, { rotation: 0 }, { rotation: 2.5, duration: 0.11, ease: 'power1.inOut' }, 0.1)
        tl.to(eggRef.current, { rotation: -2.5, duration: 0.11 }, 0.22)
        tl.to(eggRef.current, { rotation: 1.6, duration: 0.1 }, 0.34)
        tl.to(eggRef.current, { rotation: 0, duration: 0.08 }, 0.45)
        tl.fromTo(crackRef.current, { strokeDashoffset: 300 }, { strokeDashoffset: 0, duration: 0.45, ease: 'power1.in' }, 0.4)
        tl.fromTo(crack2Ref.current, { opacity: 0 }, { opacity: 0.9, duration: 0.3 }, 0.55)
        tl.to(shellLRef.current, { x: -58, rotation: -38, duration: 0.6, ease: 'power2.inOut' }, 0.75)
        tl.to(shellRRef.current, { x: 58, rotation: 38, duration: 0.6, ease: 'power2.inOut' }, 0.75)
        tl.fromTo(eggGlowRef.current, { opacity: 0, scale: 0.55 }, { opacity: 0.85, scale: 1.35, duration: 0.6, ease: 'power2.out' }, 0.75)
        emerge(1.0, 0.72, 1.5)
        burst(1.05)
        tl.to([shellLRef.current, shellRRef.current, eggRef.current, crackRef.current, crack2Ref.current], { opacity: 0, duration: 0.4 }, 1.55)
        tl.to(eggGlowRef.current, { opacity: 0, scale: 1.7, duration: 0.5 }, 1.6)
        vesselExit(1.6)
        contentIn(1.9)
      } else if (skin === 'forest-book' || skin === 'library-book') {
        /* buku: sampul membuka lebar → surat terangkat dari antar halaman */
        tl.to(coverLRef.current, { rotationY: -146, duration: 0.75, ease: 'power2.inOut' }, 0.15)
        tl.to(coverRRef.current, { rotationY: 146, duration: 0.75, ease: 'power2.inOut' }, 0.15)
        tl.to(glowRef.current, { opacity: 0.4, duration: 0.35 }, 0.55)
        tl.to(pagesRef.current, { y: -7, scale: 1.015, duration: 0.3, ease: 'power1.out' }, 0.6)
        emerge(0.85, 0.7, 1.35)
        burst(0.9)
        vesselExit(1.42)
        contentIn(1.6)
      } else {
        /* holo-panel: kapsul berkedip → berkas memindai → kaca mengembang → panel terwujup */
        tl.fromTo('.rv-capsule', { opacity: 0.4 }, { opacity: 1, duration: 0.07, repeat: 3, yoyo: true }, 0.12)
        tl.fromTo(scanRef.current, { opacity: 0, top: 30 }, { opacity: 1, top: 178, duration: 0.6, ease: 'none' }, 0.35)
        tl.to(scanRef.current, { opacity: 0, duration: 0.25 }, 0.95)
        tl.fromTo(glassRef.current, { scaleY: 0.04, opacity: 0.4 }, { scaleY: 1, opacity: 1, duration: 0.35, ease: 'power2.out', transformOrigin: '50% 50%' }, 0.8)
        emerge(0.95, 0.62, 1.42)
        burst(1.0)
        tl.fromTo(shell, { x: -7 }, { x: 0, duration: 0.05, repeat: 3, yoyo: true }, 1.0)
        vesselExit(1.48)
        contentIn(1.65)
      }

      /* bayangan lantai mengecil saat surat terangkat */
      tl.to(shadowRef.current, { opacity: 0.25, scaleX: 0.8, duration: 0.7 }, 0.8)
      tl.to(shadowRef.current, { opacity: 0, duration: 0.3 }, 1.45)
      } catch {
        /* animasi gagal — pastikan surat tetap tampil apa adanya */
        gsap.set(shell, { y: 0, scale: 1, opacity: 1 })
        gsap.set('.reader-sec', { opacity: 1, y: 0 })
        if (vesselRef.current) gsap.set(vesselRef.current, { display: 'none' })
      }
    }, rootRef)
    return () => ctx.revert()
  }, [skin, message.id])

  const initials = message.sender.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const particleStyle = PARTICLES[skin]

  return (
    <div ref={rootRef} className="reader-root">
      {/* ── panggung wadah (dibuka sebelum surat keluar) ── */}
      <div ref={vesselRef} className={`reader-vessel vessel-${skin}`} aria-hidden>
        <div ref={glowRef} className="rv-glow" />

        {skin === 'letter' && (
          <>
            <div className="rv-env-back" />
            <div ref={frontRef} className="rv-env-front" />
            <div ref={flapRef} className="rv-flap" />
            <div ref={sealRef} className="rv-seal">
              <span className="font-hand leading-none">F</span>
            </div>
          </>
        )}

        {skin === 'bottle' && (
          <>
            <div className="rv-bottle-back" />
            <div className="rv-bottle-neck" />
            <div ref={frontRef} className="rv-bottle-front" />
            <div ref={neckFrontRef} className="rv-bottle-neck-front" />
            <div ref={corkRef} className="rv-cork" />
          </>
        )}

        {skin === 'amber-relic' && (
          <>
            <div ref={eggRef} className="rv-egg" />
            <svg className="rv-cracksvg" viewBox="0 0 190 214" aria-hidden>
              <path
                ref={crackRef}
                d="M95 8 L86 50 L104 72 L82 116 L100 138 L88 178 L97 206"
                fill="none"
                stroke="#5f3708"
                strokeWidth="4.2"
                strokeLinecap="round"
                style={{ strokeDasharray: 300, strokeDashoffset: 300 }}
              />
              <path
                ref={crack2Ref}
                d="M86 50 L60 66 M104 72 L130 90 M82 116 L58 130 M100 138 L126 154 M88 178 L62 194"
                fill="none"
                stroke="#5f3708"
                strokeWidth="3"
                strokeLinecap="round"
                opacity={0}
              />
            </svg>
            <div ref={eggGlowRef} className="rv-egg-glow" />
            <div ref={shellLRef} className="rv-shell-half left" />
            <div ref={shellRRef} className="rv-shell-half right" />
          </>
        )}

        {(skin === 'forest-book' || skin === 'library-book') && (
          <>
            <div ref={pagesRef} className="rv-pages" />
            <div className="rv-spine" />
            <div ref={coverLRef} className="rv-cover left" />
            <div ref={coverRRef} className="rv-cover right" />
          </>
        )}

        {skin === 'holo-panel' && (
          <>
            <div className="rv-capsule" />
            <div ref={glassRef} className="rv-glass" />
            <div ref={scanRef} className="rv-scan" />
          </>
        )}

        <div className="rv-particles">
          {Array.from({ length: particleStyle.n }).map((_, i) => (
            <div key={i} className="rv-p" style={{ ...particleStyle.style, left: `${42 + i * 4}%`, top: '40%' }} />
          ))}
        </div>
        <div ref={shadowRef} className="rv-shadow" />
      </div>

      {/* ── surat itu sendiri ── */}
      <div
        ref={shellRef}
        className={`reader-shell skin-${skin}`}
        role="dialog"
        aria-modal="true"
        aria-label={`Surat dari ${message.sender.name}`}
      >
        <div className="reader-page flex flex-col min-h-0">
          {/* header pengirim */}
          <div className="reader-sec px-6 pt-5 pb-3 shrink-0" style={{ borderBottom: skin === 'bottle' ? 'none' : `1px solid ${accentColor}33` }}>
            <div className="flex items-center gap-3">
              <Avatar className="h-11 w-11 border" style={{ borderColor: accentColor + '66' }}>
                {/* AvatarImage Radix otomatis jatuh ke fallback bila foto gagal dimuat */}
                <AvatarImage src={message.sender.avatarUrl ?? undefined} alt={message.sender.name} className="h-full w-full object-cover" />
                <AvatarFallback style={{ background: accentColor + '2a', color: accentColor }} className="font-display">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="font-body font-semibold text-[15px] leading-tight" style={{ color: 'inherit' }}>
                  Dari {message.sender.name} ♡
                </p>
                <p className="micro-label mt-0.5" style={{ color: accentColor, opacity: 0.85 }}>
                  {SKIN_LABEL[skin]}
                  {message.publishedAt ? ` — ${formatDate(message.publishedAt)}` : ''}
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Tutup surat"
                className="ml-auto grid place-items-center h-9 w-9 rounded-full transition-all duration-200 hover:scale-110 active:scale-95 shrink-0"
                style={{ background: accentColor + '1c', color: 'inherit' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </div>

          {/* judul */}
          <div className="reader-sec px-6 pt-4 shrink-0">
            <h2 className="font-display text-[1.6rem] sm:text-[1.9rem] leading-tight">{message.title || '(tanpa judul)'}</h2>
            {skin === 'library-book' && <div className="reader-double-rule mt-2" />}
            {skin === 'amber-relic' && <p className="micro-label mt-1 opacity-50">PERIODE: SENJA PURBA — SPESIMEN {String(index + 1).padStart(2, '0')}</p>}
            {skin === 'holo-panel' && (
              <p className="micro-label mt-1" style={{ color: accentColor }}>
                ID: {message.id.slice(0, 8).toUpperCase()} <span>{'// STATUS: DITERIMA'}</span>
              </p>
            )}
            {skin === 'forest-book' && <p className="reader-ornament mt-1 text-sm">❦</p>}
          </div>

          {/* isi */}
          <div className="reader-sec fw-scroll overflow-y-auto px-6 py-4 min-h-0">
            <p className="reader-body">{message.content}</p>
            {message.photoUrl && (
              <img
                src={message.photoUrl}
                alt={`Foto dari ${message.sender.name}`}
                className="mt-4 rounded-xl max-w-full border"
                style={{ borderColor: accentColor + '44' }}
              />
            )}
          </div>

          {/* navigasi footer */}
          <div className="reader-sec px-6 py-3 shrink-0 flex items-center justify-between" style={{ borderTop: `1px dashed ${accentColor}30` }}>
            <button
              onClick={onPrev}
              disabled={index <= 0}
              className="micro-label transition-opacity disabled:opacity-25 hover:opacity-100"
              style={{ color: accentColor }}
            >
              ← Sebelumnya
            </button>
            <span className="micro-label opacity-50" style={{ color: accentColor }}>
              {index + 1} / {total}
            </span>
            <button
              onClick={onNext}
              disabled={index >= total - 1}
              className="micro-label transition-opacity disabled:opacity-25 hover:opacity-100"
              style={{ color: accentColor }}
            >
              Berikutnya →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
