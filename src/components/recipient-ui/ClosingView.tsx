'use client'

/**
 * FAREWELL — ClosingView: pengalaman penutup (Ucapan & Doa).
 * Kapsul kenangan + surat penutup + tanda tangan kolektif para penulis.
 */

import type { WorldConfig } from '@/lib/world-config'

export function ClosingView({
  config,
  readAll,
  onRevisit,
  onExit,
}: {
  config: WorldConfig
  readAll: boolean
  onRevisit: () => void
  onExit: () => void
}) {
  const contributors = ['Linda', 'Lalak', 'Adib', 'Aris']

  return (
    <div className="relative max-w-xl mx-auto text-center px-4 py-6 rounded-3xl" style={{ background: 'rgba(8,6,12,0.45)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.08)' }}>
      {/* kapsul */}
      <div className="mx-auto mb-6 relative" aria-hidden>
        <div
          className="glow-pulse absolute inset-0 rounded-full blur-2xl"
          style={{ background: config.palette.accent, opacity: 0.25 }}
        />
        <div
          className="relative h-16 w-16 mx-auto rounded-full grid place-items-center border-2"
          style={{ borderColor: config.palette.accent, background: 'rgba(0,0,0,0.4)' }}
        >
          <span className="font-display text-2xl" style={{ color: config.palette.accent }}>
            F
          </span>
        </div>
        <div className="absolute inset-x-[-14px] top-1/2 -translate-y-1/2 h-px" style={{ background: config.palette.accent, opacity: 0.6 }} />
      </div>

      <p className="micro-label" style={{ color: config.palette.accent }}>
        DUNIA {String(config.index).padStart(2, '0')} — {config.title.toUpperCase()}
      </p>
      <h2 className="font-display text-3xl sm:text-4xl mt-2" style={{ color: config.palette.ink }}>
        Sampai Bertemu Lagi
      </h2>
      <div className="gold-rule mx-auto my-4 w-32" />

      <p className="font-hand text-[1.35rem] sm:text-[1.5rem] leading-relaxed" style={{ color: config.palette.ink }}>
        {config.closingLine}
      </p>

      <div className="mt-7">
        {readAll ? (
          <p className="font-body text-xs leading-relaxed" style={{ color: config.palette.ink, opacity: 0.6 }}>
            Semua surat telah dibaca — dunia ini menyimpannya dengan aman.
          </p>
        ) : (
          <button
            onClick={onRevisit}
            className="font-body text-sm underline underline-offset-4 transition-opacity hover:opacity-70"
            style={{ color: config.palette.accent }}
          >
            Ada surat yang belum dibaca — kembali ke {config.navLabels.messages.toLowerCase()}
          </button>
        )}
      </div>

      {/* tanda tangan */}
      <div className="mt-8">
        <p className="micro-label mb-2" style={{ color: config.palette.accent, opacity: 0.8 }}>
          DARI KAMI
        </p>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
          {contributors.map((s) => (
            <span key={s} className="font-hand text-xl" style={{ color: config.palette.ink, opacity: 0.85 }}>
              {s} ♡
            </span>
          ))}
        </div>
      </div>

      <button
        onClick={onExit}
        className="door-arch mt-9 px-7 py-3 font-body text-sm font-semibold transition-all duration-300 hover:brightness-110 active:scale-95"
        style={{ background: config.palette.accent, color: config.palette.bg }}
      >
        Kembali ke Ruangan Rahasia
      </button>
      <p className="micro-label mt-4" style={{ color: config.palette.ink, opacity: 0.3 }}>
        FAREWELL — KAPSUL KENANGAN DIGITAL
      </p>
    </div>
  )
}
