'use client'

import { useState } from 'react'

/**
 * Review notes in the editor's panel (ADR-0027): a publisher pins a note to a section, or to the
 * whole page; whoever changes the page reads it there and marks it done.
 */
export type ReviewNote = {
  id: number
  /** The section's block id; null for the whole page. */
  section: string | null
  body: string
  author: string
  createdAt: string
}

type Props = {
  notes: readonly ReviewNote[]
  /** Publishers write notes; everyone who changes the page reads them and marks them done. */
  canWrite: boolean
  /** "this section" or "this page", for the words around them. */
  of: 'section' | 'page'
  onAdd: (body: string) => Promise<boolean>
  onDone: (id: number) => void
}

const WHEN = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export function Notes({ notes, canWrite, of, onAdd, onDone }: Props) {
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  if (!notes.length && !canWrite) return null

  const add = async () => {
    if (!draft.trim()) return
    setBusy(true)
    if (await onAdd(draft.trim())) setDraft('')
    setBusy(false)
  }

  return (
    <section className="sila-ve-notes" aria-label={`Notes on this ${of}`}>
      <h3 className="sila-ve-side__heading">
        Review notes{notes.length ? ` (${notes.length})` : ''}
      </h3>
      {notes.length ? (
        <ul>
          {notes.map((note) => (
            <li key={note.id}>
              <p>{note.body}</p>
              <div>
                <span>
                  {note.author}, {WHEN.format(new Date(note.createdAt))}
                </span>
                <button type="button" className="sila-ve-btn" onClick={() => onDone(note.id)}>
                  Done
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="sila-ve-side__note">No notes on this {of}.</p>
      )}
      {canWrite ? (
        <div className="sila-ve-notes__new">
          <label className="sila-ve-field">
            <span>A note for whoever changes this {of}</span>
            <textarea
              rows={2}
              value={draft}
              maxLength={2000}
              onChange={(e) => setDraft(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="sila-ve-btn"
            onClick={() => void add()}
            disabled={busy || !draft.trim()}
          >
            {busy ? 'Pinning…' : 'Pin the note'}
          </button>
        </div>
      ) : null}
    </section>
  )
}
