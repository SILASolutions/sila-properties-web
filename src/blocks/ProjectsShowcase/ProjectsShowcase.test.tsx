import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ProjectsShowcaseBlock } from './Component'
import { projectsShowcaseSeed } from './seed'

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => ({}),
  getGlobal: async () => (await import('../ui-strings.fixture')).UI_STRINGS,
  // The block fetches its projects again for their photos; the seed's documents stand in.
  getCollection: async () =>
    (await import('./seed')).projectsShowcaseSeed.panels!.map((p) => p.project),
}))

afterEach(cleanup)

describe('ProjectsShowcase block', () => {
  it('sets a sticky panel per project: counter, kicker, name, tagline, status and View project', async () => {
    const { container } = render(
      await ProjectsShowcaseBlock({ ...projectsShowcaseSeed, locale: 'en', isFirst: false }),
    )
    const panels = [...container.querySelectorAll('article.psc-p')]
    expect(panels).toHaveLength(4)
    expect(panels.map((p) => p.querySelector('.psc-n')?.textContent)).toEqual([
      '01 / 04',
      '02 / 04',
      '03 / 04',
      '04 / 04',
    ])
    expect(panels[1]!.querySelector('.psc-k')?.textContent).toBe('Second Homes · Saral')
    expect(panels[0]!.querySelector('h2')?.textContent).toBe('30 Little Gibbs')
    expect(panels[0]!.querySelector('a.btn')?.getAttribute('href')).toBe(
      '/projects/30-little-gibbs',
    )
    // SILA Tower has no status line, as drawn.
    expect(panels[3]!.querySelector('.psc-r .b15')).toBeNull()
    // Sticky panels don't rise as they enter (ADR-0003).
    expect(container.querySelector('section')?.className).not.toContain('rv')
    // The first import of the strings fixture loads the Payload config: allow it time.
  }, 30_000)
})
