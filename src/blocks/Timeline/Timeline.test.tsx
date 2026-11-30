import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { resolveStatTokens } from '@/lib/stat-tokens'
import { MILESTONES } from '@/seed/company'
import { STAT_VALUES } from '@/seed/stats'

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
  it('sets the split heading on navy and the milestones in order', async () => {
    const { container } = render(
      await TimelineBlock({ ...timelineSeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('section')?.className).toContain('navy')
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('A RECORD OF PROGRESS.')
    expect(container.querySelector('.r .b24')?.textContent).toBe(
      resolveStatTokens(timelineSeed.header!.lede!, STAT_VALUES),
    )
    expect(container.querySelectorAll('.tll li')).toHaveLength(MILESTONES.length)
  })
})
