import type { Role } from '../../access/roles'

/**
 * The guided tours (ADR-0023): a short walk round a screen the first time someone opens it,
 * fitted to their role, each shown once and taken again from the Help panel. A step points at
 * part of the screen (a CSS selector) or, without one, sits in the middle. A step whose part
 * isn't on the screen is left out. Admin text, not site copy.
 */

export type TourStep = { target?: string; title: string; text: string }
export type TourId = 'dashboard' | 'editing' | 'visual' | 'leads' | 'applications'
export type Tour = { id: TourId; steps: TourStep[] }

const has = (roles: readonly Role[], ...wanted: Role[]) => wanted.some((r) => roles.includes(r))

const CONTENT: Role[] = ['editor', 'publisher', 'superAdmin']

/** The dashboard tour, the first time someone signs in. */
function dashboardTour(roles: readonly Role[]): Tour {
  const content = has(roles, ...CONTENT)
  const steps: TourStep[] = [
    {
      title: 'Welcome to the SILA admin',
      text: 'This is where the website is changed. This short tour shows you round: about a minute. Leave it any time, and take it again from Help.',
    },
    {
      target: '.sila-welcome__roles',
      title: 'Your role',
      text: 'What your role lets you do. You only see the parts of the admin you can use.',
    },
    {
      target: '[data-tour="quick-actions"]',
      title: 'Start here',
      text: content
        ? 'The things you’ll do most: change a page, add a project, change a figure. Click one to go straight there.'
        : has(roles, 'hr')
          ? 'Post a job or see the applications that came in, straight from here.'
          : 'See new enquiries, or change which sales inbox each project’s enquiries go to.',
    },
  ]
  if (has(roles, 'publisher', 'superAdmin')) {
    steps.push({
      target: '[data-tour="work-queue"]',
      title: 'Your to-do list',
      text: 'Changes editors send you, and what’s scheduled to go live, wait here.',
    })
  } else if (has(roles, 'editor')) {
    steps.push({
      target: '[data-tour="work-queue"]',
      title: 'Your to-do list',
      text: 'Changes waiting for a publisher show here, yours included.',
    })
  } else if (has(roles, 'sales')) {
    steps.push({
      target: '[data-tour="work-queue"]',
      title: 'Your enquiries',
      text: 'The latest enquiries, and how many came for each project and from each source.',
    })
  }
  steps.push(
    {
      target: '[data-tour="admin-map"]',
      title: 'Everything in one place',
      text: 'Every part of the admin you can open, each with a line saying what it’s for. The menu, at the top left, has the same parts.',
    },
    {
      target: '[data-tour="help-button"]',
      title: 'Help, whenever you need it',
      text: 'Opens a step-by-step guide to the screen you’re on, beside it, with pictures. This tour is there too.',
    },
    {
      target: '.app-header__account',
      title: 'Your account',
      text: 'Change your name or password, or sign out.',
    },
    {
      title: 'You’re ready',
      text: content
        ? 'Try it: open a page and change a word. Nothing goes live until it’s published, so you can’t break the site.'
        : has(roles, 'hr')
          ? 'Try it: open Jobs and look at an opening. Help has a guide for every step.'
          : 'Try it: open Leads and look at an enquiry. Help has a guide for every step.',
    },
  )
  return { id: 'dashboard', steps }
}

/** The editing tour, the first time someone opens a page or a project (or an insight, if on). */
function editingTour(roles: readonly Role[]): Tour {
  const publisher = has(roles, 'publisher', 'superAdmin')
  return {
    id: 'editing',
    steps: [
      {
        title: 'Editing',
        text: 'A quick look at how this screen works: half a minute.',
      },
      {
        target: '.blocks-field__rows',
        title: 'Sections',
        text: 'The page’s sections, top to bottom, each named by what it says. Click one to open it and change its words and pictures.',
      },
      {
        target: '.blocks-field__drawer-toggler',
        title: 'Add a section',
        text: 'Adds a section from a picker that shows every kind. Drag a section by its dots to move it.',
      },
      {
        target: '.live-preview-toggler',
        title: 'See it before anyone else',
        text: 'Shows the page beside the form as visitors will see it, updating as you type.',
      },
      publisher
        ? {
            target: '#action-save',
            title: 'Publish',
            text: 'Puts your changes live at once. The menu beside it schedules them for later.',
          }
        : {
            target: '#action-submit-for-review',
            title: 'Submit for review',
            text: 'Your changes save as a draft by themselves. When you’re done, press this: a publisher checks them and puts them live.',
          },
      {
        target: '.doc-tab[href$="/versions"]',
        title: 'Every version is kept',
        text: 'Made a mistake? Open Versions and bring back the one from before.',
      },
      {
        target: '[data-tour="help-button"]',
        title: 'Help is beside you',
        text: 'The guide to this screen, step by step, while you work.',
      },
    ],
  }
}

