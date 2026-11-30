import { readFileSync } from 'node:fs'
import path from 'node:path'

import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import { richTextSeed } from '@/blocks/RichText/seed'
import type { Page, RichTextBlock } from '@/payload-types'

import { sectionsOf } from './legal-markdown'

/**
 * `pnpm payload run src/seed/legal-drafts.ts`: loads the legal drafts for counsel
 * (docs/legal/*.md) into the CMS as unpublished drafts of the Privacy Policy, the Terms of Use
 * and a new Cookie Policy page, so they can be previewed on the site from the admin. It never
 * publishes: the live pages keep their text until a publisher publishes the agreed version.
 */

const DRAFTS = [
  { file: 'privacy-policy.md', slug: 'privacy', heroTitle: 'PRIVACY\nPOLICY' },
  { file: 'terms-of-use.md', slug: 'terms', heroTitle: 'TERMS\nOF USE' },
  { file: 'cookie-policy.md', slug: 'cookies', heroTitle: 'COOKIE\nPOLICY' },
] as const

function layoutOf(markdown: string, heroTitle: string) {
  const { title, sections } = sectionsOf(markdown)
  const blocks: Page['layout'] = [
    // The design's page hero, as every inner page opens (M10).
    {
      blockType: 'pageHero',
      crumb: title,
      label: 'Legal',
      title: heroTitle,
      sub: 'Draft, under legal review',
      section: { theme: 'limestone', spacingTop: 'none', spacingBottom: 'none' },
    },
    // A block per section, 72 frame px apart, with the usual 150 above the first and below the last.
    ...sections.map((section, i): RichTextBlock => ({
      ...richTextSeed,
      label: null,
      title: section.title,
      body: section.body as RichTextBlock['body'],
      section: {
        theme: 'limestone',
        spacingTop: i === 0 ? '160' : '80',
        spacingBottom: i === sections.length - 1 ? '160' : 'none',
      },
    })),
  ]
  return { title, blocks }
}

async function loadDrafts(payload: Payload) {
  for (const draft of DRAFTS) {
    const markdown = readFileSync(path.resolve('docs/legal', draft.file), 'utf8')
    const { title, blocks } = layoutOf(markdown, draft.heroTitle)
    const { docs } = await payload.find({
      collection: 'pages',
      where: { slug: { equals: draft.slug } },
      draft: true,
      limit: 1,
      depth: 0,
    })
    const data = { title, layout: blocks, _status: 'draft' as const }
    if (docs[0]) {
      await payload.update({ collection: 'pages', id: docs[0].id, data, draft: true })
      payload.logger.info(`Saved a draft of ${title} (/${draft.slug}).`)
    } else {
      await payload.create({
        collection: 'pages',
        data: { ...data, slug: draft.slug, generateSlug: false } as never,
        draft: true,
      })
      payload.logger.info(`Made ${title} (/${draft.slug}) as an unpublished draft.`)
    }
  }
}

const payload = await getPayload({ config })
await loadDrafts(payload)
process.exit(0)
