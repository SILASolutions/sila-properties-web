# ADR-0009: Admin polish, and the undrawn screens

- **Status:** Proposed. Built while the owner was away; the owner reviews the milestones together (2026-11-30). The pictures are in `docs/approvals/m10/` and `public/admin-help/`.
- **Date:** 2026-11-30
- **Milestone:** M10 (BLUEPRINT §14)

## Context

The admin came from sila-web, so its words, help guides, tours and pictures described SILA Solutions: divisions, sectors, clients, insights and the projects map.

Some screens the design doesn't draw still had Solutions' look: the legal pages, the 404, and the visual editor's starting layouts. Their halftone hero, full-stopped titles and Solutions blocks made them stand out.

## Decisions

1. **Switched-off modules leave the admin** (engine change, port to sila-web with an empty list).
   - `src/payload/switched-off.ts` is a skin list. It names the modules this site keeps in its schema but doesn't use: insights, divisions, sectors and clients (ADR-0001, ADR-0004).
   - Their collections leave the admin's menu, and the fields that point at them leave its forms: People's, Downloads' and Leads' division, Users' division scope, and the link field's division preselect. Their data and API stay.
   - Turning a module on means taking it off the list.
   - A CTA can still preselect a project by linking to `/contact?project=<slug>` (ADR-0006).
2. **Leads by project.** The dashboard tallies the last 30 days' leads by project when they name one, and by division otherwise. A lead's timeline says which project it's for.
3. **The admin's words describe this site:**
   - the role descriptions and quick actions;
   - the map of the admin;
   - the guides: "Add a project" rewritten for the project record (card and hero, at a glance, overview, gallery, RERA), and the Insights guide removed;
   - themes named as this design's grounds, and pages that scroll down;
   - jobs with a team, and enquiries routed by project.

   The tours follow. All 42 help pictures were retaken from this admin.
4. **The starting layouts** for a new page start with the design's page hero and the design's blocks:
   - inner page: split, cards and the enquiry form;
   - story page: split, statements, the journey and the founder's words;
   - figures page;
   - text page.
5. **The legal pages** (privacy, terms, disclaimer) open with the page hero, as every inner page does: breadcrumb, Legal, and the title in capitals. The legal drafts' loader does the same, for when counsel's drafts arrive.
6. **The 404** takes the sent state's screen (d-sent-1): the copper square, Error 404, the title in balanced lines, a line, and the way home. The halftone field is gone.
7. **The block samples** (kitchen sink, thumbnails, starting layouts) set their headlines as the pages' seeds do, without the earlier drafts' full stops. So do the search and 404 titles. Ten thumbnails were retaken.

## Checks

- Lint and types pass, and the unit suites for the admin, blocks, seed and visual editor pass: help 58; admin, collections and globals 114; blocks, seed and visual editor 150.
- `pnpm help:screenshots` took 43 pictures from the running admin, and `pnpm thumbnails` retook the changed thumbnails.
- No schema change (`migrate:create` found none). Payload types were regenerated for one changed description.
- Pictures:
  - `docs/approvals/m10/404.jpg` and `legal-page.jpg`, at 1920 and 390;
  - `admin-start-map.jpg` and `admin-projects-create.jpg`.

## Open items

- **The admin's colours and logo** were set in M1 and are unchanged here.
- **The kitchen sink still lists Solutions' blocks** (the halftone hero, the diagrams, the insights grid). They stay in the block picker as the engine's, and no seeded page uses them. Hiding a block from the picker would be the next switch, if the owner wants it.
- **The search page** (/search) works but isn't linked or designed (ADR-0008).
