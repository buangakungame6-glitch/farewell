/**
 * FAREWELL — identitas enam dunia.
 * Sumber kebenaran tunggal untuk palet, copywriting, skin pembaca, dan profil musik.
 * Lihat docs/ENVIRONMENT_BIBLE.md.
 */

export type WorldKey = 'sakura' | 'ocean' | 'ancient' | 'forest' | 'library' | 'lab'
export type ReadingSkin = 'letter' | 'bottle' | 'amber-relic' | 'forest-book' | 'library-book' | 'holo-panel'
export type AmbientProfile = 'music-box' | 'ocean-pad' | 'ancient-hum' | 'forest-wind' | 'library-warm' | 'lab-pulse'

export interface WorldPalette {
  bg: string
  accent: string
  accent2: string
  ink: string
  paper: string
  glow: string
}

export interface WorldConfig {
  key: WorldKey
  recipientSlug: string
  recipientName: string
  index: number
  title: string
  subtitle: string
  tagline: string
  palette: WorldPalette
  readingSkin: ReadingSkin
  ambient: AmbientProfile
  ambientTitle: string
  navLabels: { messages: string; gallery: string; music: string; closing: string }
  welcomeLines: [string, string, string]
  closingLine: string
}

export const WORLDS: Record<WorldKey, WorldConfig> = {
  sakura: {
    key: 'sakura',
    recipientSlug: 'reni',
    recipientName: 'Kak Renny',
    index: 1,
    title: 'Sakura Memory Garden',
    subtitle: 'Taman kenangan yang mekar setiap kali diingat',
    tagline: 'Setiap kelopak jatuh, satu kenangan utuh.',
    palette: {
      bg: '#2A1E28',
      accent: '#E8A0B4',
      accent2: '#F5D6DE',
      ink: '#F9EDF2',
      paper: '#FFF6EC',
      glow: '#E8A0B4',
    },
    readingSkin: 'letter',
    ambient: 'music-box',
    ambientTitle: 'Musik Taman Sakura',
    navLabels: { messages: 'Surat di Taman', gallery: 'Galeri Kenangan', music: 'Musik Taman', closing: 'Penutup' },
    welcomeLines: ['Selamat datang, Kak Renny.', 'Taman ini tumbuh dari kenangan dan kebaikan yang Kak tinggalkan.', 'Ada satu surat yang kami simpan khusus untuk Kakak.'],
    closingLine: 'Terima kasih untuk setiap sore yang hangat. Sampai bertemu di musim bunga berikutnya.',
  },
  ocean: {
    key: 'ocean',
    recipientSlug: 'wawa',
    recipientName: 'Kak Wawa',
    index: 2,
    title: 'Ocean of Memories',
    subtitle: 'Laut kenangan yang tenang dan penuh warna',
    tagline: 'Sesuatu yang indah di dasar laut, ditulis untukmu.',
    palette: {
      bg: '#062A38',
      accent: '#5BC8C5',
      accent2: '#F2957F',
      ink: '#E9F7F6',
      paper: '#E9DCC5',
      glow: '#7FE0DD',
    },
    readingSkin: 'bottle',
    ambient: 'ocean-pad',
    ambientTitle: 'Ambience Laut Dalam',
    navLabels: { messages: 'Botol Pesan', gallery: 'Galeri Kenangan', music: 'Musik Laut', closing: 'Penutup' },
    welcomeLines: ['Selamat datang, Kak Wawa.', 'Laut kecil ini menyimpan cerita-cerita yang akan selalu kami ingat.', 'Satu pesan menunggumu di kedalaman.'],
    closingLine: 'Semoga arus selalu membawamu ke tempat yang baik. Sampai jumpa di permukaan.',
  },
  ancient: {
    key: 'ancient',
    recipientSlug: 'dea',
    recipientName: 'Kak Dea',
    index: 3,
    title: 'The Prehistoric Valley',
    subtitle: 'Lembah purba tempat kenangan terawatkan dalam ambar',
    tagline: 'Kenangan itu seperti fosil — makin lama, makin berharga.',
    palette: {
      bg: '#241509',
      accent: '#F2A65A',
      accent2: '#8FA65C',
      ink: '#F5EAD3',
      paper: '#F0E2C4',
      glow: '#F2B366',
    },
    readingSkin: 'amber-relic',
    ambient: 'ancient-hum',
    ambientTitle: 'Ambar Purba — Senja Lembah Zaman Lampau',
    navLabels: { messages: 'Relik Ambar', gallery: 'Galeri Kenangan', music: 'Musik Purba', closing: 'Penutup' },
    welcomeLines: ['Selamat datang, Kak Dea.', 'Lembah ini menyimpan hal-hal sederhana yang menjadi kenangan berharga.', 'Ada satu surat yang menanti untuk dibuka.'],
    closingLine: 'Zaman boleh berganti, tapi kenangan yang indah mengeras jadi ambar — hangat selamanya. Terima kasih sudah melintasi zaman ini bersama kami.',
  },
  forest: {
    key: 'forest',
    recipientSlug: 'lyd',
    recipientName: 'Kak Lydia',
    index: 4,
    title: 'The Enchanted Forest',
    subtitle: 'Rimba bercahaya tempat cerita bersemayam',
    tagline: 'Kunang-kunang tahu jalan pulang ke hati.',
    palette: {
      bg: '#152218',
      accent: '#8AC98A',
      accent2: '#FFE38A',
      ink: '#EFF7EA',
      paper: '#F2EBD9',
      glow: '#FFE38A',
    },
    readingSkin: 'forest-book',
    ambient: 'forest-wind',
    ambientTitle: 'Angin Rimba Ajaib',
    navLabels: { messages: 'Buku di Rimba', gallery: 'Galeri Kenangan', music: 'Musik Rimba', closing: 'Penutup' },
    welcomeLines: ['Selamat datang, Kak Lydia.', 'Rimba ini menyimpan cerita tentang kebaikan dan kebersamaan.', 'Sebuah buku kenangan menunggu untuk dibuka.'],
    closingLine: 'Jalan pulang di rimba selalu ditandai cahaya. Terima kasih sudah pernah berpetualang di sini.',
  },
  library: {
    key: 'library',
    recipientSlug: 'evi',
    recipientName: 'Bu Evi',
    index: 5,
    title: 'The Library of Memories',
    subtitle: 'Perpustakaan klasik dengan satu bab istimewa',
    tagline: 'Setiap bab, satu perjalanan yang pantas dibaca ulang.',
    palette: {
      bg: '#241A12',
      accent: '#E8B968',
      accent2: '#3F5D4A',
      ink: '#F3E9D8',
      paper: '#F0E6D2',
      glow: '#E8B968',
    },
    readingSkin: 'library-book',
    ambient: 'library-warm',
    ambientTitle: 'Ruang Baca Amber',
    navLabels: { messages: 'Bab Perpustakaan', gallery: 'Galeri Kenangan', music: 'Musik Ruang', closing: 'Penutup' },
    welcomeLines: ['Selamat datang, Ibu.', 'Perpustakaan ini menyimpan satu bab istimewa untuk Ibu.', 'Silakan duduk. Ada rasa terima kasih yang ingin kami sampaikan.'],
    closingLine: 'Semoga bab-bab berikutnya di kehidupan Anda sama indahnya untuk dibaca. Terima kasih atas setiap halaman.',
  },
  lab: {
    key: 'lab',
    recipientSlug: 'santis',
    recipientName: 'Bidang SANTIS',
    index: 6,
    title: 'The Future Laboratory',
    subtitle: 'Laboratorium arsip kenangan berteknologi tinggi',
    tagline: 'Data boleh berubah, kenangan diarsipkan selamanya.',
    palette: {
      bg: '#0D1417',
      accent: '#4FE3C1',
      accent2: '#F2C94C',
      ink: '#DFF7F0',
      paper: '#101B20',
      glow: '#4FE3C1',
    },
    readingSkin: 'holo-panel',
    ambient: 'lab-pulse',
    ambientTitle: 'Sintesis Ambience Lab',
    navLabels: { messages: 'Arsip Hologram', gallery: 'Galeri Kenangan', music: 'Musik Lab', closing: 'Penutup' },
    welcomeLines: ['Selamat datang, keluarga besar SANTIS.', 'Laboratorium ini mengarsipkan ilmu, kehangatan, dan kebersamaan.', 'Satu pesan terima kasih telah kami siapkan.'],
    closingLine: 'Arsip ini akan tetap terjaga, bahkan ketika jarak bertambah. Sampai jumpa di data berikutnya.',
  },
}

export const WORLD_LIST = Object.values(WORLDS)

export function worldByRecipientSlug(slug: string): WorldConfig | null {
  return WORLD_LIST.find((w) => w.recipientSlug === slug) ?? null
}

export function worldCssVars(w: WorldConfig): React.CSSProperties {
  return {
    ['--w-bg' as string]: w.palette.bg,
    ['--w-accent' as string]: w.palette.accent,
    ['--w-accent2' as string]: w.palette.accent2,
    ['--w-ink' as string]: w.palette.ink,
    ['--w-paper' as string]: w.palette.paper,
    ['--w-glow' as string]: w.palette.glow,
  }
}
