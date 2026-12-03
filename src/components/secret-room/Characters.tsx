'use client'

/**
 * FAREWELL — para penghuni Ruang Rahasia (v2: bentuk lebih tajam, ekspresi lebih jelas).
 * Kucing Arimbi (duduk manja, headset ungu), Burung Hantu Gala (goggles aviator + ukulele),
 * Dinosaurus Toto (hoodie + topi baseball terbalik), dan keluarga blob Mimi-Lulu-Pip.
 *
 * Sistem ekspresi (dibaca non-reactive via useFrame):
 *  idle      — santai, kepala menandai kursor pelan, kedip natural.
 *  typing    — sandi TERSEMBUNYI: semua pura-pura tidak tertarik — noleh ke arah lain,
 *              mata setengah terpejam, telinga asimetris, sesekali mencuri pandang.
 *  peeking   — sandi DIPERLIHATKAN: semua menoleh serentak, badan condong, mata membelalak,
 *              pupil melebar, telinga mencuat (snap cepat + overshoot).
 *  verifying — condong penasaran, kepala miring.
 *  success   — pesta kecil. error — iba (menutup mata / geleng).
 */

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { behaviorRef, roomTime, pointerLook, gazeTarget } from './shared-room'

type AnyObj = THREE.Object3D | null
type Rig = Record<string, AnyObj>

function apply<T extends THREE.Object3D>(o: AnyObj, fn: (obj: T) => void) {
  if (o) fn(o as T)
}

/** Glance deterministik: sesekali mencuri pandang saat pura-pura. */
function glancing(t: number, seed: number, period = 3.6, dur = 0.42): boolean {
  const local = (t + seed * 7.13) % period
  return local < dur
}

/** Kedip natural: ±0.13 detik setiap ±3.4 detik (offset per seed). */
function blinking(t: number, seed: number): boolean {
  const cyc = (t + seed * 2.9) % 3.4
  return cyc < 0.13
}

/* ============================================================
   BOLA MATA KARTUN — sklera + pupil tombol (bisa melebar) +
   kilau putih + kelopak cangkang dome yang diputar di sumbu X.
   Konvensi kelopak: -0.14 belalak / 0.06 terbuka / 0.6 malas / 1.45 tutup.
   ============================================================ */

