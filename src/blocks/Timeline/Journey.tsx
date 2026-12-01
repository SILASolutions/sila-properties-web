'use client'

import { useEffect, useRef, useState } from 'react'

import { pad2 } from '@/design/primitives/NumberedList'
import { cx } from '@/lib/cx'
import { fill } from '@/lib/links'
import { subscribe } from '@/motion/loop'
import { useMotion } from '@/motion/MotionProvider'

export type JourneyMilestone = { year: string; text: string }

type JourneyProps = {
  milestones: JourneyMilestone[]
  /** The counter between the years, with {current} and {total} (UI Strings). */
  counter: string
}

/** How long the year takes to fade out before the next one rises (the design's review page). */
const FLIP_MS = 180

/**
 * The design's journey (docs/DESIGN_INVENTORY.md, "Interactions"; lists.css `.jy`): on the left,
 * sticky under the nav, the current year in Fired Clay, a square per year filled up to it, and
 * the counter; on the right, the milestones on a track whose Clay progress reaches the current
 * one. The current milestone is the last whose top is above 55% of the screen, worked out on the
 * shared loop while the journey is in view. On the off tier everything shows at once.
 */
export function Journey({ milestones, counter }: JourneyProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const { tier } = useMotion()
  const [active, setActive] = useState(0)
  const [shown, setShown] = useState(0)
  const [flipping, setFlipping] = useState(false)

  const first = Number(milestones[0]?.year ?? 0)
  const last = Number(milestones.at(-1)?.year ?? first)
  const span = Math.max(1, last - first)
  const year = milestones[shown]?.year ?? String(first)
  const filled = Math.max(0, Number(year) - first)

  // The current milestone, the track's progress to its marker, and the year: it fades and rises
  // to the new one (at once on the off tier). Worked out on the loop while the journey shows.
  useEffect(() => {
    const wrap = wrapRef.current
    const list = listRef.current
    if (!tier || !wrap || !list) return
    const items = [...list.children] as HTMLElement[]
    const animate = tier === 'full' || tier === 'lite'
    let current = 0
    let progress = -1
    let flip = 0
    const update = () => {
      const line = window.innerHeight * 0.55
      let a = 0
      items.forEach((li, i) => {
        if (li.getBoundingClientRect().top < line) a = i
      })
      if (a !== current) {
        current = a
        setActive(a)
        window.clearTimeout(flip)
        if (animate) {
          setFlipping(true)
          flip = window.setTimeout(() => {
            setShown(a)
            setFlipping(false)
          }, FLIP_MS)
        } else setShown(a)
      }
      const marker = items[a]
      const to = marker ? Math.round(marker.offsetTop + 6) : 0
      if (to !== progress) {
        progress = to
        list.style.setProperty('--p', `${to}px`)
      }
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
      window.clearTimeout(flip)
      stop?.()
    }
  }, [tier])

  return (
    <div ref={wrapRef} className="jy">
      <div className="jy-s" aria-hidden="true">
        <p className={cx('jy-y', flipping && 'flip')}>{year}</p>
        <div className="jy-q">
          {Array.from({ length: span }, (_, k) => (
            <b key={k} className={k < filled ? 'on' : undefined} />
          ))}
        </div>
        <p className="jy-c b15">
          <span>{first}</span>
          <span>
            {fill(counter, { current: pad2(active + 1), total: pad2(milestones.length) })}
          </span>
          <span>{last}</span>
        </p>
      </div>
      <ol ref={listRef} className="jy-l">
        {milestones.map((milestone, i) => (
          <li key={i} className={i === active ? 'on' : i < active ? 'past' : undefined}>
            <h3 className="t44">{milestone.year}</h3>
            <p className="b22">{milestone.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
