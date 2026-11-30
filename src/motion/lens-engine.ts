/**
 * The cursor lens on its own (ADR-0018). The reference's live Field reacts to the pointer with a
 * lens: squares near the cursor swell, the odd one turns orange, and the whole lens fades while
 * the pointer is over text. This class draws that lens with the Field's maths unchanged (the
 * 110px Gaussian, its 0.55 strength, the 0.8 mix, the 1.15 curve, the hot-square odds and the
 * easing rates), but without a pattern underneath, so a plain ground shows nothing at rest and
 * squares gather only around the cursor.
 *
 * Two lattices:
 * - `grow`: free squares at the field's pitch that grow with the lens (story panels);
 * - `light`: the squares of a grid already on the page, which light up in place instead of
 *   growing (the home hero's sites grid).
 */
import { FOLLOW_RATE } from './follow'
import { hash } from './halftone/util'
import { fitCanvas } from './tokens'

/** Pointing at text dims the lens so the copy reads (the reference's TEXT_SEL), and form fields. */
export const LENS_TEXT_SEL =
  'h1,h2,h3,p,li,a,button,.fig,.statement,.display,.title,.small,input,textarea,select,label'

/** Where the squares sit, in canvas px. */
export type Lattice = {
  /** Distance between square centres. */
  pitch: number
  /** The first square's centre. */
  ox: number
  oy: number
  /** How many squares across and down; omitted, the lattice fills the canvas. */
  cols?: number
  rows?: number
  /** `light` mode: the squares' fixed size. */
  square?: number
}

export type LensOptions = {
  mode: 'grow' | 'light'
  /** Square colour and the orange accent, as CSS colour strings read from the tokens. */
  colour: string
  accent: string
  /** Alpha at full lens strength. */
  alpha: number
  /**
   * The lens alone peaks at 0.39 of a pattern's strength (0.55 × 0.8, curved); this scales it
   * back to the squares' full range, since no pattern adds to it here.
   */
  gain: number
}

const SIGMA2 = 2 * 110 * 110
/** Beyond this distance the lens is under 1% and nothing is drawn. */
const REACH = 3.2 * 110

