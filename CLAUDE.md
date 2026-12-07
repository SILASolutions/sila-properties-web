# CLAUDE.md: SILA Properties website

You're building SILA Properties' website: a Next.js + Payload CMS app that reproduces the design in `reference/` **pixel for pixel**, makes **every piece of content editable** by admins, and runs on **the same engine as the SILA Solutions website** (`../sila-web`).

The owner's standing instruction: **standardise; don't rework what's already solved.** The engine (CMS, roles and review, visual editor, admin and help, forms and leads, careers, SEO, consent, monitoring, Google sign-in, CI, deploy) is copied from sila-web and kept identical. Only the skin (brand, design, blocks, content) is new.

## Read first

- `docs/BLUEPRINT.md`: the full plan. Read its section before every milestone. §3 is the engine bootstrap; §14 the milestones; §16 the traps already found.
- `reference/`: the visual source of truth (**read-only**).
  - Open `reference/index.html` in a browser.
  - `reference/v7/` holds the latest screens (Round 5, the set `index.html` loads): `d-*` desktop (1920 wide) and `m-*` mobile (390 wide). `v6/` and `s/` are earlier rounds, kept on the owner's computer only (git-ignored; ADR-0001).
  - Pages: home, about, people (with `founders-open`), portfolio (`pf-*` filter states), the project pages `ic`, `lg`, `nk`, `sh`, `tc`, `tw` (with galleries `gal-*`), careers, contact, the enquiry form and its `sent` state, the disclaimer, the nav (`nav-*`, `nav-mobile`) and the footer.
- `docs/DESIGN_INVENTORY.md` (written in M1): every page's sections, measurements and states.
- `docs/adr/`: this project's decisions. ADR-0001 records the engine's source: sila-web at `eb4129e`.
- **The sister site, `../sila-web`,** is the worked example of every engine feature. Its `CLAUDE.md` and `docs/adr/0001…0031` explain why each part is built the way it is. Read it to see how something was solved. **Never copy its brand, content, colours, logos, design rules or reference.**

## Stack (versions match sila-web; upgrade both sites together)

- **Framework:** Next.js 16.4.5, App Router; TypeScript strict; React 19.2. This Next.js has breaking changes, so read `node_modules/next/dist/docs/` before writing Next code. `src/proxy.ts` replaces middleware.
- **CMS:** Payload CMS 3.93.0, embedded at `/admin`, with GraphQL off.
  - Plugins: form-builder, nested-docs, redirects, search, seo, storage-azure (storage-s3 kept for sila-web), `payload-oauth2` 1.0.21.
  - Rich text: Lexical (paragraph, bold, italic, lists, link).
- **Database:** Postgres 17 (Docker locally, Azure Database for PostgreSQL in the cloud), schema `payload`.
- **Files:** Azure Blob Storage through `@payloadcms/storage-azure` (Azurite locally; ADR-0011). The engine also takes Supabase's S3 (sila-web), whichever variables are set.
  - Public `media` container, with photos served from its public address (`AZURE_MEDIA_PUBLIC_URL`).
  - Private `private` container for CVs and gated files, streamed after Payload's access check (release links last 10 minutes).
- **Styling:** Tailwind v4, mapped to design tokens only; `--k` frame scaling.
- **Libraries:** Zod 4 for every input; Google Workspace SMTP via `@payloadcms/email-nodemailer` (Mailpit locally); Cloudflare Turnstile.
- **Monitoring:** Sentry 11 (org `silagroup`, EU region, lazy browser SDK); Log Analytics for the platform. Vercel Analytics only runs on Vercel, so it's off here; GA4 and Clarity after consent (M12).
- **Tests:** Vitest 4 (unit and int), Playwright 1.63 (e2e, motion, visual, axe), k6 load tests, Lighthouse budgets.
- **Tooling:** pnpm 12.16.1, Node 24.
- **Hosting:** Azure Container Apps, Central India (ADR-0011): the Docker image (`Dockerfile`, Next.js standalone), one copy always on, which runs `/api/jobs/run` every minute itself. Settings in Key Vault; images in Azure Container Registry; infrastructure as Bicep (`infra/`).
- **CI/CD:** Azure Pipelines (`azure-pipelines/`): CI on every pull request; staging on every green `main`; production by hand with an approval. Code and pull requests stay on GitHub.

