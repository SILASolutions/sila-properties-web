import { describe, expect, it } from 'vitest'

import { FIELD_PRESETS, FieldEngine, FRAMINGS } from './field-engine'

/**
 * A stand-in 2D context that keeps what each square on the canvas is (its size, alpha and
 * colour, and anything drawn over it), by the square's centre. Squares never overlap, so this is
 * what the pixels show.
 */
class SquaresContext {
  fillStyle = ''
  globalAlpha = 1
  calls = 0
  readonly squares = new Map<
    string,
    { cx: number; cy: number; layers: [number, number, string][] }
  >()

  setTransform() {}

  /** The engine clears either the whole canvas or one square's cell, centred on the square. */
  clearRect(x: number, y: number, w: number, h: number) {
    this.calls++
    if (w >= W && h >= H) this.squares.clear()
    else this.squares.delete(key(x + w / 2, y + h / 2))
  }

  fillRect(x: number, y: number, w: number, h: number) {
    this.calls++
    // Like a canvas, nothing is kept outside its edges.
    if (x >= W || y >= H || x + w <= 0 || y + h <= 0) return
    const cx = x + w / 2
    const cy = y + h / 2
    const square = this.squares.get(key(cx, cy)) ?? { cx, cy, layers: [] }
    square.layers.push([w, this.globalAlpha, String(this.fillStyle)])
    this.squares.set(key(cx, cy), square)
  }
}

const W = 600
const H = 420
const key = (cx: number, cy: number) => `${Math.round(cx * 100)},${Math.round(cy * 100)}`

function engine(seed: number) {
  const ctx = new SquaresContext()
  const canvas = document.createElement('canvas')
  canvas.getBoundingClientRect = () =>
    ({ width: W, height: H, top: 0, left: 0, right: W, bottom: H, x: 0, y: 0 }) as DOMRect
  canvas.getContext = (() => ctx) as unknown as HTMLCanvasElement['getContext']
  const field = new FieldEngine(
    canvas,
    { ...FIELD_PRESETS.hero, pattern: 0, colour: 'cotton', accent: 'orange', frame: FRAMINGS.hero },
    1,
    seed,
  )
  field.resize()
  return { field, ctx }
}

const pointer = (x: number, y: number) =>
  ({ clientX: x, clientY: y, target: null }) as unknown as PointerEvent

/** Every square matches, to the steps a redraw waits for (ADR-0020). */
function expectSameSquares(actual: SquaresContext, expected: SquaresContext) {
  const mismatches: string[] = []
  if (actual.squares.size !== expected.squares.size) {
    mismatches.push(`${actual.squares.size} squares, expected ${expected.squares.size}`)
  }
  for (const [at, square] of expected.squares) {
    const layers = actual.squares.get(at)?.layers ?? []
    if (layers.length !== square.layers.length) mismatches.push(`${at}: ${layers.length} layers`)
    square.layers.forEach(([size, alpha, colour], n) => {
      const [s, a, c] = layers[n] ?? [NaN, NaN, '']
      if (!(Math.abs(s - size) < 0.0101)) mismatches.push(`${at}: size ${s} for ${size}`)
      if (!(Math.abs(a - alpha) < 1 / 255 + 1e-6)) mismatches.push(`${at}: alpha ${a} for ${alpha}`)
      if (c !== colour) mismatches.push(`${at}: ${c} for ${colour}`)
    })
  }
  expect(mismatches).toEqual([])
}

describe('FieldEngine', () => {
  it('redraws only the squares that change, and shows what a full redraw would', () => {
    const live = engine(3)
    const reference = engine(3)
    const moves = [
      [420, 200],
      [440, 210],
      [470, 230],
      [500, 260],
      [520, 300],
      [520, 300],
      [520, 300],
      [380, 120],
    ] as const
    let partial = 0
    for (const [x, y] of moves) {
      live.field.pointerMove(pointer(x, y))
      reference.field.pointerMove(pointer(x, y))
      for (let frame = 0; frame < 6; frame++) {
        live.ctx.calls = 0
        live.field.step(1 / 60)
        reference.field.step(1 / 60)
        partial += live.ctx.calls
        // The reference paints its whole canvas afresh for the same moment.
        reference.field.resize()
        expectSameSquares(live.ctx, reference.ctx)
      }
    }
    // A full redraw is a fill for every square on every frame.
    const full = moves.length * 6 * reference.ctx.squares.size
    expect(partial).toBeLessThan(full)
  })

  it('draws the drifting pattern at half the frame rate with the cursor away, and far less', () => {
    const live = engine(5)
    const reference = engine(5)
    live.ctx.calls = 0
    let drawn = 0
    for (let frame = 0; frame < 120; frame++) {
      const before = live.ctx.calls
      live.field.step(1 / 60)
      reference.field.step(1 / 60)
      if (live.ctx.calls > before) drawn++
    }
    // Two seconds at 60Hz: about 60 drawn frames, each redrawing only the squares that moved
    // (on this small canvas the pattern fills more of the frame than on a page's hero).
    expect(drawn).toBeLessThanOrEqual(61)
    expect(live.ctx.calls).toBeLessThan(120 * reference.ctx.squares.size * 0.2)
    // Then it shows what a full redraw would, as of its last frame.
    live.field.step(1 / 30)
    reference.field.step(1 / 30)
    reference.field.resize()
    expectSameSquares(live.ctx, reference.ctx)
  })
})
