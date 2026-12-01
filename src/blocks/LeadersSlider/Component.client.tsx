'use client'

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'

import { pad2 } from '@/design/primitives/NumberedList'
import { fill } from '@/lib/links'
import { useMotion } from '@/motion/MotionProvider'

type Labels = { previous: string; next: string; range: string; slider: string }

type View = {
  from: number
  to: number
  atStart: boolean
  atEnd: boolean
  width: number
  left: number
  /** The track has more leaders than it shows (on a sideways page it shows them all). */
  scrolls: boolean
}

/**
 * The slider's controls and track (the reference's `.lsl`, lines ~1766–1781): arrows move a
 * page of leaders (one on phones), a mouse can drag the track, and the bar shows what's in view.
 * Touch scrolls natively. While it scrolls it carries data-snap-ignore, so the page's snapping
 * leaves it alone; on a sideways page, where every leader shows, the page's steps carry on over
 * it (ADR-0021).
 */
export function LeadersTrack({
  labels,
  total,
  children,
}: {
  labels: Labels
  total: number
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { tier } = useMotion()
  const [view, setView] = useState<View>({
    from: 1,
    to: Math.min(5, total),
    atStart: true,
    atEnd: total <= 5,
    width: (Math.min(5, total) / Math.max(total, 1)) * 100,
    left: 0,
    scrolls: true,
  })
  const behavior: ScrollBehavior = tier === 'off' ? 'auto' : 'smooth'

  const measure = () => {
    const track = ref.current
    const gap = track ? parseFloat(getComputedStyle(track).columnGap) || 0 : 0
    const first = track?.children[0]
    const step = first ? first.getBoundingClientRect().width + gap : 1
    const perPage = track ? Math.max(1, Math.round((track.clientWidth + gap) / step)) : 1
    return { track, step, perPage }
  }

  useEffect(() => {
    const { track } = measure()
    if (!track) return
    const update = () => {
      const { step, perPage } = measure()
      if (!track.clientWidth) return
      const n = track.children.length
      const i = Math.round(track.scrollLeft / step)
      const inView = Math.min(perPage, n)
      setView({
        from: Math.min(i + 1, n - inView + 1),
        to: Math.min(n, i + inView),
        atStart: track.scrollLeft < 4,
        atEnd: track.scrollLeft > track.scrollWidth - track.clientWidth - 4,
        width: (inView / n) * 100,
        left: (track.scrollLeft / track.scrollWidth) * 100,
        scrolls: track.scrollWidth > track.clientWidth + 1,
      })
    }
    const frame = requestAnimationFrame(update)

    const go = (direction: number) => {
      const { step, perPage } = measure()
      track.scrollBy({ left: direction * step * (window.innerWidth < 761 ? 1 : perPage), behavior })
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') go(1)
      else if (event.key === 'ArrowLeft') go(-1)
      else return
      event.preventDefault()
    }

    let drag: { x: number; start: number; moved: boolean } | null = null
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse')
        drag = { x: event.clientX, start: track.scrollLeft, moved: false }
    }
    const onMove = (event: PointerEvent) => {
      if (!drag) return
      const dx = event.clientX - drag.x
      if (!drag.moved && Math.abs(dx) > 4) {
        drag.moved = true
        track.classList.add('drag')
      }
      if (drag.moved) track.scrollLeft = drag.start - dx
    }
    const onUp = () => {
      if (!drag) return
      const moved = drag.moved
      drag = null
      if (!moved) return
      track.classList.remove('drag')
      const { step } = measure()
      track.scrollTo({ left: Math.round(track.scrollLeft / step) * step, behavior })
    }

    const controller = new AbortController()
    const { signal } = controller
    track.addEventListener('scroll', update, { passive: true, signal })
    track.addEventListener('keydown', onKey, { signal })
    track.addEventListener('pointerdown', onDown, { signal })
    window.addEventListener('pointermove', onMove, { signal })
    window.addEventListener('pointerup', onUp, { signal })
    window.addEventListener('resize', update, { signal })
    // The arrows move the track; they're wired here so one handler set serves both.
    track.parentElement?.querySelectorAll<HTMLButtonElement>('.arw button').forEach((button) => {
      button.addEventListener('click', () => go(Number(button.dataset.dir)), { signal })
    })
    return () => {
      cancelAnimationFrame(frame)
      controller.abort()
    }
  }, [behavior])

  return (
    <div className="lsl" data-snap-ignore={view.scrolls ? '' : undefined}>
      <div className="ctl">
        <p className="cap m" aria-live="polite">
          {fill(labels.range, { from: pad2(view.from), to: pad2(view.to), total })}
        </p>
        <div className="arw">
          <button type="button" data-dir="-1" aria-label={labels.previous} disabled={view.atStart}>
            <svg viewBox="0 0 16 10" aria-hidden="true">
              <path d="M15 5H1M5 1L1 5l4 4" />
            </svg>
          </button>
          <button type="button" data-dir="1" aria-label={labels.next} disabled={view.atEnd}>
            <svg viewBox="0 0 16 10" aria-hidden="true">
              <path d="M1 5h14M11 1l4 4-4 4" />
            </svg>
          </button>
        </div>
      </div>
      {/* A scrollable region: focusable so keyboards can scroll it (arrow keys page it). */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG 2.1.1: a scrolling region must take focus (axe scrollable-region-focusable) */}
      <div ref={ref} className="leaders" role="region" tabIndex={0} aria-label={labels.slider}>
        {children}
      </div>
      <div className="bar" aria-hidden="true">
        <i style={{ '--w': `${view.width}%`, '--l': `${view.left}%` } as CSSProperties} />
      </div>
    </div>
  )
}
