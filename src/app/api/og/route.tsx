import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'

import { insightType } from '@/blocks/InsightsGrid/insight-words'
import { defaultLocale } from '@/i18n/config'
import { getGlobal, payloadClient } from '@/lib/cms'
import { OG_FONTS, OG_MARK_FILE, OG_SIZE, OgCard, ogMark } from '@/lib/seo/og'
import type { Insight, Job, Project } from '@/payload-types'

/**
 * GET /api/og?kind=insights&id=7 (M10, BLUEPRINT §10): a document's share image, from what the
 * CMS holds: its title and a label (an insight's type, a job's or a project's city).
 */
export const runtime = 'nodejs'

const KINDS = ['pages', 'insights', 'jobs', 'projects'] as const
type Kind = (typeof KINDS)[number]

/** The card's fonts and brand mark (the skin's: src/design/og-card.tsx), read once. */
let fonts: Promise<{ name: string; data: Buffer; weight: 300 | 400; style: 'normal' }[]> | null =
  null
const loadFonts = () =>
  (fonts ??= Promise.all(
    OG_FONTS.map(async ({ name, file, weight }) => ({
      name,
      data: await readFile(path.join(process.cwd(), 'src/design/fonts', file)),
      weight,
      style: 'normal' as const,
    })),
  ))
let markFile: Promise<string | null> | null = null
const loadMark = () =>
  (markFile ??= readFile(path.join(process.cwd(), 'public/brand', OG_MARK_FILE), 'utf8').catch(
    () => null,
  ))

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
    // The home page is the site itself: its card bears the site's name, not "Home".
    if (doc && kind === 'pages' && (doc as { slug?: string }).slug === 'home')
      title = settings.siteName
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
  const file = await loadMark()
  const mark = file ? ogMark(file) : null
  return new ImageResponse(
    <OgCard title={title} label={label} site={settings.siteName} mark={mark} />,
    {
      ...OG_SIZE,
      fonts: await loadFonts(),
      headers: { 'cache-control': 'public, max-age=3600, s-maxage=86400' },
    },
  )
}
