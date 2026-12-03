'use client'

/**
 * FAREWELL — ChapterNav: navigasi vertikal kiri (sesuai target).
 * Pesan dari Kami · Galeri Kenangan · Musik Pilihan · Ucapan & Doa
 */

import type { Chapter } from '@/lib/types'
import type { WorldConfig } from '@/lib/world-config'

interface NavItem {
  key: Chapter
  label: string
  icon: React.ReactNode
}

export function ChapterNav({ chapter, config, onSelect }: { chapter: Chapter; config: WorldConfig; onSelect: (c: Chapter) => void }) {
  const items: NavItem[] = [
    {
      key: 'messages',
      label: config.navLabels.messages,
      icon: <EnvelopeIcon />,
    },
    {
      key: 'gallery',
      label: config.navLabels.gallery,
      icon: <PhotoIcon />,
    },
    {
      key: 'music',
      label: config.navLabels.music,
      icon: <NoteIcon />,
    },
    {
      key: 'closing',
      label: 'Ucapan & Doa',
      icon: <HeartIcon />,
    },
  ]

  return (
    <nav aria-label="Bagian dunia" className="flex flex-col gap-1.5">
      {items.map((it) => {
        const active = chapter === it.key
        return (
          <button
            key={it.key}
            onClick={() => onSelect(it.key)}
            aria-current={active ? 'true' : undefined}
            className={`group flex items-center gap-2.5 rounded-full pl-2.5 pr-4 py-2 text-left transition-all duration-300 ${
              active ? 'shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]' : 'hover:bg-white/6'
            }`}
            style={
              active
                ? { background: `linear-gradient(90deg, ${config.palette.accent}dd, #B8A0E0cc)`, color: '#1E1B2E' }
                : { color: 'rgba(255,255,255,0.75)' }
            }
          >
            <span
              className="grid place-items-center h-7 w-7 rounded-full shrink-0 transition-colors"
              style={active ? { background: 'rgba(255,255,255,0.25)' } : { background: 'rgba(255,255,255,0.08)' }}
            >
              {it.icon}
            </span>
            <span className={`font-body text-[13px] font-semibold whitespace-nowrap ${active ? '' : 'opacity-80'}`}>{it.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

function EnvelopeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  )
}
function PhotoIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="15" rx="2.5" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m4 18 5.2-4.6L13 16l3.4-3 3.6 5" />
    </svg>
  )
}
function NoteIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M9 18.5a2.5 2.5 0 1 1-2-4.9V5l11-2v11.8a2.5 2.5 0 1 1-2-4.9V6.4L11 7.7v10.8z" />
    </svg>
  )
}
function HeartIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 21s-7.5-4.9-9.5-9.2C1 8.5 2.8 5 6.3 5c2 0 3.4 1.1 4.2 2.4h3c.8-1.3 2.2-2.4 4.2-2.4 3.5 0 5.3 3.5 3.8 6.8C19.5 16.1 12 21 12 21z" />
    </svg>
  )
}
