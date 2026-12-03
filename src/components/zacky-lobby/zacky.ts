/**
 * FAREWELL — Lobby Zacky: karakter Zacky (rig prosedural, tanpa GLB).
 * (Port dari modul Vite "zacky-kominfo-lobby" ke dalam Next.js FAREWELL.)
 */

import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Stylised likeness: rambut hitam panjang berpisah, kacamata hitam besar
// rounded-square, kaos hitam, choker bergelombang, celana cargo, sepatu putih,
// jam tangan, tas punggung coklat, plus pedang di tangan kanan (serangan klik).
const M: Record<string, THREE.Material> = {
  skin: new THREE.MeshStandardMaterial({ color: 0xc98f76, roughness: 0.84 }),
  skinLight: new THREE.MeshStandardMaterial({ color: 0xe5ad91, roughness: 0.82 }),
  skinShade: new THREE.MeshStandardMaterial({ color: 0xa96f5d, roughness: 0.92 }),
  lips: new THREE.MeshStandardMaterial({ color: 0x965e59, roughness: 0.86 }),
  stubble: new THREE.MeshStandardMaterial({ color: 0x51403a, roughness: 0.95 }),
  hair: new THREE.MeshStandardMaterial({ color: 0x171719, roughness: 0.94 }),
  hairLight: new THREE.MeshStandardMaterial({ color: 0x302c2d, roughness: 0.92 }),
  hairDark: new THREE.MeshStandardMaterial({ color: 0x0e0f12, roughness: 0.96 }),
  shirt: new THREE.MeshStandardMaterial({ color: 0x101113, roughness: 0.88 }),
  shirtFold: new THREE.MeshStandardMaterial({ color: 0x252629, roughness: 0.9 }),
  pants: new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.9 }),
  pantsFold: new THREE.MeshStandardMaterial({ color: 0x303337, roughness: 0.92 }),
  shoe: new THREE.MeshStandardMaterial({ color: 0xe7e5df, roughness: 0.84 }),
  sole: new THREE.MeshStandardMaterial({ color: 0x9b9b98, roughness: 0.95 }),
  black: new THREE.MeshStandardMaterial({ color: 0x08090b, metalness: 0.2, roughness: 0.3 }),
  lens: new THREE.MeshPhysicalMaterial({ color: 0x9ac6dc, transparent: true, opacity: 0.12, roughness: 0.12, metalness: 0.08, depthWrite: false }),
  eyeWhite: new THREE.MeshStandardMaterial({ color: 0xf3eee6, roughness: 0.7 }),
  eye: new THREE.MeshStandardMaterial({ color: 0x241b18, roughness: 0.48 }),
  eyeShine: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  white: new THREE.MeshStandardMaterial({ color: 0xf4f1e9, roughness: 0.8 }),
  watchFace: new THREE.MeshStandardMaterial({ color: 0x9eaeb5, metalness: 0.55, roughness: 0.28 }),
  bag: new THREE.MeshStandardMaterial({ color: 0x6f4127, roughness: 0.88 }),
  bagLight: new THREE.MeshStandardMaterial({ color: 0x9a623b, roughness: 0.86 }),
  swordSteel: new THREE.MeshStandardMaterial({ color: 0xb9d2dc, metalness: 0.82, roughness: 0.2 }),
  swordEdge: new THREE.MeshStandardMaterial({ color: 0xe8f8ff, metalness: 0.9, roughness: 0.16 }),
  swordGold: new THREE.MeshStandardMaterial({ color: 0xc58b3b, metalness: 0.72, roughness: 0.28 }),
  swordGrip: new THREE.MeshStandardMaterial({ color: 0x252027, roughness: 0.82 }),
}

type Parent = THREE.Object3D

