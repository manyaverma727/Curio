export type Puzzle = {
  id: string
  prompt: string
  options: [string, string, string, string]
  answerIndex: number
  takeaway: string
}

export const PUZZLE_SECONDS = 30

export const DAILY_PUZZLES: Puzzle[] = [
  {
    id: 'p1',
    prompt:
      'A bat and a ball cost $1.10 together. The bat costs $1.00 more than the ball. How much does the ball cost?',
    options: ['10¢', '5¢', '1¢', '15¢'],
    answerIndex: 1,
    takeaway:
      'If the ball is 5¢, the bat is $1.05 — together $1.10. The quick answer of 10¢ makes the bat only 90¢ more.',
  },
  {
    id: 'p2',
    prompt:
      'Five machines make five widgets in five minutes. How long would one hundred machines take to make one hundred widgets?',
    options: ['100 minutes', '20 minutes', '5 minutes', '1 minute'],
    answerIndex: 2,
    takeaway:
      'Each machine makes one widget in five minutes. More machines working in parallel doesn’t change that pace.',
  },
  {
    id: 'p3',
    prompt:
      'A patch of lilies doubles in size every day. It takes 48 days to cover the entire lake. On which day was it half covered?',
    options: ['Day 24', 'Day 36', 'Day 46', 'Day 47'],
    answerIndex: 3,
    takeaway:
      'Doubling works backwards too: one day before full coverage, the patch was exactly half its final size.',
  },
]

export type LeaderboardEntry = {
  handle: string
  score: number
  time: string
}

export const LEADERBOARD: LeaderboardEntry[] = [
  { handle: 'marlowe', score: 2148, time: '0:21.4' },
  { handle: 'quietfox', score: 2096, time: '0:24.9' },
  { handle: 'juno.k', score: 2051, time: '0:26.2' },
  { handle: 'ashgrove', score: 1987, time: '0:31.0' },
  { handle: 'nilsen', score: 1942, time: '0:33.7' },
  { handle: 'pemberly', score: 1910, time: '0:35.8' },
  { handle: 'oro', score: 1876, time: '0:38.1' },
]

export type PuzzleResult = {
  correct: boolean
  seconds: number
}