## Commands

```bash
docker compose up -d        # Postgres + Mailpit (http://localhost:8026) + Azurite (Blob Storage, :10000)
docker compose --profile app up --build  # the production image on http://localhost:3020
pnpm dev -p 3010            # site + admin on :3010 (3000 = another app; 3001-3002 = sila-web)
pnpm build && pnpm start
pnpm lint && pnpm typecheck # typecheck = next typegen && tsc --noEmit
pnpm test                   # vitest unit (jsdom)
pnpm test:int               # vitest integration against Postgres (stop pnpm dev first)
pnpm e2e                    # playwright e2e + motion (dev server on 3110 or PREVIEW_URL)
pnpm e2e:visual             # screenshot parity vs reference/v7
pnpm payload generate:types # after ANY schema change
pnpm payload migrate:create <name>  # after ANY schema change (commit types + migration)
pnpm seed                   # the whole site from reference content (upserts; safe to rerun)
pnpm thumbnails             # block thumbnails for the admin's block picker
pnpm help:screenshots       # retake the admin guides' pictures (BASE_URL)
pnpm audit:lighthouse       # Lighthouse budgets (BASE_URL; production build)
```

## The engine vs the skin

- **Engine** (keep identical to sila-web: the same paths, names and behaviour):
  - `src/payload/` core: config, plugins, `site-hooks-plugin.ts`, storage, email, jobs, `access/roles.ts`, `globals/access.ts`, `collections/with-review.ts`, `hooks/*`, `fields/*`, auth, search, endpoints;
  - `src/visual-editor/*`, `src/payload/admin-components/*` (copy and icons adapted), `src/lib/*`, `src/analytics/*`, `src/app/api/*`;
  - the motion core (`tier`, `MotionProvider`, `loop`, `RevealObserver`, `LoopTakeover`), the scroll engine (if snapping);
  - the shared block parts (`RenderBlocks`, `BlockHeader`, `BlockTitle`, `Cta`, `section-props`, `block-text`, `content`, `samples`, `test-utils`);
  - tests infrastructure, CI and scripts.
- **Engine changes:** change the engine only with an ADR, in a commit scoped `engine` (e.g. `fix(engine): …`), and port it to sila-web (BLUEPRINT §15). Keep the `sila` namespace as it is (`sila-consent`, `sila-first-touch`, `sila-staff`, `data-sila-section`, `sila-ve-*`, `window.__silaMotion`).
- **Skin** (Properties-only): `src/design/*` values, fonts, logos and icons; the design's blocks; content and seeds; schema defaults; admin colours and help copy.

## Non-negotiable brand rules (the `sila-properties-brand` skill; follow it exactly)

**Where the design departs from these rules, the design wins** (owner, ADR-0002), and only there:
- filled Fired Clay buttons (Enquire, Register your interest);
- Marcellus text not in upper case: names, the founder quote, item titles, at-a-glance text and statements;
- thin outline icons in Fired Clay (Material Symbols Sharp, unfilled) on the project pages;
- the soft shadow under the white nav (`--nav-shadow`), besides the dropdown's (`--drop-shadow`).

1. **Colours from tokens only** (`src/design/tokens.css`).
   - **The palette:**
     - Deep Burgundy `#2E0200` (`--burgundy`): the anchor, all text on light grounds;
     - Terracotta `#701F1E` (`--terracotta`);
     - Fired Clay `#D97843` (`--clay`): highlight only, under ~5% of any view (small square markers, thin rules, one key number);
     - Champagne `#C8B7A5` (`--champagne`);
     - Ivory Stone `#E0DCD4` (`--ivory`);
     - Limestone `#F7F6F2` (`--limestone`): the default light ground, used instead of pure white;
     - White `#FFFFFF`.
   - Burgundy dominates (~60% burgundy or limestone, ~30% stone neutrals and terracotta).
   - Text: burgundy on light; white headlines and champagne secondary on dark. **Never grey or black text.**
   - Never add a colour; a new tint needs an ADR and a token (so far `--on-dark-3`, Champagne at 80%, the footer's disclaimer: ADR-0002).
   - The other text tokens: `--text-2` and `--text-3` (burgundy at 88% and 66%) on light; `--on-dark` and `--on-dark-2` on dark. Rules: `--rule` and `--rule-dark`.
2. **The signature gradient** (`#270200 → #701F1E → #D97843`; on light grounds `#701F1E → #D97843`) appears **only** on the brand square and the gradient line. Never on backgrounds, text, buttons or shapes. Copper foil is print only; never simulate it on screen.
3. **Type.**
   - **Headlines and display numbers:** Partner Serif Light, **always upper case**, tight leading (≈0.9). Emphasis switches one word or phrase to **Regular** (the `*word*` syntax), never bold, italic or colour. Numerals are lining (`font-variant-numeric: lining-nums`).
   - **Everything else in Geist:** Light for leads, Regular for body, Medium for labels; sentence case.
   - Partner Serif and Geist have no ₹ glyph (Geist provides it in the stack) and no ■ glyph (draw a Fired Clay square element).
4. **Partner Serif is never served as a web font** until SILA holds a **web** licence from Sudtipos (the standard licence covers desktop and documents only).
   - Until then, `--font-display` is **Marcellus** (OFL, self-hosted with `next/font/local`; no Google Fonts request): the design's exports are set in it (owner's decision, ADR-0001).
   - Headlines are always set through `--font-display`, so the licensed font drops in with one change.
   - Geist is self-hosted from `src/design/fonts/`.
