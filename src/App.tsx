import { useCallback, useEffect, useRef, useState } from 'react'
import { AuthDialog } from './components/AuthDialog'
import { CompleteScreen, type SprintSummary } from './components/CompleteScreen'
import { InterviewDialog, SubmitPuzzleDialog, type PuzzleSubmission } from './components/FeatureDialogs'
import { Leaderboard } from './components/Leaderboard'
import { SprintScreen } from './components/SprintScreen'
import { DAILY_PUZZLES, DEMO_LEADERBOARD } from './data/puzzles'
import { useSprintTimer } from './hooks/useSprintTimer'
import {
  clearPendingSprint,
  clearSession,
  readPendingSprints,
  readProfile,
  writePendingSprint,
  writeProfile,
  writeSession,
} from './lib/storage'
import {
  fetchLeaderboard,
  hasSupabaseConfig,
  saveProfile,
  saveSprint,
  getCurrentSession,
  signOutFromSupabase,
  submitPuzzle as submitPuzzleToSupabase,
  syncSignedInProfile,
} from './lib/supabase'
import type { AuthSession, LeaderboardPlayer, OptionKey, Profile, SprintAnswer, SprintRecord } from './types'
import './App.css'

type Screen = 'home' | 'sprint' | 'complete'

const initialLeaderboard = DEMO_LEADERBOARD as LeaderboardPlayer[]

function localDate(): string {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return year + '-' + month + '-' + day
}

function daysBetween(first: string, second: string): number {
  return Math.round((new Date(second).getTime() - new Date(first).getTime()) / 86400000)
}

function getInitials(username: string): string {
  return username.slice(0, 2).toUpperCase()
}

