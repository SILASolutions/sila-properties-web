import type { Access } from 'payload'

import { canPublish, hasRole, isSuperAdmin } from '../access/roles'

/** Globals everyone can read (the site needs them) and content roles can draft. */
export const globalContentAccess = {
  read: (() => true) as Access,
  update: (({ req: { user }, data }) => {
    if (canPublish(user)) return true
    if (!hasRole(user, 'editor')) return false
    // As with collections: editors save drafts but can never publish.
    return (data as { _status?: string } | undefined)?._status !== 'published'
  }) as Access,
}

/** Site Settings: public to read, super admins only to change. */
export const globalSettingsAccess = {
  read: (() => true) as Access,
  update: (({ req: { user } }) => isSuperAdmin(user)) as Access,
}
