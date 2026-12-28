import { supabase } from '@/lib/supabase'

export type UserProfile = {
  id: string
  full_name: string
  username: string
  open_to_opportunities: boolean
  streak: number
  elo: number
}

export type ProfileInput = Pick<
  UserProfile,
  'id' | 'full_name' | 'username' | 'open_to_opportunities'
>

export type SprintAttempt = {
  id: string
  sprint_date: string
  score: number
  total_time_seconds: number
  elo_change: number
  created_at: string
}

function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not configured.')
  return supabase
}

export async function fetchUserProfile(userId: string) {
  const { data, error } = await requireSupabase()
    .from('profiles')
    .select('id, full_name, username, open_to_opportunities, streak, elo')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  return data as UserProfile | null
}

export async function upsertUserProfile(profile: ProfileInput) {
  const { error } = await requireSupabase()
    .from('profiles')
    .upsert(profile, { onConflict: 'id' })

  if (error) throw error
  return profile
}

export async function fetchUserSprintAttempts(userId: string) {
  const { data, error } = await requireSupabase()
    .from('sprint_attempts')
    .select('id, sprint_date, score, total_time_seconds, elo_change, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(10)

  if (error) throw error
  return (data ?? []) as SprintAttempt[]
}
