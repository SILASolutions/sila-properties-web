'use client'

import { useEffect, useRef, useState } from 'react'

import { pad2 } from '@/design/primitives/NumberedList'
import { cssVars } from '@/lib/css-vars'

import { clamp } from '../halftone/util'
import { subscribe } from '../loop'
import { useMotion } from '../MotionProvider'

export type Milestone = { year: string; text: string }

type TimelineProps = {
  /** In order; the first and last years set the range the year squares cover. */
  milestones: Milestone[]
}

const DIGITS = Array.from({ length: 10 }, (_, d) => String(d))
/** Joins the active and total counts ("04 / 11"). */
const COUNT_SEPARATOR = ' / '

/**
 * Milestones with a sticky year that rolls forward as they pass, and a square per year (the
 * reference's timeline, lines ~1751–1765). The active milestone is the last one above the middle
 * of the screen; it's recomputed every frame while the timeline is in view. On a sideways page
 * it still runs down the page, between the sideways runs (ADR-0021).
 */
export function Timeline({ milestones }: TimelineProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)
  const { tier } = useMotion()

  const first = Number(milestones[0]?.year ?? 0)
  const last = Number(milestones.at(-1)?.year ?? first)
  const span = Math.max(1, last - first)
  const year = milestones[active]?.year ?? String(first)
  const on = Math.max(1, Number(year) - first)
  const digits = String(first).length

  useEffect(() => {
    const wrap = wrapRef.current
    const list = listRef.current
    if (!tier || !wrap || !list) return
    const items = [...list.children] as HTMLElement[]

    const update = () => {
      const mid = window.innerHeight * (window.innerWidth < 761 ? 0.45 : 0.5)
      let a = 0
      items.forEach((li, i) => {
        if (li.getBoundingClientRect().top < mid) a = i
      })
      setActive(a)
      const box = list.getBoundingClientRect()
      list.style.setProperty('--p', `${clamp(mid - box.top, 0, box.height)}px`)
    }

    let stop: (() => void) | null = null
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) stop ??= subscribe(update)
      else {
        stop?.()
        stop = null
      }
    })
    visibility.observe(wrap)
    return () => {
      visibility.disconnect()
      stop?.()
    }
  }, [tier])

  return (
    <div ref={wrapRef} className="tlx">
      <div className="tly" aria-hidden="true">
        <div className="yr">
          {Array.from({ length: digits }, (_, k) => (
            <span key={k} style={{ transform: `translateY(${-Number(year[k] ?? 0) * 0.8}em)` }}>
              {DIGITS.map((d) => (
                <i key={d}>{d}</i>
              ))}
            </span>
          ))}
        </div>
        <div className="yq" style={cssVars({ '--yn': span })}>
          {Array.from({ length: span }, (_, k) => (
            <b key={k} className={k === on - 1 ? 'on now' : k < on ? 'on' : undefined} />
          ))}
        </div>
        <p className="yc cap">
          <span>{first}</span>
          <span>{[pad2(active + 1), pad2(milestones.length)].join(COUNT_SEPARATOR)}</span>
          <span>{last}</span>
        </p>
      </div>
      <ol ref={listRef} className="tll">
        {milestones.map((milestone, i) => (
          <li key={i} className={i === active ? 'act' : i < active ? 'past' : undefined}>
            <span className="y t44">{milestone.year}</span>
            <p className="b22">{milestone.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
