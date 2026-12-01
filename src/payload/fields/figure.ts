import type { Field } from 'payload'

import { statRef } from './stat-ref'

/**
 * A figure: a Stat (CLAUDE.md content rule 2), or a plain value for years and dates, with a
 * label that defaults to the Stat's own.
 */
export function figureFields({ plainValue = false }: { plainValue?: boolean } = {}): Field[] {
  return [
    statRef('stat', { required: !plainValue }),
    ...(plainValue
      ? [
          {
            name: 'value',
            type: 'text',
            localized: true,
            admin: { description: 'Used when no figure is picked: years and dates only.' },
          } satisfies Field,
        ]
      : []),
    {
      name: 'label',
      type: 'text',
      localized: true,
      admin: { description: 'Empty: the figure’s own label.' },
    },
  ]
}
