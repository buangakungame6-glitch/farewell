'use client'

/**
 * FAREWELL — AmbientEngine: musik generatif per dunia (WebAudio).
 * Drone pad + motif pentatonik/ritmis + tekstur — bebas hak cipta.
 * Menyediakan analyser untuk visualizer pemutar musik.
 */

import type { AmbientProfile } from '@/lib/world-config'

interface EngineHandles {
  ctx: AudioContext
  master: GainNode
  analyser: AnalyserNode
  stop: () => void
}

let active: EngineHandles | null = null

const SCALES: Record<AmbientProfile, number[]> = {
  'music-box': [523.25, 587.33, 659.25, 783.99, 880.0],
  'ocean-pad': [261.63, 311.13, 349.23, 392.0, 466.16],
  'ancient-hum': [174.61, 196.0, 233.08, 261.63, 293.66],
  'forest-wind': [293.66, 349.23, 392.0, 440.0, 523.25],
  'library-warm': [220.0, 261.63, 293.66, 329.63, 392.0],
  'lab-pulse': [196.0, 233.08, 261.63, 293.66, 349.23],
}

function makeNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const len = ctx.sampleRate * 2
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  return buf
}

export function startAmbient(profile: AmbientProfile, volume = 0.7): EngineHandles | null {
  stopAmbient()
  try {
    const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AudioCtx()
    const master = ctx.createGain()
    master.gain.value = 0
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 64
    analyser.smoothingTimeConstant = 0.8
    master.connect(analyser)
    analyser.connect(ctx.destination)

    const scale = SCALES[profile] ?? SCALES['music-box']

    /* ── pad drone: dua osilator detune ── */
    const padGain = ctx.createGain()
    padGain.gain.value = 0.16
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 900
    padGain.connect(filter)
    filter.connect(master)
    const oscs: OscillatorNode[] = []
    const root = scale[0] / 2
    for (const detune of [0, 4, -5]) {
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = root
      o.detune.value = detune
      const g = ctx.createGain()
      g.gain.value = 0.33
      o.connect(g)
      g.connect(padGain)
      o.start()
      oscs.push(o)
    }
    /* LFO lembut pada filter */
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.08
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 340
    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)
    lfo.start()

    /* ── tekstur noise (angin/gelombang) ── */
    const noise = ctx.createBufferSource()
    noise.buffer = makeNoiseBuffer(ctx)
    noise.loop = true
    const noiseFilter = ctx.createBiquadFilter()
    noiseFilter.type = 'bandpass'
    noiseFilter.frequency.value = profile === 'ocean-pad' ? 420 : 700
    noiseFilter.Q.value = 0.6
    const noiseGain = ctx.createGain()
    noiseGain.gain.value = profile === 'forest-wind' || profile === 'ocean-pad' ? 0.05 : 0.02
    noise.connect(noiseFilter)
    noiseFilter.connect(noiseGain)
    noiseGain.connect(master)
    noise.start()

    /* ── motif: interval membunyikan nada dari skala ── */
    const timers: number[] = []
    const tempoMs =
      profile === 'lab-pulse' ? 900 : profile === 'music-box' ? 1400 : profile === 'ancient-hum' ? 2100 : 1800
    const playNote = () => {
      const freq = scale[Math.floor(Math.random() * scale.length)]
      const o = ctx.createOscillator()
      o.type = profile === 'lab-pulse' ? 'triangle' : 'sine'
      o.frequency.value = freq
      const g = ctx.createGain()
      const now = ctx.currentTime
      const peak = profile === 'lab-pulse' ? 0.1 : 0.08
      g.gain.setValueAtTime(0, now)
      g.gain.linearRampToValueAtTime(peak, now + 0.04)
      g.gain.exponentialRampToValueAtTime(0.0001, now + (profile === 'ancient-hum' ? 2.6 : 1.4))
      o.connect(g)
      g.connect(master)
      o.start(now)
      o.stop(now + 3)
      /* gema bel (hanya music-box/library) */
      if (profile === 'music-box' || profile === 'library-warm') {
        const o2 = ctx.createOscillator()
        o2.type = 'sine'
        o2.frequency.value = freq * 2
        const g2 = ctx.createGain()
        g2.gain.setValueAtTime(0, now + 0.12)
        g2.gain.linearRampToValueAtTime(0.03, now + 0.16)
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.9)
        o2.connect(g2)
        g2.connect(master)
        o2.start(now + 0.12)
        o2.stop(now + 1.1)
      }
    }
    timers.push(window.setInterval(playNote, tempoMs))
    if (profile === 'lab-pulse') {
      timers.push(
        window.setInterval(() => {
          const o = ctx.createOscillator()
          o.type = 'square'
          o.frequency.value = 880
          const g = ctx.createGain()
          const now = ctx.currentTime
          g.gain.setValueAtTime(0.03, now)
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08)
          o.connect(g)
          g.connect(master)
          o.start(now)
          o.stop(now + 0.1)
        }, tempoMs * 4)
      )
    }

    /* fade in */
    master.gain.linearRampToValueAtTime(Math.max(0.0001, volume * 0.5), ctx.currentTime + 1.6)

    const handles: EngineHandles = {
      ctx,
      master,
      analyser,
      stop: () => {
        timers.forEach((t) => window.clearInterval(t))
        try {
          master.gain.cancelScheduledValues(ctx.currentTime)
          master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
          master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6)
          window.setTimeout(() => {
            oscs.forEach((o) => o.stop())
            lfo.stop()
            noise.stop()
            void ctx.close()
          }, 700)
        } catch {
          /* sudah tertutup */
        }
      },
    }
    active = handles
    return handles
  } catch {
    return null
  }
}

export function getAmbientAnalyser(): AnalyserNode | null {
  return active?.analyser ?? null
}

export function setAmbientVolume(volume: number) {
  if (active) {
    active.master.gain.linearRampToValueAtTime(Math.max(0.0001, volume * 0.5), active.ctx.currentTime + 0.15)
  }
}

export function stopAmbient() {
  active?.stop()
  active = null
}
