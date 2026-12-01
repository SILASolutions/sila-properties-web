import type { IconName } from '@/visual-editor/icon-names'
import type { Role } from '../access/roles'

/**
 * The admin explained in plain words (ADR-0023): what each role does, the things each does most,
 * and what every part of the admin is for. Admin text, not site copy.
 */

export const ROLE_LABEL: Record<Role, string> = {
  superAdmin: 'Super admin',
  publisher: 'Publisher',
  editor: 'Editor',
  hr: 'HR',
  sales: 'Sales',
}

/** What a role can do, as the dashboard's welcome says it. */
export const ROLE_DESCRIPTION: Record<Role, string> = {
  superAdmin:
    'You can do everything: change and publish the website, look after careers and enquiries, add colleagues and change the site’s settings.',
  publisher:
    'You can change the website and put changes live: publish, schedule for later, take a page down or bring back an older version.',
  editor:
    'You can change the website’s words and pictures. Your changes are saved as drafts; when you’re done, press “Submit for review” and a publisher puts them live.',
  hr: 'You look after careers: the open jobs on the careers page, and the applications and CVs that come in.',
  sales:
    'You look after enquiries from the website: the leads inbox, and which team each division’s enquiries go to.',
}

export type QuickAction = { title: string; description: string; href: string }

/**
 * The brand icon for each part of the admin that one fits, by its slug. The brand allows no
 * other icons, so the parts without one are named in words alone.
 */
export const ICONS: Partial<Record<string, IconName>> = {
  pages: 'signage',
  insights: 'highlights',
  projects: 'residences',
  downloads: 'specifications',
  divisions: 'commercial',
  stats: 'area-space',
  people: 'customer-profile',
  milestones: 'milestones',
  clients: 'business-centre',
  leads: 'enquire',
  media: 'project-film',
  'private-files': 'handover',
  'audit-logs': 'project-timeline',
}

