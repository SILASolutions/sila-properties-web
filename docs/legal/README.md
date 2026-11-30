# Legal texts: drafts for counsel

The website's privacy, terms and cookie pages, drafted on 2026-11-12 from what the website actually does, for SILA's counsel to correct. Nothing here is published.

- [privacy-policy.md](privacy-policy.md): the Privacy Policy (`/privacy`).
- [terms-of-use.md](terms-of-use.md): the Terms of Use (`/terms`).
- [cookie-policy.md](cookie-policy.md): the Cookie Policy (`/cookies`, a new page).

Each ends with notes for counsel, which aren't part of the text.

**To preview them on the site:** `pnpm payload run src/seed/legal-drafts.ts` saves them in a CMS as unpublished drafts of the Privacy Policy and the Terms of Use, and makes the Cookie Policy page as an unpublished draft. Admin → Content → Pages → the page → Preview shows them. The live pages keep their text. Run it again after editing these files.

**How these reach the website:**
1. Counsel works on the Word file in `review/` (not in git; it holds the same drafts).
2. Once the text is agreed, a publisher pastes it into the pages in the admin: Content → Pages → Privacy Policy, Terms of Use, and the new Cookie Policy page. A publisher then publishes it, and the footer's legal links gain the Cookie Policy.
3. Update these files to match, so the repo keeps the published wording.

The seed (`src/seed/pages/legal.ts`) keeps the "legal review pending" placeholders until then, so a fresh database never publishes unreviewed legal text.
