'use client'

/**
 * FAREWELL — environmental backfill per-world.
 * Menambah lapisan lingkungan latar yang ringan agar setiap dunia terasa
 * memiliki ruang yang utuh, bukan hanya objek utama di tengah panggung.
 * Semua detail memakai geometri low-poly sederhana dan tanpa texture eksternal.
 */

import * as THREE from 'three'

export type EnvironmentWorld = 'sakura' | 'ocean' | 'ancient' | 'forest' | 'library' | 'lab'

function FarSakuraTree({ x, z, scale = 1 }: { x: number; z: number; scale?: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 1.05, 0]} castShadow={false}>
        <cylinderGeometry args={[0.12, 0.19, 2.1, 7]} />
        <meshStandardMaterial color="#725044" roughness={1} />
      </mesh>
      <mesh position={[-0.34, 2.25, 0.05]} scale={[0.84, 0.68, 0.78]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#C98FA7" roughness={0.94} />
      </mesh>
      <mesh position={[0.34, 2.47, -0.12]} scale={[0.78, 0.72, 0.72]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#E3A8B9" roughness={0.94} />
      </mesh>
      <mesh position={[0.02, 2.88, 0.08]} scale={[0.62, 0.58, 0.66]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#F0C0CC" roughness={0.94} />
      </mesh>
    </group>
  )
}

function SakuraEnvironment({ isMobile }: { isMobile: boolean }) {
  return (
    <group>
      {/* Bukit jauh menutup garis horizon taman. */}
      <mesh position={[-9.2, -1.25, -12.5]} scale={[6.8, 1.75, 3.1]}>
        <sphereGeometry args={[1, 18, 10]} />
        <meshStandardMaterial color="#806A7B" roughness={1} />
      </mesh>
      <mesh position={[0.2, -1.5, -15.2]} scale={[8.4, 1.9, 3.4]}>
        <sphereGeometry args={[1, 18, 10]} />
        <meshStandardMaterial color="#927182" roughness={1} />
      </mesh>
      <mesh position={[10.4, -1.3, -12.8]} scale={[6.1, 1.55, 3.0]}>
        <sphereGeometry args={[1, 18, 10]} />
        <meshStandardMaterial color="#786477" roughness={1} />
      </mesh>
      <FarSakuraTree x={-6.1} z={-7.7} scale={0.62} />
      <FarSakuraTree x={6.0} z={-8.4} scale={0.66} />
      {!isMobile && <FarSakuraTree x={0.2} z={-11.0} scale={0.46} />}
    </group>
  )
}

function OceanEnvironment({ isMobile }: { isMobile: boolean }) {
  const reefs = [
    { x: -9.2, y: 0.25, z: -9.5, s: [2.4, 2.8, 1.7] as [number, number, number] },
    { x: 8.8, y: 0.1, z: -10.5, s: [2.8, 2.2, 1.8] as [number, number, number] },
    { x: 0.4, y: 0.2, z: -15.0, s: [3.5, 2.1, 2.0] as [number, number, number] },
  ]
  return (
    <group>
      {reefs.slice(0, isMobile ? 2 : reefs.length).map((reef, index) => (
        <group key={index} position={[reef.x, reef.y, reef.z]}>
          <mesh scale={reef.s}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color={index === 1 ? '#1C6264' : '#20565C'} roughness={0.95} flatShading />
          </mesh>
          <mesh position={[-0.65, 1.0, 0.1]} rotation={[0, 0, -0.16]} scale={[0.34, 1.1, 0.34]}>
            <coneGeometry args={[1, 1, 6]} />
            <meshStandardMaterial color="#3A9A8D" roughness={0.8} />
          </mesh>
          <mesh position={[0.55, 0.78, -0.15]} rotation={[0, 0, 0.18]} scale={[0.28, 0.82, 0.28]}>
            <coneGeometry args={[1, 1, 6]} />
            <meshStandardMaterial color="#E78D79" roughness={0.8} />
          </mesh>
          <mesh position={[0.08, 1.25, 0.38]} scale={[0.52, 0.42, 0.52]}>
            <sphereGeometry args={[1, 9, 7]} />
            <meshStandardMaterial color="#70BDB0" roughness={0.88} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function AncientEnvironment({ isMobile }: { isMobile: boolean }) {
  const outcrops = [
    [-16, 1.1, -15, 2.8, 5.4, 2.7],
    [15, 0.5, -18, 3.4, 4.6, 3.1],
    [-19, 0.7, 2.5, 2.6, 4.1, 2.4],
    [19, 0.6, 4.0, 3.0, 4.5, 2.9],
  ] as const
  return (
    <group>
      {outcrops.slice(0, isMobile ? 3 : outcrops.length).map(([x, y, z, sx, sy, sz], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh scale={[sx, sy, sz]} rotation={[0.08 * i, 0.13 * i, 0]}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={i % 2 ? '#55402F' : '#68503A'} roughness={1} flatShading />
          </mesh>
          <mesh position={[0.28, sy * 0.62, -0.12]} scale={[sx * 0.42, sy * 0.7, sz * 0.48]}>
            <coneGeometry args={[1, 1, 6]} />
            <meshStandardMaterial color="#79543A" roughness={1} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function PineBackdrop({ x, z, scale = 1 }: { x: number; z: number; scale?: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.13, 0.2, 2.6, 7]} />
        <meshStandardMaterial color="#59452F" roughness={1} />
      </mesh>
      <mesh position={[0, 2.4, 0]}>
        <coneGeometry args={[1.15, 2.25, 7]} />
        <meshStandardMaterial color="#315B3C" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 3.25, 0]}>
        <coneGeometry args={[0.82, 1.9, 7]} />
        <meshStandardMaterial color="#3E7047" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 4.0, 0]}>
        <coneGeometry args={[0.48, 1.35, 7]} />
        <meshStandardMaterial color="#56834C" roughness={1} flatShading />
      </mesh>
    </group>
  )
}

function ForestEnvironment({ isMobile }: { isMobile: boolean }) {
  const trees = [
    [-8.0, -8.2, 1.15], [8.0, -8.4, 1.1], [-9.3, -2.2, 0.88],
    [9.4, 1.0, 0.92], [-7.4, 7.2, 0.84], [7.8, 8.2, 0.8],
  ] as const
  return (
    <group>
      {trees.slice(0, isMobile ? 4 : trees.length).map(([x, z, scale], i) => <PineBackdrop key={i} x={x} z={z} scale={scale} />)}
      <mesh position={[0, 7.0, -8.6]} scale={[8.5, 1.7, 3.0]}>
        <sphereGeometry args={[1, 14, 8]} />
        <meshStandardMaterial color="#294D38" roughness={1} />
      </mesh>
    </group>
  )
}

function LibraryEnvironment({ isMobile }: { isMobile: boolean }) {
  const rafters = isMobile ? [-3.5, 3.5] : [-3.5, 0, 3.5]
  const crossBeams = isMobile ? [-4.6, 6.5] : [-4.6, 1.0, 6.5, 11.0]
  return (
    <group>
      {/* Balok plafon membuat ruang perpustakaan terasa lebih berarsitektur. */}
      {rafters.map((x) => (
        <mesh key={`r-${x}`} position={[x, 6.42, 1.8]}>
          <boxGeometry args={[0.18, 0.18, 25]} />
          <meshStandardMaterial color="#5B3C2B" roughness={0.8} />
        </mesh>
      ))}
      {crossBeams.map((z) => (
        <mesh key={`c-${z}`} position={[0, 6.48, z]}>
          <boxGeometry args={[8.55, 0.16, 0.2]} />
          <meshStandardMaterial color="#79543A" roughness={0.82} />
        </mesh>
      ))}
      {/* Lampu gantung kecil di tengah ruang. */}
      <group position={[0, 5.55, -0.4]}>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.8, 8]} />
          <meshStandardMaterial color="#8D6A3F" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.06, 0]}>
          <sphereGeometry args={[0.2, 12, 8]} />
          <meshStandardMaterial color="#EBC77C" emissive="#D99C45" emissiveIntensity={1.35} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <coneGeometry args={[0.42, 0.24, 12, 1, true]} />
          <meshStandardMaterial color="#936C3F" metalness={0.48} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        <pointLight color="#FFD58B" intensity={3.5} distance={7} decay={2} />
      </group>
    </group>
  )
}

function ServerRack({ x, z, accent }: { x: number; z: number; accent: string }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.9, 0]}>
        <boxGeometry args={[1.05, 3.8, 0.86]} />
        <meshStandardMaterial color="#101E2B" metalness={0.64} roughness={0.42} />
      </mesh>
      {[0.72, 1.75, 2.78].map((y) => (
        <mesh key={y} position={[0, y, 0.45]}>
          <boxGeometry args={[0.78, 0.06, 0.025]} />
          <meshStandardMaterial color="#203748" metalness={0.55} roughness={0.36} emissive={accent} emissiveIntensity={0.12} />
        </mesh>
      ))}
      <mesh position={[0, 1.9, 0.47]}>
        <boxGeometry args={[0.035, 3.45, 0.035]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
    </group>
  )
}

