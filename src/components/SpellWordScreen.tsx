import { useState, useCallback, useEffect } from 'react'
import WebcamView from './WebcamView'
import HandDiagram from './HandDiagram'
import { LETTER_INFO } from '../asl/lessons'
import type { ClassificationResult } from '../types'

interface Props {
  word: string
  onComplete: () => void
  onBack: () => void
}

export default function SpellWordScreen({ word, onComplete, onBack }: Props) {
  const letters = word.toUpperCase().replace(/[^A-Z]/g, '').split('')
  const [idx, setIdx]             = useState(0)
  const [done, setDone]           = useState<boolean[]>([])
  const [phase, setPhase]         = useState<'signing' | 'correct' | 'finished'>('signing')
  const [holdProgress, setHoldProgress] = useState(0)
  const [fingerStates, setFingerStates] = useState<boolean[]>([false,false,false,false,false])
  const [smoothConf, setSmoothConf]     = useState(0)
  const [paused, setPaused]             = useState(false)

  const currentLetter = letters[idx] ?? ''
  const info = LETTER_INFO[currentLetter]
  const targetFingers = info?.targetFingers ?? [false,false,false,false,false]
  const FINGER_NAMES = ['Thumb','Index','Middle','Ring','Pinky']

  // Advance after correct feedback
  useEffect(() => {
    if (phase !== 'correct') return
    const t = setTimeout(() => {
      const nextIdx = idx + 1
      if (nextIdx >= letters.length) {
        setPhase('finished')
      } else {
        setIdx(nextIdx)
        setPhase('signing')
        setHoldProgress(0)
        setSmoothConf(0)
      }
    }, 900)
    return () => clearTimeout(t)
  }, [phase, idx, letters.length])

  const handleResult = useCallback((result: ClassificationResult, hp: number) => {
    setFingerStates(result.fingerStates)
    setSmoothConf(result.confidence)
    setHoldProgress(hp)
    if (hp >= 1 && phase === 'signing') {
      setDone((d) => { const n = [...d]; n[idx] = true; return n })
      setPhase('correct')
    }
  }, [phase, idx])

  // Finished screen
  if (phase === 'finished') {
    return (
      <div className="spell-finished">
        <div className="spell-finished-inner">
          <div style={{ fontSize: 72 }}>🎉</div>
          <h2>You spelled it!</h2>
          <div className="spell-word-display">
            {letters.map((l, i) => (
              <span key={i} className="spell-tile spell-tile-done">{l}</span>
            ))}
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
            {word.toUpperCase()}
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            <button className="spell-btn-secondary" onClick={() => { setIdx(0); setDone([]); setPhase('signing') }}>
              Again
            </button>
            <button className="continue-btn" onClick={onComplete}>
              Done →
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="spell-screen">
      {/* Back + word header */}
      <div className="spell-header">
        <button className="spell-back-btn" onClick={onBack}>← Back</button>
        {paused && (
          <div className="pause-overlay">
            <div className="pause-card">
              <p className="pause-title">Paused</p>
              <button className="continue-btn" onClick={() => setPaused(false)}>Resume</button>
            </div>
          </div>
        )}
        <div className="spell-word-display">
          {letters.map((l, i) => (
            <span
              key={i}
              className={`spell-tile ${i === idx ? 'spell-tile-current' : done[i] ? 'spell-tile-done' : 'spell-tile-upcoming'}`}
            >
              {l}
            </span>
          ))}
        </div>
        <span className="spell-progress">{idx + 1}/{letters.length}</span>
        <button className="pause-btn" onClick={() => setPaused(true)}>⏸</button>
      </div>

      {/* Current letter + diagram */}
      <div className="spell-prompt-row">
        <div className={`spell-big-letter ${phase === 'correct' ? 'spell-correct-flash' : ''}`}>
          {currentLetter}
        </div>
        <div className="spell-diagram-col">
          <HandDiagram letter={currentLetter} size={95}/>
          <p className="spell-instruction">{info?.instruction}</p>
        </div>
      </div>

      {/* Webcam */}
      <div className="rf-cam-section">
        <WebcamView
          targetLetter={currentLetter}
          onResult={handleResult}
          active={!paused && phase === 'signing'}
          holdDuration={1000}
        />
        <div className="hold-bar-wrap">
          <div className="hold-bar-fill" style={{
            width: `${holdProgress * 100}%`,
            backgroundColor: smoothConf > 0.65 ? '#58CC02' : '#ccc',
          }}/>
        </div>
        {phase === 'correct' && (
          <div className="feedback-overlay correct-overlay"><span>✨</span></div>
        )}
      </div>

      {/* Finger guide */}
      <div className="finger-guide">
        {FINGER_NAMES.map((name, fi) => {
          const want = targetFingers[fi]
          const got  = fingerStates[fi]
          const ok   = want === got
          return (
            <div key={fi} className={`finger-pill ${ok ? 'finger-ok' : 'finger-off'}`}>
              <span className="finger-dot" style={{ background: ok ? '#58CC02' : '#FF4B4B' }}/>
              <span>{name}</span>
              <span className="finger-state">{want ? '↑' : '↓'}</span>
            </div>
          )
        })}
      </div>

      {/* Tip */}
      <p className="tip-text" style={{ padding: '8px 20px', fontSize: 13 }}>
        💡 {info?.tip}
      </p>
    </div>
  )
}
