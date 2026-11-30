import type { ReactNode } from 'react'

import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { SmartLink } from '@/design/primitives/SmartLink'
import { cssVars } from '@/lib/css-vars'
import type { BlockHeader as HeaderData, SectionSettings } from '@/payload-types'

import type { BlockText } from './block-text'
import { BlockHeader, headerClass } from './BlockHeader'
import { type BlockContext, sectionProps } from './section-props'

export type ModuleItem = {
  key: string | number
  title: string
  meta?: string
  href?: string | null
}

/**
 * The interim rendering of the module blocks (ProjectDirectory, InsightsGrid, JobsList,
 * DownloadsList): their heading and a ruled list of what they'll show. Each block is completed
 * in its milestone (M9–M11) with filters, cards and the map.
 */
export function ModuleList({
  header,
  section,
  text,
  locale,
  isFirst,
  items,
  empty,
}: BlockContext & {
  header: HeaderData | null | undefined
  section: SectionSettings | null | undefined
  text: BlockText
  items: ModuleItem[]
  empty: ReactNode
}) {
  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <div className="rows full">
        {items.length
          ? items.map((item, i) => (
              <div key={item.key} className="row rv rl" style={cssVars({ '--rd': revealDelay(i) })}>
                <h3 className="b24">
                  {item.href ? <SmartLink href={item.href}>{item.title}</SmartLink> : item.title}
                </h3>
                {item.meta ? <p className="b14 m">{item.meta}</p> : null}
              </div>
            ))
          : empty}
      </div>
    </Section>
  )
}
