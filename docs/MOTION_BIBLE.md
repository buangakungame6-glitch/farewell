# MOTION_BIBLE.md — FAREWELL

## Prinsip
1. **Motion punya tujuan** — memandu mata, memberi karakter, atau menegaskan emosi. Tidak ada animasi dekoratif tanpa alasan.
2. **Easing natural** — power2.inOut untuk transisi, power3.out untuk entrance, sine.inOut untuk idle loop.
3. **Stagger** — selalu 60–140ms antar elemen; tidak pernah gerak serentak identik (kecuali momen "snap" koreografi SUCCESS yang justru sengaja).
4. **Idle halus** — amplitudo kecil, periode 3–8s, tidak pernah berhenti total (dunia "hidup").
5. **Kamera = narator** — dolly/orbit lambat antar chapter (1.2–2.4s), jangan teleport.

## Skala Waktu
| Kelas | Durasi | Contoh |
|---|---|---|
| Micro | 120–220ms | hover, kedip, tombol |
| Small | 300–500ms | kartu masuk, tombol tutup |
| Medium | 600–900ms | panel surat terbuka, dock muncul |
| Large | 1.2–2.4s | perpindahan chapter, kamera |
| Cinematic | 3.5–5s | login success, closing sequence |

## Koreografi Terverifikasi (wajib)
1. **Boot** — huruf FAREWELL stagger 60ms, garis emas scaleX 0→1 (1s), subtitle fade. Total ±1.4s.
2. **Login success** — timeline GSAP di CHARACTER_BIBLE (hening → snap berturut → lampu → pintu → dolly → flash).
3. **Login error** — wiggle 1.2s + form shake x±6px 3x + kembali tenang.
4. **Chapter transition** — scrim dunia fade 240ms; kamera damp; konten chapter masuk stagger 90ms dari bawah 24px.
5. **Message opening** — sesuai skin: amplop: segel "pecah" (scale 1→0 rotasi) → kertas unroll (scaleY 0.2→1 + clip-path); botol: gulungan naik; bintang: garis menyala lalu kartu; buku: halaman flip 3D (rotateY 80°→0); holo: scanline + glitch scale kecil.
6. **Closing** — dunia meredup (exposure turun), partikel konvergen ke kapsul, kapsul naik + ring emas pulse, surat penutup fade, kredit stagger, tombol "Kembali ke Ruangan".

## prefers-reduced-motion
- Semua timeline besar diringankan menjadi crossfade 200ms.
- Partikel idle kecepatan 30%, tanpa lompatan karakter.
- Kamera chapter: snap langsung (tanpa damp panjang).
- Visualizer musik jadi bar statis rendah.

## Aturan R3F
- Continuous motion via `useFrame` + lerp/damp — bukan React state per frame.
- GSAP untuk timeline sekali-jalan (koreografi); jangan campur dengan state rAF berat.
- `frameloop` selalu "always" saat scene aktif; scene tidak aktif di-unmount.
