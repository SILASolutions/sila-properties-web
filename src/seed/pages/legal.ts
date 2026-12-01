import { richTextSeed } from '@/blocks/RichText/seed'
import type { PageHeroBlock, RichTextBlock } from '@/payload-types'

import { paragraph, richText, text } from '../lexical'
import type { PageSeed } from './parts'

/**
 * The footer's legal pages. The design has none: the privacy policy and terms are placeholders
 * until SILA Properties' legal team supplies the text, marked "legal review pending". The
 * disclaimer is the design's own (reference/v7, the project pages' disclaimer band).
 */
/** A legal page's opening: the design's page hero, as every inner page opens (M10). */
const legalHero = (crumb: string, title: string, sub?: string): PageHeroBlock => ({
  blockType: 'pageHero',
  crumb,
  label: 'Legal',
  title,
  sub: sub ?? null,
  section: { theme: 'limestone', spacingTop: 'none', spacingBottom: 'none' },
})

const pending = (subject: string): RichTextBlock => ({
  ...richTextSeed,
  // The hero says it already.
  label: null,
  title: null,
  body: richText(
    paragraph(text('Legal review pending.', { bold: true })),
    paragraph(
      `The ${subject} will appear here once the legal team has reviewed it. Until then, this page is a placeholder and none of its text applies.`,
    ),
  ) as RichTextBlock['body'],
})

export const privacyPage: PageSeed = {
  slug: 'privacy',
  title: 'Privacy Policy',
  description: 'How SILA Properties handles personal data. Legal review pending.',
  sideways: false,
  layout: [
    legalHero('Privacy Policy', 'PRIVACY\nPOLICY', 'Legal review pending'),
    pending('privacy policy'),
  ],
}

export const termsPage: PageSeed = {
  slug: 'terms',
  title: 'Terms of Use',
  description: 'The terms for using this website. Legal review pending.',
  sideways: false,
  layout: [
    legalHero('Terms of Use', 'TERMS\nOF USE', 'Legal review pending'),
    pending('terms of use'),
  ],
}

export const disclaimerPage: PageSeed = {
  slug: 'disclaimer',
  title: 'Disclaimer',
  description: 'All images are artist’s impressions and are for illustration only.',
  sideways: false,
  layout: [
    legalHero('Disclaimer', 'DISCLAIMER'),
    {
      ...richTextSeed,
      label: null,
      title: null,
      body: richText(
        paragraph(
          'All images are artist’s impressions and are for illustration only. Specifications, plans and amenities may change during development. Please refer to the MahaRERA registration for each project at maharera.maharashtra.gov.in.',
        ),
      ) as RichTextBlock['body'],
    },
  ],
}
