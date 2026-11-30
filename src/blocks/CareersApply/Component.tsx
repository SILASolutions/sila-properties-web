import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import type { CareersApplyBlock as Data } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { lines } from '../content'
import { type BlockContext, sectionProps } from '../section-props'
import { applyContext } from './apply-context'
import { ApplyForm } from './Component.client'

/**
 * The careers application on a band (M9): the title and copy on five columns, the form on six,
 * as the enquiry band lays them out (`.enq`).
 */
export async function CareersApplyBlock({
  label,
  title,
  body,
  section,
  locale,
  isFirst,
}: Data & BlockContext) {
  const [text, context] = await Promise.all([blockText(locale), applyContext(locale)])
  const settings = sectionProps(section)
  const rd = (i: number) => cssVars({ '--rd': revealDelay(i) })

  return (
    <Section
      {...settings}
      anchor={settings.anchor || 'apply'}
      grid
      className="enq"
      label={text(label) || undefined}
    >
      <div className="el">
        {label ? <Label className="rv">{text(label)}</Label> : null}
        <BlockTitle isFirst={isFirst} className="t48 lead48 rv" style={rd(1)}>
          <HeadlineText text={lines(text(title)).join(' ')} />
        </BlockTitle>
        {body ? (
          <p className="b14 m rv" style={rd(2)}>
            {text(body)}
          </p>
        ) : null}
      </div>
      <ApplyForm
        context={context}
        locale={locale}
        buttonVariant={settings.theme === 'cotton' ? 'ink' : 'light'}
      />
    </Section>
  )
}