function Eye({
  pupReg,
  lidReg,
  pos,
  rad,
  sclera = '#FFF6EC',
  pupil = '#2A1E12',
  lidColor,
  pupilR = 0.52,
}: {
  pupReg: (m: THREE.Mesh | null) => void
  lidReg: (m: THREE.Mesh | null) => void
  pos: [number, number, number]
  rad: number
  sclera?: string
  pupil?: string
  lidColor: string
  pupilR?: number
}) {
  return (
    <group position={pos}>
      {/* sklera — kaca lembut */}
      <mesh>
        <sphereGeometry args={[rad, 24, 16]} />
        <meshStandardMaterial color={sclera} roughness={0.22} />
      </mesh>
      {/* pupil tombol — menonjol di depan, bisa melebar (dilate) */}
      <mesh ref={pupReg} position={[0, 0, rad * 0.58]}>
        <sphereGeometry args={[rad * pupilR, 16, 12]} />
        <meshStandardMaterial color={pupil} roughness={0.3} emissive={pupil} emissiveIntensity={0.14} />
      </mesh>
      {/* kilau spesular — titik putih yang selalu terang */}
      <mesh position={[rad * 0.3, rad * 0.32, rad * 0.74]}>
        <sphereGeometry args={[rad * 0.17, 8, 6]} />
        <meshBasicMaterial color="#FFFEF6" />
      </mesh>
      {/* kelopak: setengah cangkang bola, diputar di X untuk mengedip */}
      <mesh ref={lidReg}>
        <sphereGeometry args={[rad * 1.08, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={lidColor} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/** helper gerakan pupil mengikuti pointer (plus dilatasi). */
function movePupils(
  rig: { current: Rig },
  keys: [string, string],
  px: number,
  py: number,
  dil: number,
  dt: number,
  d: (a: number, b: number, l: number, dt: number) => number,
) {
  for (const k of keys) {
    apply<THREE.Mesh>(rig.current[k], (p) => {
      p.position.x = d(p.position.x, px, 9, dt)
      p.position.y = d(p.position.y, py, 9, dt)
      const s = d(p.scale.x, dil, 8, dt)
      p.scale.setScalar(s)
    })
  }
}

/** helper kelopak: target + kedip natural di atasnya. */
function moveLids(
  rig: { current: Rig },
  keys: [string, string],
  target: number,
  t: number,
  seed: number,
  dt: number,
  d: (a: number, b: number, l: number, dt: number) => number,
) {
  const blinkNow = blinking(t, seed)
  for (const k of keys) {
    apply<THREE.Mesh>(rig.current[k], (l) => {
      l.rotation.x = d(l.rotation.x, blinkNow ? 1.45 : target, blinkNow ? 22 : 9, dt)
    })
  }
}

/* ============================================================
   KUCING — ARIMBI (duduk manja, krem loreng, headset ungu)
   ============================================================ */

export function Cat({ position }: { position: [number, number, number] }) {
  const r = useRef<Rig>({})
  const lastPhase = useRef('idle')
  const kick = useRef(0)

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const t = state.clock.elapsedTime * roomTime.scale
    const phase = behaviorRef.phase
    const d = THREE.MathUtils.damp
    const look = pointerLook(0.5, 0.3)

    /* impulse overshoot saat masuk mode peeking */
    if (phase !== lastPhase.current) {
      if (phase === 'peeking') kick.current = 1
      lastPhase.current = phase
    }
    kick.current = Math.max(0, kick.current - dt * 2.4)

    const peek = phase === 'peeking'
    const glance = glancing(t, 1)

    /* ── postur badan ── */
    let bodyLeanX = 0.04
    let bodyLeanZ = 0
    let bob = Math.sin(t * 1.9) * 0.008
    if (phase === 'typing' && !glance) {
      bodyLeanX = -0.05 // bersandar santai ke belakang
      bodyLeanZ = 0.05
    }
    if (peek) {
      bodyLeanX = 0.16 // condong ke depan, ke arah formulir
      bodyLeanZ = 0
      bob = Math.abs(Math.sin(t * 7)) * 0.02 // getar antusias kecil
    }
    if (phase === 'verifying') bodyLeanX = 0.1
    if (phase === 'error') {
      bodyLeanX = -0.06
      bob = 0
    }
    if (phase === 'success') bob = Math.abs(Math.sin(t * 6.4)) * 0.05

    apply<THREE.Group>(r.current.body, (b) => {
      const breathe = 1 + Math.sin(t * (peek ? 3.4 : 1.9)) * (peek ? 0.02 : 0.012)
      b.rotation.x = d(b.rotation.x, bodyLeanX, 4.5, dt)
      b.rotation.z = d(b.rotation.z, bodyLeanZ, 3, dt)
      b.position.y = d(b.position.y, 0.4 + bob, 6, dt)
      b.scale.y = d(b.scale.y, breathe, 5, dt)
    })

    /* ── kepala ── */
    let headYaw: number
    let headPitch: number
    let lid: number
    let dil = 1
    if (phase === 'typing' && !glance) {
      // tidak tertarik: noleh ke KIRI ruangan (menjauh dari formulir), melamun ke kiri-atas
      headYaw = -0.95 + Math.sin(t * 0.4) * 0.08
      headPitch = -0.2 + Math.sin(t * 0.53) * 0.05
      lid = 0.58
      dil = 0.78
    } else if (glance && (phase === 'typing' || phase === 'idle')) {
      // mencuri pandang sekejap
      headYaw = 0.5
      headPitch = 0.1
      lid = 0.3
      dil = 1.2
    } else if (peek) {
      // tertarik total: menatap formulir (yaw ke tengah + pitch ke bawah)
      headYaw = 0.5 + look.yaw * 0.3
      headPitch = 0.3 + look.pitch * 0.3
      lid = -0.14
      dil = 1.38
    } else if (phase === 'verifying') {
      headYaw = 0.45
      headPitch = 0.16
      lid = 0.3
      dil = 1.15
    } else if (phase === 'success') {
      headYaw = 0.45
      headPitch = -0.18
      lid = 1.25 // terpejam bahagia
      dil = 0.7
    } else if (phase === 'error') {
      headYaw = 0.45 + Math.sin(t * 4) * 0.05
      headPitch = 0.3
      lid = 0.72
      dil = 0.9
    } else {
      // idle: menandai kursor dengan lembut
      headYaw = look.yaw * 0.8
      headPitch = look.pitch * 0.6 + 0.04
      lid = 0.06
    }

    const yawDamp = peek ? 11 : phase === 'success' ? 9 : 3.2
    apply<THREE.Group>(r.current.head, (h) => {
      h.rotation.y = d(h.rotation.y, headYaw, yawDamp, dt)
      h.rotation.x = d(h.rotation.x, headPitch, yawDamp, dt)
      h.rotation.z = d(h.rotation.z, phase === 'verifying' ? 0.16 : peek ? 0 : 0, 4, dt) // kepala miring penasaran
    })
    moveLids(r, ['lidL', 'lidR'], lid, t, 1, dt, d)
    const gaze = gazeTarget()
    movePupils(r, ['pupL', 'pupR'], gaze.x * 0.032 * dil, gaze.y * 0.026 * dil, dil, dt, d)

    /* ── telinga: asimetris saat bosan, mencuat + overshoot saat tertarik ── */
    let earLz = 0.2
    let earRz = -0.2
    if (phase === 'typing' && !glance) {
      earLz = 0.62 + Math.sin(t * 0.7) * 0.04 // telinga kiri rebah malas
      earRz = -0.16
    }
    if (peek) {
      earLz = 0.04 - kick.current * 0.45
      earRz = -0.04 + kick.current * 0.45
    }
    if (phase === 'error') {
      earLz = 0.85
      earRz = -0.85 // keduanya tertekan
    }
    if (phase === 'success') {
      earLz = 0.1
      earRz = -0.1
    }
    const twitch = Math.sin(t * 9.1) > 0.985 ? 0.25 : 0
    apply<THREE.Group>(r.current.earL, (e) => (e.rotation.z = d(e.rotation.z, earLz + twitch, peek ? 13 : 6, dt)))
    apply<THREE.Group>(r.current.earR, (e) => (e.rotation.z = d(e.rotation.z, earRz - twitch, peek ? 13 : 6, dt)))

    /* ── ekor: lambat bosan, terangkat senang saat tertarik ── */
    apply<THREE.Group>(r.current.tail, (tl) => {
      const speed = peek ? 5.5 : phase === 'typing' ? 1.1 : 2.2
      tl.rotation.y = Math.sin(t * speed) * (peek ? 0.4 : 0.5)
      tl.rotation.x = d(tl.rotation.x, peek ? -0.28 : phase === 'error' ? 0.3 : 0.08, 3.5, dt)
    })

    /* ── headset menyala ── */
    const glow = peek ? 2.2 + Math.sin(t * 6) * 0.5 : 1.35 + Math.sin(t * 2.3) * 0.55
    for (const key of ['phoneL', 'phoneR'] as const) {
      apply<THREE.Mesh>(r.current[key], (p) => {
        ;(p.material as THREE.MeshStandardMaterial).emissiveIntensity = glow
      })
    }

    /* ── kaki depan: menganga senang saat sukses ── */
    apply<THREE.Group>(r.current.pawL, (p) => {
      const wave = phase === 'success' ? Math.sin(t * 13) * 0.9 - 1.9 : 0
      p.rotation.x = d(p.rotation.x, wave, 6, dt)
    })
  })

  return (
    <group position={position} rotation={[0, -0.28, 0]}>
      {/* bantal tempat duduk */}
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.62, 0.66, 0.16, 24]} />
        <meshStandardMaterial color="#8a6a7c" roughness={0.95} />
      </mesh>

      <group ref={(o) => { r.current.body = o }} position={[0, 0.4, 0]}>
        {/* badan duduk gemuk (pir) */}
        <mesh scale={[1, 1.18, 0.95]}>
          <sphereGeometry args={[0.34, 32, 20]} />
          <meshStandardMaterial color="#F2E4C8" roughness={0.9} />
        </mesh>
        {/* dada krem */}
        <mesh position={[0, -0.06, 0.24]} scale={[1.05, 1.2, 0.55]}>
          <sphereGeometry args={[0.21, 24, 16]} />
          <meshStandardMaterial color="#EFD9B8" roughness={0.95} />
        </mesh>
        {/* loreng karamel jelas — tiga sabuk rata di punggung terlihat kontras */}
        <mesh position={[0.14, 0.14, -0.2]} scale={[1.5, 0.2, 0.5]} rotation={[0, -0.4, -0.25]}>
          <sphereGeometry args={[0.14, 16, 12]} />
          <meshStandardMaterial color="#C89A6B" roughness={0.9} />
        </mesh>
        <mesh position={[-0.15, 0.15, -0.19]} scale={[1.4, 0.18, 0.45]} rotation={[0, 0.4, 0.25]}>
          <sphereGeometry args={[0.13, 16, 12]} />
          <meshStandardMaterial color="#C89A6B" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.28, -0.19]} scale={[1.55, 0.16, 0.42]}>
          <sphereGeometry args={[0.12, 16, 12]} />
          <meshStandardMaterial color="#C89A6B" roughness={0.9} />
        </mesh>
        {/* paha bulat kiri-kanan */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.27, -0.12, -0.04]} scale={[1, 1.15, 1]}>
            <sphereGeometry args={[0.16, 20, 14]} />
            <meshStandardMaterial color="#F2E4C8" roughness={0.9} />
          </mesh>
        ))}
        {/* kaki depan lurus manja di depan */}
        <group ref={(o) => { r.current.pawL = o }} position={[-0.11, -0.06, 0.3]}>
          <mesh position={[0, -0.14, 0]}>
            <capsuleGeometry args={[0.05, 0.22, 6, 12]} />
            <meshStandardMaterial color="#F2E4C8" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.28, 0.03]} scale={[1, 0.7, 1.2]}>
            <sphereGeometry args={[0.07, 16, 12]} />
            <meshStandardMaterial color="#EFD9B8" roughness={0.9} />
          </mesh>
        </group>
        <group position={[0.11, -0.06, 0.3]}>
          <mesh position={[0, -0.14, 0]}>
            <capsuleGeometry args={[0.05, 0.22, 6, 12]} />
            <meshStandardMaterial color="#F2E4C8" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.28, 0.03]} scale={[1, 0.7, 1.2]}>
            <sphereGeometry args={[0.07, 16, 12]} />
            <meshStandardMaterial color="#EFD9B8" roughness={0.9} />
          </mesh>
        </group>

        {/* kepala besar (proporsi chibi) */}
        <group ref={(o) => { r.current.head = o }} position={[0, 0.6, 0.16]}>
          <mesh scale={[1.08, 0.95, 1]}>
            <sphereGeometry args={[0.28, 32, 20]} />
            <meshStandardMaterial color="#F2E4C8" roughness={0.9} />
          </mesh>
          {/* rahang fluffy */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.21, -0.06, 0.04]} scale={[0.85, 0.7, 0.9]}>
              <sphereGeometry args={[0.1, 16, 12]} />
              <meshStandardMaterial color="#EFD9B8" roughness={0.95} />
            </mesh>
          ))}
          {/* moncong */}
          <mesh position={[0, -0.07, 0.2]} scale={[1.15, 0.8, 0.9]}>
            <sphereGeometry args={[0.13, 20, 14]} />
            <meshStandardMaterial color="#EFD9B8" roughness={0.95} />
          </mesh>
          {/* hidung */}
          <mesh position={[0, -0.045, 0.3]} scale={[1.2, 0.9, 0.7]}>
            <sphereGeometry args={[0.028, 12, 8]} />
            <meshStandardMaterial color="#C97A8E" roughness={0.5} />
          </mesh>
          {/* telinga — tercelup 40% ke dalam kepala */}
          <group ref={(o) => { r.current.earL = o }} position={[-0.19, 0.2, -0.01]}>
            <mesh scale={[1, 1, 0.5]}>
              <coneGeometry args={[0.11, 0.26, 16]} />
              <meshStandardMaterial color="#F2E4C8" roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.01, 0.05]} scale={[0.6, 0.62, 0.32]}>
              <coneGeometry args={[0.1, 0.2, 14]} />
              <meshStandardMaterial color="#E8A0B4" roughness={0.9} />
            </mesh>
          </group>
          <group ref={(o) => { r.current.earR = o }} position={[0.19, 0.2, -0.01]}>
            <mesh scale={[1, 1, 0.5]}>
              <coneGeometry args={[0.11, 0.26, 16]} />
              <meshStandardMaterial color="#F2E4C8" roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.01, 0.05]} scale={[0.6, 0.62, 0.32]}>
              <coneGeometry args={[0.1, 0.2, 14]} />
              <meshStandardMaterial color="#E8A0B4" roughness={0.9} />
            </mesh>
          </group>
          {/* pola dahi kucing tabby — tiga garis vertikal terlihat dari depan */}
          {[-0.055, 0, 0.055].map((x) => (
            <mesh key={x} position={[x, 0.235, 0.13]} scale={[0.3, 1.35, 0.25]}>
              <sphereGeometry args={[0.045, 10, 8]} />
              <meshStandardMaterial color="#C89A6B" roughness={0.9} />
            </mesh>
          ))}
          {/* mata */}
          <Eye pupReg={(m) => { r.current.pupL = m }} lidReg={(m) => { r.current.lidL = m }} pos={[-0.105, 0.03, 0.2]} rad={0.078} lidColor="#EFD9B8" />
          <Eye pupReg={(m) => { r.current.pupR = m }} lidReg={(m) => { r.current.lidR = m }} pos={[0.105, 0.03, 0.2]} rad={0.078} lidColor="#EFD9B8" />
          {/* kumis */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.13, -0.075, 0.19]} rotation={[Math.PI / 2, 0, s * 0.35]}>
              <cylinderGeometry args={[0.004, 0.004, 0.14, 4]} />
              <meshStandardMaterial color="#fff6ec" />
            </mesh>
          ))}
        </group>
      </group>

      {/* headset ungu menyala — pita 3/4 lingkaran menghubung lurs cups di kedua telinga,
          melengkung pas di atas kepala (plane XY menghadap kamera) */}
      <group position={[0, 1.0, 0.16]}>
        <mesh rotation={[0, 0, -0.56]}>
          <torusGeometry args={[0.32, 0.034, 10, 30, Math.PI + 1.12]} />
          <meshStandardMaterial color="#7a5bb0" emissive="#7a5bb0" emissiveIntensity={0.5} roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh ref={(o) => { r.current.phoneL = o }} position={[-0.27, 0.17, 0.06]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.095, 0.095, 0.08, 18]} />
          <meshStandardMaterial color="#9B6BE0" emissive="#9B6BE0" emissiveIntensity={1.4} roughness={0.4} />
        </mesh>
        <mesh ref={(o) => { r.current.phoneR = o }} position={[0.27, 0.17, 0.06]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.095, 0.095, 0.08, 18]} />
          <meshStandardMaterial color="#9B6BE0" emissive="#9B6BE0" emissiveIntensity={1.4} roughness={0.4} />
        </mesh>
        {/* bantalan cangkir menghadap telinga */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.32, 0.17, 0.06]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.065, 0.065, 0.03, 14]} />
            <meshStandardMaterial color="#7a5bb0" roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* ekor melingkar di sisi depan — jelas terlihat dari kamera */}
      <group ref={(o) => { r.current.tail = o }} position={[0.36, 0.13, 0.2]}>
        {[0.072, 0.06, 0.05, 0.04].map((rad, i) => (
          <mesh key={i} position={[i * 0.09, 0.05 + i * 0.05, -i * 0.055 + 0.05]}>
            <sphereGeometry args={[rad, 14, 10]} />
            <meshStandardMaterial color={i > 2 ? '#C89A6B' : '#F2E4C8'} roughness={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* ============================================================
   BURUNG HANTU — GALA (cokelat, goggles aviator, ukulele)
   ============================================================ */

export function Owl({ position }: { position: [number, number, number] }) {
  const r = useRef<Rig>({})
  const lastPhase = useRef('idle')
  const kick = useRef(0)

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const t = state.clock.elapsedTime * roomTime.scale
    const phase = behaviorRef.phase
    const d = THREE.MathUtils.damp
    const look = pointerLook(1.5, 0.5)

    if (phase !== lastPhase.current) {
      if (phase === 'peeking') kick.current = 1
      lastPhase.current = phase
    }
    kick.current = Math.max(0, kick.current - dt * 2.4)

    const peek = phase === 'peeking'
    const glance = glancing(t, 2)

    /* ── badan: condong + hentakan ── */
    let leanX = 0.02
    let hop = Math.sin(t * 1.1) * 0.012
    let strum = 0.28 + Math.max(0, Math.sin(t * 3.1)) * 0.5
    let wingSpread = 0.5
    if (phase === 'typing' && !glance) {
      leanX = -0.08
      hop = Math.sin(t * 0.9) * 0.006
    }
    if (peek) {
      leanX = 0.24
      hop = Math.abs(Math.sin(t * 6.2)) * 0.05
      strum = 0.02 // berhenti bermain — sibuk mengintip
      wingSpread = 0.16 // sayap membuka sedikit, bergetar
    }
    if (phase === 'verifying') {
      leanX = 0.12
      strum = 0.1
    }
    if (phase === 'success') {
      hop = Math.abs(Math.sin(t * 7)) * 0.09
      wingSpread = -0.15
      strum = 0.75
    }
    if (phase === 'error') {
      leanX = 0.1
      hop = 0
    }

    apply<THREE.Group>(r.current.body, (b) => {
      b.rotation.x = d(b.rotation.x, leanX, 5, dt)
      b.rotation.z = Math.sin(t * 0.9) * 0.03
      b.position.y = 1.34 + hop
    })

    /* ── kepala: leher burung hantu lentur ── */
    let headYaw: number
    let headPitch: number
    let lid: number
    let dil = 1
    let tilt = 0
    if (phase === 'typing' && !glance) {
      // larut bermain: kepala mendongak ke langit-langit, mengayun ikut musik
      headYaw = Math.sin(t * 0.45) * 0.32
      headPitch = -0.52 + Math.sin(t * 0.8) * 0.06
      lid = 0.42
      dil = 0.8
    } else if (glance && (phase === 'typing' || phase === 'idle')) {
      headYaw = -0.2 + look.yaw * 0.2
      headPitch = 0.04
      lid = 0.26
      dil = 1.25
    } else if (peek) {
      // mengejar formulir di bawah-tengah: badan di kiri ruangan, noleh kanan + mendongak ke bawah
      headYaw = 0.4 + look.yaw * 0.35
      headPitch = 0.3 + look.pitch * 0.35
      lid = -0.18
      dil = 1.4
    } else if (phase === 'verifying') {
      headYaw = -0.18
      headPitch = 0.1
      lid = 0.28
      dil = 1.18
      tilt = 0.3 // khas burung hantu: kepala miring bertanya-tanya
    } else if (phase === 'success') {
      headYaw = -0.2
      headPitch = -0.12
      lid = 1.2
      dil = 0.7
    } else if (phase === 'error') {
      headYaw = Math.sin(t * 9) * 0.12
      headPitch = 0.3
      lid = 0.85
      dil = 0.9
    } else {
      headYaw = look.yaw * 0.55 + Math.sin(t * 0.6) * 0.1
      headPitch = look.pitch * 0.5 + 0.05
      lid = 0.06
    }

    const yawDamp = peek ? 10 : phase === 'success' ? 8 : 2.8
    apply<THREE.Group>(r.current.head, (h) => {
      h.rotation.y = d(h.rotation.y, headYaw, yawDamp, dt)
      h.rotation.x = d(h.rotation.x, headPitch, yawDamp, dt)
      h.rotation.z = d(h.rotation.z, tilt, 4, dt)
    })
    moveLids(r, ['lidL', 'lidR'], lid, t, 2, dt, d)
    movePupils(r, ['pupL', 'pupR'], gazeTarget().x * 0.03 * dil, gazeTarget().y * 0.026 * dil, dil, dt, d)

    /* ── jambul telinga: rebah saat santai, mencuat saat tertarik ── */
    let tuft = 0.55
    if (phase === 'typing' && !glance) tuft = 0.72
    if (peek) tuft = 0.12 - kick.current * 0.3
    if (phase === 'error') tuft = 0.9
    apply<THREE.Group>(r.current.tuftL, (g) => (g.rotation.z = d(g.rotation.z, -tuft, peek ? 12 : 5, dt)))
    apply<THREE.Group>(r.current.tuftR, (g) => (g.rotation.z = d(g.rotation.z, tuft, peek ? 12 : 5, dt)))

    /* ── sayap: menutup mata saat error, getar antusias saat tertarik ── */
    let wingLz = wingSpread
    let wingRz = -wingSpread
    if (phase === 'error') {
      wingLz = 1.55 // menyilang menutupi wajah
      wingRz = -1.55
    }
    if (peek) {
      wingLz += Math.sin(t * 9) * 0.05
      wingRz -= Math.sin(t * 9) * 0.05
    }
    if (phase === 'success') {
      wingLz = 0.35 + Math.sin(t * 11) * 0.5
      wingRz = -0.35 - Math.sin(t * 11) * 0.5
    }
    apply<THREE.Group>(r.current.wingL, (w) => (w.rotation.z = d(w.rotation.z, wingLz, 6, dt)))
    apply<THREE.Group>(r.current.wingR, (w) => (w.rotation.z = d(w.rotation.z, wingRz, 6, dt)))
    /* pemetikan ukulele: sayap kanan bergetar halus */
    apply<THREE.Group>(r.current.wingR, (w) => {
      w.rotation.x = d(w.rotation.x, strum * 0.12, 6, dt)
    })
  })

  return (
    <group position={position} rotation={[0, 0.35, 0]}>
      {/* tenggeran tumpukan buku */}
      <mesh position={[0, 0.75, 0]}>
        <boxGeometry args={[0.7, 0.1, 0.5]} />
        <meshStandardMaterial color="#5B4232" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.85, 0]} rotation={[0, 0.3, 0]}>
        <boxGeometry args={[0.6, 0.1, 0.42]} />
        <meshStandardMaterial color="#3F5D4A" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.95, 0]} rotation={[0, -0.2, 0]}>
        <boxGeometry args={[0.55, 0.1, 0.4]} />
        <meshStandardMaterial color="#7a4030" roughness={0.9} />
      </mesh>

      <group ref={(o) => { r.current.body = o }} position={[0, 1.34, 0]}>
        {/* badan telur besar */}
        <mesh scale={[1, 1.18, 0.92]}>
          <sphereGeometry args={[0.36, 32, 20]} />
          <meshStandardMaterial color="#8A6A50" roughness={0.9} />
        </mesh>
        {/* perut krem + susunan bulu chevron */}
        <mesh position={[0, -0.04, 0.22]} scale={[0.78, 1.0, 0.55]}>
          <sphereGeometry args={[0.32, 24, 16]} />
          <meshStandardMaterial color="#EFD9B8" roughness={0.95} />
        </mesh>
        {[0.1, 0.0, -0.1].map((y, i) => (
          <mesh key={i} position={[0, y - 0.02, 0.34]} scale={[1.35, 0.22, 0.4]}>
            <sphereGeometry args={[0.11, 14, 10]} />
            <meshStandardMaterial color="#6B4E39" roughness={0.95} />
          </mesh>
        ))}
        {/* sayap */}
        <group ref={(o) => { r.current.wingL = o }} position={[-0.32, -0.02, 0.06]}>
          <mesh rotation={[0, 0, 0.4]} scale={[0.55, 1.5, 0.5]}>
            <sphereGeometry args={[0.24, 20, 14]} />
            <meshStandardMaterial color="#6B4E39" roughness={0.95} />
          </mesh>
        </group>
        <group ref={(o) => { r.current.wingR = o }} position={[0.32, -0.02, 0.06]}>
          <mesh rotation={[0, 0, -0.4]} scale={[0.55, 1.5, 0.5]}>
            <sphereGeometry args={[0.24, 20, 14]} />
            <meshStandardMaterial color="#6B4E39" roughness={0.95} />
          </mesh>
        </group>
        {/* kaki kuning kecil */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.12, -0.42, 0]} rotation={[0.2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.16, 8]} />
            <meshStandardMaterial color="#C99D5F" roughness={0.6} />
          </mesh>
        ))}

        {/* kepala menyatu besar */}
        <group ref={(o) => { r.current.head = o }} position={[0, 0.44, 0.05]}>
          <mesh>
            <sphereGeometry args={[0.3, 32, 20]} />
            <meshStandardMaterial color="#8A6A50" roughness={0.9} />
          </mesh>
          {/* piringan wajah krem khas hantu */}
          <mesh position={[0, -0.01, 0.19]} scale={[1.1, 1.05, 0.42]}>
            <sphereGeometry args={[0.24, 24, 16]} />
            <meshStandardMaterial color="#EFD9B8" roughness={0.95} />
          </mesh>
          {/* mata besar kuning-amber khas burung hantu */}
          <Eye pupReg={(m) => { r.current.pupL = m }} lidReg={(m) => { r.current.lidL = m }} pos={[-0.105, 0.02, 0.2]} rad={0.1} sclera="#F2C46B" pupil="#3A2A10" pupilR={0.55} lidColor="#8A6A50" />
          <Eye pupReg={(m) => { r.current.pupR = m }} lidReg={(m) => { r.current.lidR = m }} pos={[0.105, 0.02, 0.2]} rad={0.1} sclera="#F2C46B" pupil="#3A2A10" pupilR={0.55} lidColor="#8A6A50" />
          {/* paruh melengkung ke bawah */}
          <mesh position={[0, -0.09, 0.28]} rotation={[Math.PI / 2 + 0.35, 0, Math.PI]} scale={[1, 1, 0.65]}>
            <coneGeometry args={[0.05, 0.13, 12]} />
            <meshStandardMaterial color="#C99D5F" roughness={0.5} />
          </mesh>
          {/* jambul telinga */}
          <group ref={(o) => { r.current.tuftL = o }} position={[-0.2, 0.24, 0.02]}>
            <mesh scale={[1, 1, 0.55]}>
              <coneGeometry args={[0.05, 0.17, 12]} />
              <meshStandardMaterial color="#6B4E39" roughness={0.95} />
            </mesh>
          </group>
          <group ref={(o) => { r.current.tuftR = o }} position={[0.2, 0.24, 0.02]}>
            <mesh scale={[1, 1, 0.55]}>
              <coneGeometry args={[0.05, 0.17, 12]} />
              <meshStandardMaterial color="#6B4E39" roughness={0.95} />
            </mesh>
          </group>
          {/* goggles aviator istirahat jelas di dahi — cincin emas besar */}
          <mesh position={[0, 0.19, 0.15]} rotation={[Math.PI / 2 - 0.5, 0, 0]}>
            <torusGeometry args={[0.26, 0.026, 8, 20, Math.PI * 1.15]} />
            <meshStandardMaterial color="#8a6a3b" metalness={0.55} roughness={0.35} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.105, 0.155, 0.2]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
              <mesh>
                <torusGeometry args={[0.072, 0.016, 8, 16]} />
                <meshStandardMaterial color="#C99D5F" metalness={0.75} roughness={0.25} />
              </mesh>
              <mesh position={[0, 0, 0.006]}>
                <circleGeometry args={[0.064, 16]} />
                <meshStandardMaterial color="#bfe6ff" transparent opacity={0.5} roughness={0.12} metalness={0.1} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* ukulele bersandar di sisi */}
      <group position={[0.46, 1.18, 0.26]} rotation={[0.4, -0.6, -0.5]}>
        <mesh scale={[1, 1.15, 0.45]}>
          <sphereGeometry args={[0.17, 20, 14]} />
          <meshStandardMaterial color="#B8874F" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.045, 0.34, 0.04]} />
          <meshStandardMaterial color="#5B4232" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[0.07, 0.07, 0.04]} />
          <meshStandardMaterial color="#3d2a1c" roughness={0.6} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.05, 0.22, 0.045]}>
            <cylinderGeometry args={[0.003, 0.003, 0.5, 4]} />
            <meshStandardMaterial color="#f5eedc" />
          </mesh>
        ))}
        <mesh position={[0, -0.06, 0.07]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.035, 12]} />
          <meshStandardMaterial color="#241a12" roughness={0.9} />
        </mesh>
      </group>
    </group>
  )
}

