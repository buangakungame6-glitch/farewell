# FAREWELL — Protected Static GitHub Pages Edition

Website perpisahan interaktif dengan enam dunia 3D, surat personal, galeri foto, dan lagu pilihan. Website tetap di-host sebagai static site melalui GitHub Pages, sementara isi tiap ruang penerima disimpan sebagai berkas terenkripsi.

## Enam ruang kenangan
- Kak Renny
- Kak Wawa
- Kak Dea
- Kak Lydia
- Ibu Evi
- Bidang Persandian dan Statistik (SANTIS)

Setiap ruang memiliki password tersendiri. Setelah password benar, browser mendekripsi surat, foto, dan lagu khusus penerima tersebut. Nama pengirim surat: **Linda | Lalak | Adib | Aris**.

## Perlindungan konten
- Surat, foto, dan audio tidak lagi disimpan sebagai file terbuka di `public/media/`.
- Konten penerima disimpan terenkripsi AES-256-GCM di `public/secure/`; kunci diturunkan dari password menggunakan PBKDF2-SHA-256.
- Source frontend hanya memuat daftar nama penerima dan metadata dunia; password serta isi surat tidak ditanam di JavaScript.
- Karena hosting tetap statis, ini merupakan proteksi berbasis enkripsi di sisi browser, bukan autentikasi server. Password yang pendek tetap lebih mudah ditebak melalui percobaan offline oleh pihak yang tekun. Jangan gunakan mekanisme ini untuk informasi sangat rahasia.
- Repository ini sebelumnya pernah memuat versi tanpa enkripsi. Untuk mencegah konten lama tetap tersedia melalui commit history atau Actions artifact, ikuti catatan pada `SECURITY_AND_HISTORY.md` sebelum menerbitkan versi terlindungi.

## Jalankan lokal
Gunakan Node.js 22 atau lebih baru:

```powershell
npm install
npm run dev
```

Buka `http://localhost:3000/farewell/`.

## Build dan QA

```powershell
npm run build
npm run preview
```

Build static menghasilkan folder `out/`.

## GitHub Pages
1. Repository bernama `farewell`.
2. GitHub Pages menggunakan **Settings → Pages → Source: GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` membangun dan menerbitkan folder `out/` saat ada push ke `main`.
4. URL: `https://buangakungame6-glitch.github.io/farewell/`.

## Catatan hak penggunaan
Pastikan izin pemilik foto dan pemegang hak rekaman musik telah dimiliki sebelum memublikasikan website.
