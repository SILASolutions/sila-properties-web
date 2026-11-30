import { richTextSeed } from '@/blocks/RichText/seed'
import type { RichTextBlock } from '@/payload-types'

import { paragraph, richText, text } from '../lexical'
import { hero, type PageSeed } from './parts'

/**
 * The footer's legal pages. The reference has none: these are placeholders until SILA's legal
 * team supplies the text, marked "legal review pending" (M6).
 */
const pending = (subject: string): RichTextBlock => ({
  ...richTextSeed,
  label: 'Legal review pending',
  title: null,
  body: richText(
    paragraph(text('Legal review pending.', { bold: true })),
    paragraph(
      `SILA’s ${subject} will appear here once its legal team has reviewed it. Until then, this page is a placeholder and none of its text applies.`,
    ),
  ) as RichTextBlock['body'],
})

export const privacyPage: PageSeed = {
  slug: 'privacy',
  title: 'Privacy Policy',
  description: 'How SILA handles personal data. Legal review pending.',
  // Long text reads down the page (ADR-0021).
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
