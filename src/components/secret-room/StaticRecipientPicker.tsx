'use client'

import { useState, type FormEvent } from 'react'
import { unlockRecipientByPassword, type UnlockedRecipient } from '@/lib/secure-content'
import { setBehaviorPhase } from '@/lib/store'

export default function StaticRecipientPicker({ onSuccess }: { onSuccess: (result: UnlockedRecipient) => void }) {
  const [password, setPassword] = useState('')
  const [unlocking, setUnlocking] = useState(false)
  const [error, setError] = useState('')

  const submitPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (unlocking || !password.trim()) return
    setUnlocking(true)
    setError('')
    try {
      const result = await unlockRecipientByPassword(password)
      setBehaviorPhase('success')
      window.setTimeout(() => onSuccess(result), 650)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password tidak cocok. Coba periksa kembali.')
      setUnlocking(false)
    }
  }

  return (
    <section className="w-full max-w-[440px] rounded-[26px] border border-[#E8B968]/30 bg-[#17121dcc] px-5 py-6 shadow-[0_22px_70px_rgba(0,0,0,.48)] backdrop-blur-xl">
      <div className="mb-5 text-center">
        <p className="micro-label text-[#E8B968]/75">SECRET ROOM · FAREWELL</p>
        <h2 className="font-display mt-2 text-xl text-[#F7F0E3]">Sebuah cerita menunggumu</h2>
        <p className="font-body mt-1 text-xs leading-relaxed text-white/55">
          Masukkan password pribadi untuk membuka ruang kenanganmu.
        </p>
      </div>

      <form onSubmit={submitPassword}>
        <label htmlFor="recipient-password" className="mb-2 block font-body text-xs text-[#F7F0E3]/75">
          Password akses
        </label>
        <input
          id="recipient-password"
          type="password"
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            if (error) setError('')
          }}
          placeholder="Masukkan password"
          disabled={unlocking}
          className="w-full rounded-xl border border-white/15 bg-[#0D0A10]/85 px-3.5 py-3.5 font-body text-sm text-white outline-none placeholder:text-white/30 focus:border-[#E8B968]/70 disabled:opacity-60"
        />
        {error && <p role="alert" className="mt-2 text-xs leading-relaxed text-rose-300">{error}</p>}
        <button
          type="submit"
          disabled={unlocking || !password.trim()}
          className="mt-3 w-full rounded-xl bg-[#E8B968] px-4 py-3.5 font-body text-sm font-semibold text-[#21170B] transition hover:brightness-110 active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {unlocking ? 'Memeriksa password…' : 'Masuk ke Ruang Kenangan'}
        </button>
      </form>

      <p className="mt-4 text-center font-body text-[10px] text-white/35">
        {unlocking ? 'Mencari ruang kenangan yang sesuai…' : 'Setiap password membuka satu ruang kenangan pribadi.'}
      </p>
    </section>
  )
}
