# ADR-0003: Motion and scroll (the section entrance, the slider, the fixed nav)

- **Status:** Proposed. The owner reviews the milestones together at the end ("try to complete everything ill
  review alltogether", 2026-11-30); the pictures are in `docs/approvals/m2/`.
- **Date:** 2026-11-30
- **Decided by:** the owner, by quiz on 2026-11-30:
  - the engine's effects the design doesn't show: "Off by default (Recommended)";
  - the nav while scrolling: "Always visible, as drawn (Recommended)";
  - M2's scope: "Shared parts now (Recommended)";
  - then "carry on, finish M2".
- **Milestone:** M2 (BLUEPRINT §5 and §14)

## Context

The design's motion is written down in its review page (`reference/index.html`) and summed up in `docs/DESIGN_INVENTORY.md`, "Interactions":
- each section's entrance;
- the photo settle;
- the gallery and team sliders;
- the timeline;
- the founder bios;
- the portfolio tabs;
- the stacking project panels;
- the nav fixed at the top.

The engine from sila-web brings more than that: a preloader, a page veil, live pattern fields, halftone image reveals, tile mosaics and counting figures. It also brings a nav that hides on the way down.

M2 builds the shared parts. The timeline, the bios, the tabs and the panels come with their blocks in M4 and M5.

## Decisions

### 1. The design's ease

`--ease` is `cubic-bezier(0.2, 0.8, 0.2, 1)`, the review page's single ease, in `src/design/tokens.css`. The engine's motion all reads it, so every transition takes the design's curve. CLAUDE.md allows a different ease when an ADR records it. This is that ADR.

### 2. The section entrance

- **One unit:** a section reveals as one, as the review page's `.sec.pre` / `.sec.in` does.
  - Its content fades in over 1s and rises 56 frame px over 1.1s.
  - Its ground and pattern stay put.
  - Its photos settle from scale 1.035 to 1 over 1.6s.
  - The first section on a page shows at once.
- **How it's built:**
  - `Section` adds `rv` (a new `reveal` prop, on by default), so the engine's `RevealObserver` adds `.in` as the section comes into view. The engine is unchanged.
  - The styles are skin, in `src/design/primitives/primitives.css`. The hidden state applies only under `.motion`, so the off tier, `?still` and reduced motion show final states.
  - The first section is `main > section:first-of-type`.
  - Inside a revealed section, the engine's element reveals (`.rv` on headings and rows) and rule draws (`.rl`) stay in their final state, so nothing moves twice.
- **For M5:** the stacking project panels are sticky. The review page doesn't raise them (`.stack .sec.pre { transform: none }`), so `ProjectsShowcase` sets `reveal={false}`.

### 3. The engine's other effects start off

Site Settings, Motion, "Switch off these effects" defaults to:
- pattern fields;
- image reveals (the halftone; the design settles its photos instead);
- tile mosaics;
- the page veil;
- the preloader;
- counting figures.

The seed writes this default. The fade-up stays on, because it is the design's entrance. The code stays, and an admin can turn any of them back on. No schema change: a select's default lives in the config, and Payload reports no change.

### 4. The nav stays in view

The design draws the nav fixed at the top of every page, so `Nav` ignores the scroll system's `hidden`. The bar is white on every ground. The scroll system's tone still takes its shadow off over Burgundy sections.

### 5. The slider (`src/design/primitives/Slider.tsx`)

The review page's `gallery()` and `team()` behave the same way, and so does this slider.

- **Moving:**
  - The track moves one slide at a time by `translateX`, 0.9s on the design's ease.
  - The arrows, the arrow keys on the focused region, or a drag or swipe past 40px move it.
  - It stops at the last full view: `total − in view`.
- **Controls:**
  - the counter, `01 / 06` (`b15`, tabular figures);
  - 24px later, a 2px bar whose filled part is the share in view and which moves with it;
  - two square buttons, 8 apart, at the right. Their 1px border is the text colour at 25%, measured on the drawing.
- **Sizes:**

  | Kind | Slides | Gap | Controls under | Bar | Buttons |
  |---|---|---|---|---|---|
  | `gallery` (desktop) | 1240 | 40 | 48 | 480 | 56 |
  | `cards` (desktop) | 360 | 40 | 40 | 480 | 56 |
  | `cards` (390 frame) | 260 | 16 | 24 | 140 | 44 |
  | `gallery` (390 frame) | 310 | 16 | 24 | 140 | 44 |

  - The gallery's window is 1680, so the next slide peeks. The cards show four in the 1680 window.
  - The design doesn't draw the gallery on a phone, so its 390 sizes are built from the design's parts so that the next slide peeks.
- **Labels** come from the caller (UI Strings on real pages): the region's name, previous and next, and the counter's template.
- **Accessibility:**
  - The window is a focusable region.
  - The counter is `aria-live`.
  - Each slide is named by its place.
  - Slides out of view are `inert`.
  - Each button is disabled at its end.
- **Performance:**
  - The offset is in whole pixels, and the track has no `will-change`, so text settles sharp (sila-web ADR-0026).
  - A resize moves the track without a transition.
  - There's no animation frame loop: the browser's transition does the moving.

### 6. Scroll

Pages scroll natively, and Site Settings `snap` stays off (ADR-0001).

## Checks

- **Unit tests:** all 436 pass, including 5 new slider tests (counter, arrows and ends, keys, a 40px swipe, inert slides). `pnpm lint` and `pnpm typecheck` pass.
- **Browser, on the dev server (`--no-deps`):**
  - the `motion` project (`motion.e2e`, `idle-motion.e2e`): 8 pass;
  - `kitchen-sink.e2e`: 4 pass.
- **Measured in Chromium at 1920:**
  - the hero shows at once;
  - the next section rises in;
  - a section below the fold waits at opacity 0 and 56px down, then reaches 1 and `none`;
  - the nav stays at top 0 after scrolling;
  - the gallery steps 1280px with a bar of 1/6, and the cards show 4 of 9 with a bar of 4/9;
  - at 390: cards 260, bar 140, buttons 44.
- **Screenshots** (`docs/approvals/m2/`): a section entering on About (three moments), and the sliders at 1920 (both kinds, light and dark) and at 390.

## Tests rewritten for this design

- **`motion.e2e`:** the tests of the preloader, the veil, the live fields and the mosaic tiles became one test that these stay off. New tests cover:
  - the section entrance;
  - the slider;
  - the fixed nav, on `/about`;
  - the 1920 frame.
- **`idle-motion.e2e`:** the tests of twinkling squares, the project map and the hero field became "a page standing still does no style work, runs nothing on the loop and draws nothing", on `/` and `/about`.
- sila-web's own specs keep covering those effects in the engine code both sites share.

## Traps found

- **The `motion` Playwright project depends on `e2e`.** Running it with a file filter still runs the whole `e2e` project, as happened once here. Run one motion spec with `--project=motion --no-deps <file>`. Set `E2E_PORT=3010` to reuse the dev server, rather than `PREVIEW_URL`, which turns on the production-only heap budget.
- **Real pages have no `data-hydrated`** (the kitchen sink's marker). Wait for `data-motion-ready`.
- **The full tier's frame-rate probe** subscribes to the loop for about a second, from about a second after load. Wait 2.2s before counting loop subscribers.

## Open items

- **SILA Solutions specs:** the accidental whole-suite run showed that several e2e specs still test SILA Solutions pages or data:
  - the services pages, insights and divisions;
  - the retired Hindi route;
  - the projects map;
  - careers' sample jobs;
  - the leads form's selects;
  - the blocks in three themes;
  - admin help and live preview.

  They're rewritten as each area is rebuilt (M3–M8). Until then they fail locally; CI doesn't run e2e.
- **With their blocks (M4–M5):**
  - the timeline (sticky year, squares, progress, the current milestone at 55% of the viewport);
  - the founder bio (0.6s fade);
  - the portfolio tabs;
  - the stacking project panels.
