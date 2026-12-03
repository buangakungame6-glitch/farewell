/**
 * FAREWELL — Lobby Zacky: arsitektur lobby (dinding, lantai, lift berportal,
 * sofa, meja resepsionis, tangga). (Port dari Vite "zacky-kominfo-lobby".)
 */

import * as THREE from 'three'
import { MAT, makeDiskominfoSignTexture, makeTextTexture } from './materials'

type Parent = THREE.Object3D
type AnyMesh = THREE.Mesh<any, any>

function mesh(parent: Parent, geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, cast = true, receive = true): AnyMesh {
  const m = new THREE.Mesh(geometry, material)
  m.position.set(x, y, z)
  m.castShadow = cast
  m.receiveShadow = receive
  parent.add(m)
  return m
}
function box(parent: Parent, w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number, opts: { cast?: boolean; receive?: boolean; rotation?: [number, number, number]; bevel?: boolean } = {}): AnyMesh {
  const g = opts.bevel ? new THREE.BoxGeometry(w, h, d, 1, 1, 1) : new THREE.BoxGeometry(w, h, d)
  const m = mesh(parent, g, material, x, y, z, opts.cast ?? true, opts.receive ?? true)
  if (opts.rotation) m.rotation.set(...opts.rotation)
  return m
}
function cylinder(parent: Parent, rt: number, rb: number, h: number, material: THREE.Material, x: number, y: number, z: number, seg = 12): AnyMesh {
  return mesh(parent, new THREE.CylinderGeometry(rt, rb, h, seg), material, x, y, z)
}
function lineBox(parent: Parent, a: [number, number, number], b: [number, number, number], width: number, material: THREE.Material): AnyMesh {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b)
  const delta = end.clone().sub(start)
  const m = box(parent, width, delta.length(), width, material, ...start.clone().add(end).multiplyScalar(.5).toArray() as [number, number, number])
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize())
  return m
}

function addFloor(root: Parent) {
  box(root, 18.65, 0.38, 15.5, MAT.steelDark, -1.30, -0.24, 0)
  box(root, 2.70, 0.38, 6.15, MAT.steelDark, 9.25, -0.24, -4.55)
  box(root, 18.42, 0.06, 15.25, MAT.floor, -1.30, -0.025, 0)
  box(root, 2.55, 0.06, 5.95, MAT.floor, 9.25, -0.025, -4.55)
  const grout = new THREE.MeshStandardMaterial({ color: 0xb9b4ad, roughness: 0.9 })
  for (let x = -10.0; x <= 7.8; x += 1.25) box(root, 0.012, 0.008, 15.18, grout, x, 0.012, 0, { cast: false, receive: false })
  for (let z = -7.25; z <= 7.25; z += 1.25) box(root, 18.38, 0.008, 0.012, grout, -1.30, 0.012, z, { cast: false, receive: false })
  for (let x = 8.0; x <= 10.45; x += 1.25) box(root, 0.012, 0.008, 5.85, grout, x, 0.012, -4.55, { cast: false, receive: false })
  for (let z = -7.25; z <= -1.55; z += 1.25) box(root, 2.48, 0.008, 0.012, grout, 9.25, 0.012, z, { cast: false, receive: false })
  box(root, 18.65, 0.20, 0.10, MAT.wood, -1.30, -0.30, 7.72)
  box(root, 18.65, 0.20, 0.10, MAT.wood, -1.30, -0.30, -7.72)
  box(root, 0.10, 0.20, 15.5, MAT.wood, -10.72, -0.30, 0)
  box(root, 0.10, 0.20, 6.15, MAT.wood, 10.72, -0.30, -4.55)
  box(root, 2.65, 0.18, 8.2, MAT.black, 9.35, -2.45, 3.05, { cast: false })
}
function addWalls(root: Parent) {
  box(root, 21.5, 5.75, 0.34, MAT.wall, 0, 2.87, -7.65)
  const wallSegments = [
    { z: -5.03, d: 5.14 },
    { z: -0.30, d: 0.68 },
    { z: 4.73, d: 5.74 },
  ]
  for (const seg of wallSegments) box(root, 0.30, 5.75, seg.d, MAT.wall, -10.62, 2.87, seg.z)
  for (const z of [-1.55, 0.95]) box(root, 0.30, 2.05, 1.82, MAT.wall, -10.62, 4.72, z)
  box(root, 0.30, 5.5, 5.1, MAT.wall, 10.62, 2.75, -5.0)
  box(root, 21.2, 0.18, 0.05, MAT.woodMid, 0, 0.12, -7.43)
  for (const seg of wallSegments) box(root, 0.05, 0.18, seg.d, MAT.woodMid, -10.43, 0.12, seg.z)
  box(root, 21.1, 0.24, 0.35, MAT.wallLight, 0, 5.52, -7.36)
  box(root, 0.35, 0.24, 14.9, MAT.wallLight, -10.35, 5.52, 0)
  box(root, 21.1, 0.035, 0.06, MAT.emissiveWarm, 0, 5.38, -7.14, { cast: false })
  box(root, 0.06, 0.035, 14.6, MAT.emissiveWarm, -10.14, 5.38, 0, { cast: false })
  box(root, 19.2, 0.12, 0.10, MAT.wallLight, 0, 5.44, 6.55)
  box(root, 0.10, 0.12, 13.4, MAT.wallLight, 9.55, 5.44, 0.0)
  box(root, 19.2, 0.025, 0.035, MAT.emissiveWarm, 0, 5.35, 6.50, { cast: false })
}

