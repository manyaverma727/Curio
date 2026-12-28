export type PuzzleStats = {
  correctPercent: number
  averageSeconds: number
}

export type Puzzle = {
  id: string
  prompt: string
  options: [string, string, string, string]
  answerIndex: number
  aha: [string, string]
  seededStats: PuzzleStats
}

export type ArchiveSet = {
  id: string
  title: string
  vibe: string
  puzzles: Puzzle[]
}

export const PUZZLE_SECONDS = 30

export const DAILY_PUZZLES: Puzzle[] = [
  {
    id: 'p1',
    prompt:
      'A bat and a ball cost $1.10 together. The bat costs $1.00 more than the ball. How much does the ball cost?',
    options: ['10¢', '5¢', '1¢', '15¢'],
    answerIndex: 1,
    aha: [
      'The tempting 10¢ leaves just 90¢ for the bat.',
      'That is only 80¢ more, so the ball costs 5¢.',
    ],
    seededStats: { correctPercent: 38, averageSeconds: 17.4 },
  },
  {
    id: 'p2',
    prompt:
      'Five machines make five widgets in five minutes. How long would one hundred machines take to make one hundred widgets?',
    options: ['100 minutes', '20 minutes', '5 minutes', '1 minute'],
    answerIndex: 2,
    aha: [
      'Each machine makes one widget in five minutes.',
      'More machines raise the output, not the time per widget.',
    ],
    seededStats: { correctPercent: 64, averageSeconds: 13.1 },
  },
  {
    id: 'p3',
    prompt:
      'A patch of lilies doubles in size every day. It takes 48 days to cover the entire lake. On which day was it half covered?',
    options: ['Day 24', 'Day 36', 'Day 46', 'Day 47'],
    answerIndex: 3,
    aha: [
      'The patch doubles on day 48.',
      'One day earlier, on day 47, it was half its final size.',
    ],
    seededStats: { correctPercent: 57, averageSeconds: 15.8 },
  },
]

