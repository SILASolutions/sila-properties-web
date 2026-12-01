import path from 'path'
import type { CollectionConfig } from 'payload'
import { fileURLToPath } from 'url'

import { canEditContent, canPublish, hasRole } from '../../access/roles'

import { refuseDeletingUsedMedia } from './usage'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// WebP at the design's frame widths; next/image serves AVIF where browsers support it.
const webp = { format: 'webp' as const, options: { quality: 82 } }

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  access: {
    // Content roles and HR (job pages) upload; publishers and super admins delete.
    create: ({ req: { user } }) => canEditContent(user) || hasRole(user, 'hr'),
    delete: ({ req: { user } }) => canPublish(user),
    read: () => true,
    update: ({ req: { user } }) => canEditContent(user) || hasRole(user, 'hr'),
  },
  admin: { group: 'Media', defaultColumns: ['filename', 'alt', 'mimeType', 'updatedAt'] },
  // A file in use can't be deleted: the pages using it would lose it without a word (./usage.ts).
  hooks: { beforeDelete: [refuseDeletingUsedMedia] },
  fields: [
    // CLAUDE.md content rule 4: alt text is required, per language.
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
      admin: { description: 'What the image shows, for people who can’t see it.' },
    },
    { name: 'caption', type: 'text', localized: true },
    { name: 'credit', type: 'text' },
  ],
  upload: {
    // Local fallback. With the S3 variables set, files go to the public Supabase bucket instead.
    staticDir: path.resolve(dirname, '../../../../public/media'),
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    // Photos, and PDFs for downloads (brochures, reports). No SVG: media are served from the
    // site's own origin, and an SVG can carry script.
    mimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'image/gif',
      'application/pdf',
    ],
    imageSizes: [
      { name: 'thumbnail', width: 300 },
      { name: 'w390', width: 390, formatOptions: webp },
      { name: 'w768', width: 768, formatOptions: webp },
      { name: 'w1440', width: 1440, formatOptions: webp },
      { name: 'w2016', width: 2016, formatOptions: webp },
      { name: 'og', width: 1200, height: 630, crop: 'center' },
    ],
  },
}