function LabEnvironment({ accent, isMobile }: { accent: string; isMobile: boolean }) {
  return (
    <group>
      <ServerRack x={-10.05} z={-5.8} accent={accent} />
      <ServerRack x={10.05} z={-5.8} accent={accent} />
      {!isMobile && <ServerRack x={-10.05} z={-0.5} accent={accent} />}
      {!isMobile && <ServerRack x={10.05} z={-0.5} accent={accent} />}
      <mesh position={[0, 8.8, -3.8]}>
        <boxGeometry args={[21, 0.18, 0.18]} />
        <meshStandardMaterial color="#152B3A" metalness={0.65} roughness={0.4} />
      </mesh>
      <mesh position={[0, 8.8, -3.8]}>
        <boxGeometry args={[18.5, 0.035, 0.035]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
    </group>
  )
}

export default function WorldEnvironment({
  world,
  isMobile,
  accent = '#5FE2D0',
}: {
  world: EnvironmentWorld
  isMobile: boolean
  accent?: string
}) {
  // Untuk mobile, latar tetap ada tetapi detailnya diringankan.
  switch (world) {
    case 'sakura':
      return <SakuraEnvironment isMobile={isMobile} />
    case 'ocean':
      return <OceanEnvironment isMobile={isMobile} />
    case 'ancient':
      return <AncientEnvironment isMobile={isMobile} />
    case 'forest':
      return <ForestEnvironment isMobile={isMobile} />
    case 'library':
      return <LibraryEnvironment isMobile={isMobile} />
    case 'lab':
      return <LabEnvironment accent={accent} isMobile={isMobile} />
    default:
      return null
  }
}
