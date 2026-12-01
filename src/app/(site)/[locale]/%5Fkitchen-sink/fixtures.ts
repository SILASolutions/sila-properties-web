/**
 * Sample content for the dev-only kitchen sink, copied from the SILA Properties design
 * (reference/v7). On real pages this content comes from the CMS.
 */
import type { FooterContent, NavContent } from '@/design/chrome/types'

const PROJECTS = [
  { label: '30 Little Gibbs', href: '/projects/30-little-gibbs' },
  { label: 'Inner Circle', href: '/projects/inner-circle' },
  { label: 'Shubham', href: '/projects/shubham' },
  { label: 'SILA Tower', href: '/projects/sila-tower' },
  { label: 'Nine Kemps Corner', href: '/projects/nine-kemps-corner' },
  { label: 'The Collective', href: '/projects/the-collective' },
]

// The design sets the address on three lines (the footer's Office column).
const OFFICE = 'A-301, Neelam Centre,\nHind Cycle Marg, Worli,\nMumbai 400030'

export const NAV: NavContent = {
  home: { label: 'SILA Properties home', href: '/' },
  items: [
    { type: 'link', label: 'About', href: '/about' },
    {
      type: 'dropdown',
      label: 'Portfolio',
      caption: 'Our portfolio',
      items: [{ label: 'All projects', href: '/portfolio' }, ...PROJECTS],
    },
    { type: 'link', label: 'People', href: '/people' },
    { type: 'link', label: 'Careers', href: '/careers' },
    { type: 'link', label: 'Contact', href: '/contact' },
  ],
  cta: { label: 'Enquire', href: '/contact' },
  menuLabel: 'Menu',
  siteLabel: 'Site',
  primaryLabel: 'Primary',
  mobileMenu: {
    items: [
      { label: 'Home', href: '/' },
      { label: 'About', href: '/about' },
      { label: 'Portfolio', href: '/portfolio', children: PROJECTS },
      { label: 'People', href: '/people' },
      { label: 'Careers', href: '/careers' },
      { label: 'Contact', href: '/contact' },
    ],
    cta: { label: 'Enquire', href: '/contact' },
    address: OFFICE,
    closeLabel: 'Close',
    dialogLabel: 'Menu',
    navLabel: 'Mobile',
  },
}

export const FOOTER: FooterContent = {
  tagline: 'FURTHER TOGETHER',
  cta: { label: 'Register your interest', href: '/contact' },
  columns: [
    { label: 'Portfolio', links: PROJECTS },
    {
      label: 'SILA Properties',
      links: [
        { label: 'Home', href: '/' },
        { label: 'About', href: '/about' },
        { label: 'People', href: '/people' },
        { label: 'Careers', href: '/careers' },
        { label: 'Contact', href: '/contact' },
      ],
    },
  ],
  office: { label: 'Office', address: OFFICE },
  social: {
    label: 'Follow',
    // The design names the networks but not the addresses: placeholders until the owner gives them.
    links: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
      { label: 'Instagram', href: 'https://www.instagram.com/' },
    ],
  },
  legalLabel: 'Legal',
  legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Use', href: '/terms' },
    { label: 'Disclaimer', href: '/disclaimer' },
  ],
  copyright: '© 2026 SILA Properties',
  signature: 'SILA Properties · Further Together',
  disclaimer:
    'All images are artist’s impressions and are for illustration only. Specifications, plans and amenities may change during development. Please refer to the MahaRERA registration for each project at maharera.maharashtra.gov.in.',
  backToTop: 'Back to top',
  showWordmark: true,
  linksLabel: 'Footer',
  socialLabel: 'Social',
  consent: null,
}

/** One line each, so a comparison never depends on where a line wraps. Text from reference/v7. */
export const TYPE_LADDER: { cls: string; text: string }[] = [
  { cls: 't240', text: '2019' },
  { cls: 't128', text: 'SHAPED BY PLACE' },
  { cls: 't88', text: 'SIX ADDRESSES, SIX STORIES' },
  { cls: 't64', text: '₹3,000 Cr' },
  { cls: 't56', text: 'PRIVACY AT THE HEART OF THE HILL' },
  { cls: 't44', text: 'Our journey' },
  { cls: 't40', text: '30 Little Gibbs' },
  { cls: 't32', text: 'Proactiveness' },
  { cls: 't28', text: 'One principle, every project.' },
  { cls: 'b24', text: 'Value for generations.' },
  { cls: 'b22', text: 'Grade A workplaces' },
  { cls: 'b18', text: 'Tell us what you’re looking for.' },
  { cls: 'b15', text: 'Artist’s impression' },
  { cls: 'lbl', text: 'Introduction' },
  { cls: 'sub', text: 'One principle, every project' },
  { cls: 'cap', text: 'City residences · In planning' },
]

/** The brand palette (src/design/tokens.css), in the brand's order. */
export const PALETTE: [token: string, name: string, value: string][] = [
  ['burgundy', 'Deep Burgundy', '#2E0200'],
  ['terracotta', 'Terracotta', '#701F1E'],
  ['clay', 'Fired Clay', '#D97843'],
  ['champagne', 'Champagne', '#C8B7A5'],
  ['ivory', 'Ivory Stone', '#E0DCD4'],
  ['limestone', 'Limestone', '#F7F6F2'],
  ['white', 'White', '#FFFFFF'],
]

/** The sliders' labels (on real pages, UI Strings) and sample cards. */
export const SLIDER = {
  gallery: {
    region: 'Gallery, use the arrows to move between images',
    previous: 'Previous image',
    next: 'Next image',
    counter: '{current} / {total}',
  },
  cards: {
    region: 'The Properties team, use the arrows or swipe to see everyone',
    previous: 'Previous team member',
    next: 'Next team member',
    counter: '{current} / {total}',
  },
  people: Array.from({ length: 9 }, (_, i) => ({
    name: `Team member ${String(i + 1).padStart(2, '0')}`,
    role: 'Role to follow',
  })),
}

export const BUTTONS = {
  primary: 'Enquire',
  secondary: 'Register your interest',
  arrow: 'View project',
}

export const LABELS = {
  plain: 'Introduction',
  indexed: { index: '01', text: 'City residences' },
}

export const STAGES = [
  'Site Selection',
  'Design for Operation',
  'Specialist Delivery',
  'Beyond Handover',
  'Proactiveness',
  'Honesty',
]

export const ROWS = [
  {
    title: 'Proactiveness',
    text: 'We anticipate. We study how people, places and markets are changing, and we make today’s decisions with tomorrow’s conditions in mind.',
  },
  {
    title: 'Honesty',
    text: 'We are accountable. We know the details of what we build, communicate clearly and fairly, and own each commitment from promise to completion.',
  },
  {
    title: 'Relationships',
    text: 'We build lasting partnerships. We listen to the communities around each project and bring the right expertise together.',
  },
]

export const FIGURES = [
  { value: '₹3,000 Cr', label: 'Gross development value' },
  { value: '1.5m+ sq. ft.', label: 'Area under development' },
  { value: '6', label: 'Projects in Mumbai and Alibaug' },
]

export const MEDIA_CAPTIONS = {
  wide: 'Artist’s impression',
  portrait: 'Render to follow',
}
