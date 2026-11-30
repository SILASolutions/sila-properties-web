import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { UI_STRINGS } from '../ui-strings.fixture'
import { PageHeroBlock } from './Component'
import { pageHeroSeed } from './seed'

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => ({}),
  getGlobal: async () => (await import('../ui-strings.fixture')).UI_STRINGS,
}))

afterEach(cleanup)

describe('PageHero block', () => {
  it('sets the breadcrumb, the title in lines, the copy and button, and the photo', async () => {
    const { container } = render(
      await PageHeroBlock({ ...pageHeroSeed, locale: 'en', isFirst: true }),
    )
    const crumb = container.querySelector('nav.bc')!
    expect(crumb.getAttribute('aria-label')).toBe(UI_STRINGS.general.breadcrumb)
    expect(crumb.querySelector('a')?.getAttribute('href')).toBe('/')
    expect(crumb.querySelector('[aria-current="page"]')?.textContent).toBe('About')
    expect([...container.querySelectorAll('h1 .line')].map((l) => l.textContent)).toEqual([
      'SHAPED',
      'BY PLACE',
    ])
    expect(container.querySelector('.r a.btn')).not.toBeNull()
    expect(container.querySelector('.pw')).not.toBeNull()
    expectOnlyFieldText(container, pageHeroSeed, [UI_STRINGS.project.home])
  }, 30_000)
})
