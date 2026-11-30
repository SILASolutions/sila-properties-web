'use client'

import { type ReactNode, useState } from 'react'

import { cx } from '@/lib/cx'

/**
 * The type tabs above the insights (M10): every card is in the page; a tab only hides the cards
 * of other types. The tab chosen is marked with the orange square the site's selects use.
 */
export type Tab = { value: string; label: string }

export function InsightTabs({
  label,
  tabs,
  cards,
  empty,
}: {
  label: string
  tabs: Tab[]
  /** Each card with its type; a featured card spans two columns. */
  cards: { type: string; wide: boolean; node: ReactNode }[]
  empty: string
}) {
  const [chosen, setChosen] = useState('')
  const shown = cards.filter((card) => !chosen || card.type === chosen)
  return (
    <>
      <div className="itabs" role="tablist" aria-label={label}>
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            className={cx('cap', chosen === tab.value && 'on')}
            aria-selected={chosen === tab.value}
            onClick={() => setChosen(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="ig" role="tabpanel">
        {cards.map((card, i) => (
          <div key={i} className={cx('igc', card.wide && 'ft')} hidden={!shown.includes(card)}>
            {card.node}
          </div>
        ))}
      </div>
      {shown.length ? null : (
        <p className="b14 m nm" role="status">
          {empty}
        </p>
      )}
    </>
  )
}
