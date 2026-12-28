'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, Flame, Share2 } from 'lucide-react'
import type { PuzzleResult } from '@/lib/curio-data'
import { cn } from '@/lib/utils'
import { LogoMark } from './header'

type CompleteScreenProps = {
  results: PuzzleResult[]
  rating: number
  delta: number
  streak: number
  score: number
  setId: string
  challengeBeat: number | null
  onShare: (text: string) => void
  onSignIn: () => void
  signedIn: boolean
  onHome: () => void
}

function formatTime(total: number) {
  const m = Math.floor(total / 60)
  const s = (total % 60).toFixed(1).padStart(4, '0')
  return `${m}:${s}`
}

function getPercentileLabel(score: number) {
  if (score >= 2400) return 'Top 5% • Razor Sharp'
  if (score >= 1900) return 'Top 15% • Sharp'
  if (score >= 1400) return 'Top 35% • Solid'
  return 'Top 60% • Warmup'
}

function formatCountdown(milliseconds: number) {
  const secondsRemaining = Math.ceil(Math.max(0, milliseconds) / 1000)
  const hours = Math.floor(secondsRemaining / 3600)
  const minutes = Math.floor((secondsRemaining % 3600) / 60)
  const seconds = secondsRemaining % 60
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':')
}

function getMillisecondsToMidnight() {
  const now = new Date()
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  return midnight.getTime() - now.getTime()
}

function useDailyCountdown() {
  const [milliseconds, setMilliseconds] = useState(0)

  useEffect(() => {
    const updateCountdown = () => setMilliseconds(getMillisecondsToMidnight())
    const initialUpdate = window.setTimeout(updateCountdown, 0)
    const interval = window.setInterval(updateCountdown, 1000)
    return () => {
      window.clearTimeout(initialUpdate)
      window.clearInterval(interval)
    }
  }, [])

  return formatCountdown(milliseconds)
}

function useCountUp(target: number, durationMs = 900) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(Math.round(target * eased))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, durationMs])
  return value
}

export function CompleteScreen({
  results,
  rating,
  delta,
  streak,
  score,
  setId,
  challengeBeat,
  onShare,
  onSignIn,
  signedIn,
  onHome,
}: CompleteScreenProps) {
  const totalSeconds = results.reduce((sum, r) => sum + r.seconds, 0)
  const solved = results.filter((r) => r.correct).length
  const animatedDelta = useCountUp(delta)
  const animatedRating = rating - delta + animatedDelta
  const percentileLabel = getPercentileLabel(score)
  const countdown = useDailyCountdown()
  const challengeDifference = challengeBeat === null ? null : score - challengeBeat

  const headline = solved === 3 ? 'Flawless.' : solved === 2 ? 'Nicely done.' : solved === 1 ? 'Good start.' : 'Tomorrow’s yours.'

  function share() {
    const grid = results.map((result) => (result.correct ? '🟦' : '⬛')).join('')
    const challengeUrl = `https://curioplay.vercel.app/?beat=${score}&set=${encodeURIComponent(setId)}`
    const text = `Curio #${setId} — I scored ${score} pts (${percentileLabel}). Can you beat it? ${challengeUrl}\n⚡ ${grid}`
    onShare(text)
  }

  return (
    <div className="flex min-h-[calc(100svh-4rem)] items-center justify-center px-5 pb-16">
      <div className="w-full max-w-sm">
        <div className="animate-rise rounded-3xl border border-hairline bg-surface p-7 sm:p-8">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <LogoMark className="size-4 text-foreground" />
              Daily 3
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          </div>

          <h1 className="mt-8 text-4xl font-semibold tracking-display">{headline}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm tabular-nums">{score} pts</span>
            <span className="rounded-full border border-hairline bg-surface px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
              {percentileLabel}
            </span>
          </div>

          {challengeDifference !== null && (
            <p
              className={cn(
                'mt-3 text-sm',
                challengeDifference > 0 ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              {challengeDifference > 0
                ? `You beat the challenge by +${challengeDifference} pts`
                : `Missed by ${Math.abs(challengeDifference)} pts — try again tomorrow.`}
            </p>
          )}

          <div className="mt-6 flex gap-2" aria-label={`${solved} of 3 solved`}>
            {results.map((r, i) => (
              <span
                key={i}
                className={cn(
                  'h-2 flex-1 animate-rise rounded-full',
                  r.correct ? 'bg-primary' : 'bg-destructive',
                )}
                style={{ animationDelay: `${200 + i * 120}ms` }}
              />
            ))}
          </div>

          <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-hairline pt-6">
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Time</dt>
              <dd className="font-mono text-lg tabular-nums">{formatTime(totalSeconds)}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Rating</dt>
              <dd className="flex items-baseline gap-1.5 font-mono tabular-nums">
                <span className="text-lg">{animatedRating}</span>
                <span
                  className={cn('text-xs', delta >= 0 ? 'text-primary' : 'text-destructive')}
                >
                  {delta >= 0 ? '+' : '−'}
                  {Math.abs(animatedDelta)}
                </span>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Streak</dt>
              <dd className="flex items-center gap-1.5 font-mono text-lg tabular-nums">
                <Flame className="size-4 text-warning" aria-hidden="true" />
                {streak}
              </dd>
            </div>
          </dl>

          <p className="mt-5 border-t border-hairline pt-4 text-xs text-muted-foreground">
            Next Daily 3 in{' '}
            <span className="font-mono tabular-nums text-foreground" aria-live="off">
              {countdown}
            </span>
          </p>
        </div>

        <div className="mt-6 flex animate-rise flex-col gap-2" style={{ animationDelay: '200ms' }}>
          <button
            type="button"
            onClick={share}
            className="flex h-13 items-center justify-center gap-2 rounded-full bg-primary text-base font-semibold text-primary-foreground shadow-[0_10px_40px_-10px_rgba(122,184,255,0.6)] transition-all hover:shadow-[0_14px_50px_-8px_rgba(122,184,255,0.75)] active:scale-[0.98]"
          >
            <Share2 className="size-4" aria-hidden="true" />
            Share Result
          </button>
          <button
            type="button"
            onClick={onSignIn}
            className="flex h-12 items-center justify-center rounded-full text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground active:scale-[0.98]"
          >
            {signedIn ? 'Account' : 'Save your score & streak'}
          </button>
          <button
            type="button"
            onClick={onHome}
            className="mt-2 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back home
          </button>
        </div>
      </div>
    </div>
  )
}
