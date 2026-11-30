import { Grid12 } from '@/design/primitives/Grid12'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Prose } from '@/design/primitives/Prose'
import { Section } from '@/design/primitives/Section'
import { getStatValues } from '@/lib/cms'
import type { RichTextBlock as RichTextData } from '@/payload-types'

import { BlockTitle } from '../BlockTitle'
import { type BlockContext, sectionProps } from '../section-props'

/** Long-form copy on the 12-column grid: label and title full width, the text at reading width. */
export async function RichTextBlock({
  label,
  title,
  body,
  section,
  locale,
  isFirst,
}: RichTextData & BlockContext) {
  const stats = await getStatValues(locale)

  return (
    <Section {...sectionProps(section)} label={title ? undefined : (label ?? undefined)}>
      <Grid12>
        {label ? <Label className="full">{label}</Label> : null}
        {title ? (
          <BlockTitle isFirst={isFirst} className="t64 full mt-24 d:col-span-9">
            <HeadlineText text={title} />
          </BlockTitle>
        ) : null}
        <Prose
          className="b20 full mt-48 d:col-span-7 d:col-start-4"
          data={body}
          stats={stats}
          locale={locale}
        />
      </Grid12>
    </Section>
  )
}
