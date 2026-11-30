'use client'

import {
  Children,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'

import { cx } from '@/lib/cx'
import { fill } from '@/lib/links'

import { pad2 } from './NumberedList'

export type SliderLabels = {
  /** The region's name, read with its instructions (e.g. "Gallery, use the arrows…"). */
  region: string
  previous: string
  next: string
  /** The counter, with `{current}` and `{total}` (e.g. "{current} / {total}"). */
  counter: string
}

export type SliderKind = 'gallery' | 'cards'

type SliderProps = {
  labels: SliderLabels
  /**
   * `gallery`: 1240-wide slides in the 1680 window, the next one peeking (the project galleries).
   * `cards`: 360-wide cards, four in view (the Properties team). Sizes are in primitives.css.
   */
  kind: SliderKind
  className?: string
  children: ReactNode
}

/** How far a drag or swipe must go to step one slide (the design's review page). */
const SWIPE = 40

type Layout = { step: number; visible: number }

/**
 * The design's slider (docs/DESIGN_INVENTORY.md, "Interactions"): the track moves one slide at a
 * time by transform (0.9s, the design's ease), from the arrows, the arrow keys, or a drag or
 * swipe past 40px. Under it, the counter ("01 / 06"), a bar whose filled part is the share in
 * view, and the two square arrow buttons. Slides out of view are inert. On the off tier the track
 * moves without a transition.
 */
export function Slider({ labels, kind, className, children }: SliderProps) {
  const slides = Children.toArray(children)
  const total = slides.length
  const windowRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const start = useRef<number | null>(null)
  const [index, setIndex] = useState(0)
  const [layout, setLayout] = useState<Layout>({ step: 0, visible: 1 })
  const [still, setStill] = useState(false)

  const max = Math.max(0, total - layout.visible)
  const current = Math.min(index, max)

  // Measure the step (a slide and its gap) and how many slides fit, now and on every resize. A
  // resize moves the track without a transition, as the design's review page does.
  useEffect(() => {
    const frame = windowRef.current
    const track = trackRef.current
    if (!frame || !track) return
    let settle = 0
    const measure = () => {
      const first = track.firstElementChild
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0
      const width = first ? first.getBoundingClientRect().width : 0
      const step = width + gap
      const visible = step > 0 ? Math.max(1, Math.floor((frame.clientWidth + gap + 1) / step)) : 1
      setLayout((prev) =>
        prev.step === step && prev.visible === visible ? prev : { step, visible },
      )
    }
    measure()
    if (!('ResizeObserver' in window)) return
    const observer = new ResizeObserver(() => {
      setStill(true)
      measure()
      cancelAnimationFrame(settle)
      settle = requestAnimationFrame(() => setStill(false))
    })
    observer.observe(frame)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(settle)
    }
  }, [])

  const go = (by: number) => setIndex(Math.max(0, Math.min(max, current + by)))

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') go(1)
    else if (event.key === 'ArrowLeft') go(-1)
    else return
    event.preventDefault()
  }
  const onPointerDown = (event: PointerEvent) => {
    start.current = event.clientX
  }
  const onPointerUp = (event: PointerEvent) => {
    if (start.current === null) return
    const dx = event.clientX - start.current
    start.current = null
    if (Math.abs(dx) > SWIPE) go(dx < 0 ? 1 : -1)
  }

  const counter = (n: number) => fill(labels.counter, { current: pad2(n), total: pad2(total) })
  // Whole pixels, so the slides' text settles sharp (sila-web ADR-0026).
  const offset = Math.round(current * layout.step)
  const share = Math.min(1, layout.visible / Math.max(total, 1))

  return (
    <div className={cx('sl', kind, className)} data-snap-ignore="">
      {/* A region the keyboard can focus, so the arrow keys move it (WCAG 2.1.1). */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the arrow keys, a drag or a swipe move the slider */}
      <div
        ref={windowRef}
        className="sl-win"
        role="region"
        aria-label={labels.region}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling region takes focus (axe scrollable-region-focusable)
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (start.current = null)}
      >
        <div
          ref={trackRef}
          className={cx('sl-track', still && 'still')}
          style={{ transform: offset ? `translateX(${-offset}px)` : undefined }}
        >
          {slides.map((slide, i) => {
            const inView = i >= current && i < current + layout.visible
            return (
              <div
                key={i}
                className="sl-slide"
                role="group"
                aria-label={counter(i + 1)}
                aria-hidden={inView ? undefined : true}
                inert={!inView}
              >
                {slide}
              </div>
            )
          })}
        </div>
      </div>
      <div className="sl-ctl">
        <p className="sl-count b15" aria-live="polite">
          {counter(current + 1)}
        </p>
        <div className="sl-bar" aria-hidden="true">
          <i
            style={
              {
                width: `${share * 100}%`,
                transform: `translateX(${(current / layout.visible) * 100}%)`,
              } as CSSProperties
            }
          />
        </div>
        <div className="sl-arw">
          <button
            type="button"
            aria-label={labels.previous}
            disabled={current === 0}
            onClick={() => go(-1)}
          >
            <svg viewBox="0 0 16 10" aria-hidden="true">
              <path d="M15 5H1M5 1L1 5l4 4" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={labels.next}
            disabled={current >= max}
            onClick={() => go(1)}
          >
            <svg viewBox="0 0 16 10" aria-hidden="true">
              <path d="M1 5h14M11 1l4 4-4 4" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
