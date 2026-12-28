'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Check, Flame, Pencil, X } from 'lucide-react'
import type { SavedSprintRun } from '@/lib/curio-data'
import {
  fetchUserSprintAttempts,
  upsertUserProfile,
  type SprintAttempt,
  type UserProfile,
} from '@/lib/profile-service'

type ProfileScreenProps = {
  userId: string
  email: string
  profile: UserProfile | null
  fallbackName: string
  fallbackUsername: string
  currentStreak: number
  savedRuns: SavedSprintRun[]
  onBack: () => void
  onProfileUpdated: (profile: UserProfile) => void
}

type HistoryEntry = {
  id: string
  date: string
  score: number
  time: number
  sprintId: string
}

const fieldClassName =
  'h-11 w-full rounded-xl border border-hairline bg-surface px-3 text-sm text-foreground outline-none transition-colors focus:border-primary/50'

function makeSafeUsername(value: string, userId: string) {
  const username = value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 24)
  return username.length >= 3 ? username : `user_${userId.slice(0, 8)}`
}

function formatHistoryDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T12:00:00`)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-hairline bg-surface p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-2 font-mono text-2xl font-medium tabular-nums">{value.toLocaleString()}</p>
    </div>
  )
}

export function ProfileScreen({
  userId,
  email,
  profile,
  fallbackName,
  fallbackUsername,
  currentStreak,
  savedRuns,
  onBack,
  onProfileUpdated,
}: ProfileScreenProps) {
  const [attempts, setAttempts] = useState<SprintAttempt[] | null>(null)
  const [historyLoading, setHistoryLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [draftName, setDraftName] = useState('')
  const [draftUsername, setDraftUsername] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [isError, setIsError] = useState(false)

  const fullName = profile?.full_name || fallbackName || 'Curio player'
  const username = profile?.username || makeSafeUsername(fallbackUsername, userId)
  const openToOpportunities = profile?.open_to_opportunities ?? false

  useEffect(() => {
    let active = true
    fetchUserSprintAttempts(userId)
      .then((result) => {
        if (active) setAttempts(result)
      })
      .catch(() => {
        if (active) setAttempts(null)
      })
      .finally(() => {
        if (active) setHistoryLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId])

  const history = useMemo<HistoryEntry[]>(() => {
    if (attempts && attempts.length > 0) {
      return attempts.map((attempt) => ({
        id: attempt.id,
        date: attempt.sprint_date || attempt.created_at,
        score: attempt.score,
        time: attempt.total_time_seconds,
        sprintId: 'daily',
      }))
    }

    return [...savedRuns]
      .sort((a, b) => b.playedOn.localeCompare(a.playedOn))
      .slice(0, 10)
      .map((run) => ({
        id: run.runId,
        date: run.playedOn,
        score: run.score,
        time: run.totalTimeSeconds,
        sprintId: run.sprintId,
      }))
  }, [attempts, savedRuns])

  const stats = useMemo(() => {
    if (attempts && attempts.length > 0) {
      const scores = attempts.map((attempt) => attempt.score)
      return {
        bestScore: Math.max(...scores),
        averageScore: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length),
        totalSprints: attempts.length,
        puzzlesCompleted: attempts.length * 3,
      }
    }

    const scores = savedRuns.map((run) => run.score)
    return {
      bestScore: scores.length ? Math.max(...scores) : 0,
      averageScore: scores.length
        ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
        : 0,
      totalSprints: savedRuns.length,
      puzzlesCompleted: savedRuns.reduce((sum, run) => sum + run.results.length, 0),
    }
  }, [attempts, savedRuns])

  async function saveProfile(nextName: string, nextUsername: string, nextOpenToOpportunities: boolean) {
    const normalizedUsername = nextUsername.trim().toLowerCase()
    if (!/^[a-z0-9_]{3,24}$/.test(normalizedUsername)) {
      setMessage('Use 3–24 lowercase letters, numbers, or underscores for your username.')
      setIsError(true)
      return
    }

    setIsSaving(true)
    setMessage(null)
    setIsError(false)
    try {
      const updated = await upsertUserProfile({
        id: userId,
        full_name: nextName.trim(),
        username: normalizedUsername,
        open_to_opportunities: nextOpenToOpportunities,
      })
      onProfileUpdated({
        ...updated,
        streak: profile?.streak ?? currentStreak,
        elo: profile?.elo ?? 1000,
      })
      setMessage('Profile saved.')
      setIsEditing(false)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save your profile. Please try again.')
      setIsError(true)
    } finally {
      setIsSaving(false)
    }
  }

  function beginEditing() {
    setDraftName(fullName)
    setDraftUsername(username)
    setMessage(null)
    setIsError(false)
    setIsEditing(true)
  }

  function toggleOpportunities() {
    void saveProfile(fullName, username, !openToOpportunities)
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-5 pb-20 pt-4 sm:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Home
      </button>

      <div className="rounded-3xl border border-hairline bg-surface p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {isEditing ? (
              <div className="grid w-full max-w-sm gap-3">
                <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
                  Full name
                  <input
                    value={draftName}
                    onChange={(event) => setDraftName(event.target.value)}
                    className={fieldClassName}
                    autoComplete="name"
                    maxLength={80}
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
                  Username
                  <span className="flex h-11 items-center rounded-xl border border-hairline bg-surface px-3 text-sm text-muted-foreground focus-within:border-primary/50">
                    @
                    <input
                      value={draftUsername}
                      onChange={(event) => setDraftUsername(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      className="h-full min-w-0 flex-1 bg-transparent pl-1 text-foreground outline-none"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={24}
                      aria-label="Username"
                    />
                  </span>
                </label>
                <div className="mt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={() => void saveProfile(draftName, draftUsername, openToOpportunities)}
                    disabled={isSaving}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-all active:scale-[0.98] disabled:opacity-60"
                  >
                    <Check className="size-4" aria-hidden="true" />
                    {isSaving ? 'Saving…' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    disabled={isSaving}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground"
                  >
                    <X className="size-4" aria-hidden="true" />
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-3xl font-semibold tracking-display sm:text-4xl">{fullName}</h1>
                <p className="mt-2 font-mono text-sm text-muted-foreground">@{username}</p>
                <p className="mt-1 break-all text-sm text-muted-foreground">{email}</p>
              </>
            )}
          </div>
          {!isEditing && (
            <button
              type="button"
              onClick={beginEditing}
              aria-label="Edit profile"
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-strong hover:text-foreground"
            >
              <Pencil className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-hairline pt-5">
          <button
            type="button"
            onClick={toggleOpportunities}
            disabled={isSaving}
            aria-pressed={openToOpportunities}
            className="inline-flex min-h-9 items-center gap-2 rounded-full border border-hairline bg-surface px-3.5 text-xs text-muted-foreground transition-colors hover:bg-surface-strong disabled:opacity-60"
          >
            <span className={`size-1.5 rounded-full ${openToOpportunities ? 'bg-primary' : 'bg-muted-foreground/50'}`} aria-hidden="true" />
            {openToOpportunities ? 'Open to opportunities' : 'Not open to opportunities'}
          </button>
          {isSaving && <span className="text-xs text-muted-foreground">Saving…</span>}
        </div>
        {message && (
          <p
            role={isError ? 'alert' : 'status'}
            className={`mt-4 text-sm ${isError ? 'text-destructive' : 'text-muted-foreground'}`}
          >
            {message}
          </p>
        )}
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
          <Flame className="size-4 text-warning" aria-hidden="true" />
          <span>Stats</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Current streak" value={profile?.streak ?? currentStreak} />
          <StatCard label="Best score" value={stats.bestScore} />
          <StatCard label="Average score" value={stats.averageScore} />
          <StatCard label="Sprints completed" value={stats.totalSprints} />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {stats.puzzlesCompleted.toLocaleString()} puzzles completed
        </p>
      </div>

      <div className="mt-9">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-display">Recent history</h2>
          {historyLoading && <span className="text-xs text-muted-foreground">Loading…</span>}
        </div>
        {history.length ? (
          <div className="divide-y divide-hairline border-y border-hairline">
            {history.slice(0, 8).map((entry) => (
              <div key={entry.id} className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{entry.sprintId === 'daily' ? 'Daily 3' : 'The Vault'}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{formatHistoryDate(entry.date)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-right">
                  <span className="font-mono text-sm tabular-nums">{entry.score} pts</span>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">{entry.time}s</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-hairline bg-surface px-4 py-6 text-center text-sm text-muted-foreground">
            {historyLoading ? 'Loading recent sprints…' : 'Your completed sprints will show up here.'}
          </div>
        )}
      </div>
    </section>
  )
}
