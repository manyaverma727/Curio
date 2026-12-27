'use client'

import { useEffect, useRef, useState } from 'react'
import type { PuzzleResult } from '@/lib/curio-data'
import { Header } from './header'
import { HomeScreen } from './home-screen'
import { PlayScreen } from './play-screen'
import { CompleteScreen } from './complete-screen'
import { AuthDialog } from './auth-dialog'
import { supabase } from '@/lib/supabase'

type Screen = 'home' | 'play' | 'complete'

function ratingDelta(results: PuzzleResult[]) {
  return results.reduce((sum, r) => {
    if (!r.correct) return sum - 4
    const speedBonus = Math.round(((30 - r.seconds) / 30) * 6)
    return sum + 6 + speedBonus
  }, 0)
}

export function CurioApp() {
  const [screen, setScreen] = useState<Screen>('home')
  const [results, setResults] = useState<PuzzleResult[] | null>(null)
  const [rating, setRating] = useState(1482)
  const [delta, setDelta] = useState(0)
  const [streak, setStreak] = useState(6)
  const [toast, setToast] = useState<string | null>(null)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  useEffect(() => {
    if (!supabase) return

    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? null)
    })

    supabase.auth.getSession().then(({ data }) => {
      if (active) setUserEmail(data.session?.user.email ?? null)
    }).catch(() => {
      if (active) setUserEmail(null)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  function showToast(message: string) {
    clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = setTimeout(() => setToast(null), 2200)
  }

  function handleComplete(final: PuzzleResult[]) {
    const d = ratingDelta(final)
    setResults(final)
    setDelta(d)
    setRating((r) => r + d)
    setStreak((s) => s + 1)
    setScreen('complete')
    window.scrollTo({ top: 0 })
  }

  async function handleShare(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      showToast('Copied to clipboard')
    } catch {
      showToast('Couldn’t copy — try again')
    }
  }

  const openAuth = () => setIsAuthOpen(true)

  function handleAuthenticated(mode: 'sign-in' | 'sign-up') {
    showToast(mode === 'sign-in' ? 'Signed in' : 'Account created')
  }

  return (
    <div className="relative min-h-svh overflow-x-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[80svh] ambient-glow" aria-hidden="true" />

      <div className="relative">
        {screen !== 'play' && (
          <Header
            streak={streak}
            rating={rating}
            onHome={() => setScreen('home')}
            onSignIn={openAuth}
            signedIn={userEmail !== null}
          />
        )}

        <main>
          {screen === 'home' && (
            <HomeScreen
              todayResults={results}
              onPlay={() => setScreen('play')}
              onViewResult={() => setScreen('complete')}
              onFooterAction={showToast}
              onAccount={openAuth}
            />
          )}
          {screen === 'play' && (
            <PlayScreen onExit={() => setScreen('home')} onComplete={handleComplete} />
          )}
          {screen === 'complete' && results && (
            <CompleteScreen
              results={results}
              rating={rating}
              delta={delta}
              streak={streak}
              onShare={handleShare}
              onSignIn={openAuth}
              signedIn={userEmail !== null}
              onHome={() => setScreen('home')}
            />
          )}
        </main>
      </div>

      <AuthDialog
        open={isAuthOpen}
        userEmail={userEmail}
        onClose={() => setIsAuthOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      <div
        className="pointer-events-none fixed inset-x-0 top-5 z-50 flex justify-center px-5"
        role="status"
        aria-live="polite"
      >
        {toast && (
          <div
            key={toast}
            className="animate-in fade-in slide-in-from-top-2 rounded-full border border-hairline bg-popover px-4 py-2 text-sm text-foreground shadow-2xl duration-300"
          >
            {toast}
          </div>
        )}
      </div>
    </div>
  )
}
