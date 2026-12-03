'use client'

/**
 * FAREWELL — ImmersiveMode (pengalaman layar penuh & orientasi).
 *
 * 1. Layar penuh otomatis:
 *    - Diupayakan begitu aplikasi dibuka (sebagian browser mengizinkan bila
 *      pengguna pernah memberi izin di origin yang sama).
 *    - Bila diblokir kebijakan browser (butuh gestur), permintaan diulang
 *      otomatis pada gestur pertama (klik / sentuh / tekan tombol).
 *    - Tombol kecil tersedia di sudut kiri-bawah untuk keluar/masuk manual.
 *
 * 2. Landscape otomatis di ponsel:
 *    - Saat ponsel dalam mode fullscreen, orientasi dikunci ke landscape
 *      lewat Screen Orientation API (Android/Chrome).
 *    - Bila kunci native tidak tersedia (mis. iPhone), tampilan diputar 90°
 *      lewat CSS pada <body> sehingga seluruh elemen tetap masuk dan muat
 *      saat ponsel dipegang mendatar. (Lihat class .fw-rotate di globals.css)
 */

import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { Maximize2, Minimize2 } from 'lucide-react'

/** Ponsel: pointer kasar + sisi terpendek cukup kecil. */
function isPhoneLike(): boolean {
  if (typeof window === 'undefined') return false
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const minSide = Math.min(window.innerWidth, window.innerHeight)
  return coarse && minSide < 620
}

function isPortraitViewport(): boolean {
  return window.innerHeight > window.innerWidth
}

/** True bila Screen Orientation API melaporkan landscape (kunci native aktif). */
function isNativeLandscape(): boolean {
  const type = window.screen?.orientation?.type ?? ''
  return type.startsWith('landscape')
}

type OrientationLock = (orientation: 'landscape' | 'portrait') => Promise<void>

interface ScreenOrientationWithLock extends ScreenOrientation {
  lock?: (orientation: string) => Promise<void>
}

function orientationLockFn(): OrientationLock | null {
  const orientation = window.screen?.orientation as ScreenOrientationWithLock | undefined
  if (!orientation || typeof orientation.lock !== 'function') return null
  return (o) => orientation.lock!(o)
}

type RotatedBodyStyleProp =
  | 'position'
  | 'top'
  | 'left'
  | 'width'
  | 'height'
  | 'margin'
  | 'transformOrigin'
  | 'transform'
  | 'overflowX'
  | 'overflowY'

const ROTATED_BODY_PROPS: readonly RotatedBodyStyleProp[] = [
  'position',
  'top',
  'left',
  'width',
  'height',
  'margin',
  'transformOrigin',
  'transform',
  'overflowX',
  'overflowY',
]

function subscribeFullscreen(callback: () => void): () => void {
  document.addEventListener('fullscreenchange', callback)
  return () => document.removeEventListener('fullscreenchange', callback)
}

const getFullscreenSnapshot = () => document.fullscreenElement !== null
const getCanFullscreenSnapshot = () =>
  typeof document.documentElement.requestFullscreen === 'function'
const getServerSnapshot = () => false

