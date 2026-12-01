import type { Field, GlobalConfig } from 'payload'

import { withGlobalReview } from '../collections/with-review'
import { linkField } from '../fields/link'
import { globalContentAccess, globalSettingsAccess } from './access'

/**
 * Site Settings, UI Strings and the cookie consent copy (BLUEPRINT §6.3). The company name lives
 * in Site Settings and nowhere in code (CLAUDE.md design rule 7). UI Strings hold every piece of
 * microcopy no block owns, with the reference's text as defaults.
 */
const SITE = 'Site'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  access: globalSettingsAccess,
  admin: { group: SITE, description: 'Super admins only.' },
  fields: [
    {
      name: 'siteName',
      type: 'text',
      required: true,
      localized: true,
      defaultValue: 'SILA Properties',
      admin: {
        description:
          'The company’s name wherever the site writes it: page titles, the footer, labels.',
      },
    },
    {
      name: 'disclaimer',
      type: 'textarea',
      localized: true,
      defaultValue:
        'All images are artist’s impressions and are for illustration only. Specifications, plans and amenities may change during development. Please refer to the MahaRERA registration for each project at maharera.maharashtra.gov.in.',
      admin: {
        description:
          'The disclaimer at the foot of every page and on every project (a project can have its own).',
      },
    },
    {
      name: 'contact',
      type: 'group',
      fields: [
        {
          name: 'emails',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', localized: true },
            { name: 'email', type: 'email', required: true },
          ],
        },
        {
          name: 'phones',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', localized: true },
            { name: 'number', type: 'text', required: true },
          ],
        },
        { name: 'address', type: 'textarea', localized: true },
        {
          name: 'postal',
          type: 'group',
          label: 'Corporate office, for search engines',
          admin: {
            description: 'The office’s address in parts, as search engines read it.',
          },
          fields: [
            {
              name: 'streetAddress',
              type: 'text',
              defaultValue: 'A-301, Neelam Centre, Hind Cycle Marg, Worli',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'locality',
                  type: 'text',
                  defaultValue: 'Mumbai',
                  admin: { width: '33%' },
                },
                {
                  name: 'region',
                  type: 'text',
                  defaultValue: 'Maharashtra',
                  admin: { width: '33%' },
                },
                {
                  name: 'postalCode',
                  type: 'text',
                  defaultValue: '400030',
                  admin: { width: '34%' },
                },
              ],
            },
            {
              name: 'country',
              type: 'text',
              defaultValue: 'IN',
              admin: { description: 'Its two-letter code.' },
            },
          ],
        },
      ],
    },
    {
      name: 'seo',
      type: 'group',
      label: 'SEO defaults',
      fields: [
        { name: 'description', type: 'textarea', localized: true },
        { name: 'ogImage', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'analytics',
      type: 'group',
      admin: { description: 'Loaded only for visitors who accept analytics cookies.' },
      fields: [
        { name: 'ga4Id', type: 'text', label: 'GA4 measurement ID' },
        { name: 'clarityId', type: 'text', label: 'Microsoft Clarity ID' },
      ],
    },
    {
      name: 'privacyPage',
      type: 'relationship',
      relationTo: 'pages',
      admin: {
        description:
          'The privacy notice, linked from the careers application’s consent box (and the cookie banner).',
      },
    },
    {
      name: 'turnstileSiteKey',
      type: 'text',
      admin: {
        description: 'The public key only; the secret key is kept on the server, never here.',
      },
    },
    {
      name: 'motion',
      type: 'group',
      fields: [
        {
          name: 'tier',
          type: 'select',
          defaultValue: 'auto',
          options: [
            { label: 'Each device decides', value: 'auto' },
            { label: 'Full everywhere', value: 'full' },
            { label: 'Lite everywhere', value: 'lite' },
            { label: 'Off (final states, no animation)', value: 'off' },
          ],
          admin: {
            description: 'People who ask their device for reduced motion always get it off.',
          },
        },
        {
          name: 'disabled',
          type: 'select',
          hasMany: true,
          label: 'Switch off these effects',
          // The engine's effects the design doesn't show start off (owner, ADR-0003).
          defaultValue: ['field', 'imageReveal', 'tiles', 'veil', 'preloader', 'countUp'],
          options: [
            { label: 'Pattern fields', value: 'field' },
            { label: 'Fade-up reveals', value: 'reveal' },
            { label: 'Image reveals', value: 'imageReveal' },
            { label: 'Tile mosaics', value: 'tiles' },
            { label: 'Page veil', value: 'veil' },
            { label: 'Preloader', value: 'preloader' },
            { label: 'Counting figures', value: 'countUp' },
          ],
        },
      ],
    },
    {
      name: 'snap',
      type: 'checkbox',
      // The SILA Properties design scrolls normally (ADR-0001); the engine's snapping stays here.
      defaultValue: false,
      label: 'Snap scrolling',
      admin: { description: 'One scroll of the wheel or swipe moves the page one section.' },
    },
    {
      name: 'maintenance',
      type: 'group',
      fields: [
        { name: 'enabled', type: 'checkbox', defaultValue: false },
        { name: 'message', type: 'text', localized: true },
      ],
    },
  ],
}