function makeBox(parent: Parent, w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number, opts: { radius?: number; rotation?: [number, number, number]; cast?: boolean } = {}) {
  const r = Math.min(opts.radius ?? 0.035, w * 0.24, h * 0.24, d * 0.24)
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), material)
  m.position.set(x, y, z)
  if (opts.rotation) m.rotation.set(...opts.rotation)
  m.castShadow = opts.cast ?? true
  m.receiveShadow = true
  parent.add(m)
  return m
}
function ellipsoid(parent: Parent, rx: number, ry: number, rz: number, material: THREE.Material, x: number, y: number, z: number, seg = 12) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.max(8, Math.round(seg * 0.7))), material)
  m.scale.set(rx, ry, rz); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m
}
function capsule(parent: Parent, radius: number, length: number, material: THREE.Material, x: number, y: number, z: number, rotation: [number, number, number] = [0, 0, 0]) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 8), material)
  m.position.set(x, y, z); m.rotation.set(...rotation); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m
}
function addTube(parent: Parent, points: number[][], radius: number, material: THREE.Material, segments = 24) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...(p as [number, number, number]))))
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, segments, radius, 5, false), material)
  mesh.castShadow = true; parent.add(mesh); return mesh
}
function canvasLabel(text: string, color = '#f4f1e9') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128
  const ctx = c.getContext('2d')!; ctx.clearRect(0, 0, 256, 128)
  ctx.fillStyle = color; ctx.font = 'bold 60px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 128, 64)
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return tex
}

function addGlasses(head: Parent) {
  const frontZ = 0.198
  for (const side of [-1, 1]) {
    const x = side * 0.122
    const w = 0.232, h = 0.176, t = 0.026
    makeBox(head, w, t, 0.026, M.black, x, 0.13, frontZ, { radius: 0.012 })
    makeBox(head, w, t, 0.026, M.black, x, -0.025, frontZ, { radius: 0.012 })
    makeBox(head, t, h, 0.026, M.black, x - w / 2, 0.052, frontZ, { radius: 0.012 })
    makeBox(head, t, h, 0.026, M.black, x + w / 2, 0.052, frontZ, { radius: 0.012 })
    makeBox(head, w - 0.055, h - 0.05, 0.009, M.lens, x, 0.052, frontZ + 0.014, { radius: 0.035, cast: false })
    makeBox(head, 0.14, 0.022, 0.022, M.black, x + side * 0.12, 0.052, 0.075, { radius: 0.009 })
    ellipsoid(head, 0.014, 0.014, 0.014, M.eyeShine, x - 0.055, 0.105, frontZ + 0.028, 6)
  }
  makeBox(head, 0.055, 0.025, 0.025, M.black, 0, 0.052, frontZ + 0.003, { radius: 0.01 })
}

function addHair(head: Parent) {
  ellipsoid(head, 0.267, 0.285, 0.225, M.hair, 0, 0.205, -0.065, 14)
  ellipsoid(head, 0.249, 0.125, 0.205, M.hairLight, 0.015, 0.345, -0.015, 12)
  const fringe = [
    [-0.205, 0.11, 0.145, 0.085, 0.205, 0.09, 0.20],
    [-0.125, 0.19, 0.165, 0.085, 0.175, 0.08, 0.12],
    [-0.035, 0.215, 0.17, 0.085, 0.155, 0.075, 0.03],
    [0.075, 0.205, 0.16, 0.085, 0.165, 0.075, -0.10],
    [0.17, 0.16, 0.13, 0.08, 0.19, 0.07, -0.22],
  ]
  for (let i = 0; i < fringe.length; i++) {
    const [x, y, z, rx, ry, rz, tilt] = fringe[i]
    const lock = ellipsoid(head, rx, ry, rz, i % 2 ? M.hairLight : M.hair, x, y, z, 10)
    lock.rotation.z = tilt
  }
  for (const side of [-1, 1]) {
    const lock = ellipsoid(head, 0.082, 0.255, 0.105, M.hair, side * 0.235, -0.055, 0.012, 10)
    lock.rotation.z = side * -0.08
    const tip = ellipsoid(head, 0.063, 0.14, 0.085, M.hairLight, side * 0.218, -0.235, 0.045, 9)
    tip.rotation.z = side * 0.18
    ellipsoid(head, 0.07, 0.17, 0.085, M.hairDark, side * 0.20, -0.02, -0.165, 9)
  }
  for (let i = 0; i < 6; i++) {
    const x = -0.205 + i * 0.082
    const tuft = ellipsoid(head, 0.075, 0.16 + (i % 2) * 0.035, 0.09, i % 2 ? M.hair : M.hairLight, x, -0.15, -0.165, 8)
    tuft.rotation.z = (i - 2.5) * 0.08
  }
  for (let i = 0; i < 4; i++) {
    const x = -0.18 + i * 0.105
    addTube(head, [[x - 0.035, 0.39 - Math.abs(x) * 0.15, -0.005], [x, 0.43 - Math.abs(x) * 0.13, 0.045], [x + 0.055, 0.34, 0.10]], 0.009, M.hairLight, 10)
  }
}

