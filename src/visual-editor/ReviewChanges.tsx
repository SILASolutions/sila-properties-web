'use client'

import { useEffect } from 'react'

import type { Change } from './changes'

/**
 * Before publishing or sending for review (ADR-0027): what changes on the site, in words, so
 * nothing goes live by surprise. Changes made in the form, which the editor doesn't show, are
 * named too.
 */
type Props = {
  /** Publishing, or sending for review. */
  action: 'publish' | 'submit'
  /** What changes from the live page; null when the page isn't on the site yet. */
  changes: readonly Change[] | null
  /** Settings changed in the form since it was published ("Address", "Scrolling sideways"). */
  formChanges: readonly string[]
  path: string | null
  onConfirm: () => void
  onClose: () => void
}

export function ReviewChanges({ action, changes, formChanges, path, onConfirm, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const count = (changes?.length ?? 0) + formChanges.length
  const verb = action === 'publish' ? 'Publish' : 'Send for review'
  const nothing = changes !== null && count === 0

  return (
    <div className="sila-ve-modal" role="dialog" aria-modal="true" aria-labelledby="sila-ve-review">
      <div className="sila-ve-modal__box">
        <h2 id="sila-ve-review">
          {nothing
            ? 'Nothing has changed'
            : action === 'publish'
              ? 'Publish these changes?'
              : 'Send these changes for review?'}
        </h2>
        {changes === null ? (
          <p>
            This page isn’t on the site yet.{' '}
            {action === 'publish'
              ? `Publishing puts it at ${path ?? 'its address'}.`
              : 'A publisher puts it on the site.'}
          </p>
        ) : nothing ? (
          <p>The draft is the same as the live page.</p>
        ) : (
          <>
            <p>
              {count} {count === 1 ? 'change' : 'changes'} from the live page:
            </p>
            <ul className="sila-ve-changes">
              {changes.map((c, i) => (
                <li key={i} data-kind={c.kind}>
                  {c.text}
                </li>
              ))}
              {formChanges.map((label) => (
                <li key={label} data-kind="form">
                  {label}, changed in the form
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="sila-ve-modal__buttons">
          <button type="button" className="sila-ve-btn sila-ve-btn--quiet" onClick={onClose}>
            {nothing ? 'Close' : 'Not yet'}
          </button>
          {nothing ? null : (
            <button type="button" className="sila-ve-btn sila-ve-btn--primary" onClick={onConfirm}>
              {verb}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
