/**
 * Direktori penerima publik untuk navigasi.
 * Isi surat, foto, audio, dan kunci tidak disimpan dalam source frontend.
 * Konten penerima diambil dalam bentuk terenkripsi lalu dibuka setelah password benar.
 */
import type { RecipientInfo, SessionUser } from './types'

export const STATIC_RECIPIENTS: RecipientInfo[] = [
  { slug: 'reni', name: 'Kak Renny', worldKey: 'sakura', sortOrder: 1 },
  { slug: 'wawa', name: 'Kak Wawa', worldKey: 'ocean', sortOrder: 2 },
  { slug: 'dea', name: 'Kak Dea', worldKey: 'ancient', sortOrder: 3 },
  { slug: 'lyd', name: 'Kak Lydia', worldKey: 'forest', sortOrder: 4 },
  { slug: 'evi', name: 'Ibu Evi', worldKey: 'library', sortOrder: 5 },
  { slug: 'santis', name: 'Bidang SANTIS', worldKey: 'lab', sortOrder: 6 },
]

export function getStaticSession(slug: string): SessionUser | null {
  const recipient = STATIC_RECIPIENTS.find((item) => item.slug === slug)
  return recipient ? { role: 'recipient', slug, name: recipient.name } : null
}
