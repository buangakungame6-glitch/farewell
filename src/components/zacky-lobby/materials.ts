/**
 * FAREWELL — Lobby Zacky: material bersama dunia lobby.
 * (Port dari modul Vite "zacky-kominfo-lobby" ke dalam Next.js FAREWELL.)
 */

import * as THREE from 'three'

export const MAT = {
  wall: new THREE.MeshStandardMaterial({ color: 0xd8d0c4, roughness: 0.88 }),
  wallLight: new THREE.MeshStandardMaterial({ color: 0xf0e9de, roughness: 0.82 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x493023, roughness: 0.72 }),
  woodMid: new THREE.MeshStandardMaterial({ color: 0x845331, roughness: 0.68 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd8a35e, metalness: 0.42, roughness: 0.38 }),
  cream: new THREE.MeshStandardMaterial({ color: 0xe4c79d, roughness: 0.62 }),
  floor: new THREE.MeshStandardMaterial({ color: 0xcfcac2, roughness: 0.28, metalness: 0.04 }),
  grout: new THREE.MeshStandardMaterial({ color: 0xaaa69f, roughness: 0.85 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x9aa1a5, metalness: 0.82, roughness: 0.24 }),
  steelDark: new THREE.MeshStandardMaterial({ color: 0x252a2e, metalness: 0.72, roughness: 0.3 }),
  black: new THREE.MeshStandardMaterial({ color: 0x101114, roughness: 0.62 }),
  sofa: new THREE.MeshStandardMaterial({ color: 0x202124, roughness: 0.84 }),
  sofaEdge: new THREE.MeshStandardMaterial({ color: 0x303136, roughness: 0.9 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x70b7b8, roughness: 0.12, metalness: 0.12, transparent: true, opacity: 0.34, transmission: 0.24, thickness: 0.08, side: THREE.DoubleSide }),
  glassFrost: new THREE.MeshStandardMaterial({ color: 0x8ec6c0, transparent: true, opacity: 0.22, roughness: 0.35 }),
  green: new THREE.MeshStandardMaterial({ color: 0x3d873d, roughness: 0.65 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x367d39, roughness: 0.7 }),
  leafLight: new THREE.MeshStandardMaterial({ color: 0x80a94b, roughness: 0.72 }),
  emissiveGold: new THREE.MeshStandardMaterial({ color: 0xffd17a, emissive: 0xffa32a, emissiveIntensity: 2.2, roughness: 0.35 }),
  emissiveWarm: new THREE.MeshStandardMaterial({ color: 0xffe0a2, emissive: 0xffb64d, emissiveIntensity: 1.4 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf5f0e8, roughness: 0.42 }),
  blue: new THREE.MeshStandardMaterial({ color: 0x1676dc, emissive: 0x06305c, emissiveIntensity: 0.18, roughness: 0.32 }),
  red: new THREE.MeshStandardMaterial({ color: 0x9c2c27, roughness: 0.6 }),
}

export function makeTextTexture(lines: Array<{ text: string; size?: number; color?: string; shadow?: string; shadowBlur?: number; weight?: number; font?: string }>, opts: { width?: number; height?: number; startY?: number; spacing?: number } = {}): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = opts.width ?? 1024
  canvas.height = opts.height ?? 512
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  lines.forEach((line, i) => {
    const y = opts.startY ?? canvas.height * 0.44
    const spacing = opts.spacing ?? 112
    ctx.font = `${line.weight ?? 800} ${line.size ?? 96}px ${line.font ?? 'Arial, sans-serif'}`
    ctx.fillStyle = line.color ?? '#1676dc'
    ctx.shadowColor = line.shadow ?? 'rgba(0,0,0,.45)'
    ctx.shadowBlur = line.shadowBlur ?? 10
    ctx.fillText(line.text, canvas.width / 2, y + i * spacing, canvas.width * 0.94)
  })
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/**
 * Lockup resmi lobby: Lambang Pemprov Kalbar (AKCAYA) + identitas Diskominfo.
 * Lambang digambar sebagai vektor di canvas agar tetap tajam di tekstur 3D,
 * tanpa bergantung pada file eksternal atau koneksi internet saat runtime.
 */
