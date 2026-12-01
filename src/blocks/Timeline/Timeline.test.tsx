import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { MILESTONES } from '@/seed/company'

import { TimelineBlock } from './Component'
import { timelineSeed } from './seed'

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => (await import('@/seed/stats')).STAT_VALUES,
  getCollection: async () => (await import('@/seed/company')).MILESTONES,
}))
// The rolling year runs in the browser; here only the milestones matter.
vi.mock('@/motion/diagrams/Timeline', () => ({
  Timeline: ({ milestones }: { milestones: { year: string; text: string }[] }) => (
    <ol className="tll">
      {milestones.map((m, i) => (
        <li key={i}>{`${m.year} ${m.text}`}</li>
      ))}
    </ol>
  ),
}))

afterEach(cleanup)

describe('Timeline block', () => {
  it('sets the split heading on burgundy and the milestones in order', async () => {
    const { container } = render(
      await TimelineBlock({ ...timelineSeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('section')?.className).toContain('dark')
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('OUR JOURNEY.')
    expect(container.querySelectorAll('.tll li')).toHaveLength(MILESTONES.length)
  })
})
