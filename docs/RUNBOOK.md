# Production runbook

> **SILA Properties runs on Azure** (ADR-0011): the "Azure" sections below are this site's. From "The pieces (sila-web)" on, the page is sila-web's Vercel and Supabase runbook, kept for its procedures only: its addresses, account names and monitors are SILA Solutions'.

How to set up, deploy, roll back, restore and rotate secrets for the SILA Properties website. It's written for whoever runs the site: SILA's developer or an agency. Until each step has been practised on staging, it's the plan (`docs/LAUNCH_CHECKLIST.md`).

## Azure: the pieces

| Piece | Where | Notes |
|---|---|---|
| Site and admin | Azure Container Apps `silap-stg-web` / `silap-prod-web`, Central India | One copy, always on; each release is a new revision. It runs the jobs queue every minute itself |
| Database | Azure Database for PostgreSQL `silap-<env>-pg` (17, B1ms) | Payload's tables in the `payload` schema. Point-in-time restore: 7 days (staging), 35 (production) |
| Files | Blob Storage (`silap<env>…`): containers `media` (public read) and `private` (never public) | Versioning and soft delete keep any file for 30 days |
| Settings | Key Vault `silap-<env>-kv-…` | One secret per setting, tagged `app`, `build` or `ops` (ADR-0011) |
| Images | Container Registry (`silap<env>…`), tag `<commit>-<env>` | |
| Logs | Log Analytics `silap-<env>-logs` | Container Apps > the app > Log stream, or Logs |
| CI and releases | Azure DevOps: pipelines `sila-properties-web-ci`, `-deploy`, `-seed` | Code and pull requests on GitHub |

Resource groups: `rg-sila-properties-staging` and `rg-sila-properties-production`. `<env>` is `stg` or `prod`.

## Azure: first setup (once per environment)

1. **Azure CLI** on the computer with `.env.staging.local`: `winget install Microsoft.AzureCLI`, then `az login` and `az account set --subscription <name>`.
2. **Azure DevOps** (dev.azure.com): an organisation and a project, `sila-properties`.
   - **Free pipeline minutes:** private projects get one Microsoft-hosted job only after asking, at https://aka.ms/azpipelines-parallelism-request (2–3 working days). Or buy one parallel job.
   - **Service connection** (Project settings > Service connections > Azure Resource Manager > Workload identity federation, automatic):
     - name it `sila-properties-azure`;
     - scope it to the subscription;
     - note its service principal's **object id** (Microsoft Entra ID > Enterprise applications).
3. **The environment's resources:** `node scripts/azure/setup.mjs staging --pipeline-principal <that object id>`.
   - It creates the resource group, then `infra/core.bicep` (5–10 minutes the first time).
   - It writes every setting from the file into Key Vault. The Postgres password is made on the first run and kept in the file.
   - It prints names and addresses only, never a value.
4. **Pipelines** (Pipelines > New pipeline > GitHub > `SILASolutions/sila-properties-web` > Existing YAML), installing the Azure Pipelines app on the repository when asked:
   - `azure-pipelines/ci.yml`, named **`sila-properties-web-ci`** (the deploy pipeline finds it by this name);
   - `azure-pipelines/deploy.yml`, as `sila-properties-web-deploy`;
   - `azure-pipelines/seed.yml`, as `sila-properties-web-seed`.
5. **Environments** (Pipelines > Environments): `sila-properties-staging` and `sila-properties-production`. Production gets an approval check, from the owner.
6. **First release:** run the deploy pipeline (or merge to main), then the seed pipeline for staging. The site's address is printed at the end of the release, and was printed by `setup.mjs`.
7. **On GitHub:** once the CI pipeline has passed, make its check the required one on `main` (Settings > Branches). Then remove `.github/workflows/ci.yml`, `e2e-preview.yml` and `backup-storage.yml` (ADR-0011).

## Azure: deploy

- **Staging:** automatic. When CI passes on `main`, `sila-properties-web-deploy` releases it (`azure-pipelines/templates/release.yml`):
  1. settings from Key Vault;
  2. `pnpm migrate`;
  3. the image, built with the environment's settings and pushed;
  4. `infra/app.bicep`, a new revision;
  5. `/api/health`, then the cache refresh.
