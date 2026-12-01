'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import type { CatalogBlock } from './server-shared'

/** "Add a section": every kind, with its picture, grouped, and a search (ADR-0024). */
export function BlockPicker({
  catalog,
  onPick,
  onClose,
}: {
  catalog: CatalogBlock[]
  onPick: (slug: string) => void
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)
  useEffect(() => search.current?.focus(), [])

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const shown = catalog.filter(
      (b) => !q || `${b.label} ${b.description} ${b.group}`.toLowerCase().includes(q),
    )
    const byGroup = new Map<string, CatalogBlock[]>()
    for (const block of shown)
      byGroup.set(block.group, [...(byGroup.get(block.group) ?? []), block])
    return [...byGroup]
  }, [catalog, query])

  return (
    <div
      className="sila-ve-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sila-ve-pick-title"
    >
      <div className="sila-ve-modal__box sila-ve-modal__box--wide">
        <header className="sila-ve-modal__header">
          <h2 id="sila-ve-pick-title">Add a section</h2>
          <button type="button" className="sila-ve-btn sila-ve-btn--quiet" onClick={onClose}>
            Close
          </button>
        </header>
        <input
          ref={search}
          className="sila-ve-search"
          type="search"
          placeholder="Search: hero, list, figures, photos…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
        />
        <div className="sila-ve-modal__body">
          {groups.map(([group, blocks]) => (
            <section key={group}>
              <h3 className="sila-ve-group">{group}</h3>
              <ul className="sila-ve-blocks">
                {blocks.map((block) => (
                  <li key={block.slug}>
                    <button type="button" onClick={() => onPick(block.slug)}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- a picture of the section, from public/. */}
                      <img src={block.thumbnail} alt="" loading="lazy" />
                      <span className="sila-ve-blocks__name">{block.label}</span>
                      {block.description ? (
                        <span className="sila-ve-blocks__text">{block.description}</span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {!groups.length ? <p className="sila-ve-empty">No section matches “{query}”.</p> : null}
        </div>
      </div>
    </div>
  )
}
