'use client'

import { type ReactNode, useEffect, useRef } from 'react'

import { cx } from '@/lib/cx'

import { type StoryLayout, useSnap } from './SnapScroller'
import { type Span, type StoryPanel, storyOffsets } from './story-offsets'

/** Wider than this the story runs sideways; at this width and below it stacks (BLUEPRINT §5.2). */
const STACK_MAX = 900
/** A mouse or trackpad: sideways pages run sideways only there (sideways.css, ADR-0021). */
const FINE_POINTER = '(hover: hover) and (pointer: fine)'

/** The spans along the track of everything in a panel no wider than the screen. */
function spansIn(panel: HTMLElement, origin: number, viewport: number): Span[] {
  const spans: Span[] = []
  for (const el of panel.querySelectorAll('*')) {
    const { left, right, width } = el.getBoundingClientRect()
    if (width > 0 && width <= viewport) spans.push({ left: left - origin, right: right - origin })
  }
  return spans
}

type HorizontalStoryProps = {
  children: ReactNode
  /** Accessible name for the story (e.g. "Home"). */
  label?: string
  className?: string
  /**
   * `fine`: sideways only with a mouse or trackpad, and stacked on touch screens of any width
   * and on the off tier (a sideways page's sections; sideways.css stacks them to match).
   */
  pointer?: 'any' | 'fine'
  /** Its block's place in the page's layout, for the visual editor (ADR-0024). */
  editId?: string
}

/**
 * The home page's sideways story (the reference's direction C): on screens wider than 900px the
 * track is pinned with CSS sticky and moves sideways as the page scrolls, and the snap scroller
 * steps it panel by panel, then releases to vertical snapping. At 900px and below the panels
 * stack and each is a vertical snap stop. Children are StoryPanels, or a sideways page's
 * sections (ADR-0021).
 */
export function HorizontalStory({
  children,
  label,
  className,
  pointer = 'any',
  editId,
}: HorizontalStoryProps) {
  const wrapRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const { registerStory, onScroll } = useSnap()

  useEffect(() => {
    const wrap = wrapRef.current
    const track = trackRef.current
    if (!wrap || !track) return
    let sideways = false
    let maxOffset = 0
    let top = 0
    let rest = 0

    // Moving: a 3D transform on a layer of its own, for smooth frames. At rest: a flat shift by
    // whole pixels and no layer, so the text is drawn as crisply as the rest of the page
    // (ADR-0026).
    const settle = (x: number) => {
      track.style.transform = x ? `translate(${-Math.round(x)}px, 0)` : ''
      track.classList.remove('is-moving')
    }
    const place = (y: number) => {
      if (!sideways) return
      const x = Math.min(Math.max(y - top, 0), maxOffset)
      track.classList.add('is-moving')
      track.style.transform = `translate3d(${-x}px, 0, 0)`
      window.clearTimeout(rest)
      rest = window.setTimeout(() => settle(x), 150)
    }

    const fine = window.matchMedia(FINE_POINTER)
    // A sideways page stacks on touch screens and on the off tier (reduced motion; sideways.css).
    const stacks = () =>
      pointer === 'fine' && (!fine.matches || document.documentElement.classList.contains('still'))
    const measure = () => {
      sideways = window.innerWidth > STACK_MAX && !stacks()
      if (!sideways) {
        window.clearTimeout(rest)
        wrap.style.height = ''
        track.style.transform = ''
        track.classList.remove('is-moving')
        return
      }
      maxOffset = Math.max(0, track.scrollWidth - window.innerWidth)
      wrap.style.height = `${maxOffset + window.innerHeight}px`
      top = wrap.getBoundingClientRect().top + window.scrollY
      place(window.scrollY)
    }

    const layout = (): StoryLayout => {
      const panels = [...track.children] as HTMLElement[]
      if (!sideways) return { kind: 'stacked', panels }
      const viewport = window.innerWidth
      const origin = track.getBoundingClientRect().left
      const stops = panels.map((p): StoryPanel => {
        const panel = { left: p.offsetLeft, width: p.offsetWidth }
        // A sideways page's wide section steps from item to item (ADR-0021); the home story's
        // wide panels step a screen at a time, as the reference's do.
        if (pointer !== 'fine' || panel.width <= viewport) return panel
        const margin = parseFloat(getComputedStyle(p).paddingLeft) || 0
        return { ...panel, items: spansIn(p, origin, viewport), margin }
      })
      return { kind: 'track', offsets: storyOffsets(stops, viewport, maxOffset) }
    }

    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(track)
    // A panel's width changes with what it shows: a sideways page's list, filtered (ADR-0021).
    for (const panel of track.children) resize.observe(panel)
    window.addEventListener('resize', measure)
    fine.addEventListener('change', measure)
    const unregister = registerStory(wrap, layout)
    const unlisten = onScroll(place)
    return () => {
      window.clearTimeout(rest)
      resize.disconnect()
      window.removeEventListener('resize', measure)
      fine.removeEventListener('change', measure)
      unregister()
      unlisten()
    }
  }, [registerStory, onScroll, pointer])

  return (
    <section
      ref={wrapRef}
      className={cx('hwrap', className)}
      data-snap="auto"
      data-story=""
      data-sila-section={editId}
      aria-label={label}
    >
      <div className="hsticky">
        <div ref={trackRef} className="track">
          {children}
        </div>
      </div>
    </section>
  )
}
