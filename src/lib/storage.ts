import type { Profile, SprintRecord } from '../types'

const PROFILE_KEY = 'curio.profile.v1'
const SESSION_KEY = 'curio.session.v1'
const PENDING_SPRINT_KEY = 'curio.pending-sprint.v1'

export const DEFAULT_PROFILE: Profile = {
  username: 'Guest',
  elo: 1000,
  streak: 0,
  last_played_date: null,
  total_correct: 0,
  avg_solve_seconds: 0,
  open_to_interviews: false,
  role_or_college: '',
  target_track: '',
  linkedin_url: '',
  contact_email: '',
}

function readJson<T>(key: string): T | null {
  try {
    const value = localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : null
  } catch {
    return null
  }
}

export function readProfile(): Profile {
  return { ...DEFAULT_PROFILE, ...readJson<Partial<Profile>>(PROFILE_KEY) }
}

export function writeProfile(profile: Profile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
}

export function readSession<T>(): T | null {
  return readJson<T>(SESSION_KEY)
}

export function writeSession<T>(session: T): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
}

export function writePendingSprint(record: SprintRecord): void {
  const saved = readJson<SprintRecord[] | SprintRecord>(PENDING_SPRINT_KEY)
  const records = Array.isArray(saved) ? saved : saved ? [saved] : []
  localStorage.setItem(PENDING_SPRINT_KEY, JSON.stringify([...records, record]))
}

export function readPendingSprints(): SprintRecord[] {
  const saved = readJson<SprintRecord[] | SprintRecord>(PENDING_SPRINT_KEY)
  if (!saved) return []
  return Array.isArray(saved) ? saved : [saved]
}

export function clearPendingSprint(): void {
  localStorage.removeItem(PENDING_SPRINT_KEY)
}
