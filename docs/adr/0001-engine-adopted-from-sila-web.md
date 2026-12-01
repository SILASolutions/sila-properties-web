# ADR-0001: Engine adopted from sila-web at eb4129e

- **Status:** Accepted
- **Date:** 2026-11-30
- **Decided by:** the owner. KICKOFF: "standardise on the SILA Solutions engine and don't rework anything already solved." Their quiz answers that day: "Yes, run M0"; for GitHub, "Yes, create it"; for the reference, "index.html + v7"; plus the decisions in §2.
- **Milestone:** M0 (BLUEPRINT §3)

## Context

SILA Properties' website runs on the same engine as the SILA Solutions website (`SILASolutions/sila-web`): CMS, roles and review, visual editor, admin and help, forms and leads, careers, SEO, consent, monitoring, Google sign-in, CI and deploy. Only the skin is new: brand, design, blocks and content. M0 copies the engine, takes out everything that belongs to SILA Solutions, and leaves a running site with an interim Properties skin, ready for the design (M1).

sila-web's ADR-0001…0031 explain why each part of the engine is built the way it is. This repository has fresh git history, and its decision records number from 0001.

## Decisions

### 1. The engine's source

- `git archive` of sila-web at **`eb4129e`** (the tip of its `main` on 2026-11-30), so sila-web's uncommitted local work isn't copied.
- Left out, as BLUEPRINT §3.1 lists: its reference, review packs, docs, CLAUDE/ONBOARDING/README/AGENTS, Dockerfile, migrations, brand files, admin help pictures, block thumbnails, brand photos and visual tests.
  - The runbook, admin guide, launch checklist and legal README came in as templates. Each now carries a banner saying when it's rewritten (§12).
- The untouched copy is its own commit (`3cc28aa`), so every later change shows as a diff against sila-web.

### 2. The owner's decisions (by quiz, 2026-11-30)

| Topic | Decision |
|---|---|
| Partner Serif | No web licence yet. `--font-display` stands in with **Marcellus** (OFL, self-hosted in M1). The Figma exports are set in Marcellus (their "30" and "1.5m+" match it glyph for glyph, not Partner Serif or Bellefair), so CLAUDE.md and BLUEPRINT now say Marcellus instead of Bellefair. |
| Design source | **`reference/v7`** (Round 5, the set `reference/index.html` loads), not `v6`. v7 is newer: team photos filled in, galleries left live, figures updated. Only `index.html` and `v7/` are in git (50 MB); `v6/` and `s/` stay on the owner's computer, git-ignored and untouched. |
| Desktop frame | **1920** (390 on mobile). M1 sets `--k` from it. |
| Engine modules the design doesn't use | Insights and search, the project map, gated downloads, sideways pages and snap scrolling **stay in code, switched off**: Site Settings `snap` defaults to off, seeded pages and starting layouts scroll down, and none is in the nav or the seed. |
| Language | English only; the design's "EN" switch stays hidden until a second language exists. |
| Screens the design doesn't cover | The mobile menu, the Portfolio dropdown, legal pages, the 404 and a job's "Apply" are built from the design's own parts; the owner approves screenshots first. |
| Project pages | Only the designed sections. Floor plans, amenities and location come once they're designed. |
| Contact map | A Google Maps embed. It has to respect the consent rule (nothing third-party before consent), which M6/M8 settle. |
| Enquiries | Saved in the admin, with an email alert to the sales inbox. Per-project routing is M6. |
| Brochures | Direct download, as designed. |

### 3. Renamed and moved

- `package.json`: `sila-properties-web`.
- Local services, so both sites run on one computer:
  - Postgres database `sila_properties` on **5433**;
  - Mailpit on **1026** (SMTP) and **8026** (inbox);
  - dev server on **3010**, e2e server on **3110**;
  - buckets `silap-media` and `silap-private`.
- `.env.example`, `CONTRIBUTING.md` and the pull request template describe this site. The template now asks whether a change touches the engine.

### 4. Removed (SILA Solutions' design and business)

- **Blocks:** HeroSitesGrid, HeroMosaic, HorizontalStory, FeatureFM360, Model4M, OutputModel, OptionCards, Cycle, StepPath, CitiesStrip, CountedFigures, ClientGroups, ProjectDirectory, DivisionCards, ServiceRows, Values, GroupedServices and Footprint, with `diagram-block.ts`.
- **Diagrams and motion only those used:**
  - the CompositionSquares, Cycle, Model4M, OptionCards, OutputModel, PriceScale, StepPath and ValueGlyph diagrams;
  - `Lens` and its engine, `CountedSquares`, and `scroll/StoryPanel`.
