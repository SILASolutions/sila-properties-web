import { afterEach, describe, expect, it, vi } from 'vitest'

import robots from '@/app/robots'
import { seoGaps } from '@/payload/admin-components/seo-gaps'

import { fileName, track } from './track'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('track', () => {
  it('sends nothing, and fails quietly, until analytics are allowed', () => {
    expect(() => track('cta_click', { label: 'Go' })).not.toThrow()
  })

  it('sends events through gtag once it’s there', () => {
    const gtag = vi.fn()
    vi.stubGlobal('gtag', gtag)
    track('download', { file_name: 'brochure.pdf' })
    expect(gtag).toHaveBeenCalledWith('event', 'download', { file_name: 'brochure.pdf' })
  })

  it('names a download by its file', () => {
    expect(fileName('/api/download-files/file/report%202026.pdf?release=1.abc')).toBe(
      'report 2026.pdf',
    )
    expect(fileName('https://site.test/api/download/12')).toBe('12')
  })
})

describe('robots.txt', () => {
  it('lets crawlers read the site and its share images, not the admin, the API or search', () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    const rules = robots().rules as { allow: string[]; disallow: string[] }
    expect(rules.allow).toEqual(['/', '/api/og'])
    expect(rules.disallow).toEqual(expect.arrayContaining(['/admin', '/api/', '/search']))
    expect(robots().sitemap).toMatch(/\/sitemap\.xml$/)
  })

  it('keeps every crawler out of previews', () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    expect(robots()).toEqual({ rules: { userAgent: '*', disallow: '/' } })
  })
})

describe('the admin’s SEO check', () => {
  it('lists what’s missing', () => {
    expect(seoGaps({})).toEqual([
      'No meta description: search engines will quote some text from the page instead.',
      'No share image: the generated brand image is used.',
    ])
  })

  it('asks for a fuller description, and is content when nothing is missing', () => {
    expect(seoGaps({ description: 'Short.', image: 1 })).toEqual([
      'The meta description is short: aim for 50 to 160 characters.',
    ])
    const full = 'A description long enough to say what the page is about, in a sentence.'
    expect(seoGaps({ description: full, image: 1 })).toEqual([])
  })
})
