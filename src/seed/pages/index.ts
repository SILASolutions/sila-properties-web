import { aboutPage } from './about'
import { careersPage, sendCvPage } from './careers'
import { contactPage } from './contact'
import { homePage } from './home'
import { disclaimerPage, privacyPage, termsPage } from './legal'
import type { PageSeed } from './parts'
import { peoplePage } from './people'
import { portfolioPage } from './portfolio'
import { thankYouPage } from './thank-you'

export type { PageSeed } from './parts'

/** The SILA Properties pages, parents before their children. */
export const PAGES: PageSeed[] = [
  homePage,
  aboutPage,
  portfolioPage,
  peoplePage,
  careersPage,
  sendCvPage,
  contactPage,
  thankYouPage,
  privacyPage,
  termsPage,
  disclaimerPage,
]

/** A seeded page's path ("/" for home, "/about/our-story" for a child). */
export function seedPath(page: PageSeed): string {
  if (page.slug === 'home') return '/'
  return page.parent ? `/${page.parent}/${page.slug}` : `/${page.slug}`
}
