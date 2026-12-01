import { randomBytes } from 'node:crypto'

import type { Payload } from 'payload'

/**
 * The super admins the seed makes sure of: `SEED_SUPER_ADMINS`, emails separated by commas, set in
 * .env.local or the environment and never in code (they're people's addresses).
 * - A missing one is created with a random password no one is told: they sign in with Google, or
 *   set their own password through "Forgot password".
 * - An existing one keeps its name and password, and gains the super admin role.
 * Nothing about them is logged but how many there are.
 */
export async function seedSuperAdmins(
  payload: Payload,
  list = process.env.SEED_SUPER_ADMINS ?? '',
) {
  const emails = [
    ...new Set(
      list
        .split(',')
        .map((email) => email.trim().toLowerCase())
        .filter((email) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)),
    ),
  ]
  for (const email of emails) {
    const { docs } = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const user = docs[0]
    if (user) {
      const roles = user.roles ?? []
      if (!roles.includes('superAdmin'))
        await payload.update({
          collection: 'users',
          id: user.id,
          data: { roles: [...roles, 'superAdmin'] },
          overrideAccess: true,
          context: { keepRoles: true },
        })
      continue
    }
    await payload.create({
      collection: 'users',
      data: {
        email,
        name: nameOf(email),
        password: randomBytes(24).toString('base64url'),
        roles: ['superAdmin'],
      },
      overrideAccess: true,
      context: { keepRoles: true },
    })
  }
  return emails.length
}

/** A name to start with, from the address: "shivam.thakur" is Shivam Thakur, "ai" is AI. */
export function nameOf(email: string): string {
  return (email.split('@')[0] ?? email)
    .split(/[._-]+/)
    .filter(Boolean)
    .map((word) => (word.length <= 2 ? word.toUpperCase() : word[0]!.toUpperCase() + word.slice(1)))
    .join(' ')
}