function addFace(head: Parent) {
  ellipsoid(head, 0.238, 0.302, 0.186, M.skin, 0, 0.0, 0.005, 14)
  ellipsoid(head, 0.090, 0.10, 0.055, M.skinLight, -0.13, -0.06, 0.125, 10)
  ellipsoid(head, 0.090, 0.10, 0.055, M.skinLight, 0.13, -0.06, 0.125, 10)
  for (const s of [-1, 1]) {
    ellipsoid(head, 0.047, 0.068, 0.035, M.skin, s * 0.235, -0.012, -0.005, 8)
    ellipsoid(head, 0.020, 0.035, 0.012, M.skinShade, s * 0.248, -0.01, 0.025, 7)
    const brow = makeBox(head, 0.09, 0.018, 0.018, M.hairDark, s * 0.108, 0.125, 0.168, { radius: 0.008 })
    brow.rotation.z = s * 0.05
    ellipsoid(head, 0.050, 0.039, 0.025, M.eyeWhite, s * 0.105, 0.045, 0.173, 9)
    ellipsoid(head, 0.022, 0.028, 0.018, M.eye, s * 0.102, 0.042, 0.196, 8)
    ellipsoid(head, 0.008, 0.010, 0.008, M.eyeShine, s * 0.095 - 0.006, 0.055, 0.210, 6)
  }
  ellipsoid(head, 0.035, 0.052, 0.05, M.skinLight, 0, -0.045, 0.185, 9)
  ellipsoid(head, 0.026, 0.012, 0.017, M.skinShade, 0, -0.075, 0.216, 7)
  addTube(head, [[-0.055, -0.165, 0.181], [-0.02, -0.174, 0.195], [0.025, -0.174, 0.195], [0.058, -0.163, 0.18]], 0.008, M.lips, 12)
  for (const s of [-1, 1]) ellipsoid(head, 0.032, 0.009, 0.009, M.stubble, s * 0.035, -0.103, 0.185, 7)
  ellipsoid(head, 0.055, 0.018, 0.018, M.stubble, 0, -0.245, 0.142, 8)
}

function addShirtGraphic(torso: Parent) {
  const tex = canvasLabel('今日の')
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.17), mat)
  plane.position.set(0.055, 0.02, 0.195); torso.add(plane)
}

