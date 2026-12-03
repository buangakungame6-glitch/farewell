'use client'

/**
 * FAREWELL — MusicPlayerCore.
 * Mode generatif (AmbientEngine) untuk ambience dunia, mode file (Howler)
 * untuk track yang diunggah Linda. Crossfade antar mode.
 */

import { Howl } from 'howler'
import { startAmbient, stopAmbient, setAmbientVolume, getAmbientAnalyser } from './ambient'
import type { MusicDTO } from '@/lib/types'
import type { AmbientProfile } from '@/lib/world-config'

type Mode = 'generative' | 'file'

interface CoreHandles {
  mode: Mode
  howl: Howl | null
  volume: number
  playing: boolean
}

let core: CoreHandles = { mode: 'generative', howl: null, volume: 0.7, playing: false }

export function initMusic(music: MusicDTO, profile: AmbientProfile, volume: number): void {
  stopMusic()
  core.volume = volume
  setProfile(profile)
  if (!music.useGenerative && music.trackUrl) {
    core.mode = 'file'
    core.howl = new Howl({
      src: [music.trackUrl],
      html5: true,
      volume: 0,
      onload: () => {
        if (core.playing) play()
      },
    })
  } else {
    core.mode = 'generative'
    startAmbient(profile, volume)
  }
}

export function play(): void {
  core.playing = true
  if (core.mode === 'file' && core.howl) {
    core.howl.play()
    core.howl.fade(0, core.volume, 800)
  } else {
    startAmbient(coreAmbientProfile, core.volume)
  }
}

export function pause(): void {
  core.playing = false
  if (core.mode === 'file' && core.howl) {
    core.howl.pause()
  } else {
    stopAmbient()
  }
}

export function isPlaying(): boolean {
  return core.playing
}

export function getMode(): Mode {
  return core.mode
}

export function setVolume(v: number): void {
  core.volume = Math.min(1, Math.max(0, v))
  if (core.mode === 'file' && core.howl) {
    core.howl.volume(core.volume)
  } else {
    setAmbientVolume(core.volume)
  }
}

export function fileProgress(): { seek: number; duration: number } {
  if (core.mode === 'file' && core.howl) {
    const dur = core.howl.duration() || 0
    const seek = (core.howl.seek() as number) || 0
    return { seek, duration: dur }
  }
  return { seek: 0, duration: 0 }
}

export function seekFile(to: number): void {
  if (core.mode === 'file' && core.howl) {
    core.howl.seek(to)
  }
}

export function getVisualizerData(target: Uint8Array): boolean {
  if (core.mode === 'generative') {
    const an = getAmbientAnalyser()
    if (!an) return false
    an.getByteFrequencyData(target as Uint8Array<ArrayBuffer>)
    return true
  }
  return false
}

export function stopMusic(): void {
  stopAmbient()
  if (core.howl) {
    core.howl.unload()
    core.howl = null
  }
  core.playing = false
}

/* profil disimpan agar play() generatif bisa memulai ulang dengan benar */
let coreAmbientProfile: AmbientProfile = 'music-box'
export function setProfile(p: AmbientProfile) {
  coreAmbientProfile = p
}
