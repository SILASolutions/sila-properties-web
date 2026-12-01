'use client'

import { useEffect, useMemo, useState } from 'react'

import { cssVars } from '@/lib/css-vars'

import { useSnap } from './SnapScroller'

type Tone = 'light' | 'dark'

/** Top-level snap sections, as the snap scroller finds them. */
const topLevelSections = () =>
  [...document.querySelectorAll<HTMLElement>('[data-snap]')].filter(
    (el) => !el.parentElement?.closest('[data-snap]'),
  )

/** A section's or story panel's name: its label, else its aria-label, else its first heading. */
function nameOf(el: Element | null | undefined): string {
  if (!el) return ''
  const text =
    el.querySelector<HTMLElement>('.lbl')?.innerText ||
    el.getAttribute('aria-label') ||
    el.querySelector<HTMLElement>('h1, h2, h3')?.innerText ||
    ''
  return text.replace(/\s+/g, ' ').trim()
}

/** The name of what the page shows when it rests at document position `y`. */
export function nameAt(y: number): string {
  const scrollY = window.scrollY
  let section: HTMLElement | undefined
  for (const el of topLevelSections()) {
    const rect = el.getBoundingClientRect()
    // Sections hidden on this screen size take no part, as in the snap scroller.
    if (rect.height <= 0) continue
    if (!section || rect.top + scrollY <= y + 2) section = el
  }
  if (!section?.matches('[data-story]')) return nameOf(section)
  // In the horizontal story, the panel at that step: along the track when it runs sideways,
  // down the page when it stacks.
  const track = section.querySelector<HTMLElement>('.track')
  const panels = track ? ([...track.children] as HTMLElement[]) : []
  const sideways = panels.length > 1 && panels[1]!.offsetTop === panels[0]!.offsetTop
  const top = section.getBoundingClientRect().top + scrollY
  let panel: HTMLElement | undefined
  for (const candidate of panels) {
    const start = sideways
      ? top + candidate.offsetLeft
      : candidate.getBoundingClientRect().top + scrollY
    if (!panel || start <= y + 2) panel = candidate
  }
  return nameOf(panel) || nameOf(section)
}

/** Dark when the band under the markers is ink, navy or the footer. */
function toneUnder(): Tone {
  const under = document
    .elementsFromPoint(window.innerWidth - 20, window.innerHeight / 2)
    .find((el) => !el.closest('.spy, header.nav, #veil, #pre, .scrim'))
  return under?.closest('.dark, .navy, .foot') ? 'dark' : 'light'
}

/** How long the markers stay after the page stops moving, and after it first shows. */
const REST_MS = 1600
const FIRST_REST_MS = 3200

/**
 * Section markers (ADR-0016): one square per place the page can rest, in the right margin, in
 * place of the browser's scrollbar. The one the page rests on is orange; hovering or focusing a
 * marker names its section, and choosing it glides there. Only while the snap scroller drives
 * the page, and not on phones, which swipe (story.css).
 */
export function ScrollSpy({ label }: { label: string }) {
  const { enabled, index, stops, goTo, subscribe, onScroll } = useSnap()
  const [tone, setTone] = useState<Tone>('light')
  const [resting, setResting] = useState(false)

  // Stops are measured in the browser only, so the page is there to read their names from.
  const names = useMemo(() => stops.map((stop) => nameAt(stop.top)), [stops])

  useEffect(() => {
    let frame = 0
    let timer = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setTone(toneUnder()))
    }
    // Like an overlay scrollbar: shown while the page moves, faded once it has rested a moment,
    // so no marker sits over the content at a resting place. Hover and focus show them too.
    const wake = (ms: number) => {
      setResting(false)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setResting(true), ms)
    }
    const unsubscribe = subscribe(update)
    const unlisten = onScroll(() => {
      update()
      wake(REST_MS)
    })
    update()
    timer = window.setTimeout(() => setResting(true), FIRST_REST_MS)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      unsubscribe()
      unlisten()
    }
  }, [subscribe, onScroll])

  if (!enabled || stops.length < 3) return null
  return (
    <nav
      className="spy"
      aria-label={label}
      data-tone={tone}
      data-resting={resting ? '' : undefined}
      style={cssVars({ '--n': stops.length })}
    >
      <ol>
        {stops.map((stop, i) => (
          <li key={stop.top}>
            <button
              type="button"
              aria-current={i === index ? 'step' : undefined}
              onClick={() => goTo(i)}
            >
              <span className="spy-n">{names[i] || i + 1}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
