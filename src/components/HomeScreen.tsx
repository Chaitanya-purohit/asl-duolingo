import { useEffect, useRef, useState } from 'react'
import { setupCamera } from '../camera'
import type { AppState, LessonDef } from '../types'

interface Props {
  state: AppState
  lessons: LessonDef[]
  onStartLesson: (idx: number) => void
  onRapidFire: () => void
  onSpell: (word: string) => void
}

export default function HomeScreen({ state, lessons, onStartLesson, onRapidFire, onSpell }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [spellInput, setSpellInput] = useState('CHAITANYA')

  useEffect(() => {
    const video = videoRef.current!
    setupCamera(video).catch(() => {/* camera denied — no problem on home screen */})
    return () => {
      const stream = video.srcObject as MediaStream | null
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  return (
    <div className="home-screen">
      <header className="home-header">
        <div className="logo">
          <span className="logo-icon">🤟</span>
          <span className="logo-text">ASL Go</span>
        </div>
        <div className="stats-row">
          <div className="stat">
            <span className="stat-icon">🔥</span>
            <span className="stat-value">{state.streak}</span>
          </div>
          <div className="stat">
            <span className="stat-icon">⭐</span>
            <span className="stat-value">{state.xp}</span>
          </div>
        </div>
      </header>

      {/* Live webcam preview */}
      <div className="home-cam-wrap">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="home-cam"
        />
        <div className="home-cam-label">👋 Get your hand ready</div>
      </div>

      <main className="home-main">
        <button className="rapid-fire-btn" onClick={onRapidFire}>
          ⚡ Rapid Fire — All 26 Letters
        </button>

        <div className="spell-input-row">
          <input
            className="spell-input"
            value={spellInput}
            onChange={(e) => setSpellInput(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
            placeholder="Type a word…"
            maxLength={20}
          />
          <button
            className="spell-go-btn"
            disabled={spellInput.length === 0}
            onClick={() => onSpell(spellInput)}
          >
            Spell It →
          </button>
        </div>

        <h2 className="section-title">Lessons</h2>
        <div className="lesson-path">
          {lessons.map((lesson, idx) => {
            const isCompleted = state.completedLessons.includes(idx)
            const isLocked = idx > 0 && !state.completedLessons.includes(idx - 1)
            return (
              <button
                key={lesson.id}
                className={`lesson-card ${isCompleted ? 'completed' : ''} ${isLocked ? 'locked' : ''}`}
                onClick={() => !isLocked && onStartLesson(idx)}
                disabled={isLocked}
              >
                <span className="lesson-card-emoji">
                  {isCompleted ? '✅' : isLocked ? '🔒' : lesson.emoji}
                </span>
                <div className="lesson-card-body">
                  <strong>{lesson.title}</strong>
                  <span>{lesson.subtitle}</span>
                  <span className="lesson-letters">{lesson.letters.join(' · ')}</span>
                </div>
                {!isLocked && (
                  <span className="lesson-card-arrow">{isCompleted ? `+${lesson.xpReward} XP` : 'Start →'}</span>
                )}
              </button>
            )
          })}
        </div>
      </main>
    </div>
  )
}
