import { payloadClient } from '@/lib/cms'
import { releaseUrl } from '@/lib/downloads/release'

/**
 * GET /api/download/:id (M10): an open (not gated) download, released for a few minutes through
 * Payload's file route. A gated one goes through its form instead (/api/forms/submit).
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  if (!Number.isInteger(id) || id <= 0) return new Response(null, { status: 404 })
  const payload = await payloadClient()
  const download = await payload
    .findByID({ collection: 'downloads', id, depth: 0, overrideAccess: false })
    .catch(() => null)
  if (!download || download.gated) return new Response(null, { status: 404 })
  const fileId = typeof download.file === 'object' ? download.file?.id : download.file
  const file = fileId
    ? await payload
        .findByID({ collection: 'download-files', id: fileId, depth: 0, overrideAccess: true })
        .catch(() => null)
    : null
  if (!file?.filename) return new Response(null, { status: 404 })
  return new Response(null, {
    status: 302,
    headers: {
      location: releaseUrl(file.filename, process.env.PAYLOAD_SECRET ?? ''),
      'cache-control': 'no-store',
    },
  })
}
