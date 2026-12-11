export interface Vec3 {
  x: number
  y: number
  z: number
}

export interface HandData {
  landmarks: Vec3[]
  handedness: 'Left' | 'Right'
}

export type AppScreen = 'home' | 'lesson' | 'result' | 'rapidfire' | 'rapidresult' | 'spell'

export interface LessonDef {
  id: number
  title: string
  subtitle: string
  emoji: string
  letters: string[]
  xpReward: number
}

export interface AppState {
  screen: AppScreen
  currentLessonIdx: number
  hearts: number
  xp: number
  streak: number
  completedLessons: number[]
  exerciseResults: boolean[]
  rapidResults: { letter: string; correct: boolean }[]
  spellWord: string
}

export interface ClassificationResult {
  letter: string | null
  confidence: number
  fingerStates: boolean[]  // [thumb, index, middle, ring, pinky]
}
