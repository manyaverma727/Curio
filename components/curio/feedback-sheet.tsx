'use client'

import { useEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type FeedbackSheetProps = {
  status: 'correct' | 'wrong' | 'timeout'
  takeaway: string
  isLast: boolean
  onNext: () => void
}

const TITLES = {
  correct: 'Sharp.',
  wrong: 'Not quite.',
  timeout: 'Out of time.',
} as const

export function FeedbackSheet({ status, takeaway, isLast, onNext }: FeedbackSheetProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 animate-in slide-in-from-bottom-8 fade-in duration-500 ease-out">
      <div
        className="mx-auto w-full max-w-3xl border-t border-hairline bg-popover/90 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 backdrop-blur-xl sm:mb-6 sm:rounded-3xl sm:border sm:px-8 sm:pb-6 sm:pt-6"
        role="status"
        aria-live="polite"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div className="flex flex-col gap-1.5">
            <p
              className={cn(
                'text-base font-semibold tracking-display',
                status === 'correct' ? 'text-primary' : 'text-destructive',
              )}
            >
              {TITLES[status]}
            </p>
            <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{takeaway}</p>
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
