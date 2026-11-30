import { aboutPage } from './about'
import { careersPage } from './careers'
import { approachPage } from './approach'
import { clientsPage } from './clients'
import { contactPage } from './contact'
import { homePage } from './home'
import { insightsPage } from './insights'
import { projectsPage } from './projects'
import { privacyPage, termsPage } from './legal'
import type { PageSeed } from './parts'
import { peoplePage } from './people'
import { advisoryPage, equipmentPage, facilitiesPage, foodPage, servicesPage } from './services'

export type { PageSeed } from './parts'

/** The reference site's pages, parents before their children (M6). */
export const PAGES: PageSeed[] = [
  homePage,
  aboutPage,
  servicesPage,
  facilitiesPage,
  advisoryPage,
  equipmentPage,
  foodPage,
  approachPage,
  peoplePage,
  clientsPage,
  careersPage,
  insightsPage,
  projectsPage,
  contactPage,
  privacyPage,
  termsPage,
]

/** A seeded page's path ("/" for home, "/services/food" for a child). */
export function seedPath(page: PageSeed): string {
  if (page.slug === 'home') return '/'
  return page.parent ? `/${page.parent}/${page.slug}` : `/${page.slug}`
}
