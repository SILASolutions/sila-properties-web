import path from 'path'
import type { CollectionConfig } from 'payload'
import { fileURLToPath } from 'url'

import { hasRole, isSuperAdmin } from '../../access/roles'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Uploads containing personal data, such as CVs (CLAUDE.md Payload rules). Never public: only HR
 * and super admins can read them, and files are only served through this access control. The
 * careers form uploads here through its own API route (M9).
 */
export const PrivateFiles: CollectionConfig = {
  slug: 'private-files',
  admin: {
    group: 'Media',
    description: 'Files with personal data, such as CVs. Never public.',
    defaultColumns: ['filename', 'owner', 'createdAt'],
  },
  access: {
    create: ({ req: { user } }) => hasRole(user, 'superAdmin', 'hr'),
    delete: ({ req: { user } }) => isSuperAdmin(user),
    read: ({ req: { user } }) => hasRole(user, 'superAdmin', 'hr'),
    update: ({ req: { user } }) => hasRole(user, 'superAdmin', 'hr'),
  },
  fields: [
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'applications',
      admin: { description: 'The application this file belongs to.' },
    },
  ],
  upload: {
    // Local fallback outside public/, so Next.js never serves these files directly.
    // With the S3 variables set, files go to the private Supabase bucket instead.
    staticDir: path.resolve(dirname, '../../../../.uploads/private-files'),
    mimeTypes: [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },
}
