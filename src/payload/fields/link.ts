import type { Field, GroupField } from 'payload'
import { switchedOff } from '../switched-off'

/**
 * A link (BLUEPRINT §6.1): to a page, another document, an external URL, an anchor on the page,
 * an email address, a phone number or a file. Its label is per language.
 */
export type LinkType = 'internal' | 'document' | 'external' | 'anchor' | 'email' | 'tel' | 'file'

export const LINKABLE_COLLECTIONS = ['divisions', 'insights', 'jobs', 'projects'] as const

type LinkOptions = {
  name?: string
  /** Leave the label out where the context provides one (e.g. a card that is all link). */
  withLabel?: boolean
  required?: boolean
}

export function linkField({
  name = 'link',
  withLabel = true,
  required = true,
}: LinkOptions = {}): GroupField {
  const fields: Field[] = [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'internal',
      required,
      options: [
        { label: 'Page', value: 'internal' },
        { label: 'Division, insight, job or project', value: 'document' },
        { label: 'External URL', value: 'external' },
        { label: 'Anchor on this page', value: 'anchor' },
        { label: 'Email', value: 'email' },
        { label: 'Phone', value: 'tel' },
        { label: 'File', value: 'file' },
      ],
      admin: { width: '50%' },
    },
    {
      name: 'newTab',
      type: 'checkbox',
      label: 'Open in a new tab',
      admin: { width: '50%', style: { alignSelf: 'flex-end' } },
    },
    {
      name: 'page',
      type: 'relationship',
      relationTo: 'pages',
      required,
      admin: { condition: (_, s) => s?.type === 'internal' },
    },
    {
      name: 'document',
      type: 'relationship',
      relationTo: [...LINKABLE_COLLECTIONS],
      required,
      admin: { condition: (_, s) => s?.type === 'document' },
    },
    {
      name: 'url',
      type: 'text',
      label: 'URL',
      required,
      admin: { condition: (_, s) => s?.type === 'external' },
    },
    {
      name: 'anchor',
      type: 'text',
      required,
      admin: {
        condition: (_, s) => s?.type === 'anchor',
        description: "A section's anchor id, without the #.",
      },
    },
    {
      name: 'email',
      type: 'email',
      required,
      admin: { condition: (_, s) => s?.type === 'email' },
    },
    {
      name: 'tel',
      type: 'text',
      label: 'Phone number',
      required,
      admin: { condition: (_, s) => s?.type === 'tel' },
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'media',
      required,
      admin: { condition: (_, s) => s?.type === 'file' },
    },
    {
      name: 'division',
      type: 'relationship',
      relationTo: 'divisions',
      admin: {
        description: 'Preselects this division in the enquiry form the link leads to.',
        condition: (_, s) => s?.type === 'internal' || s?.type === 'anchor',
        hidden: switchedOff('divisions'),
      },
    },
  ]
  if (withLabel) {
    fields.unshift({ name: 'label', type: 'text', required, localized: true })
  }
  return { name, type: 'group', interfaceName: 'LinkField', fields }
}