function addCeilingLights(root: Parent) {
  for (let x = -7.5; x <= 7.5; x += 3.75) {
    for (const z of [-4.4, 0.0, 4.2]) {
      box(root, 0.48, 0.045, 0.48, MAT.wallLight, x, 5.30, z, { cast: false })
      box(root, 0.34, 0.018, 0.34, MAT.emissiveWarm, x, 5.265, z, { cast: false })
      const light = new THREE.PointLight(0xffd69b, 0.48, 5.8, 2)
      light.position.set(x, 5.0, z)
      root.add(light)
    }
  }
}

export interface LobbyElevator {
  index: number
  center: number
  interactPosition: THREE.Vector3
  targetOpen: boolean
  progress: number
  leftDoor: THREE.Group
  rightDoor: THREE.Group
  portal: THREE.Group
  rings: AnyMesh[]
  sparks: THREE.Group
  portalLight: THREE.PointLight
  discMat: THREE.MeshBasicMaterial
  innerMat: THREE.MeshBasicMaterial
}

function addElevators(root: Parent): LobbyElevator[] {
  const centers = [-1.55, 0.95]
  const elevators: LobbyElevator[] = []
  for (let i = 0; i < centers.length; i++) {
    const z = centers[i]
    box(root, 0.26, 3.78, 1.90, MAT.steelDark, -10.37, 1.89, z)
    box(root, 0.12, 3.52, 1.66, MAT.metal, -10.205, 1.88, z)
    box(root, 0.055, 3.42, 0.055, MAT.gold, -10.125, 1.88, z - 0.80, { cast: false })
    box(root, 0.055, 3.42, 0.055, MAT.gold, -10.125, 1.88, z + 0.80, { cast: false })
    const portal = new THREE.Group()
    portal.name = `LiftPortal_${i + 1}`
    portal.position.set(-9.99, 1.88, z)
    portal.rotation.y = Math.PI / 2
    portal.visible = false
    const discMat = new THREE.MeshBasicMaterial({ color: 0x3320a6, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
    mesh(portal, new THREE.CircleGeometry(0.69, 56), discMat, 0, 0, 0, false, false)
    const innerMat = new THREE.MeshBasicMaterial({ color: 0x19c9ec, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })
    mesh(portal, new THREE.CircleGeometry(0.48, 48), innerMat, 0, 0, 0.008, false, false)
    const ringMats = [
      new THREE.MeshStandardMaterial({ color: 0x54eaff, emissive: 0x1aa8ff, emissiveIntensity: 2.1, metalness: 0.3, roughness: 0.22 }),
      new THREE.MeshStandardMaterial({ color: 0x9b76ff, emissive: 0x5730ff, emissiveIntensity: 1.8, metalness: 0.25, roughness: 0.24 }),
      new THREE.MeshStandardMaterial({ color: 0xd7fbff, emissive: 0x54dfff, emissiveIntensity: 1.1, metalness: 0.2, roughness: 0.18 }),
    ]
    const rings: AnyMesh[] = []
    for (let r = 0; r < 3; r++) {
      const ring = mesh(portal, new THREE.TorusGeometry([0.76, 0.54, 0.34][r], [0.035, 0.026, 0.018][r], 7, 56), ringMats[r], 0, 0, 0.025 + r * 0.012, false, false)
      rings.push(ring)
    }
    const sparks = new THREE.Group()
    for (let k = 0; k < 22; k++) {
      const a = k / 22 * Math.PI * 2
      const radius = 0.80 + (k % 3) * 0.045
      const dot = mesh(sparks, new THREE.SphereGeometry(0.025 + (k % 3) * 0.006, 7, 6), ringMats[k % 3], Math.cos(a) * radius, Math.sin(a) * radius, 0.04, false, false)
      dot.userData.phase = a
    }
    portal.add(sparks)
    const portalLight = new THREE.PointLight(0x55bfff, 0, 5.2, 2)
    portalLight.position.set(0, 0, 0.48)
    portal.add(portalLight)
    root.add(portal)

    const leftDoor = new THREE.Group()
    const rightDoor = new THREE.Group()
    leftDoor.position.set(-10.105, 0, z)
    rightDoor.position.set(-10.105, 0, z)
    root.add(leftDoor, rightDoor)
    box(leftDoor, 0.052, 3.28, 0.76, MAT.metal, 0, 1.86, -0.395)
    box(rightDoor, 0.052, 3.28, 0.76, MAT.metal, 0, 1.86, 0.395)
    for (const door of [leftDoor, rightDoor]) {
      box(door, 0.012, 3.14, 0.018, MAT.wallLight, 0.031, 1.86, 0, { cast: false })
    }
    box(root, 0.25, 0.09, 1.70, MAT.steelDark, -10.23, 0.08, z, { cast: false })
    box(root, 0.25, 0.16, 1.90, MAT.steelDark, -10.33, 3.78, z)

    box(root, 0.07, 0.30, 0.56, MAT.black, -10.045, 3.98, z)
    const c = document.createElement('canvas'); c.width = 128; c.height = 64
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#0c1118'; ctx.fillRect(0, 0, 128, 64)
    ctx.fillStyle = '#f3c46c'; ctx.font = 'bold 42px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), 64, 33)
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
    const display = mesh(root, new THREE.PlaneGeometry(0.38, 0.19), new THREE.MeshBasicMaterial({ map: tex }), -9.995, 3.98, z, false, false)
    display.rotation.y = Math.PI / 2

    elevators.push({
      index: i + 1,
      center: z,
      interactPosition: new THREE.Vector3(-9.05, 0, z),
      targetOpen: false,
      progress: 0,
      leftDoor,
      rightDoor,
      portal,
      rings,
      sparks,
      portalLight,
      discMat,
      innerMat,
    })
  }

  const callZ = (centers[0] + centers[1]) / 2
  const mirror = new THREE.MeshPhysicalMaterial({ color: 0xd6e0e5, metalness: 0.82, roughness: 0.13, clearcoat: 1, clearcoatRoughness: 0.08 })
  box(root, 0.12, 1.56, 0.62, MAT.steelDark, -10.39, 1.90, callZ)
  box(root, 0.065, 1.43, 0.50, mirror, -10.305, 1.90, callZ)
  box(root, 0.012, 1.28, 0.018, MAT.white, -10.265, 1.90, callZ - 0.15, { cast: false })
  for (let i = 0; i < 2; i++) {
    const button = cylinder(root, 0.060, 0.060, 0.022, MAT.emissiveGold, -10.245, 2.18 - i * 0.34, callZ + 0.12, 16)
    button.rotation.z = Math.PI / 2
    cylinder(root, 0.034, 0.034, 0.024, MAT.black, -10.23, 2.18 - i * 0.34, callZ + 0.12, 12).rotation.z = Math.PI / 2
  }
  return elevators
}

export function updateElevators(elevators: LobbyElevator[], delta: number) {
  for (const lift of elevators) {
    const target = lift.targetOpen ? 1 : 0
    lift.progress = THREE.MathUtils.damp(lift.progress, target, 5.8, delta)
    const p = lift.progress
    lift.leftDoor.position.z = lift.center - 0.86 * p
    lift.rightDoor.position.z = lift.center + 0.86 * p
    lift.portal.visible = p > 0.025
    const reveal = THREE.MathUtils.smoothstep(p, 0.02, 0.82)
    lift.portal.scale.setScalar(reveal)
    lift.portalLight.intensity = 2.8 * reveal
    lift.discMat.opacity = 0.18 + 0.28 * reveal
    lift.innerMat.opacity = 0.12 + 0.38 * reveal
    lift.rings[0].rotation.z += delta * 0.95
    lift.rings[1].rotation.z -= delta * 1.55
    lift.rings[2].rotation.z += delta * 2.2
    lift.sparks.rotation.z -= delta * 0.7
    lift.portal.visible = reveal > 0.015
  }
}

function addGlassDoors(root: Parent) {
  for (const centerX of [-4.35, 4.35]) {
    const width = 3.55
    box(root, width, 3.65, 0.07, MAT.steelDark, centerX, 1.92, -7.38)
    for (let i = 0; i < 2; i++) {
      const x = centerX + (i - 0.5) * 1.69
      box(root, 1.59, 3.46, 0.035, MAT.glass, x, 1.92, -7.32)
      box(root, 1.59, 1.25, 0.018, MAT.glassFrost, x, 1.15, -7.285, { cast: false })
      box(root, 0.045, 0.86, 0.06, MAT.metal, x + (i === 0 ? 0.62 : -0.62), 1.82, -7.25)
    }
    box(root, width, 0.075, 0.085, MAT.metal, centerX, 3.76, -7.32)
    box(root, width, 0.075, 0.085, MAT.metal, centerX, 0.10, -7.32)
  }
}

function addFeatureWall(root: Parent) {
  box(root, 6.4, 4.85, 0.55, MAT.wood, 0, 2.62, -7.28)
  box(root, 5.62, 4.12, 0.12, MAT.woodMid, 0, 2.64, -6.96)
  for (let i = -7; i <= 7; i++) box(root, 0.075, 3.88, 0.10, MAT.gold, i * 0.22, 2.62, -6.86)
  for (const side of [-1, 1]) {
    box(root, 1.45, 3.82, 0.10, MAT.black, side * 2.05, 2.62, -6.86)
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        const x = side * 2.05 + (col - 1) * 0.43
        const y = 1.18 + row * 0.70
        const diamond = box(root, 0.26, 0.26, 0.045, MAT.gold, x, y, -6.77)
        diamond.rotation.z = Math.PI / 4
        box(root, 0.11, 0.11, 0.05, MAT.wood, x, y, -6.72)
        const ring = mesh(root, new THREE.TorusGeometry(0.105, 0.022, 5, 12, Math.PI * 1.55), MAT.gold, x + side * 0.16, y + 0.10, -6.73, true, false)
        ring.rotation.z = side * 0.7
      }
    }
  }
  // Logo sebelumnya berupa bentuk geometris abstrak. Ganti dengan lockup
  // lambang Pemprov Kalbar (AKCAYA) + identitas resmi Diskominfo.
  const signTex = makeDiskominfoSignTexture()
  mesh(
    root,
    new THREE.PlaneGeometry(4.95, 1.94),
    new THREE.MeshBasicMaterial({ map: signTex, transparent: true, depthWrite: false, toneMapped: false }),
    0,
    2.72,
    -6.73,
    false,
    false,
  )
  box(root, 1.4, 0.045, 0.05, MAT.gold, 0, 4.73, -6.73)
}

