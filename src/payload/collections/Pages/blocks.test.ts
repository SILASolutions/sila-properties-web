import { existsSync } from 'node:fs'
import path from 'node:path'

import type { Block, Field } from 'payload'
import { describe, expect, it } from 'vitest'

import { Pages } from '.'

/** The page builder's blocks: the `layout` blocks field, wherever the tabs put it. */
function layoutBlocks(fields: Field[]): Block[] {
  for (const field of fields) {
    if (field.type === 'blocks' && field.name === 'layout') {
      return field.blocks.filter((block): block is Block => typeof block !== 'string')
    }
    const nested =
      field.type === 'tabs'
        ? field.tabs.flatMap((tab) => tab.fields)
        : 'fields' in field && Array.isArray(field.fields)
          ? field.fields
          : []
    const found = layoutBlocks(nested)
    if (found.length) return found
  }
  return []
}

const GROUPS = ['Heroes', 'Content', 'Numbers', 'Lists', 'Diagrams', 'Collections', 'Conversion']
const blocks = layoutBlocks(Pages.fields)

describe('the block picker (M5 admin UX)', () => {
  it('offers every block in the catalogue', () => {
    // The engine's 21 generic blocks (ADR-0001); the design's own blocks join them in M4–M5.
    expect(blocks.length).toBeGreaterThanOrEqual(21)
  })

  it.each(blocks.map((block) => [block.slug, block] as const))(
    '%s has a group, a thumbnail and a description',
    (slug, block) => {
      expect(GROUPS).toContain(block.admin?.group)

      const thumbnail = block.admin?.images?.thumbnail
      const url = typeof thumbnail === 'string' ? thumbnail : thumbnail?.url
      expect(url).toBe(`/block-thumbnails/${slug}.jpg`)
      expect(existsSync(path.join(process.cwd(), 'public', url ?? ''))).toBe(true)

      const [first] = block.fields
      expect(first).toMatchObject({ type: 'ui', name: 'blockIntro' })
      const description: unknown = first?.admin?.custom?.description
      expect(description).toEqual(expect.stringMatching(/^[A-Z].{20,}\.$/))
    },
  )
})
