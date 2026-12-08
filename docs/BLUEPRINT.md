# SILA Properties website: technical blueprint

This is how the SILA Properties website is built: **on the same engine as the SILA Solutions website** (`../sila-web`), with the Properties brand, design and content on top. The owner's instruction is to standardise and not rework anything that's already solved: "just do what we have done here, cms and everything".

- **Read with:** `CLAUDE.md` (the rules), `reference/` (the design, the visual source of truth) and `docs/adr/` (decisions as they're made).
- **The engine's origin:** `SILASolutions/sila-web` at commit **`eb4129e`** (main, 2026-11-30). The engine was built and proven there over 18 milestones and 31 decision records (`../sila-web/docs/adr/0001…0031`). When this blueprint says "as in sila-web", read that site's code and ADR for the details.

---

## 0. Principles and decisions

### 0.1 The two layers

| Layer | What it is | Rule |
|---|---|---|
| **Engine** | Everything a website of SILA's needs regardless of brand: CMS, roles and review, visual editor, admin and help, forms and leads, careers, downloads, SEO, analytics and consent, motion and scroll systems, security, monitoring, Google sign-in, CI, deploy, tests | **Copy it from sila-web; keep the same paths, names and behaviour.** Change it only through a decision record, and port engine fixes between the two sites (§15). |
| **Skin** | Brand tokens, fonts, logos, icons, the design's blocks, page content, seeds, the admin's colours and copy | **Build it new for Properties**, from `reference/` and the `sila-properties-brand` skill. |

### 0.2 Locked decisions

1. **Same stack as sila-web, same versions:** Next.js 16.4.5, Payload 3.93.0, React 19.2, TypeScript strict, Tailwind v4, Postgres 17 (Supabase in the cloud), Supabase Storage via `@payloadcms/storage-s3`, Zod 4, Vitest 4, Playwright 1.63, pnpm 12.16.1, Node 24, Vercel (region `bom1`), Sentry 11, `payload-oauth2` 1.0.21.
2. **The engine is copied, not re-implemented** (Phase 0, §3). This repository starts with fresh git history; ADR-0001 records the source commit.
3. **Brand:** the `sila-properties-brand` skill, followed exactly. Partner Serif is never served as a web font until SILA holds a **web** licence from Sudtipos; **Marcellus** (OFL), the face the design's exports are set in, stands in through `--font-display` (owner, 2026-11-30; ADR-0001).
4. **Design:** `reference/v7/` (Round 5, the set `reference/index.html` loads) is the source of truth, with desktop `d-*` (1920 frame) and mobile `m-*` (390 frame) screens. Reproduce it exactly; never invent design. Screens it doesn't cover are built from existing blocks and tokens, and the owner approves them on screenshots. Earlier rounds (`v6/`, `s/`) stay on the owner's computer, git-ignored.
5. **Every word and photo is editable** in the admin and the visual editor.
6. **English only** (as sila-web, ADR-0017), with fields kept localized so a language can be added later.
7. **Namespace kept as `sila`**: cookie, attribute and class names such as `sila-consent`, `data-sila-section` and `sila-ve-*` stay identical, so engine code stays identical between the two sites. Cookies are per-domain, so there's no clash.
8. **The code is in GitHub `SILASolutions/sila-properties-web`** (private). Contributors work in forks, and `main` changes only through reviewed pull requests with CI green (as sila-web `CONTRIBUTING.md`).
9. **Domain:** `silaproperties.co.in` (the brand architecture's address), with a staging address until launch.

### 0.3 Open decisions (ask the owner, by quiz)

Decided on 2026-11-30 (ADR-0001):
- **Partner Serif:** no web licence yet. Marcellus stands in.
- **Engine modules:** insights and search, the project map, gated downloads, sideways pages and snap scrolling stay in code, switched off (Site Settings `snap` off, none in the nav or the seed) until the owner wants them.
- **The page frame widths:** 1920 (desktop) and 390 (mobile); `--k` follows (§4.2).

Still open:
- **Each project's enquiry routing:** which sales team's inbox each project's leads go to.
- **Real figures and RERA numbers.** Brand mock-up numbers are placeholders; never publish them as fact.

---

## 1. System architecture

```
Browser ─► Vercel (bom1) ─► Next.js 16 App Router
                              ├─ (site)/[locale]/…      public pages (static + tag revalidation)
                              ├─ (payload)/admin        Payload admin + visual editor (/admin/visual/:id)
                              ├─ (payload)/api/[...]    Payload REST (GraphQL off)
                              └─ api/*                  forms/submit, careers/apply, download/[id],
                                                         jobs/run, health, og, preview, exit-preview
Payload 3 (embedded) ─► Postgres (Supabase, schema "payload")
                     ─► Supabase Storage (S3 API): public media bucket (photos served from its
                        public address) + private bucket (CVs, gated files, signed 10-min links)
Jobs queue (Payload jobs) ◄─ Vercel Cron GET /api/jobs/run (CRON_SECRET; advisory lock; Sentry monitor)
   └─ sendEmail / notifyLead / notifyApplication / deliverWebhook / closeExpiredJobs
Email ─► Google Workspace SMTP (Mailpit locally)
Sentry (org silagroup, EU region) ◄─ server + lazy browser SDK; alerts; cron + uptime monitors
Google sign-in (payload-oauth2, Workspace domain, existing accounts only) for the admin
Cloudflare Turnstile + honeypot + DB rate limit on public forms
GA4 + Clarity + Vercel Analytics/Speed Insights — only after cookie consent
```

**Caching:** pages are static and revalidated by tag (`collection:<slug>`, `doc:<slug>:<id>`, `global:<slug>`) from the revalidate hook every collection and global gets. Writes made outside Next.js (scripts, the seed) call `POST /api/site/revalidate`.

---

## 2. Repository structure (identical to sila-web's)

```
.github/            ci.yml, request-review.yml, backup-storage.yml, e2e-preview.yml, pull_request_template.md
.husky/             pre-commit (lint-staged), commit-msg (commitlint)
docs/               BLUEPRINT.md (this), RUNBOOK.md, ADMIN_GUIDE.md, LAUNCH_CHECKLIST.md, adr/, legal/, approvals/
public/             brand/ (Properties lock-ups, symbol), admin-icons/ (the brand's 24 icons), admin-help/,
                    block-thumbnails/, fonts/ (admin fonts), samples/
reference/          the Properties design (read-only): index.html review page, v7/ (d-* desktop, m-* mobile)
scripts/            block-thumbnails.mjs, help-screenshots.ts, lighthouse-audit.mjs
src/app/            (site)/[locale]/ public routes · (payload)/ admin + REST · api/ custom routes · robots, sitemap, manifest, icons
src/blocks/         one folder per block + shared parts (RenderBlocks, BlockHeader, BlockTitle, Cta, section-props, …)
src/design/         tokens.css, globals.css, base.css, typography.css, primitives/, chrome/, fonts/, brand.ts, accent
src/motion/         tiers, shared rAF loop, reveals, veil, preloader, canvases (as the design needs)
src/scroll/         snap scroller, sideways pages, nav state, scroll spy (as the design needs)
src/payload/        payload.config.ts, plugins.ts, site-hooks-plugin.ts, storage.ts, email.ts, jobs.ts,
                    access/, auth/, collections/, globals/, fields/, hooks/, forms/, search/, endpoints/, admin-components/
src/visual-editor/  the on-page editor, staff bar, bridge
src/lib/            env, cms caching, links, forms, careers, downloads, seo, rate limit, turnstile, cron, sentry options
src/analytics/      Analytics, track(), consent store
src/seed/           the seed mechanism (run.ts, to-input.ts, lexical.ts) + Properties content
src/migrations/     Properties' own migrations (a fresh baseline; §3.4)
tests/              int/, e2e/, visual/, load/, fixtures/
```

Each folder's role is identical to sila-web's. `../sila-web` is the worked example.

---

## 3. Phase 0: bootstrap the engine (M0)

Goal: a running Properties repository with the whole engine, nothing Solutions-specific, CI green, and an empty Properties skin, ready for the design. **Do it in this order.**

### 3.1 Copy the engine without touching this folder's own files

Never extract over this folder directly: sila-web's archive contains `reference/`, `docs/` and `CLAUDE.md`, which would overwrite this project's.

```bash
cd C:/Users/shivam.thakur/Projects
rm -rf _engine && mkdir _engine
git -C sila-web archive --format=tar eb4129e | tar -x -C _engine
```

Copy into `sila-properties-web/` **everything from `_engine` except**:
- `reference/`, `review/`
- `docs/` (except `docs/RUNBOOK.md`, `docs/ADMIN_GUIDE.md`, `docs/LAUNCH_CHECKLIST.md` and `docs/legal/README.md`, copied in as templates to rewrite)
- `CLAUDE.md`, `ONBOARDING.md`, `README.md`, `AGENTS.md`, `Dockerfile`
- `src/migrations/` (Properties gets its own baseline, §3.4)
- `public/brand/`, `public/admin-help/`, `public/block-thumbnails/`, `public/media/`
- `src/seed/brand-photos/`
- `tests/visual/` (rebuilt against this design in M5)

Keep the `CONTRIBUTING.md` and `.github/` copies; change their wording from "SILA Solutions website" to "SILA Properties website". Then `rm -rf _engine`.

### 3.2 Rename the project

- `package.json`: `name: sila-properties-web`. Leave versions unchanged.
- `docker-compose.yml`: database `sila_properties` (a separate database from sila-web's when both run). Use the same ports only if sila-web's containers are stopped; otherwise map Postgres to **5433** and Mailpit to **1026/8026**, and say so in `.env.example`.
- `.env.example`: the same keys. Update the comments: buckets `silap-media` and `silap-private`, dev port **3010**.
- `vercel.json`: unchanged (bom1, `pnpm migrate && pnpm build`, cron `/api/jobs/run`).
- `playwright.config.ts`: the dev server port for tests is **3110**.
- `.github/workflows/request-review.yml`: unchanged (the reviewer is the same maintainer).

### 3.3 Remove the Solutions-specific code, keeping everything compiling

**Remove these blocks** (folders, their `RenderBlocks` entries, their `Pages` `layout.blocks` entries, kitchen-sink and `samples.ts` entries, and their tests). They're tied to Solutions' reference design or business:
- `HeroSitesGrid`, `HeroMosaic`, `HorizontalStory` (and `scroll/StoryPanel.tsx`, `story-offsets.ts`, `story.css`)
- `FeatureFM360`, `Model4M`, `OutputModel`, `OptionCards`, `Cycle`, `StepPath`, `CitiesStrip`
- `CountedFigures`, `ClientGroups`, `ProjectDirectory` (with `project-map.ts`)
- `DivisionCards`, `ServiceRows`, `Values`, `GroupedServices`, `Footprint`
- `src/motion/diagrams/*`

**Keep these generic blocks** (restyled in M1/M5):
- `HeroField`, `Split`, `Intro`, `TileImage`, `ImagePair` (`pictures`), `RichText`
- `StatGroups`, `FigureGrid`, `NumberedList`, `RowList`, `ItemGrid`, `Timeline`, `LeadersSlider`
- `InsightsGrid`, `JobsList`, `DownloadsList`, `CTABand`, `EnquiryBand`, `ContactBlock`, `CareersBand`, `CareersApply`

**Keep only if the design uses them,** otherwise delete them with their CSS and tests:
- `src/motion/halftone/*`, `Field`, `Lens`, `TileMosaic`, `PageVeil`'s halftone patterns. They're the Solutions design language.
- Keep always: `tier.ts`, `MotionProvider`, `MotionInit`, `loop.ts`, `RevealObserver`, `count-up.ts`, `LoopTakeover`, `motion-scope.ts`, `tokens.ts`.

**Remove the Solutions-only behaviour:**
- `src/lib/seo/legacy-hash.ts`, and `page-ld.ts` `legacyRoutes`;
- the `RETIRED` `/hi` redirects in `src/proxy.ts`;
- `src/lib/opening-pattern.ts`'s `heroSitesGrid` rule.

**Make the brand values neutral** for M1 to fill in:
- `src/design/tokens.css` (values), `brand.ts`, `primitives/DivisionMark.tsx`, `Wordmark.tsx`;
- `custom.scss`'s palette mapping, `AdminBrand.tsx`;
- `visual-editor/icon-names.ts` and `Icon.tsx` (switch to the Properties icon set);
- `src/payload/auth/google-messages.ts` copy;
- `src/app/icon.svg`, `apple-icon.png`, `favicon.ico` (the Properties copper square symbol);
- `src/app/api/og` colours.

**Schema defaults and options** (`globals/chrome.ts`, `globals/settings.ts`, `collections/company.ts`): replace every Solutions default (the Services dropdown, "SILA Solutions", the division marks, Stats groups, social links, footer tagline) with Properties defaults, or blank. The company name comes only from Site Settings and the logo files, never from code.

**Seeds:** delete Solutions content from `src/seed/*` and every `src/blocks/*/seed.ts` value. Keep the mechanism: `run.ts`, `to-input.ts`, `lexical.ts`, `legal-markdown.ts`, `images.ts` (adapted to `reference/` photos).

**Tests that assert Solutions content** (values such as "450M+", Solutions page lists) are rewritten as their blocks get Properties seeds, not deleted.

### 3.4 A fresh migration baseline

Delete the copied migrations (already excluded in §3.1). After §3.3 compiles, run:
```bash
pnpm payload generate:types
pnpm payload migrate:create initial
```
Then add ``await db.execute(sql`CREATE SCHEMA IF NOT EXISTS "payload";`)`` at the top of its `up()`, as sila-web's first migration does: Drizzle doesn't create the schema, so on a fresh database the migration fails without it (§16). Commit both. Each schema change after that gets its own migration (named after the milestone, e.g. `m3_projects`).

### 3.5 Prove it works

```bash
docker compose up -d
pnpm install
pnpm typecheck && pnpm lint && pnpm test
pnpm test:int
pnpm dev -p 3010
```
Then sign in to the admin (the first user becomes super admin), make one page from the remaining blocks, and open it in the visual editor.

### 3.6 GitHub, CI and the decision log

- Create `SILASolutions/sila-properties-web` (private), push `main`, and turn on forking and fork PR workflows as on sila-web.
- CI must pass on the first pull request.
- Write **ADR-0001 "Engine adopted from sila-web at eb4129e"**: what was kept, removed and renamed, and that sila-web's ADR-0001…0031 explain the engine. Properties' ADRs number from 0001 in this repository.

**M0 is done when** CI is green, the admin and visual editor work locally, no Solutions name, logo, colour or content remains (`grep -ri "solutions\|ifm\|fm360\|division mark"` shows only intended hits), and ADR-0001 is written.

---

## 4. Design system (M1)

### 4.1 Start with a design inventory

Before writing CSS, write `docs/DESIGN_INVENTORY.md` from `reference/` (open `reference/index.html` in a browser and read `v7/`). It lists:
- **Every page and state:** Home, About, People (and the founders panel `founders-open`), Portfolio (filter states `pf-*-all`, `city`, `second`, `work`), the project pages `ic`, `lg`, `nk`, `sh`, `tc`, `tw` with their galleries `gal-*`, Careers, Contact, the enquiry form and its sent state, the disclaimer, the navigation per section (`nav-*`), the mobile nav and the footer.
- **Each page's sections,** top to bottom, desktop and mobile. Give each a name, the block it maps to (§7) and its ground colour.
- **Measurements:** the frame widths, margins, gutters, type sizes, line heights, letter spacing, colours (sampled), image ratios and spacing scale.
- **Interactions** the screens imply (menus, filters, sliders, galleries, form states). Ask the owner where unclear.

### 4.2 Tokens (`src/design/tokens.css`): engine names, Properties values

The engine keeps the mechanism: tokens on `:root`, Tailwind `@theme inline` cleared to these tokens only, and `--spacing: var(--k)`, so `mt-150` means 150 frame px. Set these for Properties:

| Purpose | Token (new names) | Properties value |
|---|---|---|
| Deep Burgundy (anchor, text on light, dark ground) | `--burgundy` | `#2E0200` |
| Terracotta (secondary dark, labels) | `--terracotta` | `#701F1E` |
| Fired Clay (accent ≤5%: square markers, rules, one number) | `--clay` | `#D97843` |
| Champagne (stat panels, secondary text on dark) | `--champagne` | `#C8B7A5` |
| Ivory Stone (light panels, pills, hairlines) | `--ivory` | `#E0DCD4` |
| Limestone (default page ground) | `--limestone` | `#F7F6F2` |
| White (text on dark) | `--white` | `#FFFFFF` |
| Gradient stops (only on the square and the line) | `--grad-1`, `--grad-2`, `--grad-3` | `#270200`, `#701F1E`, `#D97843`, plus `#A34A30` for charts |
| Display font | `--font-display` | `Marcellus` (self-hosted OFL; the design's exports are set in it), with `"Partner Serif Light"` added only once a web licence exists |
| Body font | `--sans` | Geist 300/400/500 (`next/font/local`, `src/design/fonts/`) |
| Frame unit | `--k` | `min(100vw / 1920, …)`, and `min(100vw/390, …)` at ≤760px (§0.3). |
| Easing | `--ease` | Keep `cubic-bezier(.2,.75,.1,1)` unless the design's motion says otherwise |

- Rename the engine's token *uses* in one sweep (`--ink` → `--burgundy`, `--cotton` → `--limestone`, and so on), and update `design-rules.test.ts` to the new token list.
- Add the sampled tints the design needs to the same file, never inline. Record each new token in an ADR.

### 4.3 Themes

The engine's section themes (`cotton`, `ink`, `navy`) become the design's grounds. Probable set:
- **light:** `limestone` (default), `ivory`, `champagne`;
- **dark:** `burgundy`, `terracotta`.

Confirm the set from the inventory. Update:
- `section-settings.ts` theme options;
- `base.css` theme classes (`.dark` handles the light-on-dark text);
- the kitchen sink.

Every block must render correctly in every theme.

### 4.4 Typography

- **`typography.css`:** port the design's scale as classes, in the same naming style as the engine (`.t<size>` display, `.b<size>` body, `.lbl`, `.cap`, `.lede`).
- **Display text:**
  - Marcellus (later Partner Serif Light), upper case, leading about 0.9.
  - **Emphasis switches one word to the Regular weight**, never bold, italic or colour. Port this as an `<em>` or `HeadlineText` emphasis syntax: `*word*` in a field becomes Regular.
  - Numbers use `font-variant-numeric: lining-nums`.
  - The ₹ sign comes from Geist (a font-stack or `unicode-range` fallback).
  - The square bullet ■ is drawn as a Fired Clay square element, never a glyph.
- **Body:** Geist Light for leads, Regular for body, Medium for labels; sentence case.
- **The orange-punctuation logic** (`accent.ts`, `OneAccent.tsx`) is a Solutions brand device. Remove it unless the design shows an equivalent accent. Properties' accent is the Fired Clay square and the gradient line.

### 4.5 Brand assets and primitives

- **Logos:** convert the skill's supplied SVG lock-ups (`assets/logos/svg/`: `lockup-main`, `lockup-stacked`, `lockup-horizontal`, `sila-wordmark`, `symbol`) into `public/brand/*.svg` with an `id="mark"` symbol, keeping their shapes.
  - Burgundy parts read `currentColor` (so they're burgundy on light grounds and white on dark).
  - Gradient parts keep the signature gradient.
  - **Never redraw or retype them.**
  - `Wordmark.tsx` gets the Properties variants. Use `DivisionMark.tsx`'s pattern for project logos if the design shows them.
- **The symbol:** the copper gradient square, never rotated, rounded, outlined or recoloured. It keeps clear space equal to its own width.
- **Graphic devices,** as primitives:
  - `GradientLine` (the thin signature-gradient bar);
  - `VisionIntoPlace` (an outline square, a gradient line, then the filled square: timelines and journeys);
  - `SquareMarker` (the Fired Clay ■);
  - `Pill` (Ivory Stone, **4 px radius, the only rounded corner allowed**);
  - square-cornered `Button` variants from the design.
- **Patterns:** `pattern-checker-burgundy.jpg`, `pattern-maze-ivory.jpg`, `pattern-lattice-champagne.jpg`. Use them as section backgrounds at full bleed, never behind dense text.
- **Icons:** the brand's 24 filled icons from the skill's `assets/icons/{burgundy,white,fired-clay}`, as SVG where available. Never another set; never emoji.
- **Chrome** (`src/design/chrome/`): rebuild the nav (desktop states per `nav-*`, the mobile menu from `nav-mobile`) and the footer from the design. The consent banner and staff bar keep the engine logic, restyled.

**M1 is done when:**
- the kitchen sink shows every primitive and token in every theme at both frames;
- the nav and footer match the reference within the parity allowance;
- the owner approves the screenshots (`docs/approvals/m1/`).

---

## 5. Motion and scroll (M2)

- **The engine stays as it is:**
  - every effect reads `useMotion()` tiers (`full | lite | off`), and the `off` tier shows final states;
  - one shared rAF loop (`loop.ts`);
  - effects pause off-screen and when the tab is hidden;
  - every listener and observer is cleaned up;
  - no canvas work on the server;
  - `?still` and reduced motion turn everything off.
- **Build only the motion the design shows:** reveals, image reveals, sliders, gallery transitions, page transitions, the menu opening. Copy the matching engine pieces from sila-web; write new ones in the same style, in `src/motion/`.
- **Scroll:** decide per the design.
  - If pages scroll normally, set Site Settings `snap` off and remove the sideways-page option.
  - Otherwise keep `SnapScroller` and `useSnap()`. In that case every block renders inside `<Section>` with `data-snap`, and things that scroll themselves carry `data-snap-ignore`.
- **Proven rules** (sila-web ADR-0020, ADR-0026, ADR-0029):
  - nothing that holds text keeps a GPU layer at rest;
  - canvases redraw only what changed;
  - looping CSS animations run near the screen only (`LoopTakeover`);
  - cursor effects over many elements are drawn on one canvas.

---

## 6. CMS content model (M3)

### 6.1 Kept as they are (engine)

| Kind | Slugs |
|---|---|
| **Collections** | `pages` (blocks, drafts, autosave, scheduling, SEO tab, nested pages), `media` (required alt; sizes 300/390/768/1440/2016 WebP plus og 1200×630; no SVG; can't delete in use), `private-files`, `download-files`, `downloads`, `users`, `audit-logs`, `webhooks`, `review-notes`, `stats`, `people`, `milestones`, `jobs`, `applications`, `leads` |
| **Plugin collections** | `redirects`, `forms`, `form-submissions`, `search`, plus Payload's jobs, locks and kv |
| **Globals** | `header`, `footer`, `site-settings`, `ui-strings`, `module-strings`, `cookie-consent` (`announcement-bar` optional) |
| **Workflow** | `withReview` / `withGlobalReview`: drafts, review status and note, submit for review, scheduled publishing |
| **Hooks** | audit and revalidate on everything (`siteHooksPlugin`, registered last) |
| **Access and roles** | `roles.ts` (superAdmin, publisher, editor, hr, sales) and `contentAccess()`; editors never publish (four layers, §8) |

### 6.2 Adapted for real estate

- **`projects`: the core of this site.** Start from the engine's Projects and add what the design shows:
  - `name`, `slug` (`docSlugField('name')`), `status` (upcoming / under construction / ready / completed), `type` (residential / commercial / mixed-use), `category` for the Portfolio filters (city homes, second homes, workplaces: confirm from `pf-*`);
  - location: `city`, `micromarket`, `address`, `geo{lat,lng}`;
  - `rera` (registration numbers per phase, the state RERA website, a QR image);
  - `configurations[]`: typology, carpet area range, price range (optional, or "on request"), floor plan media;
  - `amenities[]` (brand icon plus label), `highlights[]`, `specifications[]` (groups of items), `connectivity[]` (place plus distance or time);
  - `gallery[]` (media with captions, a category), `heroImage`, `logo`, `brochure` (→ downloads, gated or not), `possessionDate` (plain text), `architect` and other partners;
  - `enquiry` routing (emails, the sales team), `disclaimer` override, `metaGroup`, `featured`, `order`.
  - It's drafts-enabled with `withReview` and `contentAccess()`.
- **`divisions` becomes `verticals`, only if the design groups projects by business line** (residential, commercial). Otherwise delete it, and remove the `divisions` relations and editor scoping from the other collections.
- **`leads`:** keep the engine. Add `project` (relation), `interest` (configuration and budget, from the form), and `visit` (preferred date and time for site visits). Routing goes by project.
- **`people`:** the leadership and team (`team-*`, `founders-open`), plus `group` options from the design.
- **`stats`:** the same mechanism (`{{stat:key}}`, `statRef`). Group options for Properties: delivered, under development, sq ft, families.
- **`site-settings`:** add the default RERA disclaimer text and the corporate contacts.

### 6.3 New, only if the design needs them

- `site-visits`: only if visits need their own pipeline. Otherwise they're a lead `source` with the visit fields. Default: leads.
- `testimonials`, `press`, or `insights` (the engine's): only if screens show them.

**Rules:**
- Every collection gets `withReview` where content is public.
- Every image field has required, localized alt text.
- Figures come from Stats.
- Keep each global under ~100 localized fields (split as `module-strings` did).
- Slugged collections use `docSlugField`.
- Generate types and a migration for every change.

---

## 7. Block catalogue (M4–M5)

**Kept from the engine** (restyled to the design):
- `HeroField` (the inner-page hero; rename its pattern options to the Properties patterns)
- `Split`, `Intro`, `ImagePair`, `TileImage` (if the design uses a tiled image), `RichText`
- `StatGroups`, `FigureGrid`, `NumberedList`, `RowList`, `ItemGrid`, `Timeline`, `LeadersSlider`
- `JobsList`, `CareersBand`, `CareersApply`, `DownloadsList`, `CTABand`, `EnquiryBand`, `ContactBlock`
- `InsightsGrid` (only if used)

**New blocks, derived from the design** (names are proposals; the inventory, §4.1, decides):

| Block | Where in the design | Purpose |
|---|---|---|
| `HomeHero` | `d-home-1` / `m-home-1` | Home opening: full-bleed photo or film, display headline with Regular emphasis, gradient line, CTA |
| `ProjectsShowcase` | home sections | Featured projects from `projects` (cards or a slider) |
| `PortfolioGrid` | `pf-*` | All projects with filter tabs (all, city, second homes, work) kept in the URL, like the engine's ProjectDirectory filters |
| `ProjectHero` | `d-ic-1`, `d-lg-1`, … | A project's opening: logo, name, location, status, RERA line |
| `ProjectOverview` | project screens | Description plus key facts (configurations, area, possession) |
| `ProjectGallery` | `gal-*` | Gallery with categories and a full-screen viewer (keyboard and swipe; `data-snap-ignore`) |
| `Configurations` | project screens | Typologies, areas, floor plans (lightbox), "price on request" |
| `Amenities` | project screens | Icon grid from the brand's 24 icons |
| `LocationMap` | project screens | Map or connectivity list (static image or embed; no third party before consent) |
| `ProjectEnquiry` | `form`, `d-sent` | "Register your interest", a site-visit request with the project preselected, and the sent state |
| `TeamGrid` / `Founders` | `d-people-*`, `founders-open` | Founders with an open panel; team grid |
| `Disclaimer` | `disclaimer` | The RERA and legal disclaimer band (text from Site Settings or a project override) |
| `QuoteBand` / `VisionIntoPlace` | if present | The brand's quote panel and journey device |

Every block, new or kept, follows the engine's per-block convention (`CLAUDE.md` "How to add a block"):
- `config.ts` with `sectionSettingsWith`;
- a server `Component.tsx`, with a lazy `Component.client.tsx` for interaction;
- a `seed.ts` with reference content;
- a test that renders the seed, checks the heading level and finds no literal text;
- an entry in the kitchen sink in every theme;
- a thumbnail (`pnpm thumbnails`);
- types and a migration.

**Pages, assembled from blocks** (seed in `src/seed/pages/`):
- Home, About, People, Portfolio, Careers, Contact
- one page per project (`ic`, `lg`, `nk`, `sh`, `tc`, `tw`): project routes `/projects/[slug]` rendered from the project record plus optional blocks
- Privacy, Terms, Cookies, Disclaimer

---

## 8. Roles, workflow and governance (engine, unchanged)

- **Roles:** super admin (everything), publisher (publish, schedule, restore), editor (drafts and submit for review only; never publishes), HR (jobs and applications), sales (leads and forms).
- **Editors never publish, in four layers** (as sila-web ADR-0006, ADR-0019):
  1. access functions refuse `_status: published`;
  2. `beforeOperation` forces drafts;
  3. `beforeChange` `guardPublish` throws;
  4. int and e2e tests prove it.
- **Review:** "Submit for review" emails every active publisher. Publishers publish or ask for changes. Review notes are pinned per section in the visual editor.
- **Audit log:** every create, update, publish, delete, login, logout and export, with changed field names and IP. Never values.
- **Admin:** the dashboard (welcome, work queue, admin map), the help centre (`/admin/help`), guided tours per role, the Help panel. Rewrite the guide copy for Properties and retake the pictures with `pnpm help:screenshots`.
- **Visual editor** (`/admin/visual/:id`): words, photos and sections changed on the page; autosaved drafts; history; discard; review notes; the lock; new pages from layouts; the staff-only "Edit this page" bar. Re-point `layouts.ts` to Properties' starting layouts.
- **Google sign-in:** Workspace accounts with an existing admin account only, passwords kept (ADR-0031).

---

## 9. Business modules (engine, adapted)

**Leads (M6):**
- `POST /api/forms/submit` checks, in order: the rate limit (5 per 10 minutes per IP, in the database), the honeypot, Zod (shared rules with the browser), then Turnstile.
- It records the lead with first-touch attribution (cookie `sila-first-touch`, 90 days), then queues the team email and the auto-reply.
- For Properties:
  - the project is preselected through `?project=` (like the engine's `?division=`);
  - routing goes to the project's sales emails;
  - the site-visit fields;
  - the "sent" state from `d-sent` and `m-sent`;
  - every enquiry form carries the consent box, as the engine's do.
- Brochures can be gated (the engine's downloads: a 10-minute signed link after the form).

**Careers (M7):** the engine's jobs, applications, the CV checks (PDF or DOCX, ≤5 MB, magic bytes), private storage, the hiring pipeline, JobPosting data and the closing dates.

**Search and insights:** only if the owner wants them (§0.3).

**SEO and structured data (M8):**
- The engine's single `docMetadata`, `seoFields` and the SEO check, robots, sitemap, the OG images (`/api/og`, Properties colours), redirects (308).
- Add structured data: `RealEstateAgent`/`Organization` for the company, `Residence`/`Place` with `geo` per project, and BreadcrumbList.
- Show each project's RERA number on its page and in its metadata where the law requires.

**Analytics and consent:** the engine's banner (copy from the `cookie-consent` global). GA4, Clarity and Vercel Analytics load only after consent. `track()` events: `lead_submit`, `apply_submit`, `download`, `cta_click`. Add `visit_request` and `brochure_download`.

---

## 10. Security, privacy and quality (engine, unchanged)

- **Headers and CSP** (`next.config.ts`): the production CSP allows self, Turnstile, GA/GTM, Clarity, Sentry ingest and the media bucket's origin. The admin's CSP allows unsafe-eval and jsDelivr. Also HSTS, nosniff, SAMEORIGIN, Referrer-Policy, Permissions-Policy and COOP.
- **API:** `no-store` on `/api/*` except og and media. GraphQL off. CORS and CSRF only for the site's own origins.
- **Privacy:**
  - no personal data in logs, Sentry (`sentry-options.ts`: no user, cookies, headers, bodies or query strings) or analytics;
  - Sentry project IP scrubbing on;
  - CVs only in `private-files`;
  - no SVG uploads.
- **Budgets:**
  - Lighthouse mobile: performance ≥ 90, accessibility ≥ 95, best practices ≥ 95, SEO 100;
  - home page initial JS < 180 KB gzip;
  - axe: no violations;
  - field data: LCP < 2.5 s, CLS < 0.05, INP < 200 ms;
  - load: 50 requests per second for 2 minutes on the forms with < 1% errors.

---

## 11. Accounts and infrastructure (M9: staging)

> **Superseded by ADR-0011 (2026-12-07):** SILA Properties runs on Azure (Container Apps, Database for PostgreSQL, Blob Storage, Key Vault; Central India), with CI/CD on Azure Pipelines and the code on GitHub. The Vercel, Supabase and Cloudflare R2 rows below no longer apply; Google sign-in and email (Google Workspace), Turnstile and Sentry still do. `docs/RUNBOOK.md` has the Azure setup.

Create these with the owner, one by one. Secrets go into `.env.staging.local` (never chat or commits); agents read them from there without printing them.

| Service | What to create | Notes |
|---|---|---|
| **GitHub** | `SILASolutions/sila-properties-web` (private); forking and fork-PR workflows on (no write tokens or secrets); `request-review.yml` | As sila-web |
| **Supabase** | Project `sila-properties` in Mumbai (ap-south-1). Buckets `silap-media` (public) and `silap-private` (private). S3 access keys. | Runtime and migrations on the **transaction pooler (6543)**; long jobs (the seed) on the **session pooler (5432)**. Never Supabase client libraries or keys in the browser. |
| **Vercel** | Project `sila-properties-web`: framework Next.js, region `bom1`, Node 24, build `pnpm migrate && pnpm build`, cron `/api/jobs/run` | Hobby runs the cron daily, so the jobs monitor gets an hour's margin. Pro runs it every minute. A `.vercelignore` like sila-web's; keep `tests/`. |
| **Environment (Vercel Production)** | `DATABASE_URL`, `PAYLOAD_SECRET`, `PREVIEW_SECRET`, `CRON_SECRET`; `S3_*` plus `S3_MEDIA_PUBLIC_URL`; `SMTP_*`; Turnstile keys; `GOOGLE_*`; `SENTRY_*` plus `NEXT_PUBLIC_SENTRY_ENVIRONMENT=staging` | The `NEXT_PUBLIC_*` DSN needs `--type config` in the Vercel CLI |
| **Sentry** | A project `sila-properties-web` in org `silagroup` (EU); IP scrubbing on; the two alert rules (new issue; `alert:email-failed`); an uptime check on `/api/health`; a `jobs-queue` cron monitor; an org token for source maps | `sentry token create` needs one interactive re-authorisation |
| **Google sign-in** | A second OAuth client in the "SILA website" Google Cloud project (Internal), with redirect URIs `https://<site>/api/users/oauth/google/callback` and `http://localhost:3010/…` | `GOOGLE_WORKSPACE_DOMAIN=silagroup.co.in` |
| **Cloudflare** | A Turnstile widget for the staging and production hostnames; R2 bucket `silap-backups` (30-day lifecycle) | R2 needs a card on file |
| **Email** | The Google Workspace sending account and an app password; SPF, DKIM and DMARC on the domain | Mailpit locally |
| **Domain** | `silaproperties.co.in`; the other host redirects (308) to the canonical one | The admin works only at the canonical address (CSRF) |

---

## 12. Deploy and operations (from sila-web's RUNBOOK)

> **On Azure (ADR-0011):** releases, migrations and the seed run in Azure Pipelines; roll back by pointing the Container App at the previous image; restore from Postgres's point-in-time restore and Blob Storage's versions. The Azure sections of `docs/RUNBOOK.md` replace steps 1-4 below.

1. **Migrations and the seed** run from a computer with `.env.staging.local`, through a helper that loads it, with **`PAYLOAD_DISABLE_PUSH=1`** (otherwise a dev push leaves a `dev` marker that stops the next deploy's migrate).
2. **`vercel deploy --prod`**, then refresh the cache: `POST /api/site/revalidate` with the `CRON_SECRET` bearer. The data cache outlives deploys.
3. **Roll back:** `vercel rollback <url>`, then `vercel promote <fixed url>` to turn automatic production assignment back on.
4. **Restore the database:** `pg_dump` / `pg_restore` (practise into a scratch database). Restore files from the R2 backup.
5. **Rotate secrets:** the RUNBOOK table: `DATABASE_URL`, `PAYLOAD_SECRET`, `CRON_SECRET`, `PREVIEW_SECRET`, S3 keys, `SMTP_PASS`, Turnstile, `GOOGLE_CLIENT_SECRET`, `SENTRY_AUTH_TOKEN`.
6. **Practise before launch:** a rollback drill, a restore drill, a storage backup copy, load tests and Lighthouse. Record each in `docs/LAUNCH_CHECKLIST.md`.

Rewrite `docs/RUNBOOK.md`, `docs/ADMIN_GUIDE.md` and `docs/LAUNCH_CHECKLIST.md` (copied in Phase 0) for Properties.

---

## 13. Testing and CI (engine, unchanged)

- **Unit** (`pnpm test`, jsdom): one test per block, design rules, lib, motion, payload, seed and the visual editor.
- **Integration** (`pnpm test:int`, real Postgres, seeded first): API visibility, workflow (editors never publish; scheduled publish; restore), forms, careers (private CVs), hardening (the concurrent rate limit, the jobs lock, CV fuzzing), media in use, the seed's idempotence.
- **End to end** (`pnpm e2e`, Playwright): smoke, kitchen sink, every block in every theme, pages, CMS flows, admin and help, the visual editor, leads (Mailpit), careers, redirects, SEO and consent, accessibility (axe), motion and idle.
- **Visual parity** (`pnpm e2e:visual`): each section screenshotted at the desktop frame and at 390, compared with the matching `reference/v7/d-*` and `m-*` images, with listed, reasoned deviations. The owner approves screenshots per milestone in `docs/approvals/`.
- **CI** (`.github/workflows/ci.yml`): install, `next typegen && tsc`, lint, format check, `pnpm audit --prod --audit-level high`, unit tests, migrate, **seed**, integration tests, build.

---

## 14. Milestones

Each milestone:
- read this blueprint's section;
- propose a short plan, by quiz if anything is ambiguous;
- build in small Conventional Commits on a branch;
- `pnpm lint && pnpm typecheck && pnpm test` plus the relevant int, e2e and visual tests;
- write the ADR;
- get the owner's screenshot approval;
- open a PR; CI green; the owner merges.

| # | Milestone | Done when |
|---|---|---|
| **M0** | Engine bootstrap (§3) | CI green; admin and visual editor work; nothing from Solutions left; ADR-0001 |
| **M1** | Design inventory and design system (§4) | `DESIGN_INVENTORY.md`; tokens, fonts, logos, primitives, nav, footer and mobile menu matching the reference; kitchen sink in every theme; approved |
| **M2** | Motion and scroll (§5) | Every effect the design shows works in all tiers, `off` shows final states, nothing runs at rest; tests |
| **M3** | Content model (§6) | Projects, leads and people adapted, any new collections, migrations, access tests, seed records |
| **M4** | Blocks, part 1: kept blocks restyled | Every kept block in every theme, matching the reference where used; tests and thumbnails |
| **M5** | Blocks, part 2: the design's new blocks, plus page seeds and parity | Every page in `reference/v7` rebuilt from the CMS at both frames, within the parity allowance; approved |
| **M6** | Leads, enquiries and site visits (§9) | Forms end to end with Mailpit, routing per project, spam gates, consent, gated brochures, the sent state |
| **M7** | Careers | Jobs, apply with CV, pipeline, JobPosting, closing |
| **M8** | SEO, analytics and consent | Metadata, structured data per page and project, RERA display, sitemap and robots, consent gating, events |
| **M9** | Staging (§11, §12) | Deployed; photos from the bucket; Sentry, uptime, jobs monitor, Google sign-in, Turnstile; drills done |
| **M10** | Admin polish | Help guides and tours rewritten for Properties, pictures retaken, dashboard copy, visual editor layouts |
| **M11** | Hardening | Lighthouse and axe budgets, load tests, security review, backups |
| **M12** | Launch | Content, legal and RERA sign-off; domain; email; Vercel Pro; paid Supabase; launch checklist ticked |

---

## 15. Keeping the two sites standard

- **The same paths for engine files** in both repositories. An engine fix made in one site is ported to the other:
  ```bash
  git remote add solutions https://github.com/SILASolutions/sila-web.git
  git fetch solutions
  git cherry-pick <sha>
  ```
  The histories are unrelated, but cherry-pick still applies the change. Resolve skin conflicts by hand.
- **Engine-only commits:** keep engine changes in their own commits, scope `engine` (e.g. `fix(engine): …`), so they port cleanly. The PR template asks "Engine change? Port it to the sister site."
- **Versions** of Next, Payload, Sentry and the plugins move together on both sites, in one upgrade PR per site.
- **Decision records:** an engine decision made here gets an ADR here, plus a note in sila-web, and the other way round.

---

## 16. Traps already found (don't repeat them)

1. **Storage columns:** the S3 plugin adds `_objectKey` and `prefix` only when S3 is configured, so set `alwaysInsertFields: true` (sila-web ADR, migration m18).
2. **Photos through Payload's file route on Vercel** took 30–50 s each. Set `S3_MEDIA_PUBLIC_URL`, so `generateFileURL` serves them from the bucket, and allow its origin in the CSP and `next/image` (sila-web ADR-0028).
3. **Dev push on staging:** scripts without `PAYLOAD_DISABLE_PUSH=1` broke the next deploy (RUNBOOK).
4. **CI:** `next-env.d.ts` is git-ignored, so typecheck is `next typegen && tsc --noEmit`. The integration tests need `pnpm seed` first.
5. **Vercel:**
   - the data cache outlives deploys, so revalidate after every deploy;
   - Hobby runs the cron any time within its hour (schedule on the hour; the monitor gets a 60-min margin);
   - the upload was 108 MB until `.vercelignore` trimmed it;
   - the build type-checks `tests/`, so don't ignore them.
6. **Supabase:** the transaction pooler drops long connections, so use the session pooler for the seed.
7. **Windows:**
   - Git Bash rewrites `/api/...` arguments, so use `MSYS_NO_PATHCONV=1`;
   - Vitest needs a capital drive letter in the working directory;
   - Chrome draws text blurry on any GPU layer at rest;
   - battery saver caps frames at 30, so measure performance on mains power.
8. **Performance:**
   - effects over hundreds of elements belong on one canvas;
   - set data attributes only on change, because a same-value set still restyles;
   - measure with the CPU throttled four times.
9. **Google sign-in:**
   - declare the plugin's `sub` field yourself (hidden, super admins only);
   - `server.deps.inline: ['payload-oauth2']` for Vitest;
   - the userinfo result may update the user, so return the email only.
10. **Sentry:**
    - the CLI's `--json` mode can't do first-time token re-authorisation;
    - tokens copied from a terminal can be cut short, so test them (`sntrys_` prefix) before saving;
    - the uptime monitor is `POST projects/<org>/<project>/uptime/`.
11. **Secrets:** never echo them. Read them from the env file inside a script, pass them through stdin, and scrub logs.
12. **The design reference is read-only;** never "fix" it to make the code easier.
13. **A fresh database and the `payload` schema** (found in M0): Drizzle doesn't create the schema, so the first migration must (§3.4). Payload's CLI commands (`generate:types`, `migrate:create`) start Payload in dev mode and push the schema into the local database, so a migration that "works" there can still fail on an empty one: test it on a scratch database with `CI=true` (`pnpm migrate && pnpm seed && pnpm test:int`).
14. **Icons:** Next's icon handling refuses a `favicon.ico` whose PNGs aren't RGBA, and the whole site errors (found in M0).

---

## 17. Appendix: engine file map (keep / adapt / remove)

**Keep as is:**
- Platform: `next.config.ts`, `sentry.*.config.ts`, `src/instrumentation*.ts`, `src/proxy.ts` (minus `RETIRED`), `src/i18n/`.
- Payload core: `src/payload/{payload.config.ts, plugins.ts, site-hooks-plugin.ts, storage.ts, email.ts, email-alert.ts, jobs.ts}`, `access/roles.ts`, `globals/access.ts`, `collections/with-review.ts`, `hooks/*`, `fields/*`, `forms/form-settings.ts`, `search/sync.ts`, `endpoints/revalidate-site.ts`, `auth/google.ts`, `src/integrations/events.ts`.
- Site runtime: `src/lib/*` (minus `legacy-hash.ts` and the opening-pattern rule), `src/analytics/*`, and the API routes `src/app/api/*`.
- Admin and editor: `src/visual-editor/*`, `src/payload/admin-components/*` (copy and icons adapted), `src/motion/{tier, MotionProvider, MotionInit, motion-init, motion-scope, loop, RevealObserver, count-up, LoopTakeover, tokens}`, `src/scroll/*` (if snapping).
- Blocks: the shared block parts, and the kept blocks (§3.3).
- Tooling: `scripts/*`, `tests/{int,e2e,load,fixtures}` (content assertions rewritten), `.github/*`, the configs.

**Adapt:**
- Design: `src/design/*` (tokens, typography, themes, primitives, chrome, fonts, `brand.ts`), `src/app/(payload)/custom.scss` (palette and fonts), `AdminBrand.tsx`, `visual-editor/icon-names.ts` and `Icon.tsx`.
- Schema: `globals/chrome.ts` and `globals/settings.ts` (defaults), `collections/content.ts` (Projects), `collections/company.ts` (Divisions → verticals or removed; Stats groups), `Leads` (project and visit fields).
- Content: `google-messages.ts` copy, `src/seed/*` content, and the help guides and tours copy.

**Remove:**
- Solutions blocks: HeroSitesGrid, HeroMosaic, HorizontalStory, FeatureFM360, Model4M, OutputModel, OptionCards, Cycle, StepPath, CitiesStrip, CountedFigures, ClientGroups, ProjectDirectory, DivisionCards, ServiceRows, Values, GroupedServices, Footprint.
- Solutions motion and behaviour: `src/motion/diagrams/`, the halftone motion (unless the design uses it), `legacy-hash.ts`, and the `/hi` redirects.
- Solutions material: brand assets, reference, approvals, legal drafts, the old migrations and the Solutions tests.
