# ADR-0002: The design system (tokens, type, themes, buttons, nav and footer)

- **Status:** Accepted. The owner approved the screenshots in `docs/approvals/m1/` (quiz, 2026-11-30):
  - M1: "Approve, go to M2 (Recommended)";
  - the dropdown and the open mobile menu: "Both OK (Recommended)";
  - the mobile footer: "Keep the real logo (Recommended)";
  - the social links: "I'll add them in the admin later (Recommended)".
- **Date:** 2026-11-30
- **Decided by:** the owner, by quiz on 2026-11-30:
  - where the design and the brand skill disagree: "The design (Recommended)";
  - small text: "Scale, but floor at 12px (Recommended)";
  - pull requests: "A PR per milestone (Recommended)", pushed once the local build is done ("lets finish wjat we wanna build locally then push it").
- **Milestone:** M1 (BLUEPRINT §4 and §14)

## Context

M0 left the engine running under an interim skin. M1 measures the design (`reference/v7`) and turns it into the design system that every later block uses: tokens, frames, type, section themes, spacing, buttons, the nav and the footer. `docs/DESIGN_INVENTORY.md` records the measurements, page by page.

## Decisions

### 1. Frames and scale

- Desktop is the **1920** frame and mobile the **390** frame (ADR-0001). `--k` is `min(100vw / 1920, 1.334px)` above 760px and `min(100vw / 390, 1.3px)` at 760px and below.
- Margins: 120 for content, 80 for the chrome (nav, footer) and the founders band, and 20 on mobile (`--m`, `--mc`). Gutter 40, or 16 on mobile (`--g`).
- **No text is smaller than 12px** (`--min-text`): every font size is `max(var(--min-text), calc(N * var(--k)))`.

### 2. Tokens (`src/design/tokens.css`)

- **The palette** keeps the brand's names: `--burgundy`, `--terracotta`, `--clay`, `--champagne`, `--ivory`, `--limestone`, `--white`. The signature gradient's stops are `--grad-1/2/3`.
- **The engine's own token names** became this palette's:

  | Was (sila-web) | Now |
  |---|---|
  | `cotton` | `limestone` |
  | `ink` | `burgundy` |
  | `navy` | `terracotta` |
  | `orange` | `clay` |
  | `sage` | `champagne` |
  | `ink-2` | `text-3` |
  | `c-2` | `on-dark-2` |
  | `c-rule` | `rule-dark` |
  | `navy-2/3/4` | `dark-ph` |
  | `c-grid`, `c-track`, `c-off`, `c-off-2`, `c-ph` | `dark-grid`, `dark-track`, `dark-off`, `dark-off-2`, `dark-ph-text` |
  | `cotton-line`, `cotton-hover` | `limestone-line`, `limestone-hover` |

- **One new tint, measured:** `--on-dark-3`, Champagne at 80%, for the footer's disclaimer (the drawing's `#A68D88` on the checker).
- **The design-rules test** now allows only the signature gradient (`var(--grad-*)`) and only the two shadow tokens: `--drop-shadow` for the dropdown, and `--nav-shadow` under the white nav.

### 3. Type (`src/design/typography.css`)

- **Display** is Marcellus (OFL, self-hosted from `src/design/fonts/`, `next/font/local`), standing in for Partner Serif through `--font-display` (ADR-0001). Its scale is `t240`, `t128`, `t88`, `t64`, `t56`, `t44`, `t40`, `t32` and `t28`.
  - Marcellus has a single weight, so the brand's emphasis (one word in Regular, the `*word*` syntax, rendered as `<em>` by `HeadlineText`) can't be seen until Partner Serif arrives. The markup and the style are ready for it.
