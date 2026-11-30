import type { Field, GlobalConfig } from 'payload'

import { withGlobalReview } from '../collections/with-review'
import { linkField } from '../fields/link'
import { globalContentAccess } from './access'

/**
 * The header and footer (BLUEPRINT §6.3). Defaults are the reference's content, so the site has
 * its chrome before the full seed (M6) runs; editors change everything from here.
 */
const SITE = 'Site'

/**
 * Default links are site paths (as an external URL), so the chrome works before pages exist;
 * once they do, editors can point them at the pages themselves.
 */
const to = (url: string) => ({ type: 'external', url })
/** Sets default values on named fields of a field list. */
const withDefaults = (fields: Field[], defaults: Record<string, unknown>): Field[] =>
  fields.map((field) =>
    'name' in field && field.name in defaults
      ? ({ ...field, defaultValue: defaults[field.name] } as Field)
      : field,
  )

const childLink = (label: string, url: string, mobileLabel?: string) => ({
  label,
  mobileLabel,
  link: to(url),
})

export const Header: GlobalConfig = withGlobalReview({
  slug: 'header',
  label: 'Header',
  access: globalContentAccess,
  admin: { group: SITE },
  fields: [
    {
      name: 'items',
      type: 'array',
      labels: { singular: 'Nav item', plural: 'Nav items' },
      admin: { initCollapsed: true },
      fields: [
        { name: 'label', type: 'text', required: true, localized: true },
        {
          name: 'kind',
          type: 'select',
          defaultValue: 'link',
          options: [
            { label: 'Link', value: 'link' },
            { label: 'Dropdown', value: 'dropdown' },
          ],
        },
        {
          ...linkField({ name: 'link', withLabel: false, required: false }),
          admin: { description: 'For a dropdown: where its name leads in the mobile menu.' },
        },
        {
          name: 'caption',
          type: 'text',
          localized: true,
          admin: {
            condition: (_, s) => s?.kind === 'dropdown',
            description: 'The small heading inside the dropdown, e.g. "Our services".',
          },
        },
        {
          name: 'children',
          type: 'array',
          admin: { condition: (_, s) => s?.kind === 'dropdown' },
          fields: [
            { name: 'label', type: 'text', required: true, localized: true },
            {
              name: 'mobileLabel',
              type: 'text',
              localized: true,
              admin: { description: 'A shorter name for the mobile menu, e.g. "Facilities".' },
            },
            {
              name: 'sub',
              type: 'checkbox',
              admin: { description: 'Indent under the item above (e.g. FM360 under Advisory).' },
            },
            linkField({ name: 'link', withLabel: false, required: false }),
          ],
        },
      ],
      defaultValue: [
        { label: 'About', kind: 'link', link: to('/about') },
        {
          label: 'Services',
          kind: 'dropdown',
          caption: 'Our services',
          link: to('/services'),
          children: [
            childLink('All services', '/services'),
            childLink('Integrated Facility Management', '/services/facilities', 'Facilities'),
            childLink('Real Estate Advisory', '/services/advisory', 'Advisory'),
            { label: 'FM360', sub: true, link: to('/services/advisory#fm360') },
            childLink('Material Handling Equipment Solutions', '/services/equipment', 'Equipment'),
            childLink('FFS Food Services', '/services/food', 'Food'),
          ],
        },
        { label: 'Approach', kind: 'link', link: to('/approach') },
        { label: 'People', kind: 'link', link: to('/people') },
        { label: 'Clients', kind: 'link', link: to('/clients') },
        { label: 'Contact', kind: 'link', link: to('/contact') },
      ],
    },
    {
      name: 'cta',
      type: 'group',
      // Payload applies defaults per field, not per group.
      fields: withDefaults(linkField({ name: 'cta', required: false }).fields, {
        label: 'Get in Touch',
        type: 'external',
        url: '/contact',
      }),
    },
    {
      name: 'mobileAddress',
      type: 'textarea',
      localized: true,
      defaultValue: 'A-301, Neelam Centre, Hind Cycle Marg, Worli, Mumbai 400030, India',
      admin: { description: 'Shown at the foot of the mobile menu.' },
    },
  ],
})

