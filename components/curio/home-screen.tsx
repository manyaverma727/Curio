import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { ArchiveSet, PuzzleResult } from '@/lib/curio-data'
import { Leaderboard } from './leaderboard'
import { cn } from '@/lib/utils'

type HomeScreenProps = {
  todayResults: PuzzleResult[] | null
  dailyInProgress: boolean
  archiveSets: ArchiveSet[]
  challengeBeat: number | null
  challengeSetId: string | null
  onPlay: () => void
  onPlayArchive: (sprintId: string) => void
  onViewResult: () => void
  onFooterAction: (label: string) => void
  onAccount: () => void
}

export function HomeScreen({
  todayResults,
  dailyInProgress,
  archiveSets,
  challengeBeat,
  challengeSetId,
  onPlay,
  onPlayArchive,
  onViewResult,
  onFooterAction,
  onAccount,
}: HomeScreenProps) {
  const played = todayResults !== null
  const [activeTab, setActiveTab] = useState<'daily' | 'archive'>('daily')
  const challengeSet = archiveSets.find((set) => set.id === challengeSetId)
  const isChallenged = challengeBeat !== null
  const playChallengeSet = isChallenged && challengeSet !== undefined
  const primaryAction = isChallenged && challengeSet
    ? () => onPlayArchive(challengeSet.id)
    : isChallenged || dailyInProgress
      ? onPlay
      : played
        ? onViewResult
        : onPlay
  const primaryLabel = playChallengeSet
    ? 'Play challenge set'
    : isChallenged
      ? 'Play Daily 3'
      : dailyInProgress
        ? 'Resume Daily 3'
        : played
          ? 'See your result'
          : 'Play Daily 3'

  function goToDailyHome() {
    setActiveTab('daily')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="flex flex-col">
      <section className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center px-5 pb-24 text-center">
        <div className="mb-7 flex animate-rise items-center gap-1 rounded-full border border-hairline bg-surface p-1">
          <button
            type="button"
            aria-pressed={activeTab === 'daily'}
            onClick={() => setActiveTab('daily')}
            className={cn(
              'rounded-full px-4 py-2 text-xs font-medium transition-colors',
              activeTab === 'daily'
                ? 'bg-surface-strong text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            Daily 3
          </button>
          <button
            type="button"
            aria-pressed={activeTab === 'archive'}
            onClick={() => setActiveTab('archive')}
            className={cn(
              'rounded-full px-4 py-2 text-xs font-medium transition-colors',
              activeTab === 'archive'
                ? 'bg-surface-strong text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            The Vault
          </button>
        </div>

        {activeTab === 'daily' ? (
          <>
            <p
              className="animate-rise font-mono text-xs font-medium uppercase tracking-[0.28em] text-muted-foreground"
              style={{ animationDelay: '0ms' }}
            >
              Daily 3
            </p>
            <h1
              className="mt-5 animate-rise text-balance text-5xl font-semibold leading-[1.02] tracking-display sm:text-7xl"
              style={{ animationDelay: '80ms' }}
            >
              Think fast.
              <br />
              <span className="text-muted-foreground">Play sharp.</span>
            </h1>
            <p
              className="mt-6 max-w-xs animate-rise text-pretty text-base leading-relaxed text-muted-foreground sm:max-w-none sm:text-lg"
              style={{ animationDelay: '160ms' }}
            >
              Three daily puzzles. One ticking clock.
            </p>

            <div
              className="mt-10 flex animate-rise flex-col items-center gap-3"
              style={{ animationDelay: '240ms' }}
            >
              {challengeBeat !== null && (
                <p className="rounded-2xl border border-hairline bg-surface px-4 py-3 text-sm text-muted-foreground">
                  A friend scored <span className="font-mono tabular-nums text-foreground">{challengeBeat}</span>{' '}
                  pts. Can you beat it?
                </p>
              )}
              <button
                type="button"
                onClick={primaryAction}
                className="group relative flex h-14 items-center gap-3 rounded-full bg-primary pl-8 pr-6 text-base font-semibold text-primary-foreground shadow-[0_0_0_1px_rgba(122,184,255,0.4),0_10px_40px_-8px_rgba(122,184,255,0.55)] transition-all duration-300 hover:shadow-[0_0_0_1px_rgba(122,184,255,0.6),0_14px_56px_-6px_rgba(122,184,255,0.75)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                {primaryLabel}
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>

            <div
              className="mt-8 flex animate-rise items-center gap-2.5"
              style={{ animationDelay: '320ms' }}
              aria-label={played ? 'Today’s puzzles complete' : '3 puzzles waiting today'}
            >
              {[0, 1, 2].map((i) => {
                const r = todayResults?.[i]
                return (
                  <span
                    key={i}
                    className={cn(
                      'size-1.5 rounded-full transition-colors',
                      !r && 'bg-foreground/20',
                      r?.correct && 'bg-primary',
                      r && !r.correct && 'bg-destructive',
                    )}
                  />
                )
              })}
            </div>
          </>
        ) : (
          <div className="w-full max-w-xl animate-rise text-left">
            <button
              type="button"
              onClick={goToDailyHome}
              className="mb-5 flex h-9 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Home
            </button>
            <div className="mb-6 text-center">
              <h1 className="text-3xl font-semibold tracking-display sm:text-4xl">Past sprints</h1>
              <p className="mt-2 text-sm text-muted-foreground">Pick a set and play at your pace.</p>
            </div>
            <div className="flex flex-col gap-3">
              {archiveSets.map((set) => (
                <article
                  key={set.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-hairline bg-surface px-4 py-4 sm:px-5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-sm font-semibold tracking-display">{set.title}</h2>
                      <span className="rounded-full border border-hairline px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        {set.vibe}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
                      {String(set.puzzles.length).padStart(2, '0')} puzzles
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPlayArchive(set.id)}
                    className="flex h-10 shrink-0 items-center gap-2 rounded-full border border-hairline bg-surface-strong px-4 text-xs font-semibold transition-colors hover:text-foreground active:scale-[0.98]"
                  >
                    Play <ArrowRight className="size-3.5" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="mx-auto w-full max-w-xl px-5 pb-24" aria-labelledby="leaderboard-heading">
        <Leaderboard onHome={goToDailyHome} />
      </section>

      <footer className="mx-auto flex w-full max-w-xl items-center justify-between px-5 pb-10 text-sm text-muted-foreground">
        <span className="font-mono text-xs">© Curio</span>
        <nav className="flex items-center gap-5" aria-label="Footer">
          <button
            type="button"
            onClick={() => onFooterAction('Puzzle submissions open soon')}
            className="transition-colors hover:text-foreground"
          >
            Submit a puzzle
          </button>
          <button
            type="button"
            onClick={onAccount}
            className="transition-colors hover:text-foreground"
          >
            Profile
          </button>
        </nav>
      </footer>
    </div>
  )
}
