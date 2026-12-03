'use client'

import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { mulberry32 } from './util'

/**
 * FAREWELL — World 03 "The Prehistoric Valley" (Kak Dea).
 * Tanah lembah purba: bidang planeGeometry yang di-displace jadi lembah
 * bergelombang (hijau-lumut kecoklatan), jalur batu berliku menuju gugus
 * relik, batu-batu tersebar (icosahedron), dan pinggir horizon ambar
 * (matahari senja + punggungan siluet jauh).
 */

/* ================= tinggi tanah deterministik (dipakai lintas file) ================= */

/**
 * Tinggi lembah pada (x, z): area tengah (radius < 12) rata sebagai arena,
 * makin keluar makin bergelombang — flora & gunung berapi juga memanggil
 * fungsi ini agar objek "mendarat" di tanah dengan benar.
 */
export function groundHeight(x: number, z: number): number {
  const d = Math.hypot(x, z)
  const m = THREE.MathUtils.smoothstep(d, 12, 30)
  if (m <= 0) return 0
  const n =
    Math.sin(x * 0.09 + 1.3) * Math.cos(z * 0.11 + 0.7) * 1.6 +
    Math.sin(x * 0.05 - 0.4) * 1.1 +
    Math.cos(z * 0.06 + 2.1) * 0.9 +
    Math.sin((x + z) * 0.13 + 3.2) * 0.35
  return m * (1.4 + n * 0.85)
}

/* ================= geometri & material bersama (level modul) ================= */

const G_STONE = new THREE.CylinderGeometry(1, 1, 1, 7)
const G_ROCK = new THREE.IcosahedronGeometry(1, 0)
const G_SUN = new THREE.CircleGeometry(6.2, 28)
const G_RIDGE = new THREE.SphereGeometry(1, 10, 7)

const M = {
  ground: new THREE.MeshStandardMaterial({ color: '#3F3A22', roughness: 1 }),
  stone: [
    new THREE.MeshStandardMaterial({ color: '#7A6A55', roughness: 0.95 }),
    new THREE.MeshStandardMaterial({ color: '#8A7A62', roughness: 0.95 }),
    new THREE.MeshStandardMaterial({ color: '#6E5F4C', roughness: 0.95 }),
  ],
  rock: new THREE.MeshStandardMaterial({ color: '#6E6350', roughness: 1 }),
  rockDark: new THREE.MeshStandardMaterial({ color: '#5A5140', roughness: 1 }),
  ridge: new THREE.MeshStandardMaterial({ color: '#241A0E', roughness: 1 }),
  sun: new THREE.MeshBasicMaterial({ color: '#F2A65A', fog: false, transparent: true, opacity: 0.92 }),
}

/* ================= jalur batu berliku ================= */

interface StoneSpot {
  x: number
  z: number
  r: number
  mat: number
  rot: number
  tilt: number
}

/** Jalur berliku dari dekat kamera welcome menuju gugus relik ambar. */
const WAYPOINTS: Array<[number, number]> = [
  [2.35, 9.4],
  [1.35, 6.9],
  [2.15, 4.3],
  [1.15, 1.8],
  [1.85, -0.4],
  [2.25, -1.95],
]

const STONES: StoneSpot[] = (() => {
  const rng = mulberry32(12)
  const curve = new THREE.CatmullRomCurve3(WAYPOINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)))
  const spots: StoneSpot[] = []
  const N = 23
  for (let i = 0; i < N; i++) {
    const p = curve.getPoint(i / (N - 1))
    spots.push({
      x: p.x + (rng() - 0.5) * 0.34,
      z: p.z + (rng() - 0.5) * 0.3,
      r: 0.24 + rng() * 0.17,
      mat: Math.floor(rng() * 3),
      rot: rng() * Math.PI,
      tilt: (rng() - 0.5) * 0.1,
    })
  }
  return spots
})()

/* ================= batu tersebar ================= */

interface RockSpot {
  x: number
  z: number
  y: number
  r: number
  dark: boolean
  rot: [number, number, number]
}

