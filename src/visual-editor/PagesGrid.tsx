'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

/**
 * The Pages list as pictures (ADR-0027). A published page is shown as the site draws it, shrunk
 * and still (`?still`: no motion, sections stacked), as the editor shows it. A page not yet on the
 * site is sketched from its sections' pictures. Pictures or the list: remembered in this browser
 * only.
 */
export type PageCard = {
  id: number
  title: string
  path: string
  live: boolean
  /** Live, with a newer draft. */
  changes: boolean
  review: string
  notes: number
  updatedAt: string
  /** Its first sections' pictures, for a page not yet on the site. */
  sketch: string[]
}

const KEY = 'sila-pages-view'
type View = 'pictures' | 'list'

const readView = (): View => {
  try {
    return window.localStorage.getItem(KEY) === 'list' ? 'list' : 'pictures'
  } catch {
    return 'pictures'
  }
}
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
const saveView = (view: View) => {
  try {
    window.localStorage.setItem(KEY, view)
  } catch {
    // Storage blocked: the choice lasts until the page is left.
  }
  listeners.forEach((listener) => listener())
}

/**
 * A live page, shrunk. Each is a whole page to draw, so it starts only once the list itself has
 * loaded and the card is on screen: the admin never waits for the pictures.
 */
function LivePicture({ path, title }: { path: string; title: string }) {
  const box = useRef<HTMLSpanElement>(null)
  const [src, setSrc] = useState<string | null>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    let observer: IntersectionObserver | null = null
    const watch = () => {
      observer = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        observer?.disconnect()
        setSrc(`${path}?still`)
      })
      observer.observe(el)
    }
    if (document.readyState === 'complete') watch()
    else window.addEventListener('load', watch, { once: true })
    return () => {
      window.removeEventListener('load', watch)
      observer?.disconnect()
    }
  }, [path])
  return (
    <span ref={box} className="sila-pages-card__live">
      {src ? <iframe src={src} title={title} tabIndex={-1} /> : null}
    </span>
  )
}

const WHEN = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export function PagesGrid({ cards }: { cards: PageCard[] }) {
  const view = useSyncExternalStore(subscribe, readView, (): View => 'pictures')
  const [find, setFind] = useState('')

  // The table and its page controls hide while the pictures show.
  useEffect(() => {
    document.documentElement.dataset.pagesView = view
    return () => {
      delete document.documentElement.dataset.pagesView
    }
  }, [view])

  const shown = cards.filter((card) =>
    `${card.title} ${card.path}`.toLowerCase().includes(find.trim().toLowerCase()),
  )

  return (
    <div className="sila-pages-grid">
      <div className="sila-pages-grid__controls">
        <div role="group" aria-label="Show pages as">
          <button
            type="button"
            aria-pressed={view === 'pictures'}
            onClick={() => saveView('pictures')}
          >
            Pictures
          </button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => saveView('list')}>
            List
          </button>
        </div>
        {view === 'pictures' ? (
          <input
            type="search"
            className="sila-ve-search"
            placeholder="Find a page by its name or address"
            aria-label="Find a page"
            value={find}
            onChange={(e) => setFind(e.target.value)}
          />
        ) : null}
      </div>
      {view === 'pictures' ? (
        <ul className="sila-pages-grid__cards" aria-label="Pages">
          {shown.map((card) => (
            <li key={card.id}>
              <Link href={`/admin/visual/${card.id}`} className="sila-pages-card">
                <span className="sila-pages-card__picture" aria-hidden="true">
                  {card.live ? (
                    <LivePicture path={card.path} title={card.title} />
                  ) : card.sketch.length ? (
                    <span className="sila-pages-card__sketch">
                      {card.sketch.map((src, i) => (
                        // eslint-disable-next-line @next/next/no-img-element -- the blocks' picker pictures.
                        <img key={i} src={src} alt="" />
                      ))}
                    </span>
                  ) : (
                    <span className="sila-pages-card__empty">No sections yet</span>
                  )}
                </span>
                <strong>{card.title}</strong>
                <span className="sila-pages-card__path">{card.path}</span>
                <span className="sila-pages-card__tags">
                  <span>{card.live ? 'Live' : 'Not on the site yet'}</span>
                  {card.changes ? <span data-tone="strong">Changes not live yet</span> : null}
                  {card.review === 'pending' ? (
                    <span data-tone="strong">Waiting for review</span>
                  ) : null}
                  {card.review === 'changesRequested' ? (
                    <span data-tone="strong">Changes asked for</span>
                  ) : null}
                  {card.notes ? (
                    <span data-tone="strong">
                      {card.notes} {card.notes === 1 ? 'note' : 'notes'}
                    </span>
                  ) : null}
                </span>
                <span className="sila-pages-card__when">
                  Changed {WHEN.format(new Date(card.updatedAt))}
                </span>
              </Link>
            </li>
          ))}
          {shown.length ? null : <li className="sila-pages-grid__none">No page matches.</li>}
        </ul>
      ) : null}
    </div>
  )
}
