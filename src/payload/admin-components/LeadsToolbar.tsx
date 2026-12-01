'use client'

import { Button } from '@payloadcms/ui'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

/**
 * Above the leads list (M8, BLUEPRINT §8.1): quick filters, and the CSV export of whatever the
 * list shows (its filters ride along).
 */
const DAY = 24 * 60 * 60 * 1000

export function LeadsToolbar() {
  const pathname = usePathname()
  const params = useSearchParams()
  const where = new URLSearchParams(
    [...params.entries()].filter(([key]) => key === 'search' || key.startsWith('where')),
  ).toString()
  const router = useRouter()
  const quick = [
    { label: 'New', query: 'where[status][equals]=new' },
    { label: 'Unassigned', query: 'where[assignee][exists]=false' },
    { label: 'All', query: '' },
  ]
  // Dated when clicked: a date can't be part of rendering.
  const lastMonth = () => {
    const since = new Date(Date.now() - 30 * DAY).toISOString().slice(0, 10)
    router.push(`${pathname}?where[createdAt][greater_than_equal]=${since}`)
  }

  return (
    <div
      // The tour points at it (ADR-0023).
      data-tour="leads-toolbar"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 'calc(var(--base) * 0.5)',
        marginBottom: 'var(--base)',
      }}
    >
      {quick.map(({ label, query }) => (
        <Button
          key={label}
          buttonStyle="pill"
          size="small"
          el="link"
          url={query ? `${pathname}?${query}` : pathname}
          margin={false}
        >
          {label}
        </Button>
      ))}
      <Button buttonStyle="pill" size="small" onClick={lastMonth} margin={false}>
        Last 30 days
      </Button>
      <span style={{ flex: 1 }} />
      <Button
        id="leads-export"
        buttonStyle="secondary"
        size="small"
        el="anchor"
        url={`/api/leads/export.csv${where ? `?${where}` : ''}`}
        margin={false}
      >
        Export CSV
      </Button>
    </div>
  )
}
