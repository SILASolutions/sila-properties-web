# SILA Properties website

SILA Properties' public website and its admin: Next.js with Payload CMS on Postgres, reproducing the design in `reference/`, with every word and photo editable in the admin. It runs on the same engine as the SILA Solutions website (`SILASolutions/sila-web`); only the brand, design, blocks and content are its own.

- **Set up and contribute:** `CONTRIBUTING.md`.
- **The rules:** `CLAUDE.md`.
- **The plan and milestones:** `docs/BLUEPRINT.md`.
- **Why things are as they are:** `docs/adr/` (start with ADR-0001).

```bash
docker compose up -d        # Postgres on 5433, Mailpit on http://localhost:8026
cp .env.example .env.local  # then fill in the secrets (see CONTRIBUTING.md)
pnpm install
pnpm seed
pnpm dev -p 3010            # http://localhost:3010 and /admin
```
