/**
 * The live pattern field, ported from the reference's `class Field` (lines ~1518–1533) with the
 * same maths. Rewritten only to be driven from outside: the React island owns the observers,
 * the shared loop and the pointer listeners, and calls into this class.
 */
import { FOLLOW_RATE } from './follow'
import { AH, AW, evalField, PATTERNS, type PatternId } from './halftone/field'
import { hash } from './halftone/util'
import { fitCanvas } from './tokens'

/** Where the pattern sits in the canvas: its scale and offset for a w × h canvas. */
export type Framing = (w: number, h: number) => { s: number; x: number; y: number }

/** The reference's three framings (lines ~1805–1807). */
export const FRAMINGS = {
  /** Inner-page heroes: the pattern sits to the right of the frame (960–1640 of 1440). */
  hero: (w, h) => {
    const mob = w < 761
    const s = (mob ? h * 0.87 : h) / AH
    return { s, x: mob ? w * 0.33 : w * 0.667, y: mob ? h * 0.1 : 0 }
  },
  /** The home intro panel. */
  intro: (w, h) => {
    const mob = w < 761
    const s = (mob ? h * 0.78 : h * 0.95) / AH
    return { s, x: mob ? w * 0.28 : w * 0.61, y: mob ? h * 0.11 : h * 0.1 }
  },
  /** The results band: large and faint, anchored right. */
  results: (w, h) => {
    const s = (Math.max(h, 500) * 1.1) / AH
    return { s, x: w - AW * s * 0.85, y: (h - AH * s) / 2 }
  },
} satisfies Record<string, Framing>

export type FramingName = keyof typeof FRAMINGS

export type FieldOptions = {
  pattern: PatternId
  pitch: number
  /** Square colour and the orange accent, as CSS colour strings read from the tokens. */
  colour: string
  accent: string
  /** Alpha at zero and full field strength. */
  a0: number
  a1: number
  /** Orange "hot" squares under the cursor lens. */
  hot: boolean
  frame: Framing
}

/** Per-framing defaults, from the reference's addField calls. */
export const FIELD_PRESETS: Record<
  FramingName,
  Pick<FieldOptions, 'pitch' | 'a0' | 'a1' | 'hot'>
> = {
  hero: { pitch: 11, a0: 0.05, a1: 0.6, hot: true },
  intro: { pitch: 11, a0: 0.05, a1: 0.6, hot: true },
  results: { pitch: 12, a0: 0.03, a1: 0.35, hot: false },
}

/** Pointing at text dims the field so the copy reads (the reference's TEXT_SEL). */
const TEXT_SEL = 'h1,h2,h3,p,li,a,button,.fig,.statement,.display,.title,.small'

/**
 * A square is redrawn only when it changes by at least this much: a 255th of alpha (one step of
 * the canvas's colour depth) or a hundredth of a pixel of size. Smaller changes are invisible,
 * and they add up until a redraw shows them (ADR-0020).
 */
const ALPHA_STEP = 1 / 255
const SIZE_STEP = 0.01
/**
 * With the cursor away the pattern only drifts (over seconds), so it's drawn at about 30 frames a
 * second; with the cursor over it, every frame.
 */
const DRIFT_FRAME = 0.03