/** The brand icon for a link in the admin, when one fits its part. */
export function iconOf(href: string): IconName | null {
  const slug = /\/admin\/(?:collections|globals)\/([^/?#]+)/.exec(href)?.[1]
  return (slug && ICONS[slug]) || null
}

const CONTENT: QuickAction[] = [
  {
    title: 'Change a page',
    description: 'Pick a page, then click its words and pictures to change them, as on the site.',
    href: '/admin/collections/pages',
  },
  {
    title: 'Start a new page',
    description: 'Name it, pick a starting layout, then change it on the page itself.',
    href: '/admin/visual/new',
  },
  {
    title: 'Write an insight',
    description: 'An article, case study, press note or report for the Insights page.',
    href: '/admin/collections/insights/create',
  },
  {
    title: 'Add a project',
    description: 'A site on the projects map and in the directory.',
    href: '/admin/collections/projects/create',
  },
  {
    title: 'Change a figure',
    description: 'Numbers like “450M+ sq. ft.”: change one here and every page shows it.',
    href: '/admin/collections/stats',
  },
  {
    title: 'Add pictures',
    description: 'Upload photos or PDFs to use on the site.',
    href: '/admin/collections/media/create',
  },
  {
    title: 'Change the menu',
    description: 'The links at the top of every page, and their dropdowns.',
    href: '/admin/globals/header',
  },
]

const PUBLISHING: QuickAction = {
  title: 'Review waiting changes',
  description: 'Changes editors have submitted, ready for you to publish or send back.',
  href: '#work-queue',
}

const HR: QuickAction[] = [
  {
    title: 'Post a job',
    description: 'A new opening on the careers page, with its city, type and closing date.',
    href: '/admin/collections/jobs/create',
  },
  {
    title: 'See applications',
    description: 'Everyone who applied, stage by stage, with their CVs.',
    href: '/admin/collections/applications',
  },
  {
    title: 'See open jobs',
    description: 'Change or close a job that’s on the site.',
    href: '/admin/collections/jobs',
  },
]

const SALES: QuickAction[] = [
  {
    title: 'See new enquiries',
    description: 'Enquiries from the website’s forms: assign them, add notes, set their status.',
    href: '/admin/collections/leads',
  },
  {
    title: 'Where enquiries go',
    description: 'Which team’s inbox each division’s enquiries are sent to.',
    href: '/admin/collections/forms',
  },
]

const ADMIN: QuickAction[] = [
  {
    title: 'Add a colleague',
    description: 'Give someone an account and a role, or remove someone who has left.',
    href: '/admin/collections/users',
  },
  {
    title: 'Site settings',
    description: 'The company’s details, the share image, analytics and animations.',
    href: '/admin/globals/site-settings',
  },
]

/** The quick actions for someone with these roles, the most used first, each once. */
export function quickActions(roles: readonly Role[]): QuickAction[] {
  const has = (role: Role) => roles.includes(role)
  const actions: QuickAction[] = []
  if (has('superAdmin') || has('publisher')) actions.push(PUBLISHING)
  if (has('superAdmin') || has('publisher') || has('editor')) actions.push(...CONTENT)
  if (has('superAdmin') || has('hr')) actions.push(...HR)
  if (has('superAdmin') || has('sales')) actions.push(...SALES)
  if (has('superAdmin')) actions.push(...ADMIN)
  return actions.filter((a, i) => actions.findIndex((b) => b.href === a.href) === i)
}

export type MapEntry = {
  slug: string
  kind: 'collection' | 'global'
  title: string
  description: string
}

/** Every part of the admin, grouped as the menu groups it, with what it's for. */
export const ADMIN_MAP: { group: string; entries: MapEntry[] }[] = [
  {
    group: 'The website’s content',
    entries: [
      {
        slug: 'pages',
        kind: 'collection',
        title: 'Pages',
        description: 'Every page of the website, built from sections of words and pictures.',
      },
      {
        slug: 'insights',
        kind: 'collection',
        title: 'Insights',
        description: 'Articles, case studies, press notes and reports.',
      },
      {
        slug: 'projects',
        kind: 'collection',
        title: 'Projects',
        description: 'The sites on the projects map and in the directory.',
      },
      {
        slug: 'downloads',
        kind: 'collection',
        title: 'Downloads',
        description:
          'Brochures and reports visitors can download, some after leaving their details.',
      },
    ],
  },
  {
    group: 'About the company',
    entries: [
      {
        slug: 'divisions',
        kind: 'collection',
        title: 'Divisions',
        description: 'The divisions: their names, photos and lines, and where their enquiries go.',
      },
      {
        slug: 'stats',
        kind: 'collection',
        title: 'Figures',
        description: 'Every number on the site. Change one here and every page shows the new one.',
      },
      {
        slug: 'people',
        kind: 'collection',
        title: 'People',
        description: 'The leadership team and authors, with their photos and roles.',
      },
      {
        slug: 'milestones',
        kind: 'collection',
        title: 'Milestones',
        description: 'The years on the About page’s timeline.',
      },
      {
        slug: 'sectors',
        kind: 'collection',
        title: 'Sectors',
        description: 'The sectors SILA works in, used by projects and the Clients page.',
      },
      {
        slug: 'clients',
        kind: 'collection',
        title: 'Clients',
        description: 'The clients in the portfolio on the Clients page.',
      },
    ],
  },
  {
    group: 'Careers',
    entries: [
      {
        slug: 'jobs',
        kind: 'collection',
        title: 'Jobs',
        description:
          'The open roles on the careers page. A job leaves the site on its closing date.',
      },
      {
        slug: 'applications',
        kind: 'collection',
        title: 'Applications',
        description: 'Everyone who applied, with their CVs and where they are in hiring.',
      },
    ],
  },
  {
    group: 'Enquiries',
    entries: [
      {
        slug: 'leads',
        kind: 'collection',
        title: 'Leads',
        description: 'Enquiries from the website’s forms, to assign, follow up and export.',
      },
      {
        slug: 'forms',
        kind: 'collection',
        title: 'Forms',
        description: 'The enquiry forms, and which team each division’s enquiries go to.',
      },
      {
        slug: 'form-submissions',
        kind: 'collection',
        title: 'Form submissions',
        description: 'Every form as it was sent, including download requests.',
      },
    ],
  },
  {
    group: 'Pictures and files',
    entries: [
      {
        slug: 'media',
        kind: 'collection',
        title: 'Media',
        description: 'Photos and PDFs used on the site, each with its description.',
      },
      {
        slug: 'download-files',
        kind: 'collection',
        title: 'Download files',
        description: 'The files behind downloads, kept private until a visitor is given one.',
      },
      {
        slug: 'private-files',
        kind: 'collection',
        title: 'Private files',
        description: 'CVs and other personal files: never on the site, open to HR only.',
      },
    ],
  },
  {
    group: 'Across the whole site',
    entries: [
      {
        slug: 'header',
        kind: 'global',
        title: 'Menu (header)',
        description: 'The links at the top of every page, and their dropdowns.',
      },
      {
        slug: 'footer',
        kind: 'global',
        title: 'Footer',
        description: 'The columns, social links and legal links at the bottom of every page.',
      },
      {
        slug: 'announcement-bar',
        kind: 'global',
        title: 'Announcement bar',
        description: 'An optional line of news above the menu.',
      },
      {
        slug: 'ui-strings',
        kind: 'global',
        title: 'UI Strings',
        description: 'Every small word the site uses: buttons, labels and messages.',
      },
      {
        slug: 'module-strings',
        kind: 'global',
        title: 'Module Strings',
        description: 'The words of the careers, insights and projects pages, and their emails.',
      },
      {
        slug: 'cookie-consent',
        kind: 'global',
        title: 'Cookie consent',
        description: 'The cookie banner’s words. Counsel should approve changes.',
      },
      {
        slug: 'site-settings',
        kind: 'global',
        title: 'Site settings',
        description: 'The company’s details, the share image, analytics and animations.',
      },
    ],
  },
  {
    group: 'Running the admin',
    entries: [
      {
        slug: 'users',
        kind: 'collection',
        title: 'Users',
        description: 'Everyone with an account, and their roles.',
      },
      {
        slug: 'redirects',
        kind: 'collection',
        title: 'Redirects',
        description: 'Send an old address, such as the old site’s, to its new page.',
      },
      {
        slug: 'audit-logs',
        kind: 'collection',
        title: 'Audit log',
        description: 'Who changed what, and when.',
      },
      {
        slug: 'search',
        kind: 'collection',
        title: 'Search results',
        description: 'What the site’s search finds. Kept up to date by itself.',
      },
      {
        slug: 'webhooks',
        kind: 'collection',
        title: 'Webhooks',
        description: 'For developers: other systems told when content changes.',
      },
    ],
  },
]

/** An entry's address in the admin. */
export const hrefOf = (entry: Pick<MapEntry, 'slug' | 'kind'>) =>
  `/admin/${entry.kind === 'global' ? 'globals' : 'collections'}/${entry.slug}`
