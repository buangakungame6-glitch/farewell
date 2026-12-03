'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { groundHeight } from './terrain'
import { advanceWorldTime, mulberry32, useRadialTexture } from './util'

/**
 * FAREWELL — World 03 "The Prehistoric Valley" (Kak Dea).
 * Gunung berapi latar: tiga kerucut bertumpuk, kawah menyala (lava emissive
 * + halo sprite + point light oranye), dan kepulan asap sprite yang
 * didaur ulang (naik dari kawah — mebesar — memudar — lahir ulang).
 * Ditempatkan jauh (z ≈ -26) agar tetap muram sebagai siluet latar.
 */

const VOLCANO_X = -2.5
const VOLCANO_Z = -26
const VOLCANO_Y = groundHeight(VOLCANO_X, VOLCANO_Z)
/** ketinggian bibir kawah (lokal grup) */
const CRATER_Y = 11.4

/* ================= geometri & material statis (level modul) ================= */

const G_TIER1 = new THREE.CylinderGeometry(6.4, 10, 6.5, 10)
const G_TIER2 = new THREE.CylinderGeometry(3.4, 6.8, 5, 10)
const G_TUBE = new THREE.CylinderGeometry(1.5, 3.6, 4.6, 10)
const G_RIM = new THREE.TorusGeometry(1.55, 0.17, 8, 14)
const G_LAVA = new THREE.SphereGeometry(1.35, 14, 10)

const M_ROCK_A = new THREE.MeshStandardMaterial({ color: '#2E2015', roughness: 1 })
const M_ROCK_B = new THREE.MeshStandardMaterial({ color: '#281B10', roughness: 1 })
const M_ROCK_C = new THREE.MeshStandardMaterial({ color: '#241812', roughness: 1 })
const M_RIM = new THREE.MeshStandardMaterial({ color: '#31221A', roughness: 0.95 })

/* ================= asap daur ulang ================= */

interface PuffDef {
  seed: number
  speed: number
  drift: number
  side: number
}

/** Pool puff level-modul — parameter tiap kepulan asap (maks 8). */
const PUFFS: PuffDef[] = (() => {
  const rng = mulberry32(77)
  return Array.from({ length: 8 }, () => ({
    seed: rng(),
    speed: 0.05 + rng() * 0.045,
    drift: 0.7 + rng() * 0.9,
    side: rng() > 0.5 ? 1 : -1,
  }))
})()

interface SmokeProps {
  count: number
  reducedMotion: boolean
  smokeTex: THREE.Texture
}

function Smoke({ count, reducedMotion, smokeTex }: SmokeProps) {
  const sprites = useRef<Array<THREE.Sprite | null>>([])
  const mats = useRef<Array<THREE.SpriteMaterial | null>>([])
  const t = useRef(0)

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    for (let i = 0; i < count; i++) {
      const s = sprites.current[i]
      const m = mats.current[i]
      const p = PUFFS[i % PUFFS.length]
      if (!s || !m) continue
      /* f = fraksi daur ulang 0..1: lahir di kawah, naik & melebar, lalu memudar */
      const f = (p.seed + time * p.speed) % 1
      const rise = f * f * (3 - 2 * f)
      s.position.set(
        Math.sin(f * Math.PI * 2 + p.seed * 7) * p.drift * f + p.side * f * 1.3,
        CRATER_Y + rise * 12.5,
        Math.cos(f * 4.5 + p.seed * 9) * p.drift * f * 0.55
      )
      const sc = 1.7 + f * 6.4
      s.scale.set(sc, sc, 1)
      m.opacity = 0.44 * Math.min(f / 0.1, 1) * Math.pow(1 - f, 1.25)
    }
  })

  return (
    <group>
      {Array.from({ length: count }, (_, i) => (
        <sprite key={i} ref={(el: THREE.Sprite | null) => { sprites.current[i] = el }} position={[0, CRATER_Y, 0]}>
          <spriteMaterial ref={(el: THREE.SpriteMaterial | null) => { mats.current[i] = el }} map={smokeTex} color="#9A7B62" transparent opacity={0.4} depthWrite={false} />
        </sprite>
      ))}
    </group>
  )
}

/* ================= komponen Volcano ================= */

interface VolcanoProps {
  isMobile: boolean
  reducedMotion: boolean
}

export function Volcano({ isMobile, reducedMotion }: VolcanoProps) {
  const lavaMat = useRef<THREE.MeshStandardMaterial>(null)
  const glowMat = useRef<THREE.SpriteMaterial>(null)
  const craterLight = useRef<THREE.PointLight>(null)
  const t = useRef(0)

  const smokeTex = useRadialTexture('rgba(120,90,70,0.55)', 'rgba(120,90,70,0)')
  const glowTex = useRadialTexture('rgba(255,140,70,0.95)', 'rgba(255,140,70,0)')
  const smokeCount = isMobile ? 5 : 8

  /* denyut kawah: lava, halo, dan cahaya bernapas lambat */
  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    const pulse = Math.sin(time * 0.7) * 0.45 + Math.sin(time * 2.1) * 0.16
    if (lavaMat.current) lavaMat.current.emissiveIntensity = 1.25 + pulse
    if (glowMat.current) glowMat.current.opacity = 0.32 + pulse * 0.12
    if (craterLight.current) craterLight.current.intensity = 2.1 + pulse * 1.2
  })

  return (
    <group position={[VOLCANO_X, VOLCANO_Y, VOLCANO_Z]}>
      {/* kerucut bertumpuk — badan gunung */}
      <mesh geometry={G_TIER1} material={M_ROCK_A} position={[0, 1.6, 0]} />
      <mesh geometry={G_TIER2} material={M_ROCK_B} position={[0, 6.3, 0]} />
      {/* leher kawah terpotong */}
      <mesh geometry={G_TUBE} material={M_ROCK_C} position={[0, 9.4, 0]} />
      <mesh geometry={G_RIM} material={M_RIM} position={[0, 11.65, 0]} rotation={[-Math.PI / 2, 0, 0]} />

      {/* lava kawah menyala */}
      <mesh geometry={G_LAVA} position={[0, 11.05, 0]} scale={[1, 0.32, 1]}>
        <meshStandardMaterial ref={lavaMat} color="#4A1608" emissive="#FF6B2A" emissiveIntensity={1.4} roughness={0.6} />
      </mesh>

      {/* cahaya karah + halo sprite oranye */}
      <pointLight ref={craterLight} position={[0, 11.9, 0]} color="#FF7A33" intensity={2.4} distance={16} decay={2} />
      <sprite position={[0, 11.4, 0]} scale={[9.5, 6, 1]}>
        <spriteMaterial ref={glowMat} map={glowTex} color="#FF7A33" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </sprite>

      {/* kepulan asap daur ulang */}
      <Smoke count={smokeCount} reducedMotion={reducedMotion} smokeTex={smokeTex} />
    </group>
  )
}
