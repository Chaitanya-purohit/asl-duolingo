import type { Vec3, ClassificationResult } from '../types'
import { extractFeatures, type HandFeatures } from './features'

type Checker = (f: HandFeatures) => number

function e(f: HandFeatures, fi: number) { return f.extended[fi] }
const T=0,IX=1,MD=2,RG=3,PK=4

// ── Checkers ──────────────────────────────────────────────────────────────────

// A: fist, thumb alongside (NOT over fingers)
const checkA = (f: HandFeatures) =>
  !e(f,IX)&&!e(f,MD)&&!e(f,RG)&&!e(f,PK)&&!e(f,T)&&!f.thumbOverFingers ? 0.85 : 0

// B: all 4 up, thumb tucked
const checkB = (f: HandFeatures) =>
  e(f,IX)&&e(f,MD)&&e(f,RG)&&e(f,PK)&&!e(f,T) ? 0.95 : 0

// C: all curled, hand open in C-curve (tips not too close to thumb, not O)
const checkC = (f: HandFeatures) => {
  if (e(f,IX)||e(f,MD)||e(f,RG)||e(f,PK)) return 0
  const avg = f.allTipsToThumbTip.reduce((a,b)=>a+b,0)/4
  if (avg < 0.35 || avg > 0.75) return 0  // too closed=O, too open=A/E
  return 0.75
}

// D: index up, touching thumb (others down, circle with thumb)
const checkD = (f: HandFeatures) =>
  e(f,IX)&&!e(f,MD)&&!e(f,RG)&&!e(f,PK)&&f.thumbTipToIndexTip < 0.5 ? 0.9 : 0

// E: all fingers bent to palm
const checkE = (f: HandFeatures) => {
  if (e(f,IX)||e(f,MD)||e(f,RG)||e(f,PK)||e(f,T)) return 0
  const curledCount = f.fingersCurledToPalm.filter(Boolean).length
  return curledCount >= 3 ? 0.80 : 0
}

// F: index bent (touching thumb), middle+ring+pinky up
const checkF = (f: HandFeatures) =>
  !e(f,IX)&&e(f,MD)&&e(f,RG)&&e(f,PK)&&f.thumbTipToIndexTip < 0.5 ? 0.9 : 0

// G: index + thumb pointing sideways together
const checkG = (f: HandFeatures) =>
  e(f,T)&&e(f,IX)&&!e(f,MD)&&!e(f,RG)&&!e(f,PK)&&f.indexSideways ? 0.9 : 0

// H: index + middle both pointing sideways, tips at similar height
const checkH = (f: HandFeatures) =>
  !e(f,T)&&e(f,IX)&&e(f,MD)&&!e(f,RG)&&!e(f,PK)
  &&f.indexSideways&&f.middleSideways&&f.tipsAlignedHorizontally ? 0.92 : 0

// I: pinky only
const checkI = (f: HandFeatures) =>
  !e(f,T)&&!e(f,IX)&&!e(f,MD)&&!e(f,RG)&&e(f,PK) ? 0.95 : 0

// J: same static position as I (motion not detectable)
const checkJ = (f: HandFeatures) =>
  !e(f,T)&&!e(f,IX)&&!e(f,MD)&&!e(f,RG)&&e(f,PK) ? 0.65 : 0

// K: index + middle up, thumb pointing up between them
const checkK = (f: HandFeatures) =>
  e(f,T)&&e(f,IX)&&e(f,MD)&&!e(f,RG)&&!e(f,PK) ? 0.9 : 0

// L: index + thumb out, L-shape
const checkL = (f: HandFeatures) =>
  e(f,T)&&e(f,IX)&&!e(f,MD)&&!e(f,RG)&&!e(f,PK) ? 0.95 : 0

// M: 3 fingers over thumb — fist-like, low confidence
const checkM = (f: HandFeatures) =>
  !e(f,IX)&&!e(f,MD)&&!e(f,RG)&&!e(f,PK)&&!e(f,T)&&!f.thumbOverFingers ? 0.45 : 0

// N: 2 fingers over thumb — same difficulty
const checkN = (f: HandFeatures) =>
  !e(f,IX)&&!e(f,MD)&&!e(f,RG)&&!e(f,PK)&&!e(f,T)&&!f.thumbOverFingers ? 0.42 : 0

// O: all curved, all tips very close to thumb tip
const checkO = (f: HandFeatures) => {
  if (e(f,IX)||e(f,MD)||e(f,RG)||e(f,PK)) return 0
  const max = Math.max(...f.allTipsToThumbTip)
  return max < 0.45 ? 0.9 : 0
}

// P: K shape but wrist rotated pointing down
const checkP = (f: HandFeatures) =>
  e(f,T)&&e(f,IX)&&e(f,MD)&&!e(f,RG)&&!e(f,PK)&&!f.indexSideways ? 0.65 : 0