- **Variants of kept blocks drawn by those diagrams:** RowList's 4M model and price scale, and Intro's option cards.
- **The division marks** (sila-web ADR-0025, ADR-0028), SILA Solutions' sub-brand logos:
  - the `DivisionMark` primitive and the divisions' `mark` and `markLabel` fields;
  - HeroField's logo-as-headline;
  - the marks on share images.
  - If project logos ever appear in the design, sila-web's `DivisionMark` is the pattern to follow.
- **Behaviour:** the legacy hash routes (`/#about`), the retired `/hi` redirects, and the sites-grid rule in `opening-pattern`.
- **Content:** every seed, fixture and default with SILA Solutions' words, figures, people, links or photos. The halftone reference-parity test, which read SILA Solutions' reference, went too.

### 5. Kept, though BLUEPRINT §3.3 lists them for removal

- **`motion/diagrams/Meter` and `Timeline`:** the kept FigureGrid and Timeline blocks draw them.
- **`scroll/story-offsets.ts` and `story.css`:** the sideways-pages engine and the snap scroller use them (switched off, but kept per §2).
- **The halftone pattern field and its parts** (`motion/halftone/*`, `Field`, `HalftoneReveal`, the page veil's patterns, `TileMosaic`):
  - the motion core uses its helpers (`loop.ts` and `count-up.ts` import `halftone/util`);
  - Media, HeroField, FigureGrid, TileImage, PageVeil and the 404 page draw with it.
  - Taking it out means redesigning those parts with the design's motion, which is M1/M2 work. **Open item.**
- **The orange-punctuation device** (`accent.ts`, `OneAccent`): BLUEPRINT §4.4 removes it in M1, with the type. Until then a headline's last full stop shows in Fired Clay.
- **Divisions, sectors and clients collections:** the schema stays until M3 decides; they're seeded empty.

### 6. The interim Properties skin

- **Tokens:** the Properties palette on the engine's token names until M1 renames them in one sweep (BLUEPRINT §4.2).

  | Token | Value |
  |---|---|
  | `--cotton` | Limestone `#f7f6f2` |
  | `--ivory` | Ivory Stone `#e0dcd4` |
  | `--ink` | Deep Burgundy `#2e0200` |
  | `--navy`, `--navy-2…4` | Terracotta `#701f1e` |
  | `--orange` | Fired Clay `#d97843` |
  | `--sage` | Champagne `#c8b7a5` |

  - The muted, rule and shadow tints are burgundy-based.
  - The frame stays 1440 until M1 moves it to 1920.
- **The same values elsewhere:**
  - the admin's grey scale (`custom.scss`): White, Limestone, Ivory Stone, Champagne, Terracotta and Deep Burgundy at Payload's steps 0, 50, 150, 350, 850 and 950, with the steps between interpolated;
  - the share-image colours;
  - the visual editor's own chrome;
  - the theme names editors see (Limestone, Deep Burgundy, Terracotta).
- **Logos:** `public/brand/wordmark-line.svg` and `wordmark-stacked.svg` are the brand skill's `lockup-horizontal` and `lockup-main`, with their paths unchanged and filled with `currentColor`, inside a `<symbol id="mark">`. Nothing is redrawn.
- **Site icons:** the brand's copper square, with the gradient from the skill's `symbol.svg`, centred on Deep Burgundy. Its clear space equals its width (a third of the icon). Files: `icon.svg`, `favicon.ico`, `apple-icon.png` and `public/brand/icon-*.png`, all RGBA (§9).
- **Admin icons:** the brand's 24 icons, supplied as PNGs (the skill has no SVGs), used as CSS masks so they take the text colour. Each part of the admin is remapped to its nearest icon, e.g. pages to signage, leads to enquire, media to project-film, and help to concept.

### 7. Content: a skeleton from the design

The seed builds Home, About, Portfolio, People, Careers, Contact, Privacy, Terms and Disclaimer from the engine's kept blocks, with the design's own words. M5 rebuilds every page from the design's blocks.

- **Figures:** the design's seven (Home and About › SILA Group).
- **People:** the two founders with their biographies, and the nine members of the Properties team.
- **Milestones:** SILA Group's twelve.
- **Projects:** the six, with city and state. Coordinates aren't invented.
- **Enquiry form:** the design's fields. The visit date is a text field until M6, and the "I am a" choices are placeholders for the owner to confirm.
- **Legal:** the Privacy Policy and Terms stay "legal review pending"; the Disclaimer is the design's own text.
- **Divisions, sectors, clients and jobs:** none (the design shows no open roles).
- **Photos:** stand-ins until the owner's originals arrive. They are ten crops of the design's own photography in `src/seed/photos/`:
  - the About lobby and welder, and the Careers rooftop;
  - five project renders, and the 30 Little Gibbs gallery lobby.
  - The Collective keeps its empty frame, as the design's "Render to follow" does.

### 8. Engine changes (port to sila-web, BLUEPRINT §15)

1. `feat(engine)` **`8c86720`**: the e2e tests read Mailpit's address from `MAILPIT_URL` and `MAILPIT_SMTP_PORT` (the environment or `.env.local`), defaulting to Mailpit's own ports. Nothing changes where they're unset.
2. **Tests no longer depend on the site's seed:**
   - `forms.int` brings its own division;
   - the enquiry form's unit test brings its own engine-shaped form;
   - the legal-markdown test brings an inline draft.

   These are worth porting, so sila-web's tests survive content changes too.

### 9. Traps found (added to BLUEPRINT §3.4 and §16)

- **A fresh database needs the `payload` schema first.** Drizzle doesn't create it, so the baseline migration starts with `CREATE SCHEMA IF NOT EXISTS "payload"`, as sila-web's does.
- **Payload's CLI pushes the schema in dev mode.** `generate:types` and `migrate:create` push it into the local database, so `pnpm migrate` "fails" there while working on an empty database. Test migrations on a scratch database with `CI=true`.
- **Icons must be RGBA.** Next refuses a `favicon.ico` whose PNGs aren't RGBA, and every page errors.

## Checks

| Check | Result |
|---|---|
| `pnpm typecheck` (`next typegen && tsc --noEmit`) | Pass |
| `pnpm lint` | Pass |
| `pnpm format:check` | Pass (`KICKOFF.md` joins the hand-written kit in `.prettierignore`) |
| `pnpm test` (unit, jsdom) | Pass: 79 files, 436 tests |
| CI's database steps on an empty database (`CI=true`: `pnpm migrate`, `pnpm seed`, `pnpm test:int`) | Pass: 9 files, 55 tests. A later run, after the seed photos were added, failed only the seed's second-run check. That scratch database shared the dev database's upload folder (see Open items). The same check passes on the dev database, as it will on CI's fresh runner. |
| Every seeded page, a project page, the kitchen sinks, `/admin`, health, sitemap, robots and the share image on `pnpm dev -p 3010` | 200 each |
| Browser: home and About at 1440 and 390 | No console or page errors |
| e2e: smoke, admin, visual editor, kitchen sink (on `:3010`) | 18 tests pass. With three workers, the admin spec's `beforeAll` once timed out (30 s) while Payload cold-started; it passes on its own. The rest of the e2e suite wasn't run (Open items). |
| `pnpm thumbnails`, `pnpm help:screenshots` | 21 thumbnails and 44 help pictures retaken from this site |

## Open items

- **Content to confirm** (seeded as designed; figures carry a source note in the admin):
  - the area under development is "1.5m+ sq. ft." on desktop but "1M+ sq. ft." on mobile;
  - About › Our story credits the 2019 launch to Samara Capital's backing, while the journey's 2019 entry names Norwest Venture Partners and Samara appears as a 2026 seller;
  - Careers says "125+ cities", About says "650+";
  - the design's placeholders: MahaRERA "[to confirm]", "[within one working day]", "[Rohan Lifescapes]", "[Credit to confirm]" and "Render to follow".
- **Design against brand skill:** the design has filled Fired Clay buttons, serif names and quotes not in upper case, and thin outline icons in Fired Clay, all of which the brand skill forbids. Ask the owner in M1 which wins.
- **The domain:** BLUEPRINT §0.2 says `silaproperties.co.in`, but its §11 table was edited (outside M0) to `silagroup.co.in`. Confirm before M9.
- **Owner's material:** original photos and renders, partner logos, brochures and the corporate profile, MahaRERA numbers, the sales inbox, social links, and the "I am a" choices.
- **The halftone and orange punctuation** (§5): removed or replaced in M1/M2.
- **e2e specs that still assert SILA Solutions content** (pages, leads routing, careers' sample jobs, projects directory, insights, motion and cursor effects): rewritten as their blocks get Properties content (M4–M5), as BLUEPRINT §3.3 plans. The pull request lists which specs ran.
- **Admin help copy** still speaks of divisions, sectors and the projects map (M10); the doc templates are rewritten in M9, M10 and M12.
- **The seed's photo lookup:** it finds an uploaded photo by file name. If the uploads folder outlives the database (a reset database, or two databases sharing one folder), Payload renames the new upload (`-1`) and the next run uploads it again. The same is true in sila-web; worth an engine fix.
- **Port the engine changes** (§8) to sila-web.
