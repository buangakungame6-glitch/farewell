# DESIGN_UPDATE_TARGET.md — Addendum setelah gambar target klien
### (Menggantikan bagian konflik pada ART_BIBLE / DESIGN_SYSTEM)

Gambar target klien mengonfirmasi arah: **malam indigo hangat + emas + krem perkamen + pink/lavender**, judul tulisan tangan ber-glow, motif hati ♡, doodle bintang/not. Adaptasi berikut menjadi keputusan final:

## Palet Keluarga (chrome bersama: login, overlay, admin)
- Dasar malam: `#1A1830` → `#2A2547` (atmosfer, bukan gradient banner)
- Emas lentera: `#F5C868` / `#E8A94E`
- Krem perkamen (kartu/surat): `#F5EEDC`
- Pink lembut: `#E8A0C8`; lavender: `#B8A0E0` (aksen kecil)
- Teks input gelap translusen: `#1E1B2E`

## Login — "Halaman Perpisahan"
- Judul: "Halaman" (putih, script miring) + "Perpisahan" (script krem ber-glow, lebih besar) + subteks 3 baris: "Sebuah ruang kecil untuk / menyampaikan terima kasih, / kesan, dan doa terbaik."
- **Input kata sandi TUNGGAL** (tanpa pemilihan identitas): pil lebar bawah-tengah, ikon gembok kiri, placeholder "Kata sandi...", tombol panah bundar kanan. Password unik → akun unik.
- Karakter (3D): kucing tabby dengan headset ungu menyala (tertidur), burung hantu goggles aviator memainkan ukulele, blob jellyfish biru transparan menyala dengan headphone, T-rex berhoodie + topi baseball (tertawa). Saat mengisi sandi: mata karakter terbuka / doodle "!!".
- Ruangan: jendela lengkung dengan bulan purnama, lampu gantung string hangat, rak buku menyala, bola salju, lentera, tanaman ivy, tumpukan buku, mug kopi. Doodle putih: nada musik, bintang, kilau.
- Bantuan "?" bundar kanan-bawah (petunjuk akun).

## Halaman Penerima — Layout target
- Kiri-atas: "Untuk {Nama} ♡" (script putih ber-glow ~36px).
- **Nav vertikal kiri** (bukan dock bawah): "Pesan dari Kami" (aktif: pil gradient pink→lavender + ikon amplop), "Galeri Kenangan" (ikon foto), "Musik Pilihan" (ikon nada), "Ucapan & Doa" (ikon hati).
- Tengah: dunia 3D dengan objek pesan interaktif (amplop krem + segel lilin merah + polaroid + kecambah lavender).
- Kanan: satu kartu surat gabungan (krem perkamen, avatar bulat, "Dari Linda, Lalak, Adib, dan Aris ♡", cuplikan 2 baris, chevron).
- **Bawah: pemutar musik pil full-width**: artwork bulat kecil, "Lagu untuk {Nama}" / "Playlist Perpisahan", tombol prev/play/next, visualisasi gelombang (bar), waktu, volume.

## Admin — Konsol gelap ilustratif
- Sidebar kiri ~240px: kartu profil (avatar ilustrasi, "{Nama} ♡" / "(Admin)"), nav: Beranda (rumah), Tulis Pesan (pensil), Atur Musik (nada — pil lavender aktif), Preview (foto), Pengaturan (gear) + Keluar.
- Konten: header judul + subjudul; tabel musik 6 baris (avatar bulat → nama → tombol play → gelombang → judul lagu → ikon edit), tiap baris pil gelap translusen.
- Pratinjau: grid 6 kartu tema (artwork dunia + tombol pil label nama).
- Judul lagu penerima (seed): Sempurna (Andra & The Backbone) • Hingga Akhir Waktu (Nineball) • Tentang Kamu (Andra & The Backbone) • Ruang Rindu (Letto) • Terima Kasih Guru (Gita Gutawa) • Sampai Bertemu (Endank Soekamti) — sebagai metadata judul; file audio nyata diunggah Linda (hak cipta).

## Konsekuensi API
- `POST /api/auth/login` menerima `{ password }` saja (mencari di 6 penerima + 1 admin, bcrypt compare); `role+slug` tetap didukung untuk keperluan pengujian. Backend menangani keduanya.
