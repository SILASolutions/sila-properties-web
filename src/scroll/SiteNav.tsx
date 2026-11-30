'use client'

import { Nav } from '@/design/chrome/Nav'
import type { NavContent } from '@/design/chrome/types'

import { useNavState } from './useNavState'

/** The fixed site nav, driven by the scroll system (hide, solid and tone). */
export function SiteNav({ content }: { content: NavContent }) {
  const { hidden, solid, tone } = useNavState()
  return <Nav content={content} hidden={hidden} solid={solid} tone={tone} />
}
