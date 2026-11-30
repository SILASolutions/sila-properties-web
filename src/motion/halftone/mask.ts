/**
 * The halftone mask used by the image reveal, the page veil and the preloader, ported unchanged
 * from the reference (lines ~1468–1481). Colours are passed in (read from the tokens), where the
 * reference used its hard-coded palette.
 */
import { AH, AW, evalField, PATTERNS, type PatternId } from './field'
import { clamp, hash } from './util'

export type MaskGrid = {
  nc: number
  nr: number
  pitch: number
  /** Per-cell threshold: where each square sits in the dissolve order. */
  k: Float32Array
  /** Accent cells (column, row) from the pattern. */
  acc: [number, number][]
}

/** The dissolve order for a w × h area: pattern-shaped, with a little noise. */
export function maskGrid(w: number, h: number, pat: PatternId, pitch: number): MaskGrid {
  const nc = Math.ceil(w / pitch) + 1
  const nr = Math.ceil(h / pitch) + 1
  const s = Math.max(w / AW, h / AH) * 1.08
  const fx = (w - AW * s) / 2
  const fy = (h - AH * s) / 2
  const ax = new Float32Array(nc)
  const ay = new Float32Array(nr)
  for (let i = 0; i < nc; i++) ax[i] = (i * pitch - fx) / s
  for (let j = 0; j < nr; j++) ay[j] = (j * pitch - fy) / s
  const v = new Float32Array(nc * nr)
  evalField(PATTERNS[pat]!(0).L, ax, ay, v)
  let mx = 0
  for (const x of v) mx = Math.max(mx, x)
  const k = new Float32Array(nc * nr)
  for (let j = 0; j < nr; j++)
    for (let i = 0; i < nc; i++) {
      const n = j * nc + i
      k[n] = clamp(1 - (v[n]! / (mx || 1)) * 0.92 + hash(i, j) * 0.08)
    }
  const acc = PATTERNS[pat]!(0).acc.map(
    ([x, y]) =>
      [Math.round((x * s + fx) / pitch), Math.round((y * s + fy) / pitch)] as [number, number],
  )
  return { nc, nr, pitch, k, acc }
}

/** Draws the mask at progress p (0 empty → 1 covered) in `color`, with the orange accent mid-way. */
export function drawMask(
  ctx: CanvasRenderingContext2D,
  g: MaskGrid,
  p: number,
  color: string,
  accent: string | false,
): void {
  const { nc, nr, pitch: P, k } = g
  ctx.fillStyle = color
  ctx.beginPath()
  for (let j = 0; j < nr; j++)
    for (let i = 0; i < nc; i++) {
      let f = clamp((2 * p - k[j * nc + i]!) * 1.15)
      if (f <= 0) continue
      f = f * f * (3 - 2 * f)
      const s = f >= 0.999 ? P + 1 : P * f
      ctx.rect(i * P - s / 2, j * P - s / 2, s, s)
    }
  ctx.fill()
  if (accent && p > 0.08 && p < 0.92) {
    ctx.fillStyle = accent
    const a = Math.sin(p * Math.PI)
    const [i, j] = g.acc[0]!
    const s = P * 0.6 * a
    ctx.fillRect(i * P - s / 2, j * P - s / 2, s, s)
  }
}
