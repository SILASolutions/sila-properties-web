# Load tests (M13)

[k6](https://k6.io) scripts for the two public write endpoints, at BLUEPRINT's 50 requests a second for 2 minutes:

| Script        | Endpoint                                     | Passes when                     |
| ------------- | -------------------------------------------- | ------------------------------- |
| `forms.k6.js` | `POST /api/forms/submit`                     | under 1% errors, p95 under 1.5s |
| `apply.k6.js` | `POST /api/careers/apply` (with a small PDF) | under 1% errors, p95 under 2.5s |

Each request is checked: a 200 (stored) or a 429 (the rate limit) passes. Anything else fails.

## Where to run them

Never against production. Every request stores a lead or an application, and queues emails.

- **A local production build:** `pnpm build && pnpm start`, with `SMTP_HOST=localhost SMTP_PORT=1025`, so the emails land in Mailpit.
  - The app sees the client's `x-forwarded-for` here.
  - The scripts give each request its own documentation address (`2001:db8::/32`), so the endpoint is measured, not its 5-per-10-minutes limit.
- **Staging on Vercel:** a deployment with:
  - its own database;
  - SMTP pointed at a test mailbox;
  - Cloudflare's always-pass Turnstile test secret (`TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA`; any token passes, and the scripts send `XXXX.DUMMY.TOKEN.XXXX`).

  Vercel overwrites `x-forwarded-for`, so all but the first 5 requests per address get a 429. That still measures the request path and the rate limit's row lock under contention. To measure lead creation as well, run from several machines.

## Running

```bash
k6 run -e BASE_URL=http://localhost:3002 -e FORM_ID=1 tests/load/forms.k6.js
k6 run -e BASE_URL=http://localhost:3002 tests/load/apply.k6.js
# shorter: -e RATE=10 -e DURATION=20s
```

`FORM_ID` is the contact form's id (Admin → Forms). Its fields must be the seeded contact form's: name, email, company, division, message, consent.

The scripts count a 429 as an expected answer, so `http_req_failed` counts only real errors (behind Vercel almost every request is a 429).

## Afterwards

Everything a run stores uses an `@load.example.test` email address. Wait for the jobs queue to send its emails (Mailpit shows them). Then delete the run's data in the admin, or in the database:

```sql
delete from payload.leads where email like '%@load.example.test';
delete from payload.private_files where id in (
  select cv_id from payload.applications where email like '%@load.example.test');
delete from payload.applications where email like '%@load.example.test';
```

The private files' objects stay in Storage until removed; delete them from the bucket by the names listed first.

The results go in `docs/LAUNCH_CHECKLIST.md`.
