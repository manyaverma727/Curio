'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { fetchPuzzleStats } from '@/lib/puzzle-stats'
import type { PuzzleStats } from '@/lib/curio-data'

type FeedbackSheetProps = {
  status: 'correct' | 'wrong' | 'timeout'
  puzzleId: string
  aha: [string, string]
  seededStats: PuzzleStats
  isLast: boolean
  onNext: () => void
}

const TITLES = {
  correct: 'Sharp.',
  wrong: 'Not quite.',
  timeout: 'Out of time.',
} as const

export function FeedbackSheet({
  status,
  puzzleId,
  aha,
  seededStats,
  isLast,
  onNext,
}: FeedbackSheetProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [stats, setStats] = useState(seededStats)

  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    let active = true
    fetchPuzzleStats(puzzleId, seededStats).then((nextStats) => {
      if (active) setStats(nextStats)
    })
    return () => {
      active = false
    }
  }, [puzzleId, seededStats])

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 animate-in slide-in-from-bottom-8 fade-in duration-500 ease-out">
      <div
        className="mx-auto max-h-[min(70svh,32rem)] w-full max-w-3xl overflow-y-auto border-t border-hairline bg-popover/90 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 backdrop-blur-xl sm:mb-6 sm:rounded-3xl sm:border sm:px-8 sm:pb-6 sm:pt-6"
        role="status"
        aria-live="polite"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <p
              className={cn(
                'text-base font-semibold tracking-display',
                status === 'correct' ? 'text-primary' : 'text-destructive',
              )}
            >
              {TITLES[status]}
            </p>
            <div className="flex flex-col gap-1.5">
              <p className="text-xs text-muted-foreground">
                <span className="font-mono tabular-nums text-foreground">{stats.correctPercent}%</span>{' '}
                got this right <span aria-hidden="true">•</span> Avg solve time{' '}
                <span className="font-mono tabular-nums text-foreground">{stats.averageSeconds}s</span>
              </p>
              <div
                className="h-1 overflow-hidden rounded-full bg-hairline"
                role="meter"
                aria-label="Players who answered correctly"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={stats.correctPercent}
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-500"
                  style={{ width: `${stats.correctPercent}%` }}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-sm font-semibold tracking-display text-foreground">Aha!</p>
              <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
                {aha[0]}<br />{aha[1]}
              </p>
            </div>
          </div>
          <button
            ref={buttonRef}
            type="button"
            onClick={onNext}
            className="group flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {isLast ? 'See results' : 'Next'}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  )
}