/** A localized microcopy string with the reference's text as its default. */
const s = (name: string, defaultValue: string, description?: string): Field => ({
  name,
  type: 'text',
  localized: true,
  required: true,
  defaultValue,
  admin: description ? { description } : undefined,
})

const group = (name: string, label: string, fields: Field[]): Field => ({
  name,
  type: 'group',
  label,
  fields,
})

export const UIStrings: GlobalConfig = withGlobalReview({
  slug: 'ui-strings',
  label: 'UI Strings',
  access: globalContentAccess,
  admin: {
    group: SITE,
    description:
      'Every small piece of text no block owns: buttons, labels, messages and screen-reader names.',
  },
  fields: [
    group('nav', 'Navigation', [
      s('menu', 'Menu'),
      s('close', 'Close'),
      s('home', 'Home', 'The first entry of the mobile menu.'),
      s(
        'homeLink',
        '{site} home',
        'The logo link’s name for screen readers. {site}: the site name.',
      ),
      s('site', 'Site', 'Screen-reader name of the header.'),
      s('primary', 'Primary', 'Screen-reader name of the main links.'),
      s('mobile', 'Mobile', 'Screen-reader name of the mobile menu links.'),
      s('skipLink', 'Skip to content'),
    ]),
    group('footer', 'Footer', [
      s('links', 'Footer'),
      s('social', 'Social'),
      s('backToTop', 'Back to top'),
    ]),
    group('scroll', 'Scrolling', [
      s('nudge', 'Scroll'),
      s('sections', 'Sections', 'Screen-reader name of the section markers at the right edge.'),
    ]),
    group('people', 'People', [
      s('portraitToCome', 'Portrait to come'),
      s('previous', 'Previous team member'),
      s('next', 'Next team member'),
      s('range', '{from} to {to} of {total}'),
      s('slider', 'The Properties team, use the arrows or swipe to see everyone'),
      s('readBio', 'Read bio', 'Opens a founder’s biography over the photo.'),
      s('closeBio', 'Close bio'),
      s('biography', 'Biography'),
    ]),
    group('forms', 'Forms', [
      s('submit', 'Submit'),
      s('sending', 'Sending…'),
      s('sendAnother', 'Send another'),
      s('chooseDivision', 'Choose a division'),
      s('nameRequired', 'Add your name so we know who to reply to.'),
      s('emailInvalid', 'Check the email address, it looks incomplete.'),
      s('thanks', 'Thank you, {name}. The right team will be in touch.'),
      s('error', 'Something went wrong. Please try again.'),
      s('required', 'Please fill this in.'),
      s('optionInvalid', 'Please choose one of the options.'),
      s('numberInvalid', 'Please enter a number.'),
      s('tooLong', 'That’s longer than this field takes.'),
      s('consentRequired', 'Please agree to the privacy notice so we can reply.'),
      s('tooMany', 'Too many messages from here. Please try again in a few minutes.'),
      s('botCheck', 'We couldn’t confirm the message came from a person. Please try again.'),
      s(
        'honeypot',
        'Leave this field empty',
        'Read only by screen readers, on a field kept for bots.',
      ),
      s('downloadReady', 'Your download is ready.'),
      s('download', 'Download'),
      s('enquiryLabel', 'Enquiry form'),
      s('enquiryBody', 'Tell us about your requirement and the right team will be in touch.'),
    ]),
    // Here, not in Module Strings, which is near Postgres's limit (ADR-0013).
    group('projects', 'Projects', [
      s('filters', 'Filter projects', 'Screen-reader name of the directory’s filters.'),
      s('sector', 'Sector'),
      s('city', 'City'),
      s('division', 'Division'),
      s('allSectors', 'All sectors'),
      s('allCities', 'All cities'),
      s('allDivisions', 'All divisions'),
      s('clear', 'Clear filters'),
      s('count', '{count} of {total} projects', 'Over the list: {count} shown, {total} in all.'),
      s('noMatch', 'No projects match these filters.'),
      s('map', 'Project map', 'Screen-reader name of the map of India.'),
      s('mapCity', 'Projects in {city}: {count}', 'Each city on the map, for screen readers.'),
      s('allProjects', 'All projects'),
      s('client', 'Client'),
      s('location', 'Location'),
      s('services', 'Services delivered'),
      s('caseStudy', 'Case study'),
    ]),
    // The design's project pages and Portfolio (ADR-0004).
    group('project', 'Project pages and portfolio', [
      s('home', 'Home', 'The breadcrumb’s first step.'),
      s('portfolio', 'Portfolio', 'The breadcrumb’s second step.'),
      s('atAGlance', 'At a glance'),
      s('overview', 'Overview'),
      s('closerLook', 'A closer look'),
      s('gallery', 'GALLERY'),
      s('galleryCount', '{count} images · {note}', 'Beside the gallery’s title.'),
      s('galleryCountOne', '1 image · {note}', 'The same, for a gallery of one.'),
      s('galleryRegion', 'Gallery, use the arrows to move between images'),
      s('previousImage', 'Previous image'),
      s('nextImage', 'Next image'),
      s('counter', '{current} / {total}', 'Under a slider.'),
      s('rera', '{authority} registration: {number}', 'The hero’s RERA line.'),
      s('downloadBrochure', 'Download brochure'),
      s('disclaimer', 'Disclaimer'),
      s('nextProject', 'Next project'),
      s('viewProject', 'View project'),
      s('all', 'All', 'The Portfolio’s first tab.'),
      s('tab', '{label} ({count})', 'A Portfolio tab with its count.'),
      s('cityResidences', 'City Residences'),
      s('secondHomes', 'Second Homes'),
      s('workplaces', 'Grade A Workplaces'),
      s('renderToFollow', 'Render to follow', 'On a card without a photo.'),
      s('filters', 'Filter the portfolio', 'Screen-reader name of the tabs.'),
      s(
        'enquiryLabel',
        'Register your interest',
        'Over the enquiry form that ends a project page.',
      ),
      s('enquiryTitle', 'TELL US WHAT\nYOU’RE LOOKING FOR'),
      s(
        'enquiryBody',
        'Whether you are looking for a home, a retreat or a workplace, our team will gladly arrange a private walkthrough.',
      ),
    ]),
    group('notFound', 'Page not found', [
      s('label', 'Error 404'),
      s('title', 'THIS PAGE MOVED ON.'),
      s(
        'body',
        'The page you were looking for isn’t here. It may have moved, or the link may be out of date.',
      ),
      s('link', 'Back to the home page'),
    ]),
    group('general', 'General', [
      s('quote', '“{quote}”', 'How a quote is set: its marks round the words.'),
      s('breadcrumb', 'Breadcrumb', 'Screen-reader name of the trail above a page title.'),
      s('showMap', 'Show the map', 'Loads the map, which comes from Google, when asked.'),
      s('mapTitle', 'Map: {place}', 'The map’s name for screen readers.'),
      s('readMore', 'Read more'),
      s('search', 'Search'),
      s('noResults', 'Nothing matches that yet.'),
    ]),
  ],
})

