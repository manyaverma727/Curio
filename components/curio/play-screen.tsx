'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, X } from 'lucide-react'
import { PUZZLE_SECONDS, type Puzzle, type PuzzleResult, type SprintProgress } from '@/lib/curio-data'
import { cn } from '@/lib/utils'
import { FeedbackSheet } from './feedback-sheet'
import { LogoMark, SoundToggle } from './header'
import { playGameSound, vibrateOnAnswer } from '@/lib/game-feedback'
import { recordPuzzleAnswer } from '@/lib/puzzle-stats'

const KEYS = ['A', 'B', 'C', 'D'] as const

type PlayScreenProps = {
  puzzles: Puzzle[]
  initialProgress: SprintProgress
  muted: boolean
  isExitConfirmOpen: boolean
  onToggleMute: () => void
  onProgress: (progress: SprintProgress) => void
  onExit: () => void
  onComplete: (results: PuzzleResult[]) => void
}

export function PlayScreen({
  puzzles,
  initialProgress,
  muted,
  isExitConfirmOpen,
  onToggleMute,
  onProgress,
  onExit,
  onComplete,
}: PlayScreenProps) {
  const [index, setIndex] = useState(initialProgress.index)
  const [results, setResults] = useState(initialProgress.results)
  const [selected, setSelected] = useState<number | null>(initialProgress.selected)
  const [timedOut, setTimedOut] = useState(initialProgress.timedOut)
  const [remaining, setRemaining] = useState(initialProgress.remaining)
  const startRef = useRef(0)
  const remainingRef = useRef(initialProgress.remaining)

  const puzzle = puzzles[index]
  const locked = selected !== null || timedOut
  const isLast = index === puzzles.length - 1
  const remainingSeconds = Math.ceil(remaining)

  // Pause the clock while an answer is locked or the exit confirmation is open.
  useEffect(() => {
    if (locked || isExitConfirmOpen) return
    startRef.current = performance.now() - (PUZZLE_SECONDS - remainingRef.current) * 1000
    let frame = 0
    const tick = () => {
      const elapsed = (performance.now() - startRef.current) / 1000
      const left = Math.max(0, PUZZLE_SECONDS - elapsed)
      remainingRef.current = left
      setRemaining(left)
      if (left <= 0) {
        playGameSound('wrong', muted)
        void recordPuzzleAnswer(puzzle.id, false, PUZZLE_SECONDS)
        setTimedOut(true)
        setResults((prev) => [...prev, { correct: false, seconds: PUZZLE_SECONDS }])
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [index, isExitConfirmOpen, locked, muted, puzzle.id])

  useEffect(() => {
    onProgress({ index, results, selected, timedOut, remaining: remainingSeconds })
  }, [index, results, selected, timedOut, remainingSeconds, onProgress])

  function choose(optionIndex: number) {
    if (locked) return
    const seconds = Math.min(PUZZLE_SECONDS, (performance.now() - startRef.current) / 1000)
    const isCorrect = optionIndex === puzzle.answerIndex
    playGameSound('click', muted)
    window.setTimeout(() => playGameSound(isCorrect ? 'correct' : 'wrong', muted), 45)
    vibrateOnAnswer()
    void recordPuzzleAnswer(puzzle.id, isCorrect, seconds)
    setSelected(optionIndex)
    setResults((prev) => [...prev, { correct: isCorrect, seconds }])
  }

  function next() {
    if (isLast) {
      onComplete(results)
      return
    }
    setSelected(null)
    setTimedOut(false)
    remainingRef.current = PUZZLE_SECONDS
    setRemaining(PUZZLE_SECONDS)
    setIndex((i) => i + 1)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const key = e.key.toUpperCase()
      const letter = KEYS.indexOf(key as (typeof KEYS)[number])
      const digit = ['1', '2', '3', '4'].indexOf(key)
      const choice = letter >= 0 ? letter : digit
      if (choice >= 0 && !locked) {
        e.preventDefault()
        choose(choice)
      } else if ((e.key === 'Enter' || e.code === 'Space') && locked && results.length > index) {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const fraction = remaining / PUZZLE_SECONDS
  const barColor =
    remaining <= 5 ? 'bg-destructive' : remaining <= 10 ? 'bg-warning' : 'bg-primary'
  const textColor = remaining <= 10 ? 'text-warning' : 'text-foreground'
  const pulseTimer = remaining > 0 && remaining <= 5 && !locked

  const correct = selected === puzzle.answerIndex

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col px-5 pb-48 pt-6 sm:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onExit}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground"
            aria-label="Back to home"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onExit}
            className="flex shrink-0 items-center gap-1.5 rounded-lg text-foreground transition-opacity hover:opacity-80"
            aria-label="Curio home"
          >
            <LogoMark className="size-4" />
            <span className="text-sm font-semibold tracking-display">Curio</span>
          </button>
          <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
            <span className="text-foreground">{String(index + 1).padStart(2, '0')}</span>
            {' / '}
            {String(puzzles.length).padStart(2, '0')}
          </span>
        </div>
        <span
          className={cn(
            'font-mono text-sm tabular-nums transition-colors duration-500',
            textColor,
            pulseTimer && 'animate-pulse',
          )}
          aria-live="off"
        >
          {remainingSeconds.toString().padStart(2, '0')}s
        </span>
        <div className="-mr-2 flex items-center gap-1">
          <SoundToggle muted={muted} onToggle={onToggleMute} />
          <button
            type="button"
            onClick={onExit}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground"
            aria-label="Quit sprint"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className="mt-4 h-0.5 w-full overflow-hidden rounded-full bg-hairline"
        role="progressbar"
        aria-label="Time remaining"
        aria-valuemin={0}
        aria-valuemax={PUZZLE_SECONDS}
        aria-valuenow={remainingSeconds}
      >
        <div
          className={cn('h-full origin-left rounded-full transition-colors duration-500', barColor)}
          style={{ transform: `scaleX(${fraction})` }}
        />
      </div>

      <div key={puzzle.id} className="flex flex-1 flex-col justify-center gap-10 py-12 sm:gap-14">
        <section
          className="animate-rise rounded-3xl border border-hairline bg-surface px-6 py-10 sm:px-12 sm:py-16"
          aria-labelledby="puzzle-prompt"
        >
          <h1
            id="puzzle-prompt"
            className="text-pretty text-2xl font-medium leading-snug tracking-display sm:text-[2rem] sm:leading-tight"
          >
            {puzzle.prompt}
          </h1>
        </section>

        <div
          className="grid animate-rise grid-cols-1 gap-3 sm:grid-cols-2"
          style={{ animationDelay: '90ms' }}
          role="group"
          aria-label="Answer options"
        >
          {puzzle.options.map((option, i) => {
            const isChosen = selected === i
            const isAnswer = i === puzzle.answerIndex
            const showCorrect = locked && isAnswer
            const showWrong = locked && isChosen && !isAnswer
            return (
              <button
                key={option}
                type="button"
                onClick={() => choose(i)}
                disabled={locked}
                aria-pressed={isChosen}
                className={cn(
                  'flex min-h-14 items-center gap-4 rounded-2xl border px-4 py-3 text-left text-base font-medium transition-all duration-300',
                  !locked &&
                    'border-hairline bg-surface hover:border-foreground/20 hover:bg-surface-strong active:scale-[0.98]',
                  locked && !showCorrect && !showWrong && 'border-hairline bg-surface opacity-40',
                  showCorrect &&
                    'border-primary/60 bg-primary/10 text-foreground shadow-[0_0_32px_-6px_rgba(122,184,255,0.5)]',
                  showWrong &&
                    'border-destructive/60 bg-destructive/10 shadow-[0_0_32px_-6px_rgba(255,122,107,0.45)]',
                )}
              >
                <kbd
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-md border font-mono text-xs transition-colors',
                    showCorrect
                      ? 'border-primary/50 text-primary'
                      : showWrong
                        ? 'border-destructive/50 text-destructive'
                        : 'border-hairline text-muted-foreground',
                  )}
                >
                  {KEYS[i]}
                </kbd>
                <span>{option}</span>
              </button>
            )
          })}
        </div>
      </div>

      {locked && results.length > index && (
        <FeedbackSheet
          status={timedOut && selected === null ? 'timeout' : correct ? 'correct' : 'wrong'}
          puzzleId={puzzle.id}
          aha={puzzle.aha}
          seededStats={puzzle.seededStats}
          isLast={isLast}
          onNext={next}
        />
      )}
    </div>
  )
}
