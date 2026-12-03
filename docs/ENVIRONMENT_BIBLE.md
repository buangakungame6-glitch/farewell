# ENVIRONMENT_BIBLE.md — FAREWELL
### Enam Dunia Penerima

Satu kontrak scene untuk semua dunia (lihat SYSTEM_ARCHITECTURE.md): tiap dunia mengekspor isi scene 3D (tanpa `<Canvas>`), menerima `WorldSceneProps`, memindahkan kamera per chapter, dan menempatkan objek pesan interaktif (klik → `onOpenMessage(id)`). Angka partikel: desktop/mobile.

---

## WORLD 01 — KAK RENI — "Sakura Memory Garden"
**Mood**: hangat, lembut, penuh rasa terima kasih, nostalgia sore.
**Palet**: blush `#E8A0B4` · krem hangat `#FFF6EC` · plum tua `#4A2B3A` · daun sage `#9CB89C`.
**Cahaya**: directional sore keemasan (sudut rendah, warna `#FFD9A8`), ambient rose lembut, fog krem-merah muda.
**Komposisi**:
- Taman datar (disc) dengan rumput sage lembut, kolam kecil melingkar (material biru-teal tenang, riak ring animasi), dua pohon sakura (batang silinder + dahan + gugusan bunga icosahedron merah muda) bergoyang tertiup angin, 2 kupu-kupu (dua quad mengepak) berputar pelan.
- **Kelopak berjatuhan**: instanced quads 320/140 jatuh + drift sinus, warna gradasi blush→putih.
- **Objek pesan**: amplop terbang melayang pelan di atas meja batu rendah — belum dibaca: segel lilin merah muda menyala; sudah dibaca: terbuka & tenang. Kosong: satu amplop kosong berdebu di meja.
- Kamera per chapter: welcome = dari langit turun wide; messages = dekat meja batu; gallery = dekat kolam; music = di bawah pohon; closing = naik wide melihat seluruh taman.
**Skin pembaca**: `letter` — kertas krem bergaris tipis, segel lilin, sudut lipatan, tanggal Caveat, aksen plum.
**Ambient generatif**: music-box pentatonik lembut + pad hangat.

---

## WORLD 02 — KAK WAWA — "Ocean of Memories"
**Mood**: damai, jenaka, seperti mimpi.
**Palet**: aqua `#5BC8C5` · teal laut dalam `#0B3B4A` · koral `#F2957F` · pasir `#E9DCC5`.
**Cahaya**: god rays hijau-teal dari atas (kerucut/panel transparan), ambient teal, fog biru-teal pekat.
**Komposisi**:
- Dasar laut berpasir, terumbu koral (bentuk kerucut/brain coral warna-warni), rumput laut bergoyang (pita plane), sekolah ikan instanced 120/50 berenang path sinus, gelembung naik 80/40.
- **Ubur-ubur 3**: dome setengah transparan emissive lembut + tentakel (rantai bola sine) — ini karakter dunia: dome mengikuti pointer sedikit (menoleh).
- **Objek pesan**: botol pesan terapung naik-turun; klik botol → botol menyembulkan gulungan. Kosong: botol kosong di dasar pasir.
- Kamera: welcome = dari permukaan turun ke dalam; messages = mendekati gugusan botol; gallery = menyusuri terumbu; music = gua kecil glow; closing = naik ke arah god rays.
**Skin pembaca**: `bottle` — kertas robek basah koral, header "dari dasar laut", garis aksen aqua.
**Ambient generatif**: pad laut dalam + desau gelombang (noise) + pluk lembut.

---

## WORLD 03 — KAK DEA — "The Prehistoric Valley"
**Mood**: megah, hangat, penuh rasa takjub seperti menjelajahi lembah purba saat senja.
**Palet**: tanah gelap `#241509` · ambar `#F2A65A` · hijau purba `#8FA65C` · krem fosil `#F5EAD3`.
**Cahaya**: senja vulkanik, kabut hangat, rim light dingin untuk memisahkan siluet dinosaurus dari latar.
**Komposisi**:
- Lembah prasejarah dengan formasi batu, gunung vulkanik, flora purba, serta dinosaurus utama (sauropoda dan stegosaurus) dengan pterosaurus di langit. Tambahan perimeter berupa singkapan batu basalt dan punggung tebing untuk membingkai lembah.
- **Objek pesan**: relik ambar yang menyimpan surat kolektif; relik menyala lembut dan terbuka saat dipilih. Kosong: relik ambar tetap menjadi titik fokus di lembah.
- Kamera: welcome = wide lembah senja; messages = dekat kumpulan relik; gallery = menyusuri flora purba; music = panorama dinosaurus; closing = pull-back menampakkan lembah dan gunung.
**Skin pembaca**: `amber-relic` — kartu krem fosil dengan aksen ambar dan detail batu.
**Ambient generatif**: dengung lembah purba + atmosfer angin senja.

---