export const ARCHIVE_SETS: ArchiveSet[] = [
  {
    id: 'archive-01',
    title: 'Quick catches',
    vibe: 'Trap',
    puzzles: [
      {
        id: 'a1-1',
        prompt: 'A bag has red and blue marbles. What is the fewest you must take, without looking, to guarantee a matching pair?',
        options: ['2', '3', '4', '5'],
        answerIndex: 1,
        aha: ['There are only two colors.', 'With three draws, one color must appear twice.'],
        seededStats: { correctPercent: 71, averageSeconds: 10.8 },
      },
      {
        id: 'a1-2',
        prompt: 'You pass the runner in second place. What place are you in now?',
        options: ['First', 'Second', 'Third', 'It depends on the finish'],
        answerIndex: 1,
        aha: ['You take the place of the runner you passed.', 'That puts you in second, not first.'],
        seededStats: { correctPercent: 82, averageSeconds: 8.6 },
      },
      {
        id: 'a1-3',
        prompt: 'A $80 item is cut by 25%, then the new price rises by 25%. What is the final price?',
        options: ['$80', '$75', '$85', '$60'],
        answerIndex: 1,
        aha: ['$80 falls to $60 after the discount.', 'A 25% rise on $60 adds $15, making $75.'],
        seededStats: { correctPercent: 53, averageSeconds: 14.7 },
      },
    ],
  },
  {
    id: 'archive-02',
    title: 'Small details',
    vibe: 'Twist',
    puzzles: [
      {
        id: 'a2-1',
        prompt: 'A book numbers its pages from 1 through 20. How many times is the digit 1 printed?',
        options: ['11', '12', '13', '14'],
        answerIndex: 1,
        aha: ['Pages 10 through 19 contain eleven ones in total.', 'Add the one on page 1 for twelve.'],
        seededStats: { correctPercent: 48, averageSeconds: 18.3 },
      },
      {
        id: 'a2-2',
        prompt: 'What is the smaller angle between the hands of a clock at 3:15?',
        options: ['0°', '7.5°', '15°', '22.5°'],
        answerIndex: 1,
        aha: ['The minute hand is at 90°.', 'The hour hand has moved to 97.5°, leaving 7.5°.'],
        seededStats: { correctPercent: 34, averageSeconds: 20.6 },
      },
      {
        id: 'a2-3',
        prompt: 'Which is larger: three-fifths or 0.59?',
        options: ['Three-fifths', '0.59', 'They are equal', 'Not enough information'],
        answerIndex: 0,
        aha: ['Three-fifths is 0.60.', 'That is one hundredth more than 0.59.'],
        seededStats: { correctPercent: 76, averageSeconds: 9.9 },
      },
    ],
  },
  {
    id: 'archive-03',
    title: 'Keep the rhythm',
    vibe: 'Flow',
    puzzles: [
      {
        id: 'a3-1',
        prompt: 'What comes next? 2, 6, 12, 20, 30, …',
        options: ['36', '40', '42', '44'],
        answerIndex: 2,
        aha: ['The gaps grow by two: 4, 6, 8, 10.', 'Add 12 next: 30 becomes 42.'],
        seededStats: { correctPercent: 58, averageSeconds: 15.1 },
      },
      {
        id: 'a3-2',
        prompt: 'What comes next? 1, 2, 4, 7, 11, …',
        options: ['15', '16', '17', '18'],
        answerIndex: 1,
        aha: ['Each jump grows by one: +1, +2, +3, +4.', 'The next jump is +5, so the answer is 16.'],
        seededStats: { correctPercent: 62, averageSeconds: 14.2 },
      },
      {
        id: 'a3-3',
        prompt: 'What comes next? 81, 27, 9, 3, …',
        options: ['0', '1', '2', '−3'],
        answerIndex: 1,
        aha: ['Each number is divided by three.', 'Divide 3 by 3 and you get 1.'],
        seededStats: { correctPercent: 87, averageSeconds: 7.9 },
      },
    ],
  },
  {
    id: 'archive-04',
    title: 'Read it twice',
    vibe: 'Sharp',
    puzzles: [
      {
        id: 'a4-1',
        prompt: 'All kips are lorns. No lorn is fast. Can a kip be fast?',
        options: ['Yes, always', 'Yes, sometimes', 'No', 'There are no kips'],
        answerIndex: 2,
        aha: ['Every kip is inside the group called lorns.', 'Nothing in that group is fast, so no kip is fast.'],
        seededStats: { correctPercent: 68, averageSeconds: 12.7 },
      },
      {
        id: 'a4-2',
        prompt: 'Mira has three sisters. Each sister has one brother. How many children are in the family?',
        options: ['4', '5', '6', '7'],
        answerIndex: 1,
        aha: ['The three sisters share the same brother.', 'Count Mira, her three sisters, and one brother: five.'],
        seededStats: { correctPercent: 55, averageSeconds: 16.8 },
      },
      {
        id: 'a4-3',
        prompt: 'Lee finishes ahead of Noor. Mina finishes ahead of Lee. Who finishes last?',
        options: ['Mina', 'Lee', 'Noor', 'It cannot be known'],
        answerIndex: 2,
        aha: ['Mina is ahead of Lee, and Lee is ahead of Noor.', 'That leaves Noor behind both of them.'],
        seededStats: { correctPercent: 79, averageSeconds: 9.4 },
      },
    ],
  },
  {
    id: 'archive-05',
    title: 'One more step',
    vibe: 'Sly',
    puzzles: [
      {
        id: 'a5-1',
        prompt: 'A meeting starts at 10:50 and lasts 75 minutes. When does it end?',
        options: ['11:55', '12:05', '12:15', '12:25'],
        answerIndex: 1,
        aha: ['An hour takes you to 11:50.', 'The last 15 minutes take you to 12:05.'],
        seededStats: { correctPercent: 73, averageSeconds: 11.2 },
      },
      {
        id: 'a5-2',
        prompt: 'If the day after tomorrow is Friday, what day was yesterday?',
        options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        answerIndex: 1,
        aha: ['Today must be Wednesday for Friday to be two days away.', 'Yesterday was Tuesday.'],
        seededStats: { correctPercent: 66, averageSeconds: 13.8 },
      },
      {
        id: 'a5-3',
        prompt: 'Three boxes are labeled Apples, Oranges, and Mixed. Every label is wrong. Which box should you sample once to identify all three?',
        options: ['Apples', 'Oranges', 'Mixed', 'Any box'],
        answerIndex: 2,
        aha: ['The box marked Mixed cannot be mixed.', 'One fruit from it reveals that box, then the other two follow.'],
        seededStats: { correctPercent: 31, averageSeconds: 22.4 },
      },
    ],
  },
]

export type PuzzleResult = {
  correct: boolean
  seconds: number
}

export type SprintProgress = {
  index: number
  results: PuzzleResult[]
  selected: number | null
  timedOut: boolean
  remaining: number
}

export type SavedSprintRun = {
  runId: string
  sprintId: string
  playedOn: string
  score: number
  totalTimeSeconds: number
  streak: number
  results: PuzzleResult[]
  syncedUserId?: string
}

export type GuestState = {
  rating: number
  streak: number
  lastPlayedDate: string | null
  dailyDate: string | null
  dailyResults: PuzzleResult[] | null
  activeSprint: (SprintProgress & { runId: string; sprintId: string; playedOn: string }) | null
  savedRuns: SavedSprintRun[]
}

export const DEFAULT_GUEST_STATE: GuestState = {
  rating: 1482,
  streak: 6,
  lastPlayedDate: null,
  dailyDate: null,
  dailyResults: null,
  activeSprint: null,
  savedRuns: [],
}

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

export function scoreSprint(results: PuzzleResult[]) {
  return results.reduce((score, result) => {
    if (!result.correct) return score
    const speedBonus = Math.round((PUZZLE_SECONDS - result.seconds) * 7)
    return score + 300 + speedBonus
  }, 1000)
}
