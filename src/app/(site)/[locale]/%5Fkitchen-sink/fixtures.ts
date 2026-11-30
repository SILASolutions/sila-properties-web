/**
 * Sample content for the dev-only kitchen sink, copied from the design reference. On real pages
 * this content comes from the CMS (globals in M4, blocks in M5). The visual parity test
 * (tests/visual) builds the same fixtures inside the reference, so both sides render one source.
 */
import type { FooterContent, NavContent } from '@/design/chrome/types'

export const NAV: NavContent = {
  home: { label: 'SILA Solutions home', href: '/' },
  items: [
    { type: 'link', label: 'About', href: '/about' },
    {
      type: 'dropdown',
      label: 'Services',
      caption: 'Our services',
      items: [
        { label: 'All services', href: '/services' },
        { label: 'Integrated Facility Management', href: '/services/facilities' },
        { label: 'Real Estate Advisory', href: '/services/advisory' },
        { label: 'FM360', href: '/services/advisory#fm360', sub: true },
        { label: 'Material Handling Equipment Solutions', href: '/services/equipment' },
        { label: 'FFS Food Services', href: '/services/food' },
      ],
    },
    { type: 'link', label: 'Approach', href: '/approach' },
    { type: 'link', label: 'People', href: '/people' },
    { type: 'link', label: 'Clients', href: '/clients' },
    { type: 'link', label: 'Contact', href: '/contact' },
  ],
  cta: { label: 'Get in Touch', href: '/contact' },
  menuLabel: 'Menu',
  siteLabel: 'Site',
  primaryLabel: 'Primary',
  mobileMenu: {
    items: [
      { label: 'Home', href: '/' },
      { label: 'About', href: '/about' },
      {
        label: 'Services',
        href: '/services',
        children: [
          { label: 'Facilities', href: '/services/facilities' },
          { label: 'Advisory', href: '/services/advisory' },
          { label: 'Equipment', href: '/services/equipment' },
          { label: 'Food', href: '/services/food' },
        ],
      },
      { label: 'Approach', href: '/approach' },
      { label: 'People', href: '/people' },
      { label: 'Clients', href: '/clients' },
      { label: 'Contact', href: '/contact' },
    ],
    cta: { label: 'Get in Touch', href: '/contact' },
    address: 'A-301, Neelam Centre, Hind Cycle Marg, Worli, Mumbai 400030, India',
    closeLabel: 'Close',
    dialogLabel: 'Menu',
    navLabel: 'Mobile',
  },
}

export const FOOTER: FooterContent = {
  tagline: 'Further Together.',
  columns: [
    [
      { label: 'Home', href: '/' },
      { label: 'About', href: '/about' },
      { label: 'Services', href: '/services' },
      { label: 'Approach', href: '/approach' },
    ],
    [
      { label: 'People', href: '/people' },
      { label: 'Clients', href: '/clients' },
      { label: 'Contact', href: '/contact' },
    ],
  ],
  office: {
    label: 'Corporate Office',
    address: 'A-301, Neelam Centre, Hind Cycle Marg, Worli, Mumbai 400030, India',
  },
  social: {
    label: 'Follow',
    links: [
      { label: 'Instagram', href: 'https://www.instagram.com/thesilagroup/' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/company/silabusinesssolutions/home/' },
      { label: 'YouTube', href: 'https://www.youtube.com/@thesilagroup' },
      { label: 'Facebook', href: 'https://www.facebook.com/silagroup.co.in/' },
    ],
  },
  legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Use', href: '/terms' },
  ],
  copyright: '© 2026 SILA Solutions. All rights reserved.',
  signature: 'SILA Solutions · Further Together',
  showWordmark: true,
  linksLabel: 'Footer',
  socialLabel: 'Social',
  // The reference footer, for M1 parity: its bar has no "Cookie settings" (M12, ADR-0014).
  consent: null,
}

/** One line each, so the parity check never depends on where a line wraps. */
export const TYPE_LADDER: { cls: string; text: string }[] = [
  { cls: 't151', text: 'FURTHER' },
  { cls: 't104', text: 'ONE PARTNER' },
  { cls: 't78', text: 'BUILT ON TRUST.' },
  { cls: 't64', text: 'A PORTFOLIO OF EXCELLENCE.' },
  { cls: 't56', text: 'FROM ADVISORY TO OPERATIONS.' },
  { cls: 't48', text: 'READY TO MOVE FURTHER?' },
  { cls: 't44', text: 'THE SILA FOOTPRINT' },
  { cls: 't40', text: 'Integrated Facility Management' },
  { cls: 't32', text: 'Keeps buildings operational.' },
  { cls: 'f120', text: '450M+' },
  { cls: 'f104', text: '9,217' },
  { cls: 'f104 f92', text: '30 to 40%' },
  { cls: 'f96', text: '60,000+' },
  { cls: 'f64', text: '2014' },
  { cls: 's36', text: 'Your place, in good hands.' },
  { cls: 'lede', text: 'Grounded in performance.' },
  { cls: 'b24', text: 'Technical Due Diligence' },
  { cls: 'b22', text: 'Warehousing & Logistics' },
  { cls: 'b20', text: 'Material Handling Equipment' },
  { cls: 'b14', text: 'Tell us about your requirement.' },
  { cls: 'b12', text: 'Portrait to come' },
  { cls: 'cap', text: 'Corporate Office' },
  { cls: 'lbl', text: 'Who we are' },
]

export const BUTTONS = {
  primary: 'Get in Touch',
  secondary: 'Request a Proposal',
  arrow: 'Explore Facility',
}

export const LABELS = {
  plain: 'Who we are',
  indexed: { index: '01', text: 'Services · Facilities' },
}

export const SECTORS = [
  'Commercial Offices & IT Parks',
  'Industrial Parks & Manufacturing',
  'Warehousing & Logistics',
  'GCCs',
  'Data Centres',
  'Healthcare & Medical Facilities',
]

export const ROWS = [
  {
    title: 'Technical Due Diligence',
    text: 'Supports investors and developers with technical due diligence and asset advice.',
  },
  {
    title: 'Investment Risk Monitoring',
    text: 'Tracks construction progress, cost and quality for capital providers.',
  },
  {
    title: 'Last Mile Audits',
    text: 'Checks that what was specified is what was delivered, before handover.',
  },
]

export const FIGURES = [
  { value: '450M+', label: 'Sq. Ft. Under Management' },
  { value: '650+', label: 'Cities' },
  { value: '9,217', label: 'Sites' },
]

export const DIVISIONS = [
  { kind: 'ifm', label: 'SILA FM' },
  { kind: 'adv', label: 'SILA Advisory' },
  { kind: 'mhe', label: 'SILA MHE' },
  { kind: 'ffs', label: 'FFS Food Services, a SILA company' },
] as const

export const MEDIA_CAPTIONS = {
  wide: 'Integrated Facility Management',
  portrait: 'Portrait to come',
}
