import config from '@payload-config'
import { getPayload } from 'payload'

/**
 * Gives one super admin a password on a hosted environment, until Google sign-in works there
 * (ADR-0011; the owner's choice, 2026-12-01). The seed pipeline runs it after the seed, with
 * ADMIN_EMAIL and ADMIN_PASSWORD from Key Vault (scope ops). Without them it does nothing. It
 * never prints the address or the password.
 *
 *   pnpm payload run scripts/azure/set-admin-password.ts
 */
const email = process.env.ADMIN_EMAIL
const password = process.env.ADMIN_PASSWORD
const payload = await getPayload({ config })

if (!email || !password) {
  payload.logger.info(
    'Admin password: ADMIN_EMAIL and ADMIN_PASSWORD aren’t set, so nothing to do.',
  )
  process.exit(0)
}

const { docs } = await payload.find({
  collection: 'users',
  where: { email: { equals: email.toLowerCase() } },
  limit: 1,
  overrideAccess: true,
})
const user = docs[0]
if (!user) {
  payload.logger.error(
    'Admin password: that admin has no account yet (SEED_SUPER_ADMINS, then the seed).',
  )
  process.exit(1)
}

await payload.update({
  collection: 'users',
  id: user.id,
  data: { password },
  overrideAccess: true,
  context: { keepRoles: true },
})
payload.logger.info('Admin password: set.')
process.exit(0)