function addReceptionDesk(root: Parent) {
  box(root, 4.65, 0.98, 0.96, MAT.cream, 0, 0.62, -4.95)
  box(root, 4.80, 0.12, 1.08, MAT.gold, 0, 1.15, -4.95)
  box(root, 4.72, 0.12, 1.02, MAT.wallLight, 0, 1.23, -4.95)
  box(root, 4.35, 0.69, 0.035, MAT.woodMid, 0, 0.62, -4.445)
  box(root, 4.22, 0.57, 0.035, MAT.cream, 0, 0.62, -4.405)
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.225
    const ring = mesh(root, new THREE.TorusGeometry(0.13, 0.022, 5, 14), MAT.gold, x, 0.62, -4.372, true, false)
    ring.scale.y = 1.32
    const inner = box(root, 0.08, 0.08, 0.026, MAT.woodMid, x, 0.62, -4.365)
    inner.rotation.z = Math.PI / 4
  }
  box(root, 4.48, 0.10, 0.10, MAT.wood, 0, 0.16, -4.40)
  box(root, 1.28, 0.48, 0.10, MAT.black, 0, 1.52, -5.22)
  box(root, 1.12, 0.32, 0.035, MAT.steelDark, 0, 1.52, -5.155)
  box(root, 0.15, 0.12, 0.16, MAT.steelDark, 0, 1.26, -5.20)
  box(root, 0.62, 0.22, 0.11, MAT.wallLight, 1.55, 1.40, -5.18)
  const infoTex = makeTextTexture([{ text: 'INFORMASI', size: 42, color: '#654629', shadowBlur: 0 }], { width: 500, height: 120, startY: 62 })
  mesh(root, new THREE.PlaneGeometry(0.52, 0.13), new THREE.MeshBasicMaterial({ map: infoTex, transparent: true }), 1.55, 1.40, -5.115, false, false)
}

