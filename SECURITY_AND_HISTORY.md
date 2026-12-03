# Penting: riwayat repository publik sebelumnya

Versi FAREWELL sebelum edisi terlindungi pernah dipublikasikan tanpa enkripsi. Mengganti file pada commit terbaru tidak menghapus versi terdahulu dari riwayat GitHub.

Sebelum membagikan link lagi:

1. Pada GitHub, buka **Actions**, buka run sukses lama (run #2 pada tangkapan layar sebelumnya) yang menghasilkan satu artifact versi tanpa enkripsi, klik menu `…`, lalu pilih **Delete workflow run**. Ini menghapus run beserta artifact yang terhubung. Run ini perlu dihapus karena artifact build sebelumnya berisi output statis sebelum enkripsi.
2. Bersihkan riwayat Git lama dan terbitkan hanya snapshot yang sudah terenkripsi. Cara paling sederhana dari folder proyek yang telah diperbarui adalah membuat orphan branch bersih, commit file saat ini, lalu mengganti `main` dengan snapshot tersebut. Ini menulis ulang riwayat branch dan akan menghapus keterkaitan ke commit sebelumnya pada branch utama.
3. Setelah push, periksa tab **Code** dan **Actions** serta tes URL file lama `public/media/*.mp3` dan foto. File lama harus menghasilkan 404.

Contoh langkah PowerShell **hanya setelah folder proyek sudah diganti dengan paket terlindungi dan isi folder sudah dicek**:

```powershell
git status
git checkout --orphan clean-publish
git add -A
git commit -m "Publish encrypted FAREWELL edition"
git push --force origin clean-publish:main
```

Perintah push di atas sengaja mengganti riwayat `main`. Jangan jalankan dari folder yang masih berisi versi lama atau file pribadi plaintext. Setelah push sukses, branch `main` di GitHub menjadi snapshot bersih tanpa commit lama sebagai ancestor. GitHub mungkin masih menyimpan cache atau salinan eksternal yang pernah diambil sebelum pembersihan; riwayat Git tidak dapat menjamin penghapusan salinan yang sudah diunduh orang lain.

## Batasan password

Isi konten dan media dilindungi dengan AES-256-GCM dan PBKDF2-SHA-256. Karena password penerima yang dipilih relatif pendek, mekanisme ini cocok sebagai penghalang akses kasual/pemisahan ruang, bukan perlindungan kuat terhadap penyerang yang mengunduh ciphertext lalu mencoba menebak password secara offline.
