'use client'

import { useEffect, useState } from 'react'

import type { NavTone } from '@/design/chrome/Nav'

import { useSnap } from './SnapScroller'

export type NavState = { hidden: boolean; solid: boolean; tone: NavTone }

/** Near the top of the page the nav is always shown, transparent (the reference's 80px). */
const TOP_ZONE = 80
/** Free scrolling must move this far before the nav reacts (the reference's 4px). */
const JITTER = 4
/** Where to look for the band under the nav: mid-way along, through the bar. */
const PROBE_Y = 34

/** Dark when the band at a point under the nav is ink, navy or the footer. */
function toneAt(x: number, y = PROBE_Y): NavTone {
  const under = document
    .elementsFromPoint(x, y)
    .find((el) => !el.closest('header.nav, #veil, #pre, .drop, .scrim, .spy'))
  return under?.closest('.dark, .navy, .foot') ? 'dark' : 'light'
}

/** The nav's tone: the band under its middle. */
const toneUnderNav = (): NavTone => toneAt(window.innerWidth / 2)

/** The nav's parts that each take the tone of the band right under them. */
const PARTS = '.home, .links > a, .dd-btn, .cta, .menu-btn'

/**
 * Over the horizontal story two panels can share the screen, a light one and a dark one, and a
 * single tone left some of the nav white on white (ADR-0016). While the story is pinned and the
 * nav is clear, each part takes the tone under its own middle; elsewhere the bands run the full
 * width and the nav's one tone serves.
 */
function tonePerPart(on: boolean) {
  for (const part of document.querySelectorAll<HTMLElement>(`header.nav :is(${PARTS})`)) {
    if (!on) {
      delete part.dataset.tone
      continue
    }
    const rect = part.getBoundingClientRect()
    if (rect.width === 0) continue
    // At the bar's resting height: the nav may still be sliding back into view.
    part.dataset.tone = toneAt(rect.left + rect.width / 2)
  }
}

/**
 * True while a horizontal story is pinned: the nav stays out of its way, transparent. A sideways
 * page can have several; a story stacked down the page (narrow and touch screens, the off tier)
 * isn't pinned (ADR-0021).
 */
function inStory(): boolean {
  if (window.innerWidth <= 900) return false
  return [...document.querySelectorAll('[data-story]')].some((story) => {
    const track = story.querySelector('.track')
    if (!track || getComputedStyle(track).display !== 'flex') return false
    const rect = story.getBoundingClientRect()
    return rect.top <= 1 && rect.bottom >= window.innerHeight - 1
  })
}

/**
 * The nav's state from the reference (lines ~1793–1798): hidden while moving down, shown solid
 * while moving up, plain near the top and over the horizontal story, and its tone taken from the
 * band underneath. Worked out when a snap starts and ends (and as tall sections scroll), not on
 * every frame.
 */
export function useNavState(): NavState {
  const { subscribe, onScroll } = useSnap()
  const [state, setState] = useState<NavState>({ hidden: false, solid: false, tone: 'light' })

  useEffect(() => {
    let lastY = window.scrollY
    let animating = false
    let frame = 0

    const apply = (next: Partial<NavState>) =>
      setState((s) => {
        const merged = { ...s, ...next }
        return merged.hidden === s.hidden && merged.solid === s.solid && merged.tone === s.tone
          ? s
          : merged
      })

    const atRest = () => {
      const y = window.scrollY
      const story = inStory()
      if (y < TOP_ZONE || story) apply({ hidden: false, solid: false, tone: toneUnderNav() })
      else apply({ tone: toneUnderNav() })
      tonePerPart(story)
      lastY = y
    }

    const unsubscribe = subscribe((event) => {
      if (event.type === 'start') {
        animating = true
        // Moving on: the parts go back to the nav's one tone until the page rests.
        tonePerPart(false)
        if (event.y < TOP_ZONE) apply({ hidden: false, solid: false })
        else if (event.direction > 0) apply({ hidden: true })
        else if (event.direction < 0) apply({ hidden: false, solid: true })
      } else {
        animating = false
        atRest()
      }
    })

    // Inside tall sections the page scrolls without snapping: follow it like the reference.
    const unlisten = onScroll((y) => {
      if (animating) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (y < TOP_ZONE || inStory()) apply({ hidden: false, solid: false })
        else if (y > lastY + JITTER) apply({ hidden: true })
        else if (y < lastY - JITTER) apply({ hidden: false, solid: true })
        if (Math.abs(y - lastY) > JITTER) lastY = y
        apply({ tone: toneUnderNav() })
        tonePerPart(inStory())
      })
    })

    atRest()
    return () => {
      tonePerPart(false)
      cancelAnimationFrame(frame)
      unsubscribe()
      unlisten()
    }
  }, [subscribe, onScroll])

  return state
}