5. **Shape:**
   - no rounded corners, shadows, glows, rounded cards, stock gradients, coloured side-stripes or accent underlines under titles;
   - buttons are square-cornered;
   - **the only radius allowed is the 4 px pill** (Ivory Stone labels and breadcrumbs);
   - space and the square do the work.
6. **Logos:**
   - **Files:** only the supplied lock-ups (`public/brand/`, converted from the skill's SVGs and never redrawn or retyped): main (SILA over PROPERTIES), stacked, horizontal, wordmark, symbol.
   - **Colourways:** burgundy on light, white on dark or photos.
   - **Handling:** scale proportionally only; keep 1.5 L clear space (L = the cap height of the "L"); no effects.
   - **The copper square:** never rotated, rounded, outlined, recoloured or butted against the wordmark, and keeps clear space equal to its own width.
7. **SILA is always in capitals,** and "SILA Properties" is the name in running text. The company's name comes only from Site Settings and the logo files, never from code.
8. **Icons:** only the brand's 24 filled icons, from the skill's `assets/icons/`: enquire, residences, concept, interiors, customer-profile, highlights, project-timeline, specifications, connectivity, project-film, commercial, business-centre, area-space, parking, milestones, views, wellness, new-launches, location, virtual-tour, book-a-visit, architecture, signage, handover. Burgundy on light, white on dark, optionally on an Ivory Stone square tile. **No emoji, no other icon set, no illustrations** (the one exception: the project pages' outline icons, above).
9. **Graphic devices:** the gradient line, Vision into Place (outline square, then line, then filled square), squares as layout and as image windows, the Fired Clay square marker, the patterns (checker burgundy, maze ivory, lattice champagne) at full bleed behind nothing text-heavy.
10. **Photography:** warm light, honest materials, architecture with depth, natural portraits of Indian people that aren't staged. **Never cold, blue, oversaturated, obviously stock or clip-art.** The skill's eight concept photos are for drafts only and are never presented as a SILA project. `photo-04` reads as Mumbai, so it's only for Mumbai.
11. **Voice:**
    - Clear, warm, measured; short declarative lines; concrete nouns. No hype ("world-class", "unparalleled", "luxury redefined"), no exclamation marks. The tagline is FURTHER TOGETHER.
    - Indian figures: "Rs 286 Cr" or "₹286 Cr", lakh and crore, FY notation.
    - **Never invent facts or figures.** Brand mock-up numbers are placeholders; real figures come from the owner, through Stats.

## Non-negotiable design rules

1. **Match the reference.** When unsure how something should look, match `reference/v7`. Compare screenshots at the desktop frame (1920 wide, confirmed by the owner) and at 390×844.
2. **Frame pixels:** sizes are design-frame values times `--k`. Tailwind spacing maps to `--k`, so `mt-150` means 150 frame px. Mobile-first: unprefixed classes are the 390 frame, `d:` the desktop frame. Copy numbers from the inventory; don't invent them, and measure the reference when the inventory is silent.
   - **No text is smaller than 12px:** every font size is `max(var(--min-text), calc(N * var(--k)))` (owner, ADR-0002).
3. **Themes:** every block renders correctly in every section theme: `limestone`, `ivory` (with the maze) and `burgundy` (with the checker). Spacing steps are `none`, `80`, `120` and `160` (mobile 48, 64 and 80). Both lists live in `src/design/sections.ts`, and the button styles (`outline`, `clay`, `link`) in `src/design/buttons.ts`; the engine reads them from there (ADR-0002).
4. **Screens the reference doesn't cover** are built from existing blocks, primitives and tokens, and the owner approves screenshots before they ship.
5. **Never change the visual design to make the code easier;** ask instead.
6. **Never edit anything in `reference/`.**

## Non-negotiable content rules

1. **No literal user-facing text in components.** All copy comes from block fields, collections, or the UI Strings and Module Strings globals. ESLint `react/jsx-no-literals` is on for `src/blocks/**`, `src/design/**` and `src/motion/**`.
2. **Numbers come from Stats.** Reference a Stat (`statRef`) or the token `{{stat:key}}`, including figures inside sentences. Years, dates and RERA numbers stay plain text. Counts of items in a list on the same page are computed from that list.
3. **Every user-facing field is `localized: true`** unless it's language-neutral (coordinates, RERA ids). English is the only language today.
4. **Every image has required, localized alt text.**
5. **RERA and legal:** each project page shows its RERA registration as the law requires, and the disclaimer text comes from Site Settings or the project. Never hard-code legal text.

## How to add a block (checklist)

1. `src/blocks/<Name>/config.ts`: a Payload `Block` with `slug`, `interfaceName`, `labels`, `admin.group`, `blockIntro()`, `blockHeader()` where it has a heading, and `sectionSettingsWith({...})` defaults.
2. `Component.tsx`: an async server component taking the fields plus `BlockContext` (`locale`, `isFirst`). Interactivity goes in `Component.client.tsx`, lazily loaded.
3. Register it in `src/payload/collections/Pages/index.ts` (`layout.blocks`, wrapped by `forTheAdmin`) and in `src/blocks/RenderBlocks.tsx`; add its sample to `src/blocks/samples.ts`.
4. `seed.ts`: reference content for the block, typed from `payload-types`.
5. Add it to the kitchen sink `/_kitchen-sink/blocks` (dev only), rendered in every theme.
6. `<Name>.test.tsx`: renders with the seed data, has no literal text (`expectOnlyFieldText`), and has the correct heading level (h1 only when first).
7. `pnpm thumbnails`, then `pnpm payload generate:types && pnpm payload migrate:create <name>`. Commit everything.

## Motion rules

- **Tiers:** everything reads the tier from `useMotion()` (`full | lite | off`). `off`, reduced motion and `?still` render final states immediately.
- **One shared rAF loop** (`src/motion/loop.ts`). Pause off-screen and when the tab is hidden. Clean up every observer and listener on unmount. No canvas work on the server.
- **Leave the main thread free** (sila-web ADR-0020):
  - canvases redraw only what changed;
  - looping CSS animations go through `LoopTakeover`;
  - effects over many elements are drawn on one canvas, not hundreds of animated elements;
  - set attributes only when they change.
- **Text quality:** nothing that holds text keeps a GPU layer at rest (no permanent `will-change` or 3D transform). Promote while moving, then settle on whole pixels, or Windows draws text soft (sila-web ADR-0026).
- **Easing:** `var(--ease)` = `cubic-bezier(.2,.8,.2,1)`, the design's one ease (ADR-0003).
- **Only build the motion the design shows.**
  - Sections reveal as one: `Section` adds `rv`. Its content fades in and rises 56, and its photos settle from 1.035; the first section shows at once. Sticky sections pass `reveal={false}`.
  - The engine's other effects (preloader, page veil, pattern fields, halftone image reveals, tile mosaics, counting figures) are off by default in Site Settings.
  - The nav stays in view.
  - Sliders use `src/design/primitives/Slider.tsx` (`gallery` or `cards`) (ADR-0003).

## Scroll rules (the design scrolls natively, so Site Settings `snap` is off; these apply if it's ever turned on)

- Every top-level block renders inside `<Section>` with `data-snap`. Don't add custom scroll listeners; subscribe to `useSnap()`.
- Elements that scroll or drag themselves (galleries, sliders, maps, focused inputs, menus) carry `data-snap-ignore`.

## Payload rules

- **Access:** access control lives in `src/payload/access/roles.ts` and `src/payload/globals/access.ts`. Never write inline role checks; use `hasRole`, `canPublish`, `contentAccess()` and `roleAccess()`.
- **Editors never publish.** Enforce it in access (`create`/`update`), `beforeOperation` (`keepEditorsToDrafts`) and `beforeChange` (`guardPublish`), and **test it** (int and e2e).
- **Hooks:** every collection and global gets the audit and revalidate hooks, through `siteHooksPlugin` registered **last** in `plugins.ts`.
- **Personal data:** uploads with personal data (CVs) go to **`private-files`** only. Never SVG uploads.
- **Globals:** keep each one well under 100 localized fields. Split it, as `module-strings` did, because Postgres caps the version-reading function.
- **Slugs:** slugged collections use `docSlugField` (`src/payload/fields/slug.ts`), never Payload's `slugField` alone.
- **Writes outside Next.js** (seeds, scripts, tests) don't refresh the site cache. Go through the REST API, or call `POST /api/site/revalidate` (the `CRON_SECRET` bearer).
- **Scripts against staging or production** (`payload run`, the seed) **must set `PAYLOAD_DISABLE_PUSH=1`**, or a dev-mode push breaks the next deploy's migrate.
- **Schema changes:** generate types, create a migration, and commit both.
- **Storage:** the storage plugins keep `alwaysInsertFields: true`, so the schema is the same with or without S3.
- **Postgres:** Payload's tables live in the `payload` schema. **Never use a database or storage provider's client libraries in the site, or send their keys to the browser** (Supabase's for sila-web; Azure's storage key stays on the server).
- **Internal fields** (review notes, sources, internal ids) use `signedInField`/`superAdminField`, so they stay out of the public API.

## API rules

- Validate every input with Zod; return typed errors.
- **Public form endpoints:** Turnstile, a honeypot and the database rate limit (`src/lib/rate-limit.ts`; 5 per 10 minutes per IP; keys HMAC'd, never raw IPs).
- **Never log personal data:** emails, phone numbers, CV contents, form answers. Sentry receives no user, cookies, headers, bodies or query strings (`src/lib/sentry-options.ts`).
- **Analytics:** events go through `track()` (`src/analytics/track.ts`). Nothing third-party loads before cookie consent.
- **Caching:** `/api/*` is never cached (except og and media). CORS and CSRF allow only the site's own origins, so the admin works only at the canonical address.

## Code style

- Server components by default; `"use client"` only for islands.
- Named exports. No default exports except Next.js route files, `payload.config.ts` and tool configs.
- File names: `PascalCase.tsx` for components, `kebab-case.ts` for utilities.
- No `any`. No `// @ts-ignore` without a description.
- Keep each block self-contained in its folder.
- **Formatting:** Prettier (single quotes, no semicolons, trailing commas, width 100). ESLint must pass.
- **Commits:** Conventional Commits, `type(scope): subject` in lower case, ≤100 characters (e.g. `feat(blocks): add project gallery`). The commit hook enforces it; never bypass it. End commit messages made with Claude with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Testing: fast by default

The owner's rule (2026-11-30), the same as sila-web's: browser test runs take 5–15 minutes each, so they're kept for where they matter.

- **Every change:** `pnpm lint && pnpm typecheck`, plus the unit tests for what changed (`pnpm vitest run <paths>`). That takes seconds. Run the full `pnpm test` once, before opening a pull request.
- **Integration tests** (`pnpm test:int`): only when a change touches Payload access, hooks, the publishing workflow, forms, careers or the seed.
- **Browser tests** (Playwright): only for risky changes (sign-in and access, forms and leads, publishing, the visual editor), and only the one relevant spec file (`pnpm exec playwright test tests/e2e/<file>`). Never the whole suite locally.
  - The `motion` project depends on `e2e`, so run a motion spec with `--project=motion --no-deps <file>`.
  - `E2E_PORT=3010` reuses a running dev server.
- **Screenshots, visual parity and performance measurements:** only when the look changed and the owner wants to see it, before a milestone approval, or when asked.
- **CI** (Azure Pipelines) checks everything on every pull request (lint, types, unit, migrations, seed, integration with Azurite, build). Don't duplicate it locally.
- **On Windows:** run Vitest from a path with a capital drive letter (`C:\…`), or it finds no tests.
- **Report results honestly:** failures with their output, skipped checks said plainly.

## Working together

- The code is in GitHub `SILASolutions/sila-properties-web` (private).
  - Contributors work in **forks**.
  - `main` changes only through a pull request: the template filled in, CI green, reviewed and merged by the owner.
  - `.github/workflows/request-review.yml` requests the owner's review automatically.
- Setup and routine: `CONTRIBUTING.md`.
- Never edit or commit files while an e2e run is going (the dev server reloads).

## Workflow for each milestone

1. Read the milestone in `docs/BLUEPRINT.md` §14 and the sections it points to, plus the matching sila-web code and ADRs for the engine parts.
2. Propose a short plan (files and steps). **Ask the owner by multiple-choice quiz** (AskUserQuestion, recommended option first) whenever anything is ambiguous, and wait.
3. Build in small commits on a branch.
4. Test fast by default ("Testing" above).
5. Write the ADR (`docs/adr/NNNN-title.md`: status with the owner's words, decisions, checks, open items), and update this file's ADR list below.
6. Take screenshots for the owner's approval (`docs/approvals/<milestone>/`).
7. Open the pull request. Report each acceptance criterion with pass or fail, plus anything deferred.

## How the owner works

- Plain, short language. Questions as **quizzes**. Report outcomes faithfully.
- **Outward-facing actions** need a yes: creating repositories, deploying, sending anything to outside services, changing account settings.
- **Secrets:** never in chat or commits. The owner pastes keys into `.env.local` or `.env.staging.local`, and you read them from there without printing them (pipe through stdin; scrub logs).
- **Machine notes:** port 3000 belongs to another app on this computer, so this site uses **3010** (tests 3110). sila-web uses 3001 and 3002.

## Environments and deploy (BLUEPRINT §11–12)

- **Local:** Docker Postgres, Mailpit and Azurite, `.env.local` from `.env.example`.
- **Staging and production:** Azure, Central India (ADR-0011; `docs/RUNBOOK.md`, the Azure sections).
  - Set up once per environment with `node scripts/azure/setup.mjs <env>`, from the computer holding `.env.<env>.local`. It writes the settings to Key Vault and never prints a value.
  - Releases, migrations and the seed run in Azure Pipelines (`deploy`, `seed`), always with `PAYLOAD_DISABLE_PUSH=1`.
  - Roll back by pointing the Container App at the previous image (`az containerapp update --image …`).
- **Never** run destructive SQL directly; change data through Payload scripts.

## ADR index

- 0001: Engine adopted from sila-web at `eb4129e` (written in M0).
- 0002: The design system: tokens, type, themes, buttons, nav and footer (M1).
- 0003: Motion: the design's ease, the section entrance, the slider, the fixed nav, effects off by default (M2).
- 0004: The content model: projects as the design shows them, leads, people, strings (M3).
- 0005: The blocks and the pages: eleven new blocks, the kept ones restyled, project pages from the record (M4, M5).
- 0006: Leads and enquiries: the answers onto the lead, routing by project, the thank-you page (M6).
- 0007: Careers: the open roles as drawn, jobs with a team, a role's page and the application from the design's parts (M7).
- 0008: SEO, analytics and consent: projects as places with their RERA, the share card from the skin, leads counted before a redirect (M8).
- 0009: Admin polish: switched-off modules out of the admin, the help and tours for this site, the legal pages and 404 from the design's parts (M10).
- 0010: Hardening: axe clean at both frames, the parity test against reference/v7, the Burgundy-drawn blocks on light grounds, lighter patterns and font (M11).
- 0011: Hosting on Azure: Container Apps, Postgres, Blob Storage and Key Vault in Central India; CI/CD on Azure Pipelines; the engine stores on Azure or S3 (M9).

## Don'ts

- Don't edit `reference/`.
- Don't add dependencies without a one-line reason in the pull request.
- Don't commit secrets; use `.env.local`, and Key Vault for staging and production (see `.env.example`).
- Don't change the visual design to make the code easier; ask instead.
- Don't copy SILA Solutions' brand, colours, logos, fonts choice (Hypertext/Geist display), orange accents, division marks, content or reference into this project.
- Don't re-implement an engine feature that sila-web already has; copy it (BLUEPRINT §3) and keep it identical.
