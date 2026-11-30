import type { Block, Field } from 'payload'

import { blockHeader, type HeaderLayout } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * Shared by the diagram blocks (BLUEPRINT §6.4, blocks 19–25): each is a heading and one of
 * the reference's diagrams, every label and line editable.
 */
export const diagramLabel: Field = {
  name: 'label',
  type: 'text',
  localized: true,
  admin: { description: 'Names the diagram for screen readers.' },
}

export const diagramBlock = ({
  slug,
  interfaceName,
  singular,
  description,
  layout,
  fields,
  spacingBottom = 'none',
}: {
  slug: string
  interfaceName: string
  singular: string
  /** What the block is for, at the top of its form in the admin. */
  description: string
  layout: HeaderLayout
  fields: Field[]
  spacingBottom?: 'none' | '150'
}): Block => ({
  slug,
  interfaceName,
  labels: { singular, plural: singular },
  admin: { group: 'Diagrams' },
  fields: [
    blockIntro(description),
    blockHeader(layout),
    ...fields,
    sectionSettingsWith({ spacingTop: '150', spacingBottom }),
  ],
})

export const titleText = (min: number, max: number): Field => ({
  name: 'steps',
  type: 'array',
  minRows: min,
  maxRows: max,
  fields: [
    { name: 'title', type: 'text', localized: true, required: true },
    { name: 'text', type: 'textarea', localized: true },
  ],
})
