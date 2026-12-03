# ART_BIBLE.md — FAREWELL
### Fase 2 — Arah Seni

## Konsep Inti
**"Kapsul kenangan digital yang dibuat tangan."** Sebuah dunia kecil yang disusun satu per satu — seperti scrapbook yang diberi nyawa: malam yang hangat, karakter yang hidup, dan surat-surat yang menunggu dibuka.

Arah visual: **Stylized Cinematic 3D × Whimsical Fantasy × Emotional Editorial Design.**

## Lima Pilar Arah Seni
1. **Handcrafted, bukan generated.** Komposisi asimetris, whitespace berkesan, tipografi editorial, aksen tulisan tangan. Setiap elemen punya alasan.
2. **Malam yang hangat.** Cahaya lembut (bukan terang benderang), warna tanah & pastel yang dalam, grain halus, vignette tipis. Moody tapi nyaman.
3. **Karakter punya jiwa.** Bukan dekorasi — mata yang mengikuti, kepala yang menoleh, kepura-puraan yang lucu.
4. **Surat adalah pusat emosi.** Pengalaman membaca dibingkai seperti artefak: kertas, segel, bab, hologram — bukan kartu-kartu dashboard.
5. **Satu proyek, enam dunia.** Identitas keluarga sama (garis tipis emas, motif "kunci & pintu", label mikro uppercase tracking-lebar), tapi komposisi dan palet tiap dunia berdiri sendiri.

## Palet Master (keluarga proyek)
- **Emas lilin** `#E8B968` — aksen signature (garis, segel, detail).
- **Kertas hangat** `#F7F0E3` — permukaan baca.
- **Tinta malam** `#141019` — teks di dunia gelap.
- **Mutiara pudar** `#8E86A3` — aksen netral secondary (bukan ungu dominan; hanya taburan kecil).

## Tipografi
| Peran | Font | Penggunaan |
|---|---|---|
| Display | **Fraunces** (serif variabel) | Judul dunia, nama penerima, judul surat — tracking ketat, kadang italic |
| Body | **Sora** | Teks UI, nav, label mikro uppercase tracking-lebar (0.18em) |
| Tangan | **Caveat** | Aksen personal: tanggal, margin surat, catatan kecil |

Hierarki: Display (clamp 28–72px) → Body 15–16px → Mikro-label 11–12px uppercase. Tidak pernah lebih dari 3 level dalam satu layar.

## Prinsip Komposisi Overlay
- Konten 3D selalu terlihat di belakang: scrim gradien lembut (bukan blok solid penuh), panel baca maksimal lebar 640–720px.
- Editorial: nomor bab besar ("01"), garis emas 1px, label mikro, jarak napas besar.
- Setiap dunia mendefinisikan **CSS custom properties** (`--w-accent`, `--w-ink`, `--w-paper`, `--w-glow`) yang diwariskan overlay-nya → identitas unik tanpa komponen duplikat.

## Larangan
Dashboard SaaS generik • glassmorphism berlebihan • gradient ungu-biru seragam • kartu identik berulang • emoji sebagai karakter • floating elements tanpa tujuan • tipografi tanpa hierarki • EQ bar palsu • alert browser untuk momen emosional.

## Ikigami Motif Keluarga
- **Kunci & pintu** — metafora akses (login, logout, pratinjau).
- **Garis emas 1px** — pemisah bab, bingkai surat, orbit planet.
- **Segel lilin** — pesan yang belum dibaca.
- **Kapsul** — closing experience.
