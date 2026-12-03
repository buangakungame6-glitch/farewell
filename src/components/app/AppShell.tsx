'use client'

/**
 * FAREWELL static edition.
 * Konten pribadi dibuka di browser dari berkas terenkripsi; tidak ada API atau database.
 */

import { useEffect, useRef, useState } from 'react'
import BootScreen from '@/components/app/BootScreen'
import TransitionVeil from '@/components/app/TransitionVeil'
import SecretRoom from '@/components/secret-room/SecretRoom'
import ZackyLobby from '@/components/zacky-lobby/ZackyLobby'
import RecipientExperience from '@/components/recipient-ui/RecipientExperience'
import { useApp } from '@/lib/store'
import { revokeUnlockedAssets, type UnlockedRecipient } from '@/lib/secure-content'

export default function AppShell() {
  const phase = useApp((s) => s.phase)
  const [bootFinished, setBootFinished] = useState(false)
  const bootDoneRef = useRef(false)
  const unlockedUrlsRef = useRef<string[]>([])

  useEffect(() => {
    if (bootFinished) useApp.getState().setPhase('lobby')
  }, [bootFinished])

  const onBootComplete = () => {
    if (bootDoneRef.current) return
    bootDoneRef.current = true
    setBootFinished(true)
  }

  const enterSecretRoom = () => {
    const app = useApp.getState()
    app.setVeil({ active: true, label: 'Menuju Secret Room FAREWELL…' })
    window.setTimeout(() => {
      app.setPhase('login')
      app.setVeil({ active: false, label: '' })
    }, 900)
  }

  const onLoginSuccess = (result: UnlockedRecipient) => {
    const { user, payload, objectUrls } = result
    unlockedUrlsRef.current = objectUrls
    const app = useApp.getState()
    app.setVeil({ active: true, label: `Selamat datang, ${payload.recipient.name}.` })
    window.setTimeout(() => {
      app.setSession(user)
      app.enterRecipient(payload)
      app.setVeil({ active: false, label: '' })
    }, 650)
  }

  const logout = () => {
    const app = useApp.getState()
    app.setVeil({ active: true, label: 'Sampai jumpa di kenangan berikutnya.' })
    window.setTimeout(() => {
      app.setSession(null)
      app.setPayload(null)
      app.setPhase('lobby')
      app.setVeil({ active: false, label: '' })
      revokeUnlockedAssets(unlockedUrlsRef.current)
      unlockedUrlsRef.current = []
    }, 600)
  }

  if (!bootFinished) return <BootScreen onComplete={onBootComplete} />

  return (
    <>
      {phase === 'lobby' && <ZackyLobby onEnterSecretRoom={enterSecretRoom} />}
      {phase === 'login' && <SecretRoom onSuccess={onLoginSuccess} />}
      {phase === 'recipient' && <RecipientExperience onLogout={logout} />}
      <TransitionVeil />
    </>
  )
}
