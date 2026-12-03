# Panduan konten FAREWELL (versi terenkripsi)

Konten pribadi tidak diedit langsung di `src/lib/static-content.ts`. File tersebut hanya memuat daftar nama penerima dan nama dunia.

Surat, metadata lagu, foto galeri, dan MP3 berada dalam payload terenkripsi di `public/secure/<slug>/`. Jangan menaruh file foto atau lagu pribadi sebagai file terbuka di `public/media/`.

Untuk mengganti surat, foto, atau lagu, siapkan kembali payload dan enkripsi offline menggunakan proses pembuat konten tepercaya, lalu uji password tiap penerima. Jangan menambahkan password ke source frontend atau repository.

GitHub Pages tidak menyediakan panel admin maupun autentikasi server-side. Konten dibuka di browser setelah dekripsi lokal berhasil.
