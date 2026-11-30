import type { Role } from '../../access/roles'

/**
 * The admin's tutorial (ADR-0023): step-by-step guides in plain words, shown in the Help panel
 * beside the screen they're about and in the help centre (/admin/help). Each picture is taken
 * from the real admin by `pnpm help:screenshots`, which reads the `shot` of every step, so the
 * guides and their pictures stay one source. Admin text, not site copy.
 */

/**
 * Something to do before a picture is taken. Selectors are Playwright's. `open` opens a section
 * (a collapsible row) unless it's open already: the admin remembers what each person had open.
 */
export type ShotAction =
  { click: string } | { open: string } | { scroll: string } | { hover: string }

export type Shot = {
  /** The picture's file in public/admin-help, without ".png". */
  name: string
  /** Whose admin it shows. */
  as: Role
  /**
   * The admin address. Placeholders name a document the seed made: `{page:about}`, or the
   * first of a collection: `{insights}`, `{jobs}`, `{leads}`, `{media}`, `{stats}`.
   */
  path: string
  /** What to outline in orange. */
  highlight?: string
  /** Steps to take first, in order. */
  before?: ShotAction[]
  /** Frame the picture around this, rather than the whole screen. */
  crop?: string
}

export type Step = { text: string; tip?: string; shot?: Shot }

export type Guide = {
  slug: string
  title: string
  summary: string
  /** Who it's for; everyone when empty. */
  roles: Role[]
  /** The admin screens it's about: shown first in the Help panel there. A trailing * matches below. */
  paths: string[]
  sections: { heading: string; steps: Step[] }[]
}

const CONTENT: Role[] = ['editor', 'publisher', 'superAdmin']
const PUBLISHERS: Role[] = ['publisher', 'superAdmin']

/** Inside the visual editor's page (ADR-0024), for a picture's selectors. */
const IN_PAGE = '.sila-ve-screen iframe[data-shown] >> internal:control=enter-frame >> '
const EDITOR = '/admin/visual/{page:about}'

