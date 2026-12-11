// Sprite-sheet based ASL reference images
// Source image: /public/asl-chart.png
// Grid: 7 columns × 4 rows (A-Z, left→right, top→bottom; last 2 slots of row 4 empty)

const COLS = 7
const ROWS = 4

// [col, row] in the sprite grid
const GRID: Record<string, [number, number]> = {
  A:[0,0], B:[1,0], C:[2,0], D:[3,0], E:[4,0], F:[5,0], G:[6,0],
  H:[0,1], I:[1,1], J:[2,1], K:[3,1], L:[4,1], M:[5,1], N:[6,1],
  O:[0,2], P:[1,2], Q:[2,2], R:[3,2], S:[4,2], T:[5,2], U:[6,2],
  V:[0,3], W:[1,3], X:[2,3], Y:[3,3], Z:[4,3],
}

// The sprite chart cells are taller than wide.
// Image is roughly square; each cell = imageW/7 × imageH/4
// Cell aspect ratio = (1/7) / (1/4) = 4/7 ≈ 0.571  →  height ≈ width × 1.75
const CELL_ASPECT = 7 / 4   // height / width

interface Props {
  letter: string
  /** Width in px. Height is derived automatically from cell aspect ratio. */
  size?: number
  className?: string
}

export default function HandDiagram({ letter, size = 100, className }: Props) {
  const pos = GRID[letter]
  if (!pos) return null

  const [col, row] = pos
  const w = size
  const h = Math.round(size * CELL_ASPECT)

  // CSS sprite formula:
  //   background-size: COLS×100% ROWS×100%  → renders whole image at COLS×w by ROWS×h
  //   background-position: (col/(COLS-1))×100%  (row/(ROWS-1))×100%
  //   This aligns exactly one cell with the container.
  const bpx = `${(col / (COLS - 1)) * 100}%`
  const bpy = `${(row / (ROWS - 1)) * 100}%`

  return (
    <div
      className={className}
      title={`ASL ${letter}`}
      style={{
        width: w,
        height: h,
        backgroundImage: `url('/asl-chart.png')`,
        backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
        backgroundPosition: `${bpx} ${bpy}`,
        backgroundRepeat: 'no-repeat',
        borderRadius: 10,
        overflow: 'hidden',
        flexShrink: 0,
      }}
    />
  )
}
