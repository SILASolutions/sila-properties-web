import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { RichTextBlock as RichTextData } from '@/payload-types'

import { RichTextBlock } from './Component'
import { richTextSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({ area: '1.5m+ sq. ft.' }) }))

afterEach(cleanup)

const renderBlock = async (props: Partial<RichTextData> & { isFirst?: boolean } = {}) =>
  render(await RichTextBlock({ ...richTextSeed, locale: 'en', isFirst: false, ...props }))

/** Every text in a rich-text value, in order. */
const textsOf = (node: unknown): string[] => {
  if (!node || typeof node !== 'object') return []
  const { text, children, root } = node as { text?: string; children?: unknown[]; root?: unknown }
  if (typeof text === 'string') return [text]
  return [...textsOf(root), ...(children ?? []).flatMap(textsOf)]
}

describe('RichText block', () => {
  it('renders the title as h2, or as the page’s h1 when it comes first', async () => {
    await renderBlock()
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(richTextSeed.title)
    cleanup()
    await renderBlock({ isFirst: true })
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(richTextSeed.title)
  })

  it('swaps stat tokens for the live figure', async () => {
    const { container } = await renderBlock()
    expect(container.textContent).toContain('such as 1.5m+ sq. ft.')
    expect(container.textContent).not.toContain('{{stat:')
  })

  it('keeps bold, italic, lists and links', async () => {
    const { container } = await renderBlock()
    expect(container.querySelector('.prose strong')?.textContent).toBe('bold')
    expect(container.querySelector('.prose em')?.textContent).toBe('italic')
    expect(container.querySelectorAll('.prose ul > li')).toHaveLength(2)
    expect(container.querySelectorAll('.prose ol > li')).toHaveLength(2)
    expect(container.querySelector('.prose a')?.getAttribute('href')).toBe('/contact')
  })

  it('shows only text from its fields', async () => {
    const { container } = await renderBlock()
    const fromFields = [richTextSeed.label, richTextSeed.title, ...textsOf(richTextSeed.body)]
      .join('')
      .replace('{{stat:area}}', '1.5m+ sq. ft.')
    expect(container.textContent).toBe(fromFields)
  })

  it('names the section by its label when there is no title', async () => {
    await renderBlock({ title: null })
    expect(screen.getByRole('region', { name: richTextSeed.label! }).tagName).toBe('SECTION')
  })
})
