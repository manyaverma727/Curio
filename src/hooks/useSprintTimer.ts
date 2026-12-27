import { useEffect, useRef, useState } from 'react'

const PUZZLE_SECONDS = 30

export function useSprintTimer(
  enabled: boolean,
  puzzleIndex: number,
  onExpire: () => void,
): { secondsLeft: number; elapsedNow: () => number } {
  const [secondsLeft, setSecondsLeft] = useState(PUZZLE_SECONDS)
  const startedAt = useRef(0)
  const expireRef = useRef(onExpire)

  useEffect(() => {
    expireRef.current = onExpire
  }, [onExpire])

  useEffect(() => {
    if (!enabled) return
    startedAt.current = performance.now()
    setSecondsLeft(PUZZLE_SECONDS)
    let expired = false

    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startedAt.current
      const remaining = Math.max(0, PUZZLE_SECONDS - elapsed / 1000)
      setSecondsLeft(Math.ceil(remaining))
      if (remaining <= 0 && !expired) {
        expired = true
        window.clearInterval(interval)
        expireRef.current()
      }
    }, 80)

    return () => window.clearInterval(interval)
  }, [enabled, puzzleIndex])

  return {
    secondsLeft,
    elapsedNow: () => (startedAt.current ? (performance.now() - startedAt.current) / 1000 : 0),
  }
}
