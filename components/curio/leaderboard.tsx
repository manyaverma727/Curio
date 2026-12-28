import { ArrowLeft } from 'lucide-react'
import { LEADERBOARD } from '@/lib/curio-data'
import { cn } from '@/lib/utils'

export function Leaderboard({ onHome }: { onHome: () => void }) {
  return (
    <div>
      <div className="flex items-baseline justify-between px-3 pb-4">
        <h2 id="leaderboard-heading" className="text-lg font-semibold tracking-display">
          Today&apos;s sharpest
        </h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onHome}
            className="flex h-8 items-center gap-1 rounded-full px-2 text-xs text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Home
          </button>
          <span className="font-mono text-xs text-muted-foreground">Resets 00:00</span>
        </div>
      </div>
      <ol className="flex flex-col">
        {LEADERBOARD.map((entry, i) => (
          <li
            key={entry.handle}
            className="group flex items-center gap-4 rounded-xl px-3 py-3.5 transition-colors hover:bg-surface-strong"
          >
            <span
              className={cn(
                'w-6 font-mono text-sm tabular-nums',
                i === 0 ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="flex-1 truncate text-[15px] font-medium">{entry.handle}</span>
            <span className="hidden font-mono text-xs tabular-nums text-muted-foreground sm:inline">
              {entry.time}
            </span>
            <span className="w-14 text-right font-mono text-sm tabular-nums">{entry.score}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
