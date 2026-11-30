import { postgresAdapter } from '@payloadcms/db-postgres'
import path from 'path'
import { buildConfig, type PayloadRequest } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { hasCronSecret } from '@/lib/cron-secret'
import { getCoreEnv } from '@/lib/env'
import { locales } from '@/i18n/config'
import { getServerSideURL } from '@/lib/get-url'

import { isSuperAdmin } from './access/roles'
import { Applications, AuditLogs, Jobs, Webhooks } from './collections/business'
import { ReviewNotes } from './collections/ReviewNotes'
import { Leads } from './collections/Leads'
import { Clients, Divisions, Milestones, People, Sectors, Stats } from './collections/company'
import { Downloads, Insights, Projects } from './collections/content'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { PrivateFiles } from './collections/PrivateFiles'
import { DownloadFiles } from './collections/DownloadFiles'
import { Users } from './collections/Users'
import { emailAdapter } from './email'
import { revalidateSiteEndpoint } from './endpoints/revalidate-site'
import { defaultLexical } from './fields/default-lexical'
import { AnnouncementBar, Footer, Header } from './globals/chrome'
import { CookieConsent, ModuleStrings, SiteSettings, UIStrings } from './globals/settings'
import {
  closeExpiredJobsTask,
  deliverWebhookTask,
  notifyApplicationTask,
  notifyLeadTask,
  sendEmailTask,
} from './jobs'
import { plugins } from './plugins'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const srcDir = path.resolve(dirname, '..')
const env = getCoreEnv(process.env)

/**
 * The site's own origins: the API answers them (CORS), and the admin's sign-in cookie counts only
 * on requests from them (Payload's CSRF allowlist; without one, any origin's request carried it).
 * On Vercel, the deployment's own addresses too, so the admin works on previews.
 */
const origins = [
  getServerSideURL(),
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
].filter((origin): origin is string => Boolean(origin))

export default buildConfig({
  admin: {
    importMap: {
      baseDir: srcDir,
      importMapFile: path.resolve(srcDir, 'app/(payload)/admin/importMap.js'),
    },
    user: Users.slug,
    components: {
      // The dashboard (ADR-0023): a welcome with the role's quick actions, the work queue
      // (reviews, scheduled publishes and leads), and every part of the admin explained. It
      // replaces Payload's bare cards, which custom.scss hides.
      beforeDashboard: [
        '/payload/admin-components/Welcome#Welcome',
        '/payload/admin-components/Dashboard#Dashboard',
        '/payload/admin-components/AdminMap#AdminMap',
      ],
      afterNavLinks: [
        '/payload/admin-components/AdminBrand#HelpCentreLink',
        '/payload/admin-components/AdminBrand#ViewSite',
      ],
      // "Sign in with Google" under the sign-in form, when it's configured (ADR-0031).
      afterLogin: ['/payload/admin-components/GoogleSignIn#GoogleSignIn'],
      // Help on every screen, and the guided tours (ADR-0023).
      actions: ['/payload/admin-components/help/HelpButton#HelpButton'],
      providers: ['/payload/admin-components/help/HelpProvider#HelpProvider'],
      views: {
        // The visual editor: a page changed by clicking on it (ADR-0024).
        visualEditor: {
          Component: '/visual-editor/VisualEditorView#VisualEditorView',
          path: '/visual/:id',
          meta: { title: 'Visual editor' },
        },
        help: {
          Component: '/payload/admin-components/help/HelpCentre#HelpCentre',
          path: '/help',
          meta: { title: 'Help centre' },
        },
      },
      // The site's wordmark and icon in place of Payload's.
      graphics: {
        Logo: '/payload/admin-components/AdminBrand#AdminLogo',
        Icon: '/payload/admin-components/AdminBrand#AdminIcon',
      },
    },
    meta: {
      titleSuffix: ' · Admin',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/icon.svg' }],
    },
    livePreview: {
      // The design's frames: 390 mobile, 768 tablet, 1440 desktop.
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  editor: defaultLexical,
  db: postgresAdapter({
    pool: { connectionString: env.databaseURL },
    // Payload's tables live outside `public`, which Supabase's Data API exposes (ADR-0001).
    schemaName: 'payload',
    // In CI the schema comes only from committed migrations, never from a dev push. Test
    // helpers sharing the dev server's database leave its schema alone (PAYLOAD_DISABLE_PUSH).
    push: process.env.CI || process.env.PAYLOAD_DISABLE_PUSH ? false : undefined,
  }),
  collections: [
    Pages,
    Insights,
    Projects,
    Downloads,
    Divisions,
    Stats,
    People,
    Milestones,
    Sectors,
    Clients,
    Jobs,
    Applications,
    Leads,
    Media,
    PrivateFiles,
    DownloadFiles,
    Users,
    AuditLogs,
    Webhooks,
    ReviewNotes,
  ],
  globals: [Header, Footer, SiteSettings, UIStrings, ModuleStrings, AnnouncementBar, CookieConsent],
  // English only (ADR-0017). Content fields stay localized, so a language can be added later.
  localization: {
    locales: locales.map((code) => ({ code, label: 'English' })),
    defaultLocale: 'en',
    fallback: true,
  },
  cors: origins,
  csrf: origins,
  // Nothing uses GraphQL: off, so the API has one door (REST) to guard.
  graphQL: { disable: true },
  email: emailAdapter(),
  // Refreshes the whole site cache, for changes made outside it (e.g. pnpm seed).
  endpoints: [revalidateSiteEndpoint],
  plugins,
  secret: env.payloadSecret,
  sharp,
  typescript: {
    outputFile: path.resolve(srcDir, 'payload-types.ts'),
  },
  jobs: {
    access: {
      // Payload's own /api/payload-jobs/run: super admins, or the cron's bearer secret. The
      // site's queue runs through /api/jobs/run (src/app/api/jobs/run/route.ts).
      run: ({ req }: { req: PayloadRequest }): boolean =>
        isSuperAdmin(req.user) || hasCronSecret(req.headers),
    },
    tasks: [
      sendEmailTask,
      deliverWebhookTask,
      notifyLeadTask,
      notifyApplicationTask,
      closeExpiredJobsTask,
    ],
    // No autoRun: every host runs the queue through /api/jobs/run (one run at a time), Vercel Cron on Vercel
    // (vercel.json) and src/lib/local-cron.ts elsewhere, so jobs run inside a request.
  },
})
