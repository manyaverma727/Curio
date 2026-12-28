'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import {
  ARCHIVE_SETS,
  DAILY_PUZZLES,
  DEFAULT_GUEST_STATE,
  PUZZLE_SECONDS,
  scoreSprint,
  type GuestState,
  type PuzzleResult,
  type SavedSprintRun,
  type SprintProgress,
} from '@/lib/curio-data'
import { supabase } from '@/lib/supabase'
import { fetchUserProfile, type UserProfile } from '@/lib/profile-service'
import { Header } from './header'
import { HomeScreen } from './home-screen'
import { PlayScreen } from './play-screen'
import { CompleteScreen } from './complete-screen'
import { AuthDialog } from './auth-dialog'
import { ExitConfirmDialog } from './exit-confirm-dialog'
import { ProfileScreen } from './profile-screen'

type Screen = 'home' | 'play' | 'complete' | 'profile'
type CompleteState = {
  sprintId: string
  results: PuzzleResult[]
  score: number
  streak: number
}
type Challenge = {
  beat: number
  setId: string | null
}
type ProfileRecord = { userId: string; profile: UserProfile | null }

const GUEST_STATE_KEY = 'curio.guest-state.v1'
const SOUND_MUTED_KEY = 'curio.sound-muted'
const DAILY_SPRINT_ID = 'daily'

function getDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function daysBetween(firstDate: string, secondDate: string) {
  const first = Date.parse(`${firstDate}T00:00:00Z`)
  const second = Date.parse(`${secondDate}T00:00:00Z`)
  return Math.round((second - first) / 86_400_000)
}

function createRunId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function getSprintPuzzles(sprintId: string) {
  if (sprintId === DAILY_SPRINT_ID) return DAILY_PUZZLES
  return ARCHIVE_SETS.find((set) => set.id === sprintId)?.puzzles ?? null
}

function restoreGuestState(): GuestState {
  const today = getDateKey()
  try {
    const stored = localStorage.getItem(GUEST_STATE_KEY)
    if (!stored) return DEFAULT_GUEST_STATE

    const parsed = JSON.parse(stored) as Partial<GuestState>
    const dailyResults = parsed.dailyDate === today && Array.isArray(parsed.dailyResults)
      ? parsed.dailyResults
      : null
    const candidateSprint = parsed.activeSprint
    const sprintPuzzles = candidateSprint ? getSprintPuzzles(candidateSprint.sprintId) : null
    const hasValidProgress = Boolean(
      candidateSprint &&
        sprintPuzzles &&
        Number.isInteger(candidateSprint.index) &&
        candidateSprint.index >= 0 &&
        candidateSprint.index < sprintPuzzles.length &&
        Array.isArray(candidateSprint.results) &&
        candidateSprint.remaining >= 0 &&
        candidateSprint.remaining <= PUZZLE_SECONDS,
    )
    const activeSprint = hasValidProgress ? candidateSprint ?? null : null
    const currentDailySprint = activeSprint?.sprintId !== DAILY_SPRINT_ID || activeSprint.playedOn === today

    return {
      ...DEFAULT_GUEST_STATE,
      ...parsed,
      dailyResults,
      activeSprint: currentDailySprint ? activeSprint : null,
      savedRuns: Array.isArray(parsed.savedRuns) ? parsed.savedRuns : [],
    }
  } catch {
    return DEFAULT_GUEST_STATE
  }
}

function ratingDelta(results: PuzzleResult[]) {
  return results.reduce((sum, result) => {
    if (!result.correct) return sum - 4
    const speedBonus = Math.round(((PUZZLE_SECONDS - result.seconds) / PUZZLE_SECONDS) * 6)
    return sum + 6 + speedBonus
  }, 0)
}

function nextDailyStreak(streak: number, lastPlayedDate: string | null, playedOn: string) {
  if (!lastPlayedDate) return 1
  const elapsedDays = daysBetween(lastPlayedDate, playedOn)
  if (elapsedDays === 0) return streak
  return elapsedDays === 1 ? streak + 1 : 1
}

