/**
 * The one requestAnimationFrame loop every effect shares (CLAUDE.md motion rules). Effects
 * subscribe while they're on screen and unsubscribe when they leave; the loop stops when nobody
 * is subscribed and while the tab is hidden.
 */
import { clamp } from './halftone/util'

/** dt is in seconds, capped at 50ms as in the reference. */
export type Tick = (dt: number, now: number) => void

const subscribers = new Set<Tick>()
let handle = 0
let last = 0
let frames = 0
let listening = false

function run(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  frames++
  for (const tick of subscribers) tick(dt, now)
  handle = subscribers.size ? requestAnimationFrame(run) : 0
}

function start() {
  if (handle || !subscribers.size || document.hidden) return
  last = performance.now()
  handle = requestAnimationFrame(run)
}

function stop() {
  if (handle) cancelAnimationFrame(handle)
  handle = 0
}

function listen() {
  if (listening) return
  listening = true
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()))
}

/** Runs `tick` every frame until the returned function is called. */
export function subscribe(tick: Tick): () => void {
  listen()
  subscribers.add(tick)
  start()
  return () => {
    subscribers.delete(tick)
    if (!subscribers.size) stop()
  }
}

/** What the loop is doing, for tests and the dev console. */
export function loopStats() {
  return { subscribers: subscribers.size, running: handle !== 0, frames }
}

/**
 * Calls fn with progress 0 → 1 over ms milliseconds (the reference's `tween`). With `instant`
 * it jumps straight to 1; an aborted signal stops it where it is.
 */
export function tween(
  ms: number,
  fn: (p: number) => void,
  { instant = false, signal }: { instant?: boolean; signal?: AbortSignal } = {},
): Promise<void> {
  if (instant) {
    fn(1)
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve()
    const t0 = performance.now()
    const done = () => {
      unsubscribe()
      signal?.removeEventListener('abort', done)
      resolve()
    }
    const unsubscribe = subscribe((_dt, now) => {
      const p = clamp((now - t0) / ms)
      fn(p)
      if (p >= 1) done()
    })
    signal?.addEventListener('abort', done)
  })
}
