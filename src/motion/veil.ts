/**
 * The full-screen veil canvas, shared by the page transition (PageVeil) and the preloader. Ported
 * from the reference's `cover`/`uncover` (lines ~1490–1497): a halftone mask in the pattern of the
 * destination page covers the screen, the page changes underneath, then the mask dissolves.
 */
import type { PatternId } from './halftone/field'
import { drawMask, type MaskGrid, maskGrid } from './halftone/mask'
import { easeSine } from './halftone/util'
import { tween } from './loop'
import { fitCanvas } from './tokens'

let canvas: HTMLCanvasElement | null = null
let busy = false

/** True while the veil is moving; the live fields pause meanwhile, as in the reference. */
export const veilBusy = (): boolean => busy

export function attachVeil(c: HTMLCanvasElement): () => void {
  canvas = c
  return () => {
    if (canvas === c) canvas = null
  }
}

/** `mask` is the halftone (full tier); `fade` is the lite tier's plain fade. */
export type VeilMode = 'mask' | 'fade'

const fit = () => (canvas ? fitCanvas(canvas, 1.25) : null)

/** The veil's grid for the whole viewport (pitch as in the reference). */
export const veilGrid = (w: number, h: number, pattern: PatternId): MaskGrid =>
  maskGrid(w, h, pattern, Math.max(9, Math.min(w, h) / 80))

export function paintVeil(
  g: MaskGrid | null,
  p: number,
  colour: string,
  accent: string | false,
  mode: VeilMode,
) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')!
  const r = canvas.getBoundingClientRect()
  ctx.clearRect(0, 0, r.width, r.height)
  if (mode === 'fade' || !g) {
    ctx.globalAlpha = p
    ctx.fillStyle = colour
    ctx.fillRect(0, 0, r.width, r.height)
    ctx.globalAlpha = 1
    return
  }
  drawMask(ctx, g, p, colour, accent)
}

/** Covers the screen (760ms). Resolves with the grid, to dissolve the same squares after. */
export async function coverVeil(
  pattern: PatternId,
  colour: string,
  accent: string,
  mode: VeilMode,
): Promise<MaskGrid | null> {
  const v = fit()
  if (!v) return null
  busy = true
  const g = mode === 'mask' ? veilGrid(v.w, v.h, pattern) : null
  await tween(760, (p) => paintVeil(g, easeSine(p), colour, accent, mode))
  return g
}

/** Dissolves the veil (900ms) and clears it. */
export async function uncoverVeil(
  g: MaskGrid | null,
  colour: string,
  accent: string | false,
  mode: VeilMode,
): Promise<void> {
  if (!canvas) {
    busy = false
    return
  }
  await tween(900, (p) => paintVeil(g, 1 - easeSine(p), colour, accent, mode))
  clearVeil()
}

export function clearVeil(): void {
  busy = false
  if (!canvas) return
  canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height)
}

/** For the preloader: size the canvas and paint a full cover before the overlay lifts. */
export function prepareVeil(): { w: number; h: number } | null {
  const v = fit()
  if (v) busy = true
  return v ? { w: v.w, h: v.h } : null
}