function App() {
  const [profile, setProfile] = useState<Profile>(() => readProfile())
  const [session, setSession] = useState<AuthSession | null>(null)
  const [screen, setScreen] = useState<Screen>('home')
  const [leaderboard, setLeaderboard] = useState<LeaderboardPlayer[]>(initialLeaderboard)
  const [leaderboardLoading, setLeaderboardLoading] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<SprintAnswer[]>([])
  const [selectedOption, setSelectedOption] = useState<OptionKey | null>(null)
  const [answered, setAnswered] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [summary, setSummary] = useState<SprintSummary | null>(null)
  const [showAuth, setShowAuth] = useState(false)
  const [showSubmitPuzzle, setShowSubmitPuzzle] = useState(false)
  const [showInterview, setShowInterview] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [copied, setCopied] = useState(false)
  const locked = useRef(false)
  const sprintFinished = useRef(false)
  const sessionSyncStarted = useRef(false)

  const loadLeaderboard = useCallback(async () => {
    if (!hasSupabaseConfig) return
    setLeaderboardLoading(true)
    try {
      setLeaderboard(await fetchLeaderboard())
    } catch {
      setLeaderboard(initialLeaderboard)
    } finally {
      setLeaderboardLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadLeaderboard()
  }, [loadLeaderboard])

  const acceptSession = useCallback(async (nextSession: AuthSession) => {
    setSession(nextSession)
    writeSession(nextSession)
    setShowAuth(false)
    try {
      const synced = await syncSignedInProfile(nextSession, readProfile(), readPendingSprints())
      setProfile(synced)
      writeProfile(synced)
      clearPendingSprint()
      setToast('Your guest sprint is saved.')
      window.setTimeout(() => setToast(''), 3000)
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Signed in. Profile sync will retry later.')
      window.setTimeout(() => setToast(''), 4500)
    }
  }, [])

  useEffect(() => {
    if (!hasSupabaseConfig || sessionSyncStarted.current) return
    sessionSyncStarted.current = true
    void getCurrentSession()
      .then((restoredSession) => {
        if (restoredSession) return acceptSession(restoredSession)
      })
      .catch(() => {
        setToast('Could not restore your Supabase session.')
        window.setTimeout(() => setToast(''), 3500)
      })
  }, [acceptSession])

  const puzzle = DAILY_PUZZLES[currentIndex]
  const timer = useSprintTimer(screen === 'sprint' && !answered, currentIndex, () => handleAnswer(null))

  function handleAnswer(choice: OptionKey | null) {
    if (locked.current || screen !== 'sprint') return
    locked.current = true
    const correct = choice === puzzle.correctOption
    const duration = Math.min(30, Math.max(0.2, timer.elapsedNow()))
    setSelectedOption(choice)
    setIsCorrect(correct)
    setAnswered(true)
    setAnswers((current) => [...current, { selected: choice, correct, seconds: duration }])
  }

  function startSprint() {
    locked.current = false
    sprintFinished.current = false
    setAnswers([])
    setCurrentIndex(0)
    setSelectedOption(null)
    setAnswered(false)
    setSummary(null)
    setScreen('sprint')
  }

  function finishSprint(finalAnswers: SprintAnswer[]) {
    if (sprintFinished.current) return
    sprintFinished.current = true
    const correctCount = finalAnswers.filter((answer) => answer.correct).length
    const totalSeconds = finalAnswers.reduce((total, answer) => total + answer.seconds, 0)
    const eloChange = correctCount * 18 - (finalAnswers.length - correctCount) * 12
    const today = localDate()
    const daysSince = profile.last_played_date ? daysBetween(profile.last_played_date, today) : 99
    const nextStreak = daysSince === 0 ? profile.streak : daysSince === 1 ? profile.streak + 1 : 1
    const nextProfile: Profile = {
      ...profile,
      elo: Math.max(0, profile.elo + eloChange),
      streak: nextStreak,
      last_played_date: today,
      total_correct: profile.total_correct + correctCount,
      avg_solve_seconds: correctCount
        ? (profile.avg_solve_seconds * profile.total_correct +
            (totalSeconds / finalAnswers.length) * correctCount) /
          (profile.total_correct + correctCount)
        : profile.avg_solve_seconds,
    }
    const record: SprintRecord = {
      sprint_date: today,
      score: correctCount,
      total_time_seconds: Number(totalSeconds.toFixed(1)),
      elo_change: eloChange,
      correct_count: correctCount,
    }

    setProfile(nextProfile)
    writeProfile(nextProfile)
    if (session) {
      void saveSprint(session, record)
        .then(() => saveProfile(session, nextProfile))
        .then(() => loadLeaderboard())
        .catch((error: unknown) => {
          setToast(error instanceof Error ? error.message : 'Could not sync this sprint yet.')
          window.setTimeout(() => setToast(''), 3500)
        })
    } else {
      writePendingSprint(record)
      void loadLeaderboard()
    }

    const nextSummary: SprintSummary = {
      correctCount,
      totalSeconds,
      eloChange,
      newElo: nextProfile.elo,
      percentile: Math.min(99, 57 + correctCount * 13),
      streak: nextStreak,
      answers: finalAnswers,
    }
    setSummary(nextSummary)
    setScreen('complete')
  }

  function goToNextPuzzle() {
    if (currentIndex < DAILY_PUZZLES.length - 1) {
      locked.current = false
      setSelectedOption(null)
      setAnswered(false)
      setCurrentIndex((index) => index + 1)
      return
    }
    void finishSprint(answers)
  }

  async function shareScore() {
    if (!summary) return
    const emoji = summary.answers.map((answer) => (answer.correct ? '🟩' : '🟥')).join('')
    const message =
      'Curio Daily Sprint ' + emoji + '\n' +
      summary.correctCount + '/3 puzzles · ' + summary.totalSeconds.toFixed(1) + 's · ' +
      summary.newElo + ' ELO\n' + window.location.origin
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setToast('Clipboard access is unavailable in this browser.')
      window.setTimeout(() => setToast(''), 3000)
    }
  }

  async function submitPuzzle(puzzleToSave: PuzzleSubmission) {
    if (hasSupabaseConfig) {
      await submitPuzzleToSupabase(session, puzzleToSave)
    } else {
      const key = 'curio.puzzle-submissions.v1'
      const previous = JSON.parse(localStorage.getItem(key) || '[]') as PuzzleSubmission[]
      localStorage.setItem(key, JSON.stringify([...previous, puzzleToSave]))
    }
  }

  async function saveInterviewProfile(nextProfile: Profile) {
    setProfile(nextProfile)
    writeProfile(nextProfile)
    if (session) await saveProfile(session, nextProfile)
    setLeaderboard((players) =>
      players.map((player) =>
        player.username === nextProfile.username
          ? { ...player, open_to_interviews: nextProfile.open_to_interviews, target_track: nextProfile.target_track }
          : player,
      ),
    )
    setShowInterview(false)
  }

  async function toggleInterviewAvailability() {
    const nextProfile = { ...profile, open_to_interviews: !profile.open_to_interviews }
    setProfile(nextProfile)
    writeProfile(nextProfile)
    setLeaderboard((players) =>
      players.map((player) =>
        player.username === nextProfile.username
          ? { ...player, open_to_interviews: nextProfile.open_to_interviews, target_track: nextProfile.target_track }
          : player,
      ),
    )
    if (session) {
      try {
        await saveProfile(session, { open_to_interviews: nextProfile.open_to_interviews })
      } catch (error) {
        setToast(error instanceof Error ? error.message : "Could not save your scoutable status.")
        window.setTimeout(() => setToast(""), 3500)
      }
    }
  }

  async function signOut() {
    try {
      await signOutFromSupabase()
      clearSession()
      setSession(null)
      setAccountMenuOpen(false)
      setToast('Signed out. Your guest profile is still here.')
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Could not sign out.')
    }
    window.setTimeout(() => setToast(''), 3000)
  }

  const currentUsername = session ? profile.username : ''
  const dateLabel = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())

  return (
    <div className="app-shell">
      <div className="ambient ambient-left" />
      <div className="ambient ambient-right" />
      <header className="topbar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setScreen('home') }} aria-label="Curio home">
          <span className="brand-symbol"><i /><i /><i /><i /></span>
          <span>curio<span className="brand-period">.</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={screen === 'home' ? 'nav-link nav-active' : 'nav-link'} onClick={() => setScreen('home')}>Play</button>
          <a className="nav-link nav-anchor" href="#leaderboard">Leaderboard</a>
          <button className="nav-link" onClick={() => setShowSubmitPuzzle(true)}>Submit a puzzle</button>
        </nav>
        <div className="topbar-right">
          <div className="top-stat elo-top"><span className="tiny-diamond">◆</span><b>{profile.elo.toLocaleString()}</b><small>ELO</small></div>
          <div className="top-stat streak-top"><span>♨</span><b>{profile.streak}</b></div>
          {session ? (
            <div className="account-wrap">
              <button className="profile-avatar profile-avatar-button" onClick={() => setAccountMenuOpen(!accountMenuOpen)} aria-label="Account menu">{getInitials(profile.username)}</button>
              {accountMenuOpen && <div className="account-menu"><b>@{profile.username}</b><span>Signed in</span><button onClick={signOut}>Sign out</button></div>}
            </div>
          ) : (
            <button className="sign-in-button" onClick={() => setShowAuth(true)}>Sign in <span>↗</span></button>
          )}
        </div>
      </header>

      {!hasSupabaseConfig && (
        <div className="demo-banner"><span className="demo-dot" /> Demo mode · Your sprint and profile are saved on this device <button onClick={() => setShowAuth(true)}>Connect an account <span>→</span></button></div>
      )}

      <main className="page-content">
        {screen === 'home' && (
          <div className="home-layout">
            <div className="home-main-column">
              <section className="hero-panel">
                <div className="hero-copy">
                  <div className="hero-eyebrow"><span className="eyebrow-icon">✳</span> THE DAILY BRAINSTRETCH <span className="eyebrow-separator">·</span> {dateLabel.toUpperCase()}</div>
                  <h1>Think sharply.<br /><em>Move up.</em></h1>
                  <p className="hero-description">Three short puzzles. One stronger instinct.<br className="desktop-break" /> Build your edge, one day at a time.</p>
                  <div className="hero-tags"><span><i className="tag-dot quant-dot" />Quant</span><span><i className="tag-dot logic-dot" />Logic</span><span><i className="tag-dot game-dot" />Game theory</span><b>3 puzzles · ~2 min</b></div>
                  <button className="button-primary start-button" onClick={startSprint}>Start today’s sprint <span>→</span></button>
                  <div className="hero-underline"><span>Quick. Competitive. Worth your time.</span><span className="keyboard-hint">NO SIGN-IN NEEDED <kbd>↵</kbd></span></div>
                </div>
                <div className="hero-visual" aria-hidden="true">
                  <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" /><div className="visual-spark">✳</div>
                  <div className="visual-core"><span>CURIO<br />INDEX</span><strong>03</strong><small>DAILY SET</small></div>
                  <div className="float-card float-quant"><span>01 / QUANT</span><b>Expected value</b><i>↗</i></div>
                  <div className="float-card float-logic"><span>02 / LOGIC</span><b>Deduction</b><i>✓</i></div>
                  <div className="float-card float-game"><span>03 / GAME THEORY</span><b>Nash equilibrium</b><i>↗</i></div>
                  <span className="visual-axis axis-top">MIND OVER MOMENT</span><span className="visual-axis axis-bottom">EST. 02 MIN</span>
                </div>
              </section>

              <div className="metric-strip">
                <div><span className="metric-icon metric-green">↗</span><span><b>+18 ELO</b><small>for a correct answer</small></span></div>
                <i />
                <div><span className="metric-icon metric-red">−</span><span><b>−12 ELO</b><small>for a miss</small></span></div>
                <i />
                <div><span className="metric-icon metric-amber">♨</span><span><b>Keep the streak</b><small>one sprint each day</small></span></div>
              </div>

              <div className="feature-grid">
                <button className="feature-card submit-card" onClick={() => setShowSubmitPuzzle(true)}>
                  <span className="feature-card-icon">✳</span><span className="feature-card-copy"><b>Got a good puzzle?</b><small>Put the community to the test.</small></span><span className="feature-arrow">↗</span>
                </button>
                <div className="feature-card interview-card">
                  <span className="feature-card-icon">◎</span>
                  <button className="feature-card-copy feature-card-edit" type="button" onClick={() => setShowInterview(true)}>
                    <b>{profile.open_to_interviews ? 'You’re scoutable' : 'Open to interviews?'}</b>
                    <small>{profile.open_to_interviews ? 'Edit your profile and target track.' : 'Let the right teams find you.'}</small>
                  </button>
                  <button
                    className={profile.open_to_interviews ? 'mini-toggle is-on' : 'mini-toggle'}
                    type="button"
                    role="switch"
                    aria-checked={profile.open_to_interviews}
                    aria-label="Open to interviews"
                    onClick={() => void toggleInterviewAvailability()}
                  ><span /></button>
                </div>
              </div>
            </div>

            <aside className="home-side-column" id="leaderboard">
              <Leaderboard players={leaderboard} loading={leaderboardLoading} currentUsername={currentUsername} />
              <div className="side-note"><span className="note-star">✳</span><p><b>Made for curious minds.</b><br />A little rigor goes a long way.</p><span>CURIO, DAILY</span></div>
            </aside>
          </div>
        )}

        {screen === 'sprint' && (
          <div className="play-view">
            <div className="play-header"><button className="back-link" onClick={() => setScreen('home')}>← Exit sprint</button><span className="play-brand">curio<span>.</span></span><span className="play-e-lo"><span>◆</span> {profile.elo.toLocaleString()}</span></div>
            <SprintScreen
              puzzle={puzzle}
              puzzleIndex={currentIndex}
              secondsLeft={timer.secondsLeft}
              selectedOption={selectedOption}
              answered={answered}
              isCorrect={isCorrect}
              onSelect={handleAnswer}
              onNext={goToNextPuzzle}
            />
          </div>
        )}

        {screen === 'complete' && summary && (
          <div className="play-view complete-view">
            <div className="play-header"><button className="back-link" onClick={() => setScreen('home')}>← Back to Curio</button><span className="play-brand">curio<span>.</span></span><span className="play-e-lo"><span>◆</span> {profile.elo.toLocaleString()}</span></div>
            <CompleteScreen summary={summary} onShare={() => void shareScore()} copied={copied} onHome={() => setScreen('home')} onPlayAgain={startSprint} />
            {!session && <div className="save-elo-card"><div className="save-elo-icon">↗</div><div><b>Claim your score and @username</b><span>Sign in with Google or email to save this sprint to your profile.</span></div><button className="button-primary" onClick={() => setShowAuth(true)}>Save my ELO <span>→</span></button></div>}
          </div>
        )}
      </main>

      <footer className="site-footer"><span>© 2025 CURIO</span><span>Stay curious. Stay sharp.</span><span>BUILT FOR THE NEXT MOVE <b>✳</b></span></footer>

      {showAuth && <AuthDialog onClose={() => setShowAuth(false)} onSignedIn={acceptSession} />}
      {showSubmitPuzzle && <SubmitPuzzleDialog defaultHandle={session ? profile.username : 'Guest'} onClose={() => setShowSubmitPuzzle(false)} onSubmit={submitPuzzle} />}
      {showInterview && <InterviewDialog profile={profile} onClose={() => setShowInterview(false)} onSave={saveInterviewProfile} />}
      {toast && <div className="toast" role="status"><span>✓</span>{toast}</div>}
    </div>
  )
}

export default App