export class LensEngine {
  private t = Math.random() * 9
  private dim = 1
  private m = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, amt: 0, in: false, text: false }
  /** The pointer in viewport px, and whether it is over the host. */
  private client = { x: 0, y: 0, over: false }
  private w = 0
  private h = 0
  private ctx: CanvasRenderingContext2D | null = null
  private sized = false
  private blank = true
  /** The area the last frame painted (x, y, w, h), so the next clears only that. */
  private dirty: [number, number, number, number] | null = null
  /**
   * What the last frame was drawn from. A cursor at rest changes nothing but the hot squares'
   * flicker (about once a second), so frames that would draw the same squares are skipped.
   */
  private drawn = { x: NaN, y: NaN, amt: NaN, dim: NaN, seed: NaN }

  constructor(
    private readonly c: HTMLCanvasElement,
    private readonly o: LensOptions,
    private readonly lattice: (w: number, h: number) => Lattice,
    private readonly maxDpr = 2,
  ) {}

  /** The pointer moved over the host. */
  pointerMove(e: PointerEvent): void {
    if (!this.sized) this.resize()
    this.client = { x: e.clientX, y: e.clientY, over: true }
    this.m.text = e.target instanceof Element && !!e.target.closest(LENS_TEXT_SEL)
    this.track()
    if (this.m.x < -9e3 || this.m.amt < 0.01) {
      this.m.x = this.m.tx
      this.m.y = this.m.ty
    }
  }

  pointerLeave(): void {
    this.client.over = false
    this.m.in = false
    this.m.text = false
  }

  /**
   * Where the pointer is on the canvas. Read every frame, not only on pointer moves: the story
   * slides its panels under a still cursor as the page scrolls.
   */
  private track(): void {
    const r = this.c.getBoundingClientRect()
    const { x, y, over } = this.client
    this.m.tx = x - r.left
    this.m.ty = y - r.top
    this.m.in = over && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
  }

  /** Sizes the canvas to its box; call when the host resizes. Cheap until the lens is used. */
  resize(): void {
    const { w, h, ctx } = fitCanvas(this.c, this.maxDpr)
    this.w = w
    this.h = h
    this.ctx = ctx
    this.sized = true
    this.blank = true
    this.dirty = null
    this.drawn.seed = NaN
  }

  /** Marks the canvas for a resize at the next use (the host changed size while idle). */
  stale(): void {
    this.sized = false
  }

  /**
   * Frees the canvas's pixels once the lens has faded: a wide story panel's canvas holds tens of
   * megabytes at 2x. It is sized again at the next pointer move.
   */
  release(): void {
    this.c.width = 0
    this.c.height = 0
    this.ctx = null
    this.w = 0
    this.h = 0
    this.sized = false
    this.blank = true
    this.dirty = null
    this.drawn.seed = NaN
  }

  /** True once the lens has faded out and the canvas is clear: the loop can stop. */
  get idle(): boolean {
    return !this.m.in && this.m.amt < 0.005 && this.blank
  }

  step(dt: number): void {
    this.t += dt
    if (this.client.over) this.track()
    const m = this.m
    m.x += (m.tx - m.x) * Math.min(1, dt * FOLLOW_RATE)
    m.y += (m.ty - m.y) * Math.min(1, dt * FOLLOW_RATE)
    m.amt += ((m.in ? 1 : 0) - m.amt) * Math.min(1, dt * 4)
    this.dim += ((m.in && m.text ? 0.3 : 1) - this.dim) * Math.min(1, dt * 6)
    if (this.unchanged()) return
    this.draw()
  }

  /** The next frame would draw what's already on the canvas (to well under a pixel). */
  private unchanged(): boolean {
    const m = this.m
    const d = this.drawn
    // A fading lens draws once more at the end, to clear its last squares.
    if (m.amt < 0.005) return this.blank
    return (
      Math.abs(m.x - d.x) < 0.05 &&
      Math.abs(m.y - d.y) < 0.05 &&
      Math.abs(m.amt - d.amt) < 0.001 &&
      Math.abs(this.dim - d.dim) < 0.001 &&
      Math.floor(this.t * 1.2) === d.seed
    )
  }

  draw(): void {
    const { ctx, w, h } = this
    if (!ctx || !w) return
    if (this.dirty) {
      ctx.clearRect(...this.dirty)
      this.dirty = null
    }
    const m = this.m
    this.drawn = { x: m.x, y: m.y, amt: m.amt, dim: this.dim, seed: Math.floor(this.t * 1.2) }
    const lens = Math.max(0, (this.dim - 0.3) / 0.7)
    if (m.amt < 0.005 || lens < 0.005) {
      this.blank = true
      return
    }
    this.blank = false
    const L = this.lattice(w, h)
    const p = L.pitch
    const cols = L.cols ?? Math.ceil((w - L.ox) / p) + 1
    const rows = L.rows ?? Math.ceil((h - L.oy) / p) + 1
    // Only the squares within reach of the cursor.
    const i0 = Math.max(0, Math.floor((m.x - REACH - L.ox) / p))
    const i1 = Math.min(cols - 1, Math.ceil((m.x + REACH - L.ox) / p))
    const j0 = Math.max(0, Math.floor((m.y - REACH - L.oy) / p))
    const j1 = Math.min(rows - 1, Math.ceil((m.y + REACH - L.oy) / p))
    const dmax = p * 0.62
    const dmin = p * 0.05
    // Room for the largest square drawn, hot squares included.
    const pad = Math.max(dmax, L.square ?? 0, p * 0.3)
    this.dirty = [
      L.ox + i0 * p - pad,
      L.oy + j0 * p - pad,
      (i1 - i0) * p + 2 * pad,
      (j1 - j0) * p + 2 * pad,
    ]
    const seed = Math.floor(this.t * 1.2)
    const hot: number[] = []
    ctx.fillStyle = this.o.colour
    for (let j = j0; j <= j1; j++) {
      const y = L.oy + j * p
      const dy = (y - m.y) ** 2
      for (let i = i0; i <= i1; i++) {
        const x = L.ox + i * p
        const b = 0.55 * m.amt * lens * Math.exp(-((x - m.x) ** 2 + dy) / SIGMA2)
        if (b < 0.004) continue
        const v = Math.min(1, Math.pow(b * 0.8, 1.15) * this.o.gain)
        const s = this.o.mode === 'light' ? (L.square ?? dmax) : dmin + (dmax - dmin) * v
        if (b > 0.4 && hash(i, j, seed) < (b - 0.4) * 0.18) {
          hot.push(x, y, s)
          continue
        }
        ctx.globalAlpha = this.o.alpha * v
        ctx.fillRect(x - s / 2, y - s / 2, s, s)
      }
    }
    ctx.globalAlpha = this.dim
    ctx.fillStyle = this.o.accent
    for (let q = 0; q < hot.length; q += 3) {
      const s = Math.max(hot[q + 2]!, p * 0.3)
      ctx.fillRect(hot[q]! - s / 2, hot[q + 1]! - s / 2, s, s)
    }
    ctx.globalAlpha = 1
  }
}
