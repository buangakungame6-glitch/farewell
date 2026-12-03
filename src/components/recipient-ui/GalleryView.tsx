'use client'

/**
 * FAREWELL — galeri kenangan + lightbox.
 */

import { useState } from 'react'
import type { GalleryItemDTO } from '@/lib/types'
import type { WorldConfig } from '@/lib/world-config'

export function GalleryView({ items, config }: { items: GalleryItemDTO[]; config: WorldConfig }) {
  const [lightbox, setLightbox] = useState<number | null>(null)

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto">
        <div
          className="rounded-2xl border-2 border-dashed p-10 text-center backdrop-blur-md"
          style={{ borderColor: config.palette.accent + '55', background: 'rgba(8,6,12,0.5)' }}
        >
          <span className="font-display text-3xl block mb-2" style={{ color: config.palette.accent }}>
            ❧
          </span>
          <p className="font-hand text-2xl leading-snug" style={{ color: config.palette.ink }}>
            Belum ada kenangan yang terpajang di sini.
          </p>
          <p className="font-body text-xs mt-2 leading-relaxed" style={{ color: config.palette.ink, opacity: 0.55 }}>
            Setiap foto di sini menyimpan potongan waktu yang pernah kita lalui bersama.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <p className="micro-label mb-3" style={{ color: config.palette.accent }}>
        {items.length} KENANGAN TERPAJANG
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-[52vh] overflow-y-auto fw-scroll pr-1">
        {items.map((g, i) => (
          <button
            key={g.id}
            onClick={() => setLightbox(i)}
            className="group relative rounded-xl overflow-hidden border transition-all duration-300 hover:scale-[1.03] focus-visible:scale-[1.03]"
            style={{ borderColor: config.palette.accent + '33', background: 'rgba(0,0,0,0.3)' }}
            aria-label={g.caption ? `Buka kenangan: ${g.caption}` : `Buka kenangan ${i + 1}`}
          >
            { }
            <img src={g.url} alt={g.caption ?? `Kenangan ${i + 1}`} className="w-full aspect-[4/3] object-cover" loading="lazy" />
            {g.caption && (
              <span
                className="absolute inset-x-0 bottom-0 px-2 py-1.5 text-left font-hand text-base leading-tight truncate opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.75))', color: '#fff' }}
              >
                {g.caption}
              </span>
            )}
          </button>
        ))}
      </div>

      {lightbox !== null && (
        <Lightbox
          items={items}
          index={lightbox}
          config={config}
          onClose={() => setLightbox(null)}
          onNav={(dir) => setLightbox((lb) => (lb === null ? null : (lb + dir + items.length) % items.length))}
        />
      )}
    </div>
  )
}

function Lightbox({
  items,
  index,
  config,
  onClose,
  onNav,
}: {
  items: GalleryItemDTO[]
  index: number
  config: WorldConfig
  onClose: () => void
  onNav: (dir: 1 | -1) => void
}) {
  const item = items[index]
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-8" style={{ background: 'rgba(8,6,10,0.9)' }} role="dialog" aria-modal="true" aria-label="Kenangan">
      <div className="relative max-w-3xl w-full">
        { }
        <img src={item.url} alt={item.caption ?? `Kenangan ${index + 1}`} className="max-h-[70vh] w-full object-contain rounded-xl" />
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            onClick={() => onNav(-1)}
            aria-label="Kenangan sebelumnya"
            className="grid place-items-center h-10 w-10 rounded-full transition-colors hover:bg-white/10 text-white/80"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
          <div className="text-center min-w-0">
            {item.caption && (
              <p className="font-hand text-xl text-white/90 leading-tight">{item.caption}</p>
            )}
            <p className="micro-label mt-0.5" style={{ color: config.palette.accent }}>
              {index + 1} / {items.length}
            </p>
          </div>
          <button
            onClick={() => onNav(1)}
            aria-label="Kenangan berikutnya"
            className="grid place-items-center h-10 w-10 rounded-full transition-colors hover:bg-white/10 text-white/80"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
      <button
        onClick={onClose}
        aria-label="Tutup kenangan"
        className="absolute top-4 right-4 grid place-items-center h-11 w-11 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  )
}
