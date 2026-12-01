/**
 * Content for the site chrome. Every string arrives through these props; in M4 they're filled
 * from the Header, Footer and UI Strings globals.
 */

export type LinkItem = {
  label: string
  href: string
}

export type DropdownItem = LinkItem & {
  /** Indented sub-link under the item above it. */
  sub?: boolean
}

export type NavItem =
  | ({ type: 'link' } & LinkItem)
  | {
      type: 'dropdown'
      label: string
      /** The small caps heading inside the dropdown ("Our services"). */
      caption: string
      items: DropdownItem[]
    }

export type MobileMenuItem = LinkItem & {
  /** Shown indented under the item (the services, with their short names). */
  children?: LinkItem[]
}

export type MobileMenuContent = {
  items: MobileMenuItem[]
  cta: LinkItem
  address: string
  closeLabel: string
  /** Accessible names for the dialog and its link list. */
  dialogLabel: string
  navLabel: string
}

export type NavContent = {
  /** The logo link; `label` is its accessible name. */
  home: LinkItem
  items: NavItem[]
  cta: LinkItem
  menuLabel: string
  /** Accessible names for the header and the primary link list. */
  siteLabel: string
  primaryLabel: string
  mobileMenu: MobileMenuContent
}

export type FooterContent = {
  tagline: string
  /** The button beside the tagline (Register your interest); none when unset. */
  cta: LinkItem | null
  /** Link columns, left to right, each under its label. */
  columns: { label: string; links: LinkItem[] }[]
  office: { label: string; address: string }
  social: { label: string; links: LinkItem[] }
  legalLabel: string
  legal: LinkItem[]
  /** The disclaimer line (Site Settings). */
  disclaimer: string
  backToTop: string
  copyright: string
  /** The small line at the right end of the bottom bar. */
  signature: string
  showWordmark: boolean
  /** Accessible names for the footer's link lists. */
  linksLabel: string
  socialLabel: string
  /** "Cookie settings", which opens the cookie banner again; none when the banner is off. */
  consent: string | null
}

/** The cookie banner's words and categories, from the Cookie consent global (M12). */
export type ConsentContent = {
  title: string
  body: string
  categories: {
    key: 'necessary' | 'analytics' | 'marketing'
    label: string
    description?: string | null
    required?: boolean | null
  }[]
  acceptAll: string
  rejectAll: string
  save: string
  manage: string
  policy: LinkItem | null
}
