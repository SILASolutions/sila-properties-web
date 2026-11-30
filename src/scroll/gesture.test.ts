import { describe, expect, it } from 'vitest'

import { keyIntent, type Direction, TouchIntent, WheelIntent, wheelPixels } from './gesture'

type WheelEvent = { t: number; dy: number; mode?: number }

/** Snap animation length used by the scroller. */
const ANIMATION_MS = 1000

/**
 * Plays wheel events through a WheelIntent the way SnapScroller drives it: each step locks input
 * for the animation, then unlocks. Returns the steps taken, with their times.
 */
function play(events: WheelEvent[]) {
  const intent = new WheelIntent()
  const steps: { t: number; dir: Direction }[] = []
  let unlockAt = Infinity
  for (const e of events) {
    if (e.t >= unlockAt) {
      intent.unlock()
      unlockAt = Infinity
    }
    const dir = intent.wheel(e.dy, e.mode ?? 0, e.t)
    if (dir) {
      steps.push({ t: e.t, dir })
      intent.lock()
      unlockAt = e.t + ANIMATION_MS
    }
  }
  return steps
}

/** A Mac trackpad flick: a short ramp, then an exponential inertia tail at 60 events/s. */
function flick(start: number, peak = 70, sign = 1, decay = 0.94): WheelEvent[] {
  const events: WheelEvent[] = []
  let t = start
  for (const dy of [4, 12, 30, 52, peak]) events.push({ t: (t += 16), dy: sign * dy })
  for (let dy = peak; dy > 0.5; dy *= decay) events.push({ t: (t += 16), dy: sign * dy })
  return events
}

describe('WheelIntent', () => {
  it('a mouse notch moves one section; the next notch after the animation, one more', () => {
    expect(play([{ t: 0, dy: 100 }])).toHaveLength(1)
    const steps = play([
      { t: 0, dy: 100 },
      { t: 1500, dy: 100 },
    ])
    expect(steps.map((s) => s.dir)).toEqual([1, 1])
  })

  it('notches during the animation are ignored', () => {
    const spin = [0, 60, 120, 180, 240, 300].map((t) => ({ t, dy: 100 }))
    expect(play(spin)).toHaveLength(1)
  })

  it('a Firefox line-mode notch counts in pixels', () => {
    expect(wheelPixels(3, 1)).toBe(48)
    expect(play([{ t: 0, dy: 3, mode: 1 }])).toHaveLength(1)
    expect(play([{ t: 0, dy: -3, mode: 1 }])[0]?.dir).toBe(-1)
  })

  it('a trackpad flick, inertia tail and all, moves exactly one section', () => {
    const events = flick(0)
    // The tail outlasts the animation, so this really tests the tail being swallowed.
    expect(events.at(-1)!.t).toBeGreaterThan(ANIMATION_MS)
    expect(play(events)).toHaveLength(1)
  })

  it('a tail delayed by a busy main thread is still the same gesture', () => {
    const events = flick(0)
    // Two janks of 200ms in the tail, after the animation has ended.
    const delayed = events.map((e) => ({
      ...e,
      t: e.t + (e.t > 1100 ? 200 : 0) + (e.t > 1300 ? 200 : 0),
    }))
    expect(play(delayed)).toHaveLength(1)
  })

  it('a slow trackpad drag moves exactly one section', () => {
    const drag: WheelEvent[] = []
    for (let t = 0; t < 2500; t += 16) drag.push({ t, dy: 2 + (t % 3) })
    expect(play(drag)).toHaveLength(1)
  })

  it('a new flick during the previous tail, after the animation, moves one more', () => {
    const first = flick(0)
    const second = flick(1300).map((e) => ({ ...e }))
    const events = [...first.filter((e) => e.t < 1300), ...second]
    expect(play(events)).toHaveLength(2)
  })

  it('a flick back up goes the other way', () => {
    const steps = play([...flick(0), ...flick(2500, 70, -1)])
    expect(steps.map((s) => s.dir)).toEqual([1, -1])
  })

  it('ignores jitter below the threshold', () => {
    expect(
      play([
        { t: 0, dy: 1 },
        { t: 200, dy: -2 },
        { t: 400, dy: 1 },
      ]),
    ).toHaveLength(0)
  })

  it('consume() swallows the rest of a gesture used for scrolling inside a section', () => {
    const intent = new WheelIntent()
    // Inside a tall section the scroller scrolls by the delta and marks the gesture used.
    intent.wheel(2, 0, 0)
    intent.consume()
    expect(intent.wheel(40, 0, 16)).toBe(0)
    expect(intent.wheel(40, 0, 32)).toBe(0)
    // A pause ends the gesture: the next one steps.
    expect(intent.wheel(40, 0, 400)).toBe(1)
  })
})

describe('TouchIntent', () => {
  it('a swipe longer than 40px steps in the direction of the page', () => {
    const touch = new TouchIntent()
    touch.start(600, 0)
    for (let i = 1; i <= 10; i++) touch.move(600 - i * 8, i * 16)
    expect(touch.end(170)).toBe(1)
  })

  it('a short, fast flick steps too', () => {
    const touch = new TouchIntent()
    touch.start(400, 0)
    touch.move(390, 10)
    touch.move(375, 20)
    expect(touch.end(25)).toBe(1)
  })

  it('a short, slow drag, or a finger held before lifting, does not', () => {
    const slow = new TouchIntent()
    slow.start(400, 0)
    slow.move(395, 100)
    slow.move(390, 200)
    expect(slow.end(210)).toBe(0)

    const held = new TouchIntent()
    held.start(400, 0)
    held.move(380, 10)
    held.move(375, 20)
    expect(held.end(400)).toBe(0)
  })

  it('swiping down the screen goes back', () => {
    const touch = new TouchIntent()
    touch.start(200, 0)
    for (let i = 1; i <= 6; i++) touch.move(200 + i * 10, i * 16)
    expect(touch.end(100)).toBe(-1)
  })
})

describe('keyIntent', () => {
  it('maps the keys BLUEPRINT §5.1 lists', () => {
    expect(keyIntent('PageDown', false)).toBe(1)
    expect(keyIntent('ArrowDown', false)).toBe(1)
    expect(keyIntent(' ', false)).toBe(1)
    expect(keyIntent(' ', true)).toBe(-1)
    expect(keyIntent('PageUp', false)).toBe(-1)
    expect(keyIntent('ArrowUp', false)).toBe(-1)
    expect(keyIntent('Home', false)).toBe('first')
    expect(keyIntent('End', false)).toBe('last')
    expect(keyIntent('a', false)).toBe(0)
  })
})
