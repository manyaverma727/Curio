export type Category = 'Quant' | 'Logic' | 'Game Theory'
export type OptionKey = 'A' | 'B' | 'C' | 'D'

export interface PuzzleOption {
  key: OptionKey
  label: string
}

export interface Puzzle {
  id: string
  category: Category
  topic: string
  question: string
  options: PuzzleOption[]
  correctOption: OptionKey
  explanation: string
  ghostSeconds: number
  payoffMatrix?: {
    columns: [string, string]
    rows: [string, string]
    values: [[string, string], [string, string]]
  }
}

export interface Profile {
  username: string
  elo: number
  streak: number
  last_played_date: string | null
  total_correct: number
  avg_solve_seconds: number
  open_to_interviews: boolean
  role_or_college: string
  target_track: string
  linkedin_url: string
  contact_email: string
}

export interface AuthSession {
  access_token: string
  refresh_token?: string
  user: { id: string; email?: string }
}

export interface LeaderboardPlayer {
  username: string
  elo: number
  streak: number
  open_to_interviews: boolean
  target_track: string | null
}

export interface SprintAnswer {
  selected: OptionKey | null
  correct: boolean
  seconds: number
}

export interface SprintRecord {
  sprint_date: string
  score: number
  total_time_seconds: number
  elo_change: number
  correct_count: number
}
