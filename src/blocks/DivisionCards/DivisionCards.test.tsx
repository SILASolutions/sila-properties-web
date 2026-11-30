import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DIVISIONS } from '@/seed/divisions'

import { expectOnlyFieldText } from '../test-utils'
import { DivisionCardsBlock } from './Component'
import { divisionCardsSeed } from './seed'

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => ({}),
  getCollection: async () => (await import('@/seed/divisions')).DIVISIONS,
}))
vi.mock('@/motion/TileMosaic', () => ({
  TileMosaic: ({ label }: { label: string }) => <figure className="tm" aria-label={label} />,
}))

afterEach(cleanup)

describe('DivisionCards block', () => {
  it('draws a linked card per division with its mosaic, mark and line', async () => {
    const { container } = render(
      await DivisionCardsBlock({ ...divisionCardsSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy()
    const cards = [...container.querySelectorAll<HTMLAnchorElement>('.sqcards a.card')]
    expect(cards.map((c) => c.getAttribute('href'))).toEqual([
      '/services/facilities',
      '/services/advisory',
      '/services/equipment',
      '/services/food',
    ])
    expect(cards[0]?.querySelector('figure.tm')?.getAttribute('aria-label')).toBe(
      'Integrated Facility Management',
    )
    expect(cards[3]?.querySelector('.mk svg')?.getAttribute('aria-label')).toBe(
      'FFS Food Services, a SILA company',
    )
    expectOnlyFieldText(container, [divisionCardsSeed, DIVISIONS])
  })
})
