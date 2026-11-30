import type { Field, GroupField } from 'payload'

import {
  DEFAULT_SPACING,
  DEFAULT_THEME,
  SPACINGS,
  type SpacingStep,
  THEMES,
} from '@/design/sections'
import type { SectionTheme } from '@/design/sections'

/** The spacing choices: the design's steps (src/design/sections.ts), then custom. */
const spacingOptions = [
  ...SPACINGS.map((step) => ({
    label: step.desktop ? `${step.label} (${step.desktop})` : step.label,
    value: step.value,
  })),
  { label: 'Custom', value: 'custom' },
]

/**
 * Settings every block carries (BLUEPRINT §6.1): theme, spacing, snapping, anchor, visibility
 * per screen size, a motion override and a visibility window. Rendered by the Section primitive.
 */
export const sectionSettings: GroupField = {
  name: 'section',
  type: 'group',
  label: 'Section settings',
  interfaceName: 'SectionSettings',
  admin: { position: 'sidebar' },
  fields: [
    {
      name: 'theme',
      type: 'select',
      label: 'Background',
      defaultValue: DEFAULT_THEME,
      options: THEMES.map((theme) => ({ label: theme.adminLabel, value: theme.value })),
    },
    {
      type: 'row',
      fields: [
        {
          name: 'spacingTop',
          type: 'select',
          label: 'Space above',
          defaultValue: DEFAULT_SPACING,
          options: spacingOptions,
          admin: { width: '50%' },
        },
        {
          name: 'spacingBottom',
          type: 'select',
          label: 'Space below',
          defaultValue: DEFAULT_SPACING,
          options: spacingOptions,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'customSpacing',
      type: 'group',
      label: 'Custom space',
      admin: {
        description:
          'In design pixels: on a 1440-wide laptop design, and on a 390-wide phone design.',
        condition: (_, s) => s?.spacingTop === 'custom' || s?.spacingBottom === 'custom',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'topDesktop',
              type: 'number',
              label: 'Above, laptop',
              min: 0,
              admin: { width: '25%' },
            },
            {
              name: 'topMobile',
              type: 'number',
              label: 'Above, phone',
              min: 0,
              admin: { width: '25%' },
            },
            {
              name: 'bottomDesktop',
              type: 'number',
              label: 'Below, laptop',
              min: 0,
              admin: { width: '25%' },
            },
            {
              name: 'bottomMobile',
              type: 'number',
              label: 'Below, phone',
              min: 0,
              admin: { width: '25%' },
            },
          ],
        },
      ],
    },
    {
      name: 'snap',
      type: 'select',
      label: 'Scrolling stop',
      defaultValue: 'auto',
      options: [
        { label: 'Auto', value: 'auto' },
        { label: 'Always a stop', value: 'start' },
        { label: 'Never a stop', value: 'off' },
      ],
      admin: {
        description:
          'Where the page comes to rest as visitors scroll. Leave it on Auto: a short section shares its stop with the next.',
      },
    },
    {
      name: 'anchor',
      type: 'text',
      label: 'Link name',
      admin: {
        description:
          'Optional. A name so a link can jump straight to this section, e.g. "our-story" for /about#our-story. Lowercase letters, digits and dashes.',
      },
      validate: (value: string | null | undefined) =>
        !value || /^[a-z][a-z0-9-]*$/.test(value) || 'Use lowercase letters, digits and dashes.',
    },
    {
      name: 'hideOn',
      type: 'select',
      label: 'Show on',
      defaultValue: 'none',
      options: [
        { label: 'Show everywhere', value: 'none' },
        { label: 'Hide on phones', value: 'mobile' },
        { label: 'Hide on desktop', value: 'desktop' },
      ],
    },
    {
      name: 'motion',
      type: 'select',
      label: 'Animation',
      defaultValue: 'inherit',
      options: [
        { label: 'As the site', value: 'inherit' },
        { label: 'No motion in this section', value: 'off' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'visibleFrom',
          type: 'date',
          label: 'Show from',
          admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } },
        },
        {
          name: 'visibleUntil',
          type: 'date',
          label: 'Show until',
          admin: {
            width: '50%',
            date: { pickerAppearance: 'dayAndTime' },
            description: 'Optional dates for a section that should appear or go on its own.',
          },
        },
      ],
    },
  ],
}

type SectionDefaults = Partial<{
  theme: SectionTheme
  spacingTop: SpacingStep | 'custom'
  spacingBottom: SpacingStep | 'custom'
  snap: 'auto' | 'start' | 'off'
}>

/** The section settings with a block's own defaults, e.g. a dark band or no space below. */
export function sectionSettingsWith(defaults: SectionDefaults): GroupField {
  const withDefault = (field: Field): Field => {
    if (field.type === 'row') return { ...field, fields: field.fields.map(withDefault) }
    if ('name' in field && field.name in defaults) {
      return { ...field, defaultValue: defaults[field.name as keyof SectionDefaults] } as Field
    }
    return field
  }
  return { ...sectionSettings, fields: sectionSettings.fields.map(withDefault) }
}