// Q: G shape but pointing down
const checkQ = (f: HandFeatures) =>
  e(f,T)&&e(f,IX)&&!e(f,MD)&&!e(f,RG)&&!e(f,PK)&&!f.indexSideways ? 0.65 : 0

// R: index + middle crossed (very close tips, both up)
const checkR = (f: HandFeatures) =>
  !e(f,T)&&e(f,IX)&&e(f,MD)&&!e(f,RG)&&!e(f,PK)&&f.indexToMiddleTipDist < 0.18 ? 0.9 : 0

// S: fist, thumb over fingers
const checkS = (f: HandFeatures) =>
  !e(f,IX)&&!e(f,MD)&&!e(f,RG)&&!e(f,PK)&&!e(f,T)&&f.thumbOverFingers ? 0.85 : 0

// T: fist-like, thumb between index and middle — approximate
const checkT = (f: HandFeatures) =>
  !e(f,IX)&&!e(f,MD)&&!e(f,RG)&&!e(f,PK)&&!e(f,T)&&f.thumbOverFingers ? 0.50 : 0

// U: index + middle up, close together
const checkU = (f: HandFeatures) =>
  !e(f,T)&&e(f,IX)&&e(f,MD)&&!e(f,RG)&&!e(f,PK)&&f.indexToMiddleTipDist < 0.28 ? 0.95 : 0

// V: index + middle up, spread apart
const checkV = (f: HandFeatures) =>
  !e(f,T)&&e(f,IX)&&e(f,MD)&&!e(f,RG)&&!e(f,PK)&&f.indexToMiddleTipDist >= 0.28 ? 0.95 : 0

// W: index + middle + ring up
const checkW = (f: HandFeatures) =>
  !e(f,T)&&e(f,IX)&&e(f,MD)&&e(f,RG)&&!e(f,PK) ? 0.95 : 0

// X: index hooked/bent — partial extension of index only
const checkX = (f: HandFeatures) => {
  if (e(f,MD)||e(f,RG)||e(f,PK)||e(f,T)) return 0
  if (e(f,IX)) return 0  // fully extended = not X
  // Index partially out but curled
  return f.fingersCurledToPalm[0] ? 0 : 0.70
}

// Y: thumb + pinky out
const checkY = (f: HandFeatures) =>
  e(f,T)&&!e(f,IX)&&!e(f,MD)&&!e(f,RG)&&e(f,PK) ? 0.95 : 0

// Z: index pointing sideways (drawing Z — treat as single-index sideways)
const checkZ = (f: HandFeatures) =>
  !e(f,T)&&e(f,IX)&&!e(f,MD)&&!e(f,RG)&&!e(f,PK)&&f.indexSideways ? 0.70 : 0

// ── Registry ──────────────────────────────────────────────────────────────────

const CLASSIFIERS: { letter: string; check: Checker }[] = [
  { letter:'A', check:checkA },{ letter:'B', check:checkB },
  { letter:'C', check:checkC },{ letter:'D', check:checkD },
  { letter:'E', check:checkE },{ letter:'F', check:checkF },
  { letter:'G', check:checkG },{ letter:'H', check:checkH },
  { letter:'I', check:checkI },{ letter:'J', check:checkJ },
  { letter:'K', check:checkK },{ letter:'L', check:checkL },
  { letter:'M', check:checkM },{ letter:'N', check:checkN },
  { letter:'O', check:checkO },{ letter:'P', check:checkP },
  { letter:'Q', check:checkQ },{ letter:'R', check:checkR },
  { letter:'S', check:checkS },{ letter:'T', check:checkT },
  { letter:'U', check:checkU },{ letter:'V', check:checkV },
  { letter:'W', check:checkW },{ letter:'X', check:checkX },
  { letter:'Y', check:checkY },{ letter:'Z', check:checkZ },
]

// ── Public API ────────────────────────────────────────────────────────────────

export function confidenceFor(landmarks: Vec3[], target: string): ClassificationResult {
  if (landmarks.length < 21) return { letter:null, confidence:0, fingerStates:[false,false,false,false,false] }
  const f = extractFeatures(landmarks)
  const checker = CLASSIFIERS.find((c) => c.letter === target)
  const confidence = checker ? checker.check(f) : 0
  return { letter: confidence >= 0.65 ? target : null, confidence, fingerStates: f.extended }
}

export function classifySign(landmarks: Vec3[]): ClassificationResult {
  if (landmarks.length < 21) return { letter:null, confidence:0, fingerStates:[false,false,false,false,false] }
  const f = extractFeatures(landmarks)
  let best = { letter: null as string|null, score: 0 }
  for (const { letter, check } of CLASSIFIERS) {
    const s = check(f)
    if (s > best.score) best = { letter, score: s }
  }
  return { letter: best.score >= 0.65 ? best.letter : null, confidence: best.score, fingerStates: f.extended }
}
