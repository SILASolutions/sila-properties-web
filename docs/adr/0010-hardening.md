# ADR-0010: Hardening: accessibility, parity, performance

- **Status:** Proposed. The owner asked to finish M11 (2026-12-01): "carry on, finish M11". The pictures are in `docs/approvals/m11/`.
- **Date:** 2026-12-01
- **Milestone:** M11 (BLUEPRINT §10 and §14)

## Context

M11 checks the build against BLUEPRINT §10's budgets:
- axe with no violations;
- Lighthouse on mobile: performance 90 or more, accessibility 95, best practices 95, SEO 100;
- the home page's initial JS under 180 KB gzip;
- load tests on the forms;
- a security review;
- backups.

ADR-0005 also left visual parity open: a test comparing the pages with `reference/v7`.

## Decisions

### 1. Accessibility (`a11y.e2e`, rewritten for this site)

axe runs on:
- all nineteen routes, at 1920 and 390;
- the cookie banner;
- the kitchen sink in all three themes.

The keyboard tests walk the skip link, the Portfolio dropdown, the phone menu, the enquiry form's select, the team's slider and the Portfolio's tabs.

It found that the blocks the design draws on Deep Burgundy were unreadable on a light ground. On light grounds they now take that ground's colours; on Burgundy each stays as drawn:
- **The home hero's photo** fell behind the section's ground, so the hero now has its own stacking context. It always takes the dark ground's colours.
- **The founders:** names and roles in Burgundy and Terracotta.
- **The thank-you title:** white on Burgundy only.
- **The journey:** the year in Terracotta, and the milestones fading to .65 and .82, which keeps them at 4.5:1 or more.
- **The team's initials tile:** the initials in `--text-3`. They were Champagne on Ivory Stone, at 1.4:1.

**10 of 10 pass.**

### 2. Visual parity (`tests/visual/parity.visual.spec.ts`, `pnpm e2e:visual`)

- **Section data.** The review page's own data (`reference/index.html`, `DATA.D`) says where each section of a desktop export starts and how tall it is.
- **The comparison.** Each section is compared at 1920 with the block or blocks that rebuild it: the difference in height, and the share of pixels that differ once ours is scaled to it.
- **Allowances.** A comparison passes within 2% of the height and 8% of the pixels, unless it carries a measured allowance and a reason.
- **The report** lands in `test-results/parity` (index.html, with every pair of pictures).
- **Phones.** The phone exports carry no section data, so phones stay approved on pictures.

The test led to these fixes at 1920 (phones unchanged):

| Where | Before | After |
|---|---|---|
| The enquiry band, on every page | 1113 (drawn 1080) | 1080, every row within 2 px |
| The page heroes (About, People, Careers) | 25–27 too tall | within 4 px |
| Contact's hero on Burgundy | grey title and slash, 40 short | white title, `--on-dark-2` copy, as drawn |
| The project pages' at a glance, overview, gallery and disclaimer (all six) | 8–32 too tall; icons 23 for 34 | within 0.5% |
| Careers' Why SILA and How we work | 64 and 119 short | exact |
| About's values, SILA Group; People's Work with us | the seeds' 120 for the design's 160 | 160 |
| The founder quote's strip | drawn at the page's top, behind the hero | at its own top edge |

The split heading keeps its title at its copy's foot when the copy is taller, and its button sits 30 under the copy. Items start 85 under a split heading, with their titles 19 under the number.

**Result: 13 of 13 pages pass.** Every section is within 0.6% of the design's height.

The gaps first left open were closed the same day ("fix the open parity gaps"):
- **Splits:** the copy runs beside the whole heading. When it's the taller, the label, title and sub-label sit together at its foot.
- **Figures:** each number 24 under its rule, each label 21 under its number, and Home's at a glance with the design's 140.
- **The statement:** its lines are 100 apart (a photo window no longer pushes its line).
- **The quote:** its lines are 63 apart.
- **The wide photo:** 95 under its heading.
- **The journey:** it ends at its last milestone.
- **The founders:** cards 86 under the title, each 1000 tall.
- **The partners' panel:** 93 under its title.
- **The Portfolio:** a label-less hero's title sits in the label's place, with tabs at 20 and card names at 32.

63 of 87 comparisons meet the default allowance. The others differ only by:
- **photographs:** project renders where the design has its own photography, the gallery's empty export, and the members without a portrait;
- **the open roles' template row.**

### 3. Performance (Lighthouse on a local production build)

**Fixes:**
- The founder quote's strip (above) had become the home page's largest paint: 67 → 93.
- **The brand patterns** are WebP, with the JPEG kept as the `image-set` fallback: 388 KB → 95 KB, a mean difference of one level in 255.
- **Marcellus** is WOFF, every glyph kept: 46 KB → 22 KB. The TTF stays for the share card.
- A preload of the checker pattern was tried and dropped, because it made no measurable difference.

**The last run:**

| Route | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| / | 93 | 100 | 100 | 100 |
| /about | 90 | 100 | 100 | 100 |
| /people | 84 | 100 | 96 | 100 |
| /portfolio | 94 | 100 | 100 | 100 |
| /projects/inner-circle | 86 | 100 | 100 | 100 |
| /careers | 91 | 100 | 100 | 100 |
| /contact | 90 | 100 | 100 | 100 |
| /privacy | 91 | 100 | 100 | 100 |

Local scores move by about ±5 between runs. The server here serves its own media and fonts. The budgets that count are measured on staging, behind Vercel's CDN and Supabase's storage (M9).

People and Inner Circle are held by their first Burgundy section: Lighthouse's simulated network finds the checker background only after the stylesheet.

### 4. The home page's JS: 200 KB gzip (budget 180)

- **The framework:** about 117 KB is Next.js and React's own runtime (72 KB and 45 KB chunks).
- **This site's islands:** motion 13 KB; the consent banner with the form's bot check 18 KB; the analytics loader 10 KB, which loads before consent though it only runs after; and others.

Getting under 180 means loading the analytics loader only after consent, and the enquiry form only when it comes near the screen. That's an engine change, to make with sila-web.

### 5. Security

The session's changes were reviewed against the API and privacy rules:
- the form routing field is public, while its rules and inboxes stay private (an integration test);
- download events accept only allowed names;
- the share card reads only fixed files;
- every new structured-data script is escaped (`ldJson`);
- there are no new endpoints, and no new origins in the CSP;
- the leads export stays sales-only.

`pnpm audit` wasn't run, because it sends the dependency list to the npm registry. CI's dependency checks cover it.

### 6. Load tests and backups

- **The k6 scripts** (`tests/load`) run against staging (M9), as their README says. k6 isn't installed here, and against the dev server their numbers would mean nothing while flooding the dev database with leads.
- **Backups** are Supabase's (daily, and point-in-time on the paid plan), with the restore drill at M9 and M12.

## Checks

- `a11y.e2e`: 10 of 10.
- Parity: 13 of 13 pages.
- The unit suites pass, and lint, types and Prettier pass.
- The production build passes, and Lighthouse's table is above.

## Open items

- **Phones:** no section data, so parity there is by eye.
- **The JS budget:** lazy analytics and enquiry islands (engine, with sila-web).
- **Lighthouse performance** on People and the project pages; measure on staging first.
- **Load tests and the backup drill** on staging (M9).