/** The visual editor's tour (ADR-0024), the first time someone opens a page in it. */
function visualTour(roles: readonly Role[]): Tour {
  const publisher = has(roles, 'publisher', 'superAdmin')
  return {
    id: 'visual',
    steps: [
      {
        title: 'Change the page right here',
        text: 'This is the page as visitors see it, and you can change it as it is. Half a minute to show you how.',
      },
      {
        target: '.sila-ve-screen',
        title: 'Click and type',
        text: 'Point at the page: words you can change get a dotted outline. Click them and type; press Enter when you’re done. Click a photo to choose another.',
      },
      {
        target: '.sila-ve-screen',
        title: 'Sections',
        text: 'Point at a section for its buttons: move, duplicate, delete. “Add a section here”, under it, adds a new one from pictures of every kind.',
      },
      {
        target: '.sila-ve-side',
        title: 'The section you clicked',
        text: 'Its background, the space around it, every word it holds and its photos, here on the right.',
      },
      {
        target: '.sila-ve-top [aria-label="Undo"]',
        title: 'Undo',
        text: 'Steps back one change at a time (Ctrl+Z).',
      },
      {
        target: '.sila-ve-top [aria-label="Screen size"]',
        title: 'Laptop, tablet, phone',
        text: 'Most visitors are on phones: look there before you finish.',
      },
      {
        target: '.sila-ve-top__title',
        title: 'It saves by itself',
        text: 'Every change is kept as a draft. Nothing changes on the live site until it’s published.',
      },
      publisher
        ? {
            target: '.sila-ve-top .sila-ve-btn--primary',
            title: 'Publish',
            text: 'Puts your changes on the live site.',
          }
        : {
            target: '.sila-ve-top .sila-ve-btn--primary',
            title: 'Submit for review',
            text: 'When you’re done, press this: a publisher checks your changes and puts them live.',
          },
      {
        target: '[data-tour="ve-help"]',
        title: 'Help is beside you',
        text: 'The guide to this screen, step by step, with pictures.',
      },
    ],
  }
}

const LEADS: Tour = {
  id: 'leads',
  steps: [
    {
      target: '[data-tour="leads-toolbar"]',
      title: 'Your enquiries',
      text: 'Show only new or unassigned enquiries, or the last 30 days. Search finds a name, email or company.',
    },
    {
      target: '#leads-export',
      title: 'Export',
      text: 'Downloads what the list shows, filters included, as a spreadsheet.',
    },
    {
      target: '.table',
      title: 'Open one',
      text: 'Click an enquiry to set its status, assign it and add notes.',
    },
  ],
}

const APPLICATIONS: Tour = {
  id: 'applications',
  steps: [
    {
      target: '[data-tour="hiring-pipeline"]',
      title: 'The hiring pipeline',
      text: 'A column for each stage. Click one to see only the applications at that stage.',
    },
    {
      target: '.table',
      title: 'Open one',
      text: 'Click an application to move it on, assign it, add notes and open the CV.',
    },
  ],
}

const EDIT_SCREEN = /^\/admin\/collections\/(pages|insights|projects)\/(?!create$)[^/]+$/

/** The tour for this screen and these roles, if there is one. */
export function tourFor(pathname: string, roles: readonly Role[]): Tour | null {
  const path = pathname.replace(/\/$/, '')
  if (path === '/admin') return dashboardTour(roles)
  if (EDIT_SCREEN.test(path) && has(roles, ...CONTENT)) return editingTour(roles)
  if (/^\/admin\/visual\/[^/]+$/.test(path) && has(roles, ...CONTENT)) return visualTour(roles)
  if (path === '/admin/collections/leads' && has(roles, 'sales', 'superAdmin')) return LEADS
  if (path === '/admin/collections/applications' && has(roles, 'hr', 'superAdmin'))
    return APPLICATIONS
  return null
}
