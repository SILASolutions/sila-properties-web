import { describe, expect, it } from 'vitest'

import { searchSync } from './sync'

const doc = { relationTo: 'insights', value: '7' }
const sync = (collectionSlug: string, originalDoc: Record<string, unknown>) =>
  searchSync({
    collectionSlug,
    originalDoc,
    searchDoc: { doc, title: '' },
    payload: {} as never,
    req: {} as never,
  })

describe('searchSync', () => {
  it('keeps the title, a short excerpt, the kind and the slug', async () => {
    expect(
      await sync('insights', { title: 'A case study', excerpt: 'In short.', slug: 'a-case-study' }),
    ).toEqual({
      doc,
      title: 'A case study',
      excerpt: 'In short.',
      kind: 'insights',
      slug: 'a-case-study',
    })
  })

  it('takes each kind’s own words: a page’s description, a project’s name and summary', async () => {
    expect(
      await sync('pages', { title: 'About', meta: { description: 'Who we are.' }, slug: 'about' }),
    ).toMatchObject({
      excerpt: 'Who we are.',
      kind: 'pages',
    })
    expect(
      await sync('projects', { name: 'Tower A', summary: 'A campus.', slug: 'tower-a' }),
    ).toMatchObject({
      title: 'Tower A',
      excerpt: 'A campus.',
    })
    // A SILA Properties project has a tagline where sila-web's has a summary.
    expect(
      await sync('projects', { name: 'Shubham', tagline: 'New homes.', slug: 'shubham' }),
    ).toMatchObject({ title: 'Shubham', excerpt: 'New homes.' })
  })
})
