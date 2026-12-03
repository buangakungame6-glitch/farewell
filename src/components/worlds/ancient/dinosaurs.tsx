'use client'

import { useRef } from 'react'
import type { ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { advanceWorldTime } from './util'

/**
 * FAREWELL — World 03 "The Prehistoric Valley" (Kak Dea).
 * Penghuni lembah (karakter latar non-interaktif, detail rendah tapi siluet jelas):
 * - Sauropod: leher panjang dari rantai bola yang menyusut di atas kurva,
 *   berjalan pelan bolak-balik sepanjang x di jarak menengah.
 * - Stegosaur: badan bulat rendah, lempeng punggung dua baris selang-seling,
 *   duri ekor, ayun idle lembut di dekat gunung berapi.
 * - Pterosaurs: 2-3 siluet pterodaktel melayang di jalur lingkar tinggi,
 *   sayap mengepak sinus dan tubuh banking ke dalam belokan.
 */

/* ================= geometri & material bersama (level modul) ================= */

const G_BALL = new THREE.SphereGeometry(1, 12, 10)
const G_SAURO_BODY = new THREE.CapsuleGeometry(1.05, 2.4, 6, 14)
const G_PILLAR = new THREE.CylinderGeometry(0.26, 0.32, 2.2, 10)
const G_SNOUT = new THREE.CapsuleGeometry(0.15, 0.42, 4, 8)
const G_STEG_LEG = new THREE.CylinderGeometry(0.16, 0.19, 0.95, 8)
const G_PLATE = new THREE.ConeGeometry(1, 1, 5)
const G_CONE = new THREE.ConeGeometry(1, 1, 6)
const G_PTERO_BODY = new THREE.CapsuleGeometry(0.09, 0.55, 4, 8)
const G_WING = new THREE.BoxGeometry(1, 1, 1)

/* warna hangat lumut/ambar agar terbaca sebagai siluet senja */
const M_SAURO_BODY = new THREE.MeshStandardMaterial({ color: '#7D6A4A', roughness: 0.9 })
const M_SAURO_LIMB = new THREE.MeshStandardMaterial({ color: '#6A583C', roughness: 0.9 })
const M_EYE = new THREE.MeshStandardMaterial({ color: '#1A1208', roughness: 0.6 })
const M_STEGO = new THREE.MeshStandardMaterial({ color: '#6B5A3E', roughness: 0.9 })
const M_PLATE = new THREE.MeshStandardMaterial({ color: '#8F6B3C', roughness: 0.9 })
const M_SPIKE = new THREE.MeshStandardMaterial({ color: '#C9B08A', roughness: 0.85 })
const M_PTERO = new THREE.MeshStandardMaterial({ color: '#33241A', roughness: 0.9 })

/* ================= Sauropod (leher panjang) ================= */

const NECK_SEGS = 8
const TAIL_SEGS = 9
const NECK_BASE: [number, number, number] = [1.95, 0.72, 0]
const TAIL_BASE: [number, number, number] = [-2.05, 0.55, 0]
const HIPS: Array<[number, number, number]> = [
  [1.32, 2.2, 0.62],
  [-1.32, 2.2, 0.62],
  [1.32, 2.2, -0.62],
  [-1.32, 2.2, -0.62],
]
const LEG_PHASE = [0, Math.PI, Math.PI, 0]

export function Sauropod({ reducedMotion }: { reducedMotion: boolean }) {
  const root = useRef<THREE.Group>(null)
  const bodyG = useRef<THREE.Group>(null)
  const headG = useRef<THREE.Group>(null)
  const neckSegs = useRef<Array<THREE.Group | null>>([])
  const tailSegs = useRef<Array<THREE.Group | null>>([])
  const legs = useRef<Array<THREE.Group | null>>([])
  const t = useRef(0)

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    const dt = Math.min(delta, 0.05)
    const r = root.current
    if (!r) return

    /* jalan pelan bolak-balik sepanjang x; arah hadap dibalut lembut via damp */
    r.position.x = -1.2 + Math.sin(time * 0.05) * 6.4
    const heading = Math.cos(time * 0.05) >= 0 ? 0 : Math.PI
    r.rotation.y = THREE.MathUtils.damp(r.rotation.y, heading, 1.6, dt)

    /* badan naik-turun tipis mengikuti langkah */
    const b = bodyG.current
    if (b) {
      b.position.y = 2.55 + Math.sin(time * 1.5) * 0.05
      b.rotation.z = Math.sin(time * 1.5) * 0.02
      b.rotation.x = Math.sin(time * 0.75) * 0.015
    }

    /* leher: gelombang sinus merambat di sepanjang rantai segmen */
    for (let i = 0; i < NECK_SEGS; i++) {
      const seg = neckSegs.current[i]
      if (!seg) continue
      seg.rotation.z = 0.14 + Math.sin(time * 0.6 + i * 0.38) * 0.05
      seg.rotation.y = Math.sin(time * 0.45 + i * 0.3) * 0.045
    }

    /* kepala mengangguk tenang, mengimbangi lengkung leher */
    const h = headG.current
    if (h) h.rotation.z = -0.85 + Math.sin(time * 0.9) * 0.07

    /* ekor: lengkung S + ayunan lateral */
    for (let i = 0; i < TAIL_SEGS; i++) {
      const seg = tailSegs.current[i]
      if (!seg) continue
      seg.rotation.z = (i < 4 ? -0.1 : 0.16) + Math.sin(time * 0.8 + i * 0.5) * 0.05
      seg.rotation.y = Math.sin(time * 0.6 + i * 0.42) * 0.08
    }

    /* kaki pilar bergantian langkah (pasangan diagonal) */
    for (let i = 0; i < legs.current.length; i++) {
      const leg = legs.current[i]
      if (!leg) continue
      leg.rotation.x = Math.sin(time * 1.5 + LEG_PHASE[i]) * 0.12
    }
  })

  /* rantai leher bersarang: tiap grup memuat bola & segmen berikutnya */
  const neckChain = (i: number): ReactNode => {
    const r = 0.58 - i * 0.045
    return (
      <group
        key={`n${i}`}
        ref={(el: THREE.Group | null) => { neckSegs.current[i] = el }}
        position={i === 0 ? [0, 0, 0] : [0.55, 0.08, 0]}
      >
        <mesh geometry={G_BALL} material={M_SAURO_BODY} scale={[r, r * 0.9, r]} position={[0.24, 0, 0]} />
        {i < NECK_SEGS - 1 ? (
          neckChain(i + 1)
        ) : (
          <group ref={headG} position={[0.52, 0.02, 0]}>
            <mesh geometry={G_BALL} material={M_SAURO_BODY} scale={[0.36, 0.3, 0.3]} />
            <mesh geometry={G_SNOUT} material={M_SAURO_BODY} position={[0.34, -0.04, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.8, 0.8, 0.8]} />
            <mesh geometry={G_BALL} material={M_EYE} position={[0.16, 0.08, 0.26]} scale={0.05} />
            <mesh geometry={G_BALL} material={M_EYE} position={[0.16, 0.08, -0.26]} scale={0.05} />
          </group>
        )}
      </group>
    )
  }

  /* rantai ekor: bola menyusut sampai ujung tajam */
  const tailChain = (i: number): ReactNode => {
    const r = 0.5 - i * 0.049
    return (
      <group
        key={`t${i}`}
        ref={(el: THREE.Group | null) => { tailSegs.current[i] = el }}
        position={i === 0 ? [0, 0, 0] : [-0.52, 0.03, 0]}
      >
        <mesh geometry={G_BALL} material={M_SAURO_BODY} scale={[r, r * 0.85, r]} position={[-0.24, 0, 0]} />
        {i < TAIL_SEGS - 1 ? tailChain(i + 1) : null}
      </group>
    )
  }

  return (
    <group ref={root} position={[0, 0, -13.5]} scale={0.82}>
      <group ref={bodyG} position={[0, 2.55, 0]}>
        {/* badan kapsul memanjang sumbu x */}
        <mesh geometry={G_SAURO_BODY} material={M_SAURO_BODY} rotation={[0, 0, Math.PI / 2]} />
        <group position={NECK_BASE}>{neckChain(0)}</group>
        <group position={TAIL_BASE}>{tailChain(0)}</group>
      </group>
      {/* empat kaki pilar */}
      {HIPS.map((hip, i) => (
        <group key={i} ref={(el: THREE.Group | null) => { legs.current[i] = el }} position={hip}>
          <mesh geometry={G_PILLAR} material={M_SAURO_LIMB} position={[0, -1.1, 0]} />
        </group>
      ))}
    </group>
  )
}

