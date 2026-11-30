import type { Field, GlobalConfig } from 'payload'

import { THEMES } from '@/design/sections'

import { withGlobalReview } from '../collections/with-review'
import { linkField } from '../fields/link'
import { globalContentAccess } from './access'

/**
 * The header and footer. Defaults are the SILA Properties design's content (reference/v7), so the
 * site has its chrome before the full seed runs; editors change everything from here.
 */
const SITE = 'Site'

/** The office address the design shows in the footer (on three lines) and the mobile menu. */
const OFFICE = 'A-301, Neelam Centre,\nHind Cycle Marg, Worli,\nMumbai 400030'

/** The design's six projects, in its order (the footer's Portfolio column and the nav dropdown). */
const PROJECT_LINKS: [string, string][] = [
  ['30 Little Gibbs', '/projects/30-little-gibbs'],
  ['Inner Circle', '/projects/inner-circle'],
  ['Shubham', '/projects/shubham'],
  ['SILA Tower', '/projects/sila-tower'],
  ['Nine Kemps Corner', '/projects/nine-kemps-corner'],
  ['The Collective', '/projects/the-collective'],
]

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
            description: 'The small heading inside the dropdown, e.g. "Our portfolio".',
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
              admin: {
                description: 'A shorter name for the mobile menu, if the full one is long.',
              },
            },
            {
              name: 'sub',
              type: 'checkbox',
              admin: { description: 'Indent under the item above.' },
            },
            linkField({ name: 'link', withLabel: false, required: false }),
          ],
        },
      ],
      defaultValue: [
        { label: 'About', kind: 'link', link: to('/about') },
        {
          label: 'Portfolio',
          kind: 'dropdown',
          caption: 'Our portfolio',
          link: to('/portfolio'),
          children: [
            childLink('All projects', '/portfolio'),
            ...PROJECT_LINKS.map(([label, url]) => childLink(label, url)),
          ],
        },
        { label: 'People', kind: 'link', link: to('/people') },
        { label: 'Careers', kind: 'link', link: to('/careers') },
        { label: 'Contact', kind: 'link', link: to('/contact') },
      ],
    },
    {
      name: 'cta',
      type: 'group',
      // Payload applies defaults per field, not per group.
      fields: withDefaults(linkField({ name: 'cta', required: false }).fields, {
        label: 'Enquire',
        type: 'external',
        url: '/contact',
      }),
    },
    {
      name: 'mobileAddress',
      type: 'textarea',
      localized: true,
      defaultValue: OFFICE,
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
      // Headlines are typed in capitals (the brand); the styles never change case.
      defaultValue: 'FURTHER TOGETHER',
    },
    {
      name: 'cta',
      type: 'group',
      admin: {
        description: 'The button beside the tagline (the design’s Register your interest).',
      },
      // Payload applies defaults per field, not per group.
      fields: withDefaults(linkField({ name: 'cta', required: false }).fields, {
        label: 'Register your interest',
        type: 'external',
        url: '/contact',
      }),
    },
    {
      name: 'columns',
      type: 'array',
      maxRows: 3,
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'label',
          type: 'text',
          localized: true,
          admin: { description: 'The small heading over the column, e.g. "Portfolio".' },
        },
        {
          name: 'links',
          type: 'array',
          fields: [linkField({ name: 'link' })],
        },
      ],
      defaultValue: [
        {
          label: 'Portfolio',
          links: PROJECT_LINKS.map(([label, url]) => ({ link: { label, ...to(url) } })),
        },
        {
          label: 'SILA Properties',
          links: [
            ['Home', '/'],
            ['About', '/about'],
            ['People', '/people'],
            ['Careers', '/careers'],
            ['Contact', '/contact'],
          ].map(([label, url]) => ({ link: { label, ...to(url!) } })),
        },
      ],
    },
    {
      name: 'office',
      type: 'group',
      fields: [
        { name: 'label', type: 'text', localized: true, defaultValue: 'Office' },
        { name: 'address', type: 'textarea', localized: true, defaultValue: OFFICE },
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
          // The design names LinkedIn and Instagram; their addresses come from the owner.
          defaultValue: [],
        },
      ],
    },
    {
      name: 'legalLabel',
      type: 'text',
      localized: true,
      defaultValue: 'Legal',
      admin: { description: 'The small heading over the legal links.' },
    },
    {
      name: 'legal',
      type: 'array',
      fields: [linkField({ name: 'link' })],
      defaultValue: [
        { link: { label: 'Privacy Policy', ...to('/privacy') } },
        { link: { label: 'Terms of Use', ...to('/terms') } },
        { link: { label: 'Disclaimer', ...to('/disclaimer') } },
      ],
    },
    {
      name: 'copyright',
      type: 'text',
      localized: true,
      defaultValue: '© {year} {site}',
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
      defaultValue: 'burgundy',
      options: THEMES.map((theme) => ({ label: theme.adminLabel, value: theme.value })),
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
