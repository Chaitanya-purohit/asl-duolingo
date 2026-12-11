import type { LessonDef } from '../types'

export const LESSONS: LessonDef[] = [
  { id:0, title:'A – E', subtitle:'First five letters', emoji:'👋', letters:['A','B','C','D','E'], xpReward:15 },
  { id:1, title:'F – J', subtitle:'Letters 6 to 10',   emoji:'✌️', letters:['F','G','H','I','J'], xpReward:20 },
  { id:2, title:'K – O', subtitle:'Letters 11 to 15',  emoji:'🤙', letters:['K','L','M','N','O'], xpReward:25 },
  { id:3, title:'P – T', subtitle:'Letters 16 to 20',  emoji:'💪', letters:['P','Q','R','S','T'], xpReward:30 },
  { id:4, title:'U – Z', subtitle:'Final six letters',  emoji:'🏆', letters:['U','V','W','X','Y','Z'], xpReward:40 },
]

export interface LetterInfo {
  letter: string
  instruction: string
  targetFingers: boolean[]  // [thumb, index, middle, ring, pinky]
  tip: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export const LETTER_INFO: Record<string, LetterInfo> = {
  A: { letter:'A', instruction:'Fist with thumb resting alongside',                  targetFingers:[false,false,false,false,false], tip:'Curl fingers into fist, thumb beside — not over — the fingers', difficulty:'medium' },
  B: { letter:'B', instruction:'Four fingers straight up, thumb tucked across palm', targetFingers:[false,true,true,true,true],    tip:'All four fingers pointing up, thumb flat across your palm',     difficulty:'easy' },
  C: { letter:'C', instruction:'Curve all fingers into a C shape',                   targetFingers:[false,false,false,false,false], tip:'Hand open and curved like holding a can',                      difficulty:'medium' },
  D: { letter:'D', instruction:'Index up, other fingers curl to touch thumb',        targetFingers:[false,true,false,false,false],  tip:'Make a circle with middle/ring/pinky + thumb, index straight up', difficulty:'medium' },
  E: { letter:'E', instruction:'All fingers bent and curled toward palm',            targetFingers:[false,false,false,false,false], tip:'Bend all fingertips toward your palm — like a loose claw',     difficulty:'hard' },
  F: { letter:'F', instruction:'Index + thumb form a circle, other three fingers up',targetFingers:[true,false,true,true,true],     tip:'Touch index fingertip to thumb, raise middle/ring/pinky',      difficulty:'medium' },
  G: { letter:'G', instruction:'Index + thumb pointing sideways',                   targetFingers:[true,true,false,false,false],   tip:'Rotate hand so index + thumb point to the side like a gun shape', difficulty:'hard' },
  H: { letter:'H', instruction:'Index + middle pointing sideways, side by side',    targetFingers:[false,true,true,false,false],   tip:'Rotate your whole hand sideways — both fingers must point horizontally, not up', difficulty:'hard' },
  I: { letter:'I', instruction:'Raise only your pinky finger',                      targetFingers:[false,false,false,false,true],  tip:'Only the pinky goes up — keep everything else curled down',    difficulty:'easy' },
  J: { letter:'J', instruction:'Pinky up, then draw a J in the air',                targetFingers:[false,false,false,false,true],  tip:'Start like I, then swing pinky in a J curve',                 difficulty:'hard' },
  K: { letter:'K', instruction:'Index + middle up, thumb pointing up between them', targetFingers:[true,true,true,false,false],    tip:'Index and middle extended, thumb points up between them',      difficulty:'medium' },
  L: { letter:'L', instruction:'Index finger up, thumb pointing out — an L shape',  targetFingers:[true,true,false,false,false],   tip:'Make an L with your hand — index straight up, thumb sideways', difficulty:'easy' },
  M: { letter:'M', instruction:'Three fingers folded down over thumb',              targetFingers:[false,false,false,false,false], tip:'Tuck thumb under, fold index+middle+ring down over it',       difficulty:'hard' },
  N: { letter:'N', instruction:'Two fingers folded down over thumb',                targetFingers:[false,false,false,false,false], tip:'Like M but only two fingers (index + middle) fold over thumb', difficulty:'hard' },
  O: { letter:'O', instruction:'All fingers curve to meet thumb — make an O',       targetFingers:[false,false,false,false,false], tip:'Round all fingers toward your thumb — like holding a small ball', difficulty:'easy' },
  P: { letter:'P', instruction:'Like K but hand points downward',                   targetFingers:[true,true,true,false,false],    tip:'K shape but rotate so fingers point toward the ground',       difficulty:'hard' },
  Q: { letter:'Q', instruction:'Like G but hand points downward',                   targetFingers:[true,true,false,false,false],   tip:'G shape but rotate so fingers point toward the ground',       difficulty:'hard' },
  R: { letter:'R', instruction:'Index and middle fingers crossed over each other',  targetFingers:[false,true,true,false,false],   tip:'Both fingers up — cross index over middle finger',            difficulty:'medium' },
  S: { letter:'S', instruction:'Fist with thumb over your fingers',                 targetFingers:[false,false,false,false,false], tip:'Make a fist, then place thumb across the front of your fingers', difficulty:'medium' },
  T: { letter:'T', instruction:'Thumb tucked between index and middle fingers',     targetFingers:[false,false,false,false,false], tip:'Fist with thumb poking up between your index and middle finger', difficulty:'hard' },
  U: { letter:'U', instruction:'Index and middle fingers up, pressed together',     targetFingers:[false,true,true,false,false],   tip:'Two fingers up, side by side — like a peace sign with no gap', difficulty:'easy' },
  V: { letter:'V', instruction:'Index and middle fingers up in a V shape',          targetFingers:[false,true,true,false,false],   tip:'Peace sign! Spread index and middle fingers apart',            difficulty:'easy' },
  W: { letter:'W', instruction:'Index, middle, and ring fingers all up',            targetFingers:[false,true,true,true,false],    tip:'Three middle fingers pointing up — like a W shape',           difficulty:'easy' },
  X: { letter:'X', instruction:'Index finger hooked/bent like a hook',             targetFingers:[false,false,false,false,false], tip:'Curl just your index finger into a hook shape',               difficulty:'hard' },
  Y: { letter:'Y', instruction:'Thumb out and pinky up — hang loose',              targetFingers:[true,false,false,false,true],   tip:'Hang loose! Only thumb and pinky extend outward',             difficulty:'easy' },
  Z: { letter:'Z', instruction:'Index finger pointing sideways, draw a Z',         targetFingers:[false,true,false,false,false],  tip:'Point index finger and draw a Z shape in the air',            difficulty:'hard' },
}

export const ALL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export function shuffleLetters(letters: string[] = ALL_LETTERS): string[] {
  const arr = [...letters]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
