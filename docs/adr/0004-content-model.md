# ADR-0004: The content model (projects, leads, people, strings)

- **Status:** Proposed. Built while the owner was away; the owner reviews all the milestones together:
  - "try to complete everything ill review alltogether";
  - "finish everythinf do reasoning and take your own decision… do max work as much as u can without my instruction" (2026-11-30).
- **Date:** 2026-11-30
- **Milestone:** M3 (BLUEPRINT §6 and §14)

## Context

The engine's Projects collection is SILA Solutions': a client, a sector, divisions, a photo, a summary and a case study. This design's projects are a real-estate portfolio:
- **a card:** the kicker, the name, a tagline and a photo;
- **a page:** a hero with the RERA line, at a glance, an overview, a gallery, the disclaimer and the next project (`docs/DESIGN_INVENTORY.md`).

BLUEPRINT §7 renders project pages from the record, plus optional blocks.

## Decisions (each taken as the recommended default, for review)

### 1. Projects hold what the design shows, and nothing it doesn't

The admin groups the fields in tabs.

| Tab | Fields |
|---|---|
| Card and hero | `name`; `category` (City Residences, Second Homes, Grade A Workplaces: the Portfolio's tabs); `kickerNote` (after the category: "Saral", "In planning"); `tagline` (card and next project); `subtitle` and `lead` (hero); `heroImage`; `cardImage` (falls back to the hero, then to "Render to follow"); `heroCaption` ("Artist's impression", "The site today", "Renders to follow"); `brochure` |
| RERA | `rera.authority` (MahaRERA), `registrations[]` (number, phase label), `website`, `qr` |
| At a glance | up to 5 items, each an `icon` (12 outline icons the design uses) and its `text` |
| Overview | `title` (capitals, `*emphasis*`), `body` |
| Gallery | `gallery[]` (image, caption) and `galleryNote` ("artist's impressions") |
| Disclaimer | an override of Site Settings' text |
| Sidebar | `city`, `state`, `geo`, `order` (the Portfolio's order; the next project is the one after), `featured` (the home page), SEO, slug |

- **The brochure** is a relationship to the engine's `downloads`, ungated, so the file comes straight away, as the owner chose in M0.
- **Removed:** `client`, `sector`, `divisions`, `photo`, `summary` and `caseStudy`.
  - The collections they pointed to (clients, sectors, divisions, insights) stay in code, unused, as decided in ADR-0001.
  - Projects' access is `contentAccess()`, with no division scope.
- **A project's facts live in its record.** That covers "44 Storeys" and the overview's figures, which the owner edits there. Company-wide figures stay in Stats. Any text field still takes `{{stat:key}}`.
  - This is how I read CLAUDE.md's "numbers come from Stats" for facts that belong to one project.
  - Years and RERA numbers stay plain text, as CLAUDE.md says.

### 2. Leads, People and strings

- **Leads:** `project`, `profile` ("I am a") and `visitDate`, for the design's enquiry form. M6 wires the form to them.
- **People:** `oneLiner`, the founders' line under their names. The founders and the Properties team are told apart by `group` ("Founders", "Properties team").
- **UI Strings:** a "Project pages and portfolio" group of 23 strings: breadcrumb, labels, slider labels, the RERA line template, the category names and "Render to follow". UI Strings now holds 82 fields, under the engine's limit.

### 3. The project page, until M5

`/projects/[slug]` renders the record's content plainly, in the design's order:
- the hero, with its RERA lines;
- at a glance;
- the overview;
- the gallery on the shared Slider;
- the disclaimer;
- the next project.

It also renders its BreadcrumbList (Home, Portfolio, project). M5 sets each section to the design.

### 4. The seed

- **Text:** the six projects carry the design's text word for word, read from `pf-d-all` and each `d-*-1`, placeholders included:
  - every RERA number is "[to confirm]", as drawn;
  - Nine Kemps Corner's glance items are "[Residences]" and "[Architect]".
- **Galleries:** cut from the design's `gal-*` sheets, one 1240 × 760 slide each: six for 30 Little Gibbs, Inner Circle, Shubham and SILA Tower; one for Nine Kemps Corner (the site today); none for The Collective, which has only placeholders.
- **Heroes:** the design's heroes carry their text, so each hero uses one of the project's own renders (the tower at dusk, the pool, the terrace, the lobby, the site today) until the owner's originals arrive. The Collective has none, so its hero is Burgundy with the checker, as drawn.
- **Founders:** the one-liners from `d-people-1`.

### 5. Migrations

- `m3a_drop_solutions_project_fields`, then `m3b_content_model`.
- They're two steps because a migration that both drops and adds makes Drizzle ask whether new tables are renamed old ones, and that question needs an interactive terminal.
- Dropping first and adding second asks nothing, and each step is plain to review.
- All the new columns are nullable.

### 6. One engine change, to port

`payload/search/sync.ts`: a project's search excerpt is `summary ?? tagline`. That's the same for sila-web, which has a summary, and right for this site, which has a tagline. A unit test covers both.

## Checks

- `pnpm lint` and `pnpm typecheck` pass. The unit tests (225 in payload, seed, lib and app) pass.
- `pnpm test:int` on the dev database: 56 of 56. That includes a new test of the seeded projects: order, card, glance, galleries, the hero-less Collective and the RERA placeholder.
- **The migration chain:** the four migrations run on an empty database (`CI=true`, no dev push), and the seed runs after them. The dev database went through both M3 migrations and was reseeded.

## Open items for the owner

- **RERA registration numbers** for each project, or each phase: the law requires them on every project page.
- **Hero photographs** (1920 × 1080, without text), a card photo and renders for The Collective, and Nine Kemps Corner's renders.
- **Nine Kemps Corner's facts:** "[Residences]" and "[Architect]".
- **Brochure PDFs:** upload each to Download files and link it from its project.