export const GUIDES: Guide[] = [
  {
    slug: 'getting-started',
    title: 'Finding your way around',
    summary: 'The dashboard, the menu, Help and your account: everything you need on day one.',
    roles: [],
    paths: ['/admin'],
    sections: [
      {
        heading: 'The dashboard',
        steps: [
          {
            text: 'After signing in you land on the dashboard. At the top it says what your role lets you do.',
            shot: {
              name: 'start-welcome',
              as: 'editor',
              path: '/admin',
              highlight: '.sila-welcome__roles',
            },
          },
          {
            text: '“What would you like to do?” holds the things you’ll do most. Click one to go straight there.',
            shot: {
              name: 'start-actions',
              as: 'editor',
              path: '/admin',
              highlight: '[data-tour="quick-actions"]',
            },
          },
          {
            text: '“Your to-do list” shows what needs you: changes waiting for review, what’s scheduled to go live, and for sales, the latest enquiries.',
            shot: {
              name: 'start-todo',
              as: 'publisher',
              path: '/admin',
              highlight: '[data-tour="work-queue"]',
              before: [{ scroll: '[data-tour="work-queue"]' }],
            },
          },
          {
            text: '“Everything you can work on” lists every part of the admin you can open, each with a line saying what it’s for.',
            shot: {
              name: 'start-map',
              as: 'editor',
              path: '/admin',
              highlight: '[data-tour="admin-map"]',
              before: [{ scroll: '[data-tour="admin-map"]' }],
            },
          },
        ],
      },
      {
        heading: 'The menu',
        steps: [
          {
            text: 'The button at the top left opens the menu: the same parts, grouped. It only shows what your role can use.',
            shot: {
              name: 'start-menu',
              as: 'editor',
              path: '/admin',
              highlight: '.nav',
              before: [
                { click: '.template-default__nav-toggler button, .nav-toggler >> visible=true' },
              ],
            },
          },
          {
            text: '“View the site”, at the bottom of the menu, opens the live website in a new tab.',
          },
        ],
      },
      {
        heading: 'Help, the tour and your account',
        steps: [
          {
            text: 'Help, at the top right of every screen, opens a guide to the screen you’re on, beside it, so you can follow the steps as you go. “All guides” opens the help centre.',
            shot: {
              name: 'start-help',
              as: 'editor',
              path: '/admin',
              highlight: '[data-tour="help-button"]',
            },
          },
          {
            text: 'Take the tour again any time from the Help panel.',
          },
          {
            text: 'The round picture at the top right is your account: change your name or password, or sign out.',
            tip: 'After 5 wrong passwords an account locks for 15 minutes. Ask your super admin if you’re stuck.',
          },
        ],
      },
    ],
  },
  {
    slug: 'visual-editor',
    title: 'Change a page on the page itself',
    summary:
      'Click words to type, click a photo to change it, add and move sections, then publish.',
    roles: CONTENT,
    paths: ['/admin/visual/*', '/admin/collections/pages'],
    sections: [
      {
        heading: 'Open the page',
        steps: [
          {
            text: 'Open Pages: each page shows as a picture, with what’s going on with it (changes not live yet, waiting for review, notes). Click one, and it opens as visitors see it, with your tools around it.',
            tip: '“List”, at the top, shows the table instead, with its filters.',
            shot: {
              name: 've-open',
              as: 'editor',
              path: '/admin/collections/pages',
              highlight: '.sila-pages-card >> nth=0',
            },
          },
          {
            text: 'Your changes save by themselves as a draft: the top bar says “All changes saved”, and how many changes aren’t live yet. Nothing changes on the live site until the page is published.',
            shot: {
              name: 've-top',
              as: 'editor',
              path: EDITOR,
              highlight: '.sila-ve-top__title',
              crop: '.sila-ve-top',
            },
          },
        ],
      },
      {
        heading: 'Change the words',
        steps: [
          {
            text: 'Point at the page: everything you can type over gets a dotted outline. Click it and type. Press Enter, or click somewhere else, when you’re done.',
            shot: {
              name: 've-text',
              as: 'editor',
              path: EDITOR,
              before: [
                { click: `${IN_PAGE}[data-sila-section] >> nth=1 >> [data-sila-edit] >> nth=1` },
              ],
              highlight: `${IN_PAGE}[data-sila-section] >> nth=1 >> [data-sila-edit] >> nth=1`,
            },
          },
          {
            text: 'Type headlines normally: the site sets them in capitals and colours their full stops.',
            tip: 'Paste text as plain text (Ctrl+Shift+V), so formatting from Word or email doesn’t come with it.',
          },
          {
            text: 'Some words are typed in the panel on the right instead: words with a figure in them, such as “over {{stat:sqft}}”, and words the page doesn’t show yet. Figures such as “450M+” come from Figures, so they change everywhere at once.',
          },
        ],
      },
      {
        heading: 'Change a photo',
        steps: [
          {
            text: 'Click a photo. The media library opens: click another photo to use it, or upload a new one. A new photo needs a short description of what it shows, for people who can’t see it.',
            shot: {
              name: 've-photo',
              as: 'editor',
              path: EDITOR,
              before: [{ click: `${IN_PAGE}[data-sila-image]` }],
              highlight: '.sila-ve-modal__box',
            },
          },
        ],
      },
      {
        heading: 'Sections: add, move, copy or remove',
        steps: [
          {
            text: 'A page is a stack of sections. Point at one: its name and buttons appear at its top right. Move it up or down, duplicate it, delete it, or open its settings.',
            shot: {
              name: 've-section',
              as: 'editor',
              path: EDITOR,
              before: [{ hover: `${IN_PAGE}[data-sila-section] >> nth=1` }],
              highlight: `${IN_PAGE}.sila-ve-bar`,
            },
          },
          {
            text: '“Add a section here”, at the bottom of the section you point at, shows every kind of section with a picture. Pick one: it appears with sample words, ready for you to type over.',
            shot: {
              name: 've-add',
              as: 'editor',
              path: EDITOR,
              before: [
                { hover: `${IN_PAGE}[data-sila-section] >> nth=0` },
                { click: `${IN_PAGE}.sila-ve-add` },
              ],
              highlight: '.sila-ve-modal__box',
            },
          },
          {
            text: 'With no section chosen, the panel on the right lists the page’s sections. Click one to go to it; drag one, or press Alt and an arrow key, to move it.',
            shot: {
              name: 've-list',
              as: 'editor',
              path: EDITOR,
              highlight: '.sila-ve-sections',
            },
          },
          {
            text: 'Deleted something by mistake? Undo, at the top (or Ctrl+Z), steps back one change at a time; Redo (Ctrl+Y) steps forward again.',
          },
        ],
      },
      {
        heading: 'The panel on the right',
        steps: [
          {
            text: 'Click a section and the panel on the right shows it: its background (Limestone; Ivory Stone with the maze; or Deep Burgundy with the checker), the space above and below it, whether it shows on phones, every word it holds and its photos.',
            shot: {
              name: 've-side',
              as: 'editor',
              path: EDITOR,
              before: [{ click: `${IN_PAGE}[data-sila-section] >> nth=1` }],
              highlight: '.sila-ve-side',
            },
          },
          {
            text: 'To add or remove items in a list (such as a row of figures), and for settings the panel doesn’t show, “Every setting, in the form” opens the full form. See “Change a page in the form”.',
          },
        ],
      },
      {
        heading: 'Changed your mind',
        steps: [
          {
            text: '“History”, at the top, lists the page’s earlier versions and what’s changed since each. “Use this version” makes one the draft; Undo takes it back.',
            shot: {
              name: 've-history',
              as: 'editor',
              path: EDITOR,
              before: [{ click: '.sila-ve-top button:has-text("History")' }],
              highlight: '.sila-ve-modal__box',
            },
          },
          {
            text: '“Discard changes” puts the draft back to what the site shows now. Undo brings your changes back.',
          },
        ],
      },
      {
        heading: 'Search and sharing',
        steps: [
          {
            text: 'With no section chosen, the panel shows the page as a Google result and as a shared link. Change its search title, description and share image there.',
            shot: {
              name: 've-seo',
              as: 'editor',
              path: EDITOR,
              before: [{ scroll: '.sila-ve-seo' }],
              highlight: '.sila-ve-seo',
            },
          },
        ],
      },
      {
        heading: 'When someone else has it open',
        steps: [
          {
            text: 'If a colleague has the page open, here or in the form, you’re told who. “Just look” lets you see it without changing it; “Take over” lets you change it, and their changes stop saving.',
          },
          {
            text: 'A headline typed much longer than the design’s lines gets a gentle note beside it. It never stops you; a shorter headline usually reads better.',
          },
        ],
      },
      {
        heading: 'Review notes',
        steps: [
          {
            text: 'A publisher can pin a note to a section, and send the page back with “Ask for changes”. You’ll see what to change at the top, and a marker on each section with a note. Open the section, make the change, and press “Done” on the note.',
          },
        ],
      },
      {
        heading: 'Start a new page',
        steps: [
          {
            text: '“+ New page from a layout”, above the Pages list, makes a page from a starting layout or a copy of another page. Name it, choose where it sits, and it opens here as a draft.',
            shot: {
              name: 've-new',
              as: 'editor',
              path: '/admin/visual/new',
              highlight: '.sila-ve-newpage__starts',
            },
          },
        ],
      },
      {
        heading: 'Check it on a phone',
        steps: [
          {
            text: 'The three screens at the top show the page as on a laptop, a tablet and a phone. Most visitors are on phones: look there before you finish.',
            shot: {
              name: 've-screens',
              as: 'editor',
              path: EDITOR,
              before: [{ click: '.sila-ve-top button[title="Phone"]' }],
              highlight: '.sila-ve-top [aria-label="Screen size"]',
            },
          },
        ],
      },
      {
        heading: 'Publish, or send it for review',
        steps: [
          {
            text: 'Editors press “Submit for review” when they’re done: a list of what changes comes first. Publishers are told and publish it, or ask for changes, which you’ll see on the page and your dashboard.',
            shot: {
              name: 've-submit',
              as: 'editor',
              path: EDITOR,
              highlight: '.sila-ve-top .sila-ve-btn--primary',
              crop: '.sila-ve-top',
            },
          },
          {
            text: 'Publishers press “Publish” and the page changes on the live site within a few seconds. “View live” opens it in a new tab.',
          },
        ],
      },
    ],
  },
  {
    slug: 'edit-page',
    title: 'Change a page in the form',
    summary:
      'Every setting of every section in one form: for lists, and what the page itself doesn’t show.',
    roles: CONTENT,
    paths: ['/admin/collections/pages*'],
    sections: [
      {
        heading: 'Find the page',
        steps: [
          {
            text: 'Open Pages, from the dashboard or the menu, and choose “List”: every page of the site in a table. Its title opens it on the page itself (see “Change a page on the page itself”); the small “form” link beside the title opens this form. Search, at the top, finds a page by its title.',
            shot: {
              name: 'page-list',
              as: 'editor',
              path: '/admin/collections/pages',
              before: [{ click: '.sila-pages-grid__controls button:has-text("List")' }],
              highlight: 'tbody tr:has(.sila-title-cell:not(:has(em))) >> nth=0',
            },
          },
        ],
      },
      {
        heading: 'Change a section',
        steps: [
          {
            text: 'A page is made of sections, listed top to bottom under “Sections”. Each row says what kind of section it is and what it says, such as “Split · Who we are”.',
            shot: {
              name: 'page-sections',
              as: 'editor',
              path: '/admin/collections/pages/{page:about}',
              highlight: '.blocks-field__rows',
            },
          },
          {
            text: 'Click a row to open it. Its words are in boxes you can type in; a short line under each box says what it’s for.',
            shot: {
              name: 'page-section-open',
              as: 'editor',
              path: '/admin/collections/pages/{page:about}',
              before: [{ open: '#layout-row-1' }],
              highlight: '#layout-row-1 .collapsible__toggle-wrap >> nth=0',
            },
          },
          {
            text: 'Type headlines normally: the site sets them in capitals. A line break in a headline starts a new line on the site.',
            tip: 'Paste text as plain text (Ctrl+Shift+V), so formatting from Word or email doesn’t come with it.',
          },
          {
            text: 'To change a picture, click the pencil beside it to pick another from Media, or the cross to remove it and choose a new one. Every picture needs a description; see “Add and look after pictures”.',
          },
          {
            text: 'Figures such as “450M+” aren’t typed into pages: they come from Figures, so they change everywhere at once. In running text, write {{stat:key}}, for example {{stat:sqft}}.',
          },
        ],
      },
      {
        heading: 'Look before anyone else does',
        steps: [
          {
            text: 'The eye button shows the page beside the form as visitors will see it, and updates as you type. Switch between phone, tablet and desktop sizes at its top.',
            shot: {
              name: 'page-preview',
              as: 'editor',
              path: '/admin/collections/pages/{page:about}',
              highlight: '.live-preview-toggler',
              crop: '.doc-controls',
            },
          },
          {
            text: 'Your changes save by themselves as a draft. Nothing changes on the live site until a publisher publishes them.',
          },
        ],
      },
      {
        heading: 'Send it for review',
        steps: [
          {
            text: 'When you’re done, press “Submit for review”. Publishers are told by email and see it on their dashboard; they publish it or ask for changes, which you’ll see under “Review” on the right.',
            shot: {
              name: 'page-submit',
              as: 'editor',
              path: '/admin/collections/pages/{page:about}',
              highlight: '#action-submit-for-review',
              crop: '.doc-controls',
            },
          },
          {
            text: 'Publishers publish straight away instead; see “Publish, schedule or take a page down”.',
          },
        ],
      },
    ],
  },
  {
    slug: 'sections',
    title: 'Add, move or remove a section',
    summary: 'Build a page from sections: pick one, fill it in, put it in its place.',
    roles: CONTENT,
    paths: ['/admin/collections/pages/*'],
    sections: [
      {
        heading: 'Add a section',
        steps: [
          {
            text: 'Under the last section, press “Add Section”.',
            shot: {
              name: 'sections-add',
              as: 'editor',
              path: '/admin/collections/pages/{page:about}',
              highlight: '.blocks-field__drawer-toggler',
              before: [{ scroll: '.blocks-field__drawer-toggler' }],
            },
          },
          {
            text: 'The picker shows every kind of section with a picture of it, grouped: heroes, content, numbers, lists, diagrams, collections and enquiry bands. Search by name, then click one to add it.',
            shot: {
              name: 'sections-picker',
              as: 'editor',
              path: '/admin/collections/pages/{page:about}',
              before: [
                { scroll: '.blocks-field__drawer-toggler' },
                { click: '.blocks-field__drawer-toggler' },
              ],
            },
          },
          {
            text: 'The new section opens at the end of the list. Fill in its words and pictures; the line at its top says what it’s for.',
          },
        ],
      },
      {
        heading: 'Move or remove one',
        steps: [
          {
            text: 'Drag a section by the dots at the left of its row to move it up or down the page.',
            shot: {
              name: 'sections-drag',
              as: 'editor',
              path: '/admin/collections/pages/{page:about}',
              highlight: '#layout-row-2 .collapsible__drag >> nth=0',
              crop: '.blocks-field__rows',
            },
          },
          {
            text: 'The three dots at the right of a row move it up or down, duplicate it, copy it or remove it.',
            shot: {
              name: 'sections-menu',
              as: 'editor',
              path: '/admin/collections/pages/{page:about}',
              before: [{ click: '#layout-row-2 .array-actions__button >> nth=0' }],
              crop: '.blocks-field__rows',
            },
          },
          {
            text: 'Removed something by mistake? Don’t save over it: open Versions at the top and bring back the version from before.',
          },
        ],
      },
      {
        heading: 'Design settings',
        steps: [
          {
            text: 'At the bottom of every section, “Advanced: design settings” holds its background colour, the space above and below it, and its animation. Most sections never need these changed.',
            shot: {
              name: 'sections-advanced',
              as: 'editor',
              path: '/admin/collections/pages/{page:about}',
              before: [
                { open: '#layout-row-1' },
                { scroll: '#layout-row-1 .row-label:text-is("Advanced: design settings")' },
              ],
              highlight:
                '#layout-row-1 .row-label:text-is("Advanced: design settings") >> xpath=ancestor::div[contains(concat(" ", normalize-space(@class), " "), " collapsible ")][1]',
            },
          },
          {
            text: '“Show on” hides a section on phones or on desktop; “Show from” and “Show until” put a section up or take it down on a date by itself.',
          },
        ],
      },
    ],
  },
  {
    slug: 'new-page',
    title: 'Make a new page',
    summary: 'Create a page, give it its address and place, and put it in the menu.',
    roles: CONTENT,
    paths: ['/admin/collections/pages', '/admin/collections/pages/create'],
    sections: [
      {
        heading: 'Create it',
        steps: [
          {
            text: 'In Pages, press “Create New”.',
            shot: {
              name: 'new-page-create',
              as: 'editor',
              path: '/admin/collections/pages',
              highlight: 'a:has-text("Create New")',
            },
          },
          {
            text: 'Type its title. Its web address is made from the title by itself; “Unlock” beside it lets you change it.',
          },
          {
            text: '“Sits under”, on the right, puts it under another page: a page named Our story under About has the address /about/our-story. Leave it empty for a main page.',
          },
          {
            text: 'Add its sections (see “Add, move or remove a section”), then fill in the SEO tab (see “Help people find a page”).',
          },
          {
            text: '“Advanced page settings”, on the right, holds “Scroll sideways on laptops and desktops”. Leave it off: this site’s pages scroll down, as the design draws them.',
          },
        ],
      },
      {
        heading: 'Put it in the menu',
        steps: [
          {
            text: 'A new page isn’t in the menu until it’s added: open “Menu (header)” or the Footer and add a link to it. See “Change the menu, footer and site-wide words”.',
          },
        ],
      },
    ],
  },
  {
    slug: 'publish',
    title: 'Publish, schedule or take a page down',
    summary:
      'For publishers: put changes live now or later, send them back, restore an older version.',
    roles: PUBLISHERS,
    paths: ['/admin', '/admin/collections/*'],
    sections: [
      {
        heading: 'Review what editors sent',
        steps: [
          {
            text: 'Changes waiting for you are under “Waiting for review” in your to-do list. Click one to open it, and use the eye button to look at it.',
            shot: {
              name: 'publish-queue',
              as: 'publisher',
              path: '/admin',
              highlight: '[data-tour="work-queue"]',
              before: [{ scroll: '[data-tour="work-queue"]' }],
            },
          },
          {
            text: 'Happy with it? Publish. Not yet? Under “Review” on the right, choose “Changes requested” and say what to change; the editor sees your note.',
          },
        ],
      },
      {
        heading: 'Publish now or later',
        steps: [
          {
            text: '“Publish changes” puts the page live at once. The site updates within seconds.',
            shot: {
              name: 'publish-button',
              as: 'publisher',
              path: '/admin/collections/pages/{page:about}',
              highlight: '#action-save',
              crop: '.doc-controls',
            },
          },
          {
            text: 'To publish later, open the menu beside “Publish changes”, choose “Schedule Publish”, pick “Publish” and a date and time. Scheduled changes are listed on your dashboard.',
            tip: 'For a page that has never been live, the window opens on “Unpublish”: switch it to “Publish”.',
          },
          {
            text: '“Unpublish” takes a page off the site; its content is kept, ready to publish again.',
          },
        ],
      },
      {
        heading: 'Bring back an older version',
        steps: [
          {
            text: 'Every save is kept. Open “Versions” at the top of a page to see them, pick one, and restore it.',
            shot: {
              name: 'publish-versions',
              as: 'publisher',
              path: '/admin/collections/pages/{page:about}',
              highlight: '.doc-tab:has-text("Versions")',
              crop: '.doc-header, .document-header',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'pictures',
    title: 'Add and look after pictures',
    summary: 'Upload photos and PDFs, describe them, and choose the part that crops keep.',
    roles: CONTENT,
    paths: ['/admin/collections/media*'],
    sections: [
      {
        heading: 'Upload',
        steps: [
          {
            text: 'Open Media and press “Create New”, or drop files on the list. JPEG, PNG, WebP, AVIF, GIF and PDF are accepted; SVG isn’t, as it can carry code.',
            shot: {
              name: 'pictures-list',
              as: 'editor',
              path: '/admin/collections/media',
              highlight: 'a:has-text("Create New")',
            },
          },
          {
            text: 'Describe every picture in its “Alt” box: what it shows, for people who can’t see it and for search engines. “A technician servicing a rooftop air-conditioning unit”, not “image1”.',
          },
          {
            text: 'Click the part of a photo that matters, its focal point: crops on phones and in cards keep it in view.',
          },
        ],
      },
      {
        heading: 'Replace or delete',
        steps: [
          {
            text: 'A picture still used somewhere can’t be deleted: the message says where it’s used, such as “Pages (2)”. Replace it there first.',
          },
          {
            text: 'Some photos have a phone version: phones show it instead. Leave it empty to use the same photo everywhere.',
          },
        ],
      },
    ],
  },
  {
    slug: 'figures',
    title: 'Change a figure',
    summary: 'Numbers like “450M+ sq. ft.” live in one place, so every page shows the same one.',
    roles: CONTENT,
    paths: ['/admin/collections/stats*'],
    sections: [
      {
        heading: 'Change it once',
        steps: [
          {
            text: 'Open Figures. Each figure has a value, a unit and a label. Change it and save: every page that shows it updates once it’s published.',
            shot: {
              name: 'figures-list',
              as: 'editor',
              path: '/admin/collections/stats',
            },
          },
          {
            text: 'Its key, such as “sqft”, is how text refers to it: write {{stat:sqft}} in a sentence and the site shows the figure there.',
          },
        ],
      },
    ],
  },
  {
    slug: 'projects',
    title: 'Add a project',
    summary: 'A project in the Portfolio, with its own page.',
    roles: CONTENT,
    paths: ['/admin/collections/projects*'],
    sections: [
      {
        heading: 'Add it',
        steps: [
          {
            text: 'Open Projects and press “Create New”. In “Card and hero”, give it its name, its category (the Portfolio tab it sits under), a one-line tagline for its card, and its hero photo.',
            shot: {
              name: 'projects-create',
              as: 'editor',
              path: '/admin/collections/projects/create',
            },
          },
          {
            text: '“At a glance” holds its key facts, each with its icon; “Overview” its title and words; “Gallery” its photos, each with its description.',
            tip: 'Until it has photos, its card and gallery show “Render to follow”.',
          },
          {
            text: '“RERA” holds its registration: the authority, each registration number, the website and the QR code. The law asks every project page to show it, so it shows at the foot of the hero, and in the page’s description for search engines.',
            tip: 'Numbers come from the owner. A number in square brackets, such as “[to confirm]”, shows on the page for review but is never given to search engines.',
          },
          {
            text: 'On the right, its city and state name its place, and its order sets where it sits in the Portfolio; the next project follows it.',
          },
        ],
      },
      {
        heading: 'Put it live',
        steps: [
          {
            text: 'Submit it for review as you would a page. Once published, it’s in the Portfolio under its tab, with its own page at /projects/ and its name.',
          },
        ],
      },
    ],
  },
  {
    slug: 'site-wide',
    title: 'Change the menu, footer and site-wide words',
    summary: 'The menu, footer, announcement bar and every small word on buttons and messages.',
    roles: CONTENT,
    paths: ['/admin/globals*'],
    sections: [
      {
        heading: 'The menu and footer',
        steps: [
          {
            text: '“Menu (header)” holds the links at the top of every page and their dropdowns. Drag them into order; each links to a page or an address.',
            shot: {
              name: 'site-wide-header',
              as: 'editor',
              path: '/admin/globals/header',
            },
          },
          {
            text: 'The Footer holds its columns, social links and legal links. The Announcement bar is an optional line of news above the menu.',
          },
        ],
      },
      {
        heading: 'Every small word',
        steps: [
          {
            text: 'UI Strings holds every button, label and message the site uses, such as “Submit” or “Read more”. Module Strings holds the words of the careers pages, search and downloads, and their emails.',
          },
          {
            text: 'These are drafted, submitted and published like pages. The cookie banner’s words are in Cookie consent; counsel should approve changes there.',
          },
        ],
      },
    ],
  },
  {
    slug: 'seo',
    title: 'Help people find a page',
    summary: 'Search titles and descriptions, share images, and redirects from old addresses.',
    roles: CONTENT,
    paths: ['/admin/collections/pages/*', '/admin/collections/redirects*'],
    sections: [
      {
        heading: 'The SEO tab',
        steps: [
          {
            text: 'Every page, project and job has an SEO tab: the title and description search engines show, and the picture shown when it’s shared.',
            shot: {
              name: 'seo-tab',
              as: 'editor',
              path: '/admin/collections/pages/{page:about}',
              before: [{ click: '.tabs-field__tab-button:has-text("SEO")' }],
            },
          },
          {
            text: '“Generate” fills them from the page. The SEO check under them lists what’s missing. Without a share image, the site makes one from the title.',
          },
        ],
      },
      {
        heading: 'Redirects (publishers)',
        steps: [
          {
            text: 'Redirects, under “Running the admin”, send an old address to its new page, such as the old site’s /about-us.html to About. Type the old address as a path only, and choose the page.',
          },
        ],
      },
    ],
  },
  {
    slug: 'jobs',
    title: 'Post a job',
    summary: 'For HR: put an opening on the careers page, and take it down.',
    roles: ['hr', 'superAdmin'],
    paths: ['/admin', '/admin/collections/jobs*'],
    sections: [
      {
        heading: 'Post it',
        steps: [
          {
            text: 'Open Jobs and press “Create New”.',
            shot: {
              name: 'jobs-list',
              as: 'hr',
              path: '/admin/collections/jobs',
              highlight: 'a:has-text("Create New")',
            },
          },
          {
            text: 'Give it its title, team, city, type and closing date, then describe the role. It’s on the careers page, in the open roles, as soon as it’s saved.',
          },
          {
            text: 'On its closing date it leaves the site by itself. To take it down sooner, set the closing date to today.',
          },
        ],
      },
    ],
  },
  {
    slug: 'applications',
    title: 'Review applications',
    summary: 'For HR: everyone who applied, stage by stage, with their CVs.',
    roles: ['hr', 'superAdmin'],
    paths: ['/admin/collections/applications*'],
    sections: [
      {
        heading: 'The pipeline',
        steps: [
          {
            text: 'Applications shows a column for each stage above the list: new, screening, interview, offer, hired or rejected. Click a stage to see only those.',
            shot: {
              name: 'applications-list',
              as: 'hr',
              path: '/admin/collections/applications',
            },
          },
          {
            text: 'Open an application to move it to another stage, assign it to a colleague and add notes. Change several at once with the list’s “Edit” after ticking them.',
          },
          {
            text: 'CVs open only for HR and super admins. They’re kept private and never appear on the site.',
            tip: 'Don’t download CVs to shared drives.',
          },
        ],
      },
    ],
  },
  {
    slug: 'leads',
    title: 'Handle enquiries',
    summary: 'For sales: the leads inbox, assigning and following up, and exporting.',
    roles: ['sales', 'superAdmin'],
    paths: ['/admin', '/admin/collections/leads*', '/admin/collections/forms*'],
    sections: [
      {
        heading: 'The inbox',
        steps: [
          {
            text: 'Enquiries from the contact form and the enquiry bands arrive in Leads. The quick filters show new or unassigned ones, or the last 30 days; search finds a name, email or company.',
            shot: {
              name: 'leads-list',
              as: 'sales',
              path: '/admin/collections/leads',
            },
          },
          {
            text: 'Open a lead to set its status, assign it and add notes, stamped with your name and the time. It shows where the visitor came from and the page they sent it from.',
          },
          {
            text: '“Export” downloads what the list shows, filters included, as a spreadsheet.',
          },
        ],
      },
      {
        heading: 'Where enquiries go',
        steps: [
          {
            text: 'In Forms, open “Enquiry” and “Who receives these enquiries”: a rule per project (its slug, such as inner-circle, then its inboxes) sends that project’s enquiries to its sales team; the default inboxes take the rest. Replying to the email reaches the visitor directly.',
          },
        ],
      },
    ],
  },
  {
    slug: 'users',
    title: 'Add a colleague or remove a leaver',
    summary: 'For super admins: accounts, roles and signing people out.',
    roles: ['superAdmin'],
    paths: ['/admin/collections/users*'],
    sections: [
      {
        heading: 'Accounts and roles',
        steps: [
          {
            text: 'Open Users and press “Create New”: their name, email, a first password and their role.',
            shot: {
              name: 'users-list',
              as: 'superAdmin',
              path: '/admin/collections/users',
              highlight: 'a:has-text("Create New")',
            },
          },
          {
            text: 'Roles: editors draft and submit; publishers publish; HR looks after jobs and applications; sales looks after leads; super admins do everything.',
          },
          {
            text: 'On someone’s last day, untick Active or delete their account: either signs them out everywhere at once.',
          },
        ],
      },
    ],
  },
  {
    slug: 'settings',
    title: 'Site settings',
    summary: 'For super admins: the company’s details, analytics and animations.',
    roles: ['superAdmin'],
    paths: ['/admin/globals/site-settings*'],
    sections: [
      {
        heading: 'What’s here',
        steps: [
          {
            text: 'Site settings holds the company’s name, the office address search engines use, the default share image, and the analytics IDs (which load only for visitors who accept analytics cookies).',
            shot: {
              name: 'settings',
              as: 'superAdmin',
              path: '/admin/globals/site-settings',
            },
          },
          {
            text: 'Motion settings turn the site’s animations down or off everywhere, including the squares around the mouse and the photo tiles.',
          },
        ],
      },
    ],
  },
  {
    slug: 'good-habits',
    title: 'Good habits and quick fixes',
    summary: 'Answers to the questions people ask most.',
    roles: [],
    paths: [],
    sections: [
      {
        heading: 'Good habits',
        steps: [
          { text: 'Preview before you publish, at phone size too.' },
          { text: 'Keep headlines short: they’re large, and set in capitals.' },
          { text: 'Use Figures for every number, and a description for every picture.' },
          { text: 'Always write SILA in capitals.' },
        ],
      },
      {
        heading: 'Quick fixes',
        steps: [
          {
            text: 'I can’t find “Publish”. Editors don’t publish: press “Submit for review” and a publisher will.',
          },
          {
            text: 'My change isn’t on the site. It’s a draft until it’s published; once it is, the site updates within seconds. Refresh the page.',
          },
          {
            text: 'I made a mistake. Open Versions at the top of the page and bring back the one from before.',
          },
          {
            text: 'Something looks wrong on the live site. Check the page’s preview, then ask a publisher to restore the previous version.',
          },
          {
            text: 'Still stuck? Ask your super admin, then the site’s developer.',
          },
        ],
      },
    ],
  },
]

/** Whether an admin address is one of a guide's screens. */
export function onScreen(pattern: string, pathname: string): boolean {
  const path = pathname.replace(/\/$/, '') || '/'
  if (pattern.endsWith('*')) return path.startsWith(pattern.slice(0, -1))
  return path === pattern
}

/** The guides someone with these roles can use: all of them for a super admin. */
export function guidesFor(roles: readonly Role[]): Guide[] {
  return GUIDES.filter((guide) => !guide.roles.length || guide.roles.some((r) => roles.includes(r)))
}

/** The guides about a screen, the most specific first (an exact address before a wildcard). */
export function guidesOn(pathname: string, roles: readonly Role[]): Guide[] {
  const score = (guide: Guide) =>
    Math.max(
      ...guide.paths.map((p) =>
        onScreen(p, pathname) ? (p.endsWith('*') ? p.length - 1 : p.length + 1000) : -1,
      ),
    )
  return guidesFor(roles)
    .map((guide) => ({ guide, score: score(guide) }))
    .filter(({ score: s }) => s >= 0)
    .sort((a, b) => b.score - a.score)
    .map(({ guide }) => guide)
}

/** Every picture the guides show. */
export const SHOTS: Shot[] = GUIDES.flatMap((guide) =>
  guide.sections.flatMap((section) =>
    section.steps.flatMap((step) => (step.shot ? [step.shot] : [])),
  ),
)