/* ============================================================
   DINOSAURUS — TOTO (raptor chibi hoodie grafit + topi baseball)
   ============================================================ */

export function Dino({ position }: { position: [number, number, number] }) {
  const r = useRef<Rig>({})
  const lastPhase = useRef('idle')
  const kick = useRef(0)

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const t = state.clock.elapsedTime * roomTime.scale
    const phase = behaviorRef.phase
    const d = THREE.MathUtils.damp
    const look = pointerLook(0.5, 0.35)

    if (phase !== lastPhase.current) {
      if (phase === 'peeking') kick.current = 1
      lastPhase.current = phase
    }
    kick.current = Math.max(0, kick.current - dt * 2.4)

    const peek = phase === 'peeking'
    const glance = glancing(t, 3)

    /* ── badan: lompat + condong — kontras pose kuat antara cuek dan penasaran ── */
    let hop = Math.abs(Math.sin(t * 2.4)) * 0.02
    let squash = 1
    let leanX = 0.06
    let leanZ = 0
    let bodyZ = 0
    if (phase === 'typing' && !glance) {
      hop = 0
      leanX = -0.09 // bersandar bebas ke belakang, pinggul oleng
      leanZ = 0.05
    }
    if (peek) {
      hop = Math.abs(Math.sin(t * 6.2)) * 0.045
      leanX = 0.27 // condong tajam ke depan mendekati formulir
      leanZ = 0
      bodyZ = 0.1
    }
    if (phase === 'verifying') {
      leanX = 0.14
      bodyZ = 0.06
    }
    if (phase === 'success') {
      hop = Math.abs(Math.sin(t * 6.5)) * 0.3
      squash = 1 - Math.abs(Math.cos(t * 6.5)) * 0.14
    }
    if (phase === 'error') {
      hop = 0
      leanX = 0.02
    }

    apply<THREE.Group>(r.current.body, (b) => {
      b.position.y = 0.88 + hop
      b.position.z = d(b.position.z, bodyZ, 4.5, dt)
      b.rotation.x = d(b.rotation.x, leanX, 4.5, dt)
      b.rotation.z = d(b.rotation.z, leanZ, 3, dt)
      b.scale.set(1 + (1 - squash) * 0.5, squash, 1 + (1 - squash) * 0.5)
    })

    /* ── kepala ── */
    let headYaw: number
    let headPitch: number
    let lid: number
    let dil = 1
    let jaw = 0.16 + Math.sin(t * 1.3) * 0.05
    let browL = -0.08
    let browR = 0.08
    let browY = 0
    let headTilt = 0
    if (phase === 'typing' && !glance) {
      // bersiul santai: noleh ke KANAN ruangan (menjauhi formulir di tengah), hidung dongak
      headYaw = 1.08 + Math.sin(t * 0.6) * 0.16
      headPitch = -0.52
      lid = 0.5
      dil = 0.75
      jaw = 0.1 + Math.max(0, Math.sin(t * 1.8)) * 0.14 // bersiul-siul kecil
      browL = 0.1
      browR = -0.1
    } else if (glance && (phase === 'typing' || phase === 'idle')) {
      // terkejut sekejap: "hah?"
      headYaw = 0.05
      headPitch = 0.12
      lid = 0.22
      dil = 1.3
      jaw = 0.3
      browY = 0.055
      browL = 0.35
      browR = -0.35
    } else if (peek) {
      // bengong penasaran: dari kanan ruangan menoleh KIRI ke formulir, kepala miring, rahang jebol
      headYaw = -0.6 + look.yaw * 0.45
      headPitch = 0.32 + look.pitch * 0.3
      lid = -0.16
      dil = 1.42
      jaw = 0.55
      browL = 0.42
      browR = -0.42
      browY = 0.07 + kick.current * 0.04
      headTilt = 0.22 // kepala miring penasaran khas anak kecil
    } else if (phase === 'verifying') {
      headYaw = 0.05
      headPitch = 0.14
      lid = 0.3
      dil = 1.2
      jaw = 0.2
      browL = -0.3
      browR = 0.3
      headTilt = 0.14 // kepala miring sedang berpikir
    } else if (phase === 'success') {
      headYaw = 0
      headPitch = -0.12
      lid = 0
      dil = 1.1
      jaw = 0.6
      browY = 0.05
    } else if (phase === 'error') {
      headYaw = Math.sin(t * 8) * 0.28
      headPitch = 0.2
      lid = 0.78
      dil = 0.85
      jaw = 0.1
      browL = 0.42
      browR = -0.42 // alis sedih ke dalam
    } else {
      headYaw = look.yaw
      headPitch = look.pitch + 0.03
      lid = 0.05
    }

    const yawDamp = peek ? 11 : phase === 'success' ? 8 : 3
    apply<THREE.Group>(r.current.head, (h) => {
      h.rotation.y = d(h.rotation.y, headYaw, yawDamp, dt)
      h.rotation.x = d(h.rotation.x, headPitch, yawDamp, dt)
      h.rotation.z = d(h.rotation.z, headTilt, 4, dt)
    })
    moveLids(r, ['lidL', 'lidR'], lid, t, 3, dt, d)
    movePupils(r, ['pupL', 'pupR'], gazeTarget().x * 0.03 * dil, gazeTarget().y * 0.026 * dil, dil, dt, d)
    apply<THREE.Group>(r.current.jaw, (j) => {
      j.rotation.x = d(j.rotation.x, jaw, 8, dt)
    })
    apply<THREE.Mesh>(r.current.browL, (b) => {
      b.rotation.z = d(b.rotation.z, browL, peek ? 12 : 5, dt)
      b.position.y = d(b.position.y, 0.16 + browY, 8, dt)
    })
    apply<THREE.Mesh>(r.current.browR, (b) => {
      b.rotation.z = d(b.rotation.z, browR, peek ? 12 : 5, dt)
      b.position.y = d(b.position.y, 0.16 + browY, 8, dt)
    })

    /* ── lengan: di belakang punggung saat bosan, menganga saat kaget ── */
    let armL = 0.3
    let armR = -0.3
    let armLX = 0.2
    let armRX = 0.2
    if (phase === 'typing' && !glance) {
      armLX = 1.15
      armRX = 1.15 // kedua tangan di belakang punggung
    } else if (peek) {
      armLX = -0.35
      armRX = -0.35 // terbuka sedikit ke depan, antusias
      armL = 0.16
      armR = -0.16
    } else if (phase === 'verifying') {
      armRX = -1.85 // satu tangan ke dagu — berpikir
      armR = -0.15
    } else if (phase === 'success') {
      armL = 1.15
      armR = -1.15 // hore!
      armLX = -0.6
      armRX = -0.6
    } else if (phase === 'error') {
      armLX = -2.45
      armRX = -2.45 // menutupi wajah
      armL = 0.5
      armR = -0.5
    }
    apply<THREE.Group>(r.current.armL, (a) => {
      a.rotation.z = d(a.rotation.z, armL, 5, dt)
      a.rotation.x = d(a.rotation.x, armLX, 5, dt)
    })
    apply<THREE.Group>(r.current.armR, (a) => {
      a.rotation.z = d(a.rotation.z, armR, 5, dt)
      a.rotation.x = d(a.rotation.x, armRX, 5, dt)
    })

    /* ── ekor: lambat bosan, cepat girang — melengkung ke sisi kiri agar terlihat kamera ── */
    apply<THREE.Group>(r.current.tail, (tl) => {
      const wag = peek || phase === 'success' ? 8 : phase === 'typing' ? 1.4 : 2.4
      tl.rotation.y = 0.55 + Math.sin(t * wag) * (peek ? 0.35 : 0.25)
      tl.rotation.x = 0.5 + Math.sin(t * 1.7) * 0.08
    })
  })

  return (
    <group position={position} rotation={[0, -0.3, 0]}>
      <group ref={(o) => { r.current.body = o }} position={[0, 0.88, 0]}>
        {/* torso hoodie grafit — cukup ramping agar tubuh dinosaurus tetap terbaca */}
        <mesh rotation={[0.08, 0, 0]}>
          <capsuleGeometry args={[0.29, 0.22, 8, 20]} />
          <meshStandardMaterial color="#56698A" roughness={0.8} />
        </mesh>
        {/* perut hijau lebar mengintip di antara jaket terbuka */}
        <mesh position={[0, -0.02, 0.2]} scale={[0.85, 1.05, 0.5]}>
          <sphereGeometry args={[0.24, 24, 16]} />
          <meshStandardMaterial color="#7FB069" roughness={0.9} />
        </mesh>
        {/* kap hoodie terlipat di belakang leher */}
        <mesh position={[0, 0.24, -0.18]} scale={[1.08, 0.62, 0.8]}>
          <sphereGeometry args={[0.19, 20, 14]} />
          <meshStandardMaterial color="#45587A" roughness={0.85} />
        </mesh>
        {/* sisi hijau terlihat — bahu dinosaurus mengintip dari jaket */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.22, 0.05, -0.06]} scale={[0.42, 0.85, 0.62]}>
            <sphereGeometry args={[0.22, 16, 12]} />
            <meshStandardMaterial color="#7FB069" roughness={0.9} />
          </mesh>
        ))}
        {/* kantong hoodie */}
        <mesh position={[0, -0.16, 0.3]} scale={[1, 0.6, 0.25]}>
          <sphereGeometry args={[0.13, 16, 12]} />
          <meshStandardMaterial color="#3d4d68" roughness={0.85} />
        </mesh>
        {/* duri punggung */}
        {[0.3, 0.16, 0.02, -0.12].map((y, i) => (
          <mesh key={i} position={[0, y, -0.26 - Math.abs(y) * 0.16]} rotation={[-0.7, 0, 0]}>
            <coneGeometry args={[0.05, 0.13, 8]} />
            <meshStandardMaterial color="#5e8c5a" roughness={0.8} />
          </mesh>
        ))}
        {/* lengan kecil T-rex — kulit hijau dengan cakar kecil */}
        <group ref={(o) => { r.current.armL = o }} position={[-0.29, 0.08, 0.12]}>
          <mesh>
            <capsuleGeometry args={[0.048, 0.15, 6, 12]} />
            <meshStandardMaterial color="#7FB069" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.13, 0.02]} scale={[1, 0.75, 1]}>
            <sphereGeometry args={[0.055, 12, 10]} />
            <meshStandardMaterial color="#9BD287" roughness={0.9} />
          </mesh>
        </group>
        <group ref={(o) => { r.current.armR = o }} position={[0.29, 0.08, 0.12]}>
          <mesh>
            <capsuleGeometry args={[0.048, 0.15, 6, 12]} />
            <meshStandardMaterial color="#7FB069" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.13, 0.02]} scale={[1, 0.75, 1]}>
            <sphereGeometry args={[0.055, 12, 10]} />
            <meshStandardMaterial color="#9BD287" roughness={0.9} />
          </mesh>
        </group>
        {/* kaki gemuk */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.14, -0.52, 0.02]}>
            <mesh position={[0, 0.06, 0]}>
              <capsuleGeometry args={[0.075, 0.2, 6, 12]} />
              <meshStandardMaterial color="#7FB069" roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.08, 0.08]} scale={[1, 0.55, 1.35]}>
              <sphereGeometry args={[0.08, 16, 12]} />
              <meshStandardMaterial color="#9BD287" roughness={0.9} />
            </mesh>
          </group>
        ))}

        {/* kepala besar (chibi) */}
        <group ref={(o) => { r.current.head = o }} position={[0, 0.55, 0.1]}>
          <mesh scale={[1.02, 0.95, 1]}>
            <sphereGeometry args={[0.27, 32, 20]} />
            <meshStandardMaterial color="#7FB069" roughness={0.9} />
          </mesh>
          {/* moncong bulat */}
          <mesh position={[0, -0.06, 0.2]} scale={[1.12, 0.78, 1.1]}>
            <sphereGeometry args={[0.17, 24, 16]} />
            <meshStandardMaterial color="#9BD287" roughness={0.9} />
          </mesh>
          {/* lubang hidung */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.05, 0.01, 0.345]}>
              <sphereGeometry args={[0.018, 8, 6]} />
              <meshStandardMaterial color="#3d5c34" />
            </mesh>
          ))}
          {/* rahang bergerak + gigi kecil */}
          <group ref={(o) => { r.current.jaw = o }} position={[0, -0.16, 0.13]}>
            <mesh scale={[1.05, 0.5, 1.1]}>
              <sphereGeometry args={[0.13, 20, 14]} />
              <meshStandardMaterial color="#6AA05A" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.045, 0.09]} scale={[1, 0.35, 1]}>
              <sphereGeometry args={[0.11, 14, 10]} />
              <meshStandardMaterial color="#e9a0a0" roughness={0.8} />
            </mesh>
          </group>
          {[-1, 1].map((s) =>
            [0, 1].map((j) => (
              <mesh key={`${s}-${j}`} position={[s * (0.08 + j * 0.035), -0.09 - j * 0.012, 0.3 - j * 0.03]} rotation={[0, 0, Math.PI]}>
                <coneGeometry args={[0.014, 0.035, 6]} />
                <meshStandardMaterial color="#FFFEF6" roughness={0.4} />
              </mesh>
            )),
          )}
          {/* mata + alis (kunci ekspresi) */}
          <Eye pupReg={(m) => { r.current.pupL = m }} lidReg={(m) => { r.current.lidL = m }} pos={[-0.115, 0.05, 0.2]} rad={0.085} lidColor="#7FB069" />
          <Eye pupReg={(m) => { r.current.pupR = m }} lidReg={(m) => { r.current.lidR = m }} pos={[0.115, 0.05, 0.2]} rad={0.085} lidColor="#7FB069" />
          <mesh ref={(o) => { r.current.browL = o }} position={[-0.115, 0.16, 0.205]}>
            <boxGeometry args={[0.13, 0.032, 0.05]} />
            <meshStandardMaterial color="#4c6b42" roughness={0.9} />
          </mesh>
          <mesh ref={(o) => { r.current.browR = o }} position={[0.115, 0.16, 0.205]}>
            <boxGeometry args={[0.13, 0.032, 0.05]} />
            <meshStandardMaterial color="#4c6b42" roughness={0.9} />
          </mesh>
          {/* pipi */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.17, -0.03, 0.12]} scale={[1, 0.7, 0.6]}>
              <sphereGeometry args={[0.06, 12, 10]} />
              <meshStandardMaterial color="#a3d18a" roughness={0.9} />
            </mesh>
          ))}
          {/* topi baseball terbalik — viser mencuat ke samping-belakang, jelas terlihat */}
          <group position={[0, 0.2, -0.02]} rotation={[0.2, 1.15, 0]}>
            <mesh scale={[1.05, 0.7, 1.05]}>
              <sphereGeometry args={[0.26, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#54689B" roughness={0.75} />
            </mesh>
            {/* pelat viser menghadap belakang (topi terbalik) */}
            <mesh position={[0, -0.05, -0.34]} rotation={[-0.14, 0, 0]} scale={[1, 0.18, 1]}>
              <cylinderGeometry args={[0.22, 0.22, 0.36, 18, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#44578a" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.19, 0]}>
              <sphereGeometry args={[0.03, 10, 8]} />
              <meshStandardMaterial color="#E8B968" roughness={0.5} />
            </mesh>
          </group>
        </group>
      </group>

      {/* ekor tebal melengkung — menyingkap ke sisi kiri (sisi kamera) */}
      <group ref={(o) => { r.current.tail = o }} position={[0.02, 0.62, -0.3]} rotation={[0, 0.55, 0]}>
        <mesh rotation={[Math.PI / 2 - 0.35, 0, 0]} position={[0, 0.12, -0.18]}>
          <capsuleGeometry args={[0.11, 0.5, 8, 14]} />
          <meshStandardMaterial color="#7FB069" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.3, -0.5]} scale={[1, 1, 1.4]}>
          <sphereGeometry args={[0.08, 14, 10]} />
          <meshStandardMaterial color="#9BD287" roughness={0.9} />
        </mesh>
      </group>
    </group>
  )
}

