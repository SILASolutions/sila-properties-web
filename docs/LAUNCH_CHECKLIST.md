# Launch checklist

> **Template from sila-web, not yet rewritten for SILA Properties.** It's rewritten in M12, launch (BLUEPRINT §12). Until then, read it for the procedures only: its ticks and dates record SILA Solutions’ launch, not this site’s.

BLUEPRINT §14's checklist and M13's budgets, with where each stands. M13 is accepted when every line is done on production and the owner signs off below.

**Status key:**
- ✅ done and checked in this repo;
- 🟡 ready, waiting on the production setup;
- ⬜ the owner's or SILA's to do.

## Budgets (BLUEPRINT §11)

| Budget | Target | Status |
|---|---|---|
| Lighthouse (mobile) | Perf ≥ 90, A11y ≥ 95, Best Practices ≥ 95, SEO 100 | On a local production build (2026-11-06, after ADR-0019): Accessibility 98–100, Best Practices 100 and SEO 100 on all 16 main routes. Performance is 91–97 on 13. The home page, `/services` and a project page sit at 85–90 and move by about ±5 between runs on a busy laptop (the home page measured 79–93 over six runs). Lighthouse loads each page as a first visit, so the preloader runs every time; Site Settings → Motion → Preloader turns it off if the field data asks for it. On staging (2026-11-28, silasolutions.tech-web.site): Accessibility 98–100, Best Practices 100 and SEO 100 on all 16 routes; Performance 94–99 on 15, and the home page 77 on the first run, then 95, 91 and 92. 🟡 Rerun on production: `BASE_URL=https://<domain> pnpm audit:lighthouse` |
| Initial JS on the home page | < 180KB gzip | ✅ 173.9KB on 2026-11-06 (ADR-0015 §1). Next.js also ships 38.7KB of polyfills that only browsers without modules load |
| axe (WCAG 2.2 AA) | No violations | ✅ every route at 1440 and 390, the cookie banner, the kitchen sink in all three themes (`tests/e2e/a11y.e2e.spec.ts`). One exception is accepted: ADR-0003 §1's orange numerals. 🟡 Rerun against production with `PREVIEW_URL` |
| LCP / CLS / INP (p75, field) | < 2.5s / < 0.05 / < 200ms | 🟡 Speed Insights loads on Vercel after consent (ADR-0015 §15). It's on in the staging project and receiving data (2026-11-28); read p75 after launch |
| Load: forms and apply at 50 rps for 2 min | < 1% errors | ✅ On staging (2026-11-28): forms 5,965 requests at 49.7/s, apply 6,001 at 50/s. No errors: every answer was stored (200) or rate-limited (429). p95 235ms and 229ms. Behind Vercel all requests share one address, so almost all were 429s: they measure the request path and the rate limit's row lock, not lead creation at that rate |
| Dependency audit | No high or critical advisory | ✅ in CI (`pnpm audit --prod --audit-level high`) |

## Before launch

