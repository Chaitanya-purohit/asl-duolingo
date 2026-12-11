import { useState, useEffect, useCallback, useRef } from 'react'
import WebcamView from './WebcamView'
import HandDiagram from './HandDiagram'
import { LETTER_INFO, ALL_LETTERS } from '../asl/lessons'
import type { ClassificationResult } from '../types'

interface Props {
  onComplete: (results: { letter: string; correct: boolean }[]) => void
}

// Speed schedule: index = floor(correct / 4), capped at last entry
const SCHEDULE = [
  { timeLimit: 6000, holdDuration: 1400 },
  { timeLimit: 5000, holdDuration: 1200 },
  { timeLimit: 4000, holdDuration: 1000 },
  { timeLimit: 3000, holdDuration: 800  },
  { timeLimit: 2200, holdDuration: 650  },
  { timeLimit: 1500, holdDuration: 500  },
]

type Phase = 'active' | 'correct' | 'timeout'

export default function RapidFireScreen({ onComplete }: Props) {
  const [queue, setQueue] = useState(() => [...ALL_LETTERS])
  const queueRef = useRef(queue)
  useEffect(() => { queueRef.current = queue }, [queue])
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState<Phase>('active')
  const [results, setResults] = useState<{ letter: string; correct: boolean }[]>([])
  const [timeLeft, setTimeLeft] = useState(SCHEDULE[0].timeLimit)
  const [streak, setStreak] = useState(0)
  const [fingerStates, setFingerStates] = useState<boolean[]>([false,false,false,false,false])
  const [smoothConf, setSmoothConf] = useState(0)
  const [holdProgress, setHoldProgress] = useState(0)
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(paused)
  useEffect(() => { pausedRef.current = paused }, [paused])

  const phaseRef  = useRef(phase)
  const idxRef    = useRef(idx)
  const resultsRef = useRef(results)
  const streakRef = useRef(streak)

  useEffect(() => { phaseRef.current = phase }, [phase])
  useEffect(() => { idxRef.current = idx }, [idx])
  useEffect(() => { resultsRef.current = results }, [results])
  useEffect(() => { streakRef.current = streak }, [streak])

  const scheduleIdx = Math.min(SCHEDULE.length - 1, Math.floor(streak / 4))
  const { timeLimit, holdDuration } = SCHEDULE[scheduleIdx]

  // Countdown ticker
  useEffect(() => {
    if (phase !== 'active') return
    setTimeLeft(timeLimit)
    let pausedAt: number | null = null
    let totalPaused = 0
    const start = performance.now()
    const id = setInterval(() => {
      if (pausedRef.current) {
        if (pausedAt === null) pausedAt = performance.now()
        return
      }
      if (pausedAt !== null) { totalPaused += performance.now() - pausedAt; pausedAt = null }
      const elapsed = performance.now() - start - totalPaused
      const left = Math.max(0, timeLimit - elapsed)
      setTimeLeft(left)
      if (left <= 0) {
        clearInterval(id)
        if (phaseRef.current !== 'active') return
        // Timeout — mark wrong, re-queue letter 2 positions ahead
        const missedLetter = queueRef.current[idxRef.current]
        const newResults = [...resultsRef.current, { letter: missedLetter, correct: false }]
        setResults(newResults)
        setStreak(0)
        setQueue(q => {
          const next = [...q]
          const insertAt = Math.min(idxRef.current + 3, next.length)
          next.splice(insertAt, 0, missedLetter)
          return next
        })
        setPhase('timeout')
      }
    }, 50)
    return () => clearInterval(id)
  }, [phase, idx, timeLimit, queue])

  // Advance after feedback pause
  useEffect(() => {
    if (phase !== 'correct' && phase !== 'timeout') return
    const delay = phase === 'correct' ? 900 : 1200
    const t = setTimeout(() => {
      const nextIdx = idxRef.current + 1
      if (nextIdx >= queue.length) {
        onComplete(resultsRef.current)
      } else {
        setIdx(nextIdx)
        setPhase('active')
        setHoldProgress(0)
        setSmoothConf(0)
      }
    }, delay)
    return () => clearTimeout(t)
  }, [phase, queue, onComplete])

  const handleResult = useCallback((result: ClassificationResult, hp: number) => {
    setFingerStates(result.fingerStates)
    setSmoothConf(result.confidence)
    setHoldProgress(hp)
    if (hp >= 1 && phaseRef.current === 'active') {
      const newResults = [...resultsRef.current, { letter: queue[idxRef.current], correct: true }]
      setResults(newResults)
      setStreak((s) => s + 1)
      setPhase('correct')
    }
  }, [queue])

  const currentLetter = queue[idx]
  const info = LETTER_INFO[currentLetter]
  const correctCount = results.filter((r) => r.correct).length
  const speedLabel = scheduleIdx === 0 ? 'Warm up' : `${scheduleIdx + 1}x speed`
  const timerPct = timeLeft / timeLimit
  const FINGER_NAMES = ['Thumb','Index','Middle','Ring','Pinky']
  const targetFingers = info?.targetFingers ?? [false,false,false,false,false]

  return (
    <div className="rf-screen">
      {/* Top bar */}
      <div className="rf-topbar">
        <div className="rf-score">
          <span className="rf-score-num">{correctCount}</span>
          <span className="rf-score-denom">/{queue.length}</span>
        </div>
        <div className="rf-speed-badge">{speedLabel} ⚡</div>
        <button className="pause-btn" onClick={() => setPaused(true)}>⏸</button>
        {streak >= 3 && (
          <div className="rf-streak">🔥 {streak}</div>
        )}
      </div>

      {paused && (
        <div className="pause-overlay">
          <div className="pause-card">
            <p className="pause-title">Paused</p>
            <button className="continue-btn" onClick={() => setPaused(false)}>Resume</button>
          </div>
        </div>
      )}

      {/* Timer bar */}
      <div className="rf-timer-wrap">
        <div
          className="rf-timer-fill"
          style={{
            width: `${timerPct * 100}%`,
            background: timerPct > 0.4 ? '#58CC02' : timerPct > 0.2 ? '#FF9500' : '#FF4B4B',
          }}
        />
      </div>

      {/* Letter + diagram row */}
      <div className="rf-prompt-row">
        <div className={`rf-big-letter ${phase === 'correct' ? 'rf-correct' : phase === 'timeout' ? 'rf-wrong' : ''}`}>
          {currentLetter}
        </div>
        <div className="rf-diagram-col">
          <HandDiagram letter={currentLetter} size={90}/>
          <p className="rf-instruction">{info?.instruction}</p>
        </div>
      </div>

      {/* Webcam */}
      <div className="rf-cam-section">
        <WebcamView
          targetLetter={currentLetter}
          onResult={handleResult}
          active={!paused && phase === 'active'}
          holdDuration={holdDuration}
        />
        {/* Hold bar */}
        <div className="hold-bar-wrap">
          <div className="hold-bar-fill" style={{
            width: `${holdProgress * 100}%`,
            backgroundColor: smoothConf > 0.65 ? '#58CC02' : '#ccc',
          }}/>
        </div>
        {phase === 'correct' && (
          <div className="feedback-overlay correct-overlay"><span>✨ Nice!</span></div>
        )}
        {phase === 'timeout' && (
          <div className="feedback-overlay skip-overlay"><span>⏱ Time!</span></div>
        )}
      </div>

      {/* Finger guide */}
      <div className="finger-guide">
        {FINGER_NAMES.map((name, fi) => {
          const want = targetFingers[fi]
          const got = fingerStates[fi]
          const ok = want === got
          return (
            <div key={fi} className={`finger-pill ${ok ? 'finger-ok' : 'finger-off'}`}>
              <span className="finger-dot" style={{ background: ok ? '#58CC02' : '#FF4B4B' }}/>
              <span>{name}</span>
              <span className="finger-state">{want ? '↑' : '↓'}</span>
            </div>
          )
        })}
      </div>

      {/* Letter index dots */}
      <div className="rf-dots">
        {queue.map((_, i) => {
          const r = results[i]
          return (
            <span key={i} className={`rf-dot ${r ? (r.correct ? 'dot-ok' : 'dot-miss') : i === idx ? 'dot-cur' : ''}`}/>
          )
        })}
      </div>
    </div>
  )
}
