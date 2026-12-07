# ADR-0011: Hosting on Azure, with CI/CD on Azure Pipelines

- **Status:** Accepted. The owner asked to "migrate this fully to azure … vercel supa docker everything … via azure devops ci cd" (2026-12-07), and chose by quiz:
  - **Scope:** "Properties now, engine both". SILA Properties moves; the shared engine learns Azure beside S3, so sila-web keeps working unchanged.
  - **Code and pipelines:** "GitHub code, Azure Pipelines". Code and pull requests stay on GitHub; Azure Pipelines runs CI and releases.
  - **Hosting:** "Azure Container Apps".
  - **Accounts:** "Subscription only". Azure DevOps isn't set up yet.
- **Date:** 2026-12-07
- **Milestone:** M9 (staging), replacing BLUEPRINT §11–12's Vercel and Supabase.

## Context

BLUEPRINT §11 planned staging and production on Vercel (Mumbai) and Supabase (Mumbai), deployed from a computer, with CI on GitHub Actions.

The site is already live there:
- **Vercel:** the project `sila-properties-web`, at https://silaproperties.tech-web.site (deployed around 2026-12-03);
- **Database:** `sila_properties` (role `silap_app`) on **sila-web's free Supabase server**.

Sharing that server (0.5 GB of memory) slows both sites: queries stall for 15–35 seconds (measured 2026-12-07). So the move also carries the live site's database and its files across (open item 7).

## Decisions

### 1. Where each part runs