function addPlant(root: Parent, x: number, z: number, scale = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); root.add(g)
  cylinder(g, 0.36, 0.43, 0.56, MAT.woodMid, 0, 0.28, 0, 12)
  cylinder(g, 0.38, 0.38, 0.06, MAT.gold, 0, 0.55, 0, 12)
  cylinder(g, 0.28, 0.28, 0.05, MAT.wood, 0, 0.59, 0, 12)
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2
    const h = 0.65 + (i % 3) * 0.12
    const leaf = mesh(g, new THREE.SphereGeometry(0.12, 8, 6), i % 3 ? MAT.leaf : MAT.leafLight, Math.cos(a) * 0.18, 0.72 + h * 0.38, Math.sin(a) * 0.18, true, false)
    leaf.scale.set(0.43, h, 0.22)
    leaf.rotation.z = -Math.cos(a) * 0.5
    leaf.rotation.x = Math.sin(a) * 0.45
  }
  return g
}

export interface LobbySeat {
  position: THREE.Vector3
  yaw: number
  standPosition: THREE.Vector3
  sofa: THREE.Group
}

function addSofa(root: Parent, x: number, z: number, rotation = 0, width = 2.5): LobbySeat {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotation; root.add(g)
  box(g, width, 0.30, 0.88, MAT.sofa, 0, 0.46, 0)
  box(g, width - 0.10, 0.24, 0.76, MAT.sofaEdge, 0, 0.68, 0.04)
  box(g, width - 0.16, 0.66, 0.24, MAT.sofa, 0, 0.93, -0.31)
  box(g, 0.22, 0.62, 0.86, MAT.sofa, -width / 2 + 0.11, 0.77, 0.02)
  box(g, 0.22, 0.62, 0.86, MAT.sofa, width / 2 - 0.11, 0.77, 0.02)
  for (let i = 0; i < Math.round(width / 0.72); i++) {
    const cx = -width / 2 + 0.43 + i * 0.72
    box(g, 0.62, 0.43, 0.15, MAT.sofaEdge, cx, 0.96, -0.22)
    box(g, 0.65, 0.11, 0.62, MAT.sofaEdge, cx, 0.72, 0.04)
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cylinder(g, 0.055, 0.055, 0.18, MAT.steelDark, sx * (width / 2 - 0.18), 0.16, sz * 0.31, 8)

  const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotation)
  const seatPosition = new THREE.Vector3(x, 0.12, z).add(forward.clone().multiplyScalar(0.02))
  const standPosition = new THREE.Vector3(x, 0, z + 2.08)
  return { position: seatPosition, yaw: rotation, standPosition, sofa: g }
}

