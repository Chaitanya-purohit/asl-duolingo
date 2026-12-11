import { useState, useCallback } from 'react'
import HomeScreen from './components/HomeScreen'
import LessonScreen from './components/LessonScreen'
import ResultScreen from './components/ResultScreen'
import RapidFireScreen from './components/RapidFireScreen'
import SpellWordScreen from './components/SpellWordScreen'
import { LESSONS } from './asl/lessons'
import type { AppState } from './types'
import './App.css'

const STORAGE_KEY = 'asl-duolingo-state'

function loadState(): Partial<AppState> {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') } catch { return {} }
}
function saveState(s: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ xp: s.xp, streak: s.streak, completedLessons: s.completedLessons }))
}

const saved = loadState()
const INIT: AppState = {
  screen: 'home',
  currentLessonIdx: 0,
  hearts: 3,
  xp: saved.xp ?? 0,
  streak: saved.streak ?? 0,
  completedLessons: saved.completedLessons ?? [],
  exerciseResults: [],
  rapidResults: [],
  spellWord: 'CHAITANYA',
}

export default function App() {
  const [state, setState] = useState<AppState>(INIT)

  const startLesson = useCallback((idx: number) => {
    setState((s) => ({ ...s, screen:'lesson', currentLessonIdx:idx, hearts:3, exerciseResults:[] }))
  }, [])

  const startRapidFire = useCallback(() => {
    setState((s) => ({ ...s, screen:'rapidfire', rapidResults:[] }))
  }, [])

  const handleLessonComplete = useCallback((results: boolean[]) => {
    setState((s) => {
      const lesson = LESSONS[s.currentLessonIdx]
      const xpEarned = Math.round(lesson.xpReward * (results.filter(Boolean).length / results.length))
      const completedLessons = s.completedLessons.includes(s.currentLessonIdx)
        ? s.completedLessons : [...s.completedLessons, s.currentLessonIdx]
      const next: AppState = { ...s, screen:'result', xp: s.xp+xpEarned, completedLessons, exerciseResults:results }
      saveState(next)
      return next
    })
  }, [])

  const handleRapidComplete = useCallback((results: { letter: string; correct: boolean }[]) => {
    setState((s) => {
      const correct = results.filter((r) => r.correct).length
      const xpEarned = correct * 3
      const next: AppState = { ...s, screen:'rapidresult', xp: s.xp+xpEarned, rapidResults:results }
      saveState(next)
      return next
    })
  }, [])

  const handleHeartLost = useCallback(() => {
    setState((s) => ({ ...s, hearts: Math.max(0, s.hearts-1) }))
  }, [])

  const startSpell = useCallback((word: string) => {
    setState((s) => ({ ...s, screen: 'spell', spellWord: word }))
  }, [])

  const goHome = useCallback(() => setState((s) => ({ ...s, screen:'home' })), [])

  const lesson = LESSONS[state.currentLessonIdx]
  const correctCount = state.exerciseResults.filter(Boolean).length
  const xpEarned = Math.round((LESSONS[state.currentLessonIdx]?.xpReward ?? 0) * (correctCount / (lesson?.letters.length || 1)))

  const rfCorrect = state.rapidResults.filter((r) => r.correct).length

  return (
    <div className="app">
      {state.screen === 'home' && (
        <HomeScreen state={state} lessons={LESSONS} onStartLesson={startLesson} onRapidFire={startRapidFire} onSpell={startSpell}/>
      )}
      {state.screen === 'lesson' && (
        <LessonScreen lesson={lesson} hearts={state.hearts} onComplete={handleLessonComplete} onHeartLost={handleHeartLost}/>
      )}
      {state.screen === 'result' && (
        <ResultScreen lesson={lesson} results={state.exerciseResults} xpEarned={xpEarned} onContinue={goHome}/>
      )}
      {state.screen === 'rapidfire' && (
        <RapidFireScreen onComplete={handleRapidComplete}/>
      )}
      {state.screen === 'spell' && (
        <SpellWordScreen word={state.spellWord} onComplete={goHome} onBack={goHome}/>
      )}
      {state.screen === 'rapidresult' && (
        <div className="result-screen">
          <div className="result-card">
            <div className="result-emoji">{rfCorrect >= 22 ? '🏆' : rfCorrect >= 18 ? '🎉' : rfCorrect >= 13 ? '👍' : '💪'}</div>
            <h2 className="result-title">{rfCorrect >= 22 ? 'Incredible!' : rfCorrect >= 18 ? 'Amazing!' : rfCorrect >= 13 ? 'Nice work!' : 'Keep training!'}</h2>
            <p className="result-subtitle">Rapid Fire — All 26 Letters</p>
            <div className="result-score-row">
              <div className="result-stat">
                <span className="result-stat-value" style={{color:'#58CC02'}}>{rfCorrect}/26</span>
                <span className="result-stat-label">Correct</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value" style={{color:'#FFD700'}}>+{rfCorrect*3}</span>
                <span className="result-stat-label">XP</span>
              </div>
            </div>
            <div className="result-letters">
              {state.rapidResults.map((r, i) => (
                <div key={i} className={`result-letter-chip ${r.correct ? 'chip-ok' : 'chip-miss'}`}>
                  <span>{r.letter}</span><span>{r.correct ? '✓' : '✗'}</span>
                </div>
              ))}
            </div>
            <button className="continue-btn" onClick={goHome}>Back to Home</button>
          </div>
        </div>
      )}
    </div>
  )
}
