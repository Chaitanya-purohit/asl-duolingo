import { useState, useCallback, useEffect } from 'react'
import WebcamView from './WebcamView'
import { LETTER_INFO } from '../asl/lessons'
import type { LessonDef } from '../types'
import type { ClassificationResult } from '../types'

interface Props {
  lesson: LessonDef
  hearts: number
  onComplete: (results: boolean[]) => void
  onHeartLost: () => void
}

type ExerciseState = 'signing' | 'correct' | 'skipped'

export default function LessonScreen({ lesson, hearts, onComplete, onHeartLost }: Props) {
  const [exIdx, setExIdx] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  const [exState, setExState] = useState<ExerciseState>('signing')
  const [holdProgress, setHoldProgress] = useState(0)
  const [fingerStates, setFingerStates] = useState<boolean[]>([false,false,false,false,false])
  const [smoothConf, setSmoothConf] = useState(0)
  const [paused, setPaused] = useState(false)

  const currentLetter = lesson.letters[exIdx]
  const info = LETTER_INFO[currentLetter]
  const totalExercises = lesson.letters.length

  const handleResult = useCallback((result: ClassificationResult, progress: number) => {
    setFingerStates(result.fingerStates)
    setSmoothConf(result.confidence)
    setHoldProgress(progress)

    if (progress >= 1 && exState === 'signing') {
      setExState('correct')
    }
  }, [exState])

  // Advance after correct/skipped feedback
  useEffect(() => {
    if (exState === 'correct' || exState === 'skipped') {
      const timer = setTimeout(() => {
        const newResults = [...results, exState === 'correct']
        if (exIdx + 1 >= totalExercises) {
          onComplete(newResults)
        } else {
          setResults(newResults)
          setExIdx((i) => i + 1)
          setExState('signing')
          setHoldProgress(0)
          setSmoothConf(0)
        }
      }, exState === 'correct' ? 1200 : 600)
      return () => clearTimeout(timer)
    }
  }, [exState, exIdx, results, totalExercises, onComplete])

  function handleSkip() {
    if (exState !== 'signing') return
    onHeartLost()
    setExState('skipped')
  }

  const targetFingers = info?.targetFingers ?? [false,false,false,false,false]
  const FINGER_NAMES = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']

  return (
    <div className="lesson-screen">
      {/* Top bar */}
      <div className="lesson-topbar">
        <div className="hearts-row">
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i} className={`heart ${i >= hearts ? 'lost' : ''}`}>
              {i < hearts ? '❤️' : '🖤'}
            </span>
          ))}
        </div>
        <div className="progress-bar-wrap">
          <div
            className="progress-bar-fill"
            style={{ width: `${((exIdx) / totalExercises) * 100}%` }}
          />
        </div>
        <span className="ex-count">{exIdx + 1}/{totalExercises}</span>
        <button className="pause-btn" onClick={() => setPaused(true)}>⏸</button>
      </div>

      {paused && (
        <div className="pause-overlay">
          <div className="pause-card">
            <p className="pause-title">Paused</p>
            <button className="continue-btn" onClick={() => setPaused(false)}>Resume</button>
          </div>
        </div>
      )}

      {/* Prompt */}
      <div className="letter-prompt">
        <p className="prompt-label">Sign the letter</p>
        <div className={`big-letter ${exState === 'correct' ? 'correct-flash' : exState === 'skipped' ? 'skip-flash' : ''}`}>
          {currentLetter}
        </div>
        <p className="prompt-instruction">{info?.instruction}</p>
      </div>

      {/* Webcam */}
      <div className="webcam-section">
        <WebcamView
          targetLetter={currentLetter}
          onResult={handleResult}
          active={!paused && exState === 'signing'}
        />

        {/* Hold progress bar */}
        <div className="hold-bar-wrap">
          <div
            className="hold-bar-fill"
            style={{
              width: `${holdProgress * 100}%`,
              backgroundColor: smoothConf > 0.72 ? '#58CC02' : '#ccc',
            }}
          />
        </div>

        {exState === 'correct' && (
          <div className="feedback-overlay correct-overlay">
            <span>✨ Nice!</span>
          </div>
        )}
        {exState === 'skipped' && (
          <div className="feedback-overlay skip-overlay">
            <span>Skipped</span>
          </div>
        )}
      </div>

      {/* Finger guide */}
      <div className="finger-guide">
        {FINGER_NAMES.map((name, fi) => {
          const want = targetFingers[fi]
          const got = fingerStates[fi]
          const correct = want === got
          return (
            <div key={fi} className={`finger-pill ${correct ? 'finger-ok' : 'finger-off'}`}>
              <span className="finger-dot" style={{ background: correct ? '#58CC02' : '#FF4B4B' }} />
              <span>{name}</span>
              <span className="finger-state">{want ? '↑' : '↓'}</span>
            </div>
          )
        })}
      </div>

      {/* Tip + skip */}
      <div className="lesson-footer">
        <p className="tip-text">💡 {info?.tip}</p>
        <button
          className="skip-btn"
          onClick={handleSkip}
          disabled={exState !== 'signing' || hearts === 0}
        >
          Skip (−❤️)
        </button>
      </div>
    </div>
  )
}
