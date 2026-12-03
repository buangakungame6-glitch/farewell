'use client'

/**
 * FAREWELL — WORLD 05 "The Library of Memories" · arsitektur ruang.
 * Ruang lorong klasik: dua rak buku (buku InstancedMesh + instanceColor),
 * tangga bersandar, meja baca walnut + lampu banker hijau (signature),
 * jendela sore besar. Geometri & material dibagikan di level modul.
 */

import { useMemo, useRef, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { BOOK_COLORS, C, LEFT_SHELF_Z, SHELF, leftShelfToWorld, mulberry32 } from './lib'

/* ================= primitives bersama ================= */

const G_BOX = new THREE.BoxGeometry(1, 1, 1)
const G_PLANE = new THREE.PlaneGeometry(1, 1)
const G_CIRCLE = new THREE.CircleGeometry(1, 28)
const G_CYL = new THREE.CylinderGeometry(1, 1, 1, 14)
const G_CONE = new THREE.ConeGeometry(1, 1, 12)
const G_ICO = new THREE.IcosahedronGeometry(1, 1)
const G_SPHERE = new THREE.SphereGeometry(1, 20, 14)
const G_DOME = new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)
const G_TORUS = new THREE.TorusGeometry(1, 0.05, 8, 28)
const G_GLASS_RING = new THREE.TorusGeometry(0.052, 0.007, 8, 24)
const G_RING = new THREE.RingGeometry(0.93, 1, 40)

/** material animasi tunggal — dibuat sekali di modul, dimutasi dari useFrame */
const SHADE_MAT = new THREE.MeshLambertMaterial({ color: C.inkGreen, emissive: new THREE.Color('#8FD09A'), emissiveIntensity: 2.6, side: THREE.DoubleSide })
const INK_POT_MAT = new THREE.MeshLambertMaterial({ color: '#24303A' })
const GLOW_MAT = new THREE.MeshLambertMaterial({
  color: '#000000',
  emissive: new THREE.Color(C.glassWarm),
  emissiveIntensity: 3.0,
  transparent: true,
  opacity: 0.3,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  fog: false,
})

function std(color: string): THREE.MeshLambertMaterial {
  return new THREE.MeshLambertMaterial({ color })
}

const M: Record<string, THREE.Material> = {
  walnut: std(C.walnut),
  walnutDark: std('#6a5240'),
  amber: std(C.amber),
  paper: std(C.paper),
  inkGreen: std(C.inkGreen),
  brass: new THREE.MeshStandardMaterial({ color: C.brass, roughness: 0.35, metalness: 0.75 }),
  floor: std(C.floor),
  wall: std(C.wall),
  wallDeep: std('#4a3a2a'),
  rug: std('#7B4A3E'),
  bulb: new THREE.MeshLambertMaterial({ color: '#FFF3CE', emissive: new THREE.Color('#FFF3CE'), emissiveIntensity: 3.5 }),
  sconce: new THREE.MeshLambertMaterial({ color: C.amber, emissive: new THREE.Color('#FFE9B0'), emissiveIntensity: 2.8 }),
  glassHourglass: new THREE.MeshLambertMaterial({
    color: C.amber,
    emissive: new THREE.Color(C.amber),
    emissiveIntensity: 0.18,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
  }),
  amberSand: std(C.amber),
  rugRing: new THREE.MeshLambertMaterial({ color: C.amber, transparent: true, opacity: 0.45 }),
  sconceHalo: new THREE.MeshLambertMaterial({
    color: '#000000',
    emissive: new THREE.Color(C.amber),
    emissiveIntensity: 2.2,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  }),
  glass: new THREE.MeshLambertMaterial({
    color: C.amber,
    emissive: new THREE.Color('#FFE9B0'),
    emissiveIntensity: 1.7,
    transparent: true,
    opacity: 0.62,
    fog: false,
    side: THREE.DoubleSide,
  }),
  book: std('#ffffff'),
  /** hitbox tak terlihat untuk klik buku pesan */
  hit: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, color: '#000000' }),
}

/* ================= ruang: lantai, dinding, langit, lampu dinding ================= */