/* ============================================================
   BLOB JELLY — MOMI + LULU & PIP (melayang, headphone)
   ============================================================ */

export function JellyBlob({
  position,
  color = '#7EC8E3',
  headphones = true,
  scale = 1,
  seed = 0,
  wander = [0.5, 0.15, -0.2],
  nosy = [-0.2, 0, 0.4],
}: {
  position: [number, number, number]
  color?: string
  headphones?: boolean
  scale?: number
  seed?: number
  /** arah melayang saat pura-pura tak tertarik */
  wander?: [number, number, number]
  /** arah melayang saat penasaran (mendekat ke formulir) */
  nosy?: [number, number, number]
}) {
  const r = useRef<Rig>({})

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const t = state.clock.elapsedTime * roomTime.scale
    const phase = behaviorRef.phase
    const d = THREE.MathUtils.damp
    const look = pointerLook(0.4, 0.3)
    const glance = glancing(t, 4 + seed)

    const peek = phase === 'peeking'

    /* ── posisi melayang: melayang menjauh saat bosan, menyingkap mendekat saat penasaran ── */
    let dx = wander[0]
    let dy = wander[1]
    let dz = wander[2]
    let driftL = 1.1 // kecepatan lambat saat cuek
    if (peek) {
      dx = nosy[0]
      dy = nosy[1]
      dz = nosy[2]
      driftL = 2.6 // meluncur mendekat lebih gesit
    } else if (phase === 'verifying') {
      dx = nosy[0] * 0.45
      dy = nosy[1] * 0.4
      dz = nosy[2] * 0.5
      driftL = 1.6
    } else if (phase === 'success') {
      dx = 0
      dy = 0.1
      dz = 0.1
    }

    apply<THREE.Group>(r.current.dome, (g) => {
      const pulseSpd = peek ? 4.2 : 2
      const pulse = 1 + Math.sin(t * pulseSpd + seed) * (peek ? 0.05 : 0.035)
      const floatY = Math.sin(t * (peek ? 1.6 : 1.1) + seed * 2) * (peek ? 0.06 : 0.09)
      const sway = phase === 'typing' && !glance ? Math.sin(t * 4.4 + seed * 3.1) * 0.12 : peek ? Math.sin(t * 6 + seed) * 0.06 : look.yaw * 0.4
      const wig = phase === 'error' ? Math.sin(t * 10 + seed) * 0.15 : 0
      const jump = phase === 'success' ? Math.abs(Math.sin(t * 6 + seed * 1.5)) * 0.34 : 0

      g.scale.set(pulse * scale, (2 - pulse) * scale, pulse * scale)
      g.position.x = d(g.position.x, position[0] + dx, driftL, dt)
      g.position.y = d(g.position.y, position[1] + dy + floatY + jump, driftL, dt)
      g.position.z = d(g.position.z, position[2] + dz, driftL, dt)
      g.rotation.z = sway + wig
      g.rotation.x = d(g.rotation.x, peek ? 0.18 : -look.pitch * 0.3, 3, dt) // menunduk mengintip formulir
    })

    /* ── mata: setengah terpejam cuek, membelalak penasaran ── */
    let dil = 1
    let lid = 0
    if (phase === 'typing' && !glance) {
      dil = 0.72
      lid = 0.5
    } else if (glance && (phase === 'typing' || phase === 'idle')) {
      dil = 1.25
      lid = 0.25
    } else if (peek) {
      dil = 1.45
      lid = -0.1
    } else if (phase === 'verifying') {
      dil = 1.2
      lid = 0.2
    } else if (phase === 'success') {
      dil = 0.8
      lid = 1.35
    } else if (phase === 'error') {
      dil = 0.9
      lid = 0.65
    }

    for (const key of ['pupL', 'pupR'] as const) {
      apply<THREE.Mesh>(r.current[key], (p) => {
        const gz = gazeTarget()
        const px = gz.x * 0.028
        const py = gz.y * 0.024
        p.position.x = d(p.position.x, (key === 'pupL' ? -0.12 : 0.12) + px, 8, dt)
        p.position.y = d(p.position.y, 0.08 + py, 8, dt)
        const s = d(p.scale.x, dil, 8, dt)
        p.scale.setScalar(s)
      })
      apply<THREE.Mesh>(r.current[key + 'Lid'], (l) => {
        l.rotation.x = d(l.rotation.x, lid, 8, dt)
      })
    }

    /* ── mulut kecil: garis cuek, "ooo" bulat saat penasaran ── */
    apply<THREE.Mesh>(r.current.mouth, (m) => {
      const open = peek ? 1.35 : phase === 'typing' && !glance ? 0.45 + Math.sin(t * 4.4 + seed) * 0.25 : 0.7
      const wobble = phase === 'error' ? Math.sin(t * 10 + seed) * 0.2 : 0
      m.scale.set(peek ? 0.95 : 1, open + wobble, 1)
    })

    /* ── tentakel: malas merosot, merengek naik saat penasaran ── */
    apply<THREE.Group>(r.current.tent, (g) => {
      const curl = peek ? 0.62 : phase === 'success' ? 0.75 : 1
      g.scale.y = d(g.scale.y, curl, 4, dt)
      g.rotation.y = Math.sin(t * (peek ? 2.6 : 1.6) + seed) * (peek ? 0.55 : 0.4)
    })

    /* ── headphone & inti menyala ── */
    const hg = peek ? 2.4 + Math.sin(t * 6) * 0.5 : 1.2 + Math.sin(t * 2.6 + seed) * 0.5
    for (const key of ['phoneL', 'phoneR'] as const) {
      apply<THREE.Mesh>(r.current[key], (p) => {
        ;(p.material as THREE.MeshStandardMaterial).emissiveIntensity = hg
      })
    }
    apply<THREE.Mesh>(r.current.core, (c) => {
      ;(c.material as THREE.MeshStandardMaterial).emissiveIntensity = peek
        ? 2 + Math.sin(t * 5 + seed * 2) * 0.6
        : 1.1 + Math.sin(t * 2.2 + seed * 2) * 0.5
    })
  })

  return (
    <group ref={(o) => { r.current.dome = o }} position={position}>
      {/* kubah lonceng transparan — siluet ubur-ubur yang jelas */}
      <mesh scale={[1, 0.8, 1]}>
        <sphereGeometry args={[0.38, 24, 16]} />
        <meshStandardMaterial color={color} transparent opacity={0.55} roughness={0.22} emissive={color} emissiveIntensity={0.35} />
      </mesh>
      {/* inti berpendar */}
      <mesh ref={(o) => { r.current.core = o }} position={[0, -0.02, 0]}>
        <sphereGeometry args={[0.14, 16, 12]} />
        <meshStandardMaterial color="#bfe6ff" emissive={color} emissiveIntensity={1.2} transparent opacity={0.92} />
      </mesh>
      {/* wajah */}
      <group position={[0, 0.06, 0]}>
        <mesh ref={(o) => { r.current.pupL = o }} position={[-0.12, 0.08, 0.31]}>
          <sphereGeometry args={[0.05, 14, 10]} />
          <meshStandardMaterial color="#0e2530" roughness={0.25} emissive="#0e2530" emissiveIntensity={0.1} />
        </mesh>
        <mesh position={[-0.105, 0.12, 0.34]}>
          <sphereGeometry args={[0.011, 6, 5]} />
          <meshBasicMaterial color="#FFFEF6" />
        </mesh>
        <mesh ref={(o) => { r.current.pupR = o }} position={[0.12, 0.08, 0.31]}>
          <sphereGeometry args={[0.05, 14, 10]} />
          <meshStandardMaterial color="#0e2530" roughness={0.25} emissive="#0e2530" emissiveIntensity={0.1} />
        </mesh>
        <mesh position={[0.135, 0.12, 0.34]}>
          <sphereGeometry args={[0.011, 6, 5]} />
          <meshBasicMaterial color="#FFFEF6" />
        </mesh>
        {/* kelopak mini */}
        <mesh ref={(o) => { r.current.pupLLid = o }} position={[-0.12, 0.08, 0.31]}>
          <sphereGeometry args={[0.055, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={color} transparent opacity={0.85} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={(o) => { r.current.pupRLid = o }} position={[0.12, 0.08, 0.31]}>
          <sphereGeometry args={[0.055, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={color} transparent opacity={0.85} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        {/* mulut */}
        <mesh ref={(o) => { r.current.mouth = o }} position={[0, -0.09, 0.33]} scale={[1, 0.5, 1]}>
          <sphereGeometry args={[0.075, 14, 10]} />
          <meshStandardMaterial color="#0e2530" roughness={0.3} />
        </mesh>
      </group>
      {/* headphone — pita 3/4 lingkaran terpasang di kubah, ujungnya tepat di cups */}
      {headphones && (
        <group position={[0, -0.08, 0]}>
          <mesh rotation={[0, 0, -0.3]}>
            <torusGeometry args={[0.376, 0.02, 8, 26, Math.PI + 0.6]} />
            <meshStandardMaterial color="#7a5bb0" emissive="#7a5bb0" emissiveIntensity={0.45} roughness={0.4} />
          </mesh>
          <mesh ref={(o) => { r.current.phoneL = o }} position={[-0.36, 0.11, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.085, 0.085, 0.06, 14]} />
            <meshStandardMaterial color="#9B6BE0" emissive="#9B6BE0" emissiveIntensity={1.4} roughness={0.4} />
          </mesh>
          <mesh ref={(o) => { r.current.phoneR = o }} position={[0.36, 0.11, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.085, 0.085, 0.06, 14]} />
            <meshStandardMaterial color="#9B6BE0" emissive="#9B6BE0" emissiveIntensity={1.4} roughness={0.4} />
          </mesh>
        </group>
      )}
      {/* tentakel — rantai kapsul tersambung (bukan deretan bola lepas) */}
      <group ref={(o) => { r.current.tent = o }} position={[0, -0.3, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2
          const rad = 0.22
          return (
            <group key={i} position={[Math.cos(a) * rad, 0, Math.sin(a) * rad]} rotation={[Math.sin(a) * 0.18, 0, Math.cos(a) * -0.18]}>
              {[0, 1, 2].map((j) => (
                <mesh key={j} position={[Math.sin(j + i) * 0.035, -0.06 - j * 0.115, Math.cos(j + i * 2) * 0.035]} rotation={[Math.sin(j + i) * 0.35, 0, Math.cos(j + i * 2) * 0.35]}>
                  <capsuleGeometry args={[0.042 - j * 0.009, 0.095, 4, 8]} />
                  <meshStandardMaterial color={color} transparent opacity={0.7 - j * 0.14} roughness={0.35} />
                </mesh>
              ))}
            </group>
          )
        })}
      </group>
    </group>
  )
}
