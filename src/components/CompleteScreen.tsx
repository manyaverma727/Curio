import type { SprintAnswer } from '../types'

export interface SprintSummary {
  correctCount: number
  totalSeconds: number
  eloChange: number
  newElo: number
  percentile: number
  streak: number
  answers: SprintAnswer[]
}

interface CompleteScreenProps {
  summary: SprintSummary
  onShare: () => void
  copied: boolean
  onHome: () => void
  onPlayAgain: () => void
}

export function CompleteScreen({ summary, onShare, copied, onHome, onPlayAgain }: CompleteScreenProps) {
  const emojiGrid = summary.answers.map((answer) => (answer.correct ? '🟩' : '🟥')).join('')

  return (
    <section className="complete-layout">
      <div className="complete-kicker"><span>✳</span> TODAY’S SPRINT COMPLETE</div>
      <div className="complete-heading">
        <p className="eyebrow">NICE WORK. KEEP THE EDGE.</p>
        <h1>You showed up.<br /><em>That’s the move.</em></h1>
        <p className="complete-subtitle">Three puzzles down. Your next rep is waiting tomorrow.</p>
      </div>

      <div className="result-card">
        <div className="result-score">
          <span className="result-label">TODAY’S SCORE</span>
          <strong>{summary.correctCount}<small>/3</small></strong>
          <div className="result-emojis" aria-label={summary.correctCount + ' out of 3 correct'}>{emojiGrid}</div>
        </div>
        <div className="result-divider" />
        <div className="result-stat"><span>TIME</span><b>{summary.totalSeconds.toFixed(1)}<small>s</small></b><span className="result-note">all three puzzles</span></div>
        <div className="result-stat"><span>YOUR ELO</span><b>{summary.newElo.toLocaleString()}</b><span className={summary.eloChange >= 0 ? 'elo-gain' : 'elo-loss'}>{summary.eloChange >= 0 ? '+' : ''}{summary.eloChange} ELO</span></div>
        <div className="result-stat"><span>TOP</span><b>{summary.percentile}<small>%</small></b><span className="result-note">of today’s players</span></div>
      </div>

      <div className="streak-banner">
        <div className="streak-icon">♨</div>
        <div><b>{summary.streak} day streak</b><span>Small reps add up. Come back tomorrow.</span></div>
        <span className="streak-stars">✦ ✦ ✦</span>
      </div>

      <div className="complete-actions">
        <button className="button-primary share-button" type="button" onClick={onShare}>
          <span className="share-icon">↗</span>{copied ? 'Copied!' : 'Challenge a friend'}
        </button>
        <button className="button-secondary" type="button" onClick={onPlayAgain}>Run it back</button>
        <button className="button-quiet" type="button" onClick={onHome}>Back to home</button>
      </div>
      <p className="share-caption">Your score card is made for the group chat.</p>
    </section>
  )
}
