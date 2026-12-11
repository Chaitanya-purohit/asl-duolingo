import type { Vec3 } from '../types'

export interface HandFeatures {
  extended: boolean[]            // [thumb, index, middle, ring, pinky]
  thumbTipToIndexTip: number
  indexToMiddleTipDist: number
  allTipsToThumbTip: number[]    // [index, middle, ring, pinky]
  thumbOverFingers: boolean      // thumb tip is above (lower y) the finger DIP joints → S
  indexSideways: boolean         // index finger points horizontally → G, H, Z
  middleSideways: boolean        // middle finger points horizontally → H
  tipsAlignedHorizontally: boolean // index & middle tips at similar y → H
  fingersCurledToPalm: boolean[] // [index, middle, ring, pinky] bent further than normal curl
  handSize: number
}

function dist2(a: Vec3, b: Vec3): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)
}

// 0:wrist  1:t_cmc 2:t_mcp 3:t_ip  4:t_tip
// 5:i_mcp  6:i_pip 7:i_dip 8:i_tip
// 9:m_mcp 10:m_pip 11:m_dip 12:m_tip
// 13:r_mcp 14:r_pip 15:r_dip 16:r_tip
// 17:p_mcp 18:p_pip 19:p_dip 20:p_tip

const TIPS = [4, 8, 12, 16, 20]
const PIPS = [3, 6, 10, 14, 18]
const MCPS = [2, 5, 9, 13, 17]
const DIPS = [3, 7, 11, 15, 19]

function isFingerExtended(lm: Vec3[], fi: number): boolean {
  const tip = lm[TIPS[fi]]
  const pip = lm[PIPS[fi]]
  const mcp = lm[MCPS[fi]]
  const wrist = lm[0]

  if (fi === 0) {
    return dist2(tip, lm[5]) / (dist2(wrist, lm[9]) || 0.001) > 0.45
  }

  const tipAbovePip = tip.y < pip.y - 0.015
  const distCheck = dist2(wrist, tip) > dist2(wrist, mcp) * 1.4
  return tipAbovePip && distCheck
}

export function extractFeatures(lm: Vec3[]): HandFeatures {
  const handSize = dist2(lm[0], lm[9]) || 0.001
  const extended = [0, 1, 2, 3, 4].map((fi) => isFingerExtended(lm, fi))

  // Thumb over fingers: thumb tip y < average DIP y of curled fingers
  // (in screen coords, smaller y = higher up = thumb resting over knuckles)
  const avgDipY = ([7, 11, 15, 19].reduce((s, i) => s + lm[i].y, 0)) / 4
  const thumbOverFingers = lm[4].y < avgDipY - 0.02

  // Index sideways: horizontal component of index finger > vertical
  const idxTip = lm[8]; const idxMcp = lm[5]
  const indexSideways =
    Math.abs(idxTip.x - idxMcp.x) > Math.abs(idxTip.y - idxMcp.y) * 0.8

  // Middle sideways: same test for middle finger
  const midTip = lm[12]; const midMcp = lm[9]
  const middleSideways =
    Math.abs(midTip.x - midMcp.x) > Math.abs(midTip.y - midMcp.y) * 0.8

  // Both index & middle tips at similar vertical height → truly horizontal H
  const tipsAlignedHorizontally = Math.abs(lm[8].y - lm[12].y) < 0.07

  // Finger curled to palm: tip is BELOW pip (more curled than normal)
  const fingersCurledToPalm = [1, 2, 3, 4].map((fi) => {
    const tip = lm[TIPS[fi]]
    const dip = lm[DIPS[fi]]
    return tip.y > dip.y + 0.015
  })

  return {
    extended,
    thumbTipToIndexTip:   dist2(lm[4], lm[8])  / handSize,
    indexToMiddleTipDist: dist2(lm[8], lm[12]) / handSize,
    allTipsToThumbTip:    [8, 12, 16, 20].map((i) => dist2(lm[i], lm[4]) / handSize),
    thumbOverFingers,
    indexSideways,
    middleSideways,
    tipsAlignedHorizontally,
    fingersCurledToPalm,
    handSize,
  }
}
