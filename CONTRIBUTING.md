# Working on the SILA Solutions website

This is SILA Solutions' website and its admin: Next.js with Payload CMS, on Postgres, styled to the "Further Together" design. Every word and photo on the site is edited in the admin.

Read these first:

- **`CLAUDE.md`:** the project's rules, in short. Everyone follows them, people and AI assistants alike.
- **`docs/adr/`:** why things are the way they are, one decision per file.
- **`docs/BLUEPRINT.md`** (the full spec) and **`docs/RUNBOOK.md`** (how the live site is run).

## 1. Set up your laptop (once)

You'll need Git, Docker Desktop (running), Node.js 24, and VS Code or another editor.

**Get the code.**

1. On GitHub, open `SILASolutions/sila-web` and click **Fork**, which makes your own private copy.
2. Clone your fork, then link it to the original so you can keep it up to date:
   ```bash
   git clone https://github.com/<your-username>/sila-web.git
   cd sila-web
   git remote add upstream https://github.com/SILASolutions/sila-web.git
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

Postgres runs on port 5432. Mailpit, which catches every email the site sends, is at http://localhost:8025.

**Make your settings file.** Copy `.env.example` to `.env.local`, then fill in:

- **`PAYLOAD_SECRET`, `PREVIEW_SECRET`, `CRON_SECRET`:** a different random string each. Make one with:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- **For emails to land in Mailpit:** `SMTP_HOST=localhost`, `SMTP_PORT=1025`, `SMTP_USER=dev`, `SMTP_PASS=dev`, `EMAIL_FROM=website@example.test`, `EMAIL_FROM_NAME=Website (local)`.
- **Everything else:** leave `DATABASE_URL` and `NEXT_PUBLIC_SERVER_URL` as they are, and leave the storage, Sentry, Google, Turnstile and analytics settings empty. Without them the site runs fully on your laptop: photos are stored on disk, and Google sign-in doesn't show.

`.env.local` stays on your laptop: Git ignores it. Never paste real staging or production keys into it.

**Load the sample content, then start the site:**

```bash
pnpm seed     # the full reference site; takes a few minutes; safe to run again
pnpm dev      # http://localhost:3000
```

Open http://localhost:3000/admin. The first time, it asks you to create an account; that account is your local super admin.

If port 3000 is taken, run `pnpm dev -p 3001` and set `NEXT_PUBLIC_SERVER_URL=http://localhost:3001`.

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
2. **Make a branch** named after the task: `git switch -c feat/leaders-slider-arrows`. Use `fix/…` for a bug and `docs/…` for documentation.
3. **Work in small commits.** Messages follow Conventional Commits, e.g. `feat(blocks): add arrows to the leaders slider` or `fix(forms): keep the division after an error`. A check refuses other formats.
4. **Before pushing,** run `pnpm lint && pnpm typecheck && pnpm test`. For a visible change, also look at it in the browser at 1440 and 390 wide, and run the relevant browser tests (`pnpm e2e`, `pnpm e2e:visual`).
5. **Push to your fork:** `git push -u origin feat/leaders-slider-arrows`.
6. **Open a pull request** on GitHub into `SILASolutions/sila-web` `main`, and fill in the template. CI checks it: the type check, lint, tests, migrations and a production build. A review is requested from the maintainer automatically.
7. **Review:** comments come on the pull request. Push more commits to the same branch to answer them. When it's approved and CI is green, the maintainer merges it.
8. **After the merge,** delete the branch and update your `main` as in step 1.

Deploying to the staging site is the maintainer's job. Merging doesn't deploy.

## 3. The rules that matter most

The full list is in `CLAUDE.md`; these are the ones people most often trip on:

- **Design:**
  - Colours, sizes and fonts come only from the design tokens (`src/design/tokens.css`). No new colours, fonts, rounded corners, shadows or icon libraries.
  - Every block must look right in all three themes (cotton, ink, navy) at both widths.
  - When unsure how something should look, match the reference design (`reference/design-reference.html`, open with `?still`), and never edit that file.
- **Content:**
  - No words typed into components: every word comes from the admin.
  - Figures ("450M+") come from the admin's Figures.
  - Every image needs alt text.
- **Code:**
  - TypeScript strict, no `any`; server components unless something must run in the browser; named exports.
  - Changed a collection or a field? Run `pnpm payload generate:types` and `pnpm payload migrate:create`, and commit both.
  - A new package needs a one-line reason in the pull request.
- **Safety:**
  - Never commit secrets or `.env` files.
  - Never log personal data (emails, phone numbers, CVs).
  - Editors must never be able to publish.
- **When in doubt, ask** before changing how something looks or works. A short question saves a long rework.

## 4. Getting help

Ask the maintainer on the pull request or in chat. For how a part works, its decision record in `docs/adr/` usually explains it, and `CLAUDE.md` lists them all.