| Part | Was (plan) | Now |
|---|---|---|
| The site and the admin | Vercel, `bom1` | **Azure Container Apps**, Central India: the Docker image, one copy always on |
| Database | Supabase Postgres 17 | **Azure Database for PostgreSQL** flexible server 17, Burstable B1ms, Central India |
| Files | Supabase Storage over S3 | **Azure Blob Storage**: containers `media` (public read of each file) and `private` (never public) |
| Settings and secrets | Vercel's environment variables | **Azure Key Vault**, read by the app through its managed identity |
| Images | none (Vercel built from source) | **Azure Container Registry** (Basic) |
| Logs | Vercel's | **Log Analytics** |
| CI | GitHub Actions | **Azure Pipelines** (`azure-pipelines/ci.yml`), reporting on the GitHub pull request |
| Releases | `vercel deploy` from a computer | **Azure Pipelines** (`deploy.yml`): staging on every green main, production by hand with an approval |
| The seed | from a computer | **Azure Pipelines** (`seed.yml`), by hand |
| Scheduled jobs | Vercel Cron, daily on Hobby | the server's own timer, **every minute** (`local-cron.ts`, already in the engine) |
| File backups | a GitHub Action copying to Cloudflare R2 | Blob **versioning and soft delete**, 30 days |
| Database backups | Supabase daily (paid plan) | point-in-time restore: **7 days** on staging, **35** on production |
| Local services | Docker: Postgres, Mailpit | the same, plus **Azurite** (Azure Storage's emulator) and the production image (`--profile app`) |

**Central India (Pune)** is Azure's nearest full region to Mumbai. Its West India region (Mumbai) lacks Container Apps.

**What stays outside Azure,** because it isn't hosting:
- Google Workspace, for sign-in (Google, ADR-0031 in sila-web) and email (SMTP);
- Cloudflare Turnstile, the spam check on forms;
- Sentry, for errors and the jobs monitor.

Vercel Analytics and Speed Insights only run on Vercel, so they're off here. GA4 and Microsoft Clarity, after consent, are already planned (M12).

### 2. One copy of the site, always on

- **One copy.** Next.js keeps its page cache in the server's own memory and disk. A second copy wouldn't see the first one's cache refreshes, and would serve stale pages after an edit. So the app has one replica (`minReplicas = maxReplicas = 1`).
- **Always on.** A cold start would cost the first visitor several seconds.
- **Scaling out later** needs a shared cache handler (Redis): an engine change, with sila-web.
- **The jobs queue.** The always-on server runs it every minute itself, as on any long-running host. Scheduled publishing is now within a minute; on Vercel's Hobby plan it was daily.
- **Size:**
  - staging: 0.5 vCPU, 1 GiB;
  - production: 1 vCPU, 2 GiB.

### 3. The image is built per environment

- **The database.** The build pre-renders every published page, so it reads the environment's database, as Vercel's build did. Releases therefore migrate first, then build.
- **Baked-in values.** Next.js bakes the `NEXT_PUBLIC_*` values (the address, Sentry's DSN, Turnstile's site key) into the browser code.
- **Settings at build time.** The settings reach the build as a BuildKit secret mounted for the build step only, so no layer keeps them.
- **Tags.** Each image is tagged `<commit>-<environment>`.
- **Rolling back** is pointing the app at an earlier tag (`docs/RUNBOOK.md`).

### 4. Settings: Key Vault is the one source

- **One secret per setting,** secret or not, named like its variable (`database-url` for `DATABASE_URL`).
- **Tagged by who reads it:**
  - `app`: the site and its build;
  - `build`: the build only (Sentry's source-map token);
  - `ops`: the seed pipeline only (the super admins, the staging admin's password).
- **Written by Bicep:** the database's address and storage's settings. **Written by `scripts/azure/setup.mjs`:** the rest, from `.env.<env>.local`.
- **No value is printed** or put on a command line: through the environment, or a file deleted at once.
- **The pipeline** writes the settings it needs to a file readable only by itself, masks every value in its log, and deletes the file at the end.

### 5. The database's network (open before launch)

- **For now:** Postgres has a public endpoint, TLS only, a strong password, and a firewall that admits only Azure's own addresses (the app, the pipeline's agents).
- **Before launch:** private networking, with the app in a virtual network and Postgres reachable only from it. It needs a pipeline agent inside that network (or migrations run as a Container Apps job). It's an open item for M12.

### 6. Engine changes (in `engine` commits, to port to sila-web)

- **Storage** (`src/payload/storage.ts`, `src/lib/env.ts`):
  - Supabase's S3 or Azure Blob Storage, whichever group of variables is set; both at once is refused.
  - The Azure plugin (`@payloadcms/storage-azure`, at Payload's version) adds the same columns, so the schema is unchanged. `payload migrate:create` with Azure set found no storage change.
  - Photos may load straight from the public container (`AZURE_MEDIA_PUBLIC_URL`).
  - CVs and download files stream from the private container after Payload's access check.
  - Against Azurite, the site makes its containers itself.
- **The jobs monitor** watches the every-minute run on Container Apps.
- **robots.txt** keeps crawlers off a site with `SITE_ENVIRONMENT=staging`.
- **next.config:**
  - `output: 'standalone'` when `NEXT_OUTPUT=standalone` (the Dockerfile); Vercel builds as before;
  - the site's own address from `NEXT_PUBLIC_SERVER_URL` first;
  - Azure's media address allowed for images and in the CSP.

sila-web takes these unchanged and keeps its S3 settings.

### 7. A missing migration found on the way

The check above also found that M10 changed two default texts (the 404 title and the search title) without a migration: `m10_strings_defaults` (its own commit).

## Costs (estimates, per month, Central India, before tax)

| | Staging | Production |
|---|---|---|
| Container Apps (always on) | ~$20–30 | ~$55–65 |
| Postgres B1ms, 32 GB | ~$18 | ~$20 (35 days' backups) |
| Blob Storage, registry, Key Vault, logs | ~$8–12 | ~$10–15 (ZRS storage) |
| **About** | **$45–60** | **$85–100** |

Azure DevOps:
- free for up to 5 users;
- one Microsoft-hosted pipeline job at a time is free for private projects, once Microsoft grants it (a form, 2–3 working days);
- otherwise $40 a month for one parallel job.

## Checks

- **Unit tests:** the storage settings (S3, Azure, Azurite, mistakes, no value in errors) and the jobs monitor on Container Apps.
- **Integration** (`tests/int/storage-azure.int.spec.ts`, against Azurite):
  - a photo and its sizes go to the public container, readable directly;
  - a CV goes to the private container, unreadable directly;
  - deleting either deletes its files.
- **The production image,** built and run locally (`docker compose --profile app up --build`):
  - health in 2 seconds;
  - every page, the admin, robots, the sitemap and the share card answer 200;
  - a photo uploaded through the admin's API landed in Azurite, was served by the site, and went with its record.
- **The admin-password script:** sets a password, does nothing without its settings, and refuses an unknown address.
- **Not yet run on Azure:** the Bicep files and pipelines. They wait for the owner's subscription and Azure DevOps (below). The Bicep compiler couldn't be run here; the first `setup.mjs` run compiles and validates them.

## Open items

1. **The owner's setup** (`docs/RUNBOOK.md`, "Azure: first setup"):
   - install the Azure CLI and sign in;
   - create the Azure DevOps organisation, its project and the service connection, and request the free pipeline grant;
   - run `setup.mjs staging`;
   - create the three pipelines and the two environments (approval on production).
2. **Cut-over on GitHub:** once Azure Pipelines' CI is green, make its check the required one on `main`, and remove GitHub's `ci.yml`, `e2e-preview.yml` (Vercel previews) and `backup-storage.yml` (Supabase to R2).
   - They stay until then, so pull requests keep a required check.
   - `request-review.yml` stays: it's a GitHub feature, not CI/CD.
3. **Google sign-in:** add the staging address's callback to sila-web's OAuth client.
4. **Sentry:** create the project, the uptime check on `/api/health` and the alert rules (BLUEPRINT §11).
5. **Before launch (M12):**
   - private networking for Postgres;
   - the custom domain and its managed certificate on the Container App;
   - production's resources (`setup.mjs production`);
   - a restore drill (point-in-time restore into a new server) and a rollback drill.
6. **sila-web:** port the engine commits; it can move the same way later.
7. **Move the live site's data:**
   1. the `sila_properties` database's `payload` schema, with `pg_dump` / `pg_restore`, into Azure's Postgres;
   2. its files, from its Supabase Storage buckets into the `media` and `private` containers, under the same names;
   3. then point silaproperties.tech-web.site at the Container App, and retire the Vercel project and the `sila_properties` database.
   
   Do it once staging on Azure is proven, in a quiet hour, with the admin frozen for edits meanwhile.
