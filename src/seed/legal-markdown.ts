import { list, paragraph, richText, text } from './lexical'

/**
 * The legal drafts for counsel (docs/legal/*.md), as the CMS's rich text: a section per `##`
 * heading, `###` subheadings as bold lines, lists, and tables as lists (the editor has neither
 * headings nor tables). It stops at the notes for counsel (`---`) and skips the draft notice.
 */

type Section = { title: string; body: ReturnType<typeof richText> }
type Block = Parameters<typeof richText>[number]

/** Inline Markdown: **bold** becomes bold; `code` stays plain text (the editor has no code). */
function inline(source: string) {
  return source
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('**') && part.endsWith('**')
        ? text(part.slice(2, -2).replaceAll('`', ''), { bold: true })
        : text(part.replaceAll('`', '')),
    )
}

/** A table row as a list item: "**name**, set by …: what it does. How long it lasts: …". */
function tableItem(cells: string[], header: string[]) {
  const [name = '', ...rest] = cells
  const described = rest.map((cell, i) => `${header[i + 1] ?? ''}: ${cell}`).join('. ')
  return inline(`**${name}**. ${described}.`)
}

/** The policy's sections, from its Markdown: up to the notes for counsel, without the notice. */
export function sectionsOf(markdown: string): { title: string; sections: Section[] } {
  const lines = markdown.split(/\r?\n/)
  const end = lines.findIndex((line) => line.trim() === '---')
  let title = ''
  const sections: { title: string; blocks: Block[] }[] = []
  let bullets: ReturnType<typeof inline>[] = []
  let table: string[][] = []
  const flush = () => {
    const current = sections.at(-1)
    if (bullets.length && current) current.blocks.push(list('bullet', bullets))
    bullets = []
    if (table.length > 1 && current) {
      const [header, ...rows] = table
      current.blocks.push(
        list(
          'bullet',
          rows.map((row) => tableItem(row, header!)),
        ),
      )
    }
    table = []
  }
  for (const line of lines.slice(0, end < 0 ? undefined : end)) {
    const trimmed = line.trim()
    if (trimmed.startsWith('# ')) title = trimmed.slice(2)
    else if (trimmed.startsWith('>') || !trimmed) flush()
    else if (trimmed.startsWith('## ')) {
      flush()
      sections.push({ title: trimmed.slice(3), blocks: [] })
    } else if (trimmed.startsWith('### ')) {
      flush()
      sections.at(-1)?.blocks.push(paragraph(text(trimmed.slice(4), { bold: true })))
    } else if (trimmed.startsWith('|')) {
      const cells = trimmed
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim())
      if (!cells.every((cell) => /^-+$/.test(cell))) table.push(cells)
    } else if (trimmed.startsWith('- ')) bullets.push(inline(trimmed.slice(2)))
    else {
      flush()
      sections.at(-1)?.blocks.push(paragraph(...inline(trimmed)))
    }
  }
  flush()
  return {
    title,
    sections: sections.map((section) => ({
      title: section.title,
      body: richText(...section.blocks),
    })),
  }
}
