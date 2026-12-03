import type { SessionUser, WorldPayload } from './types'
import { getStaticSession, STATIC_RECIPIENTS } from './static-content'

const BASE_PATH = '/farewell'
const SENDER_NAME = 'Linda | Lalak | Adib | Aris'

interface SecureManifest {
  version: number
  salt: string
  iterations: number
  payload: string
  assets: Array<{ key: string; file: string; mime: string }>
}

interface DecryptedPayload {
  trackTitle: string
  musicAssetKey: string
  title: string
  content: string
  gallery: Array<{ id: string; assetKey: string; caption: string }>
}

export interface UnlockedRecipient {
  user: SessionUser
  payload: WorldPayload
  objectUrls: string[]
}

function decodeBase64(value: string): Uint8Array {
  const binary = window.atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function deriveDecryptionKey(password: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const material = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return window.crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  )
}

async function decryptFile(url: string, key: CryptoKey): Promise<ArrayBuffer> {
  const response = await fetch(url, { cache: 'no-store' })
  if (!response.ok) throw new Error('Konten terenkripsi tidak dapat dimuat.')
  const encrypted = new Uint8Array(await response.arrayBuffer())
  if (encrypted.length < 29) throw new Error('Berkas terenkripsi tidak lengkap.')

  const iv = encrypted.subarray(0, 12)
  const ciphertextAndTag = encrypted.subarray(12)
  return window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertextAndTag)
}

async function buildUnlockedRecipient(
  slug: string,
  recipient: (typeof STATIC_RECIPIENTS)[number],
  manifest: SecureManifest,
  key: CryptoKey,
  decryptedPayload: DecryptedPayload,
): Promise<UnlockedRecipient> {
  const user = getStaticSession(slug)
  if (!user) throw new Error('Penerima tidak ditemukan.')

  const folder = `${BASE_PATH}/secure/${slug}`
  const objectUrls: string[] = []
  try {
    const assets = new Map<string, string>()
    await Promise.all(manifest.assets.map(async (asset) => {
      const buffer = await decryptFile(`${folder}/${asset.file}`, key)
      const blobUrl = URL.createObjectURL(new Blob([buffer], { type: asset.mime }))
      objectUrls.push(blobUrl)
      assets.set(asset.key, blobUrl)
    }))

    const trackUrl = assets.get(decryptedPayload.musicAssetKey)
    if (!trackUrl) throw new Error('Lagu untuk penerima ini tidak ditemukan.')

    const gallery = decryptedPayload.gallery.map((item) => {
      const url = assets.get(item.assetKey)
      if (!url) throw new Error('Foto kenangan tidak dapat dibuka.')
      return { id: item.id, url, caption: item.caption }
    })

    const payload: WorldPayload = {
      recipient: {
        slug: recipient.slug,
        name: recipient.name,
        worldKey: recipient.worldKey,
        sortOrder: recipient.sortOrder,
      },
      music: {
        trackTitle: decryptedPayload.trackTitle,
        trackUrl,
        artworkUrl: null,
        defaultVolume: 0.62,
        useGenerative: false,
      },
      messages: [{
        id: `farewell-${slug}-letter`,
        title: decryptedPayload.title,
        content: decryptedPayload.content,
        photoUrl: null,
        publishedAt: null,
        sender: { slug: 'linda-lalak-adib-aris', name: SENDER_NAME, avatarUrl: null },
      }],
      gallery,
    }

    return { user, payload, objectUrls }
  } catch (error) {
    objectUrls.forEach((url) => URL.revokeObjectURL(url))
    throw error
  }
}

/**
 * Resolves the recipient from the password itself. No recipient list is shown
 * in the UI: each public manifest is tried until AES-GCM authenticates the
 * password against that recipient's encrypted payload.
 */
export async function unlockRecipientByPassword(password: string): Promise<UnlockedRecipient> {
  if (!password.trim()) throw new Error('Masukkan password terlebih dahulu.')

  for (const recipient of STATIC_RECIPIENTS) {
    const slug = recipient.slug
    const folder = `${BASE_PATH}/secure/${slug}`
    let match: { manifest: SecureManifest; key: CryptoKey; payload: DecryptedPayload } | null = null

    try {
      const manifestResponse = await fetch(`${folder}/manifest.json`, { cache: 'no-store' })
      if (!manifestResponse.ok) continue

      const manifest = (await manifestResponse.json()) as SecureManifest
      if (manifest.version !== 1 || !manifest.salt || !manifest.payload || !Array.isArray(manifest.assets)) {
        continue
      }

      const key = await deriveDecryptionKey(password, decodeBase64(manifest.salt), manifest.iterations)
      const payloadBuffer = await decryptFile(`${folder}/${manifest.payload}`, key)
      const payload = JSON.parse(new TextDecoder().decode(payloadBuffer)) as DecryptedPayload
      match = { manifest, key, payload }
    } catch {
      // A wrong password fails AES-GCM authentication; try the next recipient.
      // Network/manifest errors are kept generic as well.
      continue
    }

    if (match) {
      // Once the password is authenticated, report asset errors normally rather
      // than disguising a broken asset as an incorrect password.
      return await buildUnlockedRecipient(slug, recipient, match.manifest, match.key, match.payload)
    }
  }

  throw new Error('Password tidak cocok. Periksa kembali password yang diberikan.')
}

export function revokeUnlockedAssets(urls: string[]): void {
  urls.forEach((url) => URL.revokeObjectURL(url))
}
