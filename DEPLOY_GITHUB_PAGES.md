# Deploy FAREWELL ke GitHub Pages (gratis)

Paket ini adalah website statis. Tidak diperlukan Vercel, Supabase, database, server, atau panel admin online.

## 1. Siapkan folder proyek

1. Unduh dan ekstrak ZIP FAREWELL.
2. Jika folder lama sudah memiliki `.git`, pindahkan folder `.git` dari proyek lama ke folder final agar riwayat dan remote GitHub tetap tersambung.
3. Buka PowerShell di folder proyek final.

## 2. Uji build lokal (disarankan)

Gunakan Node.js 22 atau lebih baru:

```powershell
npm install
npm run build
```

Jika berhasil, Next.js menghasilkan folder `out/`. Folder ini tidak perlu diunggah manual; GitHub Actions akan membangunnya.

## 3. Push ke GitHub

Repository yang disiapkan dalam konfigurasi ini bernama `farewell` dan branch-nya `main`:

```powershell
git status
git remote -v
```

Jika remote `origin` sudah ada:

```powershell
git remote set-url origin https://github.com/buangakungame6-glitch/farewell.git
```

Jika belum ada remote:

```powershell
git remote add origin https://github.com/buangakungame6-glitch/farewell.git
```

Lalu:

```powershell
git branch -M main
git add .
git commit -m "Publish FAREWELL static edition"
git push -u origin main
```

Jika Git meminta identitas untuk commit, atur sekali dengan nama akun dan email GitHub milikmu:

```powershell
git config user.name "buangakungame6-glitch"
git config user.email "EMAIL_GITHUB_KAMU"
```

Sebelum repository dibuat publik, pastikan semua pemilik foto dan pemegang hak rekaman musik menyetujui publikasi. Semua media di website statis dapat diakses publik.

## 4. Aktifkan GitHub Pages

1. Buka repository `buangakungame6-glitch/farewell`.
2. Pilih **Settings → Pages**.
3. Pada **Build and deployment → Source**, pilih **GitHub Actions**.
4. Buka tab **Actions**. Workflow `Deploy FAREWELL to GitHub Pages` akan berjalan setelah push ke `main`.
5. Setelah workflow berstatus sukses, buka:

   `https://buangakungame6-glitch.github.io/farewell/`

Untuk akun/repository berbeda, sesuaikan remote GitHub dan nilai `basePath` di `next.config.ts` serta `BASE` di `src/lib/static-content.ts` agar sama dengan nama repository.

## 5. Mengubah isi website nanti

- Surat, nama lagu, dan galeri berada di `src/lib/static-content.ts`.
- Foto, lagu, dan logo berada di `public/media/`.
- Setelah mengganti konten, commit dan push ulang ke branch `main`; GitHub Actions akan menerbitkan versi terbaru.

## Batasan versi statis

- Pemilihan nama hanya membuka konten yang sesuai; itu bukan login privat atau pengamanan akses.
- Tidak ada admin online. Perubahan foto, lagu, dan surat dilakukan di source code sebelum deploy ulang.
- Semua file surat, foto, dan lagu bisa diakses publik.
- Browser mungkin menolak autoplay. Pengunjung harus menekan tombol putar untuk memulai lagu.
