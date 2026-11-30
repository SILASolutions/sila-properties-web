import type {
  ConsentContent,
  DropdownItem,
  FooterContent,
  LinkItem,
  MobileMenuItem,
  NavContent,
  NavItem,
} from '@/design/chrome/types'
import type { Locale } from '@/i18n/config'
import type { CookieConsent, Footer, Header, SiteSetting, UiString } from '@/payload-types'

import { fill, hrefFor, localizePath } from './links'

/**
 * Turns the Header, Footer, UI Strings and Site Settings globals into the props the Nav and
 * Footer take (src/design/chrome/types.ts). Links that point nowhere yet are left out.
 */
type Strings = UiString
type Settings = Pick<SiteSetting, 'siteName' | 'disclaimer'>

const link = (label: string | null | undefined, href: string | null): LinkItem | null =>
  label && href ? { label, href } : null

export function navContent(
  header: Header,
  strings: Strings,
  settings: Settings,
  locale: Locale,
): NavContent {
  const home = {
    label: fill(strings.nav.homeLink, { site: settings.siteName }),
    href: localizePath('/', locale),
  }

  const items: NavItem[] = (header.items ?? []).flatMap((item): NavItem[] => {
    if (item.kind === 'dropdown') {
      const children = (item.children ?? []).flatMap((child): DropdownItem[] => {
        const href = hrefFor(child.link, locale)
        return href ? [{ label: child.label, href, sub: child.sub ?? false }] : []
      })
      return [{ type: 'dropdown', label: item.label, caption: item.caption ?? '', items: children }]
    }
    const href = hrefFor(item.link, locale)
    return href ? [{ type: 'link', label: item.label, href }] : []
  })

  const mobileItems: MobileMenuItem[] = [home && { label: strings.nav.home, href: home.href }]
  for (const item of header.items ?? []) {
    const href = hrefFor(item.link, locale)
    if (!href) continue
    const children =
      item.kind === 'dropdown'
        ? (item.children ?? []).flatMap((child) => {
            const childHref = hrefFor(child.link, locale)
            // The mobile menu lists the divisions by their short names, without sub-links.
            if (!childHref || child.sub || !child.mobileLabel) return []
            return [{ label: child.mobileLabel, href: childHref }]
          })
        : undefined
    mobileItems.push({ label: item.label, href, children })
  }

  const cta = link(header.cta?.label, hrefFor(header.cta, locale)) ?? { label: '', href: home.href }

  return {
    home,
    items,
    cta,
    menuLabel: strings.nav.menu,
    siteLabel: strings.nav.site,
    primaryLabel: strings.nav.primary,
    mobileMenu: {
      items: mobileItems,
      cta,
      address: header.mobileAddress ?? '',
      closeLabel: strings.nav.close,
      dialogLabel: strings.nav.menu,
      navLabel: strings.nav.mobile,
    },
  }
}

export function footerContent(
  footer: Footer,
  strings: Strings,
  settings: Settings,
  locale: Locale,
  consent?: CookieConsent | null,
): FooterContent {
  const values = { site: settings.siteName, year: new Date().getFullYear() }
  return {
    tagline: footer.tagline,
    cta: link(footer.cta?.label, hrefFor(footer.cta, locale)),
    columns: (footer.columns ?? []).map((column) => ({
      label: column.label ?? '',
      links: (column.links ?? []).flatMap(({ link: l }) => {
        const item = link(l?.label, hrefFor(l, locale))
        return item ? [item] : []
      }),
    })),
    office: { label: footer.office?.label ?? '', address: footer.office?.address ?? '' },
    social: {
      label: footer.social?.label ?? '',
      links: (footer.social?.links ?? []).map((s) => ({ label: s.label, href: s.url })),
    },
    legalLabel: footer.legalLabel ?? '',
    legal: (footer.legal ?? []).flatMap(({ link: l }) => {
      const item = link(l?.label, hrefFor(l, locale))
      return item ? [item] : []
    }),
    copyright: fill(footer.copyright, values),
    signature: fill(footer.signature, values),
    disclaimer: settings.disclaimer ?? '',
    backToTop: strings.footer.backToTop,
    showWordmark: footer.showWordmark ?? true,
    linksLabel: strings.footer.links,
    socialLabel: strings.footer.social,
    consent: consent?.enabled ? consent.manage : null,
  }
}

/** The cookie banner's content, or null when Site Settings switch the banner off. */
export function consentContent(consent: CookieConsent, locale: Locale): ConsentContent | null {
  if (!consent.enabled) return null
  return {
    title: consent.title,
    body: consent.body ?? '',
    categories: (consent.categories ?? []).map((category) => ({
      key: category.key,
      label: category.label,
      description: category.description,
      required: category.required,
    })),
    acceptAll: consent.acceptAll,
    rejectAll: consent.rejectAll,
    save: consent.save,
    manage: consent.manage,
    policy: link(consent.policy?.label, hrefFor(consent.policy, locale)),
  }
}
