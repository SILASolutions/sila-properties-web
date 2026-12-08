import { getStorageClient } from '@payloadcms/storage-azure'
import type { Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { minimalPdf } from '../fixtures/minimal-pdf'

/**
 * Uploads on Azure Blob Storage (ADR-0011): photos go to the public media container, CVs to the
 * private one, and deleting a record deletes its files. It runs against Azurite, Azure Storage's
 * emulator (docker compose; a service in the pipeline). Without it the file is skipped, unless
 * REQUIRE_AZURITE is set, as the pipeline sets it.
 */
const AZURE = vi.hoisted(() => {
  const azure = {
    AZURE_STORAGE_CONNECTION_STRING: 'UseDevelopmentStorage=true',
    AZURE_STORAGE_ACCOUNT_URL: process.env.AZURITE_URL ?? 'http://127.0.0.1:10000/devstoreaccount1',
    AZURE_MEDIA_CONTAINER: 'media-test',
    AZURE_PRIVATE_CONTAINER: 'private-test',
  }
  // Before the config is read; this file's modules are its own (Vitest isolates each file).
  Object.assign(process.env, azure)
  for (const key of Object.keys(process.env)) if (key.startsWith('S3_')) delete process.env[key]
  return azure
})

vi.mock('next/cache', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/cache')>()),
  revalidateTag: () => {},
  revalidatePath: () => {},
}))

const reachable = await fetch(`${AZURE.AZURE_STORAGE_ACCOUNT_URL}?comp=list`).then(
  () => true,
  () => false,
)
if (!reachable && process.env.REQUIRE_AZURITE) {
  throw new Error(`Azurite isn't answering at ${AZURE.AZURE_STORAGE_ACCOUNT_URL}.`)
}

const RUN = Date.now().toString(36)
const container = (containerName: string) =>
  getStorageClient({
    connectionString: AZURE.AZURE_STORAGE_CONNECTION_STRING,
    containerName,
    clientCacheKey: `test:${containerName}`,
  })
const exists = (containerName: string, name: string) =>
  container(containerName).getBlockBlobClient(name).exists()

let payload: Payload

describe.skipIf(!reachable)('uploads on Azure Blob Storage', () => {
  beforeAll(async () => {
    const { default: config } = await import('@payload-config')
    const { getPayload } = await import('payload')
    payload = await getPayload({ config })
  })

  afterAll(async () => {
    await container(AZURE.AZURE_MEDIA_CONTAINER).deleteIfExists()
    await container(AZURE.AZURE_PRIVATE_CONTAINER).deleteIfExists()
  })

  it('puts a photo and its sizes in the public container, and deletes them with it', async () => {
    const data = await sharp({
      create: { width: 400, height: 300, channels: 3, background: { r: 112, g: 31, b: 30 } },
    })
      .png()
      .toBuffer()
    const name = `azure-${RUN}.png`
    const image = await payload.create({
      collection: 'media',
      data: { alt: `Azure ${RUN}` },
      file: { data, mimetype: 'image/png', name, size: data.length },
    })
    expect(await exists(AZURE.AZURE_MEDIA_CONTAINER, name)).toBe(true)
    const thumbnail = image.sizes?.thumbnail?.filename
    expect(thumbnail).toBeTruthy()
    expect(await exists(AZURE.AZURE_MEDIA_CONTAINER, thumbnail!)).toBe(true)
    // Public: anyone may read a photo straight from the container.
    const direct = await fetch(
      `${AZURE.AZURE_STORAGE_ACCOUNT_URL}/${AZURE.AZURE_MEDIA_CONTAINER}/${name}`,
    )
    expect(direct.status).toBe(200)

    await payload.delete({ collection: 'media', id: image.id })
    expect(await exists(AZURE.AZURE_MEDIA_CONTAINER, name)).toBe(false)
    expect(await exists(AZURE.AZURE_MEDIA_CONTAINER, thumbnail!)).toBe(false)
  })

  it('keeps a CV in the private container, which nobody can read directly', async () => {
    const data = Buffer.from(minimalPdf())
    const name = `cv-${RUN}.pdf`
    const file = await payload.create({
      collection: 'private-files',
      data: {},
      file: { data, mimetype: 'application/pdf', name, size: data.length },
    })
    expect(await exists(AZURE.AZURE_PRIVATE_CONTAINER, name)).toBe(true)
    const direct = await fetch(
      `${AZURE.AZURE_STORAGE_ACCOUNT_URL}/${AZURE.AZURE_PRIVATE_CONTAINER}/${name}`,
    )
    expect(direct.status).not.toBe(200)

    await payload.delete({ collection: 'private-files', id: file.id })
    expect(await exists(AZURE.AZURE_PRIVATE_CONTAINER, name)).toBe(false)
  })
})
