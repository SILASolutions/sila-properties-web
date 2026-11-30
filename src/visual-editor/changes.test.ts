import { describe, expect, it } from 'vitest'

import { describeChanges, pageDocOf, type PageDoc } from './changes'
import type { CatalogBlock } from './server-shared'

const catalog: CatalogBlock[] = [
  {
    slug: 'split',
    label: 'Split',
    group: 'Content',
    description: '',
    thumbnail: '',
    schema: [
      {
        name: 'header',
        type: 'group',
        label: 'Heading',
        fields: [{ name: 'title', type: 'text', label: 'Title' }],
      },
      { name: 'body', type: 'textarea', label: 'Body' },
      { name: 'image', type: 'upload', label: 'Photo' },
      {
        name: 'items',
        type: 'array',
        label: 'Items',
        singular: 'Item',
        fields: [{ name: 'text', type: 'text', label: 'Text' }],
      },
    ],
  },
  {
    slug: 'intro',
    label: 'Intro',
    group: 'Content',
    description: '',
    thumbnail: '',
    schema: [{ name: 'lead', type: 'textarea', label: 'Lead' }],
  },
]

const page: PageDoc = {
  title: 'About',
  layout: [
    { blockType: 'intro', id: 'a', lead: 'Hello.' },
    {
      blockType: 'split',
      id: 'b',
      header: { title: 'WHO WE ARE.' },
      body: 'Text.',
      image: 3,
      items: [{ id: 'r1', text: 'One' }],
    },
    { blockType: 'intro', id: 'c', lead: 'Goodbye.' },
  ],
  meta: { title: null, description: null, image: null, noindex: false },
}

describe('what changed, in words', () => {
  it('says nothing when nothing changed', () => {
    expect(describeChanges(page, structuredClone(page), catalog)).toEqual([])
  })

  it('names changed words, photos and look by their labels', () => {
    const after = structuredClone(page)
    after.layout[1] = {
      ...after.layout[1]!,
      header: { title: 'OUR STORY.' },
      image: 4,
      section: { theme: 'burgundy' },
    }
    expect(describeChanges(page, after, catalog).map((c) => c.text)).toEqual([
      'Split · OUR STORY.: words: Heading › Title; photos: Photo; background Limestone → Burgundy',
    ])
  })

  it('calls a moved section moved, not removed and added', () => {
    const after = { ...page, layout: [page.layout[2]!, page.layout[0]!, page.layout[1]!] }
    expect(describeChanges(page, after, catalog)).toEqual([
      { kind: 'moved', text: 'Moved: Intro · Goodbye.' },
    ])
  })

  it('lists added and removed sections, the page’s name and its search fields', () => {
    const after: PageDoc = {
      title: 'About us',
      layout: [page.layout[0]!, { blockType: 'intro', id: 'n', lead: 'New.' }, page.layout[1]!],
      meta: { ...page.meta, description: 'All about us.', noindex: true },
    }
    expect(describeChanges(page, after, catalog).map((c) => `${c.kind}: ${c.text}`)).toEqual([
      'page: Page name: “About” → “About us”',
      'added: Added: Intro · New.',
      'removed: Removed: Intro · Goodbye.',
      'search: Search description',
      'search: Kept out of search engines',
    ])
  })

  it('notices a list’s items added in the form', () => {
    const after = structuredClone(page)
    ;(after.layout[1]!.items as unknown[]).push({ id: 'r2', text: 'Two' })
    expect(describeChanges(page, after, catalog).map((c) => c.text)).toEqual([
      'Split · WHO WE ARE.: words: Item 2 › Text; other settings',
    ])
  })
})

describe('a page or version as the API returns it', () => {
  it('keeps the parts the editor changes, the share image as its id', () => {
    expect(
      pageDocOf({
        title: 'About',
        layout: [{ blockType: 'intro' }],
        meta: { image: { id: 7 }, description: 'D' },
      }),
    ).toEqual({
      title: 'About',
      layout: [{ blockType: 'intro' }],
      meta: { title: null, description: 'D', image: 7, noindex: false },
    })
  })
})
