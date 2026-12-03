'use client'

/**
 * FAREWELL — Lobby Zacky: HALAMAN SEBELUM LOGIN.
 * Pengelana tiba di lobby Diskominfo. Zacky duduk di sofa dan menyapa
 * ("ak ksatria yang melindungi portal menuju FAREWELL"), lalu memberi arah:
 * HP → joystick analog; laptop → panah/WASD. Berjalanlah ke lift, buka
 * pintunya — lift adalah perantara menuju Secret Room (login FAREWELL).
 *
 * Kontrol:
 *  Laptop : WASD/panah jalan · SHIFT lari · SPASI lompat · E duduk/berdiri
 *           F buka/tutup pintu lift · klik singkat = serangan pedang.
 *  HP     : joystick analog (kiri bawah) · tombol BUKA PINTU dekat lift ·
 *           tap singkat pada layar = serangan pedang.
 * Berjalan mendekati portal lift yang terbuka → Zacky masuk sendiri →
 * transisi ke Secret Room.
 */

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { buildLobby, updateElevators } from './lobby'
import type { LobbyElevator, LobbySeat } from './lobby'
import { createZacky, animateZacky, beginZackyAttack } from './zacky'
import { DnaEngine } from '@/three-dna'

/** Dua baris dialog Zacky saat pengelana tiba (duduk di sofa). */
const DIALOGUE = [
  'Selamat datang, pengelana. Ak sudah menunggu. Ak adalah ksatria yang melindungi portal menuju portal FAREWELL.',
  'Apa? Dimana portalnya? Kalau kamu memakai HP, gerakan analog — kalau memakai laptop, gunakan panah atau WASD untuk menggerakkan ku. Berjalanlah ke lift dan buka pintunya. Lift itu perantara antara tempat ini dan Secret Room, menuju dunia yang sudah dipersiapkan untuk mu.',
]

const KBD_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift', 'e', 'f']