function addCoffeeTable(root: Parent, x: number, z: number) {
  const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g)
  box(g, 1.42, 0.12, 0.82, MAT.woodMid, 0, 0.63, 0)
  box(g, 1.34, 0.035, 0.74, MAT.cream, 0, 0.71, 0)
  for (const x1 of [-0.58, 0.58]) for (const z1 of [-0.30, 0.30]) box(g, 0.06, 0.58, 0.06, MAT.black, x1, 0.32, z1)
  cylinder(g, 0.13, 0.15, 0.16, MAT.wallLight, -0.28, 0.83, 0.0, 10)
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2
    const leaf = mesh(g, new THREE.SphereGeometry(0.10, 8, 6), MAT.leaf, -0.28 + Math.cos(a) * 0.09, 0.98, Math.sin(a) * 0.09, true, false)
    leaf.scale.set(0.28, 0.7, 0.24)
  }
  box(g, 0.36, 0.045, 0.26, MAT.blue, 0.34, 0.81, -0.05)
  box(g, 0.34, 0.018, 0.24, MAT.white, 0.34, 0.84, -0.05)
}

function addStairwell(root: Parent) {
  box(root, 2.12, 0.20, 8.0, MAT.black, 9.38, -2.50, 3.15, { cast: false })
  const stairMat = new THREE.MeshStandardMaterial({ color: 0x5b5148, roughness: 0.78 })
  const stairLight = new THREE.MeshStandardMaterial({ color: 0xffd18b, emissive: 0xff9f38, emissiveIntensity: 1.2 })
  for (let i = 0; i < 13; i++) {
    const z = -0.45 + i * 0.56
    const y = -0.02 - i * 0.15
    box(root, 1.75, 0.14, 0.62, stairMat, 9.35, y, z)
    box(root, 1.75, 0.025, 0.06, stairLight, 9.35, y + 0.08, z + 0.27, { cast: false, receive: false })
  }
  for (const x of [8.42, 10.28]) {
    for (let i = 0; i < 9; i++) {
      const z = -0.30 + i * 0.76
      const y = 1.05 - i * 0.15
      box(root, 0.075, 1.15, 0.075, MAT.black, x, y * 0.5 + 0.16, z)
    }
    lineBox(root, [x, 1.25, -0.55], [x, -0.06, 5.75], 0.10, MAT.black)
    lineBox(root, [x, 0.72, -0.55], [x, -0.58, 5.75], 0.055, MAT.steelDark)
  }
  for (let i = 0; i < 5; i++) box(root, 0.065, 1.16, 0.065, MAT.black, 8.44 + i * 0.42, 0.58, -0.67)
  box(root, 2.05, 0.10, 0.10, MAT.black, 9.28, 1.20, -0.67)
  box(root, 2.05, 0.05, 0.08, MAT.steelDark, 9.28, 0.67, -0.67)
  for (let i = 0; i < 3; i++) {
    const z = 1.2 + i * 1.65
    box(root, 0.10, 0.36, 0.28, MAT.wood, 10.36, 0.25 - i * 0.25, z)
    box(root, 0.035, 0.22, 0.18, MAT.emissiveWarm, 10.29, 0.25 - i * 0.25, z, { cast: false })
  }
}

