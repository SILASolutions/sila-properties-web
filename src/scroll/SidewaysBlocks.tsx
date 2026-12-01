import { Fragment } from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { isVisible } from '@/blocks/section-props'
import type { Locale } from '@/i18n/config'
import type { Page } from '@/payload-types'

import { HorizontalStory } from './HorizontalStory'
import { sidewaysRuns } from './sideways-runs'

type Props = {
  blocks: Page['layout']
  locale: Locale
  /** The page's title: the name of its first sideways run, so it has one region by that name. */
  label: string
}

/**
 * A sideways page's blocks (ADR-0021): runs of sections left to right, each in a story's pinned
 * track, with the blocks whose design moves down the page (the timeline) between them, as on any
 * other page. The first block holds the page's main heading, whichever run it starts.
 */
export function SidewaysBlocks({ blocks, locale, label }: Props) {
  const runs = sidewaysRuns((blocks ?? []).filter((block) => isVisible(block.section)))
  const firstSideways = runs.findIndex((run) => run.sideways)
  return (
    <>
      {runs.map((run, i) => {
        const rendered = <RenderBlocks blocks={run.blocks} locale={locale} startsPage={i === 0} />
        if (!run.sideways) return <Fragment key={i}>{rendered}</Fragment>
        return (
          <HorizontalStory
            key={i}
            label={i === firstSideways ? label : undefined}
            className="sideways"
            pointer="fine"
          >
            {rendered}
          </HorizontalStory>
        )
      })}
    </>
  )
}
