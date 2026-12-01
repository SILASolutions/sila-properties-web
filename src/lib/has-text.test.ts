import { describe, expect, it } from 'vitest'

import { hasText } from './has-text'

describe('hasText', () => {
  it('finds words in strings and in rich text, and none in blanks', () => {
    expect(hasText('Thank you')).toBe(true)
    expect(hasText('   ')).toBe(false)
    expect(hasText(null)).toBe(false)
    const rich = (text: string) => ({
      root: { children: [{ type: 'paragraph', children: [{ type: 'text', text }] }] },
    })
    expect(hasText(rich('We will be in touch.'))).toBe(true)
    expect(hasText(rich(''))).toBe(false)
  })
})
