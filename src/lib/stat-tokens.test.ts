import { describe, expect, it } from 'vitest'

import { resolveStatTokens, statKeysIn, unknownStatKeys } from './stat-tokens'

describe('stat tokens', () => {
  it('finds the keys in a text', () => {
    expect(statKeysIn('Over {{stat:sqft}} sq. ft. across {{ stat:cities }} cities')).toEqual([
      'sqft',
      'cities',
    ])
  })

  it('replaces tokens with live values', () => {
    expect(resolveStatTokens('Over {{stat:sqft}} sq. ft.', { sqft: '450M+' })).toBe(
      'Over 450M+ sq. ft.',
    )
  })

  it('leaves unknown tokens visible so they get noticed', () => {
    expect(resolveStatTokens('{{stat:nope}}', {})).toBe('{{stat:nope}}')
    expect(unknownStatKeys('{{stat:sqft}} {{stat:nope}}', new Set(['sqft']))).toEqual(['nope'])
  })
})