export function makeDiskominfoSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1280
  canvas.height = 500
  const ctx = canvas.getContext('2d')!
  const w = canvas.width
  const h = canvas.height

  // Canvas transparan: tidak ada panel putih di belakang tulisan Diskominfo.
  // Hanya emblem bundar Diskominfo yang mempertahankan bidang putih sebagai
  // bagian dari desain logo aslinya.
  ctx.clearRect(0, 0, w, h)

  const drawCrest = (cx: number, cy: number, size: number) => {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(size / 250, size / 250)

    // Perisai hijau lambang Kalimantan Barat.
    ctx.beginPath()
    ctx.moveTo(-88, -108)
    ctx.lineTo(88, -108)
    ctx.quadraticCurveTo(101, -104, 99, -82)
    ctx.lineTo(88, 54)
    ctx.quadraticCurveTo(55, 91, 0, 116)
    ctx.quadraticCurveTo(-55, 91, -88, 54)
    ctx.lineTo(-99, -82)
    ctx.quadraticCurveTo(-101, -104, -88, -108)
    ctx.closePath()
    ctx.fillStyle = '#2F693B'
    ctx.fill()
    ctx.lineWidth = 8
    ctx.strokeStyle = '#17271D'
    ctx.stroke()

    // Api merah di bagian atas.
    ctx.beginPath()
    ctx.moveTo(-31, -102)
    ctx.quadraticCurveTo(-40, -133, -16, -147)
    ctx.quadraticCurveTo(-20, -124, -5, -137)
    ctx.quadraticCurveTo(4, -156, 14, -141)
    ctx.quadraticCurveTo(17, -126, 30, -134)
    ctx.quadraticCurveTo(45, -112, 28, -99)
    ctx.closePath()
    ctx.fillStyle = '#C83D32'
    ctx.fill()
    ctx.strokeStyle = '#76271F'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(-5, -104)
    ctx.quadraticCurveTo(-11, -123, 1, -133)
    ctx.quadraticCurveTo(5, -117, 13, -107)
    ctx.fillStyle = '#F2B443'
    ctx.fill()

    // Padi di kiri.
    ctx.strokeStyle = '#E5C332'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(-65, 57)
    ctx.quadraticCurveTo(-94, -8, -66, -76)
    ctx.stroke()
    for (let i = 0; i < 8; i++) {
      const y = 42 - i * 14
      const x = -72 + Math.sin(i * 0.34) * 8
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(-0.68)
      ctx.fillStyle = '#F0D13D'
      ctx.beginPath()
      ctx.ellipse(-6, 0, 13, 4.6, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // Rangkaian kapas di kanan.
    ctx.strokeStyle = '#DDE4DF'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(65, 57)
    ctx.quadraticCurveTo(94, -8, 66, -76)
    ctx.stroke()
    for (let i = 0; i < 7; i++) {
      const y = 38 - i * 15
      const x = 72 - Math.sin(i * 0.34) * 8
      ctx.fillStyle = '#F3F1E8'
      ctx.beginPath()
      ctx.arc(x, y, 7, 0, Math.PI * 2)
      ctx.arc(x + 8, y - 4, 6, 0, Math.PI * 2)
      ctx.fill()
    }

    // Lambang tengah dan dua bilah bersilang.
    ctx.beginPath()
    ctx.moveTo(0, -59)
    ctx.lineTo(45, -19)
    ctx.lineTo(34, 36)
    ctx.lineTo(0, 62)
    ctx.lineTo(-34, 36)
    ctx.lineTo(-45, -19)
    ctx.closePath()
    ctx.fillStyle = '#F3F0E6'
    ctx.fill()
    ctx.strokeStyle = '#15241B'
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.strokeStyle = '#77827A'
    ctx.lineWidth = 8
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-31, 28)
    ctx.lineTo(31, -27)
    ctx.moveTo(-29, -27)
    ctx.lineTo(29, 28)
    ctx.stroke()
    ctx.strokeStyle = '#28372E'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(-38, 23)
    ctx.lineTo(37, -31)
    ctx.moveTo(-36, -32)
    ctx.lineTo(35, 23)
    ctx.stroke()

    // Pita AKCAYA.
    ctx.beginPath()
    ctx.moveTo(-80, 72)
    ctx.lineTo(-56, 77)
    ctx.lineTo(0, 88)
    ctx.lineTo(56, 77)
    ctx.lineTo(80, 72)
    ctx.lineTo(67, 101)
    ctx.lineTo(0, 108)
    ctx.lineTo(-67, 101)
    ctx.closePath()
    ctx.fillStyle = '#F4F0E6'
    ctx.fill()
    ctx.strokeStyle = '#26362A'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.fillStyle = '#26362A'
    ctx.font = 'bold 18px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('AKCAYA', 0, 91)
    ctx.restore()
  }

  // Logo dinas berbentuk lingkaran dengan simbol gelombang biru.
  // Dokumen Renstra resmi Diskominfo Kalbar menampilkan logo dinas ini
  // terpisah dari lambang Pemprov Kalbar.
  const drawDiskominfoRoundel = (cx: number, cy: number, diameter: number) => {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(diameter / 250, diameter / 250)

    ctx.beginPath()
    ctx.arc(0, 0, 116, 0, Math.PI * 2)
    ctx.fillStyle = '#FFFFFF'
    ctx.fill()
    ctx.lineWidth = 8
    ctx.strokeStyle = '#18358E'
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(0, 0, 101, 0, Math.PI * 2)
    ctx.lineWidth = 2.5
    ctx.strokeStyle = '#D6E3F2'
    ctx.stroke()

    // Tiga pita gelombang yang bertemu pada pusat spiral.
    const ribbon = (color: string, shift: number, scale: number) => {
      ctx.save()
      ctx.scale(scale, scale)
      ctx.beginPath()
      ctx.moveTo(-78, 18 + shift)
      ctx.bezierCurveTo(-106, -29 + shift, -74, -79 + shift, -22, -83 + shift)
      ctx.bezierCurveTo(25, -88 + shift, 70, -62 + shift, 76, -25 + shift)
      ctx.bezierCurveTo(48, -48 + shift, 14, -53 + shift, -15, -38 + shift)
      ctx.bezierCurveTo(-42, -24 + shift, -43, 4 + shift, -24, 20 + shift)
      ctx.bezierCurveTo(-7, 34 + shift, 15, 22 + shift, 20, 3 + shift)
      ctx.bezierCurveTo(30, 38 + shift, 2, 60 + shift, -31, 53 + shift)
      ctx.bezierCurveTo(-54, 48 + shift, -68, 36 + shift, -78, 18 + shift)
      ctx.closePath()
      ctx.fillStyle = color
      ctx.fill()
      ctx.restore()
    }
    ribbon('#101A91', 3, 1)
    ribbon('#086ED7', 7, 0.78)
    ribbon('#16B9E7', 10, 0.55)

    ctx.fillStyle = '#15358F'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '800 20px Arial, sans-serif'
    ctx.fillText('DINAS KOMINFO', 0, 76)
    ctx.font = '700 11px Arial, sans-serif'
    ctx.fillText('KALIMANTAN BARAT', 0, 91)
    ctx.restore()
  }

  // Logo Diskominfo di kiri, lambang Pemprov Kalbar (AKCAYA) di kanan.
  drawDiskominfoRoundel(155, 250, 230)
  drawCrest(385, 250, 205)

  // Pemisah identitas.
  ctx.fillStyle = '#C8A96B'
  ctx.fillRect(510, 100, 5, 300)

  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = 'rgba(0, 0, 0, 0.58)'
  ctx.shadowBlur = 9
  ctx.fillStyle = '#EAF4FF'
  ctx.font = '800 104px Arial, sans-serif'
  ctx.fillText('DISKOMINFO', 555, 185, 680)
  ctx.shadowBlur = 0
  ctx.fillStyle = '#F3E8D5'
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)'
  ctx.shadowBlur = 8
  ctx.font = '700 37px Arial, sans-serif'
  ctx.fillText('DINAS KOMUNIKASI DAN INFORMATIKA', 560, 275, 665)
  ctx.fillStyle = '#E8C98F'
  ctx.font = '700 38px Arial, sans-serif'
  ctx.fillText('PROVINSI KALIMANTAN BARAT', 560, 345, 665)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8

  // Ganti emblem placeholder kiri dengan artwork Kominfo yang dikirim pengguna.
  // Kanvas sign tetap transparan; lambang AKCAYA digambar terpisah di sisi kanan.
  const kominfoMark = new Image()
  kominfoMark.onload = () => {
    // Hapus emblem placeholder kiri, lalu tampilkan logo resmi transparan.
    ctx.clearRect(35, 110, 240, 280)
    const maxW = 232
    const maxH = 205
    const scale = Math.min(maxW / kominfoMark.naturalWidth, maxH / kominfoMark.naturalHeight)
    const drawW = kominfoMark.naturalWidth * scale
    const drawH = kominfoMark.naturalHeight * scale
    ctx.save()
    ctx.shadowColor = 'rgba(70, 180, 240, 0.32)'
    ctx.shadowBlur = 18
    ctx.drawImage(kominfoMark, 155 - drawW / 2, 250 - drawH / 2, drawW, drawH)
    ctx.restore()
    texture.needsUpdate = true
  }
  kominfoMark.src = '/farewell/media/diskominfo-mark.png'

  const pemprovCrest = new Image()
  pemprovCrest.onload = () => {
    // Lambang AKCAYA dipasang terpisah, memakai PNG resmi transparan.
    ctx.clearRect(278, 55, 220, 390)
    const maxW = 210
    const maxH = 330
    const scale = Math.min(maxW / pemprovCrest.naturalWidth, maxH / pemprovCrest.naturalHeight)
    const drawW = pemprovCrest.naturalWidth * scale
    const drawH = pemprovCrest.naturalHeight * scale
    ctx.drawImage(pemprovCrest, 385 - drawW / 2, 250 - drawH / 2, drawW, drawH)
    texture.needsUpdate = true
  }
  pemprovCrest.src = '/farewell/media/pemprov-kalbar-akcaya.png'

  return texture
}
