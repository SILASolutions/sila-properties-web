import { s3Storage } from '@payloadcms/storage-s3'
import type { Plugin } from 'payload'

import { RELEASE_MINUTES } from '@/lib/downloads/release'
import { getStorageConfig } from '@/lib/env'

/**
 * Supabase Storage through its S3-compatible API (ADR-0001), with two buckets: public media, and
 * private files (CVs, download files). Without the S3 variables, uploads stay on local disk.
 *
 * The plugins are always registered, off without the S3 variables, and always add their columns
 * (`_objectKey`, the download files' prefix). So the database has the same tables wherever it runs,
 * and migrations made on a computer without S3 match production, which has it.
 */
export const storagePlugins = (): Plugin[] => {
  const storage = getStorageConfig(process.env)
  const shared = { enabled: Boolean(storage), alwaysInsertFields: true }
  const config = storage
    ? {
        endpoint: storage.endpoint,
        region: storage.region,
        forcePathStyle: true,
        credentials: {
          accessKeyId: storage.accessKeyId,
          secretAccessKey: storage.secretAccessKey,
        },
      }
    : {}

  // Public photos load from the bucket's own address when it's set, rather than through Payload's
  // file route, a server function that took 30–50 seconds a photo on Vercel (ADR-0028). The route
  // stays, so an address saved before still works.
  const publicURL = storage?.mediaPublicURL
  const media = publicURL
    ? {
        generateFileURL: ({ filename, prefix }: { filename: string; prefix?: string }) =>
          [publicURL, prefix, encodeURIComponent(filename)].filter(Boolean).join('/'),
      }
    : true

  return [
    s3Storage({
      ...shared,
      collections: { media },
      bucket: storage?.mediaBucket ?? '',
      config,
    }),
    // Private: CVs, and download files, which visitors fetch through Payload's file route (its
    // access check, then a presigned address of the bucket's own).
    s3Storage({
      ...shared,
      collections: {
        'private-files': true,
        // Payload checks the release, then redirects to the bucket's own address for as long.
        'download-files': {
          prefix: 'downloads',
          signedDownloads: { expiresIn: RELEASE_MINUTES * 60 },
        },
      },
      bucket: storage?.privateBucket ?? '',
      config,
    }),
  ]
}
