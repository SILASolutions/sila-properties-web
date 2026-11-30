# ADR-0007: Careers

- **Status:** Proposed. Built while the owner was away; the owner reviews the milestones together (2026-11-30). The pictures are in `docs/approvals/m7/`.
- **Date:** 2026-11-30
- **Milestone:** M7 (BLUEPRINT §9 and §14)

## Context

The engine already has the careers module, and it's kept as it is:
- jobs, closed by an hourly task after their closing date;
- the application with its CV checks (PDF or DOCX, up to 5 MB, by the file's own bytes);
- CVs in private storage, opened only by HR;
- the hiring pipeline in the admin;
- JobPosting data for Google for Jobs.

The design draws the open roles on Careers (`d-careers-1`, `m-careers-1`): a row per role, and a panel when there are none. It doesn't draw a role's page or the open application.

## Decisions

1. **Jobs gain a team.** The row's second column is "Team". It's a plain field on the job. The engine's division stays in the schema, out of the admin, because this site has no divisions (ADR-0004).
2. **The row as drawn:**
   - It sits between 1px rules and is 136 tall: the 56 button with 40 above and below.
   - The title is t56, as written, not in capitals (ADR-0002's exception for item titles), at x 120.
   - The team sits at x 858, and the city and type at x 1196, with a dot between them.
   - Apply sits at the right and goes to the role's form (`#apply`). It names its role for screen readers (`aria-describedby`).
   - On phones the row reads straight down.

   Measured to within 1px at both frames.
3. **No filters unless asked for.** The design draws none, so the block has "Show filters" (team, city, type), off by default, for when the list grows long.
4. **A role's page is built from the design's own parts** (no design):
   - the page hero's layout: the breadcrumb (Home / Careers / role), the team as its label, the title in capitals, the city and type as its sub-label, and the experience, the openings, Apply and the closing date in the copy column;
   - the description in an 840 reading column, with Fired Clay square markers on its lists;
   - the application on the enquiry band's layout.
5. **The application looks like the enquiry form.**
   - Each label sits in its field's row and rises once the field is filled. Required fields have an asterisk, and the fields run three across.
   - The CV is a row like the others: its hint is at the right and the file's name shows once chosen. Keyboard focus shows on the row.
   - The form's words are Module Strings'. The placeholders it no longer shows are removed.
6. **The open application:** `/send-your-cv` is the application band alone (Send us your CV, the design's own line, the form), centred like the enquiry band. It clears the nav as the thank-you page does.
7. **No roles are seeded.** The site shows the empty panel until HR opens a role. The careers e2e spec opens its own role, then removes it.

## Fixes found on the way

- **Phones:** every screen with a title over a sub-label (About, Careers, Contact) sets the sub-label 39.5 under the capitals.
  - The split header had 20 and the stacked one 7; both now have 28, as on desktop.
  - The project pages' 32 belongs to a different block and is unchanged.
- **Careers on desktop:**
  - the empty panel's line is t32, not t28, so it wraps where the design does;
  - the line under the list is t18, not t15.
- **The consent box** started at the right when its text was short. It now starts at the form's left.
- **The admin's block picker:** the M5 blocks used groups outside the picker's set. They're now under Collections (Portfolio grid, Projects showcase, Founders) and Lists (Partners grid).
- **The leftover `.navy` selectors** (SILA Solutions' theme) are removed from the skin's styles.

## Checks

- `pnpm lint`, `pnpm typecheck` and Prettier pass. The whole unit suite passes (90 files, 475 tests).
- Integration, run because careers and the seed changed: careers, seed, hardening and workflow, 31 of 31.
- Browser: `careers.e2e`, 5 of 5:
  - the row and Apply;
  - the role's JobPosting data and breadcrumb;
  - an application with a CV, through to its Mailpit confirmation;
  - the CV answering HR only;
  - the pipeline.
- The migrations `m7a_careers_drops` and `m7b_careers_adds` were applied to the dev database, and it was reseeded.
- Pictures at 1920 and 390 (`docs/approvals/m7/`). The role in them was a screenshot fixture, since deleted.

## Open items

- **Roles:** HR opens the first ones (title, team, city, type, closing date and description).
- **How HR hears of an application.** The engine sends no email to HR. HR sees new applications in the admin's pipeline, and an HR system can listen for the `application.created` webhook (ids only). An email to HR would be a small engine addition, if the owner wants one.
- **An integration run pushes the schema into the dev database** and leaves a `dev` marker, which the next migrate stops on. It was removed through Payload. The integration config could use its own database (`sila_properties_ci` exists).
