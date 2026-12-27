import type { PuzzleStats } from '@/lib/curio-data'
import { supabase } from '@/lib/supabase'

type AnswerRow = {
  is_correct: boolean
  solve_seconds: number
}

export async function fetchPuzzleStats(puzzleId: string, fallback: PuzzleStats) {
  if (!supabase) return fallback

  try {
    const { data, error } = await supabase
      .from('puzzle_answer_stats')
      .select('is_correct, solve_seconds')
      .eq('puzzle_id', puzzleId)
      .limit(5000)

    if (error || !data?.length) return fallback

    const rows = data as AnswerRow[]
    const correctCount = rows.reduce((count, row) => count + Number(row.is_correct), 0)
    const totalSeconds = rows.reduce((total, row) => total + Number(row.solve_seconds), 0)
    return {
      correctPercent: Math.round((correctCount / rows.length) * 100),
      averageSeconds: Math.round((totalSeconds / rows.length) * 10) / 10,
    }
  } catch {
    return fallback
  }
}

export async function recordPuzzleAnswer(puzzleId: string, isCorrect: boolean, seconds: number) {
  if (!supabase) return

  try {
    await supabase.from('puzzle_answer_stats').insert({
      puzzle_id: puzzleId,
      is_correct: isCorrect,
      solve_seconds: Math.max(0, Math.min(30, seconds)),
    })
  } catch {
    // Stats must never block a guest from seeing their answer reveal.
  }
}
