import { Label } from '@/design/primitives/Label'
import { Section } from '@/design/primitives/Section'
import type { StatGroupsBlock as StatGroupsData } from '@/payload-types'

import { blockText } from '../block-text'
import { resolveFigure } from '../figures'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `.nums`: four groups side by side, each a column of ruled figures. */
export async function StatGroupsBlock({
  label,
  groups,
  section,
  locale,
}: StatGroupsData & BlockContext) {
  const text = await blockText(locale)

  return (
    <Section {...sectionProps(section)} grid>
      {/* The label names the section, so the groups' h3s sit under an h2. */}
      {label ? (
        <Label as="h2" className="full">
          {text(label)}
        </Label>
      ) : null}
      <div className="ngrid full">
        {(groups ?? []).map((group, g) => (
          <div key={group.id ?? g} className="ng">
            <h3 className="b24">{text(group.title)}</h3>
            {(group.figures ?? [])
              .map((f, i) => resolveFigure(f, text, i))
              .filter((f) => f !== null)
              .map((figure) => (
                <div key={figure.key} className="ni">
                  <p className="nf">{figure.value}</p>
                  <p className="b14 m">{figure.label}</p>
                </div>
              ))}
          </div>
        ))}
      </div>
    </Section>
  )
}
