import type { GroupField } from 'payload'

import { linkField } from './link'

/** A call to action: a link drawn as one of the design's buttons or as an arrow link. */
export function ctaField(
  name = 'cta',
  options: { required?: boolean; defaultStyle?: 'ink' | 'light' | 'ghost' | 'arrow' } = {},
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
        defaultValue: options.defaultStyle ?? 'ink',
        options: [
          { label: 'Button: ink (light sections)', value: 'ink' },
          { label: 'Button: light (dark sections)', value: 'light' },
          { label: 'Button: outline (dark sections only)', value: 'ghost' },
          { label: 'Arrow link', value: 'arrow' },
        ],
        admin: {
          description:
            'The outline button is light, so use it only on dark (ink or navy) sections.',
        },
      },
    ],
  }
}
