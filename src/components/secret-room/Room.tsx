'use client'

/**
 * FAREWELL — ruangan rahasia malam hari.
 * Jendela lengkung dengan bulan purnama, lampu string hangat, rak buku
 * menyala, bola salju, lentera, ivu menjuntai, meja rendah dengan buku & mug,
 * dan pintu kayu yang terbuka saat kunci cocok (koreografi success).
 */

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { behaviorRef } from './shared-room'
import { Realism } from '@/components/worlds/shared/realism'

/* Material dianimasikan per-frame → module scope (aturan immutability). */
const lampMat = new THREE.MeshStandardMaterial({ color: '#F5C868', emissive: '#F5C868', emissiveIntensity: 1.6 })
const stringLightMat = new THREE.MeshStandardMaterial({ color: '#F5C868', emissive: '#FFE9B0', emissiveIntensity: 1.2 })
const moonMat = new THREE.MeshStandardMaterial({ color: '#F2EEDC', emissive: '#E9E4D0', emissiveIntensity: 1.4 })
const doorGlowMat = new THREE.MeshBasicMaterial({ color: '#FFE9B0', transparent: true, opacity: 0 })
const windowGlowMat = new THREE.MeshBasicMaterial({ color: '#9db8d8', transparent: true, opacity: 0.16 })
const snowMat = new THREE.MeshStandardMaterial({ color: '#DCE9F2', emissive: '#BFD8E8', emissiveIntensity: 0.6 })

