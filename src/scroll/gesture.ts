/**
 * Scroll intent detection (BLUEPRINT §5.1): turns wheel, touch and keyboard input into "one step
 * up" or "one step down", so one gesture moves exactly one section. Pure logic with explicit
 * timestamps, so it can be tested with recorded event sequences.
 */

export type Direction = 1 | -1

/** Pixels per line and per page, for wheel events that don't report pixels (Firefox notches). */
const LINE_PX = 16
const PAGE_PX = 800

/** Wheel deltas in pixels, whatever unit the browser reports. */
export function wheelPixels(deltaY: number, deltaMode: number): number {
  if (deltaMode === 1) return deltaY * LINE_PX
  if (deltaMode === 2) return deltaY * PAGE_PX
  return deltaY
}

export type WheelIntentOptions = {
  /** Distance a gesture must travel before it counts (ignores tiny jitters). */
  threshold: number
  /** A pause this long ends a gesture: the next wheel event starts a new one. */
  quietMs: number
  /**
   * A fresh flick during a trackpad's inertia tail: the delta jumps by this factor over the
   * previous event, from at least `impulseMin` px.
   */
  impulseRatio: number
  impulseMin: number
}

export const WHEEL_DEFAULTS: WheelIntentOptions = {
  threshold: 6,
  quietMs: 120,
  impulseRatio: 1.6,
  impulseMin: 12,
}

/**
 * One step per wheel gesture. A gesture is a run of wheel events without a `quietMs` pause: a
 * mouse notch is one event; a trackpad flick is a ramp up and a long inertia tail; a slow drag
 * is a steady trickle. The first `threshold` px of a gesture triggers a step; everything after
 * it in the same gesture (including the inertia tail, which outlasts the snap animation) is
 * swallowed. While a step animates, input is locked.
 */
export class WheelIntent {
  private lastTime = -Infinity
  private lastAbs = 0
  /** The gesture's largest delta so far, and its smallest since then (the inertia tail). */
  private peak = 0
  private trough = 0
  private accumulated = 0
  /** The current gesture has already produced its step. */
  private consumed = false
  private animating = false

  constructor(private readonly o: WheelIntentOptions = WHEEL_DEFAULTS) {}

  /** Feeds a wheel event; returns the step to take, or 0. */
  wheel(deltaY: number, deltaMode: number, time: number): Direction | 0 {
    const dy = wheelPixels(deltaY, deltaMode)
    const abs = Math.abs(dy)
    const gap = time - this.lastTime
    // A pause ends a gesture, unless a busy main thread delayed an inertia tail: a tail never
    // grows, so a delta no larger than the last after a short gap is still the same gesture.
    const stillDecaying = abs <= this.lastAbs && gap < this.o.quietMs * 3
    const quiet = gap > this.o.quietMs && !stillDecaying
    // A fresh flick only counts once the gesture has decayed past its peak (an inertia tail);
    // the ramp-up at the start of every flick must not look like a new one.
    const decayed = this.lastAbs < this.peak * 0.5
    const impulse =
      !quiet && decayed && abs >= this.o.impulseMin && abs > this.trough * this.o.impulseRatio
    this.lastTime = time
    this.lastAbs = abs
    if (quiet || impulse || (abs > this.peak && !decayed)) {
      this.peak = abs
      this.trough = abs
    } else {
      this.trough = Math.min(this.trough, abs)
    }

    if (this.animating) return 0
    if (quiet || impulse) {
      this.consumed = false
      this.accumulated = 0
    }
    if (this.consumed) return 0

    // A change of direction starts the count again.
    if (Math.sign(dy) !== Math.sign(this.accumulated)) this.accumulated = 0
    this.accumulated += dy
    if (Math.abs(this.accumulated) < this.o.threshold) return 0
    this.consumed = true
    this.accumulated = 0
    return dy > 0 ? 1 : -1
  }

  /** The current gesture was used up some other way (scrolling inside a tall section). */
  consume(): void {
    this.consumed = true
    this.accumulated = 0
  }

  /** A snap animation is running: ignore input. */
  lock(): void {
    this.animating = true
  }

  /** The snap animation ended. The current gesture's tail stays swallowed. */
  unlock(): void {
    this.animating = false
  }
}

export type TouchIntentOptions = {
  /** A swipe longer than this is a step. */
  distance: number
  /** Or one faster than this, in px/ms, over its last stretch. */
  velocity: number
}

export const TOUCH_DEFAULTS: TouchIntentOptions = { distance: 40, velocity: 0.35 }

/**
 * A touch swipe: a step when the finger travels far enough, or flicks fast enough. Swiping up
 * (finger moving up the screen) goes forward, as native scrolling does.
 */
export class TouchIntent {
  private startY = 0
  private lastY = 0
  private lastTime = 0
  private velocity = 0
  private active = false

  constructor(private readonly o: TouchIntentOptions = TOUCH_DEFAULTS) {}

  start(y: number, time: number): void {
    this.startY = y
    this.lastY = y
    this.lastTime = time
    this.velocity = 0
    this.active = true
  }

  /** Returns how far the finger moved since the last call (positive = page moves down). */
  move(y: number, time: number): number {
    if (!this.active) return 0
    const dy = this.lastY - y
    const dt = Math.max(1, time - this.lastTime)
    // Smoothed velocity in px/ms, positive going forward.
    this.velocity = 0.6 * (dy / dt) + 0.4 * this.velocity
    this.lastY = y
    this.lastTime = time
    return dy
  }

  /** Ends the swipe; returns the step it makes, or 0. */
  end(time: number): Direction | 0 {
    if (!this.active) return 0
    this.active = false
    // A finger held still before lifting is not a flick.
    const v = time - this.lastTime > 120 ? 0 : this.velocity
    const travel = this.startY - this.lastY
    if (Math.abs(travel) >= this.o.distance || Math.abs(v) >= this.o.velocity) {
      const forward = Math.abs(travel) >= this.o.distance ? travel > 0 : v > 0
      return forward ? 1 : -1
    }
    return 0
  }

  /** The release speed in px/ms (for gliding inside tall sections). */
  get releaseVelocity(): number {
    return this.velocity
  }
}

export type KeyIntent = Direction | 'first' | 'last' | 0

/** What a key press asks for (BLUEPRINT §5.1). Arrows step too: the page moves by sections. */
export function keyIntent(key: string, shiftKey: boolean): KeyIntent {
  switch (key) {
    case 'PageDown':
    case 'ArrowDown':
      return 1
    case 'PageUp':
    case 'ArrowUp':
      return -1
    case ' ':
    case 'Spacebar':
      return shiftKey ? -1 : 1
    case 'Home':
      return 'first'
    case 'End':
      return 'last'
    default:
      return 0
  }
}
