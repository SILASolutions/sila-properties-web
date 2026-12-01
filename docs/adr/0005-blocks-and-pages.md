# ADR-0005: The blocks and the pages (M4 and M5)

- **Status:** Proposed. Built while the owner was away ("finish everythinf do reasoning and take your own decision", 2026-11-30); the owner reviews the milestones together. The pictures are in `docs/approvals/m5/`.
- **Date:** 2026-11-30
- **Milestones:** M4 (kept blocks restyled) and M5 (the design's new blocks, page seeds and parity), done together page by page (BLUEPRINT §7 and §14)

## Context

Every page in `reference/v7` had to be rebuilt from the CMS: Home, About, People, Portfolio, the six project pages, Careers, Contact, and the enquiry's sent state.

Doing it a page at a time meant each block was built or restyled against the screen it serves, and measured there. The measurements come from the screens themselves, and from the review page's data (`reference/index.html`) for the live parts.

## Decisions

### 1. Engine changes (to port to sila-web, BLUEPRINT §15)

- **`BlockHeader`** takes its type from a skin registry, `src/design/blocks.ts`:
  - the title (d88), the compact title, the lede (lead24), the body (t18) and the sub-label (sub15).
  - It gains an optional `sub` field, the design's sub-label under a title. sila-web keeps its own classes and leaves `sub` empty.
- **`scripts/block-thumbnails.mjs`:**
  - shoots each block on its own ground, which the kitchen sink marks with `data-own-theme`;
  - uses the 1920 frame (`FRAME`; sila-web sets 1440).
- From M3: a project's search excerpt is `summary ?? tagline`.

### 2. New blocks

| Block | Where | What |
|---|---|---|
| `HomeHero` | Home 1 | The full-bleed photo fading to Burgundy, the title in lines, the gradient line, the sub-label, the lead, two buttons, the caption |
| `Statement` | Home 3 | Centred lines with photo windows set into them (decorative, so the heading reads as its words) |
| `ProjectsShowcase` | Home 5 | Sticky full-screen panels from the project records: counter, kicker, name, tagline, status, View project |
| `QuoteBand` | Home 7 | The founder's words under a strip of the maze; the marks come from UI Strings |
| `PageHero` | About, People, Portfolio, Careers, Contact | The breadcrumb, the d128 title, the sub-label, copy and buttons at x 1180 (or `copyAt`) level with its foot, an optional gradient line, an optional wide photo |
| `Statements` | About 4 | Ivory Stone cards with a label and a d32 statement |
| `Founders` | People 2 | Two large cards from People; Read bio fades the biography over the photo |
| `PartnersGrid` | People 4 | Discipline, logo (or name in d32), project; four across on a ruled panel |
| `PortfolioGrid` | Portfolio 2 | Tabs (all, and each category with its count, kept in `?category=`) over the cards; the lattice with "Render to follow" without a photo |
| `OfficeMap` | Contact 3 | The office beside the map frame. Google's map loads only when the visitor asks, so nothing from Google loads unasked, settling the consent question from M0's map decision. |
| `ThankYou` | the sent state (`d-sent-1`) | The copper square, THANK YOU, a line and two buttons; the enquiry form redirects to `/thank-you` |

### 3. Kept blocks, restyled

- **Split:**
  - the copy column starts at x 1180, its foot level with the title and sub-label (measured on every split);
  - it keeps its rows when there is no label;
  - on phones it reads straight down;
  - Pictures gains one wide photo, with its height.
- **ItemGrid:** a rule, then 32 lower the number in small Fired Clay capitals, the d32 title, and t18 text (t15 at four across).
- **FigureGrid:** an item can be a plain year ("2019").
- **Timeline:** now the design's journey:
  - the sticky Clay year fades to the next one;
  - a square per year, the counter;
  - the milestones on a track with Clay progress, at .32 / .6 / 1;
  - the current milestone is the one crossing 55% of the screen, worked out on the shared loop while in view.

  The engine's rolling-digit diagram stays in code, unused.
- **LeadersSlider:** the shared Slider of team cards, with an initials tile for a missing portrait.
- **EnquiryBand:**
  - the heading centred over a 1200-wide form, three fields a row;
  - the label sits in the row and rises when the field is filled;
  - an asterisk marks a required field (`data-required`);
  - the button is centred;
  - on phones the heading sits at the left, as drawn.
- **JobsList:** the empty panel with Send your CV, and the line to SILA Group's careers.

### 4. Project pages

`/projects/[slug]` draws the design's sections from the record (`src/blocks/project/sections.tsx`):
- the hero: breadcrumb, kicker, name in capitals, gradient line, subtitle, lead, brochure, RERA line and caption;
- at a glance;
- the overview, its title wrapping at 840 as drawn;
- the gallery, filled to six frames with "Render to follow" while renders are missing;
- the disclaimer: the project's own, else Site Settings';
- the next project;
- the enquiry form, with the project chosen.

The at-a-glance icons are Material Symbols Sharp, weight 300, unfilled, in Fired Clay. Their paths come from `@material-symbols/svg-300` 0.27.0 (Apache 2.0, fetched once from jsDelivr), kept in `src/design/icons/glance.ts`.

### 5. Brand details settled by the drawing

- **The gradient line is the full signature on every ground** (#270200 → #701F1E → #D97843), as the design draws it, including on Limestone.
- **A photograph may fade to Burgundy at its foot** (the home and project heroes, the panels). The design-rules test allows that one fade besides the signature gradient.

### 6. Seed content from the design

- **Pages:** every page's text is the design's.
- **Photos** cut from the design where it shows them without text:
  - the founders' portraits;
  - six team portraits (`team-d`);
  - the seven partner logos;
  - the galleries (M3).
- **Heroes and panels** use the projects' renders.
- **Sending a CV** gets its own page, `/send-your-cv` (the engine's application form; not drawn).

## Where the build differs from the drawing

| Where | Drawing | Built | Why |
|---|---|---|---|
| Thank-you page | a small logo at the top | the site's nav and footer | The site's chrome on every page |
| Enquiry form, phone | a flag, +91 and a country menu | "+91" as the hint | The country picker comes with the forms (M6) |
| Careers, Why SILA | "across 125+ cities" | "across the country" | ADR-0001: the design gives 125+ and 650+ |
| Project heroes | Download brochure | hidden until a brochure is linked | No brochure files yet |
| About, "Download corporate profile" | a download | links to Contact | No profile file yet |

## Checks

- `pnpm lint`, `pnpm typecheck` and Prettier pass.
- The unit tests pass, with a test for every new block: rendering from its seed, no literal text, and its heading level.
- Seven migrations were applied to the dev database in turn, and it was reseeded:
  - `m4_home_blocks`, `m4_about_blocks`, `m4_people_blocks`, `m4_portfolio_blocks`, `m4_careers_contact_blocks`;
  - `m4_thank_you` and `m5_gallery_strings`.
- Each page was rendered at 1920 and set beside the reference: `docs/approvals/m5/*-desktop.jpg`. Home, About and the project pages were also checked at 390 (the mobile fixes are in their own commit).
- All 32 block thumbnails were retaken.

## Open items for the owner

- **Links to confirm:**
  - Visit SILA Group (`https://www.silagroup.co.in`);
  - SILA Group careers (`…/careers`);
  - the corporate profile PDF;
  - each project's brochure;
  - the Google Maps embed and share links for the office.
- **The thank-you promise:** "[within one working day]".
- **Visual parity:** the parity test (`pnpm e2e:visual`) against `reference/v7` still has to be set to these pages (M11). The pictures in `docs/approvals/m5/` stand in for it until then.
- **E2E specs that still test SILA Solutions pages,** for example `blocks.e2e` against the old block classes (see ADR-0003). They're rewritten with their areas.
