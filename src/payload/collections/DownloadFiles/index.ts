import path from 'path'
import type { CollectionConfig } from 'payload'
import { fileURLToPath } from 'url'

import { contentEditors, publishers, releasedFileOrEditor } from '../../access/roles'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * The files Downloads hand out (M10, BLUEPRINT §8.3): brochures, reports, credentials. Never
 * public on their own: a download releases its file for a few minutes, through Payload's file
 * route (src/lib/downloads/release.ts), straight away or once its form is sent.
 */
export const DownloadFiles: CollectionConfig = {
  slug: 'download-files',
  labels: { singular: 'Download file', plural: 'Download files' },
  admin: {
    group: 'Media',
    description: 'Files for Downloads. Visitors reach them only through a download.',
    defaultColumns: ['filename', 'mimeType', 'filesize', 'updatedAt'],
  },
  access: {
    read: releasedFileOrEditor,
    create: contentEditors,
    update: contentEditors,
    delete: publishers,
  },
  fields: [],
  upload: {
    // Outside public/, so Next.js never serves these files directly. With the S3 variables set,
    // they go to the private bucket instead (src/payload/storage.ts).
    staticDir: path.resolve(dirname, '../../../../.uploads/download-files'),
    mimeTypes: [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/zip',
    ],
  },
}
