'use client'

/**
 * FAREWELL — phase machine & state pengalaman (Zustand).
 * Lihat docs/SYSTEM_ARCHITECTURE.md.
 */

import { create } from 'zustand'
import type { SessionUser, WorldPayload, Chapter } from './types'
import type { WorldKey } from './world-config'

export type AppPhase = 'boot' | 'gate' | 'lobby' | 'login' | 'authenticating' | 'recipient' | 'admin'
export type BehaviorPhase = 'idle' | 'typing' | 'peeking' | 'verifying' | 'success' | 'error'

interface AppState {
  phase: AppPhase
  session: SessionUser | null
  payload: WorldPayload | null
  worldKey: WorldKey | null
  /** admin yang sedang mode pratinjau (slug-nya) atau null */
  previewingBy: string | null
  chapter: Chapter
  activeMessageId: string | null
  readIds: string[]
  musicPlaying: boolean
  veil: { active: boolean; label: string }

  setPhase: (p: AppPhase) => void
  setSession: (s: SessionUser | null) => void
  setPayload: (p: WorldPayload | null) => void
  enterRecipient: (payload: WorldPayload, opts?: { preview?: boolean; session?: SessionUser }) => void
  enterAdmin: (session: SessionUser) => void
  exitToLogin: () => void
  exitPreview: (session: SessionUser) => void
  setChapter: (c: Chapter) => void
  openMessage: (id: string) => void
  closeMessage: () => void
  markRead: (id: string) => void
  setMusicPlaying: (v: boolean) => void
  setBehavior: (b: BehaviorPhase) => void
  setVeil: (v: { active: boolean; label: string }) => void
}

const READ_KEY = (slug: string) => `fw-read-${slug}`

function loadReadIds(slug: string): string[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(READ_KEY(slug)) ?? '[]') as string[]
  } catch {
    return []
  }
}

export const useApp = create<AppState>((set, get) => ({
  phase: 'boot',
  session: null,
  payload: null,
  worldKey: null,
  previewingBy: null,
  chapter: 'welcome',
  activeMessageId: null,
  readIds: [],
  musicPlaying: false,
  veil: { active: false, label: '' },

  setPhase: (p) => set({ phase: p }),
  setSession: (s) => set({ session: s }),
  setPayload: (p) => {
    const readIds = p ? loadReadIds(p.recipient.slug) : []
    set({ payload: p, worldKey: (p?.recipient.worldKey as WorldKey) ?? null, readIds, chapter: 'welcome' })
  },
  enterRecipient: (payload, opts) => {
    const slug = payload.recipient.slug
    const readIds = loadReadIds(slug)
    set({
      phase: 'recipient',
      payload,
      worldKey: payload.recipient.worldKey as WorldKey,
      session: opts?.session ?? get().session,
      previewingBy: opts?.preview ? opts.session?.slug ?? 'admin' : null,
      chapter: 'welcome',
      readIds,
      activeMessageId: null,
    })
  },
  enterAdmin: (session) => set({ phase: 'admin', session, payload: null, worldKey: null, previewingBy: null }),
  exitToLogin: () =>
    set({ phase: 'login', session: null, payload: null, worldKey: null, previewingBy: null, chapter: 'welcome', activeMessageId: null, musicPlaying: false }),
  exitPreview: (session) => set({ phase: 'admin', session, payload: null, worldKey: null, previewingBy: null, musicPlaying: false }),
  setChapter: (c) => set({ chapter: c, activeMessageId: null }),
  openMessage: (id) => set({ activeMessageId: id }),
  closeMessage: () => set({ activeMessageId: null }),
  markRead: (id) => {
    const { payload, readIds } = get()
    if (!payload || readIds.includes(id)) return
    const next = [...readIds, id]
    set({ readIds: next })
    try {
      localStorage.setItem(READ_KEY(payload.recipient.slug), JSON.stringify(next))
    } catch {
      /* penyimpanan penuh — abaikan dengan anggun */
    }
  },
  setMusicPlaying: (v) => set({ musicPlaying: v }),
  setBehavior: (b) => behaviorRef.phase = b,
  setVeil: (v) => set({ veil: v }),
}))

/**
 * Kanal perilaku karakter Ruang Rahasia — non-reactive (dibaca via useFrame,
 * tanpa memicu re-render per detik).
 * phase 'typing' = kata sandi disembunyikan → penghuni PURA-PURA TIDAK PERCAYA.
 * phase 'peeking' = kata sandi diperlihatkan → semua penghuni MENJULURKAN DIRI, penasaran.
 */
export const behavior = {
  phase: 'idle' as BehaviorPhase,
  /** posisi pointer ternormalisasi [-1..1] */
  pointer: { x: 0, y: 0 },
  /** momen perhatian sementara (untuk perangkat sentuh) */
  attention: { x: 0, y: 0, t: 0 },
  /** target konvergensi pandangan saat peeking: posisi input sandi (ternormalisasi) */
  peekAt: { x: 0, y: -0.5, active: false },
}

export const behaviorRef = behavior

export function setBehaviorPhase(p: BehaviorPhase) {
  behavior.phase = p
  useApp.getState().setBehavior(p)
}

export function setPointer(x: number, y: number) {
  behavior.pointer.x = x
  behavior.pointer.y = y
}

export function pokeAttention(x: number, y: number) {
  behavior.attention = { x, y, t: performance.now() }
}

/** Set target pandangan bersama saat sandi diperlihatkan (elemen input diukur dari DOM). */
export function setPeekTarget(el: HTMLElement | null) {
  if (!el) {
    behavior.peekAt.active = false
    return
  }
  const r = el.getBoundingClientRect()
  behavior.peekAt.x = (r.left + r.width / 2) / window.innerWidth * 2 - 1
  behavior.peekAt.y = -(((r.top + r.height / 2) / window.innerHeight) * 2 - 1)
  behavior.peekAt.active = true
}
