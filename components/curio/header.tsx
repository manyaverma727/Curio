import { Flame, UserRound, Volume2, VolumeX } from 'lucide-react'

type HeaderProps = {
  streak: number
  rating: number
  onHome: () => void
  onSignIn: () => void
  onProfile: () => void
  username?: string | null
  signedIn: boolean
  muted: boolean
  onToggleMute: () => void
}

type SoundToggleProps = {
  muted: boolean
  onToggle: () => void
}

export function LogoMark({ className = 'size-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="15" cy="9" r="3" className="fill-primary" />
    </svg>
  )
}

export function SoundToggle({ muted, onToggle }: SoundToggleProps) {
  const Icon = muted ? VolumeX : Volume2
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      aria-pressed={!muted}
      className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground active:scale-[0.98]"
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  )
}

export function Header({
  streak,
  rating,
  onHome,
  onSignIn,
  onProfile,
  username,
  signedIn,
  muted,
  onToggleMute,
}: HeaderProps) {
  return (
    <header className="relative z-10 mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5 sm:px-8">
      <button
        type="button"
        onClick={onHome}
        className="flex items-center gap-2.5 rounded-lg text-foreground transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4"
        aria-label="Curio home"
      >
        <LogoMark />
        <span className="text-lg font-semibold tracking-display">Curio</span>
      </button>

      <div className="flex items-center gap-2 sm:gap-3">
        <div
          className="flex h-9 items-center gap-3 rounded-full border border-hairline bg-surface px-3.5 text-sm"
          aria-label={`Streak ${streak} days, rating ${rating}`}
        >
          <span className="flex items-center gap-1.5">
            <Flame className="size-3.5 text-warning" aria-hidden="true" />
            <span className="font-mono tabular-nums">{streak}</span>
          </span>
          <span className="h-3.5 w-px bg-hairline" aria-hidden="true" />
          <span className="font-mono tabular-nums text-muted-foreground">
            <span className="text-foreground">{rating}</span>
          </span>
        </div>
        <SoundToggle muted={muted} onToggle={onToggleMute} />
        {signedIn ? (
          <button
            type="button"
            onClick={onProfile}
            aria-label={username ? `Open profile for @${username}` : 'Open profile'}
            className="flex h-9 items-center gap-2 rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground active:scale-[0.98]"
          >
            <UserRound className="size-4" aria-hidden="true" />
            {username ? <span className="hidden sm:inline">@{username}</span> : null}
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="h-9 rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground active:scale-[0.98]"
          >
            Sign in
          </button>
        )}
      </div>
    </header>
  )
}