/* ================= Stegosaur (lempeng punggung) ================= */

export function Stegosaur({ reducedMotion }: { reducedMotion: boolean }) {
  const root = useRef<THREE.Group>(null)
  const bodyG = useRef<THREE.Group>(null)
  const headG = useRef<THREE.Group>(null)
  const tailG = useRef<THREE.Group>(null)
  const t = useRef(0)

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    const r = root.current
    if (!r) return
    /* ayun idle pelan: tubuh, kepala, ekor */
    r.rotation.y = 0.5 + Math.sin(time * 0.25) * 0.05
    const b = bodyG.current
    if (b) b.position.y = 1.15 + Math.sin(time * 1.2) * 0.022
    const h = headG.current
    if (h) {
      h.rotation.z = -0.14 + Math.sin(time * 1.1) * 0.05
      h.position.y = -0.28 + Math.sin(time * 1.1 + 0.6) * 0.03
    }
    const tail = tailG.current
    if (tail) tail.rotation.y = Math.sin(time * 0.7) * 0.12
  })

  /* lempeng punggung: dua baris selang-seling, memuncak di tengah punggung */
  const plates = Array.from({ length: 9 }, (_, k) => {
    const x = -0.85 + k * 0.2125
    const z = (k % 2 === 0 ? 1 : -1) * 0.34
    const s = 0.5 + 0.55 * Math.sin((k / 8) * Math.PI)
    const y = Math.sqrt(Math.max(0.05, 1 - (x / 1.55) ** 2)) + 0.34 * s
    return { x, y, z, s }
  })

  return (
    <group ref={root} position={[-5.8, 0, -10.2]}>
      <group ref={bodyG} position={[0, 1.15, 0]}>
        {/* badan bulat gemuk */}
        <mesh geometry={G_BALL} material={M_STEGO} scale={[1.5, 1.0, 1.05]} />

        {/* kepala rendah di depan */}
        <group ref={headG} position={[1.42, -0.28, 0]}>
          <mesh geometry={G_BALL} material={M_STEGO} scale={[0.4, 0.34, 0.36]} />
          <mesh geometry={G_SNOUT} material={M_STEGO} position={[0.3, -0.02, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.55, 0.55, 0.55]} />
          <mesh geometry={G_BALL} material={M_EYE} position={[0.18, 0.09, 0.3]} scale={0.04} />
          <mesh geometry={G_BALL} material={M_EYE} position={[0.18, 0.09, -0.3]} scale={0.04} />
        </group>

        {/* lempeng punggung */}
        {plates.map((p, k) => (
          <mesh
            key={k}
            geometry={G_PLATE}
            material={M_PLATE}
            position={[p.x, p.y, p.z]}
            rotation={[p.z > 0 ? -0.12 : 0.12, 0.25 * (k % 3 - 1), 0]}
            scale={[0.3 * p.s, 0.66 * p.s, 0.07 * p.s]}
          />
        ))}

        {/* ekor dengan empat duri */}
        <group ref={tailG} position={[-1.5, 0.35, 0]}>
          <mesh geometry={G_BALL} material={M_STEGO} position={[-0.4, -0.1, 0]} scale={[0.42, 0.3, 0.32]} />
          <mesh geometry={G_BALL} material={M_STEGO} position={[-0.85, -0.2, 0]} scale={[0.3, 0.2, 0.22]} />
          {[0, 1, 2, 3].map((k) => {
            const sx = k % 2 === 0 ? 1 : -1
            const sz = k < 2 ? 1 : -1
            return (
              <mesh
                key={k}
                geometry={G_CONE}
                material={M_SPIKE}
                position={[-1.15, -0.16 + (k < 2 ? 0.1 : -0.02), sz * 0.14]}
                rotation={[sz * 0.5, 0, -sx * 0.45]}
                scale={[0.05, 0.52, 0.05]}
              />
            )
          })}
        </group>
      </group>

      {/* kaki pendek */}
      {([
        [0.8, 0.62],
        [-0.8, 0.62],
        [0.8, -0.62],
        [-0.8, -0.62],
      ] as const).map(([lx, lz], i) => (
        <mesh key={i} geometry={G_STEG_LEG} material={M_STEGO} position={[lx, 0.48, lz]} />
      ))}
    </group>
  )
}

