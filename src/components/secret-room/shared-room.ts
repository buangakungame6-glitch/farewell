/**
 * FAREWELL — kanal bersama Ruang Rahasia (non-reactive, dibaca via useFrame).
 */

import { behavior as behaviorRef } from '@/lib/store'

export const roomTime = { scale: 1 }

/**
 * Bola mata menghadap pointer: hasilkan yaw/pitch ternormalisasi.
 * Saat phase 'peeking', target dipaksa berkonvergensi ke posisi input sandi
 * (peekAt) sehingga semua penghuni menyeka ke form secara serentak & terarah.
 */
export function pointerLook(maxYaw: number, maxPitch: number): { yaw: number; pitch: number } {
  if (behaviorRef.phase === 'peeking' && behaviorRef.peekAt.active) {
    return {
      yaw: behaviorRef.peekAt.x * maxYaw,
      pitch: behaviorRef.peekAt.y * maxPitch,
    }
  }
  return {
    yaw: behaviorRef.pointer.x * maxYaw,
    pitch: behaviorRef.pointer.y * maxPitch,
  }
}

/** Target pupil (x,y ternormalisasi) — konvergen ke input saat peeking. */
export function gazeTarget(): { x: number; y: number } {
  if (behaviorRef.phase === 'peeking' && behaviorRef.peekAt.active) {
    return { x: behaviorRef.peekAt.x, y: behaviorRef.peekAt.y }
  }
  return { x: behaviorRef.pointer.x, y: behaviorRef.pointer.y }
}

export { behaviorRef }
