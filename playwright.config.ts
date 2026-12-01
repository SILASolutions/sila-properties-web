import { defineConfig, devices } from '@playwright/test'

import { CONSENT_COOKIE, CONSENT_VERSION } from './src/lib/consent'
import { MAILPIT_SMTP_PORT } from './tests/e2e/mailpit'

// Runs against PREVIEW_URL (a Vercel preview, once Vercel Pro is set up) or a local dev server.
// The local server gets its own port, so tests never hit another app already running on :3000.
const port = process.env.E2E_PORT || '3110'
const baseURL = process.env.PREVIEW_URL || `http://localhost:${port}`

/**
 * The test browser has already chosen "necessary only" (M12), so the cookie banner never covers
 * what a test clicks, and no analytics load; and it has seen the admin's guided tours (ADR-0023),
 * so none starts over what a test clicks. The consent and admin-help specs start without them.
 */
const consented = {
  cookies: [
    {
      name: CONSENT_COOKIE,
      value: encodeURIComponent(
        JSON.stringify({ version: CONSENT_VERSION, analytics: false, marketing: false, at: '' }),
      ),
      domain: new URL(baseURL).hostname,
      path: '/',
      expires: -1,
      httpOnly: false,
      secure: false,
      sameSite: 'Lax' as const,
    },
  ],
  origins: [
    {
      origin: new URL(baseURL).origin,
      localStorage: [
        {
          name: 'sila-tours-seen',
          value: JSON.stringify(['dashboard', 'editing', 'visual', 'leads', 'applications']),
        },
      ],
    },
  ],
}

/** Mailpit's SMTP (docker-compose.yml): it takes any username and password. */
const MAILPIT_SMTP = {
  SMTP_HOST: 'localhost',
  SMTP_PORT: MAILPIT_SMTP_PORT,
  SMTP_USER: 'e2e',
  SMTP_PASS: 'e2e',
  EMAIL_FROM: 'website@example.test',
  EMAIL_FROM_NAME: 'Website (local)',
}

export default defineConfig({
  // Compiles the main routes of a fresh dev server before the tests (skipped for PREVIEW_URL).
  globalSetup: './tests/e2e/warm-up.ts',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  // One dev server renders for every worker; past three, the heaviest pages (the admin, the
  // kitchen sinks) start too slowly for the motion engine's 4s failsafe and the tests' timeouts.
  workers: process.env.CI ? 1 : 3,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL,
    storageState: consented,
    trace: 'on-first-retry',
    // Vercel protects preview deployments; this header lets the test browser through.
    extraHTTPHeaders: process.env.VERCEL_AUTOMATION_BYPASS_SECRET
      ? {
          'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET,
          'x-vercel-set-bypass-cookie': 'true',
        }
      : undefined,
  },
  projects: [
    {
      name: 'e2e',
      testDir: './tests/e2e',
      testIgnore: [/scroll\.e2e\.spec\.ts/, /motion\.e2e\.spec\.ts/, /cursor\.e2e\.spec\.ts/],
      use: { ...devices['Desktop Chrome'] },
    },
    // Motion timing (the 4s failsafe, the preloader, the page veil, the cursor effects) is
    // measured on an idle server: these start once the rest of e2e has finished.
    {
      name: 'motion',
      testDir: './tests/e2e',
      testMatch: /(motion|cursor)\.e2e\.spec\.ts/,
      dependencies: ['e2e'],
      use: { ...devices['Desktop Chrome'] },
    },
    // Snap scrolling must behave the same in every engine (M3 acceptance).
    {
      name: 'scroll-chromium',
      testDir: './tests/e2e',
      testMatch: /scroll\.e2e\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'scroll-webkit',
      testDir: './tests/e2e',
      testMatch: /scroll\.e2e\.spec\.ts/,
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'scroll-firefox',
      testDir: './tests/e2e',
      testMatch: /scroll\.e2e\.spec\.ts/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      // Screenshot parity with reference/design-reference.html, at the design's frames. Each
      // test writes the reference's screenshot as its baseline, so baselines live with the run
      // output instead of the repo.
      name: 'visual',
      testDir: './tests/visual',
      snapshotPathTemplate: 'test-results/reference-baseline/{testFileName}/{arg}{ext}',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: process.env.PREVIEW_URL
    ? undefined
    : {
        command: `pnpm dev --port ${port}`,
        // The admin's CORS and CSRF origin must be this server, not the one in .env.local. Mail
        // goes to Mailpit (docker compose up -d), the test mailbox the leads tests read (M8).
        env: { NEXT_PUBLIC_SERVER_URL: baseURL, ...MAILPIT_SMTP },
        url: baseURL,
        reuseExistingServer: true,
        timeout: 180_000,
      },
})
