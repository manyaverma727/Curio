import type { OptionKey, Puzzle } from '../types'

interface SprintScreenProps {
  puzzle: Puzzle
  puzzleIndex: number
  secondsLeft: number
  selectedOption: OptionKey | null
  answered: boolean
  isCorrect: boolean
  onSelect: (key: OptionKey) => void
  onNext: () => void
}

const categoryClass: Record<Puzzle['category'], string> = {
  Quant: 'quant',
  Logic: 'logic',
  'Game Theory': 'game',
}

export function SprintScreen({
  puzzle,
  puzzleIndex,
  secondsLeft,
  selectedOption,
  answered,
  isCorrect,
  onSelect,
  onNext,
}: SprintScreenProps) {
  const progress = Math.max(0, (secondsLeft / 30) * 100)

  return (
    <section className="sprint-layout">
      <div className="sprint-topline">
        <div className="sprint-step">
          <span className={'category-pill ' + categoryClass[puzzle.category]}>{puzzle.category}</span>
          <span className="step-divider">/</span>
          <span>Puzzle <b>{puzzleIndex + 1}</b> of 3</span>
        </div>
        <div className="ghost-target"><span className="ghost-dot" /> Beat ghost <b>{puzzle.ghostSeconds.toFixed(1)}s</b></div>
      </div>

      <div className="timer-shell" aria-label={secondsLeft + ' seconds remaining'}>
        <div className="timer-copy">
          <span className="timer-label">TIME REMAINING</span>
          <span className={secondsLeft <= 8 ? 'timer-number timer-warning' : 'timer-number'}>{String(secondsLeft).padStart(2, '0')}<small>s</small></span>
        </div>
        <div className="timer-track"><span className={secondsLeft <= 8 ? 'timer-fill timer-fill-warning' : 'timer-fill'} style={{ width: progress + '%' }} /></div>
        <span className="timer-caption">Think clean. Move quick.</span>
      </div>

      <article className="puzzle-card">
        <div className="puzzle-card-top">
          <span className="puzzle-topic">{puzzle.topic}</span>
          <span className="puzzle-mark"><span>✳</span> DAILY CHALLENGE</span>
        </div>
        <h1 className="puzzle-question">{puzzle.question}</h1>

        {puzzle.payoffMatrix && (
          <div className="payoff-wrap" aria-label="Payoff matrix">
            <div className="matrix-caption"><span>PAYOFF MATRIX</span><span>Startup A, Startup B</span></div>
            <table className="payoff-matrix">
              <thead>
                <tr><th aria-label="Startup A choice" /><th>{puzzle.payoffMatrix.columns[0]}</th><th>{puzzle.payoffMatrix.columns[1]}</th></tr>
              </thead>
              <tbody>
                {puzzle.payoffMatrix.rows.map((row, index) => (
                  <tr key={row}>
                    <th>{row}</th>
                    {puzzle.payoffMatrix?.values[index as 0 | 1].map((value, column) => (
                      <td className={index === 1 && column === 1 ? 'matrix-equilibrium' : ''} key={value}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="answer-grid">
          {puzzle.options.map((option) => {
            const correct = answered && option.key === puzzle.correctOption
            const wrongPick = answered && selectedOption === option.key && !isCorrect
            const stateClass = correct ? ' answer-correct' : wrongPick ? ' answer-wrong' : ''
            return (
              <button
                type="button"
                className={'answer-option' + stateClass}
                key={option.key}
                onClick={() => onSelect(option.key)}
                disabled={answered}
                aria-pressed={selectedOption === option.key}
              >
                <span className="option-key">{option.key}</span>
                <span>{option.label}</span>
                {correct && <span className="answer-indicator">✓</span>}
                {wrongPick && <span className="answer-indicator">×</span>}
              </button>
            )
          })}
        </div>
      </article>

      {answered ? (
        <div className={isCorrect ? 'aha-card aha-correct' : 'aha-card aha-wrong'}>
          <div className="aha-symbol">{isCorrect ? '✓' : '↗'}</div>
          <div className="aha-copy">
            <div className="aha-heading">{isCorrect ? 'Sharp thinking.' : selectedOption ? 'Good rep. Here’s the shortcut.' : 'Time’s up. Here’s the shortcut.'}</div>
            <p>{puzzle.explanation}</p>
          </div>
          <button className="button-primary next-button" type="button" onClick={onNext}>
            {puzzleIndex === 2 ? 'See my results' : 'Next puzzle'} <span>→</span>
          </button>
        </div>
      ) : (
        <div className="sprint-hint"><span>⌘</span> Tap an answer to lock it in</div>
      )}
    </section>
  )
}
