import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ENQUIRY_FORM } from '@/seed/forms'

import { DownloadsListBlock } from './Component'
import { downloadsListSeed } from './seed'

const { words } = vi.hoisted(() => ({
  words: new Proxy({}, { get: (_, key) => String(key) }) as Record<string, string>,
}))

vi.mock('@/lib/cms', () => ({
  getStatValues: async () => ({}),
  getGlobal: async () => ({ downloads: words, forms: words, careers: words }),
  getCollection: async () => [
    { id: 1, title: 'Company profile', type: 'brochure', gated: false, file: 5 },
    { id: 2, title: 'Market report', type: 'report', gated: true, gateForm: ENQUIRY_FORM, file: 6 },
  ],
}))
vi.mock('@/lib/page-paths', () => ({ pagePaths: async () => ({ en: '/privacy', hi: '/privacy' }) }))

afterEach(cleanup)

describe('DownloadsList block', () => {
  it('links an open file, and opens a gated one’s form in place', async () => {
    const { container } = render(
      await DownloadsListBlock({ ...downloadsListSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy()
    const rows = container.querySelectorAll('.dr')
    expect(rows).toHaveLength(2)
    expect(screen.getByRole('link', { name: /get/ }).getAttribute('href')).toBe('/api/download/1')
    const gate = rows[1]!.querySelector('details')!
    expect(gate.querySelector('summary')?.textContent).toBe('request')
    // The gated file's form posts with the download, through the forms pipeline (M8).
    expect(gate.querySelector('form')).not.toBeNull()
    expect(rows[1]!.querySelector('a[href^="/api/download"]')).toBeNull()
  })
})