function createLeg(root: Parent, side: number, rig: Record<string, Parent>) {
  const hip = new THREE.Group(); hip.position.set(side * 0.145, 0.84, 0); root.add(hip)
  makeBox(hip, 0.25, 0.42, 0.27, M.pants, 0, -0.205, 0, { radius: 0.06 })
  makeBox(hip, 0.16, 0.18, 0.035, M.pantsFold, side * 0.105, -0.21, 0.145, { radius: 0.02 })
  makeBox(hip, 0.12, 0.018, 0.018, M.pants, side * 0.105, -0.13, 0.167, { radius: 0.006 })
  const knee = new THREE.Group(); knee.position.set(0, -0.405, 0); hip.add(knee)
  makeBox(knee, 0.235, 0.39, 0.25, M.pants, 0, -0.19, 0, { radius: 0.055 })
  makeBox(knee, 0.24, 0.07, 0.27, M.pantsFold, 0, -0.025, 0.005, { radius: 0.025 })
  makeBox(knee, 0.10, 0.11, 0.025, M.pantsFold, side * -0.07, -0.23, 0.13, { radius: 0.015 })
  const ankle = new THREE.Group(); ankle.position.set(0, -0.385, 0); knee.add(ankle)
  makeBox(ankle, 0.29, 0.15, 0.40, M.shoe, 0, -0.035, 0.09, { radius: 0.055 })
  makeBox(ankle, 0.30, 0.045, 0.41, M.sole, 0, -0.115, 0.09, { radius: 0.018 })
  for (let i = 0; i < 3; i++) makeBox(ankle, 0.09, 0.012, 0.018, M.sole, 0, -0.018 + i * 0.034, 0.286, { radius: 0.004, cast: false })
  rig[`hip${side}`] = hip; rig[`knee${side}`] = knee; rig[`ankle${side}`] = ankle
}

function createArm(root: Parent, side: number, rig: Record<string, Parent>) {
  const arm = new THREE.Group(); arm.position.set(side * 0.36, 1.30, 0); root.add(arm)
  makeBox(arm, 0.205, 0.30, 0.28, M.shirt, side * 0.008, -0.055, 0, { radius: 0.065 })
  capsule(arm, 0.082, 0.25, M.skin, side * 0.012, -0.315, 0.025, [0, 0, side * -0.035])
  ellipsoid(arm, 0.082, 0.085, 0.075, M.skinLight, side * 0.018, -0.49, 0.06, 8)
  rig[`arm${side}`] = arm
  if (side === 1) addSwordToArm(arm, rig)
  if (side === -1) {
    makeBox(arm, 0.12, 0.065, 0.13, M.black, 0.018, -0.44, 0.085, { radius: 0.022 })
    makeBox(arm, 0.075, 0.043, 0.012, M.watchFace, 0.018, -0.44, 0.153, { radius: 0.01, cast: false })
  }
}

function addBackpack(torso: Parent) {
  const bag = new THREE.Group()
  bag.position.set(0, -0.02, -0.19)
  torso.add(bag)
  makeBox(bag, 0.47, 0.57, 0.19, M.bag, 0, -0.04, -0.075, { radius: 0.075 })
  makeBox(bag, 0.39, 0.24, 0.045, M.bagLight, 0, -0.20, -0.187, { radius: 0.035 })
  makeBox(bag, 0.35, 0.045, 0.028, M.bag, 0, -0.075, -0.214, { radius: 0.012 })
  for (const side of [-1, 1]) {
    makeBox(bag, 0.055, 0.15, 0.035, M.bagLight, side * 0.18, -0.245, -0.20, { radius: 0.012 })
    makeBox(bag, 0.055, 0.06, 0.035, M.swordGold, side * 0.18, -0.05, -0.218, { radius: 0.01 })
  }
  for (const side of [-1, 1]) {
    addTube(torso, [
      [side * 0.25, -0.29, 0.15],
      [side * 0.29, -0.07, 0.17],
      [side * 0.27, 0.20, 0.16],
      [side * 0.20, 0.34, 0.10],
    ], 0.027, M.bag, 18)
    makeBox(torso, 0.075, 0.095, 0.025, M.bagLight, side * 0.27, -0.11, 0.19, { radius: 0.014 })
  }
}

