import type { Puzzle } from '../types'

export const DAILY_PUZZLES: Puzzle[] = [
  {
    id: 'quant-ev',
    category: 'Quant',
    topic: 'Expected value',
    question: 'A fair die pays you the dollar value rolled. You may keep your first roll or reject it and roll a second time (you must keep the second). What is the optimal strategy?',
    options: [
      { key: 'A', label: 'Keep 3 or higher' },
      { key: 'B', label: 'Keep 4 or higher' },
      { key: 'C', label: 'Keep 5 or higher' },
      { key: 'D', label: 'Always reroll' },
    ],
    correctOption: 'B',
    explanation: 'The expected value of a fresh roll is $3.50. Keep your first roll whenever it beats that average: $4, $5, or $6.',
    ghostSeconds: 14.2,
  },
  {
    id: 'logic-knights',
    category: 'Logic',
    topic: 'Deduction',
    question: 'On an island of Knights, who always tell the truth, and Knaves, who always lie, A says: “At least one of us is a Knave.” What are A and B?',
    options: [
      { key: 'A', label: 'Both Knights' },
      { key: 'B', label: 'Both Knaves' },
      { key: 'C', label: 'A is a Knight, B is a Knave' },
      { key: 'D', label: 'A is a Knave, B is a Knight' },
    ],
    correctOption: 'C',
    explanation: 'If A were a Knave, the statement would be true, which is a contradiction. So A is a Knight. The statement is true, which forces B to be a Knave.',
    ghostSeconds: 18.6,
  },
  {
    id: 'game-theory-pricing',
    category: 'Game Theory',
    topic: 'Nash equilibrium',
    question: 'Two startups choose a High Price ($100) or Low Price ($60). Payoffs are in millions: both High = ($8M, $8M), both Low = ($4M, $4M), and one Low vs. one High = ($12M, $2M). What is the Nash equilibrium?',
    options: [
      { key: 'A', label: 'Both High' },
      { key: 'B', label: 'Both Low' },
      { key: 'C', label: 'One High, one Low' },
      { key: 'D', label: 'No equilibrium' },
    ],
    correctOption: 'B',
    explanation: 'Low Price is strictly dominant: it pays more regardless of your rival’s move ($12M vs. $8M, or $4M vs. $2M). Both rational players get trapped at ($4M, $4M).',
    ghostSeconds: 22.1,
    payoffMatrix: {
      columns: ['High', 'Low'],
      rows: ['High', 'Low'],
      values: [
        ['$8M, $8M', '$2M, $12M'],
        ['$12M, $2M', '$4M, $4M'],
      ],
    },
  },
]

export const DEMO_LEADERBOARD = [
  { username: 'mira_quant', elo: 1428, streak: 12, open_to_interviews: true, target_track: 'Quant' },
  { username: 'logicloop', elo: 1382, streak: 8, open_to_interviews: false, target_track: 'Research' },
  { username: 'payoffmatrix', elo: 1340, streak: 6, open_to_interviews: true, target_track: 'Trading' },
  { username: 'andrewg', elo: 1296, streak: 4, open_to_interviews: false, target_track: 'Product' },
  { username: 'proofbycase', elo: 1244, streak: 9, open_to_interviews: false, target_track: 'Quant' },
  { username: 'curiouscat', elo: 1208, streak: 3, open_to_interviews: true, target_track: 'Research' },
  { username: 'nashwalker', elo: 1172, streak: 5, open_to_interviews: false, target_track: 'Trading' },
  { username: 'lena', elo: 1124, streak: 2, open_to_interviews: false, target_track: 'Product' },
  { username: 'tallyho', elo: 1088, streak: 1, open_to_interviews: true, target_track: 'Quant' },
  { username: 'syd', elo: 1046, streak: 0, open_to_interviews: false, target_track: 'Research' },
]
