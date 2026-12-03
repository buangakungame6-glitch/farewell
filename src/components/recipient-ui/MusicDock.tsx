'use client'

/**
 * FAREWELL — MusicDock: pemutar musik pil bawah sesuai target.
 * Artwork + judul + kontrol + visualisasi gelombang nyata + volume.
 */

import { useEffect, useRef, useState } from 'react'
import { initMusic, play, pause, setVolume, fileProgress, seekFile, getMode, stopMusic, getVisualizerData } from '@/lib/audio/player'
import type { MusicDTO } from '@/lib/types'
import type { WorldConfig } from '@/lib/world-config'

interface Source {
  key: string
  title: string
  isFile: boolean
}

export function MusicDock({ music, config }: { music: MusicDTO; config: WorldConfig }) {
  const [playing, setPlaying] = useState(false)
  const [brokenArt, setBrokenArt] = useState<string | null>(null)
  const [volume, setVol] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(`fw-vol-${config.recipientSlug}`)
      if (stored) return Math.min(1, Math.max(0, parseFloat(stored)))
    }
    return music.defaultVolume ?? 0.7
  })
  const [sourceIdx, setSourceIdx] = useState(0)
  const [progress, setProgress] = useState({ seek: 0, duration: 0 })
  const barsRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)

  const sources: Source[] = []
  if (!music.useGenerative && music.trackUrl) {
    sources.push({ key: 'file', title: music.trackTitle ?? 'Lagu Pilihan', isFile: true })
  }
  sources.push({ key: 'generative', title: `Ambience — ${config.ambientTitle}`, isFile: false })

  useEffect(() => {
    initMusic(music, config.ambient, volume)
    // Audio dimulai setelah pengunjung menekan tombol play; browser sering
    // menolak autoplay yang terjadi setelah rangkaian transisi asynchronous.
    return () => {
      stopMusic()
    }
  }, [])

  /* visualisasi gelombang: analyser generatif / pseudo file */
  useEffect(() => {
    const tick = () => {
      const bars = barsRef.current?.children
      if (bars && bars.length > 0) {
        const arr = new Uint8Array(32)
        const real = playing && getMode() === 'generative' ? getVisualizerData(arr) : false
        for (let i = 0; i < bars.length; i++) {
          const el = bars[i] as HTMLElement
          let v: number
          if (real) {
            v = arr[Math.floor((i / bars.length) * 32)] / 255
          } else if (playing) {
            v = 0.25 + Math.abs(Math.sin(performance.now() / 300 + i * 1.7)) * 0.6
          } else {
            v = 0.12
          }
          el.style.transform = `scaleY(${Math.max(0.08, v)})`
        }
      }
      if (playing && getMode() === 'file') {
        setProgress(fileProgress())
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [playing])

  const toggle = () => {
    if (playing) {
      pause()
      setPlaying(false)
    } else {
      play()
      setPlaying(true)
    }
  }

  const handleVolume = (v: number) => {
    setVol(v)
    setVolume(v)
    try {
      localStorage.setItem(`fw-vol-${config.recipientSlug}`, String(v))
    } catch {
      /* penyimpanan penuh */
    }
  }

  const switchSource = (dir: 1 | -1) => {
    const next = (sourceIdx + dir + sources.length) % sources.length
    setSourceIdx(next)
    // pilih antara ambience dan file (bila ada)
    const target = sources[next]
    initMusic(
      target.isFile ? { ...music, useGenerative: false, trackUrl: music.trackUrl ?? '' } : { ...music, useGenerative: true },
      config.ambient,
      volume
    )
    play()
    setPlaying(true)
  }

  const src = sources[sourceIdx]
  const elapsed = formatTime(progress.seek)
  const total = formatTime(progress.duration)
  const pct = progress.duration > 0 ? (progress.seek / progress.duration) * 100 : 0

  return (
    <div className="pointer-events-auto w-full max-w-[620px] mx-auto px-3" style={{ marginBottom: 'max(env(safe-area-inset-bottom), 0px)' }}>
      <div
        className="rounded-full border backdrop-blur-md flex items-center gap-3 px-3 py-2.5 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.7)]"
        style={{ background: 'rgba(20,16,25,0.72)', borderColor: config.palette.accent + '38' }}
        role="group"
        aria-label="Pemutar musik"
      >
        {/* artwork */}
        <div
          className="h-12 w-12 shrink-0 rounded-2xl grid place-items-center overflow-hidden border"
          style={{ borderColor: config.palette.accent + '55', background: config.palette.bg }}
          aria-hidden
        >
          {music.artworkUrl && brokenArt !== music.artworkUrl ? (
            <img
              src={music.artworkUrl}
              alt=""
              className="h-full w-full object-cover"
              onError={() => setBrokenArt(music.artworkUrl ?? '')}
            />
          ) : (
            <span className="font-display text-xl" style={{ color: config.palette.accent }}>
              ♪
            </span>
          )}
        </div>
        {/* judul */}
        <div className="min-w-0 flex-1 hidden sm:block">
          <p className="font-body text-[13px] font-semibold text-white/90 truncate leading-tight">
            Lagu untuk {config.recipientName} ♡
          </p>
          <p className="font-body text-[11px] text-white/50 truncate">{src.title}</p>
        </div>

        {/* visualisasi */}
        <div ref={barsRef} className="hidden md:flex items-center gap-[2.5px] h-6 shrink-0" aria-hidden>
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className="w-[3px] rounded-full origin-center"
              style={{ height: '100%', background: config.palette.accent, opacity: 0.55, display: 'block' }}
            />
          ))}
        </div>

        {/* waktu (mode file) */}
        {getMode() === 'file' && (
          <span className="hidden lg:block font-body text-[10px] text-white/40 tabular-nums shrink-0">
            {elapsed} / {total}
          </span>
        )}

        {/* kontrol */}
        <div className="flex items-center gap-1.5 shrink-0">
          {sources.length > 1 && (
            <button
              onClick={() => switchSource(-1)}
              aria-label="Sumber sebelumnya"
              className="grid place-items-center h-9 w-9 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 5h2v14H6zM20 5v14L9 12z" />
              </svg>
            </button>
          )}
          <button
            onClick={toggle}
            aria-label={playing ? 'Jeda musik' : 'Putar musik'}
            className="grid place-items-center h-11 w-11 rounded-full transition-transform hover:scale-105 active:scale-95"
            style={{ background: config.palette.accent, color: config.palette.bg }}
          >
            {playing ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5l12 7-12 7z" />
              </svg>
            )}
          </button>
          {sources.length > 1 && (
            <button
              onClick={() => switchSource(1)}
              aria-label="Sumber berikutnya"
              className="grid place-items-center h-9 w-9 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 5h2v14h-2zM4 5l11 7-11 7z" />
              </svg>
            </button>
          )}
        </div>

        {/* volume */}
        <div className="hidden sm:flex items-center gap-2 shrink-0 pr-1">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M11 5 6 9H3v6h3l5 4z" fill="rgba(255,255,255,0.65)" stroke="none" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          </svg>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(volume * 100)}
            aria-label="Volume"
            onChange={(e) => handleVolume(Number(e.target.value) / 100)}
            className="w-16 h-1 rounded-full appearance-none cursor-pointer"
            style={{ background: `linear-gradient(90deg, ${config.palette.accent} ${volume * 100}%, rgba(255,255,255,0.18) ${volume * 100}%)` }}
          />
        </div>
      </div>

      {/* progress (mode file) */}
      {getMode() === 'file' && progress.duration > 0 && (
        <div className="mx-auto mt-1.5 w-[85%]">
          <div
            className="h-1 rounded-full cursor-pointer"
            style={{ background: 'rgba(255,255,255,0.14)' }}
            role="slider"
            aria-label="Posisi lagu"
            aria-valuenow={Math.round(pct)}
            tabIndex={0}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              const ratio = (e.clientX - rect.left) / rect.width
              seekFile(ratio * progress.duration)
            }}
          >
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: config.palette.accent }} />
          </div>
        </div>
      )}
    </div>
  )
}

function formatTime(sec: number): string {
  if (!sec || !isFinite(sec)) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}
