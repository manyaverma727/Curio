import { createClient, type Session } from '@supabase/supabase-js'
import type { AuthSession, LeaderboardPlayer, Profile, SprintRecord } from '../types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey)

const supabase =
  hasSupabaseConfig && supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          flowType: 'pkce',
          detectSessionInUrl: true,
          persistSession: true,
          autoRefreshToken: true,
        },
      })
    : null

function client() {
  if (!supabase) throw new Error('Add your Supabase URL and anon key to enable accounts.')
  return supabase
}

function requireSession(session: Session | null): AuthSession {
  if (!session) throw new Error('Supabase did not return a session. Try signing in again.')
  return session
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  if (!supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session as AuthSession | null
}

export async function signInWithPassword(email: string, password: string): Promise<AuthSession> {
  const { data, error } = await client().auth.signInWithPassword({ email, password })
  if (error) throw error
  return requireSession(data.session)
}

export async function signUpWithPassword(email: string, password: string): Promise<AuthSession | null> {
  const { data, error } = await client().auth.signUp({ email, password })
  if (error) throw error
  return (data.session as AuthSession | null) || null
}

export async function beginGoogleSignIn(): Promise<void> {
  const { data, error } = await client().auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + window.location.pathname },
  })
  if (error) throw error
  if (data.url) window.location.assign(data.url)
}

export async function signOutFromSupabase(): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function fetchLeaderboard(): Promise<LeaderboardPlayer[]> {
  const { data, error } = await client()
    .from('leaderboard')
    .select('username, elo, streak, open_to_interviews, target_track')
    .order('elo', { ascending: false })
    .limit(10)
  if (error) throw error
  return (data || []) as LeaderboardPlayer[]
}

export async function saveProfile(session: AuthSession, profile: Partial<Profile>): Promise<void> {
  const { error } = await client().from('profiles').update(profile).eq('id', session.user.id)
  if (error) throw error
}

export async function submitPuzzle(
  session: AuthSession | null,
  puzzle: {
    creator_handle: string
    category: string
    question: string
    option_a: string
    option_b: string
    option_c: string
    option_d: string
    correct_option: string
    shortcut_explanation: string
  },
): Promise<void> {
  const { error } = await client().from('submitted_puzzles').insert({
    ...puzzle,
    user_id: session?.user.id ?? null,
  })
  if (error) throw error
}

export async function saveSprint(session: AuthSession, record: SprintRecord): Promise<void> {
  const { error } = await client().from('sprint_attempts').insert({
    user_id: session.user.id,
    sprint_date: record.sprint_date,
    score: record.score,
    total_time_seconds: record.total_time_seconds,
    elo_change: record.elo_change,
  })
  if (error) throw error
}

export async function syncSignedInProfile(
  session: AuthSession,
  localProfile: Profile,
  pendingSprints: SprintRecord[],
): Promise<Profile> {
  const supabaseClient = client()
  const { data: existing, error } = await supabaseClient
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .maybeSingle()
  if (error) throw error

  const emailName = session.user.email?.split('@')[0] || 'curio_player'
  const username = localProfile.username && localProfile.username !== 'Guest' ? localProfile.username : emailName
  const newProfile: Profile = pendingSprints.length
    ? {
        ...localProfile,
        username,
        elo: 1000,
        streak: 0,
        last_played_date: null,
        total_correct: 0,
        avg_solve_seconds: 0,
      }
    : { ...localProfile, username }
  const profile: Profile = existing ? { ...localProfile, ...(existing as Profile) } : newProfile

  if (!existing) {
    const { error: insertError } = await supabaseClient.from('profiles').insert({
      id: session.user.id,
      username: profile.username,
      elo: profile.elo,
      streak: profile.streak,
      last_played_date: profile.last_played_date,
      total_correct: profile.total_correct,
      avg_solve_seconds: profile.avg_solve_seconds,
      open_to_interviews: profile.open_to_interviews,
      role_or_college: profile.role_or_college,
      target_track: profile.target_track,
      linkedin_url: profile.linkedin_url,
      contact_email: profile.contact_email,
    })
    if (insertError) throw insertError
  }

  if (pendingSprints.length) {
    const orderedSprints = [...pendingSprints].sort((a, b) => a.sprint_date.localeCompare(b.sprint_date))
    await Promise.all(orderedSprints.map((record) => saveSprint(session, record)))

    let streak = profile.streak
    let lastPlayedDate = profile.last_played_date
    const playedDates = [...new Set(orderedSprints.map((record) => record.sprint_date))]
    for (const playedDate of playedDates) {
      const daysSinceLastSprint = lastPlayedDate
        ? Math.round(
            (new Date(playedDate).getTime() - new Date(lastPlayedDate).getTime()) /
              86400000,
          )
        : 99
      if (daysSinceLastSprint <= 0) continue
      streak = daysSinceLastSprint === 1 ? streak + 1 : 1
      lastPlayedDate = playedDate
    }

    const totalGuestEloChange = orderedSprints.reduce((total, record) => total + record.elo_change, 0)
    const guestCorrectCount = orderedSprints.reduce((total, record) => total + record.correct_count, 0)
    const guestTime = orderedSprints.reduce((total, record) => total + record.total_time_seconds, 0)
    const guestAverageSeconds = guestTime / (orderedSprints.length * 3)
    const updated = {
      elo: Math.max(0, profile.elo + totalGuestEloChange),
      streak,
      last_played_date: lastPlayedDate,
      total_correct: profile.total_correct + guestCorrectCount,
      avg_solve_seconds: guestCorrectCount
        ? (profile.avg_solve_seconds * profile.total_correct +
            guestAverageSeconds * guestCorrectCount) /
          (profile.total_correct + guestCorrectCount)
        : profile.avg_solve_seconds,
    }
    await saveProfile(session, updated)
    return { ...profile, ...updated }
  }

  return profile
}