- **Production:** run `sila-properties-web-deploy` by hand with "Release to production" ticked. It releases staging first, then waits for the owner's approval.
- **The seed:** `sila-properties-web-seed`, choosing the environment. It's safe to rerun. It also sets the admin's password from `ADMIN_EMAIL` and `ADMIN_PASSWORD` (Key Vault, `ops`): on staging, the `STAGING_ADMIN_*` values from `.env.staging.local`.
- **A setting changed** (a key rotated, SMTP added):
  1. edit `.env.<env>.local`;
  2. run `setup.mjs <env>` again;
  3. release, so the build and a new revision pick it up.
- **An infrastructure change** (`infra/core.bicep`): run `setup.mjs <env>` again. `infra/app.bicep` goes out with every release.
- **Scripts against staging or production** (migrate, seed, `payload run`) always set `PAYLOAD_DISABLE_PUSH=1`: the pipelines do. Otherwise Payload pushes its dev schema and the next migrate stops to ask.

## Azure: roll back

**The code only** (the bad release added no migration): point the app at the previous image, which takes seconds.

```bash
az acr repository show-tags -n <registry> --repository sila-properties-web --orderby time_desc -o tsv | head
az containerapp update -g rg-sila-properties-<staging|production> -n silap-<stg|prod>-web \
  --image <registry>.azurecr.io/sila-properties-web:<previous commit>-<staging|production>
```

The next release from `main` replaces it. Revert the bad commit first, so that release isn't the bad one again.

**With a migration:**
1. Release a fix forward: a new migration that undoes it, through the pipeline.
2. If data was lost, restore the database (below), then roll the code back.

## Azure: restore

- **The database** (point in time): Azure portal > the Postgres server > Restore.
  1. Choose the moment, into a **new** server.
  2. Check it; then either point `database-url` at it (`setup.mjs` with that address, then a release), or copy the rows needed back with `pg_dump` / `pg_restore`.
  3. Practise into a scratch server before launch.
- **A file:** Storage account > Containers > the container.
  - **Deleted:** show deleted blobs, then Undelete (within 30 days).
  - **Overwritten:** the file's Versions, then make the earlier one current.
  - **A whole container:** restore it from Deleted containers within 30 days.

## Azure: rotate a secret

1. Make the new value: in Azure for the storage key or the Postgres password; at Google, Sentry or Cloudflare for theirs; or `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` for `PAYLOAD_SECRET`, `CRON_SECRET` and `PREVIEW_SECRET`.
2. Put it in `.env.<env>.local` and run `setup.mjs <env>`.
   - **The storage key:** rotate it in the storage account, then rerun `setup.mjs` (core.bicep reads the current key).
   - **The Postgres password:** change `AZURE_PG_ADMIN_PASSWORD` in the file and rerun `setup.mjs`. It sets the server's password and `database-url` together.
3. Release, so a new revision reads it.

Changing `PAYLOAD_SECRET` signs everyone out.

## Azure: monitoring

- **Logs:** Container Apps > the app > Log stream (live), or Logs (`ContainerAppConsoleLogs_CL`).
- **Health:** `/api/health` (200 when the site reaches its database). The app's probes restart it after three failures.
- **Sentry** (to set up, BLUEPRINT §11):
  - errors;
  - the `jobs-queue` monitor, which on Azure expects a run every minute, so a silent monitor means the site is down;
  - an uptime check on `/api/health`.

## The pieces (sila-web)