/* ================= Pterosaurs (pterosaur melayang melingkar) ================= */

interface PteroDef {
  r: number
  h: number
  speed: number
  phase: number
  s: number
  flap: number
}

const PTERO_DEFS: PteroDef[] = [
  { r: 15.5, h: 9.5, speed: 0.11, phase: 0.0, s: 1.15, flap: 3.4 },
  { r: 12.5, h: 11.2, speed: -0.085, phase: 2.2, s: 0.9, flap: 3.1 },
  { r: 18.5, h: 8.4, speed: 0.06, phase: 4.4, s: 1.35, flap: 2.8 },
]

function Ptero({ def, index, reducedMotion }: { def: PteroDef; index: number; reducedMotion: boolean }) {
  const g = useRef<THREE.Group>(null)
  const bank = useRef<THREE.Group>(null)
  const wingL = useRef<THREE.Group>(null)
  const wingR = useRef<THREE.Group>(null)
  const t = useRef(index * 2.3)

  useFrame((_, delta) => {
    const time = advanceWorldTime(t, delta, reducedMotion)
    const grp = g.current
    if (!grp) return
    /* jalur lingkar mengelilingi lembah + apung ketinggian halus */
    const a = def.phase + time * def.speed
    grp.position.set(
      Math.cos(a) * def.r,
      def.h + Math.sin(time * 0.35 + def.phase) * 0.7,
      Math.sin(a) * def.r
    )
    /* hadap arah gerak (model menghadap +z lokal) */
    const sgn = def.speed >= 0 ? 1 : -1
    grp.rotation.y = Math.atan2(-Math.sin(a) * sgn, Math.cos(a) * sgn)
    /* banking ke dalam belokan + pitch apung */
    const bk = bank.current
    if (bk) {
      bk.rotation.z = 0.24 * sgn
      bk.rotation.x = Math.sin(time * 0.3 + def.phase) * 0.06
    }
    /* kepakan sayap sinus */
    const flap = Math.sin(time * def.flap + def.phase) * 0.5 + 0.12
    if (wingL.current) wingL.current.rotation.z = -flap
    if (wingR.current) wingR.current.rotation.z = flap
  })

  return (
    <group ref={g} scale={def.s}>
      <group ref={bank}>
        {/* tubuh ramping menghadap +z (arah terbang) */}
        <mesh geometry={G_PTERO_BODY} material={M_PTERO} rotation={[Math.PI / 2, 0, 0]} />
        <mesh geometry={G_BALL} material={M_PTERO} position={[0, 0.04, 0.38]} scale={0.075} />
        {/* paruh + jambul belakang */}
        <mesh geometry={G_CONE} material={M_PTERO} position={[0, -0.005, 0.5]} rotation={[Math.PI / 2, 0, 0]} scale={[0.035, 0.22, 0.035]} />
        <mesh geometry={G_CONE} material={M_PTERO} position={[0, 0.1, 0.24]} rotation={[-2.4, 0, 0]} scale={[0.03, 0.16, 0.03]} />
        {/* sayap kiri & kanan: bentuk memanjang gepeng, mengepak rotasi z */}
        <group ref={wingL} position={[-0.08, 0.02, 0]} rotation={[0, 0.22, 0]}>
          <mesh geometry={G_WING} material={M_PTERO} position={[-0.85, 0, -0.06]} scale={[1.6, 0.05, 0.52]} />
        </group>
        <group ref={wingR} position={[0.08, 0.02, 0]} rotation={[0, -0.22, 0]}>
          <mesh geometry={G_WING} material={M_PTERO} position={[0.85, 0, -0.06]} scale={[1.6, 0.05, 0.52]} />
        </group>
      </group>
    </group>
  )
}

export function Pterosaurs({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  const list = isMobile ? PTERO_DEFS.slice(0, 2) : PTERO_DEFS
  return (
    <>
      {list.map((d, i) => (
        <Ptero key={i} def={d} index={i} reducedMotion={reducedMotion} />
      ))}
    </>
  )
}