/**
 * The words of the site's modules (M9, M10): careers, insights, search and downloads. Apart from
 * UI Strings so neither global's table outgrows what Postgres reads back in one go (about 100
 * localized columns; ADR-0012).
 */
export const ModuleStrings: GlobalConfig = withGlobalReview({
  slug: 'module-strings',
  label: 'Module Strings',
  access: globalContentAccess,
  admin: {
    group: SITE,
    description: 'The words of the careers pages, insights, search and downloads.',
  },
  fields: [
    group('careers', 'Careers', [
      s('filterDivision', 'Division'),
      s('filterCity', 'City'),
      s('filterType', 'Type'),
      s('allDivisions', 'All divisions'),
      s('allCities', 'All cities'),
      s('allTypes', 'All types'),
      s('fullTime', 'Full time'),
      s('contract', 'Contract'),
      s('internship', 'Internship'),
      s('noMatch', 'No roles match these filters.'),
      s('viewRole', 'View role'),
      s('experience', 'Experience'),
      s('openings', 'Openings'),
      s('closes', 'Apply by {date}'),
      s('allRoles', 'All roles'),
      s('applyLabel', 'Apply'),
      s('applyTitle', 'APPLY FOR THIS ROLE.'),
      s('applyLede', 'Tell us about yourself and attach your CV. We read every application.'),
      s('name', 'Name'),
      s('namePlaceholder', 'Your name'),
      s('email', 'Email'),
      s('emailPlaceholder', 'name@email.com'),
      s('phone', 'Phone'),
      s('phonePlaceholder', '+91'),
      s('city', 'City'),
      s('cityPlaceholder', 'Where you live'),
      s('currentRole', 'Current role'),
      s('currentRolePlaceholder', 'Your role and employer'),
      s('cv', 'CV'),
      s('cvPlaceholder', 'Attach your CV'),
      s('cvHint', 'PDF or DOCX, up to 5 MB.'),
      s('coverNote', 'Cover note'),
      s('coverNotePlaceholder', 'Anything you would like us to know'),
      s(
        'consent',
        'I agree that my details and CV may be used to consider my application, as described in the {privacy}.',
      ),
      s('privacyLink', 'privacy notice'),
      s('submit', 'Send Application'),
      s('cvRequired', 'Please attach your CV.'),
      s('cvType', 'Please attach a PDF or a Word (DOCX) file.'),
      s('cvSize', 'Please attach a file of 5 MB or less.'),
      s('jobClosed', 'This role has closed. Please look at the other open roles.'),
      s('thanks', 'Thank you, {name}. We have received your application.'),
      s('confirmationSubject', 'Your application to {site}'),
      s(
        'confirmationBody',
        'Dear {name},\n\nThank you for applying for {job}. We have received your application, and our team will be in touch if your profile matches the role.\n\n{site}',
      ),
      s('openApplication', 'an open application'),
    ]),
    group('insights', 'Insights', [
      s('tabs', 'Insight types', 'Screen-reader name of the type tabs on /insights.'),
      s('all', 'All'),
      s('articles', 'Articles'),
      s('caseStudies', 'Case studies'),
      s('press', 'Press'),
      s('reports', 'Reports'),
      s('article', 'Article'),
      s('caseStudy', 'Case study'),
      s('pressItem', 'Press'),
      s('report', 'Report'),
      s('featured', 'Featured'),
      s('read', 'Read'),
      s('related', 'Related insights'),
      s('allInsights', 'All insights'),
      s('noneOfKind', 'Nothing of this kind yet.'),
    ]),
    group('search', 'Search', [
      s('label', 'Search'),
      s('title', 'SEARCH THE SITE.'),
      s('field', 'Search for'),
      s('placeholder', 'What are you looking for?'),
      s('submit', 'Search'),
      s('one', '1 result for “{q}”'),
      s('many', '{count} results for “{q}”'),
      s('none', 'Nothing matches “{q}”. Try other words.'),
      s('pages', 'Page'),
      s('insights', 'Insight'),
      s('jobs', 'Role'),
      s('projects', 'Project'),
    ]),
    group('downloads', 'Downloads', [
      s('get', 'Download'),
      s('request', 'Request'),
      s('gated', 'Tell us who you are, and the file is yours.'),
      s('close', 'Close'),
      s('brochure', 'Brochure'),
      s('report', 'Report'),
      s('credential', 'Credential'),
    ]),
  ],
})