## WORLD 04 — KAK LYD — "The Enchanted Forest"
**Mood**: magis, ramah, petualangan.
**Palet**: hijau lumut `#5E8C5A` · glow kunang `#FFE38A` · kayu `#6B4A35` · jamur `#E9A0A0`.
**Cahaya**: sinar matahari menembus dedaun (shaft plane hangat), ambient hijau lembut, fog hijau tipis.
**Komposisi**:
- Pohon tinggi (batang + tajuk berlapis kerucut/icosahedron hijau bergradasi), rumah pohon kecil di batang (pintu + jendela hangat), jamur glow berjejer, kunang-kunang (drei Sparkles / instanced glow 200/80 drift), serasah daun jatuh pelan.
- **Objek pesan**: buku kenangan bersinar di pangkal pohon / tunggul — glow pulsa bila belum dibaca; klik → cahaya memudar tenang. Kosong: tunggul dengan buku kosong.
- Kamera: welcome = berjalan masuk dari jalur; messages = dekat tunggul buku; gallery = bukaan glade berbunga; music = dekat rumah pohon; closing = menoleh ke atas tajuk.
**Skin pembaca**: `forest-book` — halaman hijau-krem, ornamen daun sudut, kapital hiasan bab.
**Ambient generatif**: angin hutan (noise) + lonceng chime pentatonik acak.

---

## WORLD 05 — BU EVI — "The Library of Memories"
**Mood**: elegan, hangat, hormat, nostalgia.
**Palet**: kayu walnut `#5B4232` · amber lampu `#E8B968` · kertas tua `#F0E6D2` · hijau tinta `#3F5D4A`.
**Cahaya**: jendela cahaya hangat sore, lampu meja hijau (banker's lamp glow), debu berkilau (Sparkles pelan), ambient amber rendah.
**Komposisi**:
- Rak buku kiri-kanan (baris buku box warna kulit dengan punggung variasi tinggi), tangga kayu bersandar, meja baca + lampu hijau + buku terbuka + kacamata, jendela besar dengan cahaya volume, lantai parket.
- **Objek pesan**: empat buku menonjol sedikit dari rak (punggung beraksen); klik → buku terangkat. Kosong: tempat kosong di rak dengan penanda.
- Kamera: welcome = dari lorong; messages = dekat rak empat buku; gallery = meja baca; music = dekat jendela; closing = pandangan lorong penuh.
**Skin pembaca**: `library-book` — halaman kertas tua, halaman judul + nomor bab Fraunces besar, garis ganda klasik.
**Ambient generatif**: dengung ruang hangat + denting piano lembut acak.

---

## WORLD 06 — BIDANG SANTIS — "The Future Laboratory"
**Mood**: modern, cerdas, kreatif, futuristik.
**Palet**: grafit `#101619` · cyan hologram `#4FE3C1` · aksen data `#F2C94C` · garis `#1E2A2E`.
**Cahaya**: grid lantai neon cyan lembut, panel hologram emissive, ambient dingin, partikel data naik.
**Komposisi**:
- Lantai grid (garis emissive), globe wireframe berputar + ring data, panel hologram melayang (frame tipis + isi "data" bercahaya), kolom partikel data naik 120/60, unit "kapsul arsip" di tengah (kubus kaca berisi partikel).
- **Objek pesan**: panel hologram per pesan melayang berdenyut; klik → panel membesar. Kosong: satu panel "TIDAK ADA ARSIP".
- Kamera: welcome = boot sequence masuk lab; messages = dekat deretan panel; gallery = dinding arsip; music = dekat globe; closing = zoom out menampakkan lab penuh + scanline.
**Skin pembaca**: `holo-panel` — panel gelap bingkai cyan, scanline halus bergerak, header "ARSIP KENANGAN // SANTIS", tipografi mono label.
**Ambient generatif**: pulse synth lembut + blip data ritmis.

---

## Aturan Umum Semua Dunia
- Objek pesan interaktif: `onPointerOver` → cursor pointer + highlight; `onPointerDown` stopPropagation → `onOpenMessage(id)`; terbaca = tenang.
- Objek tidak boleh statis: selalu ada idle motion (drift/sway/pulse) dengan amplitudo kecil.
- Bayangan hanya desktop & hanya pada objek kunci; mobile tanpa shadow.
- Semua asset prosedural; tanpa GLTF eksternal.
- Kamera chapter: transisi damp3 1.2–2.4s (ease power2.inOut) — bukan teleport.
- Setiap dunia punya 1 "signature moment" yang tidak dimiliki dunia lain (kelopak vs ubur-ubur vs orbit vs kunang vs jendela vs hologram).


## Lapisan Environment Tambahan

Seluruh dunia memakai lapisan latar tambahan yang melengkapi environment utama, bukan menggantikannya. Detail ditempatkan di perimeter atau area jauh agar objek pesan, karakter utama, dan jalur kamera tetap terbaca. Jumlah objek latar dikurangi pada perangkat mobile.

- **Sakura Memory Garden:** bukit jauh berlapis dan pohon sakura latar untuk menutup horizon taman.
- **Ocean of Memories:** formasi terumbu jauh, koral kipas, dan gumpalan koral berwarna agar dasar laut terasa memiliki kedalaman.
- **Dunia Prasejarah:** singkapan batu basalt dan punggung tebing vulkanik di perimeter lembah.
- **The Enchanted Forest:** barisan pinus latar dan massa tajuk di belakang area utama untuk membentuk kedalaman hutan.
- **The Library of Memories:** balok plafon, balok silang, dan satu lampu gantung hangat untuk memperkuat arsitektur interior.
- **The Future Laboratory:** rak server perimeter dan jalur truss bercahaya yang mengikuti aksen cyan dunia laboratorium.

Lapisan ini menggunakan geometri prosedural ringan, tanpa aset eksternal, dengan material roughness tinggi untuk menjaga detail latar tidak berebut fokus dengan objek utama.
