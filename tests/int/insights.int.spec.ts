import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { releaseToken } from '@/lib/downloads/release'
import { releasedFileOrEditor } from '@/payload/access/roles'
import type { DownloadFile, Insight, Job, Search, User } from '@/payload-types'
import { list, paragraph, richText } from '@/seed/lexical'

import { minimalPdf } from '../fixtures/minimal-pdf'

/**
 * M10: what the search index keeps, in each language, and who reads download files. A published
 * insight is indexed with its title, lede, kind and slug; a draft isn't, and
 * deleting an insight takes it out; a job is indexed with its description as text. Download files
 * are read by editors, or by anyone holding a release for that one file.
 */
let payload: Payload
const RUN = Date.now().toString(36)
const created: { collection: 'insights' | 'jobs' | 'download-files' | 'users'; id: number }[] = []

const indexed = async (relationTo: 'insights' | 'jobs', id: number) =>
  (
    await payload.find({
      collection: 'search',
      locale: 'en',
      depth: 0,
      where: { 'doc.relationTo': { equals: relationTo }, 'doc.value': { equals: id } },
    })
  ).docs as Search[]

/** An insight, created through the local API; its slug is made from its title (ADR-0013). */
const insight = async (data: { title: string } & Record<string, unknown>, draft = false) => {
  const doc = (await payload.create({
    collection: 'insights',
    locale: 'en',
    data: { _status: draft ? 'draft' : 'published', ...data } as never,
    draft,
  })) as Insight
  created.push({ collection: 'insights', id: doc.id })
  return doc
}

beforeAll(async () => {
  payload = await getPayload({ config })
})

afterAll(async () => {
  for (const { collection, id } of created.reverse()) {
    await payload.delete({ collection, id }).catch(() => {})
  }
})

describe('the search index', () => {
  it('keeps a published insight’s title, lede, kind and slug', async () => {
    const doc = await insight({
      title: `Int insight ${RUN}`,
      type: 'case-study',
      excerpt: 'How a campus moved further.',
    })
    expect(await indexed('insights', doc.id)).toMatchObject([
      {
        title: `Int insight ${RUN}`,
        excerpt: 'How a campus moved further.',
        kind: 'insights',
        slug: doc.slug,
      },
    ])
  })

  it('leaves drafts out, and takes a deleted insight out', async () => {
    const draft = await insight({ title: `Int draft ${RUN}` }, true)
    expect(await indexed('insights', draft.id)).toHaveLength(0)

    const gone = await insight({ title: `Int gone ${RUN}` })
    expect(await indexed('insights', gone.id)).toHaveLength(1)
    await payload.delete({ collection: 'insights', id: gone.id })
    expect(await indexed('insights', gone.id)).toHaveLength(0)
  })

  it('keeps a job’s description as plain text', async () => {
    const job = (await payload.create({
      collection: 'jobs',
      data: {
        title: `Int search role ${RUN}`,
        slug: `int-search-${RUN}`,
        status: 'open',
        description: richText(
          paragraph('Lead a team of twelve on a commercial campus.'),
          list('bullet', ['Daily rounds', 'Vendor reviews']),
        ),
      } as never,
    })) as Job
    created.push({ collection: 'jobs', id: job.id })

    const [entry] = await indexed('jobs', job.id)
    expect(entry).toMatchObject({ title: `Int search role ${RUN}`, kind: 'jobs', slug: job.slug })
    expect(entry!.excerpt).toContain('Lead a team of twelve on a commercial campus.')
    expect(entry!.excerpt).toContain('Vendor reviews')
    expect(entry!.excerpt).not.toMatch(/[{}<>]/)
  })
})

describe('download files', () => {
  let file: DownloadFile

  beforeAll(async () => {
    const pdf = Buffer.from(minimalPdf())
    file = (await payload.create({
      collection: 'download-files',
      data: {},
      file: {
        data: pdf,
        mimetype: 'application/pdf',
        name: `report-${RUN}.pdf`,
        size: pdf.length,
      },
    })) as DownloadFile
    created.push({ collection: 'download-files', id: file.id })
  })

  /** Payload's file route asks the read access with the file's name and the address's query. */
  const fetchFile = (release?: string, filename = file.filename!) =>
    releasedFileOrEditor({
      req: { user: null, query: release ? { release } : {} },
      data: { filename },
      isReadingStaticFile: true,
    } as never)

  it('aren’t listed for visitors; editors see them', async () => {
    await expect(
      payload.find({ collection: 'download-files', overrideAccess: false }),
    ).rejects.toThrow()

    const editor = (await payload.create({
      collection: 'users',
      data: {
        name: 'Int editor',
        email: `int-dl-editor-${RUN}@test.local`,
        password: `Int-${RUN}-pass!`,
        roles: ['editor'],
      },
      context: { keepRoles: true },
    })) as User
    created.push({ collection: 'users', id: editor.id })
    const seen = await payload.find({
      collection: 'download-files',
      overrideAccess: false,
      user: editor,
      where: { id: { equals: file.id } },
    })
    expect(seen.totalDocs).toBe(1)
  })

  it('are fetched one at a time, with a release the server signed in the last ten minutes', () => {
    const secret = process.env.PAYLOAD_SECRET!
    expect(fetchFile(releaseToken(file.filename!, secret))).toBe(true)
    expect(fetchFile()).toBe(false)
    expect(fetchFile(releaseToken('another.pdf', secret))).toBe(false)
    expect(fetchFile(releaseToken(file.filename!, 'not-the-secret'))).toBe(false)
    expect(fetchFile(releaseToken(file.filename!, secret, Date.now() - 11 * 60_000))).toBe(false)
  })
})
