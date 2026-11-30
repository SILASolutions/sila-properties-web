# Legal texts: drafts for counsel

The website's privacy, terms and cookie pages, as drafts for SILA Properties' counsel. **None exist yet.** Until they do, the seed (`src/seed/pages/legal.ts`) publishes "legal review pending" placeholders for the Privacy Policy and the Terms of Use, and the design's own disclaimer text on the Disclaimer page, so a fresh database never publishes unreviewed legal text.

When drafts arrive, put them here as Markdown:

- `privacy-policy.md`: the Privacy Policy (`/privacy`).
- `terms-of-use.md`: the Terms of Use (`/terms`).
- `cookie-policy.md`: the Cookie Policy (`/cookies`, a new page).

Each starts with a `# Title`, has a section per `##` heading (`###` for subheadings, `-` lists, and tables, which become lists), and ends with the notes for counsel after a `---` line, which aren't part of the text. `src/seed/legal-markdown.ts` reads this format.

**To preview them on the site:** `pnpm payload run src/seed/legal-drafts.ts` saves them in the CMS as unpublished drafts of those pages. Admin → Content → Pages → the page → Preview shows them. The live pages keep their text. Run it again after editing these files.

**How these reach the website:**

1. Counsel reviews the drafts.
2. Once the text is agreed, a publisher pastes it into the pages in the admin (Content → Pages) and publishes it; the footer's legal links gain the Cookie Policy.
3. Update these files to match, so the repo keeps the published wording.
