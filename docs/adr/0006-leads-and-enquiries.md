# ADR-0006: Leads, enquiries and site visits

- **Status:** Proposed. Built while the owner was away; the owner reviews the milestones together (2026-11-30).
- **Date:** 2026-11-30
- **Milestone:** M6 (BLUEPRINT §9 and §14)

## Context

The engine's form pipeline already does most of M6, and it is kept as it is:
- form-builder forms;
- Turnstile, the honeypot and the database rate limit;
- the lead with its first touch and consent;
- the team's email and the auto-reply as jobs;
- gated downloads.

The design's enquiry form asks for a project, who the visitor is and a preferred visit date, and its sent state is a screen of its own (ADR-0005).

## Decisions

1. **The answers become lead fields.** A `beforeChange` hook on Leads (`Leads/from-answers.ts`) fills these from the stored answers when a lead is created:
   - `project` (its slug, from the `project` answer);
   - `profile` (from `iAm`);
   - `visitDate` (`DD / MM / YYYY` or ISO, else nothing).

   It fills only empty fields, so sales can correct a lead. The engine's submit pipeline is untouched.
2. **Routing by project (engine change, to port).**
   - A form's routing gains `field`: the answer that picks the rule. It defaults to `division`, so sila-web behaves as before.
   - The seeded enquiry form routes on `project`. Sales adds a rule per project (its slug, then the inboxes) and the default inboxes before launch.
3. **The sent state** is the seeded `/thank-you` page. The enquiry form redirects there (ADR-0005).
4. **Brochures** stay direct downloads (owner, M0). A project's `brochure` points at a Download, ungated, and its button shows once linked.

## Checks

- Unit: the visit-date reading (separators, ISO, impossible dates).
- Integration:
  - a new `enquiry.int.spec.ts`: the lead gets its project, profile and visit date, and the team's email goes to the project's rule, not the default;
  - `forms.int.spec.ts` (the engine's pipeline) still passes;
  - the full integration suite passed before this change (56 of 56).
- Migration `m6_routing_field`, applied to the dev database.

## Open items

- **The phone field's country picker** (the design's flag, +91 and menu). Until then "+91" is the field's hint.
- **The routing inboxes:** sales adds them.
- **The leads CSV export** (`Leads/export-csv.ts`, engine) doesn't yet list the project, profile and visit date.
- **The Mailpit end-to-end spec** (`leads.e2e`) still drives the engine's old selects; it's rewritten with this form.