export default function ZackyLobby({ onEnterSecretRoom }: { onEnterSecretRoom: () => void }) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [dialogueStep, setDialogueStep] = useState(0) // 0/1 = baris dialog; 2 = selesai
  const [typed, setTyped] = useState('')
  const [nearLift, setNearLift] = useState(false)
  const [liftOpen, setLiftOpen] = useState(false)
  const [isTouch, setIsTouch] = useState(false)
  const [hint, setHint] = useState<{ kbd: string; text: string } | null>(null)
  const [phaseLabel, setPhaseLabel] = useState('MENUNGGU')

  const joyRef = useRef({ x: 0, y: 0 })
  const dialogueRef = useRef(0)
  const enterRef = useRef(false)
  const onEnterRef = useRef(onEnterSecretRoom)
  useEffect(() => {
    onEnterRef.current = onEnterSecretRoom
    // Deteksi perangkat sentuh: pointer kasar, dukungan touch API, atau jumlah
    // jari maksimal > 0. Bisa dipaksa via ?touch=1 / ?touch=0 (QA/touch-laptop).
    const forced = new URLSearchParams(window.location.search).get('touch')
    const touch =
      forced !== null
        ? forced === '1'
        : window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window || navigator.maxTouchPoints > 0
    setIsTouch(touch)
  }, [onEnterSecretRoom])
  useEffect(() => { dialogueRef.current = dialogueStep }, [dialogueStep])

  /** API imperatif yang diset oleh efek three.js (tombol HP memanggil ini). */
  const apiRef = useRef<{ toggleLift: () => void }>({ toggleLift: () => {} })

  // ── Mesin three.js lobby ────────────────────────────────────────────────
  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()

    const camera = new THREE.PerspectiveCamera(38, mount.clientWidth / mount.clientHeight, 0.1, 100)
    camera.position.set(19.5, 18.2, 22.5)

    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap // depth texture PCF → bisa disampling SSAO pipeline
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    /* DNA visual golden-dna — pengganti pencahayaan lama:
       profil lobbyWarm (matahari sore hangat berbayang + hemisphere + IBL dari
       langit + kabut aerial halus di kedalaman ruang) + pipeline post lengkap
       (SSAO sudut ruang, bloom portal & lampu, grade film ACES/AgX, vignette,
       grain). Semua internal ZackyLobby lainnya tidak tersentuh. */
    const dna = new DnaEngine(renderer, scene, {
      profile: 'lobbyWarm',
      sky: false,
      quality: window.matchMedia('(pointer: coarse)').matches ? 'mobile' : 'desktop',
      shadowRadius: 16,
    })
    dna.setSize(mount.clientWidth * renderer.getPixelRatio(), mount.clientHeight * renderer.getPixelRatio())
    dna.captureEnv()

    // Lampu lanjut pelengkap (rim aksen jendela kaca) — porsi kecil di atas DNA.
    const fill = new THREE.DirectionalLight(0x9bc9ff, 0.5); fill.position.set(9, 9, -8); scene.add(fill)

    const { obstacles, bounds, seats, elevators } = buildLobby(scene)

    const zacky = createZacky()
    // Zacky MULAI DUDUK di sofa kanan lounge.
    const startSeat = seats[1]
    let isSitting = true
    let activeSeat: LobbySeat | null = startSeat
    zacky.position.copy(startSeat.position)
    zacky.rotation.y = startSeat.yaw
    scene.add(zacky)
    // Handle debug (dev/QA): posisi & status Zacky bisa dibaca dari console.
    ;(window as unknown as Record<string, unknown>).__zackyLobby = {
      get zacky() { return zacky },
      get elevators() { return elevators },
      get isSitting() { return isSitting },
    }

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.065
    controls.target.set(startSeat.position.x, 0.95, startSeat.position.z + 0.2)
    controls.minDistance = 7.5
    controls.maxDistance = 32
    controls.minPolarAngle = 0.30
    controls.maxPolarAngle = 1.34
    controls.maxAzimuthAngle = Math.PI * 0.92
    controls.minAzimuthAngle = -Math.PI * 0.92
    controls.update()

    const pressed = new Set<string>()
    let jumpVelocity = 0
    let isJumping = false
    let currentY = 0
    let entering = false
    let enterFired = false
    let enterT = 0
    const enterTarget = new THREE.Vector3()
    let prevNearLift: boolean | null = null
    let prevLiftOpen: boolean | null = null
    let prevHintKey = ''

    function findNearbySeat(): LobbySeat | null {
      let closest: LobbySeat | null = null
      let best = Infinity
      for (const seat of seats) {
        const dx = zacky.position.x - seat.position.x
        const dz = zacky.position.z - seat.position.z
        const dist = Math.hypot(dx, dz)
        if (dist < best) { best = dist; closest = seat }
      }
      return best <= 2.3 ? closest : null
    }

    function findNearbyElevator(): LobbyElevator | null {
      let closest: LobbyElevator | null = null
      let best = Infinity
      for (const lift of elevators) {
        const dx = zacky.position.x - lift.interactPosition.x
        const dz = zacky.position.z - lift.interactPosition.z
        const dist = Math.hypot(dx, dz)
        if (dist < best) { best = dist; closest = lift }
      }
      return best <= 1.85 ? closest : null
    }

    function standUp() {
      if (activeSeat) {
        zacky.position.copy(activeSeat.standPosition)
        zacky.rotation.y = activeSeat.yaw
      }
      isSitting = false
      activeSeat = null
      currentY = 0
      pressed.clear()
    }

    function toggleLiftNearby() {
      if (isSitting) return
      const lift = findNearbyElevator()
      if (lift) {
        lift.targetOpen = !lift.targetOpen
        pressed.clear()
      }
    }
    apiRef.current.toggleLift = toggleLiftNearby

    const onKeyDown = (event: KeyboardEvent) => {
      const k = event.key.toLowerCase()
      if (KBD_KEYS.includes(k)) event.preventDefault()
      if (k === 'f' && !event.repeat && !isSitting) {
        toggleLiftNearby()
        return
      }
      if (k === 'e' && !event.repeat) {
        if (isSitting && activeSeat) { standUp(); return }
        if (!isSitting) {
          const seat = findNearbySeat()
          if (seat) {
            isSitting = true
            activeSeat = seat
            zacky.position.copy(seat.position)
            zacky.rotation.y = seat.yaw
            currentY = 0
            isJumping = false
            jumpVelocity = 0
            pressed.clear()
          }
        }
        return
      }
      pressed.add(k)
      if (k === ' ' && !isJumping && !isSitting) { jumpVelocity = 4.2; isJumping = true }
    }
    const onKeyUp = (event: KeyboardEvent) => pressed.delete(event.key.toLowerCase())
    const onBlur = () => pressed.clear()
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)

    // Klik/tap singkat (bukan drag) = serangan pedang. Drag tetap orbit kamera.
    let attackPointer: { x: number; y: number; time: number } | null = null
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      attackPointer = { x: event.clientX, y: event.clientY, time: performance.now() }
    }
    const onPointerUp = (event: PointerEvent) => {
      if (!attackPointer || event.button !== 0) return
      const dx = event.clientX - attackPointer.x
      const dy = event.clientY - attackPointer.y
      const elapsed = performance.now() - attackPointer.time
      const isClick = Math.hypot(dx, dy) < 7 && elapsed < 500
      attackPointer = null
      if (isClick && event.target === renderer.domElement && !isSitting && !entering) beginZackyAttack(zacky)
    }
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)

    const horizontalForward = new THREE.Vector3()
    const horizontalRight = new THREE.Vector3()
    const worldUp = new THREE.Vector3(0, 1, 0)
    function hitsObstacle(x: number, z: number) {
      const radius = 0.34
      if (x < bounds.minX || x > bounds.maxX || z < bounds.minZ || z > bounds.maxZ) return true
      for (const o of obstacles) {
        if (Math.abs(x - o.x) < o.hx + radius && Math.abs(z - o.z) < o.hz + radius) return true
      }
      return false
    }

    let phaseLabelCache = 'MENUNGGU'
    function updatePlayer(dt: number) {
      if (entering) {
        // Koreografi masuk lift: berjalan ke dalam portal lalu menembak transisi.
        enterT += dt
        zacky.position.lerp(enterTarget, 1 - Math.pow(0.0025, dt))
        // Putar menghadap ke dalam lift (-X) lewat jalur terpendek.
        const targetYaw = -Math.PI / 2
        let delta = ((targetYaw - zacky.rotation.y + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI
        zacky.rotation.y = zacky.rotation.y + delta * (1 - Math.pow(0.0025, dt))
        animateZacky(zacky, dt, true, 1, false)
        if (enterT > 1.15 && !enterFired) {
          enterFired = true
          enterRef.current = true
          onEnterRef.current()
        }
        return
      }

      const nearbySeat = isSitting ? null : findNearbySeat()
      const nearbyElevator = isSitting ? null : findNearbyElevator()

      // ── Sinkron UI (hanya saat berubah) ──
      const nearNow = nearbyElevator !== null
      if (nearNow !== prevNearLift) { prevNearLift = nearNow; setNearLift(nearNow) }
      const openNow = nearbyElevator ? nearbyElevator.targetOpen : false
      if (openNow !== prevLiftOpen) { prevLiftOpen = openNow; setLiftOpen(openNow) }

      let hintKey = ''
      let hintText = ''
      if (isSitting) { hintKey = 'sit'; hintText = 'E · berdiri' }
      else if (nearbyElevator) {
        hintKey = nearbyElevator.targetOpen ? 'lift-open' : 'lift-closed'
        hintText = nearbyElevator.targetOpen ? `F · tutup pintu — atau berjalan masuk ke portal lift ${nearbyElevator.index}` : `F · buka pintu lift ${nearbyElevator.index} · singkap portal`
      }
      else if (nearbySeat) { hintKey = 'seat'; hintText = 'E · duduk di sofa' }
      if (hintKey !== prevHintKey) { prevHintKey = hintKey; setHint(hintKey ? { kbd: hintKey.startsWith('sit') || hintKey === 'seat' ? 'E' : 'F', text: hintText } : null) }

      // ── Input gabungan keyboard + joystick analog ──
      const kbF = ((pressed.has('w') || pressed.has('arrowup')) ? 1 : 0) - ((pressed.has('s') || pressed.has('arrowdown')) ? 1 : 0)
      const kbS = ((pressed.has('d') || pressed.has('arrowright')) ? 1 : 0) - ((pressed.has('a') || pressed.has('arrowleft')) ? 1 : 0)
      const joy = joyRef.current
      const forwardInput = THREE.MathUtils.clamp(kbF + joy.y, -1, 1)
      const sideInput = THREE.MathUtils.clamp(kbS + joy.x, -1, 1)

      // Sedang duduk tapi pengelana mendorong masukan → berdiri otomatis.
      if (isSitting && (Math.abs(forwardInput) > 0.25 || Math.abs(sideInput) > 0.25)) standUp()

      const moving = forwardInput !== 0 || sideInput !== 0
      const sprint = pressed.has('shift') && !isSitting
      const speed = sprint ? 5.0 : 3.05
      if (moving) {
        camera.getWorldDirection(horizontalForward)
        horizontalForward.y = 0; horizontalForward.normalize()
        horizontalRight.crossVectors(horizontalForward, worldUp).normalize()
        const move = new THREE.Vector3()
          .addScaledVector(horizontalForward, forwardInput)
          .addScaledVector(horizontalRight, sideInput)
        if (move.lengthSq() > 0.0001) move.normalize()
        const nx = zacky.position.x + move.x * speed * dt
        const nz = zacky.position.z + move.z * speed * dt
        if (!hitsObstacle(nx, zacky.position.z)) zacky.position.x = nx
        if (!hitsObstacle(zacky.position.x, nz)) zacky.position.z = nz
        zacky.rotation.y = Math.atan2(move.x, move.z)
      }
      if (isJumping && !isSitting) {
        jumpVelocity -= 10.5 * dt
        currentY += jumpVelocity * dt
        if (currentY <= 0) { currentY = 0; jumpVelocity = 0; isJumping = false }
      }
      zacky.position.y = isSitting ? 0.12 : currentY
      animateZacky(zacky, dt, moving, sprint ? 1.38 : 1, isSitting)

      // "Ngomong" halus selama dialog: anggukan kepala + tangan kecil.
      const talking = dialogueRef.current < DIALOGUE.length
      const rig = zacky.userData.rig
      if (talking && rig.head) {
        const now = performance.now() / 1000
        rig.head.rotation.y = Math.sin(now * 2.2) * 0.05
        rig.head.rotation.x = -0.04 + Math.sin(now * 5.2) * 0.022
      }

      // Label fase gerak (HUD kecil).
      const attacking = zacky.userData.attackTime >= 0
      const phase = attacking ? 'MENYERANG' : isSitting ? 'DUDUK' : moving ? (sprint ? 'LARI' : 'JALAN') : (isJumping ? 'LOMPAT' : 'DIAM')
      if (phase !== phaseLabelCache) { phaseLabelCache = phase; setPhaseLabel(phase) }

      // ── Masuk portal: pintu lift terbuka + Zacky mendekat ke mulut lift ──
      for (const lift of elevators) {
        if (lift.targetOpen && lift.progress > 0.5) {
          const d = Math.hypot(zacky.position.x - (-9.35), zacky.position.z - lift.center)
          if (d < 1.35 && !entering) {
            entering = true
            enterT = 0
            enterTarget.set(-9.62, 0, lift.center)
            pressed.clear()
            joyRef.current.x = 0; joyRef.current.y = 0
          }
        }
      }
    }

    const camTarget = new THREE.Vector3()
    function updateCamera(dt: number) {
      const targetY = (isSitting ? 0.95 : 1.0) + currentY * 0.55
      camTarget.set(zacky.position.x, targetY, zacky.position.z + 0.2)
      const previousTarget = controls.target.clone()
      controls.target.lerp(camTarget, 1 - Math.pow(0.001, dt))
      camera.position.add(controls.target.clone().sub(previousTarget))
    }

    const onResize = () => {
      const w = mount.clientWidth, h = mount.clientHeight
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))
      dna.setSize(w * renderer.getPixelRatio(), h * renderer.getPixelRatio())
    }
    window.addEventListener('resize', onResize)

    let raf = 0
    let last = performance.now()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const now = performance.now()
      const dt = Math.min((now - last) / 1000, 0.04)
      last = now
      updatePlayer(dt)
      updateElevators(elevators, dt)
      updateCamera(dt)
      controls.update()
      dna.update(dt)
      dna.render(camera) // frame penuh lewat pipeline DNA (SSAO+bloom+grade)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('resize', onResize)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      controls.dispose()
      dna.dispose()
      renderer.dispose()
      if (renderer.domElement.parentElement === mount) mount.removeChild(renderer.domElement)
    }
  }, [])

  // ── Efek ketik dialog ───────────────────────────────────────────────────
  const typedDoneRef = useRef(false)
  useEffect(() => {
    if (dialogueStep >= DIALOGUE.length) return
    const full = DIALOGUE[dialogueStep]
    let i = 0
    setTyped('')
    typedDoneRef.current = false
    const iv = window.setInterval(() => {
      i += 1
      setTyped(full.slice(0, i))
      if (i >= full.length) { window.clearInterval(iv); typedDoneRef.current = true }
    }, 24)
    return () => window.clearInterval(iv)
  }, [dialogueStep])

  const fullLine = DIALOGUE[dialogueStep] ?? ''
  const dialogueDone = dialogueStep >= DIALOGUE.length

  const advanceDialogue = () => {
    if (dialogueDone) return
    if (!typedDoneRef.current) {
      typedDoneRef.current = true
      setTyped(fullLine)
      return
    }
    setDialogueStep((s) => s + 1)
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#171a22] select-none" style={{ touchAction: 'none' }}>
      {/* Kanvas three.js lobby */}
      <div ref={mountRef} className="absolute inset-0" />

      {/* Nama halaman kecil di atas */}
      <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 text-center z-20">
        <p className="font-hand text-xl text-[#F7E8C8]/80">Lobby Diskominfo</p>
        <p className="micro-label text-white/30 mt-0.5">FAREWELL · RUANG TUNGGU</p>
      </div>

      {/* Lewati intro — langsung ke Secret Room */}
      {!enterRef.current && (
        <button
          type="button"
          onClick={() => { enterRef.current = true; onEnterRef.current() }}
          className="absolute top-3 right-3 z-30 rounded-full border border-[#F0D9A8]/25 bg-[#1E1B2E]/70 backdrop-blur-sm px-4 py-1.5 micro-label text-[#F0D9A8]/70 hover:text-[#F7E8C8] hover:border-[#F0D9A8]/50 transition-colors"
        >
          LEWATI INTRO
        </button>
      )}

      {/* Dialog Zacky (dua baris pertama) */}
      {!dialogueDone && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 z-30 w-[min(620px,92vw)] ${isTouch ? 'bottom-[168px]' : 'bottom-24'}`}
          onClick={advanceDialogue}
          role="dialog"
          aria-label="Zacky berbicara"
        >
          <div className="rounded-2xl border-2 border-[#F0D9A8]/60 bg-[#1E1B2E]/90 backdrop-blur-md px-5 py-4 shadow-[0_0_36px_-8px_rgba(245,200,104,0.4)] cursor-pointer">
            <p className="micro-label text-[#F0D9A8]/80 mb-1.5">ZACKY · PENJAGA PORTAL</p>
            <p className="font-hand text-[clamp(1.05rem,2.6vw,1.35rem)] leading-relaxed text-[#F7E8C8] min-h-[3.2em]">
              {typed}
              <span className="opacity-60 animate-pulse">{typed.length < fullLine.length ? '▌' : ''}</span>
            </p>
            <div className="mt-2 flex items-center justify-between">
              <span className="micro-label text-white/25">{dialogueStep + 1} / {DIALOGUE.length}</span>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); advanceDialogue() }}
                className="rounded-full bg-[#F0D9A8]/90 text-[#1E1B2E] px-4 py-1 micro-label hover:bg-[#F7E8C8] transition-colors"
              >
                {typed.length < fullLine.length ? 'LEWATI KETIK' : 'LANJUT ▸'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Petunjuk interaksi (laptop) */}
      {!isTouch && hint && (
        <div className="absolute left-1/2 -translate-x-1/2 bottom-9 z-30 pointer-events-none">
          <div className="flex items-center gap-2.5 rounded-full border border-[#F0D9A8]/40 bg-[#1E1B2E]/90 px-4 py-2">
            <kbd className="grid place-items-center h-6 w-6 rounded-md border border-[#F0D9A8]/55 text-[#F3C56E] text-xs font-bold">{hint.kbd}</kbd>
            <span className="font-body text-xs text-white/75">{hint.text}</span>
          </div>
        </div>
      )}

      {/* Kartu kontrol (laptop, setelah dialog selesai) */}
      {!isTouch && dialogueDone && (
        <div className="absolute left-3 bottom-3 z-30 w-[212px] rounded-2xl border border-white/12 bg-[#1E1B2E]/80 backdrop-blur-md p-3.5">
          <p className="micro-label text-[#F0D9A8]/80 mb-2">KENDALI ZACKY</p>
          <div className="space-y-1.5 font-body text-[11px] text-white/60">
            <p><span className="text-[#F3C56E] font-semibold">WASD / panah</span> — berjalan</p>
            <p><span className="text-[#F3C56E] font-semibold">SHIFT</span> — lari · <span className="text-[#F3C56E] font-semibold">SPASI</span> — lompat</p>
            <p><span className="text-[#F3C56E] font-semibold">E</span> — duduk / berdiri di sofa</p>
            <p><span className="text-[#F3C56E] font-semibold">F</span> — buka pintu lift (portal)</p>
            <p><span className="text-[#F3C56E] font-semibold">KLIK singkat</span> — serangan pedang</p>
            <p className="text-white/35 pt-1 border-t border-white/10">drag — putar kamera · scroll — zoom</p>
          </div>
          <div className="mt-2.5 flex items-center justify-between font-body text-[10px] text-white/35">
            <span>{phaseLabel}</span>
            <span>masuk portal → Secret Room</span>
          </div>
        </div>
      )}

      {/* Joystick analog (HP) */}
      {isTouch && <AnalogStick onChange={(x, y) => { joyRef.current.x = x; joyRef.current.y = y }} />}

      {/* Tombol pintu lift (HP) */}
      {isTouch && nearLift && !enterRef.current && (
        <button
          type="button"
          onClick={() => apiRef.current.toggleLift()}
          className={`absolute right-4 bottom-10 z-30 h-14 px-6 rounded-full font-semibold text-sm tracking-wide transition-all active:scale-95 ${liftOpen ? 'bg-[#7EC8E3]/90 text-[#10131a]' : 'bg-[#F0D9A8]/90 text-[#1E1B2E] shadow-[0_0_28px_-6px_rgba(245,200,104,0.6)]'}`}
        >
          {liftOpen ? 'TUTUP PINTU' : 'BUKA PINTU'}
        </button>
      )}

      {/* Petunjuk masuk portal (HP) */}
      {isTouch && nearLift && liftOpen && (
        <p className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[168px] z-30 font-body text-xs text-[#8beaff]/90 text-center w-[70vw]">
          pintu terbuka — dekati cahaya portal untuk masuk
        </p>
      )}

      <p className="pointer-events-none absolute bottom-2 inset-x-0 text-center micro-label text-white/20 z-20">
        ZACKY · LOBBY SEBELUM LOGIN — DIBUAT DENGAN PERHATIAN
      </p>
    </div>
  )
}

/** Joystick analog layar sentuh: geser knob — Zacky berjalan mengikuti arah. */
function AnalogStick({ onChange }: { onChange: (x: number, y: number) => void }) {
  const baseRef = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const activeId = useRef<number | null>(null)
  const R = 44

  const handleMove = (clientX: number, clientY: number) => {
    const base = baseRef.current
    if (!base) return
    const rect = base.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let dx = clientX - cx
    let dy = clientY - cy
    const len = Math.hypot(dx, dy)
    if (len > R) { dx = (dx / len) * R; dy = (dy / len) * R }
    setKnob({ x: dx, y: dy })
    onChange(dx / R, -dy / R)
  }

  const reset = () => {
    activeId.current = null
    setKnob({ x: 0, y: 0 })
    onChange(0, 0)
  }

  return (
    <div
      ref={baseRef}
      className="absolute left-5 bottom-6 z-30 h-[116px] w-[116px] rounded-full border-2 border-[#F0D9A8]/30 bg-[#1E1B2E]/40 backdrop-blur-sm touch-none"
      style={{ touchAction: 'none' }}
      onPointerDown={(e) => {
        activeId.current = e.pointerId
        ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
        handleMove(e.clientX, e.clientY)
      }}
      onPointerMove={(e) => {
        if (activeId.current === e.pointerId) handleMove(e.clientX, e.clientY)
      }}
      onPointerUp={(e) => { if (activeId.current === e.pointerId) reset() }}
      onPointerCancel={(e) => { if (activeId.current === e.pointerId) reset() }}
      role="application"
      aria-label="Joystick analog untuk berjalan"
    >
      <div className="absolute inset-0 grid place-items-center pointer-events-none">
        <div className="h-1.5 w-1.5 rounded-full bg-[#F0D9A8]/25" />
      </div>
      <div
        className="absolute left-1/2 top-1/2 h-[52px] w-[52px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F0D9A8]/85 shadow-[0_0_20px_-2px_rgba(245,200,104,0.7)] pointer-events-none"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  )
}
