import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'

import { insightType } from '@/blocks/InsightsGrid/insight-words'
import { defaultLocale } from '@/i18n/config'
import { getGlobal, payloadClient } from '@/lib/cms'
import { OG_SIZE, OgCard } from '@/lib/seo/og'
import type { Insight, Job, Project } from '@/payload-types'

/**
 * GET /api/og?kind=insights&id=7 (M10, BLUEPRINT §10): a document's share image, from what the
 * CMS holds: its title and a label (an insight's type, a job's or a project's city).
 */
export const runtime = 'nodejs'

const KINDS = ['pages', 'insights', 'jobs', 'projects'] as const
type Kind = (typeof KINDS)[number]

let geist: Promise<Buffer> | null = null
const font = () =>
  (geist ??= readFile(path.join(process.cwd(), 'src/design/fonts/Geist-Light.ttf')))

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const kind = params.get('kind') as Kind
  const id = Number(params.get('id'))
  const [settings, strings] = await Promise.all([
    getGlobal('site-settings', defaultLocale),
    getGlobal('module-strings', defaultLocale),
  ])
  let title = settings.siteName
  let label: string | undefined
  if (KINDS.includes(kind) && Number.isInteger(id) && id > 0) {
    const doc = await (
      await payloadClient()
    )
      .findByID({ collection: kind, id, locale: defaultLocale, depth: 1, overrideAccess: false })
      .catch(() => null)
    if (doc)
      title = (doc as { title?: string; name?: string }).title ?? (doc as Project).name ?? title
    if (doc && kind === 'insights') {
      const insight = doc as Insight
      label = insightType(insight.type, strings.insights) || undefined
    }
    if (doc && kind === 'jobs') {
      const job = doc as Job
      label = job.city || undefined
    }
    if (doc && kind === 'projects') {
      const project = doc as Project
      label = project.city || undefined
    }
  }
  return new ImageResponse(<OgCard title={title} label={label} site={settings.siteName} />, {
    ...OG_SIZE,
    fonts: [{ name: 'Geist', data: await font(), weight: 300, style: 'normal' }],
    headers: { 'cache-control': 'public, max-age=3600, s-maxage=86400' },
  })
}
