import { useState, type FormEvent } from 'react'
import type { Profile } from '../types'

interface DialogFrameProps {
  title: string
  intro: string
  onClose: () => void
  children: React.ReactNode
}

function DialogFrame({ title, intro, onClose, children }: DialogFrameProps) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card feature-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close dialog">×</button>
        <p className="eyebrow">CURIO COMMUNITY</p>
        <h2 id="dialog-title">{title}</h2>
        <p className="modal-intro">{intro}</p>
        {children}
      </section>
    </div>
  )
}

export interface PuzzleSubmission {
  creator_handle: string
  category: string
  question: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  correct_option: string
  shortcut_explanation: string
}

interface SubmitPuzzleDialogProps {
  defaultHandle: string
  onClose: () => void
  onSubmit: (puzzle: PuzzleSubmission) => Promise<void>
}

export function SubmitPuzzleDialog({ defaultHandle, onClose, onSubmit }: SubmitPuzzleDialogProps) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'done'>('idle')
  const [form, setForm] = useState<PuzzleSubmission>({
    creator_handle: defaultHandle,
    category: 'Quant',
    question: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: 'A',
    shortcut_explanation: '',
  })

  function update(field: keyof PuzzleSubmission, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      await onSubmit(form)
      setStatus('done')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save your puzzle.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <DialogFrame title={status === 'done' ? 'Puzzle submitted.' : 'Bring a good one.'} intro={status === 'done' ? 'Thanks for adding to the daily brain trust.' : 'Share a sharp question and the shortcut that makes it click.'} onClose={onClose}>
      {status === 'done' ? (
        <div className="success-panel"><span>✓</span><p>Your puzzle is in the review queue.</p><button className="button-primary full-button" onClick={onClose}>Done</button></div>
      ) : (
        <form className="feature-form" onSubmit={handleSubmit}>
          <div className="form-two-col">
            <label>Your handle<input value={form.creator_handle} onChange={(event) => update('creator_handle', event.target.value)} required maxLength={32} /></label>
            <label>Category<select value={form.category} onChange={(event) => update('category', event.target.value)}><option>Quant</option><option>Logic</option><option>Game Theory</option></select></label>
          </div>
          <label>Question<textarea value={form.question} onChange={(event) => update('question', event.target.value)} required rows={3} maxLength={700} /></label>
          <div className="form-two-col">
            {(['option_a', 'option_b', 'option_c', 'option_d'] as const).map((key, index) => (
              <label key={key}>Option {String.fromCharCode(65 + index)}<input value={form[key]} onChange={(event) => update(key, event.target.value)} required maxLength={160} /></label>
            ))}
          </div>
          <label>Correct answer<select value={form.correct_option} onChange={(event) => update('correct_option', event.target.value)}><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option></select></label>
          <label>The shortcut<textarea value={form.shortcut_explanation} onChange={(event) => update('shortcut_explanation', event.target.value)} required rows={3} maxLength={500} /></label>
          {message && <p className="form-message" role="status">{message}</p>}
          <button className="button-primary full-button" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Submit for review'} <span>→</span></button>
        </form>
      )}
    </DialogFrame>
  )
}

interface InterviewDialogProps {
  profile: Profile
  onClose: () => void
  onSave: (profile: Profile) => Promise<void>
}

export function InterviewDialog({ profile, onClose, onSave }: InterviewDialogProps) {
  const [form, setForm] = useState(profile)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [saved, setSaved] = useState(false)

  function update(field: keyof Profile, value: string | boolean) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      await onSave(form)
      setSaved(true)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save your profile.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <DialogFrame title={saved ? 'Profile updated.' : 'Let opportunity find you.'} intro={saved ? 'Your scoutable status is up to date.' : 'Share only what you’re comfortable sharing with teams looking for sharp thinkers.'} onClose={onClose}>
      {saved ? (
        <div className="success-panel"><span>✓</span><p>You’re all set. Your profile is saved.</p><button className="button-primary full-button" onClick={onClose}>Done</button></div>
      ) : (
        <form className="feature-form" onSubmit={handleSubmit}>
          <label className="toggle-row"><span><b>Open to interviews</b><small>Show a Scoutable badge on the public leaderboard.</small></span><input type="checkbox" checked={form.open_to_interviews} onChange={(event) => update('open_to_interviews', event.target.checked)} /></label>
          <label>Curio username
            <div className="username-input"><span>@</span><input value={form.username === 'Guest' ? '' : form.username} onChange={(event) => update('username', event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))} placeholder="your_handle" required minLength={3} maxLength={24} /></div>
          </label>
          <label>Role or college<input value={form.role_or_college} onChange={(event) => update('role_or_college', event.target.value)} placeholder="Student, researcher, analyst…" maxLength={120} /></label>
          <label>Target track<select value={form.target_track} onChange={(event) => update('target_track', event.target.value)}><option value="">Choose a track</option><option>Quant</option><option>Trading</option><option>Research</option><option>Product</option><option>Engineering</option><option>Other</option></select></label>
          <label>LinkedIn URL<input type="url" value={form.linkedin_url} onChange={(event) => update('linkedin_url', event.target.value)} placeholder="https://linkedin.com/in/…" /></label>
          <label>Contact email<input type="email" value={form.contact_email} onChange={(event) => update('contact_email', event.target.value)} placeholder="name@example.com" /></label>
          <p className="privacy-note">Your email and LinkedIn URL stay private. Only your username, ELO, streak, Scoutable status, and target track can appear on the leaderboard.</p>
          {message && <p className="form-message" role="status">{message}</p>}
          <button className="button-primary full-button" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'} <span>→</span></button>
        </form>
      )}
    </DialogFrame>
  )
}
