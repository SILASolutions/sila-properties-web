import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import { seedSuperAdmins } from './admins'
import { seedSite } from './run'

/**
 * `pnpm seed`: rebuilds the site's content from CMS data (./run.ts), then asks a running site
 * to refresh its cache.
 */

/**
 * The running site caches what it reads, and this script runs outside it. With SEED_SITE_URL
 * (e.g. http://localhost:3010) it asks that site to refresh; otherwise it says how.
 */
async function refreshSite(payload: Payload) {
  const site = process.env.SEED_SITE_URL
  const secret = process.env.CRON_SECRET
  if (!site || !secret) {
    payload.logger.info(
      'Set SEED_SITE_URL (and CRON_SECRET) to refresh a running site, or POST /api/site/revalidate: a restart keeps the cached content (ADR-0002).',
    )
    return
  }
  const response = await fetch(new URL('/api/site/revalidate', site), {
    method: 'POST',
    headers: { authorization: `Bearer ${secret}` },
  }).catch(() => null)
  payload.logger.info(
    response?.ok ? `Refreshed ${site}.` : `Couldn't refresh ${site}; restart it to see the seed.`,
  )
}

const payload = await getPayload({ config })
const { missingPhotos } = await seedSite(payload, (step) => payload.logger.info(`Seed: ${step}`))
if (missingPhotos.length) {
  payload.logger.info(
    `Seed: ${missingPhotos.length} photos aren't in src/seed/photos yet, so their frames stay empty: ${missingPhotos.join(', ')}`,
  )
}
const admins = await seedSuperAdmins(payload)
if (admins) payload.logger.info(`Seed: ${admins} super admins (SEED_SUPER_ADMINS).`)
await refreshSite(payload)
payload.logger.info('Seed: done.')
process.exit(0)
