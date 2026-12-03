# Menerapkan edisi FAREWELL terlindungi

1. Ekstrak ZIP ini ke folder proyek FAREWELL lokal yang sudah terhubung ke GitHub, lalu izinkan file baru menimpa file lama. Jangan hapus folder `.git` atau `package-lock.json` milik proyek lokal.
2. Buka PowerShell pada folder proyek tersebut dan jalankan:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\cleanup-plaintext-media.ps1
npm install
npm run build
```

3. Pastikan build sukses. Setelah itu, cek `git status`. File `.webp` dan `.mp3` lama di `public/media/` harus tampak sebagai file yang dihapus; logo PNG tetap ada. Folder `public/secure/` baru berisi ciphertext.
4. Karena repository pernah publik dengan konten tanpa enkripsi, jangan sekadar commit biasa jika ingin menghilangkan riwayat lama. Ikuti `SECURITY_AND_HISTORY.md` untuk mengganti history branch `main` dengan satu snapshot baru yang terlindungi.
5. Setelah workflow GitHub Actions terbaru berstatus hijau, tes password tiap penerima dan pastikan URL file media lama mengembalikan 404.

Catatan: jangan menyalin folder `public/media` dari ZIP/backup lama kembali ke proyek baru.
