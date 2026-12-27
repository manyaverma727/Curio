import { useState, type FormEvent } from 'react'
import type { AuthSession } from '../types'
import { beginGoogleSignIn, hasSupabaseConfig, signInWithPassword, signUpWithPassword } from '../lib/supabase'

interface AuthDialogProps {
  onClose: () => void
  onSignedIn: (session: AuthSession) => Promise<void>
}

export function AuthDialog({ onClose, onSignedIn }: AuthDialogProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    if (!hasSupabaseConfig) {
      setMessage('Add your Supabase URL and anon key to .env.local to turn on accounts.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'signin') {
        await onSignedIn(await signInWithPassword(email.trim(), password))
      } else {
        const session = await signUpWithPassword(email.trim(), password)
        if (session) await onSignedIn(session)
        else setMessage('Check your email to confirm your account, then come back to sign in.')
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not sign in. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function continueWithGoogle() {
    if (!hasSupabaseConfig) {
      setMessage('Add your Supabase URL and anon key to .env.local to turn on Google sign-in.')
      return
    }
    setMessage('')
    setBusy(true)
    try {
      await beginGoogleSignIn()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not start Google sign-in.')
      setBusy(false)
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close sign in">×</button>
        <div className="modal-brand-mark">✳</div>
        <p className="eyebrow">YOUR NEXT REP STARTS HERE</p>
        <h2 id="auth-title">Save your progress.</h2>
        <p className="modal-intro">Sign in to keep your ELO, build a streak, and claim your spot on the board.</p>

        <button className="google-button" type="button" onClick={() => void continueWithGoogle()} disabled={busy}>
          <span className="google-g">G</span> Continue with Google
        </button>
        <div className="auth-or"><span />or use email<span /></div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
          <label>Password<input type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="6 characters minimum" required /></label>
          {message && <p className="form-message" role="status">{message}</p>}
          <button className="button-primary full-button" type="submit" disabled={busy}>{busy ? 'One sec…' : mode === 'signin' ? 'Sign in with email' : 'Create account'}</button>
        </form>

        <p className="auth-switch">
          {mode === 'signin' ? 'New to Curio?' : 'Already have an account?'}{' '}
          <button type="button" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setMessage('') }}>
            {mode === 'signin' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
        {!hasSupabaseConfig && <p className="demo-note"><span /> Guest play is ready. Accounts need Supabase keys.</p>}
      </section>
    </div>
  )
}