export function CurioApp() {
  const [screen, setScreen] = useState<Screen>('home')
  const [guestState, setGuestState] = useState<GuestState>(DEFAULT_GUEST_STATE)
  const [completion, setCompletion] = useState<CompleteState | null>(null)
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [isExitConfirmOpen, setIsExitConfirmOpen] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const [profileRecord, setProfileRecord] = useState<ProfileRecord | null>(null)
  const [muted, setMuted] = useState(false)
  const [storageReady, setStorageReady] = useState(false)
  const [authDialogKey, setAuthDialogKey] = useState(0)
  const [homeViewKey, setHomeViewKey] = useState(0)
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const syncingRuns = useRef(false)

  function showToast(message: string) {
    clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = setTimeout(() => setToast(null), 2200)
  }

  function requestHome() {
    const dailySprintIsActive =
      screen === 'play' && guestState.activeSprint?.sprintId === DAILY_SPRINT_ID
    if (dailySprintIsActive) {
      setIsExitConfirmOpen(true)
      return
    }

    setScreen('home')
    setHomeViewKey((key) => key + 1)
    window.scrollTo({ top: 0 })
  }

  function leaveDailySprint() {
    setGuestState((current) =>
      current.activeSprint?.sprintId === DAILY_SPRINT_ID
        ? { ...current, activeSprint: null }
        : current,
    )
    setIsExitConfirmOpen(false)
    setScreen('home')
    setHomeViewKey((key) => key + 1)
    window.scrollTo({ top: 0 })
  }

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  /* eslint-disable react-hooks/set-state-in-effect -- Browser-only state must hydrate after SSR. */
  useEffect(() => {
    const restoredState = restoreGuestState()
    setGuestState(restoredState)
    try {
      setMuted(localStorage.getItem(SOUND_MUTED_KEY) === 'true')
    } catch {
      setMuted(false)
    }
    if (restoredState.activeSprint) setScreen('play')
    setStorageReady(true)
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const rawBeat = params.get('beat')
    if (rawBeat === null) return

    const beat = Number(rawBeat)
    if (!Number.isSafeInteger(beat) || beat < 0) return

    // eslint-disable-next-line react-hooks/set-state-in-effect -- The URL is only available in the browser after hydration.
    setChallenge({
      beat,
      setId: params.get('set')?.trim() || null,
    })
  }, [])

  useEffect(() => {
    if (!storageReady) return
    try {
      localStorage.setItem(GUEST_STATE_KEY, JSON.stringify(guestState))
    } catch {
      // Storage can be disabled by the browser; the in-memory sprint still works.
    }
  }, [guestState, storageReady])

  useEffect(() => {
    if (!supabase) return

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (!nextSession) setScreen((current) => current === 'profile' ? 'home' : current)
    })

    supabase.auth.getSession().then(({ data }) => setSession(data.session)).catch(() => setSession(null))
    return () => subscription.unsubscribe()
  }, [])

  const userId = session?.user.id
  useEffect(() => {
    if (!userId) return

    let active = true
    fetchUserProfile(userId)
      .then((profile) => {
        if (active) setProfileRecord({ userId, profile })
      })
      .catch(() => {
        if (active) setProfileRecord({ userId, profile: null })
      })

    return () => {
      active = false
    }
  }, [userId])

  const activeUserProfile = userId && profileRecord?.userId === userId ? profileRecord.profile : null
  const userMetadata = session?.user.user_metadata
  const fallbackProfileName = typeof userMetadata?.full_name === 'string' ? userMetadata.full_name : ''
  const fallbackProfileUsername = typeof userMetadata?.username === 'string'
    ? userMetadata.username
    : session?.user.email?.split('@')[0] ?? ''
  useEffect(() => {
    const client = supabase
    if (!storageReady || !userId || syncingRuns.current) return
    if (!client) return
    const pendingRuns = guestState.savedRuns.filter((run) => run.syncedUserId !== userId)
    if (!pendingRuns.length) return

    let active = true
    syncingRuns.current = true

    async function syncGuestRuns() {
      try {
        for (const run of pendingRuns) {
          const { error } = await client!.from('guest_sprint_results').upsert(
            {
              user_id: userId,
              run_id: run.runId,
              sprint_id: run.sprintId,
              sprint_date: run.playedOn,
              score: run.score,
              total_time_seconds: run.totalTimeSeconds,
              streak: run.streak,
              results: run.results,
            },
            { onConflict: 'user_id,run_id', ignoreDuplicates: true },
          )
          if (error) throw error
        }
        if (active) {
          const syncedRunIds = new Set(pendingRuns.map((run) => run.runId))
          setGuestState((current) => ({
            ...current,
            savedRuns: current.savedRuns.map((run) =>
              syncedRunIds.has(run.runId) ? { ...run, syncedUserId: userId } : run,
            ),
          }))
        }
      } catch {
        if (active) showToast('Couldn’t sync your saved score')
      } finally {
        syncingRuns.current = false
      }
    }

    void syncGuestRuns()
    return () => {
      active = false
    }
  }, [guestState.savedRuns, storageReady, userId])

  const handleProgress = useCallback((progress: SprintProgress) => {
    setGuestState((current) => {
      const activeSprint = current.activeSprint
      if (!activeSprint) return current
      if (
        activeSprint.index === progress.index &&
        activeSprint.results === progress.results &&
        activeSprint.selected === progress.selected &&
        activeSprint.timedOut === progress.timedOut &&
        activeSprint.remaining === progress.remaining
      ) {
        return current
      }
      return { ...current, activeSprint: { ...activeSprint, ...progress } }
    })
  }, [])

  function toggleMute() {
    setMuted((current) => {
      const nextMuted = !current
      try {
        localStorage.setItem(SOUND_MUTED_KEY, String(nextMuted))
      } catch {
        // Keep the current preference for this session when storage is unavailable.
      }
      return nextMuted
    })
  }

  function startSprint(sprintId: string) {
    const today = getDateKey()
    const existingSprint = guestState.activeSprint
    if (existingSprint?.sprintId === sprintId && (sprintId !== DAILY_SPRINT_ID || existingSprint.playedOn === today)) {
      setScreen('play')
      return
    }

    setGuestState((current) => ({
      ...current,
      activeSprint: {
        runId: createRunId(),
        sprintId,
        playedOn: today,
        index: 0,
        results: [],
        selected: null,
        timedOut: false,
        remaining: PUZZLE_SECONDS,
      },
    }))
    setScreen('play')
  }

  function handleComplete(finalResults: PuzzleResult[]) {
    const activeSprint = guestState.activeSprint
    if (!activeSprint) return

    const daily = activeSprint.sprintId === DAILY_SPRINT_ID
    const playedOn = getDateKey()
    const nextStreak = daily
      ? nextDailyStreak(guestState.streak, guestState.lastPlayedDate, playedOn)
      : guestState.streak
    const score = scoreSprint(finalResults)
    const nextRating = daily ? guestState.rating + ratingDelta(finalResults) : guestState.rating
    const savedRun: SavedSprintRun = {
      runId: activeSprint.runId,
      sprintId: activeSprint.sprintId,
      playedOn,
      score,
      totalTimeSeconds: finalResults.reduce((total, result) => total + result.seconds, 0),
      streak: nextStreak,
      results: finalResults,
    }

    setGuestState((current) => ({
      ...current,
      rating: nextRating,
      streak: nextStreak,
      lastPlayedDate: daily ? playedOn : current.lastPlayedDate,
      dailyDate: daily ? playedOn : current.dailyDate,
      dailyResults: daily ? finalResults : current.dailyResults,
      activeSprint: null,
      savedRuns: [...current.savedRuns, savedRun],
    }))
    setCompletion({ sprintId: activeSprint.sprintId, results: finalResults, score, streak: nextStreak })
    setScreen('complete')
    window.scrollTo({ top: 0 })
  }

  function viewDailyResult() {
    if (!guestState.dailyResults) return
    setCompletion({
      sprintId: DAILY_SPRINT_ID,
      results: guestState.dailyResults,
      score: scoreSprint(guestState.dailyResults),
      streak: guestState.streak,
    })
    setScreen('complete')
  }

  async function handleShare(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      showToast('Copied')
    } catch {
      showToast('Couldn’t copy — try again')
    }
  }

  function openAuth() {
    setAuthDialogKey((key) => key + 1)
    setIsAuthOpen(true)
  }
  const activeSprint = guestState.activeSprint
  const activePuzzles = activeSprint ? getSprintPuzzles(activeSprint.sprintId) : null
  const hasActiveDailySprint = screen === 'play' && activeSprint?.sprintId === DAILY_SPRINT_ID

  useEffect(() => {
    if (!hasActiveDailySprint) return

    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', warnBeforeLeaving)
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving)
  }, [hasActiveDailySprint])

  function handleAuthenticated(mode: 'sign-in' | 'sign-up') {
    showToast(mode === 'sign-in' ? 'Signed in' : 'Account created')
  }

  return (
    <div className="relative min-h-svh overflow-x-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[80svh] ambient-glow" aria-hidden="true" />

      <div className="relative">
        {screen !== 'play' && (
          <Header
            streak={guestState.streak}
            rating={guestState.rating}
            onHome={requestHome}
            onSignIn={openAuth}
            onProfile={() => setScreen('profile')}
            username={activeUserProfile?.username ?? fallbackProfileUsername}
            signedIn={session !== null}
            muted={muted}
            onToggleMute={toggleMute}
          />
        )}

        <main>
          {(screen === 'home' || (screen === 'profile' && !session)) && (
            <HomeScreen
              key={homeViewKey}
              todayResults={guestState.dailyResults}
              dailyInProgress={activeSprint?.sprintId === DAILY_SPRINT_ID}
              archiveSets={ARCHIVE_SETS}
              challengeBeat={challenge?.beat ?? null}
              challengeSetId={challenge?.setId ?? null}
              onPlay={() => startSprint(DAILY_SPRINT_ID)}
              onPlayArchive={startSprint}
              onViewResult={viewDailyResult}
              onFooterAction={showToast}
              onAccount={openAuth}
            />
          )}
          {screen === 'play' && activeSprint && activePuzzles && (
            <PlayScreen
              key={activeSprint.runId}
              puzzles={activePuzzles}
              initialProgress={activeSprint}
              muted={muted}
              isExitConfirmOpen={isExitConfirmOpen}
              onToggleMute={toggleMute}
              onProgress={handleProgress}
              onExit={requestHome}
              onComplete={handleComplete}
            />
          )}
          {screen === 'complete' && completion && (
            <CompleteScreen
              results={completion.results}
              rating={guestState.rating}
              delta={completion.sprintId === DAILY_SPRINT_ID ? ratingDelta(completion.results) : 0}
              streak={completion.streak}
              score={completion.score}
              setId={completion.sprintId}
              challengeBeat={challenge?.beat ?? null}
              onShare={handleShare}
              onSignIn={openAuth}
              signedIn={session !== null}
              onHome={requestHome}
            />
          )}
          {screen === 'profile' && session && (
            <ProfileScreen
              key={session.user.id}
              userId={session.user.id}
              email={session.user.email ?? ''}
              profile={activeUserProfile}
              fallbackName={fallbackProfileName}
              fallbackUsername={fallbackProfileUsername}
              currentStreak={guestState.streak}
              savedRuns={guestState.savedRuns}
              onBack={requestHome}
              onProfileUpdated={(profile) => setProfileRecord({ userId: session.user.id, profile })}
            />
          )}
        </main>
      </div>

      <AuthDialog
        key={authDialogKey}
        open={isAuthOpen}
        userEmail={session?.user.email ?? null}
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

      <ExitConfirmDialog
        open={isExitConfirmOpen}
        onKeepPlaying={() => setIsExitConfirmOpen(false)}
        onLeave={leaveDailySprint}
      />
    </div>
  )
}
