import { appendFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { type Page, test } from '@playwright/test'

import { localPayload } from './payload'

/**
 * A crawl of the admin as each role: the dashboard, every collection's list and first document,
 * and every global. It records what goes wrong (uncaught errors, console errors, server errors,
 * error screens and toasts) in <tmp>/sila-admin-crawl/<role>.md (or CRAWL_OUT) as it goes; it
 * asserts nothing. A role without access to a collection sees Payload's 404 there.
 *   ADMIN_CRAWL=1 E2E_PORT=3001 pnpm exec playwright test --project=e2e admin-crawl --workers=2
 */
test.skip(!process.env.ADMIN_CRAWL, 'Set ADMIN_CRAWL=1 to crawl the admin.')
test.describe.configure({ mode: 'parallel', timeout: 1_800_000 })

const RUN = Date.now().toString(36)
const PASSWORD = `Crawl-${RUN}-pass!`
// Outside test-results/, which Playwright clears at the start of every run.
const OUT = process.env.CRAWL_OUT ?? path.join(tmpdir(), 'sila-admin-crawl')

const COLLECTIONS = [
  'pages',
  'insights',
  'projects',
  'downloads',
  'divisions',
  'stats',
  'people',
  'milestones',
  'sectors',
  'clients',
  'jobs',
  'applications',
  'leads',
  'media',
  'private-files',
  'download-files',
  'users',
  'audit-logs',
  'webhooks',
  'forms',
  'form-submissions',
  'search',
  'redirects',
]
const GLOBALS = [
  'header',
  'footer',
  'site-settings',
  'ui-strings',
  'module-strings',
  'announcement-bar',
  'cookie-consent',
]

/** Opens an admin screen and reports what went wrong on it. */
async function visit(page: Page, url: string) {
  const problems: string[] = []
  const onConsole = (m: { type(): string; text(): string }) => {
    if (m.type() === 'error') problems.push(`console: ${m.text().slice(0, 240)}`)
  }
  const onError = (e: Error) => problems.push(`pageerror: ${e.message.slice(0, 240)}`)
  const onResponse = (r: { status(): number; url(): string }) => {
    if (r.status() >= 500) problems.push(`http ${r.status()} ${r.url()}`)
  }
  page.on('console', onConsole)
  page.on('pageerror', onError)
  page.on('response', onResponse)
  try {
    const response = await page.goto(url, { waitUntil: 'load', timeout: 90_000 })
    // The admin's own content, then a moment for its client-side requests.
    await page
      .locator('.template-default, .template-minimal, main')
      .first()
      .waitFor({ timeout: 30_000 })
      .catch(() => problems.push('no admin template rendered'))
    await page.waitForTimeout(1200)
    const status = response?.status() ?? 0
    const screen = await page.evaluate(() => {
      const text = document.body?.innerText ?? ''
      return {
        unauthorized: /\bUnauthorized\b|not allowed to access|not authorized/i.test(text),
        crashed: /Something went wrong|Application error|Unhandled Runtime Error/i.test(text),
        toasts: [...document.querySelectorAll('[data-sonner-toast][data-type="error"]')].map((t) =>
          (t as HTMLElement).innerText.slice(0, 200),
        ),
      }
    })
    if (status >= 400) problems.push(`status ${status}`)
    if (screen.crashed) problems.push('error screen')
    for (const t of screen.toasts) problems.push(`toast: ${t}`)
    return { problems, denied: screen.unauthorized || status === 403 || status === 404 }
  } finally {
    page.off('console', onConsole)
    page.off('pageerror', onError)
    page.off('response', onResponse)
  }
}

for (const role of ['superAdmin', 'publisher', 'editor', 'hr', 'sales'] as const) {
  test(`crawl the admin as ${role}`, async ({ browser, baseURL }) => {
    const cms = await localPayload()
    // Leftovers of an interrupted crawl.
    await cms
      .delete({ collection: 'users', where: { email: { like: `crawl-${role}-` } } })
      .catch(() => {})
    const user = await cms.create({
      collection: 'users',
      data: {
        name: `Crawl ${role}`,
        email: `crawl-${role}-${RUN}@test.local`,
        password: PASSWORD,
        roles: [role],
      },
      context: { keepRoles: true },
    })
    mkdirSync(OUT, { recursive: true })
    const file = path.join(OUT, `${role}.md`)
    const write = (line: string) => appendFileSync(file, `${line}\n`)
    write(`# ${role}, ${new Date().toISOString()}`)
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    try {
      const login = await context.request.post(`${baseURL}/api/users/login`, {
        data: { email: user.email, password: PASSWORD },
      })
      if (!login.ok()) throw new Error(`login ${login.status()}`)
      const page = await context.newPage()
      const report = (url: string, problems: string[]) => {
        for (const p of problems) write(`- ✗ ${url} — ${p}`)
      }
      report('/admin', (await visit(page, '/admin')).problems)
      for (const slug of COLLECTIONS) {
        const url = `/admin/collections/${slug}`
        const list = await visit(page, url)
        report(url, list.problems)
        if (list.denied) {
          write(`- (no access) ${slug}`)
          continue
        }
        const first = await page
          .locator(`table a[href*="/admin/collections/${slug}/"]`)
          .first()
          .getAttribute('href', { timeout: 2000 })
          .catch(() => null)
        write(`- ✓ ${slug}${first ? '' : ' (empty list)'}`)
        if (first) report(first, (await visit(page, first)).problems)
        if (first && role === 'superAdmin') {
          const versions = `${first}/versions`
          report(versions, (await visit(page, versions)).problems)
        }
        if (role === 'superAdmin') {
          const create = `/admin/collections/${slug}/create`
          report(create, (await visit(page, create)).problems)
        }
      }
      for (const slug of GLOBALS) {
        const url = `/admin/globals/${slug}`
        const global = await visit(page, url)
        report(url, global.problems)
        write(`- ${global.denied ? '(no access)' : '✓'} global ${slug}`)
      }
      write('- done')
    } finally {
      await context.close()
      await cms.delete({ collection: 'users', id: user.id }).catch(() => {})
    }
  })
}
