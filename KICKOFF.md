# Kickoff: the SILA Properties website

The owner's decision (2026-11-30) replaces the earlier "from scratch" plan: **standardise on the SILA Solutions engine and don't rework anything already solved.** The engine is copied from `../sila-web` (commit `eb4129e`); only the brand, design, blocks and content are new.

Read in this order, then begin:
1. **`CLAUDE.md`:** the rules for this project (brand, design, content, Payload, motion, API, code style, testing, working together, how the owner works).
2. **`docs/BLUEPRINT.md`:** the full plan. §0 decisions; §3 the engine bootstrap (M0); §4–9 the design system, content model and blocks; §11–12 accounts and deploy; §14 the milestones; §16 the traps already found.
3. **`reference/`:** the design (read-only). Open `reference/index.html` in a browser; `reference/v6/` holds desktop `d-*` and mobile `m-*` screens.

First steps:
1. Ask the owner, as a quiz, the open decisions in BLUEPRINT §0.3: the Partner Serif web licence, the engine modules to keep, and the desktop frame width.
2. Propose M0 (BLUEPRINT §3) as a short plan and wait for a yes.
3. Run M0, then continue milestone by milestone (§14). Each one ends with a pull request, CI green and the owner's approval.
