'use client'

/**
 * FAREWELL — Lab: deretan panel pesan (objek pesan interaktif) dalam busur
 * menghadap kamera. Kosong → satu panel redup "TIDAK ADA ARSIP".
 */
import { useMemo } from 'react'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import type { WorldPalette } from '@/lib/world-config'
import type { MessageDTO } from '@/lib/types'
import MessagePanel from './MessagePanel'
import { HoloFrame } from './HoloPanel'
import type { LabPartProps } from './palette'

const ARC_ORIGIN: [number, number, number] = [0, 1.95, 0.4]
const ARC_RADIUS = 3.8

export interface MessageArcProps extends LabPartProps {
  messages: MessageDTO[]
  readIds: string[]
  onOpenMessage: (id: string) => void
}

export default function MessageArc({
  palette,
  reducedMotion,
  messages,
  readIds,
  onOpenMessage,
}: MessageArcProps) {
  const layout = useMemo(() => {
    const n = messages.length
    const step = n > 1 ? Math.min(0.4, 1.55 / (n - 1)) : 0
    return messages.map((message, i) => {
      const theta = (i - (n - 1) / 2) * step
      const y = ARC_ORIGIN[1] + (i % 2 === 0 ? -0.05 : 0.07)
      return {
        message,
        index: i,
        position: [
          ARC_ORIGIN[0] + ARC_RADIUS * Math.sin(theta),
          y,
          ARC_ORIGIN[2] - ARC_RADIUS * Math.cos(theta),
        ] as [number, number, number],
        rotationY: -theta,
      }
    })
  }, [messages])

  if (layout.length === 0) {
    return (
      <EmptyPanel
        palette={palette}
        position={[ARC_ORIGIN[0], ARC_ORIGIN[1], ARC_ORIGIN[2] - ARC_RADIUS]}
      />
    )
  }

  return (
    <group>
      {layout.map(({ message, index, position, rotationY }) => (
        <MessagePanel
          key={message.id}
          palette={palette}
          reducedMotion={reducedMotion}
          message={message}
          read={readIds.includes(message.id)}
          index={index}
          position={position}
          rotationY={rotationY}
          onOpen={onOpenMessage}
        />
      ))}
    </group>
  )
}

function EmptyPanel({ palette, position }: { palette: WorldPalette; position: [number, number, number] }) {
  const W = 1.18
  const H = 0.84
  return (
    <group position={position}>
      <HoloFrame w={W} h={H} t={0.03}>
        <meshBasicMaterial color={palette.accent} transparent opacity={0.26} toneMapped={false} />
      </HoloFrame>
      <mesh>
        <planeGeometry args={[W - 0.1, H - 0.1]} />
        <meshBasicMaterial
          color={palette.paper}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <Html transform distanceFactor={7} position={[0, 0, 0.05]} pointerEvents="none">
        <span
          style={{
            color: palette.ink,
            opacity: 0.6,
            fontSize: '11px',
            letterSpacing: '0.42em',
            whiteSpace: 'nowrap',
            fontFamily: 'inherit',
            textTransform: 'uppercase',
            userSelect: 'none',
          }}
        >
          TIDAK ADA ARSIP
        </span>
      </Html>
    </group>
  )
}
