# RESEARCH_REPORT.md — FAREWELL
### Fase 1 — Riset & Keputusan Teknis

## 1. Ringkasan Kebutuhan

| Aspek | Kebutuhan |
|---|---|
| Penerima | 6 akun (Kak Reni, Kak Wawa, Kak Dea, Kak Lyd, Bu Evi, Bidang SANTIS), masing-masing password sendiri, dunia sendiri |
| Admin | 1 akun (Linda) untuk mengelola enam surat gabungan; surat ditandatangani bersama oleh Linda, Lalak, Adib, dan Aris |
| Login | "The Secret Room" — ruangan malam dengan kucing, burung hantu, dinosaurus, blob; karakter hidup & bereaksi terhadap cursor/ketikan/password |
| Dunia | 6 environment 3D unik (bukan ganti warna): Sakura, Ocean, Observatory, Forest, Library, Future Lab |
| Pesan | Satu surat gabungan per penerima, dibaca dengan animasi pembukaan dan tanda tangan kolektif empat kontributor |
| Galeri | Foto kenangan + lightbox + caption + timeline; placeholder elegan bila kosong; mekanisme upload |
| Musik | Player per penerima (play/pause, volume, progress, artwork); Linda dapat mengatur lagu keenam penerima |
| Admin UI | Dashboard profesional ringan (bukan 3D): overview, editor pesan draft/publish, manajer musik, galeri, pratinjau dunia |
| Keamanan | Hash password, verifikasi server-side, sesi aman, validasi input, endpoint terlindungi, mekanisme rotasi kredensial |
| Performa | Desktop/laptop/Android/iPhone; lazy loading; adaptive quality; mobile fallback; loading screen |

## 2. Keputusan Stack (dan Adaptasi Terhadap Brief)

Brief menyebut Vite + Supabase. Lingkungan produksi proyek ini adalah **Next.js 16 (App Router, Turbopack) + Prisma + SQLite** — standar non-negotiable platform. Adaptasi berikut diputuskan tanpa mengubah satu pun kebutuhan inti:

| Brief | Implementasi | Alasan |
|---|---|---|
| Vite + React Router | Next.js 16 App Router, **SPA satu route `/`** dengan phase machine client-side (Zustand) | Standar platform; semua data lewat API route (bukan server action) — arsitektur API-first |
| Supabase (Postgres + Auth + RLS) | Prisma + SQLite; **JWT httpOnly cookie (jose)**; **bcrypt hash**; otorisasi ditegakkan di setiap API route | Supabase tidak tersedia; keamanan setara dipindahkan ke lapisan API (lihat SECURITY_PLAN.md — pengganti RLS) |
| Three.js / R3F / Drei | three@0.187, @react-three/fiber@9 (kompatibel React 19), @react-three/drei@10 | Sesuai referensi pmndrs |
| GSAP | gsap@3.15 — timeline choreography login, transisi, animasi surat | Sesuai referensi |
| Theatre.js | **Tidak dipakai.** GSAP timeline + procedural animation di useFrame sudah mencukupi; Theatre menambah runtime yang tidak dibutuhkan untuk animasi runtime | Kualitas sama, bobot lebih kecil |
| Lenis | **Tidak dipakai.** Navigasi pengalaman berbasis scene/chapter penuh-layar (bukan long-scroll); smooth scroll mengganggu usability immersive | Brief sendiri memperingatkan memaksakan smooth scroll |
| Howler.js | howler@2.2 untuk playback track file (progress/seek/volume); ditambah **Generative Ambient Engine** (WebAudio) sebagai musik default per dunia | Howler sesuai referensi; engine generatif menghindari lisensi musik & tiap dunia bersuara unik sejak awal |
| Emil Kowalski skills | Diadopsi sebagai **prinsip** (easing natural, stagger, micro-interaction, motion punya tujuan) — bukan dependency | Referensi kualitas |

## 3. Keputusan Aset

- **Karakter & environment 3D dibangun prosedural** dari primitif Three.js (stylized toon/standard material). Tanpa unduhan GLTF eksternal → nol risiko lisensi, payload kecil, kontrol penuh atas animasi perilaku, konsisten dengan arah "whimsical stylized".
- **Artwork & avatar** dihasilkan lewat pipeline Image Generation (10 gambar: 6 artwork dunia + 4 avatar admin) sebagai aset statis di `public/images/`.
- **Musik default**: engine generatif per dunia (bebas hak cipta). Linda dapat menggantinya dengan file unggahan.
- **Galeri**: tidak mengarang kenangan — empty state elegan + mekanisme upload nyata (Linda).

## 4. Risiko Teknis & Mitigasi

| Risiko | Mitigasi |
|---|---|
| GPU mobile lemah pada scene 3D | DPR adaptif (cap 1.5 mobile / 1.75 desktop), jumlah partikel turun di mobile, tanpa post-processing, instancing, scene hanya dimuat saat aktif |
| React 19 + R3F v9 kompatibilitas | Versi resmi terbaru kedua pustaka mendukung React 19; diverifikasi di prototipe |
| Autoplay audio browser | Musik hanya mulai setelah gesture login; kontrol manual selalu tersedia |
| Ukuran file audio unggahan | Batas 20 MB + validasi MIME + disajikan via route dengan cache-control |
| Ekspose kredensial | Hash bcrypt (10 round), JWT httpOnly cookie 7 hari, tanpa plaintext di DB, verifikasi hanya server-side |
| Konsistensi estetika modul yang dikerjakan paralel | ENVIRONMENT_BIBLE + world-config + kontrak scene tunggal sebagai sumber kebenaran; integrasi akhir oleh arsitek utama |

## 5. Kesimpulan Feasibility

Semua kebutuhan fungsional dapat dipenuhi. Keputusan besar: (a) SPA satu route dengan phase machine, (b) 3D prosedural tanpa aset eksternal, (c) musik generatif default + upload Howler, (d) keamanan di lapisan API menggantikan RLS. Prototipe gate (Secret Room + World 01) dievaluasi visual sebelum enam dunia diproduksi penuh.
