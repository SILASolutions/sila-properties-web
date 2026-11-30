'use client'

import { useEffect, useRef, useState } from 'react'

type Tab = { value: string; label: string }

/**
 * The Portfolio's tabs (projects.css `.pfg-t`): a tab shows its category's cards and hides the
 * rest, without leaving the page. The choice is kept in the address (?category=), so it can be
 * shared and survives a reload; the cards are all in the page, so without script all show.
 */
export function PortfolioTabs({ tabs, label }: { tabs: Tab[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState('all')

  const show = (value: string) => {
    const grid = ref.current?.parentElement?.querySelector<HTMLElement>('.pfg-g')
    if (grid) {
      grid.dataset.filter = value
      grid.querySelectorAll<HTMLElement>('li').forEach((li) => {
        li.hidden = value !== 'all' && li.dataset.category !== value
      })
    }
    setCurrent(value)
  }

  // The category in the address, once the page is in the browser.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('category')
    if (wanted && tabs.some((tab) => tab.value === wanted)) {
      const grid = ref.current?.parentElement?.querySelector<HTMLElement>('.pfg-g')
      grid?.querySelectorAll<HTMLElement>('li').forEach((li) => {
        li.hidden = li.dataset.category !== wanted
      })
      if (grid) grid.dataset.filter = wanted
      // The tab follows the address; nothing else on the page needs to change.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the address
      setCurrent(wanted)
    }
  }, [tabs])

  const choose = (value: string) => {
    show(value)
    const url = new URL(window.location.href)
    if (value === 'all') url.searchParams.delete('category')
    else url.searchParams.set('category', value)
    window.history.replaceState(window.history.state, '', url)
  }

  return (
    <div ref={ref} className="pfg-t full" role="group" aria-label={label}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          className="b18"
          aria-pressed={current === tab.value}
          onClick={() => choose(tab.value)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
