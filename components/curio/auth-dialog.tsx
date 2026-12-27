'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { supabase } from '@/lib/supabase'

type AuthMode = 'sign-in' | 'sign-up'
type AuthDialogProps = {
  open: boolean
  userEmail: string | null
  onClose: () => void
  onAuthenticated: (mode: AuthMode) => void
}

export function AuthDialog({ open, userEmail, onClose, onAuthenticated }: AuthDialogProps) {
  const [mode, setMode] = useState<AuthMode>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [isError, setIsError] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setMode('sign-in')
    setEmail(userEmail ?? '')
    setPassword('')
    setMessage(null)
    setIsError(false)
  }, [open, userEmail])

  if (!open) return null

  function showMessage(nextMessage: string, error: boolean) {
    setMessage(nextMessage)
    setIsError(error)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    setIsError(false)

    if (!supabase) {
      showMessage('Authentication is not configured. Add the Supabase URL and public key to the app environment.', true)
      return
    }

    setIsSubmitting(true)
    try {
      if (mode === 'sign-in') {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        if (!data.session) {
          showMessage('Sign in did not return an active session. Please try again.', true)
          return
        }
        onAuthenticated('sign-in')
        onClose()
        return
      }

      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) throw error
      if (data.session) {
        onAuthenticated('sign-up')
        onClose()
        return
      }

      showMessage('Check your email to confirm your account, then sign in.', false)
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Please try again.'
      showMessage(detail, true)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSignOut() {
    if (!supabase) {
      showMessage('Authentication is not configured. Add the Supabase URL and public key to the app environment.', true)
      return
    }

    setIsSubmitting(true)
    setMessage(null)
    setIsError(false)
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      onClose()
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Please try again.'
      showMessage(detail, true)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-5 py-8 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="relative w-full max-w-sm rounded-3xl border border-hairline bg-popover p-6 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication dialog"
          className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        <h2 id="auth-title" className="pr-10 text-2xl font-semibold tracking-display">
          {userEmail ? 'Your account' : mode === 'sign-in' ? 'Welcome back' : 'Create account'}
        </h2>

        {userEmail ? (
          <div className="mt-6">
            <p className="break-all text-sm text-muted-foreground">{userEmail}</p>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSubmitting}
              className="mt-6 flex h-12 w-full items-center justify-center rounded-full border border-hairline text-sm font-medium transition-colors hover:bg-surface-strong disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        ) : (
          <>
            <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
              <label className="flex flex-col gap-2 text-sm text-muted-foreground">
                Email
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-12 rounded-xl border border-hairline bg-surface px-4 text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50"
                  placeholder="you@example.com"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-muted-foreground">
                Password
                <input
                  type="password"
                  name="password"
                  autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 rounded-xl border border-hairline bg-surface px-4 text-foreground outline-none transition-colors focus:border-primary/50"
                />
              </label>
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-[0_10px_40px_-10px_rgba(122,184,255,0.45)] transition-all hover:shadow-[0_14px_50px_-8px_rgba(122,184,255,0.6)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Please wait…' : mode === 'sign-in' ? 'Sign in' : 'Create account'}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              {mode === 'sign-in' ? 'New to Curio?' : 'Already have an account?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')
                  setMessage(null)
                  setIsError(false)
                }}
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                {mode === 'sign-in' ? 'Create account' : 'Sign in'}
              </button>
            </p>
          </>
        )}

        {message && (
          <p
            role={isError ? 'alert' : 'status'}
            className={`mt-4 rounded-xl border px-3 py-2.5 text-sm ${
              isError
                ? 'border-destructive/30 bg-destructive/10 text-destructive'
                : 'border-primary/20 bg-primary/5 text-foreground'
            }`}
          >
            {message}
          </p>
        )}
      </section>
    </div>
  )
}
