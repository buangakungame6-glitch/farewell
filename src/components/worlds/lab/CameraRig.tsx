'use client'

/**
 * FAREWELL — Lab: rig kamera.
 * Boot awal dari rendah dekat lantai, lalu bergerak lembut (damp ~1.4)
 * mengikuti chapter aktif; reducedMotion → snap langsung.
 */
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Chapter } from '@/lib/types'
import { BOOT_LOOK, BOOT_POS, viewFor } from './palette'

const LAMBDA = 1.4
const MAX_DT = 0.05

export interface CameraRigProps {
  chapter: Chapter
  reducedMotion: boolean
  isMobile: boolean
}

export default function CameraRig({ chapter, reducedMotion, isMobile }: CameraRigProps) {
  const camera = useThree((s) => s.camera)
  const pos = useRef(new THREE.Vector3(...BOOT_POS))
  const look = useRef(new THREE.Vector3(...BOOT_LOOK))
  const booted = useRef(false)

  // Boot: hanya sekali saat scene pertama kali hidup — kamera ditaruh rendah
  // dekat lantai; loop frame kemudian mendampkannya naik mundur ke view welcome.
  useEffect(() => {
    if (booted.current) return
    booted.current = true
    camera.position.set(...BOOT_POS)
    pos.current.set(...BOOT_POS)
    look.current.set(...BOOT_LOOK)
  }, [camera])

  useFrame((_, rawDelta) => {
    const view = viewFor(chapter, isMobile)
    const dt = Math.min(rawDelta, MAX_DT)
    if (reducedMotion) {
      pos.current.set(...view.pos)
      look.current.set(...view.look)
    } else {
      pos.current.set(
        THREE.MathUtils.damp(pos.current.x, view.pos[0], LAMBDA, dt),
        THREE.MathUtils.damp(pos.current.y, view.pos[1], LAMBDA, dt),
        THREE.MathUtils.damp(pos.current.z, view.pos[2], LAMBDA, dt),
      )
      look.current.set(
        THREE.MathUtils.damp(look.current.x, view.look[0], LAMBDA, dt),
        THREE.MathUtils.damp(look.current.y, view.look[1], LAMBDA, dt),
        THREE.MathUtils.damp(look.current.z, view.look[2], LAMBDA, dt),
      )
    }
    camera.position.copy(pos.current)
    camera.lookAt(look.current)
  })

  return null
}