export function Room({ isMobile }: { isMobile: boolean }) {
  return (
    <>
      <mesh geometry={G_PLANE} material={M.floor} rotation={[-Math.PI / 2, 0, 0]} scale={[17, 26, 1]} position={[0, 0, 2]} />
      <mesh geometry={G_PLANE} material={M.wall} scale={[17, 7.4, 1]} position={[0, 3.7, -6.05]} />
      <mesh geometry={G_PLANE} material={M.wallDeep} rotation={[Math.PI / 2, 0, 0]} scale={[17, 26, 1]} position={[0, 6.7, 2]} />
      {/* dinding lorong */}
      <mesh geometry={G_PLANE} material={M.wall} rotation={[0, Math.PI / 2, 0]} scale={[8.8, 7.4, 1]} position={[-4.42, 3.7, 8.7]} />
      <mesh geometry={G_PLANE} material={M.wall} rotation={[0, -Math.PI / 2, 0]} scale={[8.8, 7.4, 1]} position={[4.42, 3.7, 8.7]} />
      {/* lampu dinding lorong */}
      {(isMobile ? [5.8] : [5.8, 10.4]).flatMap((z) =>
        ([-1, 1] as const).map((s) => (
          <group key={`${z}-${s}`} position={[s * 4.36, 3.15, z]}>
            <mesh geometry={G_BOX} material={M.brass} scale={[0.05, 0.05, 0.16]} position={[0, -0.16, 0]} />
            <mesh geometry={G_ICO} material={M.sconce} scale={[0.075, 0.09, 0.075]} />
            <mesh
              geometry={G_PLANE}
              material={M.sconceHalo}
              rotation={[0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
              scale={[0.55, 0.55, 1]}
              position={[s > 0 ? 0.12 : -0.12, 0, 0]}
            />
          </group>
        ))
      )}
    </>
  )
}

/* ================= rak buku + deret buku instanced ================= */

const BOOK_BUCKET_MATS = [
  new THREE.MeshLambertMaterial({ color: '#5B4232' }),
  new THREE.MeshLambertMaterial({ color: '#3F5D4A' }),
  new THREE.MeshLambertMaterial({ color: '#8B6A4F' }),
]


interface BookInstance {
  x: number
  y: number
  z: number
  w: number
  h: number
  th: number
  tilt: number
  color: string
}

function buildShelfBooks(left: boolean, count: number): BookInstance[] {
  const rng = mulberry32(left ? 401 : 402)
  const out: BookInstance[] = []
  for (let row = 0; row < SHELF.boards.length; row++) {
    const boardY = SHELF.boards[row]
    let x = -3.32
    while (x < 3.3 && out.length < count) {
      const w = 0.19 + rng() * 0.14
      /* zona buku pesan: baris kedua rak kiri dibiarkan kosong */
      if (left && row === 1 && x + w / 2 > -1.18 && x - w / 2 < 1.18) {
        x = 1.22
        continue
      }
      if (rng() < 0.16) {
        x += 0.1 + rng() * 0.22 /* celah kecil acak */
        continue
      }
      const h = 0.5 + rng() * 0.17
      const th = 0.055 + rng() * 0.05
      const tilt = rng() < 0.2 ? (rng() - 0.5) * 0.22 : 0
      out.push({
        x: x + w / 2,
        y: boardY + 0.035 + h / 2,
        z: 0.13 - rng() * 0.05,
        w,
        h,
        th,
        tilt,
        color: BOOK_COLORS[Math.floor(rng() * BOOK_COLORS.length)],
      })
      x += w + 0.015
    }
  }
  return out
}

const BUCKET_MAIN = ['#6B4A35', '#5B4232', '#7A5A40', '#8B6A4F']
const BUCKET_GREEN = ['#3F5D4A', '#4A6B55', '#4A6B55']
const BUCKET_LIGHT = ['#F0E6D2', '#9C4A3C', '#9C4A3C']

function bucketOf(color: string): 0 | 1 | 2 {
  if (BUCKET_GREEN.includes(color)) return 1
  if (BUCKET_LIGHT.includes(color)) return 2
  void BUCKET_MAIN
  return 0
}

/** deret buku: tiap kelompok warna di-merge jadi satu mesh (3 draw call per rak). */
function ShelfBooks({ left, isMobile }: { left: boolean; isMobile: boolean }) {
  const count = isMobile ? 16 : 28
  const geos = useMemo(() => {
    const books = buildShelfBooks(left, count)
    const buckets: [THREE.BoxGeometry[], THREE.BoxGeometry[], THREE.BoxGeometry[]] = [[], [], []]
    for (const b of books) {
      const g = new THREE.BoxGeometry(b.w, b.h, b.th)
      if (b.tilt) g.rotateZ(b.tilt)
      g.translate(b.x, b.y, b.z)
      buckets[bucketOf(b.color)].push(g)
    }
    const out: { geo: THREE.BufferGeometry | null }[] = []
    for (const parts of buckets) {
      const merged = parts.length > 0 ? mergeGeometries(parts, false) : null
      parts.forEach((g) => g.dispose())
      out.push({ geo: merged })
    }
    return out
  }, [left, count])

  useLayoutEffect(() => {
    return () => {
      geos.forEach(({ geo }) => {
        if (geo) geo.dispose()
      })
    }
  }, [geos])

  return (
    <>
      {geos.map(({ geo }, i) =>
        geo ? (
          <mesh key={i} geometry={geo} material={BOOK_BUCKET_MATS[i]} />
        ) : null
      )}
    </>
  )
}

export function Shelves({ isMobile }: { isMobile: boolean }) {
  return (
    <>
      {([-1, 1] as const).map((s) => {
        const left = s === -1
        return (
          <group key={s} position={[s * 4.4, 0, LEFT_SHELF_Z]} rotation={[0, left ? Math.PI / 2 : -Math.PI / 2, 0]}>
            <mesh geometry={G_BOX} material={M.walnutDark} scale={[SHELF.w, SHELF.h, 0.05]} position={[0, SHELF.h / 2, -0.285]} />
            {([-1, 1] as const).map((k) => (
              <mesh key={k} geometry={G_BOX} material={M.walnut} scale={[0.15, SHELF.h, SHELF.d]} position={[(k * SHELF.w) / 2, SHELF.h / 2, 0]} />
            ))}
            {SHELF.boards.map((y) => (
              <mesh key={y} geometry={G_BOX} material={M.walnut} scale={[SHELF.w - 0.28, 0.07, SHELF.d]} position={[0, y, 0]} />
            ))}
            <mesh geometry={G_BOX} material={M.walnut} scale={[SHELF.w + 0.25, 0.13, SHELF.d + 0.06]} position={[0, SHELF.h + 0.065, 0]} />
            <ShelfBooks left={left} isMobile={isMobile} />
          </group>
        )
      })}
      <ShelfDecor />
    </>
  )
}

/* ================= dekorasi atas rak: globus, jam pasir, tumpukan buku ================= */

function ShelfDecor() {
  const [gx, gz] = leftShelfToWorld(1.9, 0.05)
  /* rak kanan: rotY −π/2 → world (4.4 − z_l, 0.8 + x_l) */
  const hx = 4.4 - 0.05
  const hz = 0.8 - 1.5
  const sxL = leftShelfToWorld(2.7, 0.05)
  const sxR: [number, number] = [4.4 - 0.05, 0.8 - 2.7]
  return (
    <>
      {/* globus bola kecil */}
      <group position={[gx, 5.42, gz]}>
        <mesh geometry={G_CYL} material={M.brass} scale={[0.09, 0.03, 0.09]} position={[0, 0.015, 0]} />
        <mesh geometry={G_SPHERE} material={M.inkGreen} scale={[0.17, 0.17, 0.17]} position={[0, 0.26, 0]} />
        <mesh geometry={G_TORUS} material={M.brass} scale={[0.175, 0.175, 0.175]} position={[0, 0.26, 0]} rotation={[0, 0, 0.35]} />
        <mesh geometry={G_TORUS} material={M.brass} scale={[0.175, 0.175, 0.175]} position={[0, 0.26, 0]} rotation={[Math.PI / 2, 0, 0.35]} />
      </group>
      {/* jam pasir kerucut */}
      <group position={[hx, 5.5, hz]}>
        <mesh geometry={G_CYL} material={M.brass} scale={[0.1, 0.02, 0.1]} position={[0, 0.18, 0]} />
        <mesh geometry={G_CYL} material={M.brass} scale={[0.1, 0.02, 0.1]} position={[0, -0.18, 0]} />
        <mesh geometry={G_CONE} material={M.glassHourglass} scale={[0.085, 0.15, 0.085]} position={[0, 0.09, 0]} rotation={[Math.PI, 0, 0]} />
        <mesh geometry={G_CONE} material={M.glassHourglass} scale={[0.085, 0.15, 0.085]} position={[0, -0.09, 0]} />
        <mesh geometry={G_CONE} material={M.amberSand} scale={[0.035, 0.05, 0.035]} position={[0, -0.125, 0]} />
        {[0, 2.09, 4.19].map((a) => (
          <mesh key={a} geometry={G_CYL} material={M.brass} scale={[0.008, 0.37, 0.008]} position={[Math.cos(a) * 0.088, 0, Math.sin(a) * 0.088]} />
        ))}
      </group>
      {/* tumpukan buku di atas masing-masing rak */}
      <group position={[sxL[0], 5.42, sxL[1]]}>
        <mesh geometry={G_BOX} material={M.walnut} scale={[0.5, 0.055, 0.34]} position={[0, 0.03, 0]} rotation={[0, 0.3, 0]} />
        <mesh geometry={G_BOX} material={M.paper} scale={[0.44, 0.05, 0.3]} position={[0.02, 0.08, 0]} rotation={[0, 0.1, 0]} />
      </group>
      <group position={[sxR[0], 5.42, sxR[1]]}>
        <mesh geometry={G_BOX} material={M.paper} scale={[0.5, 0.05, 0.34]} position={[0, 0.03, 0]} rotation={[0, -0.2, 0]} />
        <mesh geometry={G_BOX} material={M.walnut} scale={[0.42, 0.05, 0.3]} position={[-0.02, 0.08, 0]} rotation={[0, -0.05, 0]} />
      </group>
    </>
  )
}

/* ================= tangga kayu bersandar ================= */

export function Ladder() {
  const rungs = Array.from({ length: 9 }, (_, i) => 0.32 + i * 0.46)
  return (
    <group position={[3.24, 0, 1.55]} rotation={[0, 0, -0.2]}>
      <group rotation={[0, Math.PI / 2, 0]}>
        {([-0.26, 0.26] as const).map((k) => (
          <mesh key={k} geometry={G_CYL} material={M.walnut} scale={[0.042, 4.3, 0.042]} position={[k, 2.15, 0]} />
        ))}
        {rungs.map((y, i) => (
          <mesh key={i} geometry={G_CYL} material={M.walnut} scale={[0.028, 0.55, 0.028]} rotation={[0, 0, Math.PI / 2]} position={[0, y, 0]} />
        ))}
      </group>
    </group>
  )
}

/* ================= meja baca + lampu banker hijau (signature) ================= */

export function Desk({ reducedMotion }: { reducedMotion: boolean }) {
  useFrame((state) => {
    if (reducedMotion) {
      SHADE_MAT.emissiveIntensity = 2.7
      return
    }
    SHADE_MAT.emissiveIntensity = 2.4 + Math.sin(state.clock.elapsedTime * 1.1) * 0.2
  })

  return (
    <group position={[1.05, 0, -2.55]} rotation={[0, -0.28, 0]}>
      {/* meja walnut */}
      <mesh geometry={G_BOX} material={M.walnut} scale={[1.75, 0.09, 0.95]} position={[0, 1.02, 0]} />
      {([[-0.76, -0.38], [0.76, -0.38], [-0.76, 0.38], [0.76, 0.38]] as const).map(([lx, lz], i) => (
        <mesh key={i} geometry={G_BOX} material={M.walnutDark} scale={[0.11, 1.0, 0.11]} position={[lx, 0.5, lz]} />
      ))}
      <mesh geometry={G_BOX} material={M.walnutDark} scale={[1.45, 0.6, 0.05]} position={[0, 0.62, 0.43]} />
      <mesh geometry={G_BOX} material={M.brass} scale={[0.5, 0.02, 0.02]} position={[-0.3, 0.78, 0.47]} />
      <mesh geometry={G_BOX} material={M.brass} scale={[0.5, 0.02, 0.02]} position={[0.3, 0.42, 0.47]} />

      {/* lampu banker hijau: base + batang + shade emissive + cahaya hangat */}
      <group position={[0.55, 1.06, 0.16]}>
        <mesh geometry={G_CYL} material={M.brass} scale={[0.16, 0.05, 0.16]} position={[0, 0.03, 0]} />
        <mesh geometry={G_CYL} material={M.brass} scale={[0.022, 0.5, 0.022]} position={[0, 0.3, 0]} />
        <mesh geometry={G_DOME} material={SHADE_MAT} scale={[0.21, 0.14, 0.17]} position={[0, 0.6, 0.02]} />
        <mesh geometry={G_SPHERE} material={M.bulb} scale={[0.045, 0.045, 0.045]} position={[0, 0.52, 0.02]} />
        <pointLight color={C.amber} intensity={14} distance={4.6} decay={2} position={[0, 0.42, 0.05]} />
      </group>

      {/* buku terbuka di meja */}
      <group position={[-0.18, 1.08, 0.02]} rotation={[0, 0.42, 0]}>
        <mesh geometry={G_BOX} material={M.paper} scale={[0.28, 0.02, 0.38]} position={[-0.14, 0.03, 0]} rotation={[0, 0, 0.14]} />
        <mesh geometry={G_BOX} material={M.paper} scale={[0.28, 0.02, 0.38]} position={[0.14, 0.03, 0]} rotation={[0, 0, -0.14]} />
        <mesh geometry={G_BOX} material={M.walnut} scale={[0.3, 0.016, 0.4]} position={[-0.15, 0.005, 0]} rotation={[0, 0, 0.14]} />
        <mesh geometry={G_BOX} material={M.walnut} scale={[0.3, 0.016, 0.4]} position={[0.15, 0.005, 0]} rotation={[0, 0, -0.14]} />
        {/* kacamata: dua torus kecil + jembatan + gagang */}
        <group position={[0.02, 0.06, 0.08]} rotation={[0, 1.25, 0]}>
          <mesh geometry={G_GLASS_RING} material={M.brass} position={[-0.062, 0, 0]} rotation={[Math.PI / 2, 0, 0]} />
          <mesh geometry={G_GLASS_RING} material={M.brass} position={[0.062, 0, 0]} rotation={[Math.PI / 2, 0, 0]} />
          <mesh geometry={G_BOX} material={M.brass} scale={[0.05, 0.008, 0.012]} position={[0, 0, 0]} />
          <mesh geometry={G_BOX} material={M.brass} scale={[0.15, 0.007, 0.007]} position={[-0.13, 0.004, -0.05]} rotation={[0, 0.5, 0]} />
          <mesh geometry={G_BOX} material={M.brass} scale={[0.15, 0.007, 0.007]} position={[0.13, 0.004, -0.05]} rotation={[0, -0.5, 0]} />
        </group>
      </group>

      {/* tinta + bulu */}
      <group position={[-0.62, 1.07, -0.18]}>
        <mesh geometry={G_CYL} material={INK_POT_MAT} scale={[0.045, 0.1, 0.045]} position={[0, 0.05, 0]} />
        <mesh geometry={G_BOX} material={M.paper} scale={[0.012, 0.3, 0.035]} position={[0.01, 0.2, 0.01]} rotation={[0, 0, 0.3]} />
      </group>
    </group>
  )
}

/* ================= jendela sore besar ================= */

export function WindowView({ reducedMotion }: { reducedMotion: boolean }) {
  useFrame((state) => {
    if (reducedMotion) return
    GLOW_MAT.opacity = 0.27 + Math.sin(state.clock.elapsedTime * 0.35) * 0.04
  })

  const paneX = [-1.44, 0, 1.44]
  const paneY = [0.76, -0.76]
  return (
    <group position={[0, 2.5, -5.94]}>
      {/* cahaya di balik kaca */}
      <mesh geometry={G_PLANE} material={GLOW_MAT} scale={[4.15, 3.05, 1]} position={[0, 0, -0.02]} />
      {/* panel transparan keemasan */}
      {paneX.flatMap((x) =>
        paneY.map((y) => <mesh key={`${x}-${y}`} geometry={G_PLANE} material={M.glass} scale={[1.36, 0.94, 1]} position={[x, y, 0]} />)
      )}
      {/* bingkai kayu + palang */}
      <mesh geometry={G_BOX} material={M.walnut} scale={[4.5, 0.18, 0.14]} position={[0, 1.6, 0]} />
      <mesh geometry={G_BOX} material={M.walnut} scale={[4.5, 0.18, 0.14]} position={[0, -1.6, 0]} />
      <mesh geometry={G_BOX} material={M.walnut} scale={[0.18, 3.38, 0.14]} position={[-2.16, 0, 0]} />
      <mesh geometry={G_BOX} material={M.walnut} scale={[0.18, 3.38, 0.14]} position={[2.16, 0, 0]} />
      <mesh geometry={G_BOX} material={M.walnut} scale={[0.07, 3.2, 0.1]} position={[-0.72, 0, 0]} />
      <mesh geometry={G_BOX} material={M.walnut} scale={[0.07, 3.2, 0.1]} position={[0.72, 0, 0]} />
      <mesh geometry={G_BOX} material={M.walnut} scale={[4.4, 0.07, 0.1]} position={[0, 0, 0]} />
      {/* ambang jendela */}
      <mesh geometry={G_BOX} material={M.walnutDark} scale={[4.7, 0.1, 0.3]} position={[0, -1.72, 0.08]} />
    </group>
  )
}

/* ================= karpet di bawah meja ================= */

export function Rug() {
  return (
    <group position={[1.0, 0.012, -1.55]}>
      <mesh geometry={G_CIRCLE} material={M.rug} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 1.05, 1]} />
      <mesh geometry={G_RING} material={M.rugRing} rotation={[-Math.PI / 2, 0, 0]} scale={[1.55, 1.0, 1]} position={[0, 0.002, 0]} />
    </group>
  )
}
