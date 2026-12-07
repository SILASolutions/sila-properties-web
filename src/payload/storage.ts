import { azureStorage } from '@payloadcms/storage-azure'
import { s3Storage } from '@payloadcms/storage-s3'
import type { Plugin } from 'payload'

import { RELEASE_MINUTES } from '@/lib/downloads/release'
import { type AzureStorageConfig, getStorageConfig, type S3StorageConfig } from '@/lib/env'

/**
 * File storage, two places: public media, and private files (CVs, download files). It goes to
 * Supabase Storage through its S3-compatible API (ADR-0001) or to Azure Blob Storage (SILA
 * Properties' ADR-0011), whichever the environment sets; with neither, uploads stay on local disk.
 *
 * The plugins are always registered, off without their variables, and always add their columns
 * (the file's prefix). Both providers add the same ones, so the database has the same tables
 * wherever it runs, and migrations made on a computer without storage match production.
 */
export const storagePlugins = (): Plugin[] => {
  const storage = getStorageConfig(process.env)
  return storage?.provider === 'azure' ? azurePlugins(storage) : s3Plugins(storage)
}

/**
 * Public photos load from the storage's own address when it's set, rather than through Payload's
 * file route, a server function that took 30–50 seconds a photo on Vercel (ADR-0028). The route
 * stays, so an address saved before still works.
 */
const mediaOptions = (publicURL: string | null | undefined) =>
  publicURL
    ? {
        generateFileURL: ({ filename, prefix }: { filename: string; prefix?: string }) =>
          [publicURL, prefix, encodeURIComponent(filename)].filter(Boolean).join('/'),
      }
    : true

function s3Plugins(storage: S3StorageConfig | null): Plugin[] {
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

  return [
    s3Storage({
      ...shared,
      collections: { media: mediaOptions(storage?.mediaPublicURL) },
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

/** Azurite, Azure Storage's emulator (local Docker, CI): plain http, or its shorthand. */
export const isEmulator = (storage: AzureStorageConfig) =>
  storage.connectionString.includes('UseDevelopmentStorage=true') ||
  storage.accountURL.startsWith('http://')

function azurePlugins(storage: AzureStorageConfig): Plugin[] {
  const shared = {
    enabled: true,
    alwaysInsertFields: true,
    // On Azure the containers are made with the infrastructure (infra/), never by the site; the
    // emulator starts empty, so there the site makes them.
    allowContainerCreate: isEmulator(storage),
    connectionString: storage.connectionString,
    baseURL: storage.accountURL,
  }

  return [
    azureStorage({
      ...shared,
      collections: { media: mediaOptions(storage.mediaPublicURL) },
      containerName: storage.mediaContainer,
      containerAccess: 'blob',
      clientCacheKey: 'azure:media',
    }),
    // Private: CVs, and download files. Visitors fetch them through Payload's file route, which
    // checks access (and a download's release), then streams the file from the private container:
    // the container itself is never public.
    azureStorage({
      ...shared,
      collections: {
        'private-files': true,
        'download-files': { prefix: 'downloads' },
      },
      containerName: storage.privateContainer,
      containerAccess: 'private',
      clientCacheKey: 'azure:private',
    }),
  ]
}