function addSwordToArm(arm: Parent, rig: Record<string, Parent>) {
  const sword = new THREE.Group()
  sword.name = 'ZackySword'
  sword.position.set(0.02, -0.49, 0.12)
  sword.visible = false
  arm.add(sword)
  makeBox(sword, 0.075, 0.22, 0.075, M.swordGrip, 0, -0.035, 0.02, { radius: 0.018 })
  makeBox(sword, 0.31, 0.065, 0.10, M.swordGold, 0, -0.17, 0.02, { radius: 0.018 })
  makeBox(sword, 0.13, 0.58, 0.055, M.swordSteel, 0, -0.48, 0.025, { radius: 0.022 })
  makeBox(sword, 0.025, 0.54, 0.012, M.swordEdge, -0.048, -0.48, 0.057, { radius: 0.008, cast: false })
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 4), M.swordSteel)
  tip.position.set(0, -0.86, 0.025)
  tip.rotation.z = Math.PI
  tip.castShadow = true
  sword.add(tip)
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), M.swordGold)
  pommel.position.set(0, 0.095, 0.02); sword.add(pommel)
  rig.sword = sword
}

function addChoker(torso: Parent) {
  const points: number[][] = []
  for (let i = 0; i <= 36; i++) {
    const a = i / 36 * Math.PI * 2
    const wave = Math.sin(a * 8) * 0.008
    points.push([Math.cos(a) * (0.112 + wave), 0.414 + Math.sin(a) * 0.012 + wave, Math.sin(a) * (0.105 + wave)])
  }
  addTube(torso, points, 0.012, M.black, 48)
}