function addAmbientDetails(root: Parent) {
  for (const [x, y] of [[-2.7, 3.55], [3.0, 3.55]]) {
    box(root, 0.78, 0.55, 0.08, MAT.wood, x, y, -7.40)
    box(root, 0.66, 0.43, 0.03, MAT.wallLight, x, y, -7.34)
    box(root, 0.08, 0.28, 0.02, MAT.green, x - 0.18, y, -7.31)
  }
  box(root, 1.30, 0.055, 0.72, MAT.metal, -3.4, 5.25, -1.8)
  for (let i = 0; i < 7; i++) box(root, 1.10, 0.012, 0.025, MAT.steelDark, -3.4, 5.215, -2.08 + i * 0.09, { cast: false })
  cylinder(root, 0.22, 0.22, 0.09, MAT.black, -0.45, 0.37, -5.85, 12)
  box(root, 0.50, 0.68, 0.20, MAT.sofa, -0.45, 0.78, -5.96)
}

export function buildLobby(scene: Parent) {
  const root = new THREE.Group()
  root.name = 'DiskominfoLobby'
  scene.add(root)
  addFloor(root)
  addWalls(root)
  addCeilingLights(root)
  const elevators = addElevators(root)
  addGlassDoors(root)
  addFeatureWall(root)
  addReceptionDesk(root)
  addPlant(root, -3.2, -4.25, 0.88)
  addPlant(root, 3.25, -4.25, 0.88)
  addPlant(root, 7.75, -3.25, 0.92)
  box(root, 4.05, 0.035, 3.35, MAT.wallLight, 6.20, 0.025, 1.48, { cast: false })
  const rug = box(root, 3.98, 0.035, 3.22, new THREE.MeshStandardMaterial({ color: 0x8a8178, roughness: 0.95 }), 6.20, 0.055, 1.48, { cast: false })
  void rug
  const seats = [
    addSofa(root, 5.02, 1.48, Math.PI / 2, 2.65),
    addSofa(root, 7.48, 1.48, -Math.PI / 2, 2.65),
  ]
  addCoffeeTable(root, 6.25, 1.48)
  addStairwell(root)
  addAmbientDetails(root)
  const deskGlow = new THREE.PointLight(0xffc77a, 1.0, 7, 2); deskGlow.position.set(0, 1.1, -4.0); root.add(deskGlow)
  const loungeGlow = new THREE.PointLight(0xffcc86, 0.75, 5, 2); loungeGlow.position.set(6.0, 2.5, 1.3); root.add(loungeGlow)

  const obstacles = [
    { x: 0, z: -4.95, hx: 2.48, hz: 0.66 },
    { x: -10.10, z: -1.55, hx: 0.30, hz: 0.92 },
    { x: -10.10, z: 0.95, hx: 0.30, hz: 0.92 },
    { x: 5.02, z: 1.48, hx: 0.56, hz: 1.42 },
    { x: 7.48, z: 1.48, hx: 0.56, hz: 1.42 },
    { x: 6.25, z: 1.48, hx: 0.78, hz: 0.48 },
    { x: 7.75, z: -3.25, hx: 0.48, hz: 0.48 },
    { x: 9.38, z: 3.15, hx: 1.12, hz: 4.05 },
  ]
  return { root, obstacles, seats, elevators, bounds: { minX: -9.78, maxX: 7.95, minZ: -6.65, maxZ: 7.05 } }
}
