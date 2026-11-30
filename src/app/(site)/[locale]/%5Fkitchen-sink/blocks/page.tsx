import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { BLOCK_SAMPLES } from '@/blocks/samples'
import { DEFAULT_THEME } from '@/design/sections'
import { isLocale } from '@/i18n/config'

import { HydrationMarker } from '../HydrationMarker'
import { Heading, THEMES } from '../parts'

export const metadata: Metadata = {
  title: 'Blocks',
  robots: { index: false, follow: false },
}

/**
 * Every page-builder block with its seed content, in the three section themes (CLAUDE.md block
 * checklist). Development only, like the main kitchen sink.
 */
export default async function BlocksKitchenSink({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  if (process.env.NODE_ENV === 'production' && process.env.KITCHEN_SINK !== '1') notFound()
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  return (
    <main id="main" data-snap-page="off">
      {BLOCK_SAMPLES.map(({ name, block }) => (
        <div key={name} data-block-sample={name} data-block-type={block.blockType}>
          <Heading title={name} />
          {THEMES.map((theme) => (
            <div
              key={theme}
              data-theme-sample={theme}
              // The block's own ground (its seed's), which the admin's thumbnail shows.
              data-own-theme={theme === (block.section?.theme ?? DEFAULT_THEME) ? '' : undefined}
            >
              <RenderBlocks
                blocks={[
                  { ...block, id: `${name}-${theme}`, section: { ...block.section, theme } },
                ]}
                locale={locale}
              />
            </div>
          ))}
        </div>
      ))}
      <HydrationMarker />
    </main>
  )
}
