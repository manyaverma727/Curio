'use client'

import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { upsertUserProfile } from '@/lib/profile-service'
import { supabase } from '@/lib/supabase'

type AuthMode = 'sign-in' | 'sign-up'
type AuthStep = 'credentials' | 'signup-otp' | 'forgot-email' | 'forgot-otp'
type AuthDialogProps = {
  open: boolean
  userEmail: string | null
  onClose: () => void
  onAuthenticated: (mode: AuthMode) => void
}

const inputClassName =
  'h-12 rounded-xl border border-hairline bg-surface px-4 text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50'

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Please try again.'
}

export function AuthDialog({ open, userEmail, onClose, onAuthenticated }: AuthDialogProps) {
  const [mode, setMode] = useState<AuthMode>('sign-in')
  const [step, setStep] = useState<AuthStep>('credentials')
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [openToOpportunities, setOpenToOpportunities] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [isError, setIsError] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!open) return null

  function showMessage(nextMessage: string, error: boolean) {
    setMessage(nextMessage)
    setIsError(error)
  }

  function clearMessage() {
    setMessage(null)
    setIsError(false)
  }

  async function persistSignupProfile(userId: string) {
    await upsertUserProfile({
      id: userId,
      full_name: fullName.trim(),
      username: username.trim().toLowerCase(),
      open_to_opportunities: openToOpportunities,
    })
  }

  async function handleCredentialsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearMessage()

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

      const normalizedUsername = username.trim().toLowerCase()
      if (!/^[a-z0-9_]{3,24}$/.test(normalizedUsername)) {
        showMessage('Use 3–24 lowercase letters, numbers, or underscores for your username.', true)
        return
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            username: normalizedUsername,
            open_to_opportunities: openToOpportunities,
          },
        },
      })
      if (error) throw error

      if (data.session && data.user) {
        await persistSignupProfile(data.user.id)
        onAuthenticated('sign-up')
        onClose()
        return
      }

      setStep('signup-otp')
      showMessage('Enter the 6-digit code we sent to your email.', false)
    } catch (error) {
      showMessage(getErrorMessage(error), true)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSignupVerification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearMessage()
    if (!supabase) {
      showMessage('Authentication is not configured. Add the Supabase URL and public key to the app environment.', true)
      return
    }
    if (otp.length !== 6) {
      showMessage('Enter the 6-digit code from your email.', true)
      return
    }

    setIsSubmitting(true)
    try {
      const { data, error } = await supabase.auth.verifyOtp({ email, token: otp, type: 'signup' })
      if (error) throw error
      if (!data.user) throw new Error('Account verification did not finish. Please request a new code.')
      await persistSignupProfile(data.user.id)
      onAuthenticated('sign-up')
      onClose()
    } catch (error) {
      showMessage(getErrorMessage(error), true)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function resendSignupCode() {
    clearMessage()
    if (!supabase) {
      showMessage('Authentication is not configured. Add the Supabase URL and public key to the app environment.', true)
      return
    }

    setIsSubmitting(true)
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email })
      if (error) throw error
      showMessage('A new verification code is on its way.', false)
    } catch (error) {
      showMessage(getErrorMessage(error), true)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleForgotEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearMessage()
    if (!supabase) {
      showMessage('Authentication is not configured. Add the Supabase URL and public key to the app environment.', true)
      return
    }

    setIsSubmitting(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email)
      if (error) throw error
      setStep('forgot-otp')
      showMessage('Check your email for a 6-digit password reset code.', false)
    } catch (error) {
      showMessage(getErrorMessage(error), true)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handlePasswordReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearMessage()
    if (!supabase) {
      showMessage('Authentication is not configured. Add the Supabase URL and public key to the app environment.', true)
      return
    }
    if (otp.length !== 6) {
      showMessage('Enter the 6-digit code from your email.', true)
      return
    }

    setIsSubmitting(true)
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({ email, token: otp, type: 'recovery' })
      if (verifyError) throw verifyError
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword })
      if (updateError) throw updateError
      showMessage('Password updated. You’re signed in.', false)
      onAuthenticated('sign-in')
      window.setTimeout(onClose, 900)
    } catch (error) {
      showMessage(getErrorMessage(error), true)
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
    clearMessage()
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      onClose()
    } catch (error) {
      showMessage(getErrorMessage(error), true)
    } finally {
      setIsSubmitting(false)
    }
  }

  const title = userEmail
    ? 'Your account'
    : step === 'signup-otp'
      ? 'Verify your email'
      : step === 'forgot-email' || step === 'forgot-otp'
        ? 'Reset password'
        : mode === 'sign-in'
          ? 'Welcome back'
          : 'Sign up'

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
        className="relative max-h-[calc(100svh-4rem)] w-full max-w-sm overflow-y-auto rounded-3xl border border-hairline bg-popover p-6 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication dialog"
          className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        <h2 id="auth-title" className="pr-10 text-2xl font-semibold tracking-display">{title}</h2>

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
        ) : step === 'signup-otp' ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleSignupVerification}>
            <p className="text-sm text-muted-foreground">We sent a verification code to {email}.</p>
            <label className="flex flex-col gap-2 text-sm text-muted-foreground">
              Verification code
              <input
                type="text"
                name="otp"
                autoComplete="one-time-code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                className={`${inputClassName} text-center font-mono tabular-nums tracking-[0.5em]`}
                aria-label="6-digit verification code"
              />
            </label>
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Please wait…' : 'Verify & Continue'}
            </button>
            <button
              type="button"
              onClick={resendSignupCode}
              disabled={isSubmitting}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground disabled:opacity-60"
            >
              Resend code
            </button>
          </form>
        ) : step === 'forgot-email' ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleForgotEmail}>
            <p className="text-sm text-muted-foreground">We’ll email you a code to reset your password.</p>
            <label className="flex flex-col gap-2 text-sm text-muted-foreground">
              Email
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClassName}
                placeholder="you@example.com"
              />
            </label>
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Please wait…' : 'Send reset code'}
            </button>
            <button
              type="button"
              onClick={() => { setStep('credentials'); clearMessage() }}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Back to sign in
            </button>
          </form>
        ) : step === 'forgot-otp' ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handlePasswordReset}>
            <p className="text-sm text-muted-foreground">Enter the code sent to {email} and choose a new password.</p>
            <label className="flex flex-col gap-2 text-sm text-muted-foreground">
              Verification code
              <input
                type="text"
                name="otp"
                autoComplete="one-time-code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                className={`${inputClassName} text-center font-mono tabular-nums tracking-[0.5em]`}
                aria-label="6-digit password reset code"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-muted-foreground">
              New password
              <input
                type="password"
                name="new-password"
                autoComplete="new-password"
                minLength={6}
                required
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className={inputClassName}
              />
            </label>
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Please wait…' : 'Verify & Update Password'}
            </button>
            <button
              type="button"
              onClick={() => { setStep('forgot-email'); setOtp(''); clearMessage() }}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Use a different email
            </button>
          </form>
        ) : (
          <>
            <form className="mt-6 flex flex-col gap-4" onSubmit={handleCredentialsSubmit}>
              {mode === 'sign-up' && (
                <>
                  <label className="flex flex-col gap-2 text-sm text-muted-foreground">
                    Full name
                    <input
                      type="text"
                      name="full-name"
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      className={inputClassName}
                    />
                  </label>
                  <label className="flex flex-col gap-2 text-sm text-muted-foreground">
                    Username
                    <span className="flex h-12 items-center rounded-xl border border-hairline bg-surface px-4 text-foreground transition-colors focus-within:border-primary/50">
                      <span className="text-muted-foreground" aria-hidden="true">@</span>
                      <input
                        type="text"
                        name="username"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        minLength={3}
                        maxLength={24}
                        pattern="[a-z0-9_]{3,24}"
                        required
                        value={username}
                        onChange={(event) => setUsername(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                        className="h-full min-w-0 flex-1 bg-transparent pl-1 text-foreground outline-none placeholder:text-muted-foreground"
                        placeholder="yourname"
                        aria-label="Username"
                      />
                    </span>
                  </label>
                </>
              )}
              <label className="flex flex-col gap-2 text-sm text-muted-foreground">
                Email
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={inputClassName}
                  placeholder="you@example.com"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-muted-foreground">
                Password
                <input
                  type="password"
                  name="password"
                  autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
                  minLength={mode === 'sign-up' ? 6 : undefined}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={inputClassName}
                />
              </label>
              {mode === 'sign-in' ? (
                <button
                  type="button"
                  onClick={() => { setStep('forgot-email'); clearMessage() }}
                  className="-mt-2 self-end text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  Forgot password?
                </button>
              ) : (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={openToOpportunities}
                    onChange={(event) => setOpenToOpportunities(event.target.checked)}
                    className="mt-0.5 size-4 accent-primary"
                  />
                  <span>Are you interested in future opportunities?</span>
                </label>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-[0_10px_40px_-10px_rgba(122,184,255,0.45)] transition-all hover:shadow-[0_14px_50px_-8px_rgba(122,184,255,0.6)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Please wait…' : mode === 'sign-in' ? 'Sign in' : 'Sign up'}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              {mode === 'sign-in' ? 'New to Curio?' : 'Already have an account?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')
                  setStep('credentials')
                  clearMessage()
                }}
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                {mode === 'sign-in' ? 'Sign up' : 'Sign in'}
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
