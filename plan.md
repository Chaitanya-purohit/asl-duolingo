# ASL Duolingo

Learn American Sign Language fingerspelling through a gamified, real-time hand-tracking experience.

---

## Concept

Duolingo-style lessons for ASL fingerspelling (A–Z). Your webcam tracks your hand live. Sign the shown letter — hold it steady to confirm. Earn XP, keep your streak, don't lose all your hearts.

---

## Tech Stack

- **Hand tracking**: MediaPipe Tasks Vision (`@mediapipe/tasks-vision`) — 21-point landmarks
- **Framework**: React 18 + TypeScript + Vite
- **Detection**: Custom geometric classifier (finger extension + relative distances)
- **Rendering**: Canvas overlay for skeleton + finger feedback

---

## Implemented Letters

### Lesson 1 — First Signs
| Letter | Sign |
|--------|------|
| L | Index up + thumb out |
| I | Pinky only |
| Y | Thumb + pinky out |
| B | All 4 fingers up, thumb tucked |
| V | Index + middle in a V |

### Lesson 2 — Keep Going
| Letter | Sign |
|--------|------|
| U | Index + middle together |
| W | Index + middle + ring up |
| A | Fist, thumb alongside |
| O | All fingers rounded to thumb |

---

## Classifier Approach

Geometric heuristics on normalized [0,1] MediaPipe landmarks:
- **Finger extended**: `tip.y < pip.y` (tip above second joint in upright hand) + distance ratio from wrist
- **Thumb extended**: `dist(thumb_tip, index_mcp) / hand_size > 0.5`
- **U vs V**: `dist(index_tip, middle_tip) / hand_size` threshold
- **O detection**: all tips clustered near thumb tip

---

## Game Mechanics

- **Lives**: 3 hearts. Deducted when "Skip" is pressed.
- **XP**: earned per exercise + bonus for no skips
- **Hold to confirm**: sign must be held for 1.2 seconds at >75% confidence
- **Streak**: consecutive days with any lesson completed
- **Progress**: persisted in localStorage

---

## Milestones

1. [x] Project scaffold (React + Vite + MediaPipe)
2. [x] Hand landmark detection
3. [x] ASL classifier (9 letters)
4. [x] LessonScreen with live feedback
5. [x] Duolingo-style UI (hearts, XP, home, results)
6. [ ] More letters (C, D, F, G, H, K, M, N, P, Q, R, S, T, X, Z)
7. [ ] Word-level lessons (spell a word letter by letter)
8. [ ] Mobile support
9. [ ] Leaderboard / streaks backend