export default function ImmersiveMode() {
  const isFullscreen = useSyncExternalStore(
    subscribeFullscreen,
    getFullscreenSnapshot,
    getServerSnapshot,
  )
  const canFullscreen = useSyncExternalStore(
    subscribeFullscreen,
    getCanFullscreenSnapshot,
    getServerSnapshot,
  )

  const enterFullscreen = useCallback(async () => {
    const el = document.documentElement
    const request = el.requestFullscreen?.bind(el)
    if (!request) return
    try {
      if (!document.fullscreenElement) {
        await request()
      }
      // Kunci landscape saat fullscreen (didukung Android Chrome).
      const lock = orientationLockFn()
      if (lock) {
        try {
          await lock('landscape')
        } catch {
          /* tidak didukung (mis. iOS) — fallback CSS dipakai */
        }
      }
    } catch {
      /* diblokir tanpa gestur — akan dicoba ulang pada gestur pertama */
    }
  }, [])

  const exitFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
    } catch {
      /* abaikan */
    }
  }, [])

  // ── Layar penuh otomatis ───────────────────────────────────────
  useEffect(() => {
    // Upaya pertama saat aplikasi dibuka.
    void enterFullscreen()

    // Ulangi pada gestur pertama (kebijakan browser umumnya mensyaratkan gestur).
    const onFirstGesture = () => {
      void enterFullscreen()
      window.removeEventListener('pointerdown', onFirstGesture, true)
      window.removeEventListener('keydown', onFirstGesture, true)
    }
    window.addEventListener('pointerdown', onFirstGesture, true)
    window.addEventListener('keydown', onFirstGesture, true)

    return () => {
      window.removeEventListener('pointerdown', onFirstGesture, true)
      window.removeEventListener('keydown', onFirstGesture, true)
    }
  }, [enterFullscreen])

  // ── Landscape paksa (fallback CSS untuk ponsel) ────────────────
  useEffect(() => {
    const html = document.documentElement
    const body = document.body

    const apply = () => {
      // Kunci native landscape aktif → tidak perlu rotasi CSS.
      const shouldRotate = isPhoneLike() && isPortraitViewport() && !isNativeLandscape()
      if (shouldRotate) {
        const w = window.innerWidth
        const h = window.innerHeight
        html.classList.add('fw-rotate-root')
        html.style.overflow = 'hidden'
        body.classList.add('fw-rotate')
        body.style.position = 'absolute'
        body.style.top = '0px'
        body.style.left = `${w}px`
        body.style.width = `${h}px`
        body.style.height = `${w}px`
        body.style.margin = '0px'
        body.style.transformOrigin = 'left top'
        body.style.transform = 'rotate(90deg)'
        body.style.overflowX = 'hidden'
        body.style.overflowY = 'auto'
        // Ukuran logis layar yang sudah diputar (untuk remap vh/vw di CSS).
        body.style.setProperty('--fw-vw', `${h}px`)
        body.style.setProperty('--fw-vh', `${w}px`)
      } else {
        html.classList.remove('fw-rotate-root')
        html.style.overflow = ''
        body.classList.remove('fw-rotate')
        for (const prop of ROTATED_BODY_PROPS) {
          body.style[prop] = ''
        }
        body.style.removeProperty('--fw-vw')
        body.style.removeProperty('--fw-vh')
      }
    }

    apply()
    window.addEventListener('resize', apply)
    window.addEventListener('orientationchange', apply)
    document.addEventListener('fullscreenchange', apply)

    return () => {
      window.removeEventListener('resize', apply)
      window.removeEventListener('orientationchange', apply)
      document.removeEventListener('fullscreenchange', apply)
      // Pulihkan tampilan normal saat komponen dilepas.
      html.classList.remove('fw-rotate-root')
      html.style.overflow = ''
      body.classList.remove('fw-rotate')
      for (const prop of ROTATED_BODY_PROPS) {
        body.style[prop] = ''
      }
      body.style.removeProperty('--fw-vw')
      body.style.removeProperty('--fw-vh')
    }
  }, [])

  const toggle = () => {
    if (document.fullscreenElement) {
      void exitFullscreen()
    } else {
      void enterFullscreen()
    }
  }

  if (!canFullscreen) return null

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isFullscreen ? 'Keluar dari layar penuh' : 'Masuk ke layar penuh'}
      title={isFullscreen ? 'Keluar dari layar penuh' : 'Layar penuh'}
      className="fixed bottom-3 left-3 z-[60] grid size-10 place-items-center rounded-full border border-white/15 bg-[#141019]/60 text-white/70 backdrop-blur-md transition-all duration-300 hover:border-white/40 hover:bg-[#141019]/85 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
    >
      {isFullscreen ? (
        <Minimize2 className="size-4" aria-hidden />
      ) : (
        <Maximize2 className="size-4" aria-hidden />
      )}
    </button>
  )
}
