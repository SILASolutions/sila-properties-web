import type { GroupField } from 'payload'

import { CTA_STYLES, type CtaStyle, DEFAULT_CTA_STYLE } from '@/design/buttons'

import { linkField } from './link'

/** A call to action: a link drawn as one of the design's buttons or as an arrow link. */
export function ctaField(
  name = 'cta',
  options: { required?: boolean; defaultStyle?: CtaStyle } = {},
): GroupField {
  const link = linkField({ name: 'link', required: options.required ?? true })
  return {
    name,
    type: 'group',
    interfaceName: 'CtaField',
    fields: [
      ...link.fields,
      {
        name: 'style',
        type: 'select',
        // The design's styles (src/design/buttons.ts).
        defaultValue: options.defaultStyle ?? DEFAULT_CTA_STYLE,
        options: CTA_STYLES.map((style) => ({ label: style.label, value: style.value })),
      },
    ],
  }
}