- **Text** is Geist: `b24`, `b22` (Light), `b18` and `b15`, plus `lbl` (14, +0.14em), `sub` (15 Medium, +0.08em, Terracotta on light and Fired Clay on dark) and `cap` (13, +0.14em).
- Headlines are typed in capitals in the content; the styles never change case.
- The engine's old class names (`t151`, `t104`, `t78`, `t48`, `f…`, `s36`, `lede`, `b20`, `b14`, `b12`) are aliases of the nearest new style until M4 moves each block over.
- `OneAccent` (SILA Solutions' orange full stop) is gone.

### 4. Section themes and spacing: a registry in the skin

- **Themes:**
  - `limestone` (light);
  - `ivory`, with the maze pattern at 42% (light);
  - `burgundy`, with the checker pattern at 60% (dark).

  The patterns are the brand's tiles at 56.5% (1085 frame px), drawn by `::before` behind the section's content.
- **Spacing steps:** `none`, `80`, `120` and `160` (mobile 48, 64 and 80). The default is 160.
- **Engine change:** the theme and spacing lists live in `src/design/sections.ts`, and the button styles in `src/design/buttons.ts`. Several engine files used to list them inline; they now read the two files, so another site changes only its own registry:
  - `fields/section-settings.ts`, `fields/cta.ts` and `globals/chrome.ts` (the announcement bar);
  - `blocks/section-props.ts`, `blocks/Cta.tsx`, `primitives/Section.tsx` and `primitives/Button.tsx`;
  - the visual editor (`instant.ts`, `changes.ts`, `Sidebar.tsx`, `VisualEditor.tsx`);
  - `motion/tokens.ts`.

  **Port to sila-web (BLUEPRINT §15):** add its own `sections.ts` (cotton, ink, navy; 72, 96, 150) and `buttons.ts` (ink, light, ghost, arrow). Its stored values don't change, so it needs no migration.

### 5. Buttons (measured, `src/design/primitives/primitives.css`)

- **`outline`** (the default): 56 tall, a 1px border in the ground's text colour, 24 padding, a 10px copper square 16 before the label, Geist Medium 14 at +0.14em.
- **`clay`** (an exception the owner approved): Fired Clay, 64 tall, a burgundy label at +0.10em 28 from the left, then 20 to a 48px burgundy box with a white arrow, 8 inset.
  - The footer's label is a size up (15).
  - On mobile the footer draws it outlined (13, +0.15em).
- **`link`**: the text link over a Fired Clay hairline.
- **Stored values** were `ink`, `light`, `ghost` and `arrow`. They map to `outline`, `outline`, `outline` and `link`.

### 6. The nav and the footer

- **Nav:**
  - a white bar, 112 tall, with a soft shadow on light grounds;
  - the 387-wide lock-up over the 480 × 3 gradient line;
  - the links in Geist 17 (measured, not 18), 70 apart ink to ink, 3 above the middle;
  - the current page marked by a 6px copper square;
  - Enquire filled in Clay.
- **Mobile nav:** a 64-tall bar with the 170-wide lock-up, MENU (12, +0.16em) and three lines.
- **Footer:**
  - Burgundy with the checker;
  - FURTHER / TOGETHER, then Register your interest with the signature under it;
  - five labelled columns (Portfolio, SILA Properties, Office, Follow, Legal) under a hairline;
  - the disclaimer, from the new Site Settings field, with Back to top;
  - the 1774-wide lock-up in Champagne.
- **New fields:**
  - Footer: `cta` (a link group), `columns[].label` and `legalLabel`;
  - Site Settings: `disclaimer`;
  - UI Strings: `footer.backToTop`.
- **The footer's defaults** are the design's content. The tagline is in capitals, and the office address is on three lines.
- **Measured against the reference** (`docs/approvals/m1/`): desktop nav and footer within 1px on every line, the footer 1200 tall as drawn; mobile within 1px down to the legal column.

### 7. Where the build differs from the drawing, on purpose

| Where | Drawing | Built | Why |
|---|---|---|---|
| Nav | EN ⌄ beside Enquire | hidden | English only (owner, M0) |
| Footer, Legal column | Privacy, Terms, Disclaimer, © | adds "Cookie settings" after © | Visitors must be able to change or withdraw consent (BLUEPRINT §10). It goes last, so the drawn lines keep their places; on mobile everything below moves down 31. |
| Footer, Follow column | LinkedIn, Instagram | the column's place kept empty | No addresses yet. They come from the owner; none is invented. |
| Mobile footer | "SILA PROPERTIES" typed in Marcellus | the supplied lock-up, at the same 293 width | Logos are never retyped (brand rule 6); the lock-up's proportions make it about 9 shorter. |
| Portfolio dropdown, open mobile menu | not drawn | built from the nav's parts: white, the 6px square, the hairlines, the display face | For the owner's approval |

The footer's button sits 15 past the right margin, with the signature at x 1400. That's odd, but it is how the design draws it, so it is kept.

### 8. The migration (`20261130_110542_m1_design_system`)

- Payload's generated statements are kept as generated. Inside each enum change, while the column is text, an `UPDATE` maps the stored values:
  - themes: cotton → limestone, ink → burgundy, navy → burgundy (navy → ivory for the enquiry and careers forms);
  - spacing: 72 → 80, 96 → 120, 150 → 160;
  - the button styles as in §5.
- The down migration maps them back.

## Checks

- `pnpm lint`, `pnpm typecheck` and Prettier: pass.
- **Unit tests** for everything changed: 174 pass. Stale theme names were fixed in the tests of CTABand, EnquiryBand, Timeline and the visual editor, and the chrome tests were rewritten for the new footer.
- **Migrations:**
  - on a fresh database with `CI=true` (no dev push), both migrations, the seed and `pnpm test:int` pass: 54 of 55;
  - the one failure is the seed's second run adding 10 photos, the uploads-folder trap ADR-0001 records (the scratch database shares the dev uploads folder);
  - on a copy of the dev database the old values map across (hero burgundy, enquiry ivory, buttons outline and link, spacing 160);
  - the dev database then went through the same migration, and reseeding it changes nothing (10 photos).
- **Screenshots:** `docs/approvals/m1/`:
  - nav and footer beside the reference, desktop and mobile;
  - the dropdown and the open mobile menu;
  - the kitchen sink's palette, type, buttons and themes.

## Traps found

- **`unstable_cache` keeps its entries in `.next/cache` across restarts.** After a seed, restarting `pnpm dev` isn't enough: call `POST /api/site/revalidate` (the `CRON_SECRET` bearer). The seed's closing note ("or restart it") is wrong for a dev server.
- **A dev-pushed database** (a `dev` row in `payload_migrations`) can be moved onto migrations by renaming that row to the baseline and running `pnpm migrate`, as done here. Start `pnpm dev` with `PAYLOAD_DISABLE_PUSH=1` afterwards, or it pushes again.
- **Theme class names share a namespace with the type styles.** The menus' child links used `.sub`, which is now the sub-label style; they're `.kid` and `.kids`.

## Open items

- **Partner Serif's web licence** (Sudtipos). Until then the display face is Marcellus, which has no visible emphasis.
- **SILA Properties' LinkedIn and Instagram addresses**, for the Follow column. The owner adds them in the admin (Footer > Social); the column shows once they're there.
- **The engine port to sila-web:**
  - the registries (§4);
  - the new Footer, Site Settings and UI Strings fields (§6). They change engine globals, and sila-web's footer can take them unused, so the two schemas stay alike. The owner decides when both sites are next upgraded together.
- **M3:** the nav's scroll states (hide on scroll, the shadow over burgundy grounds) follow the page.
- **M4:** the blocks move to the new type classes; the aliases and the dead `.navy` selectors go.
