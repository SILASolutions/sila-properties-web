'use client'

import { Pill, useRowLabel } from '@payloadcms/ui'

import { blockSummary } from './block-summary'

/**
 * A page section's row in the admin: its number, its kind and what it says ("02 · Split · Who we
 * are"), in place of Payload's "Untitled" (ADR-0023). Updates as the section is edited.
 */
export function BlockLabel({ label }: { label?: string }) {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>()
  const summary = blockSummary(data)
  return (
    <span className="sila-block-label">
      <span className="blocks-field__block-number">
        {String((rowNumber ?? 0) + 1).padStart(2, '0')}
      </span>
      <Pill className="blocks-field__block-pill" pillStyle="white" size="small">
        {label}
      </Pill>
      {summary ? <span className="sila-block-label__summary">{summary}</span> : null}
    </span>
  )
}
