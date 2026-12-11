import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import type { HandData } from './types'

const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

export async function setupHandLandmarker(): Promise<HandLandmarker> {
  const vision = await FilesetResolver.forVisionTasks(WASM_URL)
  return HandLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
    numHands: 1,
    runningMode: 'VIDEO',
    minHandDetectionConfidence: 0.6,
    minHandPresenceConfidence: 0.6,
    minTrackingConfidence: 0.5,
  })
}

export function detectHands(
  landmarker: HandLandmarker,
  video: HTMLVideoElement,
  timestamp: number,
): HandData[] {
  const result = landmarker.detectForVideo(video, timestamp)
  if (!result.landmarks?.length) return []
  return result.landmarks.map((lms, i) => ({
    landmarks: lms.map((lm) => ({ x: lm.x, y: lm.y, z: lm.z })),
    handedness: (result.handedness[i]?.[0]?.categoryName ?? 'Right') as 'Left' | 'Right',
  }))
}
