/**
 * FAREWELL — tipe payload API (cermin docs/API_CONTRACT.md).
 * Dipakai bersama oleh AppShell, dunia penerima, dan konsol admin.
 */

export interface SessionFlags {
  music: boolean
  gallery: boolean
  credentials: boolean
}

export interface SessionUser {
  role: 'admin' | 'recipient'
  slug: string
  name: string
  flags?: SessionFlags
}

export interface MessageSender {
  slug: string
  name: string
  avatarUrl: string | null
}

export interface MessageDTO {
  id: string
  title: string
  content: string
  photoUrl: string | null
  publishedAt: string | null
  sender: MessageSender
}

export interface GalleryItemDTO {
  id: string
  url: string
  caption: string | null
}

export interface MusicDTO {
  trackTitle: string | null
  trackUrl: string | null
  artworkUrl: string | null
  defaultVolume: number
  useGenerative: boolean
}

export interface RecipientInfo {
  slug: string
  name: string
  worldKey: string
  sortOrder: number
}

export interface WorldPayload {
  recipient: RecipientInfo
  music: MusicDTO
  messages: MessageDTO[]
  gallery: GalleryItemDTO[]
  preview?: boolean
}

export interface AdminOverviewDTO {
  admin: {
    slug: string
    name: string
    avatarUrl: string | null
    flags: SessionFlags
  }
  recipients: {
    slug: string
    name: string
    worldKey: string
    sortOrder: number
    myMessage: {
      id: string
      title: string
      status: 'draft' | 'published'
      updatedAt: string
    } | null
    music: { useGenerative: boolean; trackTitle: string | null }
    galleryCount: number
  }[]
}

export interface AdminMessageDTO {
  id: string
  recipientSlug: string
  adminSlug: string
  adminName: string
  title: string
  content: string
  photoUrl: string | null
  status: 'draft' | 'published'
  publishedAt: string | null
  updatedAt: string
}

export type Chapter = 'welcome' | 'messages' | 'gallery' | 'music' | 'closing'

export interface ApiError {
  error: string
  message?: string
}
