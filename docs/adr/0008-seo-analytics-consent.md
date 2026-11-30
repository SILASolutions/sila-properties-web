# ADR-0008: SEO, analytics and consent

- **Status:** Proposed. Built while the owner was away; the owner reviews the milestones together (2026-11-30). The share cards are in `docs/approvals/m8/`.
- **Date:** 2026-11-30
- **Milestone:** M8 (BLUEPRINT §9 and §14)

## Context

The engine already does most of M8, and it's kept as it is:
- one `docMetadata` for every page (title, description, canonical, alternates, share card, robots), with the SEO fields and their check in the admin;
- robots.txt, the sitemap and redirects (308);
- structured data: the Organization and WebSite on the home page, the office as a LocalBusiness on Contact, Article, JobPosting, and BreadcrumbList for nested pages;
- the cookie banner (words from the Cookie consent global), with GA4, Clarity and Vercel Analytics loading only after consent, and withdrawn from the footer's Cookie settings;
- `track()` events: `lead_submit`, `apply_submit`, `download` and `cta_click`.

M8 adds what a real-estate site needs, and fixes what the build showed.

## Decisions

1. **A project is a place.** Its page adds a schema.org `Residence` (a `Place` for workplaces), built from its record:
   - its address (city, state, India) and its point on the map, when the record has one;
   - each RERA registration as an identifier (`PropertyValue`, with the authority as `propertyID`);
   - BreadcrumbList as before (Home, Portfolio, the project).

   A placeholder such as the seed's "[to confirm]" shows on the page for review, but is never given to search engines.
2. **RERA in the metadata.** A project's description always ends with its RERA registration ("MahaRERA P5…"), whether the default or the editor's own, unless the text already has it. The law asks for this on a project's advertisements. The default no longer repeats the place when the tagline names it.
3. **The company stays an `Organization`**, the engine's, and not a `RealEstateAgent`: SILA Properties develops its projects; it doesn't broker them. The office on Contact stays a `LocalBusiness`.
4. **A role's page** adds its BreadcrumbList (Home, Careers, the role) to its JobPosting.
5. **The thank-you page is noindex.** It's a step in the enquiry, not a page to find. Page seeds gain a `noindex` option.
6. **Engine fix: the sitemap lists only what may be indexed.** Pages, jobs, insights and projects marked noindex are left out (port to sila-web).
7. **The share card is the skin's** (engine change, port to sila-web).
   - Its look, colours and fonts move to `src/design/og-card.tsx`, which `/api/og` reads, as the engine reads the themes and buttons. Its colours are named by role, not by SILA Solutions' palette.
   - This site's card has a Deep Burgundy ground with the stacked wordmark in white, the label in Champagne, and the title in the display face's capitals. Under the title come the gradient line, then a rule with the copper square.
   - The home page's card has the site's name (engine fix: it said "Home"). This site draws it as the wordmark itself, large and with its clear space, since the name is never retyped as a logo.
   - The design-rules test exempts that one file from the colour rule, because Satori reads no CSS variables. `og.test.ts` keeps each value equal to its token.
8. **Analytics** (engine changes, port to sila-web):
   - **Fix:** `lead_submit` was sent after a form's redirect to its thank-you page, so it was never sent. It now goes first, and carries the project.
   - **`visit_request`:** an enquiry with a preferred visit date.
   - **`brochure_download`:** a download link may name its event (`data-event`) and what it's for (`data-event-item`). `brochure_download` is the only name allowed besides `download`. The project's brochure button names it, with the project.
   - The snap scroller is off here, so `scroll_section_view` doesn't occur.
9. **Accessibility fix:** the project hero's breadcrumb landmark was named "Portfolio". It's now "Breadcrumb", like every other.

## Checks

- Unit, with new tests for the sitemap, the project's data and RERA line, the share card's mark, and the enquiry's events before a redirect. The whole suite passed before the last commits (483 tests); the touched suites pass after them.
- Browser:
  - `seo-consent.e2e`, 4 of 4, rewritten for this site:
    - nothing loads before consent;
    - after Accept all: GA4, Clarity, `cta_click`, `download`, and `brochure_download` with its project;
    - an enquiry from Inner Circle, whose `lead_submit` and `visit_request` arrive before it lands on /thank-you;
    - withdrawing consent;
    - robots and the sitemap (with /thank-you left out), the structured data, the share card, and the thank-you page's noindex.
  - `projects.e2e`, 4 of 4, rewritten (it tested SILA Solutions' map):
    - the Portfolio's tabs and the address at 1920 and 390;
    - a project's page and its data;
    - a project a publisher adds in the admin appears under its tab.
  - `careers.e2e`, 5 of 5, with the role's breadcrumb data.
- Integration, run because the seed changed: seed, hardening and api, 15 of 15.

## Open items

- **RERA numbers** (all six projects) replace the placeholders. Until then search engines get no RERA identifier.
- **Each project's coordinates** (Admin → Projects → geo) give it a point on the map in its data.
- **GA4 and Clarity IDs**, set in Site Settings at launch. DebugView is checked with the real property then.
- **The Organization's `sameAs`** comes from the footer's social links, which are empty until they're added (M1).
- **Top-level pages** (About, People…) show a two-step breadcrumb but carry no BreadcrumbList. The engine emits trails only for nested pages. That's left as it is.
- **The search page** (/search) works but isn't designed or linked. Its title is still the engine's ("SEARCH THE SITE."). Does the owner want search (BLUEPRINT §0.3)?
- **`leads.e2e`** (the Mailpit end-to-end) still drives the engine's old enquiry selects (ADR-0006).