| Item | Owner | Status |
|---|---|---|
| All content reviewed by marketing | SILA marketing | ⬜ |
| Rights confirmed for every photo in `reference/assets/img` (client and project buildings especially); generic alt text improved in Media | SILA marketing | ⬜ |
| Privacy, Terms and Cookie policy approved by legal (and the consent banner's words) | SILA counsel | ⬜ |
| The approval screenshots in `docs/approvals/` (including `m13-ux/`: the section markers and the story at wide screens; `m13-cursor/`: the cursor lens, the mosaic under the cursor and the headline rising after a page change; the site icon, `src/app/icon.svg`, ADR-0019 §7; `m14-sideways/`: the pages running left to right, ADR-0021) and the design deviations in ADR-0001 to ADR-0025 approved; approved 2026-11-28 | Owner | ✅ |
| The sideways trial on About decided (ADR-0021): rolled out to every page but home and the policies | Owner | ✅ |
| Each person who will edit the site signed in once and taken their role's tour; the help centre (`/admin/help`) shown to them (ADR-0023) | Owner, with each team | ⬜ |
| The SILA Solutions brand approved on screenshots (`docs/approvals/m16-brand/`: the lock-ups in the nav and footer, the division logos, the branded admin in light and dark, ADR-0025); approved 2026-11-28 | Owner | ✅ |
| The figures confirmed by marketing: square feet managed, professionals, clients, cities, and contract retention (95% or 91%). The brand package and the site differ (ADR-0025 §8) | SILA marketing | ⬜ |
| A web licence for the brand's headline face, 00 Hypertext (Contemporary Type), or a decision to stay with Geist (ADR-0025 §4) | SILA marketing | ⬜ |
| Where the site is served: silagroup.co.in, as the brand standardises, or another address; then `NEXT_PUBLIC_SERVER_URL` (ADR-0025) | SILA IT | ⬜ |
| The visual editor (`/admin/visual/:id`) and the staff-only "Edit this page" bar approved on screenshots (`docs/approvals/m15-visual-editor/`, ADR-0024); approved 2026-11-28 | Owner | ✅ |
| The visual editor's refinements approved on screenshots (`docs/approvals/m17-editor-refinements/`: the section list, History, the list before publishing, the lock, a new page, search and sharing, review notes, the Pages list as pictures, ADR-0027); approved 2026-11-28 | Owner | ✅ |
| Vercel Pro team active; production deploys from the SILA GitHub organisation's repo | SILA IT | ⬜ |
| Production Supabase on a paid plan: daily backups on, PITR add-on considered | SILA IT | ⬜ |
| Supabase Storage buckets made: media (public read), private (never public) | Developer | 🟡 Staging's are made (`sila-media`, `sila-private`); production's with the production project |
| Environment variables set in Vercel, Production and Preview (`.env.example`) | Developer | 🟡 Staging's are set, including `S3_MEDIA_PUBLIC_URL` (ADR-0028); SMTP, Turnstile and Sentry wait for their accounts |
| Storage backup: backup bucket made (private, encrypted, 30-day expiry); GitHub secrets set; first run checked | Developer | 🟡 `.github/workflows/backup-storage.yml`. Its copy step practised on staging (2026-11-28): 716 media files (72 MB) in 53s, checksums matching, and the private bucket readable. The off-site bucket and the GitHub secrets wait for SILA's GitHub repository |
| Vercel Analytics and Speed Insights turned on in the Vercel project | Developer | ✅ On in the staging project (2026-11-28); turn them on again in the production project |
| Sentry project and DSNs; alert rules: new issue, and `alert:email-failed` (`docs/RUNBOOK.md`) | Developer | 🟡 Staging done (2026-11-29): project `silagroup/sila-web`, DSN and environment `staging` on Vercel, both alert rules active. A test error from a dev server (SILA-WEB-1) and one thrown on the live staging site (SILA-WEB-2) arrived, with no IP or user data. Source maps upload on every build, and a live error resolved to its source line (SILA-WEB-3). The jobs queue is watched by the `jobs-queue` cron monitor. Waiting on: the production project's settings at launch (ADR-0030) |
| Uptime monitor on `/api/health`, alerting after two failures | Developer | 🟡 Staging: Sentry's uptime check on silasolutions.tech-web.site/api/health every minute, down after 2 failures (2026-11-29, first checks ok). Again for the production address |
| Turnstile site and secret keys for the production domain | Developer | 🟡 |
| Google Workspace sending account and app password; SPF, DKIM and DMARC on the domain | SILA IT | ⬜ |
| Division routing emails verified: one test lead per division | Sales | ⬜ |
| GA4 and Clarity IDs in Site Settings; events checked in GA4 DebugView with `?ga_debug` | Marketing | ⬜ |
| Redirects from the old site's addresses mapped (Admin → Redirects) | Marketing and developer | ⬜ |
| Admin users created with the right roles; the default admin removed | Super admin | ⬜ |
| Practise a rollback and a database restore on staging (`docs/RUNBOOK.md`) | Developer | ✅ Restore (2026-11-28): staging's `payload` schema dumped in 189s over the session pooler, restored into a scratch database in 9s, and every table count matched. Rollback (2026-11-29, at the owner's go-ahead): `vercel rollback` to the previous deployment took 3s and the live site served it within 18s. `vercel promote` brought the latest back within 13s, and Vercel's automatic production assignment was on again |
| Load tests run on staging (`tests/load/README.md`); results noted here | Developer | ✅ 2026-11-28, under Budgets |
| DNS cut over; HTTPS checked; `pnpm seo:audit` and Google's Rich Results Test on the live site | Developer | 🟡 |
| `NEXT_PUBLIC_SERVER_URL` is the canonical address and the other host redirects to it, so the admin signs in (RUNBOOK, ADR-0019) | Developer | 🟡 Staging: sila-web-delta.vercel.app redirects (308) to silasolutions.tech-web.site (2026-11-28). Again for the production domain |
| Search Console and Bing Webmaster verified; sitemap submitted | Marketing | ⬜ |
| Lighthouse and axe budgets green on production | Developer | 🟡 |

## Sign-off

| | Name | Date |
|---|---|---|
| Owner | | |
| Marketing | | |
| Legal | | |
| IT | | |
