# Working on the SILA Properties website

This is SILA Properties' website and its admin: Next.js with Payload CMS, on Postgres, reproducing the design in `reference/`. Every word and photo on the site is edited in the admin. It runs on the same engine as the SILA Solutions website (`SILASolutions/sila-web`); only the brand, design, blocks and content differ.

Read these first:

- **`CLAUDE.md`:** the project's rules, in short. Everyone follows them, people and AI assistants alike.
- **`docs/adr/`:** why things are the way they are, one decision per file.
- **`docs/BLUEPRINT.md`** (the full plan) and **`docs/RUNBOOK.md`** (how the live site is run).

## 1. Set up your laptop (once)

You'll need Git, Docker Desktop (running), Node.js 24, and VS Code or another editor.

**Get the code.**

1. On GitHub, open `SILASolutions/sila-properties-web` and click **Fork**, which makes your own private copy.
2. Clone your fork, then link it to the original so you can keep it up to date:
   ```bash
   git clone https://github.com/<your-username>/sila-properties-web.git
   cd sila-properties-web
   git remote add upstream https://github.com/SILASolutions/sila-properties-web.git
   ```
3. Install the packages:
   ```bash
   corepack enable
   pnpm install
   ```

**Start the database and a test mailbox:**

```bash
docker compose up -d
```

Postgres runs on port 5433. Mailpit, which catches every email the site sends, is at http://localhost:8026. (These differ from sila-web's 5432 and 8025, so both sites can run on one laptop.)

**Make your settings file.** Copy `.env.example` to `.env.local`, then fill in:

- **`PAYLOAD_SECRET`, `PREVIEW_SECRET`, `CRON_SECRET`:** a different random string each. Make one with:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- **For emails to land in Mailpit:** `SMTP_HOST=localhost`, `SMTP_PORT=1026`, `SMTP_USER=dev`, `SMTP_PASS=dev`, `EMAIL_FROM=website@example.test`, `EMAIL_FROM_NAME=Website (local)`.
- **Everything else:** leave `DATABASE_URL`, `NEXT_PUBLIC_SERVER_URL` and the `MAILPIT_*` lines as they are, and leave the storage, Sentry, Google, Turnstile and analytics settings empty. Without them the site runs fully on your laptop: photos are stored on disk, and Google sign-in doesn't show.

`.env.local` stays on your laptop: Git ignores it. Never paste real staging or production keys into it.

**Load the sample content, then start the site:**

```bash
pnpm seed           # the reference site's content; safe to run again
pnpm dev -p 3010    # http://localhost:3010
```

Open http://localhost:3010/admin. The first time, it asks you to create an account; that account is your local super admin.

This site uses port 3010 because 3000 belongs to another app on the maintainer's computer and 3001–3002 to sila-web. If you change it, set `NEXT_PUBLIC_SERVER_URL` to match.

**Check it all works:**

```bash
pnpm lint && pnpm typecheck && pnpm test
```

## 2. For every task

1. **Start from the latest code:**
   ```bash
   git switch main
   git pull upstream main
   git push origin main
   ```
2. **Make a branch** named after the task: `git switch -c feat/project-gallery-arrows`. Use `fix/…` for a bug and `docs/…` for documentation.
3. **Work in small commits.** Messages follow Conventional Commits, e.g. `feat(blocks): add arrows to the project gallery` or `fix(forms): keep the project after an error`. A check refuses other formats.
4. **Before pushing,** run `pnpm lint && pnpm typecheck && pnpm test`. For a visible change, also look at it in the browser at 1920 and 390 wide, and run the relevant browser tests (`pnpm e2e`, `pnpm e2e:visual`).
5. **Push to your fork:** `git push -u origin feat/project-gallery-arrows`.
6. **Open a pull request** on GitHub into `SILASolutions/sila-properties-web` `main`, and fill in the template. CI checks it: the type check, lint, tests, migrations and a production build. A review is requested from the maintainer automatically.
7. **Review:** comments come on the pull request. Push more commits to the same branch to answer them. When it's approved and CI is green, the maintainer merges it.
8. **After the merge,** delete the branch and update your `main` as in step 1.

Deploying to the staging site is the maintainer's job. Merging doesn't deploy.

## 3. The rules that matter most

The full list is in `CLAUDE.md`; these are the ones people most often trip on:

- **Design:**
  - Colours, sizes and fonts come only from the design tokens (`src/design/tokens.css`). No new colours, fonts, rounded corners, shadows or icon libraries.
  - Every block must look right in every section theme at both widths.
  - When unsure how something should look, match the reference design (open `reference/index.html`; the screens are in `reference/v7/`), and never edit anything in `reference/`.
- **Content:**
  - No words typed into components: every word comes from the admin.
  - Figures come from the admin's Stats.
  - Every image needs alt text.
  - Each project page shows its RERA registration; legal text comes from the admin, never from code.
- **Code:**
  - TypeScript strict, no `any`; server components unless something must run in the browser; named exports.
  - Changed a collection or a field? Run `pnpm payload generate:types` and `pnpm payload migrate:create`, and commit both.
  - A new package needs a one-line reason in the pull request.
  - The engine (shared with sila-web) changes only with a decision record, in a commit scoped `engine`, and the change is ported to the sister site.
- **Safety:**
  - Never commit secrets or `.env` files.
  - Never log personal data (emails, phone numbers, CVs).
  - Editors must never be able to publish.
- **When in doubt, ask** before changing how something looks or works. A short question saves a long rework.

## 4. Getting help

Ask the maintainer on the pull request or in chat. For how a part works, its decision record in `docs/adr/` usually explains it, and `CLAUDE.md` lists them all. For the engine's older decisions, see sila-web's `docs/adr/0001…0031`.
