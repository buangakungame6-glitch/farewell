# DESIGN_SYSTEM.md — FAREWELL

## Token Global (Tailwind 4 + CSS vars)
Sistem shadcn/ui tetap dipakai untuk konsol admin (mode terang). Dunia penerima memakai token dunia sendiri.

```
--w-bg        warna atmosfer dunia (gelap/berwarna)
--w-accent    warna aksen utama dunia
--w-accent-2  aksen sekunder
--w-ink       warna teks utama di dunia (terang)
--w-paper     permukaan baca (kertas/panel)
--w-glow     warna glow lembut
```

## Skala Spacing & Radius
- Overlay panel: `p-6 sm:p-8`, radius 14–18px (bukan penuh lingkaran).
- Kartu admin: `p-5`, radius var(--radius) shadcn.
- Dock navigasi dunia: pill radius penuh, blur ringan `backdrop-blur` secukupnya (diizinkan, bukan glassmorphism dominan).

## Komponen Kunci

### 1. Boot / Loading
Tipografi "FAREWELL" huruf-per-huruf (stagger 60ms), garis emas memanjang, subjudul Caveat. Minim 1.2s, tidak menghalangi.

### 2. Secret Room Login
- Form kartu tengah-bawah: dua tab (Penerima / Admin) bergaya "pintu".
- Pemilihan identitas: chip nama (bukan dropdown dingin) — 6 penerima sebagai "kunci".
- Input password bergaya "kunci rahasia", tombol "Buka Pintunya".
- Error inline bernada hangat, bukan alert.

### 3. Chapter Nav (dunia penerima)
Dock floating bawah-tengah, motif ikon per dunia (SVG custom: kelopak, gelembung, bintang, kunang-kunang, pita buku, panel holo). Label mikro uppercase. Indikator bab aktif = titik aksen + garis emas.

### 4. Message Reader (6 skin)
Satu komponen pembaca, 6 skin: `letter | bottle | star-note | forest-book | library-book | holo-panel` (detail di ENVIRONMENT_BIBLE). Anatomi: header pengirim (avatar 40px, nama, tanggal Caveat) → judul Fraunces → garis aksen → isi (18px/1.9) → foto opsional → tombol tutup.

### 5. Music Dock
Sudut kiri-bawah: artwork 56px (radius 12), judul + mode ("Ambience dunia ini" / judul lagu), play/pause, progress (track file), volume slider, visualizer 5 bar dari analyser WebAudio nyata.

### 6. Galeri
Grid kolom responsif, foto radius 14, hover scale 1.02 + caption muncul, lightbox fullscreen dengan panah + caption + counter. Empty state: bingkai dashed aksen dunia + teks hangat + petunjuk upload.

### 7. Admin Console (terang, profesional)
Sidebar kiri (brand, nav, logout), topbar (nama+avatar admin, badge peran), konten: overview kartu penerima berkode warna dunia, editor pesan (judul, textarea serif besar, unggah foto, status draft/publish, pratinjau skin dunia), manajer musik/galeri/kredensial khusus Linda. Footer sticky (`min-h-screen flex flex-col`, footer `mt-auto`).

## Ikonografi
Lucide untuk utilitas (play, volume, panah, close). Motif dunia = SVG custom buatan sendiri.

## Responsif
- Mobile-first. Dock nav menyusut jadi ikon (44px target sentuh). Form login jadi bottom-sheet visual.
- Scene 3D: partikel & bayangan turun skala via `isMobile`.
- Overlay baca full-bleed dengan padding aman (`env(safe-area-inset-bottom)`).

## Aksesibilitas
- Kontras teks overlay ≥ 4.5:1 (kertas hangat + tinta gelap; tinta terang di atas scrim).
- Fokus ring terlihat (`outline` aksen 2px), semua interaktif keyboard-accessible, `aria-label` untuk tombol ikon, dialog memakai komponen shadcn yang sudah aksesibel.
- `prefers-reduced-motion`: choreography diringankan menjadi crossfade; partikel idle melambat; tidak ada gelombang besar.

## Copywriting (bahasa Indonesia, nada personal)
- Sapaan memakai gelar ("Kak", "Bu", "Bidang").
- Kalimat pendek, hangat, tanpa korporatisme. Contoh error login: "Kuncinya belum cocok. Coba ingat lagi…"
- Label mikro: "SATU SURAT UNTUKMU", "DUNIA 01 — SAKURA MEMORY GARDEN".
