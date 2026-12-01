import type { Field, GroupField } from 'payload'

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
      defaultValue: 'cotton',
      options: [
        { label: 'Limestone (light)', value: 'cotton' },
        { label: 'Deep Burgundy (dark)', value: 'ink' },
        { label: 'Terracotta (dark)', value: 'navy' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'spacingTop',
          type: 'select',
          label: 'Space above',
          defaultValue: '150',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Small (72)', value: '72' },
            { label: 'Medium (96)', value: '96' },
            { label: 'Large (150)', value: '150' },
            { label: 'Custom', value: 'custom' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'spacingBottom',
          type: 'select',
          label: 'Space below',
          defaultValue: '150',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Small (72)', value: '72' },
            { label: 'Medium (96)', value: '96' },
            { label: 'Large (150)', value: '150' },
            { label: 'Custom', value: 'custom' },
          ],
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
  theme: 'cotton' | 'ink' | 'navy'
  spacingTop: 'none' | '72' | '96' | '150' | 'custom'
  spacingBottom: 'none' | '72' | '96' | '150' | 'custom'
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
