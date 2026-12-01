import { richTextSeed } from '@/blocks/RichText/seed'
import type { RichTextBlock } from '@/payload-types'

import { paragraph, richText, text } from '../lexical'
import { hero, type PageSeed } from './parts'

/**
 * The footer's legal pages. The design has none: the privacy policy and terms are placeholders
 * until SILA Properties' legal team supplies the text, marked "legal review pending". The
 * disclaimer is the design's own (reference/v7, the project pages' disclaimer band).
 */
const pending = (subject: string): RichTextBlock => ({
  ...richTextSeed,
  label: 'Legal review pending',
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
    hero({ label: 'Legal', sub: 'Legal review pending.', title: 'PRIVACY POLICY.', pattern: '1' }),
    pending('privacy policy'),
  ],
}

export const termsPage: PageSeed = {
  slug: 'terms',
  title: 'Terms of Use',
  description: 'The terms for using this website. Legal review pending.',
  sideways: false,
  layout: [
    hero({ label: 'Legal', sub: 'Legal review pending.', title: 'TERMS OF USE.', pattern: '2' }),
    pending('terms of use'),
  ],
}

export const disclaimerPage: PageSeed = {
  slug: 'disclaimer',
  title: 'Disclaimer',
  description: 'All images are artist’s impressions and are for illustration only.',
  sideways: false,
  layout: [
    hero({ label: 'Legal', sub: 'Disclaimer.', title: 'DISCLAIMER.', pattern: '3' }),
    {
      ...richTextSeed,
      label: 'Disclaimer',
      title: null,
      body: richText(
        paragraph(
          'All images are artist’s impressions and are for illustration only. Specifications, plans and amenities may change during development. Please refer to the MahaRERA registration for each project at maharera.maharashtra.gov.in.',
        ),
      ) as RichTextBlock['body'],
    },
  ],
}
