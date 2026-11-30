import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import { seedSite } from './run'

/**
 * `pnpm seed`: rebuilds the reference site from CMS data (./run.ts), then asks a running site
 * to refresh its cache.
 */

/**
 * The running site caches what it reads, and this script runs outside it. With SEED_SITE_URL
 * (e.g. http://localhost:3001) it asks that site to refresh; otherwise it says how.
 */
async function refreshSite(payload: Payload) {
  const site = process.env.SEED_SITE_URL
  const secret = process.env.CRON_SECRET
  if (!site || !secret) {
    payload.logger.info(
      'Set SEED_SITE_URL (and CRON_SECRET) to refresh a running site, or restart it.',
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
    `Seed: ${missingPhotos.length} reference photos aren't in reference/assets/img yet, so their frames stay empty: ${missingPhotos.join(', ')}`,
  )
}
await refreshSite(payload)
payload.logger.info('Seed: done.')
process.exit(0)
