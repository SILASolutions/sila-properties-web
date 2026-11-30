/**
 * The halftone pattern generator, ported unchanged from the reference (lines ~1446–1462). Only
 * the types and module structure are new; every constant and formula is the reference's.
 */

/** The pattern artboard, in pattern units. */
export const AW = 947.1
export const AH = 1060.54
export const CX = AW / 2
export const CY = AH / 2
const R2 = Math.SQRT2

/** A soft-edged box. `iw`/`ih` cut a hole (a ring); `add` sums instead of taking the maximum. */
export type Layer = {
  cx: number
  cy: number
  w: number
  h: number
  s: number
  g: number
  add?: boolean
  iw?: number
  ih?: number
}

/** A pattern at time t: its layers and its accent points (where the orange square sits). */
export type PatternFrame = { L: Layer[]; acc: [number, number][] }

/** Abramowitz–Stegun approximation of the error function. */
export function erf(x: number): number {
  const s = x < 0 ? -1 : 1
  x = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * x)
  return (
    s *
    (1 -
      ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
        t *
        Math.exp(-x * x))
  )
}

/** A box profile from a to b, blurred by s. */
export const B = (x: number, a: number, b: number, s: number): number =>
  0.5 * (erf((x - a) / (s * R2)) - erf((x - b) / (s * R2)))

const box = (
  L: Layer[],
  cx: number,
  cy: number,
  w: number,
  h: number,
  s: number,
  g = 1,
  add = false,
): void => {
  L.push({ cx, cy, w, h, s, g, add })
}

const base = (L: Layer[]): void => box(L, CX, CY, AW - 120, AH - 80, 120, 0.06)

function burst(L: Layer[], cx: number, cy: number, sc = 1, g = 1): void {
  box(L, cx, cy, 170 * sc, 170 * sc, 34 * sc, g)
  box(L, cx, cy, 440 * sc, 90 * sc, 28 * sc, 0.6 * g)
  box(L, cx, cy, 90 * sc, 440 * sc, 28 * sc, 0.6 * g)
}

/** The four brand patterns: 0 cross in a ring, 1 stepped blocks, 2 network, 3 overlapping blocks. */
export const PATTERNS: ReadonlyArray<(t: number) => PatternFrame> = [
  (t) => {
    const L: Layer[] = []
    base(L)
    const R = 300 + 14 * Math.sin(t * 0.9)
    L.push({
      cx: CX,
      cy: CY,
      w: 2 * R,
      h: 2 * R,
      s: 30,
      g: 0.5 * (0.82 + 0.18 * Math.sin(t * 0.9 + 1.2)),
      iw: 2 * (R - 70),
      ih: 2 * (R - 70),
    })
    burst(L, CX, CY, 0.8 * (1 + 0.06 * Math.sin(t * 1.7)))
    return {
      L,
      acc: [
        [CX, CY],
        [CX + 265, CY - 265],
        [CX - 265, CY + 150],
      ],
    }
  },
  (t) => {
    const L: Layer[] = []
    base(L)
    ;(
      [
        [250, 820],
        [390, 650],
        [530, 480],
        [670, 310],
      ] as const
    ).forEach(([x, y], k) =>
      box(
        L,
        x,
        y,
        220,
        220,
        32,
        (0.55 + 0.15 * k) * (0.7 + 0.45 * Math.max(0, Math.sin(t * 1.3 - k * 0.95))),
      ),
    )
    return {
      L,
      acc: [
        [670, 310],
        [390, 650],
      ],
    }
  },
  (t) => {
    const L: Layer[] = []
    base(L)
    const N: [number, number][] = [
      [260, 260],
      [690, 340],
      [330, 700],
      [700, 820],
    ]
    for (const [a, b] of [
      [0, 1],
      [0, 2],
      [2, 3],
      [1, 3],
    ] as const) {
      const [x1, y1] = N[a]!
      const [x2, y2] = N[b]!
      box(L, (x1 + x2) / 2, y1, Math.abs(x2 - x1) + 26, 26, 14, 0.42)
      box(L, x2, (y1 + y2) / 2, 26, Math.abs(y2 - y1) + 26, 14, 0.42)
    }
    N.forEach(([x, y], k) => burst(L, x, y, 0.55, 0.75 + 0.25 * Math.sin(t * 1.4 - k * 1.6)))
    return { L, acc: [N[1]!, N[2]!] }
  },
  (t) => {
    const L: Layer[] = []
    base(L)
    const d = 1 + 0.22 * Math.sin(t * 0.75)
    const mx = 480
    const my = 535
    box(L, mx - 90 * d, my - 115 * d, 400, 400, 30, 0.42, true)
    box(L, mx + 90 * d, my + 115 * d, 400, 400, 30, 0.42, true)
    box(L, mx, my, 220, 210, 30, 0.45 * (1.25 - 0.5 * (d - 0.78)), true)
    return {
      L,
      acc: [
        [mx, my],
        [mx - 180 * d, my - 205 * d],
      ],
    }
  },
]

export type PatternId = 0 | 1 | 2 | 3

/** Evaluates the layers on a grid (ax columns × ay rows, in pattern units) into `out`. */
export function evalField(
  L: readonly Layer[],
  ax: Float32Array,
  ay: Float32Array,
  out: Float32Array,
): void {
  out.fill(0)
  const nc = ax.length
  const nr = ay.length
  for (const l of L) {
    const x0 = l.cx - l.w / 2
    const x1 = l.cx + l.w / 2
    const y0 = l.cy - l.h / 2
    const y1 = l.cy + l.h / 2
    const pk = B(l.cx, x0, x1, l.s) * B(l.cy, y0, y1, l.s)
    if (pk <= 0) continue
    const k = l.g / pk
    const bx = new Float32Array(nc)
    const by = new Float32Array(nr)
    for (let i = 0; i < nc; i++) bx[i] = B(ax[i]!, x0, x1, l.s)
    for (let j = 0; j < nr; j++) by[j] = B(ay[j]!, y0, y1, l.s)
    let ix: Float32Array | null = null
    let iy: Float32Array | null = null
    if (l.iw) {
      ix = new Float32Array(nc)
      iy = new Float32Array(nr)
      for (let i = 0; i < nc; i++) ix[i] = B(ax[i]!, l.cx - l.iw / 2, l.cx + l.iw / 2, l.s)
      for (let j = 0; j < nr; j++) iy[j] = B(ay[j]!, l.cy - l.ih! / 2, l.cy + l.ih! / 2, l.s)
    }
    for (let j = 0; j < nr; j++) {
      const yv = by[j]!
      if (yv < 1e-4 && !ix) continue
      const row = j * nc
      for (let i = 0; i < nc; i++) {
        let v = bx[i]! * yv
        if (ix && iy) v -= ix[i]! * iy[j]!
        v *= k
        if (v <= 0.001) continue
        if (v > 1) v = 1
        const o = out[row + i]!
        out[row + i] = l.add ? Math.min(1, o + v) : v > o ? v : o
      }
    }
  }
}