export const CookieConsent: GlobalConfig = withGlobalReview({
  slug: 'cookie-consent',
  label: 'Cookie consent',
  access: globalContentAccess,
  admin: {
    group: SITE,
    description:
      'The cookie banner’s words (the DPDP Act 2023 applies). Counsel should approve changes.',
  },
  fields: [
    { name: 'enabled', type: 'checkbox', defaultValue: true },
    s('title', 'Cookies'),
    {
      name: 'body',
      type: 'textarea',
      localized: true,
      defaultValue:
        'We use necessary cookies to run this site, and analytics cookies, only with your consent, to improve it.',
    },
    {
      name: 'categories',
      type: 'array',
      fields: [
        {
          name: 'key',
          type: 'select',
          required: true,
          options: ['necessary', 'analytics', 'marketing'],
        },
        { name: 'label', type: 'text', required: true, localized: true },
        { name: 'description', type: 'textarea', localized: true },
        { name: 'required', type: 'checkbox', defaultValue: false },
      ],
      defaultValue: [
        {
          key: 'necessary',
          label: 'Necessary',
          required: true,
          description: 'Needed for the site to work.',
        },
        {
          key: 'analytics',
          label: 'Analytics',
          required: false,
          description: 'Helps us understand how the site is used.',
        },
      ],
    },
    s('acceptAll', 'Accept all'),
    s('rejectAll', 'Necessary only'),
    s('save', 'Save choices'),
    s('manage', 'Cookie settings'),
    linkField({ name: 'policy', required: false }),
  ],
})