export function Room() {
  const doorPivot = useRef<THREE.Group>(null)
  const lampRef = useRef<THREE.PointLight>(null)
  const doorLight = useRef<THREE.PointLight>(null)
  const moonGlow = useRef<THREE.Mesh>(null)

  /* lampu string: kurva katénari manual */
  const stringLights = useMemo(() => {
    const pts: { pos: [number, number, number]; phase: number }[] = []
    for (let i = 0; i <= 13; i++) {
      const u = i / 13
      const x = -3.4 + u * 6.8
      const sag = Math.sin(u * Math.PI) * 0.5
      pts.push({ pos: [x, 3.15 - sag, -1.1 + Math.sin(u * 4.2) * 0.3], phase: i * 1.7 })
    }
    return pts
  }, [])

  /* posisi kamera parallax + koreografi */
  const camBase = useRef(new THREE.Vector3(0, 1.75, 5.9))
  const camLook = useRef(new THREE.Vector3(0, 1.15, 0))
  const lastPhase = useRef<string>('idle')
  const phaseStart = useRef(0)

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const camera = state.camera
    const t = state.clock.elapsedTime
    const phase = behaviorRef.phase
    const d = THREE.MathUtils.damp

    if (phase !== lastPhase.current) {
      lastPhase.current = phase
      phaseStart.current = t
    }
    const el = t - phaseStart.current

    // twinkle lampu string — hening sejenak saat success baru dimulai
    const twinkleAmp = phase === 'success' && el < 1.4 ? 0.06 : 0.25
    stringLightMat.emissiveIntensity = 1.05 + Math.sin(t * 1.8) * twinkleAmp
    // bulan bernafas lembut
    moonMat.emissiveIntensity = 1.3 + Math.sin(t * 0.4) * 0.15
    windowGlowMat.opacity = 0.13 + Math.sin(t * 0.3) * 0.04
    if (moonGlow.current) {
      const m = moonGlow.current.material as THREE.MeshBasicMaterial
      m.opacity = 0.2 + Math.sin(t * 0.5) * 0.05
    }

    // pintu & cahaya pintu: dibuka saat success (choreography §7-8)
    let doorTarget = 0
    let doorGlow = 0
    let doorLightI = 0
    if (phase === 'success' && el > 1.6) {
      doorTarget = -1.35
      doorGlow = 0.85
      doorLightI = 2.6
    }
    if (doorPivot.current) doorPivot.current.rotation.y = d(doorPivot.current.rotation.y, doorTarget, 1.5, dt)
    doorGlowMat.opacity = d(doorGlowMat.opacity, doorGlow, 1.6, dt)
    if (doorLight.current) doorLight.current.intensity = d(doorLight.current.intensity, doorLightI, 1.6, dt)

    // lampu ruangan: berkedip lalu meledak hangat; redup saat error
    let lampI = 1.15
    if (phase === 'success') {
      lampI = el > 1.1 && el < 1.5 ? 2.6 : 1.8
    }
    if (phase === 'error') lampI = 0.85
    if (lampRef.current) lampRef.current.intensity = d(lampRef.current.intensity, lampI, 5, dt)

    // kamera: parallax pointer + dolly ke pintu saat success (§8-9)
    const px = behaviorRef.pointer.x
    const py = behaviorRef.pointer.y
    const target = new THREE.Vector3(camBase.current.x + px * 0.35, camBase.current.y + py * 0.18, camBase.current.z)
    let lookTarget = camLook.current
    if (phase === 'success' && el > 2.1) {
      target.set(-1.15, 1.25, 1.4)
      lookTarget = new THREE.Vector3(-2.1, 1.25, -2.9)
    }
    camera.position.x = d(camera.position.x, target.x, phase === 'success' ? 0.55 : 1.6, dt)
    camera.position.y = d(camera.position.y, target.y, phase === 'success' ? 0.55 : 1.6, dt)
    camera.position.z = d(camera.position.z, target.z, phase === 'success' ? 0.55 : 1.6, dt)
    camera.lookAt(lookTarget)
  })

  return (
    <group>
      {/* lantai */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 9]} />
        <meshStandardMaterial color="#2b2032" roughness={0.95} />
      </mesh>
      {/* karpet bundar */}
      <mesh position={[0.3, 0.012, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.1, 40]} />
        <meshStandardMaterial color="#5e4a63" roughness={1} />
      </mesh>
      <mesh position={[0.3, 0.014, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.55, 1.75, 40]} />
        <meshStandardMaterial color="#7a6280" roughness={1} />
      </mesh>

      {/* dinding */}
      <mesh position={[0, 2.4, -3.3]}>
        <planeGeometry args={[12, 5.2]} />
        <meshStandardMaterial color="#221c33" roughness={1} />
      </mesh>
      <mesh position={[-4.6, 2.4, 0.4]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[7.6, 5.2]} />
        <meshStandardMaterial color="#1d1830" roughness={1} />
      </mesh>
      <mesh position={[4.6, 2.4, 0.4]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[7.6, 5.2]} />
        <meshStandardMaterial color="#1d1830" roughness={1} />
      </mesh>
      {/* plafon */}
      <mesh position={[0, 5.0, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 9]} />
        <meshStandardMaterial color="#191426" roughness={1} />
      </mesh>

      {/* ── jendela lengkung + bulan ── */}
      <group position={[1.55, 1.95, -3.26]}>
        {/* kaca */}
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.15, 1.5]} />
          <meshStandardMaterial color="#26304a" transparent opacity={0.35} roughness={0.2} />
        </mesh>
        <mesh ref={(o) => { void o }} position={[0, 0.75, 0.03]} rotation={[0, 0, 0]}>
          <circleGeometry args={[0.575, 24, 0, Math.PI * 2]} />
          <meshStandardMaterial color="#26304a" transparent opacity={0.35} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.15, 1.5]} />
          <primitive object={windowGlowMat} attach="material" />
        </mesh>
        {/* bulan di luar */}
        <mesh position={[0.25, 1.9, -1.4]}>
          <sphereGeometry args={[0.55, 24, 20]} />
          <primitive object={moonMat} attach="material" />
        </mesh>
        <mesh ref={(o) => { moonGlow.current = o }} position={[0.25, 1.9, -1.35]}>
          <circleGeometry args={[0.95, 24]} />
          <meshBasicMaterial color="#E9E4D0" transparent opacity={0.22} />
        </mesh>
        {/* bintang-bintang kecil */}
        {[
          [-0.35, 2.4, -1.2],
          [0.85, 2.6, -1.0],
          [-0.7, 1.6, -1.3],
          [1.05, 1.35, -0.9],
          [0.3, 2.9, -1.5],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <sphereGeometry args={[0.03, 6, 5]} />
            <meshBasicMaterial color="#cfd8e8" />
          </mesh>
        ))}
        {/* kusen lengkung */}
        <mesh position={[-0.62, 0, 0.06]}>
          <boxGeometry args={[0.1, 1.62, 0.1]} />
          <meshStandardMaterial color="#5B4232" roughness={0.8} />
        </mesh>
        <mesh position={[0.62, 0, 0.06]}>
          <boxGeometry args={[0.1, 1.62, 0.1]} />
          <meshStandardMaterial color="#5B4232" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.81, 0.06]}>
          <boxGeometry args={[1.34, 0.1, 0.12]} />
          <meshStandardMaterial color="#5B4232" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.75, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.62, 0.05, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#5B4232" roughness={0.8} />
        </mesh>
        {/* palang jendela */}
        <mesh position={[0, 0, 0.07]}>
          <boxGeometry args={[0.06, 1.55, 0.04]} />
          <meshStandardMaterial color="#5B4232" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.42, 0.07]}>
          <boxGeometry args={[1.15, 0.06, 0.04]} />
          <meshStandardMaterial color="#5B4232" roughness={0.8} />
        </mesh>
      </group>

      {/* ── pintu kayu (kiri, dinding belakang) ── */}
      <group position={[-2.1, 1.2, -3.24]}>
        <mesh position={[-0.62, 0, 0.05]}>
          <boxGeometry args={[0.14, 2.5, 0.14]} />
          <meshStandardMaterial color="#4a3427" roughness={0.85} />
        </mesh>
        <mesh position={[0.62, 0, 0.05]}>
          <boxGeometry args={[0.14, 2.5, 0.14]} />
          <meshStandardMaterial color="#4a3427" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.25, 0.05]}>
          <boxGeometry args={[1.38, 0.14, 0.14]} />
          <meshStandardMaterial color="#4a3427" roughness={0.85} />
        </mesh>
        {/* cahaya membanjir dari balik pintu */}
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[1.18, 2.38]} />
          <primitive object={doorGlowMat} attach="material" />
        </mesh>
        {/* daun pintu berengsel */}
        <group ref={(o) => { doorPivot.current = o }} position={[-0.58, 0, 0.06]}>
          <mesh position={[0.58, 0, 0]}>
            <boxGeometry args={[1.16, 2.34, 0.09]} />
            <meshStandardMaterial color="#6B4A35" roughness={0.75} />
          </mesh>
          <mesh position={[0.58, 0.5, 0.055]}>
            <sphereGeometry args={[0.05, 10, 8]} />
            <meshStandardMaterial color="#C99D5F" metalness={0.6} roughness={0.35} />
          </mesh>
          {/* panel ukir sederhana */}
          <mesh position={[0.58, 0.55, 0.05]}>
            <boxGeometry args={[0.66, 0.9, 0.02]} />
            <meshStandardMaterial color="#5B4232" roughness={0.8} />
          </mesh>
          <mesh position={[0.58, -0.55, 0.05]}>
            <boxGeometry args={[0.66, 0.9, 0.02]} />
            <meshStandardMaterial color="#5B4232" roughness={0.8} />
          </mesh>
        </group>
        <pointLight ref={(o) => { doorLight.current = o }} position={[0, 1.1, 0.9]} intensity={0} color="#FFE9B0" distance={6} />
      </group>

      {/* ── lampu string hangat ── */}
      <group>
        {stringLights.map((l, i) => (
          <mesh key={i} position={l.pos}>
            <sphereGeometry args={[0.045, 8, 6]} />
            <primitive object={stringLightMat} attach="material" />
          </mesh>
        ))}
        {/* kabel */}
        <mesh position={[0, 3.0, -0.95]}>
          <boxGeometry args={[7.2, 0.01, 0.01]} />
          <meshStandardMaterial color="#3a2f45" />
        </mesh>
      </group>

      {/* ── rak buku kiri menyala ── */}
      <group position={[-4.28, 1.5, 0.4]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[2.6, 3.0, 0.55]} />
          <meshStandardMaterial color="#4a3427" roughness={0.9} />
        </mesh>
        {[0.9, 0.0, -0.9].map((y) => (
          <mesh key={y} position={[0, y, 0.29]}>
            <boxGeometry args={[2.4, 0.05, 0.5]} />
            <meshStandardMaterial color="#5B4232" roughness={0.9} />
          </mesh>
        ))}
        {/* strip glow */}
        {[0.93, 0.03, -0.87].map((y) => (
          <mesh key={'g' + y} position={[0, y, 0.285]}>
            <boxGeometry args={[2.35, 0.02, 0.02]} />
            <meshStandardMaterial color="#F5C868" emissive="#F5C868" emissiveIntensity={1.5} />
          </mesh>
        ))}
        {/* deret buku */}
        {Array.from({ length: 9 }).map((_, i) => {
          const colors = ['#7a4030', '#3F5D4A', '#8a6a3b', '#5B4232', '#C99D5F', '#4a5568', '#7a4030', '#3F5D4A', '#8a6a3b']
          return (
            <mesh key={i} position={[-1.0 + i * 0.25 + (i % 3) * 0.02, 1.02 + (i % 2) * 0.02, 0.3]} rotation={[0, (i % 2) * 0.12 - 0.06, (i % 3) * 0.06 - 0.06]}>
              <boxGeometry args={[0.16, 0.34 + (i % 3) * 0.05, 0.3]} />
              <meshStandardMaterial color={colors[i]} roughness={0.9} />
            </mesh>
          )
        })}
        {Array.from({ length: 8 }).map((_, i) => {
          const colors = ['#5B4232', '#4a5568', '#7a4030', '#C99D5F', '#3F5D4A', '#8a6a3b', '#5B4232', '#4a5568']
          return (
            <mesh key={'b' + i} position={[-0.95 + i * 0.27, 0.12, 0.3]} rotation={[0, (i % 2) * -0.1, 0]}>
              <boxGeometry args={[0.18, 0.3 + (i % 2) * 0.06, 0.28]} />
              <meshStandardMaterial color={colors[i]} roughness={0.9} />
            </mesh>
          )
        })}
      </group>

      {/* ── meja rendah + buku + mug ── */}
      <group position={[0.25, 0, 1.3]}>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.95, 0.95, 0.06, 28]} />
          <meshStandardMaterial color="#5B4232" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.1, 0.14, 0.4, 12]} />
          <meshStandardMaterial color="#4a3427" roughness={0.8} />
        </mesh>
        {/* tumpukan buku */}
        <mesh position={[-0.3, 0.5, 0.12]} rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.4, 0.06, 0.3]} />
          <meshStandardMaterial color="#7a4030" roughness={0.9} />
        </mesh>
        <mesh position={[-0.28, 0.56, 0.13]} rotation={[0, -0.15, 0]}>
          <boxGeometry args={[0.36, 0.05, 0.27]} />
          <meshStandardMaterial color="#3F5D4A" roughness={0.9} />
        </mesh>
        <mesh position={[-0.29, 0.61, 0.12]} rotation={[0, 0.5, 0]}>
          <boxGeometry args={[0.3, 0.045, 0.22]} />
          <meshStandardMaterial color="#8a6a3b" roughness={0.9} />
        </mesh>
        {/* mug kopi */}
        <group position={[0.32, 0.52, -0.12]}>
          <mesh>
            <cylinderGeometry args={[0.09, 0.08, 0.16, 16]} />
            <meshStandardMaterial color="#e9dcc5" roughness={0.6} />
          </mesh>
          <mesh position={[0.11, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.05, 0.015, 8, 16]} />
            <meshStandardMaterial color="#e9dcc5" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.01, 16]} />
            <meshStandardMaterial color="#4a2b1a" roughness={0.4} />
          </mesh>
        </group>
        {/* lilin kecil */}
        <group position={[0.05, 0.5, 0.3]}>
          <mesh>
            <cylinderGeometry args={[0.045, 0.05, 0.14, 12]} />
            <meshStandardMaterial color="#f5eedc" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[0.025, 8, 6]} />
            <meshStandardMaterial color="#F5C868" emissive="#F5C868" emissiveIntensity={2.4} />
          </mesh>
        </group>
      </group>

      {/* ── bola salju di bangku kecil ── */}
      <group position={[2.9, 0, 1.9]}>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.2, 0.24, 0.44, 12]} />
          <meshStandardMaterial color="#5B4232" roughness={0.85} />
        </mesh>
        <group position={[0, 0.62, 0]}>
          <mesh>
            <sphereGeometry args={[0.28, 20, 16]} />
            <meshStandardMaterial color="#cfe4f0" transparent opacity={0.28} roughness={0.15} />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <coneGeometry args={[0.12, 0.16, 10]} />
            <primitive object={snowMat} attach="material" />
          </mesh>
          {[
            [0.08, 0.06, 0.1],
            [-0.07, 0.1, 0.05],
            [0.02, 0.14, -0.08],
          ].map((p, i) => (
            <mesh key={i} position={p as [number, number, number]}>
              <sphereGeometry args={[0.018, 6, 5]} />
              <meshBasicMaterial color="#DCE9F2" />
            </mesh>
          ))}
        </group>
      </group>

      {/* ── lentera gantung kanan ── */}
      <group position={[3.6, 0, -1.4]}>
        <mesh position={[0, 2.9, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 1.4, 6]} />
          <meshStandardMaterial color="#3a2f45" />
        </mesh>
        <group position={[0, 2.15, 0]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.2, 0.3, 10]} />
            <meshStandardMaterial color="#5B4232" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.12, 10]} />
            <primitive object={lampMat} attach="material" />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <cylinderGeometry args={[0.08, 0.06, 0.1, 10]} />
            <meshStandardMaterial color="#5B4232" roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* ── lampu ruangan utama ── */}
      <group position={[0, 4.55, 0.3]}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
          <meshStandardMaterial color="#3a2f45" />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <coneGeometry args={[0.42, 0.34, 20, 1, true]} />
          <meshStandardMaterial color="#7a6280" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.26, 0]}>
          <sphereGeometry args={[0.1, 12, 10]} />
          <primitive object={lampMat} attach="material" />
        </mesh>
        <pointLight
          ref={(o) => { lampRef.current = o }}
          position={[0, -0.4, 0]}
          intensity={2.6}
          color="#F5C868"
          distance={16}
          decay={1.4}
          /* lampu gantung = satu-satunya sumber bayangan ruangan (peta kubik 512 — murah) */
          castShadow
          shadow-mapSize={[512, 512]}
          shadow-bias={-0.004}
          shadow-normalBias={0.03}
        />
      </group>

      {/* ── ivy menjuntai dari plafon ── */}
      {[
        [0.9, 4.9, -2.6],
        [-1.4, 4.9, -2.8],
        [2.6, 4.9, -2.4],
      ].map((p, i) => (
        <group key={i} position={p as [number, number, number]}>
          <mesh position={[0, -0.4, 0]}>
            <cylinderGeometry args={[0.02, 0.03, 0.8, 6]} />
            <meshStandardMaterial color="#3a5c3a" roughness={0.9} />
          </mesh>
          {[0, 1, 2, 3].map((j) => (
            <mesh key={j} position={[Math.sin(j * 2 + i) * 0.08, -0.25 - j * 0.22, Math.cos(j * 2 + i) * 0.08]} scale={[1, 0.4, 1]}>
              <icosahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial color={j % 2 ? '#5E8C5A' : '#48704a'} roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Isian dasar ringan — DNA secretNight kini menyediakan bulan berbayang,
          hemisphere & IBL malam; lampu karakter di bawah tetap nyata. */}
      <ambientLight intensity={0.22} color="#b0a3cc" />
      <pointLight position={[1.55, 2.6, -2.0]} intensity={0.75} color="#9db8d8" distance={8} />
      <pointLight position={[0.3, 2.4, 2.8]} intensity={0.65} color="#F5C868" distance={8} />
      {/* lampu sorot hangat lokal untuk tiap penghuni — wajah mereka wajib terbaca */}
      <pointLight position={[-2.4, 1.7, 1.6]} intensity={0.85} color="#F5C868" distance={5} />
      <pointLight position={[-2.05, 1.15, 1.9]} intensity={0.5} color="#FFE9B0" distance={4} />
      <pointLight position={[-0.85, 1.9, 0.9]} intensity={0.7} color="#FFE9B0" distance={4} />
      <pointLight position={[-0.85, 1.35, 0.6]} intensity={0.45} color="#F5C868" distance={3.5} />
      <pointLight position={[2.3, 1.9, 1.9]} intensity={0.9} color="#F5C868" distance={6} />
      <pointLight position={[1.75, 1.55, 1.5]} intensity={0.7} color="#FFE9B0" distance={3.5} />
      <pointLight position={[0.7, 1.4, 1.2]} intensity={0.3} color="#bfe6ff" distance={4} />
      {/* rim dingin dari belakang-kanan — memisahkan dino & blob dari latar gelap */}
      <pointLight position={[3.4, 2.4, -1.6]} intensity={0.7} color="#8FA8D8" distance={10} />
      <pointLight position={[-3.6, 2.2, -1.8]} intensity={0.5} color="#8FA8D8" distance={10} />

      {/* penyetel realisme ruangan: exposure + flag bayangan pada mesh solid */}
      <Realism exposure={1.16} shadows />
    </group>
  )
}