export function createZacky() {
  const root = new THREE.Group(); root.name = 'Zacky_Player'
  const rig: Record<string, Parent> = {}
  createLeg(root, -1, rig); createLeg(root, 1, rig)
  const torso = new THREE.Group(); torso.position.set(0, 1.10, 0); root.add(torso); rig.torso = torso
  makeBox(torso, 0.66, 0.68, 0.38, M.shirt, 0, 0, 0, { radius: 0.105 })
  makeBox(torso, 0.69, 0.15, 0.36, M.shirtFold, 0, 0.245, 0, { radius: 0.05 })
  makeBox(torso, 0.34, 0.055, 0.035, M.shirt, 0, -0.325, 0.18, { radius: 0.016 })
  addShirtGraphic(torso)
  addBackpack(torso)
  capsule(torso, 0.092, 0.13, M.skin, 0, 0.39, 0, [0, 0, 0])
  addChoker(torso)
  const head = new THREE.Group(); head.position.set(0, 0.64, 0.005); torso.add(head); rig.head = head
  addFace(head); addGlasses(head); addHair(head)
  createArm(root, -1, rig); createArm(root, 1, rig)
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.48, 24), new THREE.MeshBasicMaterial({ color: 0x17191c, transparent: true, opacity: 0.20, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.018; root.add(shadow); rig.shadow = shadow
  root.scale.setScalar(0.84)
  root.userData.rig = rig
  root.userData.walkTime = 0
  root.userData.sitBlend = 0
  root.userData.isSitting = false
  root.userData.attackTime = -1
  const slashMat = new THREE.MeshBasicMaterial({ color: 0x8beaff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  const slash = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.035, 7, 34, Math.PI * 1.38), slashMat)
  slash.position.set(0.20, 1.16, 0.72)
  slash.rotation.z = -0.55
  slash.visible = false
  root.add(slash)
  rig.slash = slash
  return root
}

export function beginZackyAttack(root: THREE.Group | null) {
  if (!root || root.userData.isSitting || root.userData.attackTime >= 0) return false
  root.userData.attackTime = 0
  const rig = root.userData.rig
  if (rig.sword) rig.sword.visible = true
  return true
}

export function animateZacky(root: THREE.Group, delta: number, moving: boolean, speed = 1, sitting = false) {
  const rig = root.userData.rig
  root.userData.isSitting = sitting
  root.userData.walkTime += delta * (moving ? 8.2 * speed : 1.8)
  const t = root.userData.walkTime
  const blendTarget = sitting ? 1 : 0
  root.userData.sitBlend = THREE.MathUtils.damp(root.userData.sitBlend, blendTarget, 9, delta)
  const sit = root.userData.sitBlend
  const swing = moving ? Math.sin(t) * 0.48 : Math.sin(t) * 0.018

  if (root.userData.attackTime >= 0) {
    root.userData.attackTime += delta
    if (root.userData.attackTime > 0.88) {
      root.userData.attackTime = -1
      if (rig.sword) rig.sword.visible = false
      rig.slash.visible = false
    }
  }
  const attackT = root.userData.attackTime
  const attacking = attackT >= 0
  const smooth = (v: number) => { const x = THREE.MathUtils.clamp(v, 0, 1); return x * x * (3 - 2 * x) }
  let attackArmX = 0
  if (attacking) {
    if (attackT < 0.18) attackArmX = THREE.MathUtils.lerp(0, 1.08, smooth(attackT / 0.18))
    else if (attackT < 0.39) attackArmX = THREE.MathUtils.lerp(1.08, -2.12, smooth((attackT - 0.18) / 0.21))
    else if (attackT < 0.62) attackArmX = THREE.MathUtils.lerp(-2.12, -1.05, smooth((attackT - 0.39) / 0.23))
    else attackArmX = THREE.MathUtils.lerp(-1.05, 0, smooth((attackT - 0.62) / 0.26))
  }

  for (const side of [-1, 1]) {
    const hip = rig[`hip${side}`]
    const knee = rig[`knee${side}`]
    const arm = rig[`arm${side}`]
    hip.rotation.x = THREE.MathUtils.lerp(side === -1 ? swing : -swing, -1.30, sit)
    knee.rotation.x = THREE.MathUtils.lerp(0.04 + Math.max(0, Math.sin(t + (side > 0 ? Math.PI : 0))) * 0.10, 1.30, sit)
    const baseArm = side === -1 ? -swing * 0.62 : swing * 0.62
    arm.rotation.x = THREE.MathUtils.lerp(baseArm, -0.78, sit)
    arm.rotation.z = THREE.MathUtils.lerp(side * (moving ? 0.035 : 0), side * 0.08, sit)
    if (attacking && side === 1 && !sitting) {
      arm.rotation.x = attackArmX
      arm.rotation.z = THREE.MathUtils.lerp(-0.12, 0.10, smooth(attackT / 0.88))
    }
  }
  rig.torso.position.y = 1.10 + (moving && !sitting ? Math.abs(Math.cos(t * 2)) * 0.028 : Math.sin(t * 1.25) * 0.004)
  rig.torso.rotation.x = THREE.MathUtils.lerp(0, -0.045, sit) + (attacking ? -0.07 * Math.sin(Math.min(1, attackT / 0.55) * Math.PI) : 0)
  rig.torso.rotation.y = attacking ? -0.16 * Math.sin(Math.min(1, attackT / 0.5) * Math.PI) : 0
  rig.head.rotation.y = moving && !sitting ? Math.sin(t * 0.5) * 0.035 : Math.sin(t * 0.7) * 0.012
  rig.head.rotation.x = sitting ? -0.025 : (moving ? 0.008 : Math.sin(t * 1.2) * 0.008)
  rig.shadow.material.opacity = THREE.MathUtils.lerp(0.20, 0.12, sit)

  const slashActive = attacking && attackT > 0.20 && attackT < 0.47
  rig.slash.visible = slashActive
  if (slashActive) {
    const slashIn = smooth((attackT - 0.20) / 0.07)
    const slashOut = 1 - smooth((attackT - 0.34) / 0.13)
    rig.slash.material.opacity = 0.84 * slashIn * slashOut
    const pulse = 0.72 + 0.30 * Math.sin(attackT * 28)
    rig.slash.scale.set(pulse, pulse, 1)
  }
}
