export type GameSound = 'click' | 'correct' | 'wrong'

let audioContext: AudioContext | null = null

export function playGameSound(sound: GameSound, muted: boolean) {
  if (muted || typeof window === 'undefined' || !window.AudioContext) return

  try {
    audioContext ??= new window.AudioContext()
    const context = audioContext
    if (context.state === 'suspended') void context.resume()

    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const now = context.currentTime
    const duration = sound === 'click' ? 0.045 : 0.16
    const settings = {
      click: { start: 720, end: 510, volume: 0.035, type: 'triangle' as const },
      correct: { start: 620, end: 880, volume: 0.045, type: 'sine' as const },
      wrong: { start: 170, end: 105, volume: 0.045, type: 'sine' as const },
    }[sound]

    oscillator.type = settings.type
    oscillator.frequency.setValueAtTime(settings.start, now)
    oscillator.frequency.exponentialRampToValueAtTime(settings.end, now + duration)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(settings.volume, now + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(now)
    oscillator.stop(now + duration)
  } catch {
    // Audio is an enhancement. Unsupported or blocked audio must not interrupt a sprint.
  }
}

export function vibrateOnAnswer() {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate(15)
  } catch {
    // Haptics are optional and can be blocked by browser settings.
  }
}
