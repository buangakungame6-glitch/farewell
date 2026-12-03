'use client'

/**
 * FAREWELL — pengalaman dunia penerima (layout sesuai target):
 * sapaan kiri-atas, nav vertikal kiri, dunia 3D tengah (objek pesan interaktif),
 * kartu pesan kanan, pemutar musik pil bawah, pembaca surat, galeri, penutup.
 */

import { useEffect, useMemo, useState, Component, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import gsap from 'gsap'
import WorldStage from '@/components/worlds/shared/WorldStage'
import { ChapterNav } from './ChapterNav'
import { MessageReader } from './MessageReader'
import { GalleryView } from './GalleryView'
import { ClosingView } from './ClosingView'
import { useApp } from '@/lib/store'
import { WORLDS, worldCssVars } from '@/lib/world-config'
import type { MessageDTO, MusicDTO, Chapter } from '@/lib/types'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { WorldConfig } from '@/lib/world-config'

const MusicDockLazy = dynamic(() => import('./MusicDock').then((m) => ({ default: m.MusicDock })), { ssr: false })

/** Boundary kecil: jika chunk pemutar musik gagal dimuat (jaringan tersendat),
 *  biarkan pengalaman utama tetap hidup tanpa pemutar — bukan crash total. */
class MusicDockBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.warn('[FAREWELL] MusicDock gagal dimuat — dilewati dengan anggun:', err)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export interface RecipientExperienceProps {
  onLogout: () => void
}

export default function RecipientExperience({ onLogout }: RecipientExperienceProps) {
  const payload = useApp((s) => s.payload)
  const chapter = useApp((s) => s.chapter)
  const setChapter = useApp((s) => s.setChapter)
  const openMessage = useApp((s) => s.openMessage)
  const closeMessage = useApp((s) => s.closeMessage)
  const activeMessageId = useApp((s) => s.activeMessageId)
  const markRead = useApp((s) => s.markRead)
  const readIds = useApp((s) => s.readIds)
  const previewingBy = useApp((s) => s.previewingBy)
  const exitPreview = useApp((s) => s.exitPreview)
  const [introDone, setIntroDone] = useState(false)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const config = useMemo(() => (payload ? WORLDS[payload.recipient.worldKey as keyof typeof WORLDS] : null), [payload])

  useEffect(() => {
    if (activeMessageId) {
      const t = window.setTimeout(() => markRead(activeMessageId), 1600)
      return () => window.clearTimeout(t)
    }
  }, [activeMessageId, markRead])

  if (!payload || !config) return null

  const messages = payload.messages
  const activeIdx = messages.findIndex((m) => m.id === activeMessageId)
  const activeMessage = activeIdx >= 0 ? messages[activeIdx] : null

  const beginJourney = () => {
    setIntroDone(true)
    // setelah intro: langsung ke bab pesan — surat adalah pusat pengalaman
    setChapter('messages')
    // tunggu React me-render UI dunia sebelum animasinya (hindari GSAP target not found)
    requestAnimationFrame(() => {
      gsap.fromTo('.world-ui', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' })
    })
  }

  return (
    <div className="fixed inset-0 overflow-hidden fw-grain fw-vignette" style={{ ...worldCssVars(config), background: config.palette.bg }}>
      {/* Dunia 3D */}
      <WorldStage
        worldKey={config.key}
        sceneProps={{
          config,
          data: { messages: payload.messages, gallery: payload.gallery, music: payload.music },
          chapter,
          readIds,
          onOpenMessage: (id) => openMessage(id),
        }}
      />

      {/* scrim agar teks terbaca — lembut, dunia tetap terlihat */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, rgba(10,8,14,0.55) 0%, rgba(10,8,14,0.22) 30%, rgba(10,8,14,0.08) 55%, rgba(10,8,14,0.5) 100%), linear-gradient(180deg, rgba(10,8,14,0.35) 0%, transparent 26%, transparent 72%, rgba(10,8,14,0.4) 100%)`,
        }}
      />

      {/* ── Intro sinematik ── */}
      {!introDone && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center text-center px-6" style={{ background: 'rgba(8,6,12,0.22)' }}>
          <p className="micro-label" style={{ color: config.palette.accent }}>
            DUNIA {String(config.index).padStart(2, '0')} — {config.title.toUpperCase()}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl mt-3" style={{ color: config.palette.ink, textShadow: '0 0 30px rgba(0,0,0,0.5)' }}>
            Untuk {config.recipientName} ♡
          </h1>
          <div className="gold-rule my-5 w-40" />
          <div className="max-w-md">
            {config.welcomeLines.map((l, i) => (
              <p key={i} className={i === 0 ? 'font-hand text-2xl' : 'font-body text-sm mt-2.5'} style={{ color: config.palette.ink, opacity: i === 0 ? 0.95 : 0.7 }}>
                {i === 0 ? l.replace(`Selamat datang, ${config.recipientName}.`, 'Selamat datang.') : l}
              </p>
            ))}
          </div>
          <button
            onClick={beginJourney}
            className="door-arch mt-9 px-8 py-3.5 font-body text-sm font-semibold transition-all duration-300 hover:brightness-110 active:scale-95"
            style={{ background: config.palette.accent, color: config.palette.bg, boxShadow: `0 14px 40px -12px ${config.palette.accent}88` }}
          >
            Mulai Menjelajah
          </button>
          <p className="font-hand mt-3 text-white/40">tip: coba sentuh objek-objek di dunia ini</p>
        </div>
      )}

      {/* ── UI utama ── */}
      {introDone && (
        <div className="absolute inset-0 z-20 flex flex-col pointer-events-none">
          {/* header */}
          <header className="flex items-start justify-between gap-3 p-4 sm:p-6 world-ui pointer-events-auto">
            <div>
              <p className="font-hand text-3xl sm:text-4xl -rotate-1" style={{ color: '#fff', textShadow: '0 0 22px rgba(255,255,255,0.35)' }}>
                Untuk {config.recipientName} ♡
              </p>
              <p className="micro-label mt-1" style={{ color: config.palette.accent }}>
                {config.tagline}
              </p>
            </div>
            {previewingBy ? (
              <button
                onClick={() => exitPreview(useApp.getState().session!)}
                className="rounded-full px-4 py-2 font-body text-xs font-semibold border transition-all duration-200 hover:scale-105"
                style={{ background: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.25)', color: '#fff' }}
              >
            Kembali ke Konsol
              </button>
            ) : (
              <button
                onClick={onLogout}
                className="rounded-full px-4 py-2 font-body text-xs font-semibold border transition-all duration-200 hover:scale-105"
                style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.8)' }}
              >
                Keluar
              </button>
            )}
          </header>

          {/* body: nav kiri + panggung tengah + konten kanan */}
          <div className="flex-1 flex min-h-0 gap-4 px-4 sm:px-6 pb-2">
            {/* nav vertikal kiri */}
            <div className="hidden sm:flex flex-col justify-center world-ui pointer-events-auto shrink-0">
              <ChapterNav chapter={chapter} config={config} onSelect={setChapter} />
            </div>
            {/* nav mobile: pil horizontal atas */}
            <div className="sm:hidden absolute inset-x-3 top-[15vh] world-ui pointer-events-auto">
              <MobileChapterNav chapter={chapter} config={config} onSelect={setChapter} />
            </div>

            {/* panggung tengah: dunia 3D (kosong — objek interaktif di scene) */}
            <div className="flex-1" />

            {/* konten kanan */}
            <div className="w-full sm:w-[340px] lg:w-[380px] flex flex-col justify-center min-h-0 world-ui pointer-events-auto">
              {chapter === 'messages' && (
                <MessageCards
                  messages={messages}
                  config={config}
                  readIds={readIds}
                  hoverIdx={hoverIdx}
                  onHover={setHoverIdx}
                  onOpen={(id) => openMessage(id)}
                />
              )}
              {chapter === 'gallery' && <GalleryView items={payload.gallery} config={config} />}
              {chapter === 'music' && <MusicPanel config={config} music={payload.music} />}
              {chapter === 'closing' && (
                <ClosingView
                  config={config}
                  readAll={messages.length > 0 && messages.every((m) => readIds.includes(m.id))}
                  onRevisit={() => setChapter('messages')}
                  onExit={onLogout}
                />
              )}
            </div>
          </div>

          {/* pemutar musik pil bawah */}
          <div className="pt-1 pb-3 sm:pb-4 flex justify-center world-ui pointer-events-auto">
            <MusicDockBoundary>
              <MusicDockLazy music={payload.music} config={config} />
            </MusicDockBoundary>
          </div>
        </div>
      )}

      {/* ── Pembaca surat ── */}
      {activeMessage && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center p-4"
          style={{ background: 'rgba(8,6,10,0.55)' }}
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeMessage()
          }}
        >
          <MessageReader
            message={activeMessage}
            skin={config.readingSkin}
            accentColor={config.palette.accent}
            index={activeIdx}
            total={messages.length}
            onClose={closeMessage}
            onPrev={() => openMessage(messages[Math.max(0, activeIdx - 1)].id)}
            onNext={() => openMessage(messages[Math.min(messages.length - 1, activeIdx + 1)].id)}
          />
        </div>
      )}
    </div>
  )
}

/* ── kartu pesan kanan ── */

function MessageCards({
  messages,
  config,
  readIds,
  hoverIdx,
  onHover,
  onOpen,
}: {
  messages: MessageDTO[]
  config: WorldConfig
  readIds: string[]
  hoverIdx: number | null
  onHover: (i: number | null) => void
  onOpen: (id: string) => void
}) {
  if (messages.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed p-8 text-center backdrop-blur-md" style={{ borderColor: config.palette.accent + "55", background: "rgba(8,6,12,0.5)" }}>
        <p className="font-hand text-2xl leading-snug" style={{ color: config.palette.ink }}>
          Belum ada surat yang tiba.
        </p>
        <p className="font-body text-xs mt-2" style={{ color: config.palette.ink, opacity: 0.5 }}>
          Para penulis sedang menyiapkan kata-kata terbaik mereka.
        </p>
      </div>
    )
  }
  return (
    <div>
      <p className="micro-label mb-2.5" style={{ color: config.palette.accent }}>
        PESAN DARI KAMI — {messages.length} SURAT
      </p>
      <div className="flex flex-col gap-2.5 max-h-[56vh] overflow-y-auto fw-scroll pr-1">
        {messages.map((m, i) => {
          const read = readIds.includes(m.id)
          const hovered = hoverIdx === i
          const initials = m.sender.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
          return (
            <button
              key={m.id}
              onClick={() => onOpen(m.id)}
              onMouseEnter={() => onHover(i)}
              onMouseLeave={() => onHover(null)}
              className="rounded-2xl p-3.5 text-left transition-all duration-300 border shadow-sm"
              style={{
                background: hovered ? 'rgba(245,238,220,0.98)' : 'rgba(245,238,220,0.93)',
                borderColor: config.palette.accent + (hovered ? '77' : '30'),
                transform: hovered ? 'translateX(-4px)' : 'none',
                opacity: read ? 0.78 : 1,
              }}
              aria-label={`Buka surat dari ${m.sender.name}: ${m.title}`}
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 shrink-0 border" style={{ borderColor: config.palette.accent + '44' }}>
                  {/* AvatarImage Radix otomatis jatuh ke fallback bila foto gagal dimuat */}
                  <AvatarImage src={m.sender.avatarUrl ?? undefined} alt={m.sender.name} className="h-full w-full object-cover" />
                  <AvatarFallback style={{ background: config.palette.accent + '22', color: config.palette.accent, fontSize: 13 }} className="font-display">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="font-body text-[13.5px] font-bold leading-tight" style={{ color: '#3d2f22' }}>
                    Dari {m.sender.name} ♡
                  </p>
                  <p className="font-body text-[12px] mt-0.5 leading-snug line-clamp-2" style={{ color: '#6b5a4a' }}>
                    {stripPreview(m.content)}
                  </p>
                </div>
                <div className="shrink-0 flex items-center gap-1.5">
                  {!read && (
                    <span className="h-2 w-2 rounded-full" style={{ background: config.palette.accent, boxShadow: `0 0 8px ${config.palette.accent}` }} aria-label="Belum dibaca" />
                  )}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={hovered ? config.palette.accent : '#a08c72'} strokeWidth="2.4" strokeLinecap="round">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function stripPreview(content: string): string {
  const one = content.replace(/\s+/g, ' ').trim()
  return one.length > 88 ? one.slice(0, 88) + '…' : one || '(surat tanpa isi)'
}

/* ── panel musik (chapter) ── */

function MusicPanel({ config, music }: { config: WorldConfig; music: MusicDTO }) {
  return (
    <div
      className="rounded-2xl border p-6 text-center"
      style={{ borderColor: config.palette.accent + '44', background: 'rgba(0,0,0,0.3)' }}
    >
      <p className="micro-label" style={{ color: config.palette.accent }}>
        {config.navLabels.music.toUpperCase()}
      </p>
      <h3 className="font-display text-2xl mt-1.5" style={{ color: config.palette.ink }}>
        Lagu untuk {config.recipientName} ♡
      </h3>
      <p className="font-hand text-xl mt-2" style={{ color: config.palette.ink, opacity: 0.85 }}>
        {music.useGenerative || !music.trackUrl ? config.ambientTitle : music.trackTitle}
      </p>
      <p className="font-body text-xs mt-1.5 leading-relaxed" style={{ color: config.palette.ink, opacity: 0.5 }}>
        {music.useGenerative || !music.trackUrl
          ? 'Musik dunia ini dibuat khusus — ambience generatif yang hidup tiap kali kunjungan.'
          : 'Dipilih khusus untuk mendampingi dunia ini.'}
      </p>
      <div className="gold-rule mx-auto my-4 w-24" />
      <p className="font-body text-[11px] leading-relaxed" style={{ color: config.palette.ink, opacity: 0.45 }}>
        Kontrol pemutar ada di bilah bawah — putar, atur volume, dan biarkan dunia bersuara.
      </p>
    </div>
  )
}

/* ── nav mobile ── */

function MobileChapterNav({ chapter, config, onSelect }: { chapter: string; config: WorldConfig; onSelect: (c: Chapter) => void }) {
  const items: { key: Chapter; label: string }[] = [
    { key: 'messages', label: 'Pesan' },
    { key: 'gallery', label: 'Galeri' },
    { key: 'music', label: 'Musik' },
    { key: 'closing', label: 'Doa' },
  ]
  return (
    <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
      {items.map((it) => {
        const active = chapter === it.key
        return (
          <button
            key={it.key}
            onClick={() => onSelect(it.key)}
            className="rounded-full px-4 py-2 font-body text-xs font-semibold whitespace-nowrap transition-all duration-300 shrink-0"
            style={
              active
                ? { background: `linear-gradient(90deg, ${config.palette.accent}dd, #B8A0E0cc)`, color: '#1E1B2E' }
                : { background: 'rgba(0,0,0,0.35)', color: 'rgba(255,255,255,0.7)' }
            }
          >
            {it.label}
          </button>
        )
      })}
    </div>
  )
}