export const Footer: GlobalConfig = withGlobalReview({
  slug: 'footer',
  label: 'Footer',
  access: globalContentAccess,
  admin: { group: SITE },
  fields: [
    {
      name: 'tagline',
      type: 'text',
      required: true,
      localized: true,
      defaultValue: 'Further Together.',
    },
    {
      name: 'columns',
      type: 'array',
      maxRows: 3,
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'links',
          type: 'array',
          fields: [linkField({ name: 'link' })],
        },
      ],
      defaultValue: [
        {
          links: [
            ['Home', '/'],
            ['About', '/about'],
            ['Services', '/services'],
            ['Approach', '/approach'],
          ].map(([label, url]) => ({ link: { label, ...to(url!) } })),
        },
        {
          links: [
            ['People', '/people'],
            ['Clients', '/clients'],
            ['Contact', '/contact'],
          ].map(([label, url]) => ({ link: { label, ...to(url!) } })),
        },
      ],
    },
    {
      name: 'office',
      type: 'group',
      fields: [
        { name: 'label', type: 'text', localized: true, defaultValue: 'Corporate Office' },
        {
          name: 'address',
          type: 'textarea',
          localized: true,
          defaultValue: 'A-301, Neelam Centre, Hind Cycle Marg, Worli, Mumbai 400030, India',
        },
      ],
    },
    {
      name: 'social',
      type: 'group',
      fields: [
        { name: 'label', type: 'text', localized: true, defaultValue: 'Follow' },
        {
          name: 'links',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
          ],
          defaultValue: [
            { label: 'Instagram', url: 'https://www.instagram.com/thesilagroup/' },
            {
              label: 'LinkedIn',
              url: 'https://www.linkedin.com/company/silabusinesssolutions/home/',
            },
            { label: 'YouTube', url: 'https://www.youtube.com/@thesilagroup' },
            { label: 'Facebook', url: 'https://www.facebook.com/silagroup.co.in/' },
          ],
        },
      ],
    },
    {
      name: 'legal',
      type: 'array',
      fields: [linkField({ name: 'link' })],
      defaultValue: [
        { link: { label: 'Privacy Policy', ...to('/privacy') } },
        { link: { label: 'Terms of Use', ...to('/terms') } },
      ],
    },
    {
      name: 'copyright',
      type: 'text',
      localized: true,
      defaultValue: '© {year} {site}. All rights reserved.',
      admin: {
        description: '{year} becomes the current year and {site} the name in Site Settings.',
      },
    },
    {
      name: 'signature',
      type: 'text',
      localized: true,
      defaultValue: '{site} · Further Together',
    },
    { name: 'showWordmark', type: 'checkbox', defaultValue: true },
  ],
})

export const AnnouncementBar: GlobalConfig = withGlobalReview({
  slug: 'announcement-bar',
  label: 'Announcement bar',
  access: globalContentAccess,
  admin: {
    group: SITE,
    description: 'An optional line of news above the menu, on every page.',
  },
  fields: [
    { name: 'enabled', type: 'checkbox', defaultValue: false },
    { name: 'text', type: 'text', localized: true },
    linkField({ name: 'link', required: false }),
    {
      name: 'theme',
      type: 'select',
      defaultValue: 'ink',
      options: [
        { label: 'Cotton', value: 'cotton' },
        { label: 'Ink', value: 'ink' },
        { label: 'Navy', value: 'navy' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startsAt',
          type: 'date',
          admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } },
        },
        {
          name: 'endsAt',
          type: 'date',
          admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } },
        },
      ],
    },
    { name: 'dismissible', type: 'checkbox', defaultValue: true },
  ],
})
