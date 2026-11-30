import type { Block } from 'payload'

import { GLYPHS } from '@/motion/diagrams/ValueGlyph'
import { blockIntro } from '@/payload/fields/block-intro'
import { ctaField } from '@/payload/fields/cta'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/** A signature service with a giant title (block 24; the reference's FM360). */
export const FeatureFM360Block: Block = {
  slug: 'featureFM360',
  interfaceName: 'FeatureFM360Block',
  labels: { singular: 'Feature (FM360)', plural: 'Features (FM360)' },
  admin: { group: 'Diagrams' },
  fields: [
    blockIntro(
      'A signature service with a giant title, a caption, a diagram, copy and a button, like FM360.',
    ),
    { name: 'label', type: 'text', localized: true },
    { name: 'title', type: 'text', localized: true, required: true },
    { name: 'caption', type: 'text', localized: true },
    {
      name: 'glyph',
      type: 'select',
      defaultValue: 'Focus',
      options: GLYPHS.map((name) => ({ label: name, value: name })),
    },
    { name: 'text', type: 'textarea', localized: true },
    ctaField('cta', { required: false, defaultStyle: 'arrow' }),
    sectionSettingsWith({ spacingTop: '150', spacingBottom: 'none' }),
  ],
}