export class FieldEngine {
  private t: number
  private dim = 1
  private m = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, amt: 0, in: false, text: false }
  private w = 0
  private h = 0
  private p = 0
  private nc = 0
  private nr = 0
  private ctx: CanvasRenderingContext2D | null = null
  private ax = new Float32Array(0)
  private ay = new Float32Array(0)
  private v = new Float32Array(0)
  /**
   * What each square on the canvas shows now (size, alpha, orange or not), so a frame clears and
   * redraws only the squares that change. Squares never overlap (the largest is 0.62 of the
   * pitch), so redrawing one inside its own cell gives the same pixels as redrawing them all.
   */
  private shownSize = new Float32Array(0)
  private shownAlpha = new Float32Array(0)
  private shownHot = new Uint8Array(0)
  /** The cell the orange accent square sits on, and the alpha it was drawn with. */
  private shownAccent = -1
  private shownAccentAlpha = 0
  /** The next frame paints the whole canvas (after a resize). */
  private fresh = true
  /** Time since the last frame drawn while the pattern only drifts. */
  private sinceDrawn = 0

  constructor(
    private readonly c: HTMLCanvasElement,
    private readonly o: FieldOptions,
    private readonly maxDpr: number,
    seed?: number,
  ) {
    this.t = seed ?? Math.random() * 9
  }

  pointerMove(e: PointerEvent): void {
    const r = this.c.getBoundingClientRect()
    this.m.tx = e.clientX - r.left
    this.m.ty = e.clientY - r.top
    if (this.m.x < -9e3) {
      this.m.x = this.m.tx
      this.m.y = this.m.ty
    }
    this.m.in = true
    this.m.text = e.target instanceof Element && !!e.target.closest(TEXT_SEL)
  }

  pointerLeave(): void {
    this.m.in = false
    this.m.text = false
  }

  resize(): void {
    const { w, h, ctx } = fitCanvas(this.c, this.maxDpr)
    this.w = w
    this.h = h
    this.ctx = ctx
    const p = this.o.pitch
    this.p = p
    this.nc = Math.ceil(w / p) + 1
    this.nr = Math.ceil(h / p) + 1
    this.ax = new Float32Array(this.nc)
    this.ay = new Float32Array(this.nr)
    this.v = new Float32Array(this.nc * this.nr)
    this.shownSize = new Float32Array(this.nc * this.nr)
    this.shownAlpha = new Float32Array(this.nc * this.nr)
    this.shownHot = new Uint8Array(this.nc * this.nr)
    this.fresh = true
    this.draw()
  }

  step(dt: number): void {
    this.t += dt
    const m = this.m
    m.x += (m.tx - m.x) * Math.min(1, dt * FOLLOW_RATE)
    m.y += (m.ty - m.y) * Math.min(1, dt * FOLLOW_RATE)
    m.amt += ((m.in ? 1 : 0) - m.amt) * Math.min(1, dt * 4)
    this.dim += ((m.in && m.text ? 0.3 : 1) - this.dim) * Math.min(1, dt * 6)
    this.sinceDrawn += dt
    if (m.amt < 0.01 && this.sinceDrawn < DRIFT_FRAME) return
    this.sinceDrawn = 0
    this.draw()
  }

  draw(): void {
    const { ctx, w, h, nc, nr, p } = this
    if (!w || !ctx) return
    const f = this.o.frame(w, h)
    for (let i = 0; i < nc; i++) this.ax[i] = (i * p - f.x) / f.s
    for (let j = 0; j < nr; j++) this.ay[j] = (j * p - f.y) / f.s
    const P = PATTERNS[this.o.pattern]!(this.t)
    evalField(P.L, this.ax, this.ay, this.v)
    const fresh = this.fresh
    this.fresh = false
    if (fresh) ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = this.o.colour
    const m = this.m
    const rr = 2 * Math.pow(110, 2)
    const lens = Math.max(0, (this.dim - 0.3) / 0.7)
    const dmax = p * 0.62
    const dmin = p * 0.05
    const hot: number[] = []
    const seed = Math.floor(this.t * 1.2)
    // The orange accent square sits on one cell: the pattern's first accent point, on the grid.
    const acc = P.acc[0]
    const ai = acc ? Math.round((acc[0] * f.s + f.x) / p) : -1
    const aj = acc ? Math.round((acc[1] * f.s + f.y) / p) : -1
    const accent = ai >= 0 && ai < nc && aj >= 0 && aj < nr ? aj * nc + ai : -1
    const movedFrom = accent === this.shownAccent ? -1 : this.shownAccent
    const accentFaded = Math.abs(this.dim - this.shownAccentAlpha) >= ALPHA_STEP
    let accentCleared = false
    for (let j = 0; j < nr; j++) {
      const y = j * p
      const dy = (y - m.y) ** 2
      for (let i = 0; i < nc; i++) {
        const x = i * p
        const n = j * nc + i
        let v = this.v[n]! * this.dim
        let b = 0
        if (m.amt > 0.01) {
          b = 0.55 * m.amt * lens * Math.exp(-((x - m.x) ** 2 + dy) / rr)
          if (b > v) v += (b - v) * 0.8
        }
        v = Math.pow(v, 1.15)
        const s = dmin + (dmax - dmin) * v
        const isHot = this.o.hot && b > 0.4 && hash(i, j, seed) < (b - 0.4) * 0.18
        const size = isHot ? Math.max(s, p * 0.3) : s
        const alpha = isHot ? this.dim : this.o.a0 + this.o.a1 * v
        if (
          !fresh &&
          !(n === accent && (accentFaded || movedFrom >= 0)) &&
          n !== movedFrom &&
          this.shownHot[n] === (isHot ? 1 : 0) &&
          Math.abs(size - this.shownSize[n]!) < SIZE_STEP &&
          Math.abs(alpha - this.shownAlpha[n]!) < ALPHA_STEP
        ) {
          continue
        }
        if (!fresh) ctx.clearRect(x - p / 2, y - p / 2, p, p)
        if (n === accent) accentCleared = true
        this.shownSize[n] = size
        this.shownAlpha[n] = alpha
        this.shownHot[n] = isHot ? 1 : 0
        if (isHot) {
          hot.push(x, y, size)
          continue
        }
        ctx.globalAlpha = alpha
        ctx.fillRect(x - s / 2, y - s / 2, s, s)
      }
    }
    ctx.globalAlpha = this.dim
    ctx.fillStyle = this.o.accent
    for (let q = 0; q < hot.length; q += 3) {
      const s = hot[q + 2]!
      ctx.fillRect(hot[q]! - s / 2, hot[q + 1]! - s / 2, s, s)
    }
    if (accent >= 0 && (fresh || accentCleared)) {
      ctx.fillRect(ai * p - dmax / 2, aj * p - dmax / 2, dmax, dmax)
      this.shownAccentAlpha = this.dim
    }
    this.shownAccent = accent
    ctx.globalAlpha = 1
  }
}
