'use client'

import { useEffect, useState } from 'react'

import { describeChanges, pageDocOf, type PageDoc } from './changes'
import type { CatalogBlock } from './server-shared'

/**
 * The page's earlier versions, inside the editor (ADR-0027): when each was saved, whether it was
 * published or sent for review, and what differs from the page now. "Use this version" puts it
 * back as the draft, as one step Undo can take back; nothing goes live until it's published.
 */
type Version = {
  id: string | number
  updatedAt: string
  autosave?: boolean
  latest?: boolean
  version: {
    title?: string | null
    layout?: unknown
    meta?: unknown
    _status?: 'draft' | 'published'
    reviewStatus?: string | null
  }
}

type Props = {
  pageId: number | string
  current: PageDoc
  catalog: readonly CatalogBlock[]
  onUse: (doc: PageDoc, when: string) => void
  onClose: () => void
}

const WHEN = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const kindOf = (v: Version) =>
  v.version._status === 'published'
    ? 'Published'
    : v.version.reviewStatus === 'pending'
      ? 'Sent for review'
      : v.autosave
        ? 'Draft, saved as it was changed'
        : 'Draft'

export function History({ pageId, current, catalog, onUse, onClose }: Props) {
  const [versions, setVersions] = useState<Version[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState<Version['id'] | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const query = new URLSearchParams({
      'where[parent][equals]': String(pageId),
      sort: '-updatedAt',
      limit: '30',
      depth: '0',
    })
    fetch(`/api/pages/versions?${query}`, { credentials: 'include', signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<{ docs: Version[] }>) : Promise.reject(r.status)))
      .then(({ docs }) => setVersions(docs))
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [pageId])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="sila-ve-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sila-ve-history"
    >
      <div className="sila-ve-modal__box sila-ve-modal__box--history">
        <div className="sila-ve-modal__header">
          <h2 id="sila-ve-history">History</h2>
          <button type="button" className="sila-ve-btn sila-ve-btn--quiet" onClick={onClose}>
            Close
          </button>
        </div>
        <p className="sila-ve-side__note">
          The page’s earlier versions, newest first. Using one makes it the draft; Undo takes it
          back, and nothing goes live until it’s published.
        </p>
        <div className="sila-ve-modal__body">
          {failed ? (
            <p>Couldn’t load the history. Close this and try again.</p>
          ) : !versions ? (
            <p>Loading…</p>
          ) : (
            <ol className="sila-ve-history">
              {versions.map((v, i) => {
                const doc = pageDocOf(v.version)
                const changes = describeChanges(doc, current, catalog)
                const when = WHEN.format(new Date(v.updatedAt))
                return (
                  <li key={v.id}>
                    <div className="sila-ve-history__head">
                      <div>
                        <strong>{when}</strong>
                        <span>
                          {kindOf(v)}
                          {i === 0 && v.latest ? ' · now' : ''}
                        </span>
                      </div>
                      {changes.length ? (
                        <button
                          type="button"
                          className="sila-ve-btn"
                          onClick={() => onUse(doc, when)}
                        >
                          Use this version
                        </button>
                      ) : (
                        <span className="sila-ve-history__same">Same as now</span>
                      )}
                    </div>
                    {changes.length ? (
                      <details
                        open={open === v.id}
                        onToggle={(e) => e.currentTarget.open && setOpen(v.id)}
                      >
                        <summary>
                          {changes.length} {changes.length === 1 ? 'change' : 'changes'} since then
                        </summary>
                        <ul>
                          {changes.map((c, j) => (
                            <li key={j}>{c.text}</li>
                          ))}
                        </ul>
                      </details>
                    ) : null}
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      </div>
    </div>
  )
}
