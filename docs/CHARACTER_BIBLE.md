# CHARACTER_BIBLE.md — FAREWELL
### Karakter Ruang Rahasia

Semua karakter dibangun prosedural (primitif Three.js, material toon/standard), dengan **wajah fungsional**: bola mata putih + pupil yang bisa bergeser, kelopak untuk kedip, mulut kecil untuk ekspresi.

## Mesin Perilaku (bersama)
State global (Zustand `behavior.phase`): `IDLE → TYPING → VERIFYING → SUCCESS | ERROR`.

| Trigger | Reaksi sistem |
|---|---|
| Pointer bergerak | Mata & kepala tiap karakter melacak arah pointer (lerp halus, clamp sudut kepala ±0.5 rad yaw / ±0.35 pitch); pupil offset max 0.45 satuan lokal |
| Fokus input + ada ketikan | Semua masuk mode **PRETENDING** (pura-pura tidak memperhatikan) — masing-masing dengan pose & timer sendiri, sesekali mencuri pandang 0.3–0.6s |
| Submit (verifying) | Ruangan sejenak hening; karakter condong penasaran |
| Password benar | Koreografi **SUCCESS** (di bawah) |
| Password salah | Reaksi **ERROR** lucu per karakter, kembali ke IDLE setelah ~1.6s |

Pointer disimpan di singleton non-reactive (tanpa re-render); tiap karakter membacanya di `useFrame`. Timer pura-pura = acak per karakter (seed deterministik) agar tidak sinkron.

## Para Karakter

### 1. Kucing — "Arimbi" (penasaran)
- **Bentuk**: tubuh kapsul krem, kepala bulat, telinga kerucut (twitch), ekor rantai bola sine-sway, mata besar.
- **Warna**: krem `#F2E4C8`, aksen cokelat `#8A6A4F`, mata kuning `#E8B968`.
- **IDLE**: ekor bergoyang, napas halus, kedip acak 2–5s.
- **WATCHING**: kepala menoleh, pupil mengikuti, sesekali telinga twitch.
- **PRETENDING**: menoleh ke kanan, menyibukkan diri menjilat telapak (kepala turun + kaki depan naik), mata setengah.
- **SURPRISED**: lompat kecil (squash→stretch), telinga tegak, mata membelalak.
- **Posisi**: bantal kiri-tengah lantai.

### 2. Burung Hantu — "Gala" (bijak, suka tidur)
- **Bentuk**: tubuh bulat cokelat, piringan mata besar, paruh kerucut kecil, sayap pipih, bertengger di kayu.
- **Warna**: cokelat `#7A5B44`, piringan krem, mata amber.
- **IDLE**: kedip lambat, kepala bergoyang pelan (owls bob!).
- **WATCHING**: kepala yaw hingga ±120° mengikuti pointer — signature move.
- **PRETENDING**: **tidur pura-pura** — kelopak tertutup, kepala menunduk turun, bulu sedikit mengembang.
- **SURPRISED**: mata terbuka lebar seketika + kepala snap ke kamera.
- **ERROR**: tilt hoot — kepala miring 35° dua kali.
- **Posisi**: rak/tenggeran kanan.

### 3. Dinosaurus — "Toto" (ceria, kikuk)
- **Bentuk**: tubuh kapsul hijau bulat, kepala bulat, duri punggung kerucut, ekor kerucut, lengan kecil.
- **Warna**: hijau `#7FB069`, perut krem, duri lebih gelap.
- **IDLE**: bounce kecil ritmis, ekor goyang.
- **WATCHING**: kepala miring mengikuti pointer (pitch lebih aktif).
- **PRETENDING**: **melihat langit-langit** (pitch kepala ke atas penuh) sambil bersiul (bola kecil naik-turun di dekat mulut).
- **SURPRISED**: hop dengan squash & stretch + lengan terangkat.
- **Posisi**: lantai tengah-kanan.

### 4–6. Liquid Blob — "Momi, Lulu, Pip" (dewa kecil ruangan)
- **Bentuk**: bola glossy dengan squash-stretch bernafas, wajah sederhana (mata + mulut).
- **Warna**: mint `#9BD7B5`, peach `#F2B8A0`, lavender pudar `#B9A8D9` (satu-satunya titik ungu kecil dalam proyek, sebagai taburan karakter — bukan warna halaman).
- **IDLE**: bernafas squash halus, saling berdekatan.
- **WATCHING**: condong ke arah pointer (lean + mata).
- **PRETENDING**: **bernyanyi** — bob bergantian (kanan-kiri) dengan mulut membuka; sesekali saling pandang antar blob (kode-kodean).
- **SURPRISED**: lompat stagger 80ms satu sama lain.
- **Posisi**: kluster kanan-depan.

## Koreografi SUCCESS (GSAP timeline ±4.5s)
1. `0.0s` — hening: seluruh motion ruangan melambat (timeScale efektif 0.05); form terkunci.
2. `0.3s` — mata kucing terbuka lebar, kepala snap ke kamera.
3. `0.5s` — burung hantu membuka mata + kepala menoleh cepat.
4. `0.7s` — Toto hop kaget (squash & stretch).
5. `0.9–1.3s` — tiga blob melompat stagger.
6. `1.2s` — lampu berkedip lalu meledak hangat (intensity + warna).
7. `1.6s` — pintu kayu di dinding belakang berderit terbuka, cahaya membanjir.
8. `2.2s` — kamera dolly perlahan menuju pintu; karakter melambai.
9. `3.4s` — flash hangat → transisi ke dunia penerima.

## Koreografi ERROR (±1.2s)
Owl tilt-hoot; telinga kucing merunduk; Toto geleng-geleng; blob giggle-wiggle; lampu meredup 10% lalu pulih. Form shake halus + pesan inline.

## Mobile & Reduced Motion
- Sentuhan: tap area ruangan = titik perhatian sesaat (karakter menoleh ke sana).
- `prefers-reduced-motion`: koreografi diringankan jadi crossfade + posisi statis ekspresif (tanpa lompatan/lambai).
