import type { Payload } from 'payload'

import { whenInIndia } from './when'

/**
 * A lead's history in order (M8, BLUEPRINT §8.1): when and how it arrived, then each note with
 * its author and time. Read-only; notes are added below it.
 */
type Props = { payload: Payload; id?: number | string }

const when = whenInIndia

const nameOf = (value: unknown, ...fields: string[]) => {
  if (!value || typeof value !== 'object') return undefined
  const record = value as Record<string, unknown>
  for (const field of fields) if (typeof record[field] === 'string') return record[field] as string
  return undefined
}

export async function LeadTimeline({ payload, id }: Props) {
  if (id === undefined) return null
  const lead = await payload
    .findByID({ collection: 'leads', id, depth: 1, overrideAccess: true })
    .catch(() => null)
  if (!lead) return null

  const form = nameOf(lead.sourceForm, 'title')
  // What it's about: its project (SILA Properties), else its division.
  const about = nameOf(lead.project, 'name') || nameOf(lead.division, 'name')
  const arrived = [
    form ? `Received through “${form}”` : 'Received',
    about ? `for ${about}` : null,
    lead.source ? `from ${lead.source}` : null,
  ]
    .filter(Boolean)
    .join(' ')
  const events = [
    { at: lead.createdAt, who: undefined, text: `${arrived}.` },
    ...(lead.notes ?? []).map((note) => ({
      at: note.at ?? lead.createdAt,
      who: nameOf(note.author, 'name', 'email'),
      text: note.note,
    })),
  ].sort((a, b) => a.at.localeCompare(b.at))

  return (
    <div className="field-type" style={{ marginBottom: 'var(--base)' }}>
      <span className="field-label">Timeline</span>
      <ol
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          borderLeft: '1px solid var(--theme-elevation-150)',
        }}
      >
        {events.map((event, i) => (
          <li key={i} style={{ padding: '0 0 calc(var(--base) * 0.6) calc(var(--base) * 0.75)' }}>
            <div style={{ fontSize: 12, color: 'var(--theme-elevation-500)' }}>
              {when(event.at)}
              {event.who ? ` · ${event.who}` : ''}
            </div>
            <div style={{ whiteSpace: 'pre-wrap' }}>{event.text}</div>
          </li>
        ))}
      </ol>
    </div>
  )
}
