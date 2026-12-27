import { ArrowRight } from 'lucide-react'
import type { PuzzleResult } from '@/lib/curio-data'
import { Leaderboard } from './leaderboard'
import { cn } from '@/lib/utils'

type HomeScreenProps = {
  todayResults: PuzzleResult[] | null
  onPlay: () => void
  onViewResult: () => void
  onFooterAction: (label: string) => void
}

export function HomeScreen({ todayResults, onPlay, onViewResult, onFooterAction }: HomeScreenProps) {
  const played = todayResults !== null

  return (
    <div className="flex flex-col">
      <section className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center px-5 pb-24 text-center">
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

        <div className="mt-10 animate-rise" style={{ animationDelay: '240ms' }}>
          <button
            type="button"
            onClick={played ? onViewResult : onPlay}
            className="group relative flex h-14 items-center gap-3 rounded-full bg-primary pl-8 pr-6 text-base font-semibold text-primary-foreground shadow-[0_0_0_1px_rgba(122,184,255,0.4),0_10px_40px_-8px_rgba(122,184,255,0.55)] transition-all duration-300 hover:shadow-[0_0_0_1px_rgba(122,184,255,0.6),0_14px_56px_-6px_rgba(122,184,255,0.75)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            {played ? 'See your result' : 'Play Today'}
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
      </section>

      <section className="mx-auto w-full max-w-xl px-5 pb-24" aria-labelledby="leaderboard-heading">
        <Leaderboard />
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
            onClick={() => onFooterAction('Profiles arrive with sign in')}
            className="transition-colors hover:text-foreground"
          >
            Profile
          </button>
        </nav>
      </footer>
    </div>
  )
}
