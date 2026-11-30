import type { FeatureFM360Block } from '@/payload-types'
import { divisionBySlug } from '@/seed/divisions'

/** Advisory: FM360, linked to the enquiry form with Advisory preselected. */
export const featureFM360Seed: FeatureFM360Block = {
  blockType: 'featureFM360',
  label: 'Signature service',
  title: 'FM360',
  caption: 'For developers and landowners',
  glyph: 'Focus',
  text: 'A design-stage review that ensures a project’s design, infrastructure and systems are efficient, sustainable and ready to operate. An AI-powered IFM consulting service that leverages SILA’s nationwide portfolio to improve building design.',
  cta: {
    type: 'external',
    url: '/contact',
    label: 'Enquire about FM360',
    style: 'arrow',
    division: divisionBySlug('advisory'),
  },
  section: { spacingTop: '150', spacingBottom: 'none', anchor: 'fm360' },
}