const ROCKS: RockSpot[] = (() => {
  const rng = mulberry32(21)
  const arr: RockSpot[] = []
  let guard = 0
  while (arr.length < 14 && guard++ < 260) {
    const a = rng() * Math.PI * 2
    const rr = 5.5 + rng() * 15
    const x = Math.cos(a) * rr
    const z = Math.sin(a) * rr
    if (Math.abs(x - 1.6) < 1.8 && z > -3 && z < 10.4) continue /* jalur batu */
    if (Math.hypot(x - 2.2, z + 1.8) < 2.5) continue /* gugus relik ambar */
    if (Math.hypot(x + 5.8, z + 10.2) < 3.2) continue /* area stegosaurus */
    if (Math.abs(z + 13.5) < 2.6 && x > -9.5 && x < 7) continue /* lajur sauropod */
    if (Math.hypot(x + 2.5, z + 26) < 13) continue /* kaki gunung berapi */
    if (Math.hypot(x - 5.4, z + 4.4) < 3.4) continue /* pakis raksasa */
    if (Math.hypot(x + 7.8, z + 6.2) < 3) continue /* pakis raksasa */
    const r = 0.28 + rng() * 0.55
    arr.push({ x, z, y: groundHeight(x, z) + r * 0.16, r, dark: rng() > 0.6, rot: [rng() * 3, rng() * 3, rng() * 3] })
  }
  return arr
})()

/* ================= punggungan siluet jauh (pinggir ambar horizon) ================= */

const RIDGES: Array<{ x: number; z: number; y: number; w: number; h: number }> = [
  { x: -38, z: -30, w: 15, h: 5.5 },
  { x: -16, z: -46, w: 20, h: 7 },
  { x: 10, z: -45, w: 17, h: 6 },
  { x: 34, z: -30, w: 14, h: 4.5 },
  { x: 46, z: -6, w: 13, h: 4 },
  { x: 42, z: 14, w: 15, h: 5 },
  { x: -44, z: 6, w: 16, h: 5.5 },
  { x: -38, z: 24, w: 18, h: 6 },
].map((d) => ({ ...d, y: groundHeight(d.x, d.z) - d.h * 0.42 }))

/* ================= komponen Terrain ================= */

interface TerrainProps {
  glowTex: THREE.Texture
  isMobile: boolean
}

export function Terrain({ glowTex, isMobile }: TerrainProps) {
  /* bidang lembah di-displace sekali di memo — pusat rata, tepi bergulir */
  const groundGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(110, 110, 55, 55)
    geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, groundHeight(pos.getX(i), pos.getZ(i)))
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
    return geo
  }, [])
  useEffect(() => () => groundGeo.dispose(), [groundGeo])

  const rockList = isMobile ? ROCKS.slice(0, 8) : ROCKS
  const ridgeList = isMobile ? RIDGES.slice(0, 5) : RIDGES

  return (
    <group>
      {/* tanah lembah bergelombang */}
      <mesh geometry={groundGeo} material={M.ground} />

      {/* jalur batu berliku menuju gugus relik */}
      {STONES.map((s, i) => (
        <mesh
          key={i}
          geometry={G_STONE}
          material={M.stone[s.mat]}
          position={[s.x, 0.045, s.z]}
          rotation={[s.tilt, s.rot, s.tilt * 0.6]}
          scale={[s.r, 0.09, s.r * (0.75 + (i % 3) * 0.12)]}
        />
      ))}

      {/* batu-batu tersebar */}
      {rockList.map((r, i) => (
        <mesh
          key={i}
          geometry={G_ROCK}
          material={r.dark ? M.rockDark : M.rock}
          position={[r.x, r.y, r.z]}
          rotation={r.rot}
          scale={[r.r, r.r * 0.62, r.r * 0.85]}
        />
      ))}

      {/* punggungan siluet jauh mengelilingi lembah */}
      {ridgeList.map((d, i) => (
        <mesh key={i} geometry={G_RIDGE} material={M.ridge} position={[d.x, d.y, d.z]} scale={[d.w, d.h, d.w * 0.7]} />
      ))}

      {/* matahari senja rendah — jangkar cahaya ambar di ujung horizon */}
      <mesh geometry={G_SUN} material={M.sun} position={[-26, 5.5, -49]} />
      <sprite position={[-26.5, 5.2, -50]} scale={[58, 34, 1]}>
        <spriteMaterial map={glowTex} color="#F2A65A" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </sprite>
      <sprite position={[-26.3, 5.6, -49.4]} scale={[26, 17, 1]}>
        <spriteMaterial map={glowTex} color="#FFC98A" transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </sprite>
      {/* pita ambar lebar menyapu horizon */}
      <sprite position={[2, 2.4, -54]} scale={[95, 11, 1]}>
        <spriteMaterial map={glowTex} color="#F2A65A" transparent opacity={0.14} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </sprite>
    </group>
  )
}
