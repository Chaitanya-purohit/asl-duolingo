import { useEffect, useRef, useCallback } from 'react'
import type { HandLandmarker } from '@mediapipe/tasks-vision'
import { setupCamera } from '../camera'
import { setupHandLandmarker, detectHands } from '../hands'
import { confidenceFor } from '../asl/classifier'
import { LETTER_INFO } from '../asl/lessons'
import type { ClassificationResult } from '../types'

interface Props {
  targetLetter: string
  onResult: (result: ClassificationResult, holdProgress: number) => void
  active: boolean
  holdDuration?: number
}

const DEFAULT_HOLD = 1200
const SKELETON_CONNECTIONS: [number, number][] = [
  [0,1],[1,2],[2,3],[3,4],
  [0,5],[5,6],[6,7],[7,8],
  [0,9],[9,10],[10,11],[11,12],
  [0,13],[13,14],[14,15],[15,16],
  [0,17],[17,18],[18,19],[19,20],
  [5,9],[9,13],[13,17],
]
const FINGER_TIPS = [4, 8, 12, 16, 20]

export default function WebcamView({ targetLetter, onResult, active, holdDuration = DEFAULT_HOLD }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const landmarkerRef = useRef<HandLandmarker | null>(null)
  const rafRef = useRef<number>(0)
  const holdStartRef = useRef<number | null>(null)
  const smoothConfRef = useRef(0)
  const lastVideoTimeRef = useRef(-1)
  const targetRef = useRef(targetLetter)
  const activeRef = useRef(active)

  // Keep refs in sync
  useEffect(() => { targetRef.current = targetLetter; holdStartRef.current = null; smoothConfRef.current = 0 }, [targetLetter])
  useEffect(() => { activeRef.current = active }, [active])

  const drawOverlay = useCallback((
    ctx: CanvasRenderingContext2D,
    lms: { x: number; y: number }[],
    fingerStates: boolean[],
    targetFingers: boolean[],
    w: number, h: number,
  ) => {
    ctx.clearRect(0, 0, w, h)

    const sx = (x: number) => (1 - x) * w  // mirror x
    const sy = (y: number) => y * h

    // Draw skeleton
    ctx.save()
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'
    ctx.lineWidth = 1.5
    for (const [a, b] of SKELETON_CONNECTIONS) {
      ctx.beginPath()
      ctx.moveTo(sx(lms[a].x), sy(lms[a].y))
      ctx.lineTo(sx(lms[b].x), sy(lms[b].y))
      ctx.stroke()
    }
    ctx.restore()

    // Draw fingertip dots with correct/wrong coloring
    // Finger state indicators
    for (let fi = 0; fi < 5; fi++) {
      const lmIdx = FINGER_TIPS[fi]
      const px = sx(lms[lmIdx].x)
      const py = sy(lms[lmIdx].y)
      const isCorrect = fingerStates[fi] === targetFingers[fi]

      // Glow
      ctx.beginPath()
      ctx.arc(px, py, 14, 0, Math.PI * 2)
      ctx.fillStyle = isCorrect ? 'rgba(88,204,2,0.2)' : 'rgba(255,75,75,0.2)'
      ctx.fill()

      // Dot
      ctx.beginPath()
      ctx.arc(px, py, 7, 0, Math.PI * 2)
      ctx.fillStyle = isCorrect ? '#58CC02' : '#FF4B4B'
      ctx.fill()

      // White center
      ctx.beginPath()
      ctx.arc(px, py, 3, 0, Math.PI * 2)
      ctx.fillStyle = '#fff'
      ctx.fill()
    }

    // All other landmark dots
    for (let i = 0; i < 21; i++) {
      if (FINGER_TIPS.includes(i)) continue
      ctx.beginPath()
      ctx.arc(sx(lms[i].x), sy(lms[i].y), 3, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.6)'
      ctx.fill()
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current!
    const canvas = canvasRef.current!
    let mounted = true

    async function init() {
      await setupCamera(video)
      if (!mounted) return
      landmarkerRef.current = await setupHandLandmarker()
      if (!mounted) return
      loop()
    }

    function loop() {
      rafRef.current = requestAnimationFrame(loop)
      if (!activeRef.current) return
      if (video.readyState < 2) return
      if (video.currentTime === lastVideoTimeRef.current) return
      lastVideoTimeRef.current = video.currentTime

      const ctx = canvas.getContext('2d')!
      const w = canvas.width = canvas.offsetWidth
      const h = canvas.height = canvas.offsetHeight

      const hands = detectHands(landmarkerRef.current!, video, performance.now())

      if (hands.length === 0) {
        ctx.clearRect(0, 0, w, h)
        holdStartRef.current = null
        smoothConfRef.current *= 0.8
        onResult({ letter: null, confidence: 0, fingerStates: [false,false,false,false,false] }, 0)
        return
      }

      const hand = hands[0]
      const result = confidenceFor(hand.landmarks, targetRef.current)

      // Smooth confidence
      smoothConfRef.current = smoothConfRef.current * 0.75 + result.confidence * 0.25
      const smoothConf = smoothConfRef.current

      // Hold timer
      let holdProgress = 0
      if (smoothConf >= 0.72) {
        if (!holdStartRef.current) holdStartRef.current = performance.now()
        holdProgress = Math.min(1, (performance.now() - holdStartRef.current) / holdDuration)
      } else {
        holdStartRef.current = null
      }

      // Draw overlay
      const target = LETTER_INFO[targetRef.current]
      if (target) {
        drawOverlay(ctx, hand.landmarks, result.fingerStates, target.targetFingers, w, h)
      }

      onResult({ ...result, confidence: smoothConf }, holdProgress)
    }

    init()
    return () => {
      mounted = false
      cancelAnimationFrame(rafRef.current)
      const stream = video.srcObject as MediaStream | null
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [drawOverlay, onResult, holdDuration])

  return (
    <div className="webcam-wrapper">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="webcam-video"
      />
      <canvas ref={canvasRef} className="webcam-canvas" />
    </div>
  )
}
