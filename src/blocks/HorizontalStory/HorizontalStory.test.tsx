import { cleanup, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DIVISIONS } from '@/seed/divisions'

import { expectOnlyFieldText } from '../test-utils'
import { HorizontalStoryBlock } from './Component'
import { horizontalStorySeed } from './seed'

const FOOTER = {
  socialLabel: 'Social',
  social: { label: 'Follow', links: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/' }] },
  legal: [{ label: 'Privacy Policy', href: '/privacy' }],
  copyright: '© 2026 SILA Solutions. All rights reserved.',
}

// The forms' words (UI Strings): each reads as its own key here.
const { forms } = vi.hoisted(() => ({
  forms: new Proxy({}, { get: (_, key) => String(key) }) as Record<string, string>,
}))
vi.mock('@/lib/page-paths', () => ({ pagePaths: async () => ({ en: '/privacy', hi: '/privacy' }) }))
vi.mock('@/lib/cms', () => ({
  getStatValues: async () => ({}),
  getGlobal: async (slug: string) =>
    slug === 'ui-strings' ? { scroll: { nudge: 'Scroll' }, forms } : {},
  getCollection: async (slug: string) => (slug === 'divisions' ? DIVISIONS : []),
}))
vi.mock('@/lib/chrome-content', () => ({ footerContent: () => FOOTER }))
// Browser-only pieces: the pinned track, the canvas field and the tile mosaic.
vi.mock('@/scroll/HorizontalStory', () => ({
  HorizontalStory: ({ children, label }: { children: ReactNode; label?: string }) => (
    <section aria-label={label}>{children}</section>
  ),
}))
vi.mock('@/motion/Field', () => ({ Field: () => <canvas className="field" /> }))
vi.mock('@/motion/TileMosaic', () => ({
  TileMosaic: ({ label }: { label: string }) => <figure className="tm" aria-label={label} />,
}))

afterEach(cleanup)

const renderStory = async (isFirst = true) =>
  render(await HorizontalStoryBlock({ ...horizontalStorySeed, locale: 'en', isFirst }))

describe('HorizontalStory block', () => {
  it('renders the eight panels in order, each with its reference layout and ground', async () => {
    const { container } = await renderStory()
    const panels = [...container.querySelectorAll('.pn')]
    expect(panels.map((p) => p.className.split(' ')[1])).toEqual([
      'p1',
      'p2',
      'p3',
      'p4',
      'p5',
      'p6',
      'p7',
      'p8',
    ])
    expect(panels[0]?.className).toContain('dark')
    expect(panels[1]?.className).toContain('navy')
  })

  it('opens with the intro’s h1 and the scroll nudge from UI Strings', async () => {
    const { container } = await renderStory()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('FURTHERTOGETHER.')
    expect(container.querySelector('.p1 .scroll')?.textContent).toBe('Scroll')
  })

  it('draws a card per division, linked to its page', async () => {
    const { container } = await renderStory()
    const cards = [...container.querySelectorAll<HTMLAnchorElement>('.p5 .cards a.card')]
    expect(cards.map((c) => c.getAttribute('href'))).toEqual([
      '/services/facilities',
      '/services/advisory',
      '/services/equipment',
      '/services/food',
    ])
  })

  it('counts up the footprint figures from Stats', async () => {
    const { container } = await renderStory()
    const figures = [...container.querySelectorAll('.figs4 .gs .f64')]
    expect(figures.map((f) => f.textContent)).toContain('450M+')
    expect(figures.every((f) => f.hasAttribute('data-cu'))).toBe(true)
  })

  it('closes with the footer’s social and legal links', async () => {
    const { container } = await renderStory()
    expect(container.querySelector('.p8 .so a')?.textContent).toBe('LinkedIn')
    expect(container.querySelector('.p8 .cp')?.textContent).toBe(FOOTER.copyright)
  })

  it('shows only text from its fields, Stats, Divisions and the footer', async () => {
    const { container } = await renderStory()
    expectOnlyFieldText(
      container,
      [horizontalStorySeed, DIVISIONS, FOOTER],
      ['Scroll', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'],
    )
  })
})
