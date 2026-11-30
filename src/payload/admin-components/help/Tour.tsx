'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import type { Tour as TourData, TourStep } from './tours'

/**
 * A guided tour (ADR-0023): the screen dims, the part a step is about is outlined, and a card
 * beside it says what it's for, with Back, Next and Skip. Escape skips; the arrow keys step.
 * Steps whose part isn't on the screen are left out.
 */
type Box = { top: number; left: number; width: number; height: number }

const PAD = 8
const CARD = 340
const GAP = 14

const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect()
  return {
    top: r.top - PAD,
    left: r.left - PAD,
    width: r.width + PAD * 2,
    height: r.height + PAD * 2,
  }
}

/** Where the card goes: below the part, else above, else beside it; in view either way. */
function cardPlace(box: Box | null, cardHeight: number): React.CSSProperties {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const width = Math.min(CARD, vw - 32)
  if (!box) return { top: Math.max(16, (vh - cardHeight) / 2), left: (vw - width) / 2, width }
  const left = Math.min(Math.max(16, box.left), vw - width - 16)
  if (box.top + box.height + GAP + cardHeight < vh - 16)
    return { top: box.top + box.height + GAP, left, width }
  if (box.top - GAP - cardHeight > 16) return { top: box.top - GAP - cardHeight, left, width }
  const side = box.left + box.width + GAP + width < vw - 16 ? box.left + box.width + GAP : 16
  return { top: Math.min(Math.max(16, box.top), vh - cardHeight - 16), left: side, width }
}

export function Tour({ tour, onEnd }: { tour: TourData; onEnd: () => void }) {
  // The steps this screen can show: those without a part, and those whose part is here.
  const steps = useMemo<TourStep[]>(
    () => tour.steps.filter((s) => !s.target || document.querySelector(s.target)),
    [tour],
  )
  const [index, setIndex] = useState(0)
  const [box, setBox] = useState<Box | null>(null)
  const card = useRef<HTMLDivElement>(null)
  const [cardHeight, setCardHeight] = useState(200)
  const step = steps[index]
  const last = index === steps.length - 1

  const measure = useCallback(() => {
    const el = step?.target ? document.querySelector(step.target) : null
    setBox(el ? boxOf(el) : null)
  }, [step])

  // Bring the part into view, then outline it; follow it as the screen moves.
  useEffect(() => {
    const el = step?.target ? document.querySelector(step.target) : null
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    const timer = window.setTimeout(measure, 350)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [step, measure])

  useLayoutEffect(() => {
    if (card.current) setCardHeight(card.current.offsetHeight)
  }, [index, box])

  // The card takes the focus, so a screen reader reads each step and the keys work at once.
  useEffect(() => {
    card.current?.focus()
  }, [index])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEnd()
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, steps.length - 1))
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onEnd, steps.length])

  if (!step) return null
  return (
    <div className="sila-tour" role="presentation">
      {box ? (
        <div
          className="sila-tour__spot"
          style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
        />
      ) : (
        <div className="sila-tour__dim" />
      )}
      <div
        ref={card}
        className="sila-tour__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sila-tour-title"
        aria-describedby="sila-tour-text"
        tabIndex={-1}
        style={cardPlace(box, cardHeight)}
      >
        <p className="sila-tour__count">
          {index + 1} of {steps.length}
        </p>
        <h2 id="sila-tour-title" className="sila-tour__title">
          {step.title}
        </h2>
        <p id="sila-tour-text" className="sila-tour__text">
          {step.text}
        </p>
        <div className="sila-tour__buttons">
          <button type="button" className="sila-tour__skip" onClick={onEnd}>
            {last ? 'Close' : 'Skip the tour'}
          </button>
          <span className="sila-tour__nav">
            {index > 0 ? (
              <button type="button" onClick={() => setIndex(index - 1)}>
                Back
              </button>
            ) : null}
            <button
              type="button"
              className="sila-tour__next"
              onClick={() => (last ? onEnd() : setIndex(index + 1))}
            >
              {last ? 'Done' : 'Next'}
            </button>
          </span>
        </div>
      </div>
    </div>
  )
}
