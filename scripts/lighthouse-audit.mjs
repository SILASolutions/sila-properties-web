// pnpm audit:lighthouse: Lighthouse on the site's main routes against BLUEPRINT §11's budgets
// (mobile: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO 100), in Playwright's
// Chromium. Needs a running site, a production build for honest numbers: BASE_URL (default
// http://localhost:3000). ROUTES=/,/about and CATEGORIES=seo narrow it (pnpm seo:audit is the
// SEO category alone, M12).
import { chromium } from '@playwright/test'
import lighthouse from 'lighthouse'

const BUDGETS = { performance: 90, accessibility: 95, 'best-practices': 95, seo: 100 }

const base = process.env.BASE_URL || 'http://localhost:3000'
const categories = process.env.CATEGORIES ? process.env.CATEGORIES.split(',') : Object.keys(BUDGETS)
const routes = process.env.ROUTES
  ? process.env.ROUTES.split(',')
  : [
      '/',
      '/about',
      '/services',
      '/services/facilities',
      '/services/advisory',
      '/services/equipment',
      '/services/food',
      '/approach',
      '/people',
      '/clients',
      '/contact',
      '/careers',
      '/insights',
      '/projects',
      '/projects/altimus-mumbai',
      '/privacy',
    ]
const port = 9333
// Vercel's protected previews let CI through with this header (.github/workflows/e2e-preview.yml).
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
const extraHeaders = bypass ? { 'x-vercel-protection-bypass': bypass } : undefined

const browser = await chromium.launch({ args: [`--remote-debugging-port=${port}`] })
let failed = 0
try {
  for (const route of routes) {
    const result = await lighthouse(`${base}${route}`, {
      port,
      onlyCategories: categories,
      logLevel: 'error',
      extraHeaders,
    })
    const lhr = result?.lhr
    if (!lhr) throw new Error(`No Lighthouse result for ${route}`)
    const scores = categories.map((id) => {
      const category = lhr.categories[id]
      const score = Math.round((category?.score ?? 0) * 100)
      const ok = score >= BUDGETS[id]
      if (!ok) failed++
      const missed = ok
        ? []
        : category.auditRefs
            .filter((ref) => ref.weight > 0)
            .map((ref) => lhr.audits[ref.id])
            .filter((audit) => audit && audit.score !== null && audit.score < 0.9)
            .map((audit) => audit.id)
      return `${ok ? '' : '!'}${id} ${score}${missed.length ? ` (${missed.join(', ')})` : ''}`
    })
    console.log(`${route.padEnd(22)} ${scores.join('  ')}`)
  }
} finally {
  await browser.close()
}
if (failed) console.log(`\n${failed} score(s) under budget.`)
process.exit(failed ? 1 : 0)
