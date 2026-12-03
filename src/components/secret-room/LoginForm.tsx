'use client'

/** Judul dan pengantar halaman pemilihan dunia kenangan. */
export function LoginTitle() {
  return (
    <div className="w-full max-w-[min(92vw,620px)] text-center select-none px-2">
      <p className="micro-label text-[#E8B968]/80 tracking-[0.24em] text-[9px] sm:text-[10px]">
        UNTUK ORANG-ORANG YANG PERNAH MENJADI RUMAH
      </p>
      <h1
        className="font-hand text-[clamp(2.45rem,7.8vw,4.4rem)] leading-[0.98] text-[#F7E8C8] mt-3"
        style={{ textShadow: '0 0 22px rgba(247,232,200,0.38), 0 0 54px rgba(245,200,104,0.18)' }}
      >
        Ada yang Tinggal,
        <br />
        Meski Kita Pulang
      </h1>
      <div className="gold-rule mx-auto mt-4 mb-3 w-28" />
      <p className="font-body text-[11px] sm:text-[12px] leading-[1.75] text-white/70 mx-auto max-w-[500px]">
        Tidak semua perpisahan menghapus kedekatan. Ada orang-orang yang mungkin tak lagi kita temui setiap pagi, tetapi kebaikannya akan terus hidup dalam cerita kita. Terima kasih telah membuat perjalanan magang ini terasa hangat. Di dunia kecil ini, kami menyimpan tawa, pelajaran, dan kata-kata yang semoga bisa menemani setelah hari ini.
      </p>
    </div>
  )
}
