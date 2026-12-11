import type { LessonDef } from '../types'

interface Props {
  lesson: LessonDef
  results: boolean[]
  xpEarned: number
  onContinue: () => void
}

export default function ResultScreen({ lesson, results, xpEarned, onContinue }: Props) {
  const correct = results.filter(Boolean).length
  const total = results.length
  const perfect = correct === total

  return (
    <div className="result-screen">
      <div className="result-card">
        <div className="result-emoji">{perfect ? '🎉' : correct >= total / 2 ? '👍' : '💪'}</div>
        <h2 className="result-title">
          {perfect ? 'Perfect!' : correct >= total / 2 ? 'Good work!' : 'Keep practicing!'}
        </h2>
        <p className="result-subtitle">{lesson.title} complete</p>

        <div className="result-score-row">
          <div className="result-stat">
            <span className="result-stat-value" style={{ color: '#58CC02' }}>{correct}/{total}</span>
            <span className="result-stat-label">Correct</span>
          </div>
          <div className="result-stat">
            <span className="result-stat-value" style={{ color: '#FFD700' }}>+{xpEarned}</span>
            <span className="result-stat-label">XP earned</span>
          </div>
        </div>

        {/* Per-letter results */}
        <div className="result-letters">
          {lesson.letters.map((letter, i) => (
            <div key={i} className={`result-letter-chip ${results[i] ? 'chip-ok' : 'chip-miss'}`}>
              <span>{letter}</span>
              <span>{results[i] ? '✓' : '✗'}</span>
            </div>
          ))}
        </div>

        <button className="continue-btn" onClick={onContinue}>
          Continue →
        </button>
      </div>
    </div>
  )
}
