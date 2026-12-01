# Design inventory

What `reference/` draws, measured, so the build copies numbers instead of guessing them (BLUEPRINT §4.1). Written in M1 from the Round 5 design.

## Sources

- **Screens:** `reference/v7/`, loaded by `reference/index.html` (the review page).
  - Desktop `d-<page>-<n>.jpg` is the **1920** frame at 1×.
  - Mobile `m-<page>-<n>.jpg` is the **390** frame at 2× (780 px wide). Halve every pixel.
  - States: `founders-open` / `mfounders-open` (founder bios open), `pf-<d|m>-<all|city|second|work>` (portfolio filters), `gal-<project>` (each gallery, six slides in a 2×3 sheet), `team-d` / `team-m` (the team slider's cards, 3 across), and `nav-<section>` / `nav-mobile` (the nav per section).
- **Section boundaries:** `DATA.D` in `index.html` gives each desktop section's strip and y range. The live parts of the review page (`gallery`, `bios`, `team`, `timeline`) carry the design's interaction values; see "Interactions".
- **How it was measured:** text lines were found by contrast with each section's ground. Font sizes and tracking come from fitting known strings, set in the real fonts, to their ink boxes, then rounded to the design's evident values. The threshold shaves about 1 px off each edge, so raw fits read slightly small.

## Frames and grid

| | Desktop | Mobile |
|---|---|---|
| Frame | 1920 | 390 |
| Content margins | **120** (most sections) · **80** (nav, footer, founders) | **20** |
| Grid | 12 columns, gutter **40**, column 103.33 (content 1680) | single column, 350 wide |
| 4 across | columns 390, gutter 40 (x 120 / 550 / 980 / 1410) | 2 across (figures), 170 + 10 |
| 3 across | columns 533.33, gutter 40 (x 120 / 693 / 1267) | stacked |
| Split sections | heading at x 120 (columns 1–6); copy at **x 1180**, about 620 wide (ends at the 1800 margin) | stacked: heading, then copy |
| Footer | 5 columns of 288, gutter 80, margins 80 | 2 columns |

The copy column of a split section starts at x 1180, not on a grid column (Figma placed it at a fixed x). Blocks set it as a frame offset (`1060` from the content edge).

**Owner's decision (ADR-0002):** sizes are frame px × `--k`, with `--k = 100vw / 1920` on desktop. Text that would fall below **12 px** holds at 12 px.

## Colours

Sampled values drift slightly from the export's colour profile. Tokens use the brand's exact values (ADR-0001).

| Use | Sampled | Token (brand value) |
|---|---|---|
| Light ground | `#F6F7F2` (the review page: `#F6F6F2`) | `--limestone` `#F7F6F2` |
| Patterned light ground (maze) | `#E1DDD5` / `#DFDAD4` | `--ivory` `#E0DCD4` + `pattern-maze-ivory` |
| Dark ground (checker) | `#280202` / `#290403`, two tones | `--burgundy` `#2E0200` + `pattern-checker-burgundy` |
| Placeholder (render to follow, map) | `#C9B8A6` with lattice lines | `--champagne` `#C8B7A5` + `pattern-lattice-champagne` |
| Vision and purpose cards, team initials tile | `#DFDAD4` | `--ivory` |
| Nav bar | `#FFFFFF` | `--white` |
| Headlines on light | `#200000` to `#280000` | `--burgundy` |
| Body on light | `#401818` / `#483028` (burgundy at about 85–90% over limestone) | `--text-2` (new tint, ADR-0002) |
| Small and muted on light (captions, counts, disclaimer) | `#604840` to `#706058` | `--text-3` (new tint) |
| Sub-labels, card kickers on light | `#681820` / `#701820` | `--terracotta` `#701F1E` |
| Headlines on dark | `#F0F0F0` / `#F8F0F0` | `--limestone` |
| Body on dark | `#E0D8D0` | `--on-dark-2` (limestone at about 85%) |
| Labels on dark | `#D0C0B8` | `--champagne` |
| Kickers and labels in Fired Clay (on dark and on photos) | `#D07040` / `#D87840` | `--clay` `#D97843` |
| Enquire button | `#D87742` | `--clay` |
| Giant footer wordmark | `#C8B8A0` | `--champagne` |
| Hairlines on light | `#E0DCD4`-ish, 1 px | `--rule` |
| Hairlines on dark | white at about 18% (the review page: `rgba(246,246,242,.18)`) | `--rule-dark` |

**Gradient** (the brand square and line only): the gradient line under the nav's logo, the 200 × 4–6 line under section labels, the portfolio tab underline and the copper square markers.

## Type

All sizes are frame px. Marcellus stands in for Partner Serif Light through `--font-display` (ADR-0001). Geist weights: 300 Light, 400 Regular, 500 Medium.

### Marcellus (display)

| Style | Desktop | Mobile | Line height | Tracking | Case | Where |
|---|---|---|---|---|---|---|
| `d128` | 128 | 56 | 1.0 (mobile 0.93) | −0.02em | UPPER | Page heroes (Shaped by place, Our portfolio, Global experience, Build what lasts, Your story starts here), Home's FURTHER TOGETHER., project heroes (30 LITTLE GIBBS) |
| `d88` | 88 | 40 | 1.05 | −0.01em (measured on the footer) | UPPER | Section titles (Six addresses, Designed by those…, Tell us what you're looking for…), home project panels' names, the intro statement (with inline images) |
| `d64` | 64 | 40 | 1.0 | −0.01em | — | Figures (₹3,000 Cr, 2019, 450M+ sq. ft.) |
| `d56` | 56 | 28 | 1.12 | −0.01em | Sentence | Founder quote; project hero subtitle (PRIVACY AT THE HEART OF THE HILL, upper) |
| `d44` | 44 | 28 | 1.12 | −0.01em | Title | Founder names; timeline milestone years (the review page: 44 px, line height 1.12) |
| `d40` | 40 | 28 | 1.1 | −0.01em | Title | Portfolio card names (30 Little Gibbs), open role title (Role title) |
| `d32` | 32 | 24 | 1.25 | −0.01em | Sentence | Value and stage titles (Proactiveness, Site Selection), at-a-glance items, vision and purpose statements, partner names set as text, team names |
| `d28` | 28 | 20 | 1.3 | 0 | Sentence | Founder one-liners, the no-roles panel |
| `d240` | 240 | 108 | 1.0 | −0.01em | — | The timeline's rolling year (Fired Clay) |

### Geist (text)

| Style | Desktop | Mobile | Weight | Line height | Tracking | Case | Where |
|---|---|---|---|---|---|---|---|
| `lead24` | 24 | 18 | 300 | 1.5 | 0 | Sentence | Hero leads, split sections' copy, overview body, the founder biographies (22 in the open bio) |
| `t22` | 22 | 16 | 300 | 1.5 | 0 | Sentence | Timeline milestone text (the review page: 300 22/1.5) |
| `t18` | 18 | 16 | 400 | 1.65 | 0 | Sentence | Body: values, why SILA, partners' intro; footer links (14 on mobile). The nav links measure 17 |
| `t15` | 15 | 14 | 400 | 1.55 | 0 | Sentence | Small body: approach stages, figure labels, captions ("Artist's impression"), form labels, disclaimer, slider counters (the review page: 15/1.5, tabular) |
| `lbl14` | 14 | 13 | 400 | 1.4 | +0.14em | UPPER | Eyebrow labels (INTRODUCTION, AT A GLANCE), breadcrumbs (HOME / PORTFOLIO) |
| `sub15` | 15 | 13 | 500 | 1.4 | +0.08em | UPPER | Sub-labels under headings (ONE PRINCIPLE, EVERY PROJECT), in Terracotta on light and Fired Clay on dark |
| `btn14` | 14 | 14 | 500 | 1 | +0.14em | UPPER | Outline button labels (DOWNLOAD CORPORATE PROFILE, REQUEST A VISIT). The filled Clay button tracks +0.10em (ENQUIRE 14; the footer's REGISTER YOUR INTEREST 15). Mobile footer button: 13, +0.15em |
| `cap13` | 13 | 12 | 400 | 1.4 | +0.14em | UPPER | Card kickers (CITY RESIDENCES · IN PLANNING), footer column labels (in Fired Clay), READ BIO + |

₹ comes from Geist (Marcellus has no ₹ glyph). Figures in `d64` are lining.

## Spacing

| | Desktop | Mobile |
|---|---|---|
| Section top padding (label's line top) | 160 | 80 |
| Label → title (cap tops) | 57 | 48 |
| Title → sub-label | about 28 under the last line | 24 |
| Section bottom padding | 160 (most), 120 (figure bands) | 80 |
| Split title and copy | copy column top aligned with the title's first line | stacked, 24 apart |
| Gradient line under a centred label | 200 × 4, 60 under the label | 200 × 4 |
| Rule above a column (figures, values, stages) | 1 px at the column's top, item 32 below | same |
| Cards (portfolio) | image 533 × 667, kicker 23 under it, name 20 under that | full width 350 × 438 |

## Components

- **Buttons:**
  - **Outline** (the default): 56 tall, 1 px border (burgundy on light, limestone on dark), 24 padding. It leads with a 10 px copper square marker, 16 before a `btn14` label. Measured: DOWNLOAD CORPORATE PROFILE (About, 342 × 56), REQUEST A VISIT (the enquiry form, 223 wide).
  - **Filled Clay** (the nav's ENQUIRE, the footer's REGISTER YOUR INTEREST): 64 tall (ENQUIRE 174 wide, REGISTER YOUR INTEREST 323), Fired Clay ground, burgundy label 28 from the left, then 20 to a 48 × 48 burgundy box holding a white arrow, 8 inset. *A brand exception the owner approved.*
  - **Text link with rule** (READ BIO +, CLOSE BIO −, SEND YOUR CV): `cap13`, with a Fired Clay 1 px underline the width of the label plus 30.
  - **Square arrow buttons** (sliders): 56 × 56 (mobile 44), 1 px border, ← and → glyphs.
- **Eyebrow label** (`lbl14`): alone, or centred over a 200 × 4 gradient line.
- **Breadcrumb:** `lbl14`, "HOME / ABOUT", the last item darker.
- **Copper square marker:** 10 px in buttons, 6 px for the nav's current page.
- **Rules:** 1 px hairlines, `--rule` on light and `--rule-dark` on dark.
- **Patterns:** checker (burgundy grounds), maze (ivory grounds), lattice (champagne placeholders), at full bleed behind sections.
- **Placeholders:**
  - "RENDER TO FOLLOW": a champagne lattice tile with a `cap13` caption bottom left.
  - Team without a photo: an ivory tile with the initials in Marcellus 96, in Champagne.
- **Slider controls:** "01 / 06" counter (`t15`, tabular), a 480 × 2 progress bar (filled part burgundy), and the arrow buttons at the right.

### Nav (desktop, `nav-*`)

- White bar, 112 tall, with a soft shadow below it (limestone grounds only; none over burgundy). Margins 80.
- Logo: the horizontal lock-up, 387 wide (x 80–467, y 40–72). A **gradient line** 480 × 3 runs along the bar's bottom edge under it, from x 0.
- Links (`t18`, burgundy), centred about x 736–1330: About · Portfolio ⌄ · People · Careers · Contact, about 64 apart.
- The current page carries a 6 px copper square before its label.
- Right: EN ⌄ (hidden: English only) and ENQUIRE (filled Clay, 174 × 64, x 1666).
- **Not drawn:** the Portfolio dropdown and the language menu. The dropdown is built from these parts for approval.

### Nav (mobile, `nav-mobile`)

- White bar, 64 tall, margins 20: the lock-up (about 172 wide), then MENU (`btn14`) and a three-line icon.
- **Not drawn:** the open menu. It's built from the design's parts for approval.

### Footer (all pages)

- Burgundy, with the checker pattern.
- **Top row:**
  - FURTHER / TOGETHER (`d88` lines) at the left;
  - at the right, REGISTER YOUR INTEREST (filled Clay) and, under it, "SILA Properties · Further Together" (`t15`).
- **Five columns at y about 573**, each with a `cap13` Fired Clay label and `t18` links 34 apart:
  - PORTFOLIO: the six projects;
  - SILA PROPERTIES: Home, About, People, Careers, Contact;
  - OFFICE: the address in three lines;
  - FOLLOW: LinkedIn, Instagram;
  - LEGAL: Privacy Policy, Terms of Use, Disclaimer and © 2026 SILA Properties.
- **Below the columns:**
  - the disclaimer line (`t15`, muted) and "Back to top ↑" at the right;
  - the giant horizontal **lock-up**, 1773 wide, in Champagne, near the bottom edge.
- **Mobile:** FURTHER TOGETHER, the button outlined (not filled), the columns two across, and the lock-up 293 wide.

### The enquiry form ("Register your interest"; Home, About, Portfolio, projects, People, Careers, Contact)

- Ivory ground with the maze pattern. Everything is centred within a 1200 block (x 360–1560).
- **Headings:** label, then title (`d88`, two lines), then the intro (`lead24`, centred, 2 lines).
- **Fields,** three across (386 + 21):
  1. Full name*, Email address*, and a +91 country picker with Phone number*;
  2. I am a* (select), Select your project* (select), and Preferred visit date with a DD / MM / YYYY hint;
  3. Message (full width), with the hint "Anything we should know before your visit?".
- **Field style:** `t15` labels, an underline 1 px muted burgundy, about 90 between rows.
- **Then:** the consent box (`t15`, two lines, with a 16 px square box) and REQUEST A VISIT (outline, centred).
- **Mobile:** fields stacked full width, 70 apart.

## Pages

Ground: **L** limestone, **I** ivory with the maze, **B** burgundy with the checker, **P** full-bleed photo, **W** white. Blocks: *kept* blocks are the engine's, restyled in M4; *new* blocks are built in M5 (names are proposals).

### Home (`d-home-1…4`, `m-home-1…3`)

| # | Section | Ground | Block | Notes |
|---|---|---|---|---|
| 1 | Hero: FURTHER TOGETHER. | P (dusk aerial of 30 Little Gibbs, burgundy fade at the bottom) | new `HomeHero` | 1920 × 1080. Label SILA PROPERTIES, `d128` two lines, gradient line 180 × 4, `sub15` BEYOND THE BUILD. in Clay, `lead24` line, two outline buttons (light), and a caption at the bottom right ("30 Little Gibbs, Malabar Hill" / "Artist's impression"). Mobile uses a portrait crop. |
| 2 | Key figures, AT A GLANCE | B | kept `FigureGrid` | 500 tall. 4 × (rule, `d64` figure, `t15` label) at x 120/550/980/1410. Mobile: 2 × 2. |
| 3 | Introduction | L | new `Statement` | 991 tall, centred: label, gradient line, three `d88` lines with three inline image windows (about 150 × 90), `sub15`, `lead24`, outline button. |
| 4 | Featured addresses | I | kept `Split` (no pictures) | 512 tall. Title left, copy and ALL PROJECTS at x 1180. |
| 5 | Four project panels | P | new `ProjectsShowcase` | Each 1920 × 1080, sticky, stacking as you scroll. Counter 01 / 04, kicker in Clay, `d88` name, `lead24` tagline, status (`t15`) and VIEW PROJECT at the bottom right. Mobile: stacked cards. |
| 6 | The SILA difference | B | kept `Split` + image | 1360 tall. Split heading and copy with a button, then a 1680 × 620 photo. |
| 7 | Founder quote | L (maze strip on top) | new `QuoteBand` | 709 tall. Centred label, `d56` quote (sentence case), `sub15` attribution, gradient line, MEET OUR PEOPLE. |
| 8 | Register your interest | I | kept `EnquiryBand` (restyled) | 1080 tall. See "The enquiry form". |
| 9 | Footer | B | chrome | See "Footer". |

### About (`d-about-1…4`)

| # | Section | Ground | Block | Notes |
|---|---|---|---|---|
| 1 | Hero: SHAPED BY PLACE | L | new `PageHero` | Breadcrumb, label, `d128` two lines, `sub15`. Copy and DOWNLOAD CORPORATE PROFILE at x 1180. Then a 1680 × 636 photo. |
| 2 | Our story | I | kept `Split` | `d88` title and `sub15` on the left; `lead24` lede and `t18` paragraph on the right. |
| 3 | Our journey | B | kept `Timeline` (rebuilt) | 2433 tall. Title and Clay `sub15`, then the live timeline (see "Interactions"). |
| 4 | Our philosophy | L | kept `Split` + new `Statements` | Split heading, then two ivory cards (860 × 300): `cap13` label and `d32` statement. |
| 5 | Our values | I | kept `NumberedList` (rebuilt as columns) | Split heading with a `lead24` paragraph. 3 × (rule, Clay index 01, `d32` title, `t18` text). |
| 6 | Our approach | L | kept `ItemGrid` + photo | Split heading. A 1680 × 600 photo. 4 × (rule, 01, `d32`, `t15`). |
| 7 | SILA Group | B | kept `FigureGrid` with a split heading | Copy, VISIT SILA GROUP, then 4 figures. |
| 8 | Register your interest | I | `EnquiryBand` | |

### Portfolio (`pf-d-*`, `pf-m-*`)

| # | Section | Ground | Block | Notes |
|---|---|---|---|---|
| 1 | Hero: OUR PORTFOLIO | L | `PageHero` | Breadcrumb, `d128` one line, `sub15` (FROM MALABAR HILL TO MHATROLI). Copy at x 1240. |
| 2 | Filters and cards | L | new `PortfolioGrid` | A rule, then tabs (`t18`, with counts in brackets; the active tab is darker with a 3 px gradient underline). Cards 533 × 667, 3 across, 96 between rows: kicker (`cap13`, Terracotta), `d40` name, `t15` tagline. A project without an image shows the lattice placeholder with RENDER TO FOLLOW. The states (`all`, `city`, `second`, `work`) reflow the cards. |
| 3 | Register your interest | I | `EnquiryBand` | |

### Project pages (`lg`, `ic`, `sh`, `tw`, `nk`, `tc`): one template

| # | Section | Ground | Block | Notes |
|---|---|---|---|---|
| 1 | Hero | P (or B with the checker while renders are pending: The Collective) | new `ProjectHero` | 1080 tall. Breadcrumb (HOME / PORTFOLIO / NAME), kicker in Clay, `d128` name, gradient line, `d56` subtitle (upper), `lead24` line, DOWNLOAD BROCHURE. At the bottom right: "MahaRERA registration: …" and "Artist's impression" / "Renders to follow". |
| 2 | At a glance | B | new `GlanceRow` | 413–493 tall. 4 or 5 columns (SILA Tower: 5 at 344 pitch): rule, a thin outline icon in Clay (32), `d32` text. |
| 3 | Overview | L | new `ProjectOverview` | Label (Terracotta), gradient line 200 × 6, `d88` title (two lines), `lead24` body to x 1345. |
| 4 | Gallery | I | new `ProjectGallery` | 1368 tall. Label A CLOSER LOOK, `d88` GALLERY, "6 images · artist's impressions" at the right. Then the slider (see "Interactions"). |
| 5 | Disclaimer | L | new `Disclaimer` | 204 tall. Terracotta label DISCLAIMER and `t15` text to x 1150. |
| 6 | Next project | B | new `NextProject` | 720 tall. Kicker NEXT PROJECT in Clay, `d88` name, `lead24` tagline and VIEW PROJECT on the left; a 640 × 440 photo on the right (x 1160). |
| 7 | Register your interest | I | `EnquiryBand` | The project is preselected. |

Glance icons seen: building (storeys / floors), home (homes / units), bed (BHK), calendar (completion), layers (floor plates), height, leaf (LEED), location pin, check (delivered), bars (phase). They're thin outline icons in Fired Clay: Material Symbols Sharp, unfilled (ADR-0002).

### People (`d-people-1…3`, `founders-open`, `team-*`)

| # | Section | Ground | Block | Notes |
|---|---|---|---|---|
| 1 | Hero: GLOBAL EXPERIENCE, MUMBAI ROOTS | L | `PageHero` | Breadcrumb, label, `d128` two lines, then a gradient line 200 × 6. |
| 2 | The founders | B | new `Founders` | 1484 tall, margins 80. `d88` title. Two cards 860 × 1000 at x 80 and 980: a 860 × 700 photo, `d44` name, `cap13` role in Clay, `d28` line, READ BIO +. Open: the bio covers the photo (burgundy wash, `cap13` BIOGRAPHY, `lead24` text) and the link reads CLOSE BIO −. |
| 3 | The Properties team | L | kept `LeadersSlider` (rebuilt) | Split heading. Slider of 360-wide cards (photo 360 × 443, `d32` name, `t15` role), 4 visible, gap 40, with controls. Without a photo, the initials tile. |
| 4 | Partners we build with | I | new `PartnersGrid` | Grid 4 × 3 of 420 × 280 cells, 1 px rules on a light panel: `cap13` discipline (Terracotta), the logo (or the name in `d32`), and `t15` project. |
| 5 | Work with us: BUILD WITH SILA | B | kept `CTABand` (split) | Title left; copy and START A CONVERSATION at x 1180. |
| 6 | Register your interest | I | `EnquiryBand` | |

### Careers (`d-careers-1…2`)

| # | Section | Ground | Block | Notes |
|---|---|---|---|---|
| 1 | Hero: BUILD WHAT LASTS | L | `PageHero` | As About's, with VIEW OPEN ROLES (outline) and SEND YOUR CV (text link), then a photo. |
| 2 | Why SILA | I | kept `ItemGrid` | `d88` title and `sub15`. 3 × (rule, 01, `d32`, `t18`). |
| 3 | How we work | B | kept `CTABand` (split) | READ ABOUT OUR VALUES. |
| 4 | Open roles | L | kept `JobsList` (restyled) | `d88` title and `sub15`. A role row: `d40` title, team, location · type, APPLY (outline). Then the empty panel (ivory: `d28` text and SEND YOUR CV) and SILA GROUP CAREERS. |
| 5 | Register your interest | I | `EnquiryBand` | |

### Contact (`d-contact-1`)

| # | Section | Ground | Block | Notes |
|---|---|---|---|---|
| 1 | Hero: YOUR STORY STARTS HERE | B | `PageHero` (dark) | Breadcrumb, label, `d128`, Clay `sub15` BOOK A VISIT, and copy at x 1180. |
| 2 | Visit request form | I | `EnquiryBand` | |
| 3 | Corporate office: FIND US IN WORLI | L | kept `ContactBlock` (rebuilt) | `d88` title, `cap13` label, the address (`lead24`) and OPEN IN MAPS on the left. A map 860 × 560 on the right (x 940); in the design it's a lattice placeholder with a pin. The owner chose a Google Maps embed (ADR-0001), subject to consent. |

### Enquiry sent (`d-sent-1`, `m-sent-1`)

- A full screen of burgundy, without the nav (the logo small at the top left).
- The copper square (80) centred, then `d128` THANK YOU and a `lead24` two-line message: "within one working day" is a placeholder.
- Two outline buttons: BACK TO HOME and EXPLORE OUR ADDRESSES.

## Interactions (from the design and its review page)

- **Section entrance:** each section fades in and rises 56 px (opacity 1 s, transform 1.1 s, `cubic-bezier(.2,.8,.2,1)`). Its photo settles from scale 1.035 to 1 over 1.6 s. The first section is shown at once.
- **Home project panels:** each panel is `position: sticky; top: 0`, so each new one slides over the last.
- **Gallery** (per project):
  - Track: slides 1240 × 760 with gaps of 40 inside a 1680-wide window, so the next slide peeks. Moves are `translateX`, 0.9 s, on the design's ease.
  - Controls: counter "01 / 06", a 480 × 2 bar whose filled part is one slide's share, and 56 px prev/next buttons. Drag or swipe more than 40 px steps one slide.
- **Team slider:** cards 360 wide, gap 40, 4 visible (mobile: 260, gap 16, 1 visible). The counter shows "01 / 09"; the bar's filled part is 4/9. Buttons 56 (mobile 44).
- **Founders:** READ BIO toggles the biography over the photo (fade 0.6 s).
- **Journey timeline:**
  - **Left column (sticky under the nav):** the current year in `d240` Fired Clay, swapping with a 180 ms fade and rise. Under it, 16 squares (16 px, gap 6), one per year from 2011 to 2026, filled in Clay up to the year shown. Then "2010 · 03 / 12 · 2026" (`t15`, tabular).
  - **Right column:** a 1 px track, whose Clay progress grows to the current milestone. Milestones have 13 px square markers (filled when past or current) and are dimmed to .32, past ones .6, the current one 1. Each has a `d44` year and `t22` text.
  - **Current milestone:** the last whose top is above 55% of the viewport.
- **Portfolio filters:** four tabs switch the card set without leaving the page.
- **Nav:** sticky at the top, with the current page marked.

## Screens the design doesn't cover (built from its parts; the owner approves screenshots)

- The open mobile menu, the Portfolio dropdown, and hover and focus states.
- Privacy Policy, Terms of Use, Disclaimer and the 404 page.
- A job's own page and "Apply", the form's sent and error states inline, and the cookie banner.

## Owner-approved exceptions to the brand skill (ADR-0002)

The design wins where it departs from the brand rules:
- filled Fired Clay buttons (ENQUIRE, REGISTER YOUR INTEREST);
- Marcellus text not in upper case: names, the founder quote, item titles, at-a-glance text and statements;
- thin outline icons in Fired Clay on the project pages.

## Built differently from the drawing, on purpose (ADR-0002 §7)

- The nav's EN switch is hidden (English only).
- The footer's Legal column ends with "Cookie settings", after ©, so visitors can change their consent.
- The Follow column stays empty until the owner gives the LinkedIn and Instagram addresses.
- The mobile footer draws the supplied lock-up at 293 wide, where the drawing retyped the name in Marcellus.

## Content the design disagrees with itself on

See ADR-0001's open items: the area under development (1.5m+ or 1M+), the 2019 backer, cities (125+ or 650+) and the bracketed placeholders.
