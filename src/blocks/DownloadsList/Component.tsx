import type { Where } from 'payload'

import { ArrowLink } from '@/design/primitives/ArrowLink'
import { Section } from '@/design/primitives/Section'
import { getCollection, getGlobal } from '@/lib/cms'
import type { Download, DownloadsListBlock as Data, Form } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { doc } from '../content'
import { EnquiryForm, formContext } from '../EnquiryBand/EnquiryForm'
import { type BlockContext, sectionProps } from '../section-props'

const TYPE_STRING = { brochure: 'brochure', report: 'report', credential: 'credential' } as const

/**
 * Brochures, reports and credentials (M10, BLUEPRINT §8.3), a row each. An open one downloads
 * straight away (released for a few minutes, /api/download/:id); a gated one opens its form in
 * place, and the file is released once the form is sent (the forms pipeline, M8).
 */
export async function DownloadsListBlock({
  header,
  type,
  division,
  emptyText,
  section,
  locale,
  isFirst,
}: Data & BlockContext) {
  const divisionId = typeof division === 'object' ? division?.id : division
  const where: Where = {
    and: [
      ...(type && type !== 'all' ? [{ type: { equals: type } }] : []),
      ...(divisionId ? [{ division: { equals: divisionId } }] : []),
    ],
  }
  const [text, strings, downloads] = await Promise.all([
    blockText(locale),
    getGlobal('module-strings', locale),
    getCollection('downloads', locale, { where, sort: 'title', depth: 1 }),
  ])
  const words = strings.downloads
  // Each gated download's form, with what it needs (most share one).
  const gates = new Map<number, { form: Form; context: Awaited<ReturnType<typeof formContext>> }>()
  for (const download of downloads) {
    const form = download.gated ? doc<Form>(download.gateForm) : null
    if (form && !gates.has(form.id))
      gates.set(form.id, { form, context: await formContext(form, locale) })
  }
  const row = (download: Download) => {
    const gate = download.gated ? gates.get(doc<Form>(download.gateForm)?.id ?? -1) : undefined
    const kind = download.type ? words[TYPE_STRING[download.type]] : ''
    return (
      <li key={download.id} className="dr">
        <p className="cap">{kind}</p>
        <h3 className="t32 dt">{download.title}</h3>
        {!download.gated ? (
          <ArrowLink href={`/api/download/${download.id}`}>{words.get}</ArrowLink>
        ) : gate ? (
          <details className="dlg">
            <summary className="al">{words.request}</summary>
            <p className="b14 m">{words.gated}</p>
            <EnquiryForm
              form={gate.form}
              context={gate.context}
              variant="contact"
              locale={locale}
              buttonLabel={words.get}
              download={download.id}
            />
          </details>
        ) : null}
      </li>
    )
  }

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <div className="downloads full">
        {downloads.length ? (
          <ul className="jl">{downloads.map(row)}</ul>
        ) : (
          <p className="b14 m nm">{text(emptyText)}</p>
        )}
      </div>
    </Section>
  )
}
