import { describe, expect, it } from 'vitest'

import { articleLd, breadcrumbLd, ldJson } from './structured-data'

describe('articleLd', () => {
  const base = {
    title: 'A case study',
    description: 'In short.',
    image: 'https://site.test/api/media/file/cover.jpg',
    published: '2026-11-01T10:00:00.000Z',
    modified: '2026-11-02T10:00:00.000Z',
    url: 'https://site.test/insights/a-case-study',
    siteName: 'Example',
    siteUrl: 'https://site.test',
  }

  it('has what Google reads for an article', () => {
    expect(articleLd({ ...base, authors: [{ name: 'Asha Rao' }] })).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'A case study',
      image: ['https://site.test/api/media/file/cover.jpg'],
      datePublished: '2026-11-01T10:00:00.000Z',
      dateModified: '2026-11-02T10:00:00.000Z',
      author: [{ '@type': 'Person', name: 'Asha Rao' }],
      publisher: { '@type': 'Organization', name: 'Example' },
      mainEntityOfPage: { '@id': 'https://site.test/insights/a-case-study' },
    })
  })

  it('names the organisation when there are no authors, and trims long headlines', () => {
    const ld = articleLd({ ...base, title: 'x'.repeat(200), authors: [] })
    expect(ld.author).toMatchObject({ '@type': 'Organization', name: 'Example' })
    expect(ld.headline).toHaveLength(110)
  })
})

describe('breadcrumbLd', () => {
  it('numbers the trail from 1', () => {
    expect(
      breadcrumbLd([
        { name: 'Home', url: 'https://site.test/' },
        { name: 'Insights', url: 'https://site.test/insights' },
      ]).itemListElement,
    ).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://site.test/' },
      { '@type': 'ListItem', position: 2, name: 'Insights', item: 'https://site.test/insights' },
    ])
  })
})

describe('ldJson', () => {
  it('can’t close its script', () => {
    expect(ldJson({ headline: '</script><script>alert(1)</script>' })).not.toContain('<')
  })
})