| Piece | Where | Notes |
|---|---|---|
| App and admin | Vercel (Pro), from the SILA GitHub organisation's repo | `main` deploys to production; pull requests get previews |
| Database | Supabase Postgres (paid plan) | Payload's tables are in the `payload` schema |
| Files | Supabase Storage | `S3_MEDIA_BUCKET` (public images), `S3_PRIVATE_BUCKET` (CVs, gated downloads: never public). Set `S3_MEDIA_PUBLIC_URL` (the media bucket's public address) so photos load straight from storage: through the site's own file route they took 30–50 seconds each on Vercel (ADR-0028) |
| Email | Google Workspace SMTP | Sent from the jobs queue, every minute (Vercel Cron → `/api/jobs/run`, one run at a time) |
| Bot checks | Cloudflare Turnstile | |
| Errors | Sentry | Client and server |
| Uptime | Any monitor that polls a URL | `GET /api/health`: 200 `{ok:true}`, or 503 when the database is unreachable |

Secrets live only in Vercel's environment variables (Production and Preview) and, for the Storage backup, in GitHub Actions secrets. `.env.example` lists every variable.

**Off Vercel, one server per database.** Each `next dev` or `next start` runs the jobs queue itself, every minute (`src/lib/local-cron.ts`). Two servers on one database (say `pnpm dev` beside `pnpm start` for Lighthouse) take each other's jobs. A scheduled publish then refreshes only the cache of whichever server ran it, and the other keeps showing the old page. On Vercel every instance shares one cache, so this doesn't arise.

## Staging (now)

Staging runs on the owner's Vercel Hobby account (project `sila-web`) and the Supabase project `sila-web` (Mumbai, Free plan), deployed from a computer with the Vercel CLI. Its settings are in `.env.staging.local` on that computer (never committed).

**Address:** https://silasolutions.tech-web.site, a domain the owner added on 2026-11-28; Vercel now treats it as the production address, so canonical links and the admin's sign-in use it. The first address, https://sila-web-delta.vercel.app, redirects to it (308, set in the project's domain settings). Vercel Cron calls the deployment's own address, so the redirect doesn't touch it. Vercel builds it in Mumbai (`bom1`, beside the database) on Node 24, as `vercel.json` and `package.json` set. Staging has no email or Turnstile settings yet: forms still save, and emails wait for the Google Workspace account.

**Deploying staging from a computer:**
1. Migrations and the seed run from the computer with `.env.staging.local`'s settings. Use the transaction pooler (port 6543) for migrations. Use the session pooler (same host, port 5432) for the seed: the transaction pooler drops a connection held that long.
2. `vercel deploy --prod`. `.vercelignore` keeps local settings, the design reference, docs, the migrations' JSON snapshots and local uploads out, about 11 MB. `S3_MEDIA_PUBLIC_URL` is read at build time too (the security policy and the image optimiser allow that address), so redeploy after changing it.
3. Refresh the site's cache: `POST /api/site/revalidate` with the `CRON_SECRET` bearer.

**Scripts against staging or production** (`pnpm payload run …`, the seed) **must set `PAYLOAD_DISABLE_PUSH=1`.** Otherwise Payload starts in development mode, pushes its schema into that database, and leaves a `dev` row (batch -1) in `payload_migrations`. The next deploy's `payload migrate` then stops to ask "you've run Payload in dev mode … proceed?", which a build can't answer, and the deploy fails.
- **Happened on staging (2026-11-29).** The cure: remove that row through a Payload script run with `PAYLOAD_DISABLE_PUSH=1` (`payload.delete({ collection: 'payload-migrations', where: { batch: { equals: -1 } } })`), then redeploy.

**Google sign-in (ADR-0031):** a Google Cloud OAuth client made in SILA's Workspace (console.cloud.google.com, signed in with a SILA account):
1. APIs & Services → OAuth consent screen: app name "SILA Solutions admin", audience **Internal**.
2. Clients → Create client → Web application. Add the authorized redirect URIs `https://<site address>/api/users/oauth/google/callback`, plus `http://localhost:3001/api/users/oauth/google/callback` for local testing.
3. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_WORKSPACE_DOMAIN` (`silagroup.co.in`) in Vercel, then redeploy.

When the site moves to its own domain, add that domain's redirect URI to the client.

**Hobby limits:** crons run at most once a day. `vercel.json` runs the jobs queue daily at 09:30 IST (`0 4 * * *`; Hobby fires it any time in that hour), so emails and scheduled publishing wait for it. Sentry's `jobs-queue` cron monitor watches it, with the hour as its margin (ADR-0030). To send them sooner, a super admin opens `/api/payload-jobs/run` while signed in to the admin.

**Moving to Pro for launch:**
- set the cron in `vercel.json` back to `* * * * *`;
- move the Supabase project to a paid plan for daily backups.

## Deploy

**One address for the site.** Set `NEXT_PUBLIC_SERVER_URL` to the site's canonical address (for example `https://www.<domain>`), and in Vercel's Domains settings redirect the other host (the bare domain, or `www.`) to it. The admin takes its sign-in cookie only on requests from that address, or from the deployment's own Vercel addresses (Payload's CSRF allowlist, ADR-0019). Signing in at another address appears to work, then sends you back to the sign-in screen.

1. Merge a pull request into `main` after CI passes. CI runs:
   - typecheck, lint and format;
   - the dependency audit;
   - unit tests, migrations, integration tests and the build.

   The preview's e2e tests and Lighthouse budgets run when Vercel reports the preview ready.
2. Vercel builds with `pnpm migrate && pnpm build` (`vercel.json`). The migrations apply before the new code serves anything. A failed migration fails the deploy, and the previous deployment stays live.
3. After the deploy:
   - open the home page, a division page and `/admin`;
   - check `/api/health`;
   - look at Sentry for new issues in the first 15 minutes.

Schema changes always ship as committed migrations (CLAUDE.md). Never edit production's schema by hand.

**The admin's help pictures.** The guides in the admin's Help panel and help centre show pictures of the admin (ADR-0023). After a change to the admin's screens, retake them against a running site with the seed's content: `BASE_URL=http://localhost:3001 pnpm help:screenshots`, then commit `public/admin-help`. `ONLY=name,name` retakes just those. The visual editor's guide (ADR-0024) takes its pictures from the editor open on About, so the seed's About page must be there.

**The "Edit this page" bar.** Signed-in staff see it on the live site (ADR-0024). It shows only after `/api/users/me` names someone, so it never appears for visitors; if a colleague says it's missing, they need to open the admin once (which leaves its `sila-staff` hint) or they hid it for that visit.

## Roll back

- **Code only (no migration in the bad deploy):** Vercel → Deployments → the last good one → "Instant Rollback", or `vercel rollback <its url> --yes` from the CLI. It takes effect in seconds (practised on staging, 2026-11-29: 3s, with the live site serving the old build within 18s).
  - A rollback stops new deploys from going live by themselves. After the fix, `vercel promote <the fixed deployment's url> --yes` makes it live and turns that back on.
- **The bad deploy ran a migration:**
  - First check whether the old code works with the new schema. Most migrations only add columns or tables, so it usually does, and an Instant Rollback is enough.
  - If not, roll the schema back first: run `pnpm payload migrate:down` locally against production's `DATABASE_URL`. Each run undoes the latest batch.
  - Then roll back the code.
  - Take a database backup before any `migrate:down` (see below).
- **Content:**
  - Restore an older version from the document's Versions tab (publishers and super admins).
  - The audit log (System → Audit log) shows who changed what.

## Restore the database

Supabase takes daily backups on paid plans. The Point-in-Time Recovery add-on allows any moment; consider it before launch (BLUEPRINT §14).

1. Supabase → Project → Database → Backups.
2. Choose the daily backup, or with PITR, the moment before the problem.
3. A restore replaces the whole database. The site is unavailable for a few minutes, and anything since the backup (new leads, applications) is lost.
   - To recover only some records, restore into a new Supabase project instead.
   - Then copy the rows across with `pg_dump --schema=payload --table=…` and `psql`.
4. After a restore:
   - call `POST /api/site/revalidate` (with `CRON_SECRET`) so the pages read the restored content;
   - check the site and `/admin`.

## Restore files

The `Back up Storage` workflow (`.github/workflows/backup-storage.yml`) copies both buckets every night at 03:00 IST into `<BACKUP_S3_BUCKET>/<date>/<bucket>`.

- **The backup bucket:**
  - private, encrypted at rest;
  - a lifecycle rule that deletes copies after 30 days (the private bucket holds CVs; keep no more than the privacy policy allows).
- **To restore:**
  - copy the date's folder back with `aws s3 sync` (the same commands as the workflow, reversed);
  - or upload single files in Supabase's Storage browser.
  - Files keep their names, so the database's records find them again.

## Rotate secrets

Rotate a secret when someone with access leaves, when one may have leaked, and at least yearly. For each one:
1. create the new value;
2. set it in Vercel (Production and Preview);
3. redeploy;
4. revoke the old value.

| Secret | Where it's made | What changes when it rotates |
|---|---|---|
| `DATABASE_URL` | Supabase → Database → reset password | Nothing for visitors. Update local `.env.local` copies too |
| `PAYLOAD_SECRET` | Any 32+ random bytes | Every admin is signed out. Rate-limit windows reset |
| `CRON_SECRET` | Random | Vercel Cron picks it up on redeploy. Update anything else that calls the jobs or revalidate endpoints |
| `PREVIEW_SECRET` | Random | Open preview links stop working |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | Supabase → Storage → S3 access keys | Also update the GitHub Actions secrets used by the backup |
| `SMTP_PASS` | Google Workspace app password for the sending account | Emails queue and retry until it's fixed, then send |
| `TURNSTILE_SECRET_KEY` | Cloudflare → Turnstile → the widget → rotate | Forms refuse submissions while the old key is out and the new one isn't deployed. Rotate during a quiet hour |
| `GOOGLE_CLIENT_SECRET` | Google Cloud → APIs & Services → Credentials → the sila-web admin client → add a secret, then delete the old one | Sign-ins with Google in progress fail once; passwords keep working |
| `SENTRY_AUTH_TOKEN` | Sentry → Settings → Auth tokens | Source maps upload with the next build |

## Monitoring and alerts

- **Sentry:** organisation `silagroup`, project `sila-web` (Next.js, EU region: events go to `*.ingest.de.sentry.io`), set up on 2026-11-29. Set `SENTRY_DSN` and `NEXT_PUBLIC_SENTRY_DSN` (the project's DSN; Vercel asks for `--type config` for the public one), and `NEXT_PUBLIC_SENTRY_ENVIRONMENT` (`staging` on staging; leave it unset on production). Each deployment is a release. The browser SDK loads after the page does, so it never slows the first paint (ADR-0015). Source maps upload during the build with `SENTRY_ORG`, `SENTRY_PROJECT` and `SENTRY_AUTH_TOKEN` (an org token: `sentry token create silagroup/<name>`; set on staging). Copying a token out of a terminal can cut it short: test it before saving (an org token starts with `sntrys_`). Alert rules (both made on `sila-web`, emailing the `silagroup` team):
  - *A new issue is created:* email the developers.
  - *An event with the tag `alert:email-failed`:* email the developers and the site owner. An email (a lead's notification, an auto-reply or an applicant's confirmation) failed four times and won't be retried.
- **Uptime:** poll `https://<domain>/api/health` every minute. Alert after two failures. On staging it's Sentry's uptime check "Site health (staging)" (`sila-web`, id 2774576, 5s timeout, environment `staging`, owned by the `silagroup` team): `sentry api projects/silagroup/sila-web/uptime/ --method POST` made it (ADR-0030). Make a second one for the production address at launch.
- **Field performance:** Vercel Speed Insights and Web Analytics. The site loads them on Vercel, after analytics consent (ADR-0015 §15). Turn both on in the Vercel project (Analytics and Speed Insights tabs). Speed Insights' p75 LCP, CLS and INP are the field budgets.

### When an email failed

The Sentry event names the job and its task, never the address. To send it again:
1. Fix the cause (usually SMTP credentials, or a bad recipient in the form's routing).
2. In the database, reset the job:
   ```sql
   update payload.payload_jobs
   set has_error = false, total_tried = 0, error = null, wait_until = null, processing = false
   where id = <job id>;
   ```
   The next minute's run sends it.
3. For a lead, the team can also reply from the leads inbox, which keeps everything the visitor sent.

## Incidents

1. Check `/api/health`, Vercel's status page and Supabase's status page.
2. Check Sentry for the first error and the deploy it started with.
3. If a deploy caused it, roll back (above). Fix forward only once the site is serving again.
4. Write down:
   - what happened;
   - when it started and ended;
   - the cause;
   - what will stop it happening again.
