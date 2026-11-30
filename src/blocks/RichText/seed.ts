import type { RichTextBlock } from '@/payload-types'
import { link, list, paragraph, richText, text } from '@/seed/lexical'

/**
 * Sample content for the kitchen sink and tests. The reference has no long-form page; the legal
 * pages' real text comes from SILA (M6 seeds them with this block).
 */
export const richTextSeed: RichTextBlock = {
  blockType: 'richText',
  label: 'Long-form',
  title: 'How this block reads',
  body: richText(
    paragraph(
      'Rich text carries policies, terms and longer articles. It allows ',
      text('bold', { bold: true }),
      ' and ',
      text('italic', { italic: true }),
      ' words, ',
      link('/contact', 'links to other pages'),
      ' and figures from Figures, such as {{stat:sqft}} sq. ft.',
    ),
    list('bullet', ['A point in a list', 'Another point, a little longer than the first one']),
    list('number', ['A first step', 'A second step']),
  ) as RichTextBlock['body'],
  section: { theme: 'cotton', spacingTop: '150', spacingBottom: '150' },
}
