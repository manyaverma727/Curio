'use client'

import { useEffect, useRef } from 'react'

type ExitConfirmDialogProps = {
  open: boolean
  onKeepPlaying: () => void
  onLeave: () => void
}

export function ExitConfirmDialog({ open, onKeepPlaying, onLeave }: ExitConfirmDialogProps) {
  const keepPlayingRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (open) keepPlayingRef.current?.focus({ preventScroll: true })
  }, [open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-5 py-8 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onKeepPlaying()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="leave-puzzle-title"
        aria-describedby="leave-puzzle-description"
        className="w-full max-w-sm rounded-3xl border border-hairline bg-popover p-6 shadow-2xl sm:p-8"
      >
        <h2 id="leave-puzzle-title" className="text-2xl font-semibold tracking-display">
          Leave today&apos;s puzzle?
        </h2>
        <p id="leave-puzzle-description" className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Your current progress and timer will be lost.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button
            ref={keepPlayingRef}
            type="button"
            onClick={onKeepPlaying}
            className="flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 active:scale-[0.98]"
          >
            Keep Playing
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="flex h-11 items-center justify-center rounded-full border border-destructive/30 bg-destructive/10 px-5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/15 active:scale-[0.98]"
          >
            Leave
          </button>
        </div>
      </section>
    </div>
  )
}
