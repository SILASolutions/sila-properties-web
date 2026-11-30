'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'

import type { Role } from '../../access/roles'
import { GuideView } from './GuideView'
import { guidesFor, guidesOn } from './guides'
import { useHelp } from './HelpProvider'

/**
 * The Help panel (ADR-0023): beside every admin screen, the guides to it first, then every other
 * guide the person can use, a search, the tour of the screen and a link to the help centre. It
 * sits beside the screen rather than over it, so the steps can be followed as they're read.
 */
export function HelpPanel({ roles, pathname }: { roles: Role[]; pathname: string }) {
  const { open, guide, openHelp, closeHelp, tour, startTour } = useHelp()
  const [query, setQuery] = useState('')
  const panel = useRef<HTMLElement>(null)

  const here = useMemo(() => guidesOn(pathname, roles), [pathname, roles])
  const all = useMemo(() => guidesFor(roles), [roles])
  const others = all.filter((g) => !here.includes(g))
  const shown = all.find((g) => g.slug === guide)
  const q = query.trim().toLowerCase()
  const matches = q
    ? all.filter((g) =>
        [g.title, g.summary, ...g.sections.flatMap((s) => s.steps.map((step) => step.text))]
          .join(' ')
          .toLowerCase()
          .includes(q),
      )
    : null

  // The screen makes room for the panel, so nothing hides under it.
  useEffect(() => {
    document.body.classList.toggle('sila-help-open', open)
    return () => document.body.classList.remove('sila-help-open')
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeHelp()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closeHelp])

  // A guide opened from the list starts at its top.
  useEffect(() => {
    panel.current?.querySelector('.sila-help-panel__body')?.scrollTo({ top: 0 })
  }, [guide])

  if (!open) return null

  const list = (title: string, guides: typeof all) =>
    guides.length ? (
      <section className="sila-help-panel__list">
        <h3>{title}</h3>
        <ul>
          {guides.map((g) => (
            <li key={g.slug}>
              <button type="button" onClick={() => openHelp(g.slug)}>
                <span className="sila-help-panel__guide-title">{g.title}</span>
                <span className="sila-help-panel__guide-summary">{g.summary}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    ) : null

  return (
    <aside ref={panel} id="sila-help-panel" className="sila-help-panel" aria-label="Help">
      <header className="sila-help-panel__header">
        <h2>Help</h2>
        <button type="button" className="sila-help-panel__close" onClick={closeHelp}>
          Close
        </button>
      </header>
      <div className="sila-help-panel__body">
        {shown ? (
          <>
            <button type="button" className="sila-help-panel__back" onClick={() => openHelp(null)}>
              ← All help
            </button>
            <GuideView guide={shown} size="panel" />
          </>
        ) : (
          <>
            <label className="sila-help-panel__search">
              <span>Search the guides</span>
              <input
                type="search"
                value={query}
                placeholder="e.g. publish, picture, job"
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            {tour ? (
              <button type="button" className="sila-help-panel__tour" onClick={startTour}>
                Take the tour of this screen
              </button>
            ) : (
              <Link className="sila-help-panel__tour" href="/admin?tour=dashboard">
                Take the welcome tour
              </Link>
            )}
            {matches ? (
              matches.length ? (
                list('Guides that mention it', matches)
              ) : (
                <p className="sila-help-panel__empty">No guide mentions “{query}”.</p>
              )
            ) : (
              <>
                {list('For this screen', here)}
                {list(here.length ? 'Everything else' : 'All guides', others)}
              </>
            )}
          </>
        )}
      </div>
      <footer className="sila-help-panel__footer">
        <Link href={shown ? `/admin/help?guide=${shown.slug}` : '/admin/help'}>
          Open in the help centre
        </Link>
      </footer>
    </aside>
  )
}
