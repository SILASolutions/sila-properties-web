/**
 * Sample content for the dev-only kitchen sink, copied from the SILA Properties design
 * (reference/v7). On real pages this content comes from the CMS. The type classes are the
 * engine's until M1 ports the design's type scale.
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

const OFFICE = 'A-301, Neelam Centre, Hind Cycle Marg, Worli, Mumbai 400030, India'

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
  tagline: 'Further Together',
  columns: [
    PROJECTS,
    [
      { label: 'Home', href: '/' },
      { label: 'About', href: '/about' },
      { label: 'People', href: '/people' },
      { label: 'Careers', href: '/careers' },
      { label: 'Contact', href: '/contact' },
    ],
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
  legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Use', href: '/terms' },
    { label: 'Disclaimer', href: '/disclaimer' },
  ],
  copyright: '© 2026 SILA Properties',
  signature: 'SILA Properties · Further Together',
  showWordmark: true,
  linksLabel: 'Footer',
  socialLabel: 'Social',
  consent: null,
}

/** One line each, so a comparison never depends on where a line wraps. */
export const TYPE_LADDER: { cls: string; text: string }[] = [
  { cls: 't151', text: 'FURTHER' },
  { cls: 't104', text: 'SHAPED BY PLACE' },
  { cls: 't78', text: 'OUR PORTFOLIO' },
  { cls: 't64', text: 'SIX ADDRESSES, SIX STORIES.' },
  { cls: 't56', text: 'BUILDING BEYOND TODAY' },
  { cls: 't48', text: 'TELL US WHAT YOU’RE LOOKING FOR' },
  { cls: 't44', text: 'OUR JOURNEY' },
  { cls: 't40', text: 'Proactiveness' },
  { cls: 't32', text: 'Site Selection' },
  { cls: 'f120', text: '₹3,000 Cr' },
  { cls: 'f104', text: '1.5m+ sq. ft.' },
  { cls: 'f104 f92', text: '60,000+' },
  { cls: 'f96', text: '650+' },
  { cls: 'f64', text: '2019' },
  { cls: 's36', text: 'One principle, every project.' },
  { cls: 'lede', text: 'Value for generations.' },
  { cls: 'b24', text: 'Design for Operation' },
  { cls: 'b22', text: 'Grade A Workplaces' },
  { cls: 'b20', text: 'Second Homes' },
  { cls: 'b14', text: 'Tell us what you’re looking for.' },
  { cls: 'b12', text: 'Render to follow' },
  { cls: 'cap', text: 'Corporate office' },
  { cls: 'lbl', text: 'Introduction' },
]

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
